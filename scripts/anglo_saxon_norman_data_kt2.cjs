/**
 * Key Topic 2 Lesson Data (Lessons 5–8)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B1: Anglo-Saxon and Norman England, c1060–88
 */

const KT2_LESSONS = [
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Securing Power, Borders & Castles',
    title: 'KT 2.1: Submission of the Earls, Marcher Earldoms & Castles, 1066–68',
    enquiry: 'How did William secure initial control through oaths, Marcher earldoms, and castles between 1066 and 1068?',
    datesBadge: 'Dec 1066–1068',
    topicLabel: 'Key Topic 2: William I in power: securing the kingdom, 1066–87',
    specification_anchor:
      '2.1 Establishing control: the submission of the earls, 1066; rewarding followers and establishing control on the borderlands through the Marcher earldoms; reasons for the building of castles, key features and importance.',
    learning_objective:
      'Explain why Anglo-Saxon leaders submitted at Berkhamsted in 1066, analyse how William rewarded followers and secured the Welsh borderlands through Marcher earldoms, and evaluate the features and importance of motte-and-bailey castles.',
    banner_image: '/images/anglo_saxon_norman/l05_banner_bayeux_hastings_motte.jpg',
    banner_caption:
      'Bayeux Tapestry Scene 45 showing forced labourers digging the earthwork mound and timber palisade of Duke William’s castle at Hastings in autumn 1066 (Public Domain).',
    bridges: ['Berkhamsted Oath', 'Hostage Tour', 'Welsh Marches', 'Motte Mound', '500 Castles'],
    stages: [
      {
        stage: 1,
        date: 'DEC 1066',
        title: 'Submission of the Earls & Coronation',
        tag: '👑 BERKHAMSTED OATHS & CHRISTMAS RIOT',
        actor: 'William I, Edgar Aethling, Edwin, Morcar & Ealdred',
        trigger: 'Royal Treasury Loss & Scorched Ring, splitting London’s defenders.',
        desc: 'submission of the earls • Berkhamsted • 25 December 1066',
        connective:
          'Gave William sacred royal legitimacy at Westminster while binding surviving English earls to him as sworn subjects.',
        question: 'Why did the submission of the earls happen in December 1066?',
        level_4:
          'Isolated by William’s scorched-earth loop and lacking a mature leader or royal treasury, Edgar Aethling, Edwin, Morcar, and Archbishop Ealdred submitted at Berkhamsted before William’s turbulent Christmas Day coronation.',
        image: '/images/anglo_saxon_norman/l05_b1_berkhamsted_castle_plan.jpg',
        image_alt:
          'Nineteenth-century archaeological plan of Berkhamsted Castle showing the circular earthwork motte, oval bailey, and double water-filled defensive ditches',
        caption:
          'Ground plan of Berkhamsted motte-and-bailey castle in Hertfordshire, built on the site where English leaders submitted to William in December 1066 (Public Domain).',
        vss_stat: '25 Dec 1066: Crowned King by Archbishop Ealdred',
        vss_html:
          'At Berkhamsted in December 1066, the <strong>submission of the earls</strong> saw Edgar Aethling, Edwin, Morcar, and Ealdred swear fealty before William’s dramatic Christmas Day coronation at Westminster.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> By December 1066, resistance inside London crumbled, prompting the <strong>submission of the earls</strong> at <strong>Berkhamsted</strong>. Winchester’s royal treasury was already in Norman hands while William’s horsemen burned surrounding shires. Archbishop Ealdred, Edgar Aethling, Earls Edwin and Morcar, and London’s leading burgesses rode out to swear loyalty and give hostages.',
          '<span class="para-ref">[1.2]</span> On Christmas Day, <strong>25 December 1066</strong>, Ealdred anointed William inside Westminster Abbey. William swore to rule justly like England’s best Anglo-Saxon kings if the English remained loyal. Outside, nervous Norman guards mistook dual-language cheers of acclaim for treason and torched nearby houses, starting Anglo-Norman rule in terror.',
        ],
      },
      {
        stage: 2,
        date: '1066–1067',
        title: 'Rewarding Followers & Normandy Tour',
        tag: '⚖️ CONTINUITY PROMISES, GELD & HOSTAGES',
        actor: 'William I, Norman Mercenaries & English Hostages',
        trigger: 'Confiscated Godwin Lands & Heavy Geld, paying troops while conciliating loyal earls.',
        desc: 'rewarding followers • geld tax • March 1067 hostages',
        connective:
          'Paid off foreign mercenaries and paraded key English leaders in Normandy so no figurehead remained free to rebel.',
        question: 'How did William balance rewarding followers with keeping English loyalty?',
        level_4:
          'William claimed only estates of Harold and rebels killed at Hastings to reward followers and levied heavy geld tax to pay mercenaries, while letting Edwin, Morcar, and Waltheof keep titles as gilded hostages in Normandy.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Post-Coronation Strategy',
          title: 'Carrot and Stick: How William Consolidated Power (1066–67)',
          default_index: 0,
          caption:
            'Trace how William satisfied greedy foreign knights while neutralizing surviving English nobles in spring 1067.',
          items: [
            {
              tab_label: '1. Legal Continuity',
              title: 'Claiming Lawful Inheritance From Edward the Confessor',
              dates: 'Jan–March 1067',
              badge: 'Conciliation Move',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Surviving Earls', value: 'Edwin, Morcar & Waltheof Kept Titles' },
                { label: 'Church Continuity', value: 'Even Stigand Temporarily Retained Office' },
                { label: 'Royal Charters', value: 'Confirmed London’s Old English Liberties by Writ' },
              ],
              takeaway:
                'Presenting himself as Edward’s true heir encouraged undecided English thegns to buy back their estates peacefully.',
            },
            {
              tab_label: '2. Rewarding Troops',
              title: 'Forfeited Godwin Lands & Heavy Geld Tax',
              dates: 'Winter 1066–67',
              badge: 'Mercenary Payoff',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Rebel Forfeiture', value: 'Seized All Lands of Harold, Gyrth & Leofwine' },
                { label: 'Cash Wages', value: 'Heavy Geld Tax Paid Off Flemish/Breton Mercenaries' },
                { label: 'Papal Gifts', value: 'Sent Gold Banners & Reliquaries to Rome' },
              ],
              takeaway:
                'Confiscating Wessex and East Anglian Godwin manors gave William vast land to reward loyal Norman barons.',
            },
            {
              tab_label: '3. Gilded Hostages',
              title: 'March 1067: Taking English Leaders to Normandy',
              dates: 'March–Dec 1067',
              badge: 'Security Lever',
              color: '#7c3aed',
              bg_color: 'rgba(124,58,237,0.2)',
              metrics: [
                { label: 'Taken Overseas', value: 'Edgar Aethling, Edwin, Morcar, Waltheof & Stigand' },
                { label: 'Left in Charge', value: 'Regents Bishop Odo & William FitzOsbern' },
                { label: 'Impact', value: 'Deprived England of National Rebel Leaders in 1067' },
              ],
              takeaway:
                'Parading English earls in Rouen displayed triumph abroad while preventing coordinated revolt at home.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l05_b1_berkhamsted_castle_plan.jpg',
        vss_stat: 'March 1067: Key English Earls Taken to Normandy',
        vss_html:
          'While <strong>rewarding followers</strong> with forfeited Godwin estates and heavy geld taxes, William confirmed loyal earls yet carried Edgar, Edwin, Morcar, and Stigand to Normandy as honoured hostages.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Immediately after his coronation, William faced the delicate task of <strong>rewarding followers</strong> without provoking nationwide revolt. He declared that anyone who fought beside Harold on Senlac Hill had committed treason against England’s lawful king. William confiscated vast Godwin estates for Norman barons and levied a heavy <strong>geld tax</strong> to pay mercenaries and send gifts to Rome.',
          '<span class="para-ref">[2.2]</span> Simultaneously, William conciliated leaders who had submitted at Berkhamsted. Earls Edwin, Morcar, and Waltheof kept their titles, while London kept its trading rights by Old English writ. Absent thegns redeemed their lands for cash, yet in March 1067 William took Edgar, Edwin, Morcar, Waltheof, and Stigand to Normandy as <strong>hostages</strong>.',
        ],
      },
      {
        stage: 3,
        date: '1067–1071',
        title: 'Marcher Earldoms on the Borderlands',
        tag: '🛡️ CHESTER, SHREWSBURY & HEREFORD',
        actor: 'William FitzOsbern, Roger de Montgomery & Hugh d’Avranches',
        trigger: 'Welsh Border Raids & Eadric the Wild, demanding autonomous frontier earls.',
        desc: 'establishing control • borderlands • Marcher earldoms • Hereford',
        connective:
          'Turned the turbulent Welsh frontier into an armed Norman buffer zone manned by William’s three most trusted companions.',
        question: 'Why did William create Marcher earldoms along the Welsh borderlands?',
        level_4:
          'To stop Welsh princes allying with English rebels like Eadric the Wild, William created three compact Marcher earldoms—Chester, Shrewsbury, and Hereford—giving trusted Norman friends sweeping powers to build castles and levy troops.',
        image: '/images/anglo_saxon_norman/l05_b3_chepstow_great_tower.jpg',
        image_alt:
          'Early Norman stone Great Tower of Chepstow Castle perched above the River Wye on the southern Welsh March',
        caption:
          'The stone Great Tower at Chepstow Castle on the southern Welsh borderland, begun from 1067 by Marcher Earl William FitzOsbern (CC BY-SA 2.0).',
        vss_stat: '3 Frontier Earldoms: Chester, Shrewsbury & Hereford',
        vss_html:
          'Focused on <strong>establishing control</strong> across turbulent Welsh <strong>borderlands</strong>, William created three compact <strong>Marcher earldoms</strong> at Chester, Shrewsbury, and Hereford under trusted Norman friends.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Securing western England meant <strong>establishing control</strong> along the mountainous Welsh <strong>borderlands</strong>. Welsh princes had backed Mercian rebels for decades and supported Shropshire thegn Eadric the Wild in 1067. Breaking up western Mercia, William created three compact frontier territories called the <strong>Marcher earldoms</strong> around river crossings at Hereford, Shrewsbury, and Chester.',
          '<span class="para-ref">[3.2]</span> Only William’s closest companions received these posts: <strong>William FitzOsbern</strong> at Hereford, <strong>Roger de Montgomery</strong> at Shrewsbury, and <strong>Hugh d’Avranches</strong> at Chester. Unlike ordinary English earls, Marcher earls enjoyed sweeping frontier powers and held every hide as sole lord. They paid no geld tax so revenues funded border troops, ran their own courts, and built castles without royal licence.',
        ],
      },
      {
        stage: 4,
        date: '1066–1087',
        title: 'Key Features of Motte-and-Bailey Castles',
        tag: '🏰 MOTTE, PALISADE, BAILEY & KEEP',
        actor: 'Norman Knights & Conscripted English Labourers',
        trigger: 'Earth Mound & Timber Tower Design, allowing castles to rise in weeks.',
        desc: 'building of castles • key features • motte • bailey',
        connective:
          'Enabled a tiny minority of fewer than 10,000 Normans to dominate two million hostile English subjects.',
        question: 'What were the key features of Norman motte-and-bailey castles?',
        level_4:
          'Built in just weeks using forced local labour, motte-and-bailey castles featured a steep earth mound (motte) topped by a wooden watchtower keep, an enclosed courtyard (bailey) for horses and barracks, timber palisades, and deep ditches.',
        image: '/images/anglo_saxon_norman/l05_b4_shrewsbury_castle_march.jpg',
        image_alt:
          'Red sandstone fortifications of Shrewsbury Castle commanding the River Severn loop in Shropshire',
        caption:
          'Shrewsbury Castle in Shropshire, founded as a strategic Marcher stronghold guarding the River Severn crossing into mid-Wales (CC BY-SA 2.0).',
        vss_stat: '4–8 Months to Build • ~500 Castles Across England',
        vss_html:
          'Rapid <strong>building of castles</strong> introduced <strong>key features</strong> novel to England: a steep earth <strong>motte</strong> crowned by a timber keep overlooking a palisaded <strong>bailey</strong> for warhorses and garrison troops.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Nothing stamped conquest onto England’s landscape more visibly than the rapid <strong>building of castles</strong>, numbering roughly five hundred across William’s reign. Because fewer than ten thousand Normans ruled two million English subjects, pioneers used forced local labour to raise <strong>motte-and-bailey</strong> castles inside months. Royal engineers sited them at river crossings, mountain passes, and cleared town quarters.',
          '<span class="para-ref">[4.2]</span> Their <strong>key features</strong> combined simplicity with formidable defence. Conscripted villagers dug a deep outer ditch and piled soil into a steep five-to-ten-metre mound called the <strong>motte</strong>. A timber palisade and elevated watchtower <strong>keep</strong> crowned the summit behind a removable wooden bridge. Below lay a fenced <strong>bailey</strong> housing stables, smithies, barracks, and food stores for mounted knights.',
        ],
      },
      {
        stage: 5,
        date: '1066–1087',
        title: 'Military & Psychological Importance',
        tag: '⚔️ BURHS VS PRIVATE FORTRESSES',
        actor: 'Norman Castellan Garrisons vs Town Burgesses',
        trigger: 'Demolished Town Houses & Mounted Sorties, turning castles into bases of control.',
        desc: 'importance • burhs • mounted garrisons • psychological symbol',
        connective:
          'Replaced communal Anglo-Saxon defences with towering symbols of permanent Norman lordship—provoking fury yet crushing revolts.',
        question: 'Why were castles of such importance compared with Saxon burhs?',
        level_4:
          'Unlike public Anglo-Saxon burhs that sheltered whole towns, Norman castles were private fortresses that demolished English homes, sheltered mobile cavalry garrisons to strike rebels fast, and projected psychological dominance.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Fortification Contrast',
          title: 'Anglo-Saxon Burhs vs Norman Motte-and-Bailey Castles',
          default_index: 0,
          caption:
            'Compare purpose, architecture, and impact to see why chronicler Orderic Vitalis blamed England’s lack of castles for rebel failure.',
          items: [
            {
              tab_label: '1. Saxon Burhs',
              title: 'Public Communal Town Ramparts (Pre-1066)',
              dates: 'Protected Local Townsfolk',
              badge: 'Public Refuge',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Core Purpose', value: 'Sheltered Entire Town Population & Markets' },
                { label: 'Perimeter Size', value: 'Wide Earthwork Banks Requiring Hundreds to Man' },
                { label: 'Fire Risk', value: 'Crowded Timber Houses Easy to Torch' },
              ],
              takeaway:
                'Burhs defended English communities against outside Viking raids rather than controlling the local population.',
            },
            {
              tab_label: '2. Norman Castles',
              title: 'Private Compact Strongholds Controlling Hostile Subjects',
              dates: '1066–87 (~500 Built)',
              badge: 'Garrison Base',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Urban Clearance', value: '166 Houses Demolished in Lincoln; 113 in Norwich' },
                { label: 'Offensive Reach', value: '20–30 Mounted Knights Patrolled a Day’s Ride' },
                { label: 'Siege Endurance', value: 'Wet Earth Mounds Resisted Fire; Retreated Up Motte' },
              ],
              takeaway:
                'Even if rebels overran a town, a tiny castle garrison held out until William marched up with relief.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l05_src_d_old_sarum_motte_bailey.jpg',
        vss_stat: '166 Lincoln Homes & 113 Norwich Homes Cleared',
        vss_html:
          'The strategic and psychological <strong>importance</strong> of castles set them apart from communal Saxon burhs: demolishing urban homes, castles sheltered mounted knights and projected permanent Norman dominance.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Assessing the <strong>importance</strong> of castles requires contrasting them sharply with Anglo-Saxon <strong>burhs</strong>. Burhs enclosed entire towns behind wide communal ramparts to shelter English families and markets from Viking raids. By contrast, Norman castles were small private fortresses built to dominate the local population itself. Royal clearances flattened 166 English houses in Lincoln and 113 homes in Norwich.',
          '<span class="para-ref">[5.2]</span> Militarily, castles served as both shield and spear for Norman garrisons. Thirty mounted knights inside the bailey could gallop twenty miles to crush unrest or retreat safely up the damp earth motte. Psychologically, every wooden tower looming above an English shire town reminded conquered families each morning who now ruled the land.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Orderic Vitalis on Why England Lacked Castles (c1120s)',
        type: 'text',
        quote:
          'For the fortifications which the Gauls call castles had been scarcely known in the English provinces; and on this account the English—although warlike and courageous—proved far too weak to withstand their enemies.',
        provenance:
          'Orderic Vitalis, Ecclesiastical History (c1120s), written by a Shropshire-born monk of mixed English and French parentage living at Saint-Évroul in Normandy.',
        question_badge: 'Causal Analysis',
        question:
          'Why did Anglo-Norman chronicler Orderic Vitalis believe the absence of castles crippled English resistance after 1066?',
        model_answer:
          'Orderic Vitalis recognised that without castles English rebels had nowhere secure to shelter supplies or hold out against Norman cavalry, whereas tiny Norman garrisons survived sieges until William arrived.',
        context:
          'Born near Shrewsbury in 1075 to an English mother and French clerk, Orderic combined deep sympathy for the English with sharp military insight.',
        discussion_prompt:
          'How does Orderic’s dual English-Norman background make him an unusually perceptive witness?',
      },
      {
        letter: 'B',
        title: 'Source B: Norman Curtain Walls and Keep Ruins at Ludlow on the Welsh March',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l05_src_b_ludlow_castle_norman.jpg',
        image_alt:
          'Early Norman stone tower and curtain wall masonry ruins at Ludlow Castle in Shropshire overlooking the Welsh March',
        caption:
          'Early Norman stonework at Ludlow Castle in Shropshire, founded within the Marcher earldom belt from the 1070s–80s to command routes into Wales (Public Domain).',
        provenance:
          'Ludlow Castle, Shropshire, begun by Marcher sub-tenant Walter de Lacy under the Earls of Hereford/Shrewsbury (Public Domain photograph).',
        question_badge: 'Historical Utility',
        question:
          'What does the rapid construction of stone fortifications like Source B in Shropshire reveal about the Marcher earldoms?',
        model_answer:
          'Source B shows that Marcher earls and their sub-tenants enjoyed both tax exemptions and freedom from royal castle-licensing, investing rapidly in permanent stone defences along vulnerable Welsh border valleys.',
        context:
          'Elsewhere in England barons needed royal permission to fortify, whereas Marcher earls actively encouraged vassals to stud the frontier with castles.',
        discussion_prompt:
          'Why could giving Marcher earls private armies and castles eventually pose a danger to the Crown itself?',
      },
      {
        letter: 'C',
        title: 'Source C: Anglo-Saxon Chronicle (D-Text) on Berkhamsted & Oppressive Regents (1066–67)',
        type: 'text',
        quote:
          'They submitted out of necessity after the greatest damage had been done—and it was great folly that they had not done so earlier... And Bishop Odo and Earl William [FitzOsbern] stayed behind here and built castles widely across this nation, and oppressed the wretched folk; and ever afterward it grew much worse.',
        provenance:
          'Translated from the Anglo-Saxon Chronicle (Worcester D-Manuscript, entries for late 1066 and 1067).',
        question_badge: 'Subaltern Perspective',
        question:
          'How did ordinary English chroniclers experience castle-building under Regents Odo and FitzOsbern in 1067?',
        model_answer:
          'Far from guaranteeing peace, Source C portrays castles built under Odo and FitzOsbern as instruments of tyranny that forced unpaid labour, protected abusive garrisons, and worsened peasant suffering.',
        context:
          'While William toured Normandy in 1067, Odo in Kent and FitzOsbern in Wessex/Herefordshire ignored English complaints against plundering soldiers.',
        discussion_prompt:
          'Why did the harshness of Odo and FitzOsbern in 1067 help trigger rebellions when William returned?',
      },
      {
        letter: 'D',
        title: 'Source D: Aerial View of the Royal Motte-and-Bailey Inside Old Sarum, Wiltshire',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l05_src_d_old_sarum_motte_bailey.jpg',
        image_alt:
          'Aerial photograph of Old Sarum showing the raised circular Norman castle motte and deep ditch planted directly inside the centre of the vast outer Iron Age and Saxon ringwork beside cathedral foundations',
        caption:
          'Aerial view of Old Sarum in Wiltshire, where William planted a central royal motte-and-bailey castle directly inside the older Iron Age and Anglo-Saxon burh ramparts (CC BY-SA 4.0).',
        provenance:
          'Aerial photograph of Old Sarum royal castle and Norman cathedral precinct, Wiltshire (CC BY-SA 4.0, Mark Edwards).',
        question_badge: 'Visual Inference',
        question:
          'How does Source D visually capture the shift from Anglo-Saxon communal defence to Norman royal control?',
        model_answer:
          'Source D shows the Normans planting an inner circular motte and deep ditch right at the heart of an older communal ringwork beside a new Norman cathedral, physically subordinating the entire district to royal and church authority.',
        context:
          'Old Sarum hosted William’s famous Oath of Salisbury in August 1086.',
        discussion_prompt:
          'Notice the cathedral foundations inside the outer bank at Old Sarum—why did Normans pair castles and cathedrals side by side?',
      },
      {
        letter: 'E',
        title: 'Source E: Domesday Customs of the Marcher Earldom of Chester (1086)',
        type: 'text',
        quote:
          'In Cheshire the Bishop holds of the King what pertains to his bishopric; all the rest of the land of the county, Earl Hugh holds of the King with his men—so freely that he holds the whole shire in his own domain.',
        provenance:
          'Translated from Great Domesday Book, folio 262v (Cheshire customs recorded in 1086 for Marcher Earl Hugh d’Avranches).',
        question_badge: 'Constitutional Analysis',
        question:
          'How did Earl Hugh’s landholding in Cheshire in Source E differ from normal shires across Norman England?',
        model_answer:
          'Unlike ordinary shires where William scattered lands among many tenants-in-chief and kept royal estates under a royal sheriff, Earl Hugh held virtually the entire shire of Cheshire in a single compact block to fund border defence.',
        context:
          'Hugh d’Avranches (‘Hugh the Wolf’), William FitzOsbern, and Roger de Montgomery held unique palatine-style frontier authority.',
        discussion_prompt:
          'Why did William trust Hugh d’Avranches, FitzOsbern, and Montgomery with compact shires when he broke up big earldoms elsewhere?',
      },
    ],
    vocab: [
      {
        term: 'Berkhamsted',
        definition:
          'Hertfordshire town where Edgar Aethling, Earls Edwin and Morcar, and Archbishop Ealdred formally submitted to William in December 1066.',
      },
      {
        term: 'Forfeiture',
        definition:
          'Legal confiscation of lands and titles by the Crown from anyone judged guilty of treason or rebellion.',
      },
      {
        term: 'Marcher earldoms',
        definition:
          'Three compact, privileged frontier earldoms—Chester, Shrewsbury, and Hereford—created along the Welsh borderlands under trusted Normans.',
      },
      {
        term: 'Motte',
        definition:
          'Steep artificial mound of packed earth five to ten metres high topped by a timber palisade and wooden keep.',
      },
      {
        term: 'Bailey',
        definition:
          'Palisaded courtyard enclosure at the foot of a castle motte housing stables, barracks, wells, and workshops.',
      },
      {
        term: 'Palisade',
        definition:
          'High defensive wall of sharpened vertical timber stakes crowning the top of a castle’s earth ramparts and motte.',
      },
      {
        term: 'Castellan',
        definition:
          'Trusted Norman lord or royal officer appointed to command, supply, and defend a castle garrison.',
      },
      {
        term: 'Regents',
        definition:
          'Trusted deputies—such as Bishop Odo and William FitzOsbern in 1067—left to govern England whenever King William visited Normandy.',
      },
    ],
    vocab_cloze_text:
      'Following the submission of English leaders at [Berkhamsted] in December 1066, William used [Forfeiture] to seize Godwin estates and appointed [Regents] Odo and FitzOsbern when visiting Normandy in 1067. Along the Welsh frontier, he created three [Marcher earldoms] at Chester, Shrewsbury, and Hereford. Across England, each new [Castellan] commanded a castle combining a steep earth [Motte] and wooden keep above a fenced [Bailey] ringed by a timber [Palisade].',
    do_now: [
      {
        stage: 1,
        question: 'On what exact date did Duke William win the Battle of Hastings?',
        answer: '14 October 1066',
        explanation: 'From KT 1.4: The Battle of Hastings was fought on Saturday 14 October 1066.',
      },
      {
        stage: 2,
        question: 'What cavalry tactic did William use twice in the afternoon at Hastings to lure English troops off Senlac Hill?',
        answer: 'The feigned retreat',
        explanation: 'From KT 1.4: Pretending to flee drew fyrd defenders onto flatter ground where knights encircled them.',
      },
      {
        stage: 3,
        question: 'Which royal treasury city surrendered to William alongside Queen Edith during the March on London?',
        answer: 'Winchester',
        explanation: 'From KT 1.4: Securing Winchester gave William control of late Anglo-Saxon royal tax reserves.',
      },
      {
        stage: 4,
        question: 'Who did the Witan in London briefly proclaim king immediately after Harold’s death?',
        answer: 'Edgar Aethling',
        explanation: 'From KT 1.4: Teenage prince Edgar Aethling was proclaimed in London before submitting in December.',
      },
      {
        stage: 5,
        question: 'What were fortified Anglo-Saxon market and mint towns called before 1066?',
        answer: 'Burhs',
        explanation: 'From KT 1.1: Anglo-Saxon burhs sheltered whole town communities behind earth ramparts.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Where did Edgar Aethling, Edwin, Morcar, and Archbishop Ealdred submit to William in December 1066?', options: ['Wallingford', 'Berkhamsted', 'Winchester', 'Dover'], a: 'Berkhamsted', explanation: 'Key surviving secular and church leaders submitted to William at Berkhamsted.' },
      { stage: 1, q: 'Which English archbishop crowned William I in Westminster Abbey on 25 December 1066?', options: ['Archbishop Stigand of Canterbury', 'Archbishop Ealdred of York', 'Archbishop Lanfranc', 'Bishop Odo of Bayeux'], a: 'Archbishop Ealdred of York', explanation: 'William chose respected Ealdred of York rather than uncanonical Stigand to perform his anointing.' },
      { stage: 1, q: 'What happened outside Westminster Abbey during William’s Christmas Day 1066 coronation?', options: ['Hereward attacked London Bridge', 'Nervous Norman guards mistook loud acclamation shouts for a riot and set fire to nearby houses', 'Edwin and Morcar walked out in protest', 'A snowstorm collapsed the abbey roof'], a: 'Nervous Norman guards mistook loud acclamation shouts for a riot and set fire to nearby houses', explanation: 'Hearing shouts inside in two languages, Norman horsemen torched nearby buildings, terrifying the congregation.' },
      { stage: 1, q: 'What promise did William swear in his coronation oath on 25 December 1066?', options: ['To abolish the geld tax forever', 'To rule justly like England’s best previous kings provided the English remained loyal', 'To make French the sole language of shire courts', 'To return Wessex to Harold’s sons'], a: 'To rule justly like England’s best previous kings provided the English remained loyal', explanation: 'William swore traditional Anglo-Saxon royal promises of peace, church protection, and fair justice.' },
      { stage: 2, q: 'On what legal pretext did William confiscate all estates belonging to the Godwin family and Hastings fighters?', options: ['They had failed to pay church tithes', 'Anyone taking up arms against Edward’s rightful heir had committed treason', 'Pope Alexander II owned all English land', 'Wessex law banned earls owning manors'], a: 'Anyone taking up arms against Edward’s rightful heir had committed treason', explanation: 'Backdating his rightful reign to 5 January 1066 turned everyone who fought at Hastings into a traitor.' },
      { stage: 2, q: 'How did William raise urgent cash in early 1067 to pay off his foreign mercenaries?', options: ['By selling Dover Castle to Flanders', 'By levying a heavy nationwide geld tax across England', 'By melting down Bayeux Cathedral’s treasures', 'By borrowing from Scottish merchants'], a: 'By levying a heavy nationwide geld tax across England', explanation: 'William immediately used England’s efficient Anglo-Saxon geld machinery to raise heavy cash sums.' },
      { stage: 2, q: 'Which leading English figures did William take with him to Normandy in March 1067 as ‘gilded hostages’?', options: ['Gytha and Harold’s sons', 'Edgar Aethling, Edwin, Morcar, Waltheof, and Stigand', 'Hereward the Wake and Eadric the Wild', 'Bishop Wulfstan and Abbot Brand'], a: 'Edgar Aethling, Edwin, Morcar, Waltheof, and Stigand', explanation: 'Carrying England’s top potential rebel leaders to Normandy kept England leaderless during 1067.' },
      { stage: 2, q: 'Which two trusted Normans did William leave behind as regents in England during 1067?', options: ['Lanfranc and Robert Curthose', 'Bishop Odo of Bayeux and William FitzOsbern', 'Ralph de Gael and Roger de Breteuil', 'Robert Cumin and Walkelin'], a: 'Bishop Odo of Bayeux and William FitzOsbern', explanation: 'Half-brother Bishop Odo in Kent and friend William FitzOsbern governed harshly during William’s absence.' },
      { stage: 3, q: 'Which three Marcher earldoms did William establish along the Welsh borderlands?', options: ['York, Durham, and Carlisle', 'Chester, Shrewsbury, and Hereford', 'Exeter, Bristol, and Bath', 'Norwich, Ely, and Lincoln'], a: 'Chester, Shrewsbury, and Hereford', explanation: 'Chester, Shrewsbury, and Hereford formed an armed buffer along the Welsh frontier.' },
      { stage: 3, q: 'Which Shropshire Anglo-Saxon thegn allied with Welsh princes to raid Herefordshire in 1067?', options: ['Hereward the Wake', 'Eadric the Wild', 'Gospatric', 'Tostig'], a: 'Eadric the Wild', explanation: 'Dispossessed Shropshire landowner Eadric the Wild allied with Welsh rulers Bleddyn and Rhiwallon to burn Hereford.' },
      { stage: 3, q: 'Who received the southern Marcher Earldom of Hereford from King William in 1067?', options: ['Hugh d’Avranches', 'William FitzOsbern', 'Roger de Montgomery', 'Robert of Mortain'], a: 'William FitzOsbern', explanation: 'FitzOsbern held Hereford, Roger de Montgomery received Shrewsbury, and Hugh d’Avranches received Chester.' },
      { stage: 3, q: 'Which special privilege distinguished Marcher earls from earls elsewhere in Norman England?', options: ['Right to mint gold coins bearing their own portrait', 'Exemption from royal geld tax and freedom to build castles and run courts without royal licence', 'Automatic command of the royal fleet', 'Veto power over archbishops'], a: 'Exemption from royal geld tax and freedom to build castles and run courts without royal licence', explanation: 'Retaining taxes locally and building castles freely let Marcher earls react instantly to border raids.' },
      { stage: 4, q: 'Roughly how many castles were constructed across England during William’s reign?', options: ['Around 25 castles', 'Around 500 castles', 'Around 2,500 castles', 'Fewer than 10 castles'], a: 'Around 500 castles', explanation: 'Historians estimate roughly 500 castles—mostly earth-and-timber motte-and-baileys—studded Norman England.' },
      { stage: 4, q: 'How long did a typical timber motte-and-bailey castle take to construct using forced local labour?', options: ['Four to nine months', 'Fifteen to twenty years', 'Over fifty years', 'Under twenty-four hours'], a: 'Four to nine months', explanation: 'Conscripted peasant diggers raised motte-and-bailey earthworks in months rather than decades.' },
      { stage: 4, q: 'What was housed inside the lower fenced courtyard known as the bailey?', options: ['Only the royal treasury', 'Stables for warhorses, barracks, workshops, wells, and food stores', 'Village open-field plough strips', 'Monastic scriptoria'], a: 'Stables for warhorses, barracks, workshops, wells, and food stores', explanation: 'The bailey supported the daily working life and horses of the castle garrison.' },
      { stage: 4, q: 'How did defenders protect the wooden keep on the motte if attackers broke into the outer bailey?', options: ['Flooding the motte summit', 'Pulling up or burning the steep timber bridge linking the bailey to the motte', 'Escaping by underground stone tunnels', 'Lowering iron portcullises across shire roads'], a: 'Pulling up or burning the steep timber bridge linking the bailey to the motte', explanation: 'Removing the timber gangway turned the steep damp earth motte into a last-stand stronghold.' },
      { stage: 5, q: 'How many urban homes were demolished in Lincoln to clear space for William’s royal castle?', options: ['12 houses', '166 houses', '500 houses', 'Zero houses'], a: '166 houses', explanation: 'Domesday Book records 166 houses demolished for Lincoln Castle (and 113 in Norwich).' },
      { stage: 5, q: 'How did the core purpose of a Norman castle differ from an Anglo-Saxon burh?', options: ['Burhs were private lordly prisons while castles sheltered all villagers', 'Burhs protected the whole local community against outside raiders, whereas castles were private strongholds controlling a hostile local population', 'Castles had no ditches whereas burhs had stone keeps', 'Burhs were built only along the Welsh border'], a: 'Burhs protected the whole local community against outside raiders, whereas castles were private strongholds controlling a hostile local population', explanation: 'Burhs were public refuges; castles projected lordly military domination over conquered towns and shires.' },
      { stage: 5, q: 'Why did mounted knights stationed inside a castle bailey multiply Norman territorial control?', options: ['Thirty knights could ride out twenty miles in a day to crush local unrest quickly', 'Warhorses ploughed peasant demesne strips', 'Cavalry collected church tithes in Rome', 'Horses guarded Channel ports underwater'], a: 'Thirty knights could ride out twenty miles in a day to crush local unrest quickly', explanation: 'Mobile cavalry patrols gave each castle a wide radius of rapid intimidation and tax enforcement.' },
      { stage: 5, q: 'Why were damp earthwork mottes harder for Anglo-Saxon rebels to burn down than crowded timber burhs?', options: ['Packed wet soil mounds could not catch fire, protecting the elevated keep from ground torches', 'Normans coated all timber in sheet lead', 'English rebels refused to use fire in warfare', 'Every castle stood on a coastal island'], a: 'Packed wet soil mounds could not catch fire, protecting the elevated keep from ground torches', explanation: 'Packed earth mottes resisted fire arrows and battering rams far better than town houses.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of the Marcher earldoms created by William I. [4 marks]',
        feature1_model:
          'One feature of the Marcher earldoms was their compact territorial layout along the turbulent Welsh borderlands. Centred on Chester, Shrewsbury, and Hereford under trusted Normans Hugh d’Avranches, Roger de Montgomery, and William FitzOsbern, each earl controlled virtually an entire frontier shire.',
        feature2_model:
          'A second feature was their sweeping military and legal autonomy. Unlike ordinary earls, Marcher earls paid no royal geld tax so revenues funded border troops, ran their own shire courts, and built castles without needing royal permission.',
      },
      q4b: {
        question: 'Explain why William I built castles so widely across England after 1066. [12 marks]',
        stimulus: ['Controlling a hostile population', 'The Welsh borderlands'],
        tier_l1:
          'William built hundreds of castles because there were very few Normans compared with two million angry English people, so soldiers needed safe bases. Also, castles guarded the Welsh border against raids and showed everyone that the Normans were in charge.',
        tier_l2:
          'First, castles allowed a small Norman elite to control a much larger hostile population. Fewer than 10,000 Normans ruled roughly two million English subjects angry over heavy geld taxes and land seizures, so motte-and-bailey castles built in months gave garrisons of mounted knights safe bases to patrol shires and survive sieges. Second, castles secured vulnerable frontiers such as the Welsh borderlands, where Marcher earls studded river valleys like Chepstow, Hereford, and Shrewsbury to block joint Welsh and English raids.',
        tier_l4:
          '<p>First, castles solved William’s acute numerical inferiority by enabling fewer than 10,000 Normans to police roughly two million hostile English subjects. Unlike communal Anglo-Saxon burhs designed to shelter townsfolk, compact motte-and-bailey castles could be raised in months using conscripted local labour. Stationing twenty to thirty mounted knights inside the bailey gave each castellan an offensive patrol radius of twenty miles to enforce taxes, while the steep earth motte let tiny garrisons hold out until royal relief arrived.</p><p>Second, castles anchored vulnerable strategic frontiers and communication arteries, especially along the Welsh borderlands and major roads. After Eadric the Wild allied with Welsh princes to burn Hereford in 1067, Marcher earls William FitzOsbern, Roger de Montgomery, and Hugh d’Avranches built dense chains of border castles—including Chepstow and Shrewsbury—at river crossings and mountain passes, while coastal castles at Dover, Pevensey, and Hastings protected links to Normandy.</p><p>Finally, castles functioned as deliberate psychological symbols of permanent Norman conquest inside rebellious towns. In urban centres such as Lincoln, Norwich, York, and Exeter, royal engineers demolished over a hundred English houses at a stroke so towering mottes and timber keeps loomed directly over markets and minsters, intimidating townsfolk against rebellion.</p>',
      },
    },
    four_corners: {
      prompt: 'Which early measure between December 1066 and 1068 mattered most in keeping William on the throne?',
      corners: [
        { label: 'Motte-and-Bailey Castles', summary: 'Gave tiny mounted garrisons fire-resistant bases across every shire.' },
        { label: '1067 Hostage Tour', summary: 'Removed Edgar Aethling, Edwin, Morcar, and Stigand during year one.' },
        { label: 'Marcher Earldoms', summary: 'Sealed off the Welsh border under FitzOsbern, Montgomery, and Hugh.' },
        { label: 'Legal Continuity', summary: 'Anointed coronation, Old English writs, and initial confirmation of earls.' },
      ],
    },
    standoff: {
      prompt: 'Did Norman castle-building between 1066 and 1068 prevent English rebellions or provoke them?',
      leftSide: {
        title: 'Decisive Preventive Shield',
        points: [
          'Enabled fewer than 10,000 Normans to hold strategic towns, ports, and river crossings.',
          'Orderic Vitalis noted English rebels failed repeatedly because they lacked castles and siege skill.',
          'Allowed isolated garrisons to survive surprise uprisings until William marched north or west.',
        ],
      },
      rightSide: {
        title: 'Provocative Engine of Rebellion',
        points: [
          'Demolished hundreds of urban homes in Lincoln, Norwich, and York without compensation.',
          'Forced English villagers into unpaid ditch-digging under harsh regents Odo and FitzOsbern.',
          'Protected plundering garrisons whose abuses triggered the 1067–69 uprisings.',
        ],
      },
    },
  },
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Anglo-Saxon Resistance, 1068–71',
    title: 'KT 2.2: Anglo-Saxon Resistance — Exeter, Edwin & Morcar, York & Ely, 1068–71',
    enquiry: 'Why did fierce Anglo-Saxon rebellions erupt across 1068–71 yet fail to overthrow King William?',
    datesBadge: '1068–1071',
    topicLabel: 'Key Topic 2: William I in power: securing the kingdom, 1066–87',
    specification_anchor:
      '2.2 Anglo-Saxon resistance, 1068–71: revolt of Earls Edwin and Morcar (1068); Edgar Aethling and rebellions in the North (1069); Hereward the Wake and rebellion at Ely (1070–71).',
    learning_objective:
      'Analyse the causes and outcomes of the 1068 siege of Exeter and revolt of Earls Edwin and Morcar, trace Edgar Aethling and the 1069 northern rebellions, and evaluate Hereward the Wake’s stand at Ely (1070–71).',
    banner_image: '/images/anglo_saxon_norman/l06_banner_ely_cathedral_fens.jpg',
    banner_caption:
      'Ely rising above the flat East Anglian Fens—the waterlogged marshland island where Hereward the Wake led the final Anglo-Saxon stand in 1070–71 (CC BY-SA 2.0).',
    bridges: ['Exeter Siege', 'Warwick Castle', 'York Slaughter', 'Danish Bribe', 'Fen Causeway'],
    stages: [
      {
        stage: 1,
        date: 'EARLY 1068',
        title: 'Gytha & the Siege of Exeter',
        tag: '🏰 EXETER DEFIANCE & ROUGEMONT CASTLE',
        actor: 'Countess Gytha Thorkelsdóttir vs William I',
        trigger: 'Heavy Geld Demand & Godwin Grief, uniting Exeter behind Harold’s mother.',
        desc: 'Anglo-Saxon resistance • Gytha • Exeter • Rougemont',
        connective:
          'Showed William combined terrifying intimidation with pragmatic mercy—and planted a royal castle before trouble spread.',
        question: 'How did William overcome Gytha’s resistance at Exeter in 1068?',
        level_4:
          'When Harold’s mother Gytha rallied walled Exeter against heavy taxes and fealty in early 1068, William besieged the city for eighteen days using English fyrd troops, pardoned the citizens once Gytha escaped, and built Rougemont Castle.',
        image: '/images/anglo_saxon_norman/l06_b1_rougemont_gatehouse_exeter.jpg',
        image_alt:
          'Early Norman red sandstone gatehouse tower of Rougemont Castle at Exeter showing round arches alongside triangular-headed Anglo-Saxon masonry windows',
        caption:
          'Early Anglo-Norman red-stone gatehouse of Rougemont Castle in Exeter, erected on William’s orders immediately after the eighteen-day siege of 1068 (CC BY-SA 2.0).',
        vss_stat: '18-Day Siege of Exeter & Rougemont Castle Built',
        vss_html:
          'Early <strong>Anglo-Saxon resistance</strong> flared at Exeter in 1068 under Harold’s mother <strong>Gytha</strong>; after an eighteen-day siege, Gytha fled by sea while William spared taxes and built Rougemont Castle.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Returning from Normandy, William confronted widening <strong>Anglo-Saxon resistance</strong> in early <strong>1068</strong>, fuelled by heavy geld taxes and regents’ abuses. In Devon, walled <strong>Exeter</strong> rallied around King Harold’s grieving mother, Countess <strong>Gytha</strong>, refusing to swear fealty or admit William. Significantly, William summoned the English fyrd alongside his knights, testing whether conquered Englishmen would march at his command.',
          '<span class="para-ref">[1.2]</span> Marching west through winter mud, William blinded one hostage outside Exeter’s gate and undermined the Roman walls across an eighteen-day siege. Gytha escaped downriver to Flanders with Godwin treasure while Exeter surrendered on lenient terms. William waived harsh plunder and froze taxes, yet demolished forty-eight houses to build red-stone <strong>Rougemont Castle</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'SUMMER 1068',
        title: 'Revolt of Earls Edwin and Morcar',
        tag: '⚔️ BROKEN PROMISES & WARWICK SURRENDER',
        actor: 'Earls Edwin and Morcar & Edgar Aethling',
        trigger: 'Shrinking Earldoms & Broken Marriage Promise, driving Edwin and Morcar from court.',
        desc: 'revolt of Earls Edwin and Morcar • Warwick • York castle',
        connective:
          'Proved rapid royal castle-building along the march north could collapse half-hearted noble revolts without a single pitched battle.',
        question: 'Why did the 1068 revolt of Earls Edwin and Morcar collapse fast?',
        level_4:
          'Angry over lost lands, harsh taxes, and William breaking a promise to let Edwin marry his daughter, Edwin and Morcar rebelled in 1068, yet surrendered immediately when William built Warwick Castle and marched rapidly toward York.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Rebellion Breakdown',
          title: 'The Revolt of Earls Edwin and Morcar (Summer 1068)',
          default_index: 0,
          caption:
            'Trace why England’s two senior surviving earls fled William’s court in 1068—and why their nerve failed at Warwick.',
          items: [
            {
              tab_label: '1. Noble Grievances',
              title: 'Why Edwin & Morcar Fled Court in Spring 1068',
              dates: 'Mercia & Northumbria Trimmed',
              badge: 'Status & Land Loss',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Broken Promise', value: 'William Withheld Promised Daughter From Edwin' },
                { label: 'Shrinking Power', value: 'Marcher Earls Carved Lands From Edwin’s Mercia' },
                { label: 'Northern Rival', value: 'Gospatric Bought Northern Northumbria From William' },
              ],
              takeaway:
                'Having been paraded as hostages in 1067, both brothers saw their real power steadily hollowed out.',
            },
            {
              tab_label: '2. Divided Aims',
              title: 'Broad Coalition With Conflicting Goals',
              dates: 'Summer 1068',
              badge: 'Weak Coordination',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Allies', value: 'Welsh Prince Bleddyn, Gospatric & Edgar Aethling' },
                { label: 'Edwin & Morcar', value: 'Wanted Old Earldom Power Restored Under William' },
                { label: 'Edgar’s Backers', value: 'Wanted William Overthrown Completely' },
              ],
              takeaway:
                'Whereas northern rebels wanted Edgar crowned king, Edwin and Morcar mainly sought better personal terms.',
            },
            {
              tab_label: '3. Castle March',
              title: 'William’s Rapid Advance: Warwick, Nottingham & York',
              dates: 'Late Summer 1068',
              badge: 'Instant Collapse',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Warwick Castle', value: 'Built Immediately on Edwin’s Doorstep; Brothers Knelt' },
                { label: 'Northern Flight', value: 'Edgar Aethling & Gospatric Fled to Malcolm III' },
                { label: 'Castle Chain', value: 'Castles Planted at Nottingham, York, Lincoln & Huntingdon' },
              ],
              takeaway:
                'Planting castles along every northern road severed Mercia from Northumbria and cowed York.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l06_b2_cliffords_tower_york.jpg',
        vss_stat: '1068: Castles Built at Warwick, Nottingham, York & Lincoln',
        vss_html:
          'The 1068 revolt of Earls <strong>Edwin and Morcar</strong> protested lost Mercian lands and a broken marriage promise, yet collapsed as <strong>Edwin and Morcar</strong> knelt at Warwick while Edgar fled to Scotland.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Scarcely had Exeter quietened when the revolt of Earls <strong>Edwin and Morcar</strong> broke out in summer <strong>1068</strong>. Kept as virtual prisoners throughout 1067, both brothers returned home to find their earldoms shrinking fast. Marcher earls took western Mercia, Gospatric bought northern Northumbria, and William broke his promise to let Edwin marry his daughter.',
          '<span class="para-ref">[2.2]</span> Slipping away from court, the brothers rallied Welsh prince Bleddyn, Eadric the Wild, Gospatric, and young Edgar Aethling. William marched rapidly northward and built <strong>Warwick Castle</strong> straight across Edwin’s Mercian heartland. Edwin and Morcar immediately lost nerve and begged pardon, while Edgar fled to Scotland and William planted castles at Nottingham, York, and Lincoln.',
        ],
      },
      {
        stage: 3,
        date: 'JAN–SEPT 1069',
        title: 'Edgar Aethling & Northern Rebellions',
        tag: '🔥 DURHAM MASSACRE, YORK & KING SWEYN',
        actor: 'Edgar Aethling, King Sweyn’s Danes & Waltheof',
        trigger: 'Robert Cumin’s Plunder at Durham & Danish Fleet Arrival, igniting the entire North.',
        desc: 'Edgar Aethling • rebellions in the North • 1069 • Sweyn',
        connective:
          'United legitimate Wessex royal blood with 240 Danish warships—creating the deadliest military crisis of William’s reign.',
        question: 'Why were the 1069 rebellions in the North so dangerous for William?',
        level_4:
          'After rebels slaughtered brutal Norman Earl Robert Cumin in Durham in January 1069, Edgar Aethling joined 240 Danish ships sent by King Sweyn in September to storm York’s castles alongside risings in Devon, Dorset, and Shropshire.',
        image: '/images/anglo_saxon_norman/l06_b2_cliffords_tower_york.jpg',
        image_alt:
          'Steep grassy Norman royal castle motte at York surmounted by the stone keep of Clifford’s Tower',
        caption:
          'The steep Norman royal castle motte at York (later crowned in stone as Clifford’s Tower), raised by William during the 1068–69 northern uprisings (CC BY-SA 3.0).',
        vss_stat: 'Sept 1069: 240 Danish Ships + 3,000 Garrison Troops Slain',
        vss_html:
          'Deadly <strong>rebellions in the North</strong> erupted in <strong>1069</strong>: after rebels killed Earl Robert Cumin at Durham, <strong>Edgar Aethling</strong> joined King Sweyn’s 240 Danish warships to storm York.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Far fiercer <strong>rebellions in the North</strong> exploded across <strong>1069</strong>. Seeking an outsider to tame northern Northumbria, William appointed baron <strong>Robert Cumin</strong>, whose soldiers looted Durham in January 1069. Outraged townsfolk trapped Cumin’s men at dawn and burned Cumin inside the bishop’s house, sparking an attack on York.',
          '<span class="para-ref">[3.2]</span> William raced north in February to scatter York’s besiegers and build a second castle, yet September brought worse danger. King <strong>Sweyn Estrithson</strong> of Denmark sent 240 warships up the Humber to join <strong>Edgar Aethling</strong>, Waltheof, and Gospatric. Together they wiped out 3,000 Normans in York while revolts flared across Dorset, Devon, and Shropshire.',
        ],
      },
      {
        stage: 4,
        date: '1070–1071',
        title: 'Hereward the Wake & Rebellion at Ely',
        tag: '🌊 FENLAND GUERRILLA WAR & CAUSEWAY STORM',
        actor: 'Hereward the Wake, Earl Morcar & Abbot Turold',
        trigger: 'Expropriated Lincolnshire Lands & Turold’s Appointment, sparking Fenland guerrilla resistance.',
        desc: 'Hereward the Wake • rebellion at Ely • 1070–71 • Morcar',
        connective:
          'Marked the final armed Anglo-Saxon stand after Danish allies took Peterborough’s silver and sailed home.',
        question: 'How did William defeat Hereward the Wake’s rebellion at Ely?',
        level_4:
          'Returning from exile to find his Lincolnshire lands seized and Norman Abbot Turold appointed over Peterborough, Hereward the Wake held the marshy Isle of Ely (1070–71) with Morcar until Danes sailed away with loot and monks showed William a secret path.',
        image: '/images/anglo_saxon_norman/l06_b4_viking_sword_and_axe.jpg',
        image_alt:
          'Close-up museum photograph of an eleventh-century Scandinavian sword pommel and crossguard richly inlaid with silver and copper beast ornament',
        caption:
          'Silver-and-copper inlaid eleventh-century Scandinavian sword hilt, illustrating the elite Anglo-Danish warrior gear brought into eastern England during Sweyn’s 1069–70 expeditions (CC BY-SA 3.0).',
        vss_stat: '1070–71: Last Stand on the Marshy Isle of Ely',
        vss_html:
          'Dispossessed thegn <strong>Hereward the Wake</strong> led the final <strong>rebellion at Ely</strong> in <strong>1070–71</strong> alongside Earl Morcar until Danish ships left with Peterborough treasure and monks betrayed secret marsh paths.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Having paid Denmark’s fleet to leave Yorkshire, William faced <strong>Hereward the Wake</strong> and the <strong>rebellion at Ely</strong> across <strong>1070–71</strong>. Returning from exile, Hereward found his Lincolnshire estates given to a Norman lord and stern warrior-monk Turold made Abbot of Peterborough. Hereward allied briefly with King Sweyn’s newly arrived Danish fleet.',
          '<span class="para-ref">[4.2]</span> Hereward and the Danes raided Peterborough Abbey, yet Sweyn soon made peace with William and sailed home with the silver. Retreating onto the marshy <strong>Isle of Ely</strong>, Hereward was joined by <strong>Earl Morcar</strong>. After wooden causeways sank into peat, Ely’s monks showed William secret marsh paths, ending with Morcar jailed for life.',
        ],
      },
      {
        stage: 5,
        date: '1068–1071',
        title: 'Why Anglo-Saxon Resistance Failed',
        tag: '🧭 DIVIDED REBELS VS DECISIVE STRATEGY',
        actor: 'King William I vs Fragmented Regional Rebels',
        trigger: 'Uncoordinated Uprisings & Danish Opportunism, letting William defeat rebels piecemeal.',
        desc: 'fragmented leadership • Danish bribes • castles • speed',
        connective:
          'Ended large-scale Anglo-Saxon noble rebellion by 1071 and convinced William to replace English lords wholesale.',
        question: 'Why did Anglo-Saxon resistance fail between 1068 and 1071?',
        level_4:
          'Anglo-Saxon resistance failed because risings in Exeter, Mercia, York, and Ely never struck under one united leader, Danish fleets preferred silver bribes to conquest, and William combined rapid marches, castles, diplomacy, and terror.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Synthesis Verdict',
          title: 'Why Anglo-Saxon Rebellions Failed (1068–71): Rebel Weakness vs William’s Skill',
          default_index: 0,
          caption: 'Compare fragmented rebel aims against William’s combined military and diplomatic strategy across 1068–71.',
          stops: [
            {
              short_label: '1. Rebel Weaknesses',
              label: 'Regional Fragmentation, Divided Aims & Unreliable Danes',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              summary:
                'Rebellions erupted one region at a time with conflicting goals—Gytha in Devon (1068), Edwin and Morcar in Mercia (1068), Edgar in York (1069), and Hereward in the Fens (1070–71).',
              traits: [
                { category: 'Piecemeal Timing', glyph: 'people', value: 'Never Coordinated a Single Nationwide Strike' },
                { category: 'Weak Figureheads', glyph: 'leader', value: 'Teenage Edgar; Wavering Edwin & Morcar' },
                { category: 'Danish Priority', glyph: 'law', value: 'Sweyn Took Bribes & Plunder Twice (1069 & 1070)' },
              ],
            },
            {
              short_label: '2. William’s Mastery',
              label: 'Rapid Marches, Strategic Castles, Cash Bribes & Ruthless Force',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'William tailored every response shrewdly: paying Danes in silver to split coalitions, sparing Exeter when politic, building castles along roads, and crushing Yorkshire mercilessly.',
              traits: [
                { category: 'Divide & Rule', glyph: 'law', value: 'Bought Off Danes Before Crushing Isolated English' },
                { category: 'Castle Network', glyph: 'church', value: 'Rougemont, Warwick, York & Lincoln Locked Roads' },
                { category: 'English Troops', glyph: 'people', value: 'Southern Fyrd Fought Loyally for William at Exeter' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/atlas/asn_atlas_era_2_rebellions_harrying_marches_1066_75.svg',
        vss_stat: 'By 1071: Morcar Jailed, Edwin Dead & Resistance Broken',
        vss_html:
          'Across 1068–71, fragmented rebel aims and mercenary Danish allies allowed William to isolate each uprising through cash diplomacy, rapid marches, castles, and scorched-earth terror.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking across 1068–71 reveals why regional defiance never toppled William. English rebels lacked one united leader or shared plan as Gytha defended Devon, Edwin and Morcar hesitated, and Eadric fought border feuds. Meanwhile, Danish fleets cared far more for silver payments and abbey treasure than crowning <strong>Edgar Aethling</strong>.',
          '<span class="para-ref">[5.2]</span> Equally decisive was William’s ruthless adaptability across every season. He marched in midwinter, used loyal southern English fyrd levies, planted castles at crossroads, and paid off Danes to isolate Englishmen. When Earl Edwin was killed fleeing north in 1071, the last hope of an Anglo-Saxon restoration died in the Fens.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Orderic Vitalis on Exeter’s Defiance & Countess Gytha (1068)',
        type: 'text',
        quote:
          'The citizens of Exeter, where Harold’s mother Gytha was staying, sent word to the King: "We will swear no oath of fealty to the King, nor admit him within our walls; we will only pay him the tribute which we used to pay to former kings according to ancient custom." William replied: "It is not my custom to accept subjects on such conditions!"',
        provenance:
          'Orderic Vitalis, Ecclesiastical History (Book IV), drawing on lost sections of William of Poitiers’ contemporary chronicle.',
        question_badge: 'Source Inference',
        question:
          'What does Exeter’s offer—and William’s blunt reply—in Source A reveal about the clash over royal authority in 1068?',
        model_answer:
          'Source A shows Exeter’s citizens trying to preserve loose Anglo-Saxon municipal autonomy by offering customary tax without Norman garrisons or fealty, whereas William insisted on unconditional personal submission backed by a royal castle.',
        context:
          'Exeter was a wealthy south-western port with strong links to Gytha’s grandsons raiding from Ireland.',
        discussion_prompt:
          'Why did William treat Exeter’s citizens leniently once they surrendered despite blinding a hostage outside the gate?',
      },
      {
        letter: 'B',
        title: 'Source B: Simeon of Durham on the Slaughter of Earl Robert Cumin (Jan 1069)',
        type: 'text',
        quote:
          'Ignoring Bishop Aethelwine’s warning, Robert Cumin entered Durham with seven hundred soldiers who treated the city like a captured enemy town, killing several peasants of the church. At daybreak the Northumbrians burst through every gate, slew Cumin’s followers through the streets, and set fire to the house until Robert himself perished in the flames.',
        provenance:
          'Simeon of Durham, Historia Regum (early twelfth-century northern monastic chronicle preserving vivid Durham eyewitness traditions).',
        question_badge: 'Causal Analysis',
        question:
          'According to Source B, what provoked the northern uprising at Durham in January 1069?',
        model_answer:
          'Source B explains that Cumin ignored Bishop Aethelwine’s warnings and allowed 700 Norman soldiers to plunder Durham and murder church tenants, provoking an immediate coordinated dawn counter-attack.',
        context:
          'Just as Northumbria had overthrown southern outsider Tostig in 1065, it violently rejected brutal Flemish-Norman outsider Robert Cumin in 1069.',
        discussion_prompt:
          'Compare Durham in 1069 with York in 1065: why was northern Northumbria so hard for any southern ruler to govern?',
      },
      {
        letter: 'C',
        title: 'Source C: Norman West Tower of Ely Rising Above Fenland Meadows',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l06_src_c_ely_park_norman_towers.jpg',
        image_alt:
          'Massive Romanesque stone west tower of Ely Cathedral rising above green Fenland parkland in Cambridgeshire',
        caption:
          'The monumental Norman west tower of Ely Abbey (Cathedral), begun under Norman Abbot Simeon in the 1080s to stamp royal and monastic authority over Hereward’s former rebel island (CC BY-SA 2.0).',
        provenance:
          'Ely Cathedral, Cambridgeshire (CC BY-SA 2.0, Chris Holifield / Geograph 5405772).',
        question_badge: 'Material Culture',
        question:
          'Why did Norman churchmen rebuild Ely Abbey on such a towering Romanesque scale in the decade after 1071?',
        model_answer:
          'Rebuilding Ely in towering stone visible for miles across the flat Fens punished the abbey’s earlier rebel sympathies with heavy fines and visually proclaimed unshakeable Norman rule over Hereward’s last stronghold.',
        context:
          'Before nineteenth-century drainage, Ely was a genuine island surrounded by treacherous peat bog, reeds, and eels.',
        discussion_prompt:
          'Why did Ely’s monks switch sides in 1071 and show William’s soldiers secret dry paths onto the island?',
      },
      {
        letter: 'D',
        title: 'Source D: Liber Eliensis on William’s Siege Causeway at Ely (c1170s)',
        type: 'text',
        quote:
          'King William surrounded the Isle by water and land and ordered a causeway of trees, stones, and inflated cowhides built across the deep marsh at Aldreth. Yet when heavily armoured soldiers crowded eagerly onto the bridge after treasure, Hereward’s men struck from the reeds and the overloaded causeway sank beneath the mire.',
        provenance:
          'Translated from the Liber Eliensis (Book II), compiled by twelfth-century monks at Ely preserving local Fenland traditions of the 1071 siege.',
        question_badge: 'Subaltern & Local Memory',
        question:
          'How did Fenland geography temporarily neutralise William’s biggest battlefield advantage in Source D?',
        model_answer:
          'Source D shows that treacherous marshland and deep peat channels prevented mounted Norman heavy cavalry charging in formation, turning heavy armour into a fatal liability on narrow wooden causeways.',
        context:
          'Hereward became a folk hero of dispossessed English thegns across eastern England within two generations.',
        discussion_prompt:
          'Why could guerrilla marshland defence delay King William yet never overthrow him nationwide?',
      },
      {
        letter: 'E',
        title: 'Source E: Reference Map — Submission, Marcher Earldoms & Rebellions (1066–75)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/atlas/asn_atlas_era_2_rebellions_harrying_marches_1066_75.svg',
        image_alt:
          'Natural Earth GIS historical map showing Berkhamsted, the three Welsh Marcher earldoms, Exeter (1068), the Harrying of the North zone (1069–70), Danish fleet routes, Ely (1070–71), and Norwich (1075)',
        caption:
          'Reference Map: Berkhamsted (1066), Marcher Earldoms, Exeter (1068), Harrying of the North (1069–70), Ely (1070–71) & 1075 Revolt.',
        provenance:
          'The History Revision Hub Cartographic Studio (Natural Earth 1:10m GIS vectors).',
        question_badge: 'Geographical Synthesis',
        question:
          'Using Reference Map Source E, explain why the autumn 1069 crisis posed a far greater geographical danger than Exeter in 1068.',
        model_answer:
          'Reference Map Source E shows that whereas Exeter in early 1068 was an isolated south-western city, autumn 1069 combined King Sweyn’s Danish fleet in the Humber and Edgar Aethling from Scotland at York with simultaneous risings along the Welsh Marches and south-west.',
        context:
          'By paying off the Danes on the Humber while holding shire castles elsewhere, William broke the 1069 encirclement.',
        discussion_prompt:
          'Looking at Reference Map Source E, why were English coastal and river estuaries (Exeter, Humber, Wash/Ely) so central to every rebellion?',
      },
    ],
    vocab: [
      {
        term: 'Rougemont Castle',
        definition:
          'Royal red-stone castle built inside Exeter’s highest wall angle immediately after Countess Gytha’s eighteen-day siege in 1068.',
      },
      {
        term: 'Robert Cumin',
        definition:
          'Flemish-Norman noble appointed Earl of northern Northumbria whose looting soldiers provoked his killing in Durham in January 1069.',
      },
      {
        term: 'Sweyn Estrithson',
        definition:
          'King of Denmark (nephew of King Cnut) whose fleets aided northern rebels in 1069 and Fenland rebels in 1070 before accepting Norman payments.',
      },
      {
        term: 'Hereward the Wake',
        definition:
          'Dispossessed Lincolnshire Anglo-Saxon thegn who returned from exile to lead guerrilla resistance on the Isle of Ely in 1070–71.',
      },
      {
        term: 'Isle of Ely',
        definition:
          'Fortified monastery island surrounded by treacherous Cambridgeshire Fenland marshes where Hereward and Morcar made their 1070–71 stand.',
      },
      {
        term: 'Guerrilla warfare',
        definition:
          'Hit-and-run ambushes using local terrain—such as Fenland reeds and waterways—rather than open pitched battles.',
      },
      {
        term: 'Abbot Turold',
        definition:
          'Stern Norman warrior-monk appointed by William to rule Peterborough Abbey with 160 knights in 1070.',
      },
      {
        term: 'Aldreth Causeway',
        definition:
          'Two-mile timber, stone, and hide siege bridge built by William’s engineers across Fenland marshes to storm the Isle of Ely in 1071.',
      },
    ],
    vocab_cloze_text:
      'After besieging Gytha at Exeter in 1068 and building [Rougemont Castle], William crushed Edwin and Morcar’s Mercian rising. In January 1069, northern rebels burned [Robert Cumin] at Durham before King [Sweyn Estrithson] sent 240 Danish ships to help Edgar Aethling seize York. Once the Danes were paid off, dispossessed thegn [Hereward the Wake] waged [Guerrilla warfare] against [Abbot Turold] from the marshy [Isle of Ely] until monks helped William cross near the [Aldreth Causeway] in 1071.',
    do_now: [
      {
        stage: 1,
        question: 'Where did Edgar Aethling, Edwin, Morcar, and Ealdred submit to William in December 1066?',
        answer: 'Berkhamsted',
        explanation: 'From KT 2.1: English leaders swore loyalty at Berkhamsted before Christmas 1066.',
      },
      {
        stage: 2,
        question: 'Name the three Marcher earldoms created by William along the Welsh borderlands.',
        answer: 'Chester, Shrewsbury, and Hereford',
        explanation: 'From KT 2.1: Granted to Hugh d’Avranches, Roger de Montgomery, and William FitzOsbern.',
      },
      {
        stage: 3,
        question: 'What was the steep artificial earth mound of an early Norman castle called?',
        answer: 'The motte',
        explanation: 'From KT 2.1: The earth motte supported the elevated wooden keep above the bailey.',
      },
      {
        stage: 4,
        question: 'Roughly how many castles were built across England during William’s reign?',
        answer: 'Around 500 castles',
        explanation: 'From KT 2.1: Around 500 castles secured towns, roads, and borderlands.',
      },
      {
        stage: 5,
        question: 'Which two Normans served as regents in England during William’s 1067 visit to Normandy?',
        answer: 'Bishop Odo of Bayeux and William FitzOsbern',
        explanation: 'From KT 2.1: Their harsh rule and tolerance of looting fuelled English resentment.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Which member of the House of Godwin rallied resistance inside walled Exeter in early 1068?', options: ['Queen Edith', 'Countess Gytha (Harold’s mother)', 'Ealdgyth', 'Tostig’s widow Judith'], a: 'Countess Gytha (Harold’s mother)', explanation: 'Grieving Countess Gytha rallied Exeter and south-western thegns against geld taxes and fealty.' },
      { stage: 1, q: 'How long did King William’s winter siege of Exeter last in early 1068?', options: ['Three days', 'Eighteen days', 'Six months', 'Two years'], a: 'Eighteen days', explanation: 'Exeter negotiated surrender after an eighteen-day siege in early 1068.' },
      { stage: 1, q: 'What notable troop force did William summon to march alongside his knights to Exeter in 1068?', options: ['Scottish mercenaries', 'The English fyrd', 'Genoese galleys', 'Papal crusaders'], a: 'The English fyrd', explanation: 'Summoning the English fyrd proved William could command conquered Englishmen as lawful king.' },
      { stage: 1, q: 'Which royal castle did William order built inside Exeter’s walls immediately after its surrender?', options: ['Clifford’s Tower', 'Rougemont Castle', 'Chepstow Castle', 'White Tower'], a: 'Rougemont Castle', explanation: 'Forty-eight houses were demolished in Exeter’s highest corner to build red-stone Rougemont Castle.' },
      { stage: 2, q: 'What personal promise did Earl Edwin accuse King William of breaking before the 1068 revolt?', options: ['Making Edwin Archbishop of York', 'Allowing Edwin to marry William’s daughter', 'Giving Edwin the Duchy of Normandy', 'Exempting Mercia from all courts'], a: 'Allowing Edwin to marry William’s daughter', explanation: 'William withheld his promised daughter while carving Marcher lands out of Edwin’s Mercia.' },
      { stage: 2, q: 'Which new castle built by William on his march north in 1068 caused Edwin and Morcar to surrender immediately?', options: ['Warwick Castle', 'Pevensey Castle', 'Durham Castle', 'Dover Castle'], a: 'Warwick Castle', explanation: 'Building Warwick Castle straight across Mercia broke Edwin and Morcar’s nerve without a battle.' },
      { stage: 2, q: 'Where did Edgar Aethling flee in summer 1068 after Edwin and Morcar surrendered?', options: ['To King Malcolm III’s court in Scotland', 'To Rome', 'To Brittany', 'To Ireland'], a: 'To King Malcolm III’s court in Scotland', explanation: 'Edgar fled with his mother and sisters (including Margaret, who married Malcolm III) to Scotland.' },
      { stage: 2, q: 'Which string of new castles did William construct during his 1068 northern march and return?', options: ['Warwick, Nottingham, York, Lincoln, Huntingdon, and Cambridge', 'Bristol, Bath, Wells, and Taunton', 'Canterbury, Rochester, and Romney', 'Carlisle, Berwick, and Newcastle'], a: 'Warwick, Nottingham, York, Lincoln, Huntingdon, and Cambridge', explanation: 'This strategic loop locked down eastern and midland communication roads.' },
      { stage: 3, q: 'Where were Norman Earl Robert Cumin and hundreds of his soldiers killed in January 1069?', options: ['Exeter', 'Durham', 'Norwich', 'Salisbury'], a: 'Durham', explanation: 'After Cumin’s troops looted Durham, Northumbrians burned him inside the bishop’s house.' },
      { stage: 3, q: 'Which foreign monarch sent 240 warships up the Humber in September 1069 to aid northern rebels?', options: ['King Philip I of France', 'King Sweyn Estrithson of Denmark', 'King Olaf of Norway', 'King Malcolm III of Scotland'], a: 'King Sweyn Estrithson of Denmark', explanation: 'King Sweyn dispatched 240 ships under his brother Osbjorn to the Humber.' },
      { stage: 3, q: 'Roughly how many Norman garrison troops were killed when Anglo-Danish rebels stormed York in September 1069?', options: ['Around 50 men', 'Around 3,000 men', 'Around 15,000 men', 'Zero casualties'], a: 'Around 3,000 men', explanation: 'Chroniclers recorded roughly 3,000 Normans slain at York after defenders accidentally burned the city.' },
      { stage: 3, q: 'How did William split the dangerous Anglo-Danish alliance in Yorkshire during winter 1069–70?', options: ['He defeated the Danish fleet in a sea battle', 'He paid Osbjorn and the Danes silver to leave in spring while allowing coastal foraging', 'He gave Yorkshire permanently to King Sweyn', 'He married his daughter to Edgar Aethling'], a: 'He paid Osbjorn and the Danes silver to leave in spring while allowing coastal foraging', explanation: 'Paying off the Danes isolated English rebels so William could crush Yorkshire unimpeded.' },
      { stage: 4, q: 'What personal grievance drove Lincolnshire thegn Hereward the Wake into rebellion in 1070?', options: ['He wanted to become Archbishop of Canterbury', 'Returning from exile, he found his Bourne family lands given to a Norman and his brother killed', 'William refused him a Marcher earldom', 'He opposed King Sweyn of Denmark'], a: 'Returning from exile, he found his Bourne family lands given to a Norman and his brother killed', explanation: 'Expropriation of his Lincolnshire patrimony and Norman Abbot Turold’s appointment sparked Hereward’s revolt.' },
      { stage: 4, q: 'Which wealthy Fenland monastery did Hereward and his Danish allies raid in 1070?', options: ['Westminster Abbey', 'Peterborough Abbey', 'Battle Abbey', 'Glastonbury Abbey'], a: 'Peterborough Abbey', explanation: 'Hereward claimed he took Peterborough’s treasures to keep them from incoming Norman Abbot Turold, yet the Danes sailed home with the loot.' },
      { stage: 4, q: 'Which surviving English earl escaped William’s court to join Hereward’s last stand on the Isle of Ely?', options: ['Earl Morcar', 'Earl Waltheof', 'Earl Gyrth', 'Earl Tostig'], a: 'Earl Morcar', explanation: 'Earl Morcar joined Hereward on Ely, was captured in 1071, and spent most of his remaining life imprisoned.' },
      { stage: 4, q: 'How did William’s forces finally break onto the marsh-ringed Isle of Ely in 1071?', options: ['Waiting for the Fens to freeze solid in July', 'Local Ely monks showed Norman troops secret dry paths across the marshes to save their abbey estates', 'Building stone catapults on ships', 'Offering Morcar the Earldom of Wessex'], a: 'Local Ely monks showed Norman troops secret dry paths across the marshes to save their abbey estates', explanation: 'Fearful of losing all off-island abbey manors, Ely’s monks guided William’s soldiers onto the island.' },
      { stage: 5, q: 'What happened to Earl Edwin in 1071 while trying to reach Scotland to seek help?', options: ['He became King of Scots', 'He was betrayed and killed by his own followers while trapped by a high tide', 'He defeated William at Durham', 'He sailed to Constantinople'], a: 'He was betrayed and killed by his own followers while trapped by a high tide', explanation: 'Edwin’s death and Morcar’s imprisonment eliminated the two Mercian brother-earls.' },
      { stage: 5, q: 'Why did Danish interventions in 1069 and 1070 repeatedly disappoint English rebels?', options: ['Danish ships could not enter shallow English rivers', 'Danish commanders prioritised silver payments and monastery plunder over fighting William in open battle', 'King Sweyn converted to Islam', 'Bad weather sank every Danish vessel'], a: 'Danish commanders prioritised silver payments and monastery plunder over fighting William in open battle', explanation: 'Twice—on the Humber (1069–70) and after Peterborough (1070)—Danish fleets struck deals with William and left.' },
      { stage: 5, q: 'Which structural weakness crippled Anglo-Saxon resistance across 1068–71?', options: ['Complete lack of iron weapons', 'Rebellions flared sequentially in separate regions with divided aims rather than uniting behind one strong leader', 'Every English bishop excommunicated Edgar Aethling', 'Scotland allied with Duke William'], a: 'Rebellions flared sequentially in separate regions with divided aims rather than uniting behind one strong leader', explanation: 'Uncoordinated regional risings let William march rapidly from south-west to midlands, north, and Fens in turn.' },
      { stage: 5, q: 'What major policy shift did the 1068–71 rebellions convince King William to carry out?', options: ['Returning to Normandy permanently', 'Replacing almost the entire Anglo-Saxon landholding nobility and senior bishops with Normans', 'Demolishing royal castles to save money', 'Making Edgar Aethling Regent of Northumbria'], a: 'Replacing almost the entire Anglo-Saxon landholding nobility and senior bishops with Normans', explanation: 'Abandoned conciliation gave way after 1070–71 to wholesale Norman replacement of earls, thegns, and bishops.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of Hereward the Wake’s rebellion at Ely in 1070–71. [4 marks]',
        feature1_model:
          'One feature was guerrilla resistance launched from the waterlogged Cambridgeshire Fens. Dispossessed Lincolnshire thegn Hereward the Wake used reed marshes and waterways around the Isle of Ely—joined by Earl Morcar—to ambush Norman cavalry and sink William’s initial siege causeway.',
        feature2_model:
          'A second feature was unreliable Danish involvement followed by monastic betrayal. After raiding Peterborough Abbey with Hereward to keep treasure from Abbot Turold, King Sweyn’s Danes sailed home with the loot, and Ely’s monks showed William secret paths onto the island.',
      },
      q4c: {
        question:
          '‘The rebellions in the North in 1069 were the greatest threat William I faced in securing his kingdom between 1066 and 1071.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['King Sweyn’s Danish fleet', 'Hereward the Wake at Ely (1070–71)'],
        tier_l1:
          'I agree that the 1069 northern rebellions were the biggest threat because English rebels killed Robert Cumin at Durham and then joined 240 Danish ships and Edgar Aethling to wipe out 3,000 Normans in York. Other revolts like Exeter, Edwin and Morcar in 1068, and Hereward at Ely were smaller and easier to beat.',
        tier_l2:
          'The 1069 northern rebellions posed an immense military danger. After rebels burned Earl Robert Cumin in Durham in January, September 1069 united Edgar Aethling’s royal Wessex claim with 240 Danish warships sent by King Sweyn, wiping out 3,000 Norman troops in York while simultaneous revolts flared in Shropshire, Devon, and Dorset. By contrast, Hereward the Wake’s stand on the Isle of Ely in 1070–71 was a localized guerrilla pocket after the Danes sailed home with Peterborough’s silver. Similarly, Gytha’s 1068 resistance at Exeter and Edwin and Morcar’s 1068 Mercian rising collapsed rapidly once William marched up and built castles.',
        tier_l4:
          '<p>The northern rebellions of 1069 were unquestionably the gravest existential threat William I faced between 1066 and 1071, because only in autumn 1069 did legitimate royal Wessex blood, mass regional anger, a powerful foreign invasion fleet, and multi-front uprisings converge simultaneously.</p><p>First, the 1069 northern crisis combined catastrophic garrison losses with dangerous foreign intervention. Following the January slaughter of Robert Cumin and 700 soldiers in Durham, the arrival of King Sweyn Estrithson’s 240 Danish warships in the Humber in September 1069 gave northern rebels professional seaborne muscle. Allied with royal claimant Edgar Aethling (backed by Malcolm III of Scotland), Waltheof, and Gospatric, Anglo-Danish forces stormed York and killed roughly 3,000 Normans—while simultaneous risings in Devon, Dorset, and Eadric the Wild’s Shropshire stretched William on multiple fronts. That William resorted to paying off the Danes and unleashing the Harrying of the North proves how close he came to losing half his kingdom.</p><p>Second, by contrast, the 1068 revolts at Exeter and under Edwin and Morcar lacked foreign fleets and national coordination. At Exeter, Countess Gytha sought municipal tax autonomy rather than William’s overthrow, allowing William to deploy loyal English fyrd levies and settle the siege in eighteen days before building Rougemont Castle. Likewise, Edwin and Morcar’s summer 1068 rising pursued narrow noble grievances and collapsed without a battle the moment William raised Warwick Castle.</p><p>Finally, although Hereward the Wake’s Fenland guerrilla defence at Ely (1070–71) with Earl Morcar delayed Norman cavalry across treacherous marshes, it remained a contained last stand after Yorkshire lay devastated and Sweyn’s Danes sailed home with Peterborough’s treasure. Overall, only the 1069 northern Anglo-Danish coalition threatened to split England permanently in two.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the main reason why Anglo-Saxon rebellions failed to topple William I between 1068 and 1071?',
      corners: [
        { label: 'William’s Rapid Strategy', summary: 'Winter marches, road castles, cash bribes, and ruthless terror.' },
        { label: 'Divided Rebel Leadership', summary: 'Teenage Edgar and wavering Edwin and Morcar never struck together.' },
        { label: 'Opportunist Danish Allies', summary: 'Sweyn’s fleets twice took silver and monastery treasure to go home.' },
        { label: 'English Fyrd Loyalty', summary: 'Southern shires marched for William at Exeter rather than rebelling.' },
      ],
    },
    standoff: {
      prompt: 'Were Earls Edwin and Morcar tragic defenders of Anglo-Saxon England or indecisive nobles who ruined resistance?',
      leftSide: {
        title: 'Trapped Defenders Under Impossible Pressure',
        points: [
          'Kept as hostages in Normandy during 1067 while Marcher earls stripped Mercian lands.',
          'Surrendered at Warwick in 1068 to spare Mercian villagers from scorched-earth slaughter.',
          'Paid the ultimate price by 1071—Edwin killed fleeing for aid and Morcar jailed at Ely.',
        ],
      },
      rightSide: {
        title: 'Vacillating Nobles Who Undermined Resistance',
        points: [
          'Failed to march south after Gate Fulford to support Harold at Hastings.',
          'Rebelled in 1068 over Edwin’s personal marriage slight rather than rallying behind Edgar Aethling.',
          'Surrendered without a fight at Warwick, deserting northern allies before 1069.',
        ],
      },
    },
  },
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Harrying of the North & Land Revolution',
    title: 'KT 2.3: The Harrying of the North (1069–70) & Changes in Landownership',
    enquiry: 'How did the Harrying of the North and the revolution in landownership secure William’s power by 1087?',
    datesBadge: '1069–1087',
    topicLabel: 'Key Topic 2: William I in power: securing the kingdom, 1066–87',
    specification_anchor:
      '2.3 The legacy of resistance to 1087: the Harrying of the North, 1069–70 (reasons, features, immediate and long-term impact); changes in landownership from Anglo-Saxon to Norman, 1066–87; maintaining royal power.',
    learning_objective:
      'Explain the reasons, features, and immediate and long-term impact of the Harrying of the North (1069–70), analyse how landownership changed from Anglo-Saxon to Norman (1066–87), and evaluate how William maintained royal power.',
    banner_image: '/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg',
    banner_caption:
      'Yorkshire folio entry from Great Domesday Book (Sneculfcros Hundred, 1086), recording northern estates transferred to Count Robert of Mortain and royal vassals after the devastation of 1069–70 (Public Domain).',
    bridges: ['Winter Scorch', '100,000 Starved', '60% Wasta', 'Under 5% Saxon', 'Crown-Wearings'],
    stages: [
      {
        stage: 1,
        date: 'WINTER 1069–70',
        title: 'Reasons & Features of the Harrying',
        tag: '🔥 SCORCHED-EARTH WINTER CAMPAIGN',
        actor: 'William I’s Mobile Detachments Across Yorkshire',
        trigger: '3,000 Normans Slain at York & Danish Base Threat, prompting deliberate winter destruction.',
        desc: 'Harrying of the North • 1069–70 • Humber to Tees',
        connective:
          'Destroyed every barn, plough, herd, and seed store across Yorkshire so neither rebels nor Danes could live off the land.',
        question: 'Why and how did William carry out the Harrying of the North?',
        level_4:
          'Outraged by the York massacre and determined to deny Danish fleets or Edgar Aethling any northern supply base, William sent mobile troops from Humber to Tees in winter 1069–70 to burn crops, seed, tools, and livestock.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Strategic & Human Analysis',
          title: 'The Harrying of the North (Winter 1069–70): Causes & Methods',
          default_index: 0,
          caption:
            'Examine the strategic triggers and systematic winter methods behind William’s devastation between the Humber and Tees.',
          items: [
            {
              tab_label: '1. Strategic Triggers',
              title: 'Why William Abandoned Conciliation in Late 1069',
              dates: 'Autumn–Dec 1069',
              badge: 'Denial of Supply Base',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Revenge & Deterrence', value: 'Punish Slaughter of Cumin (700) & York Garrison (3,000)' },
                { label: 'Guerrilla Refusal', value: 'Rebels Melted Into Hills Whenever William Approached' },
                { label: 'Danish Threat', value: 'Starve Out Any Future Anglo-Danish Army in Danelaw' },
              ],
              takeaway:
                'William calculated that turning Yorkshire into an uninhabitable desert would permanently strip Danes and Scots of an English base.',
            },
            {
              tab_label: '2. Winter Methods',
              title: 'Systematic Destruction of Next Year’s Survival',
              dates: 'Dec 1069–March 1070',
              badge: 'Deliberate Famine',
              color: '#7c2d12',
              bg_color: 'rgba(124,45,18,0.2)',
              metrics: [
                { label: 'Target Zone', value: 'Yorkshire to Durham (Humber to Tees) + Cheshire/Staffordshire' },
                { label: 'Infrastructure Hit', value: 'Burned Barns, Seed-Corn, Ploughs & Slaughtered Livestock' },
                { label: 'Crown Symbolism', value: 'Wore Royal Crown Amid Ruined York on Christmas Day 1069' },
              ],
              takeaway:
                'Destroying seed-corn and ox-teams in midwinter guaranteed multi-year famine rather than a single raid.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg',
        vss_stat: 'Winter 1069–70: Humber to Tees Systematically Scorched',
        vss_html:
          'Determined to avenge York and starve future Anglo-Danish landings, William launched the <strong>Harrying of the North</strong> in <strong>1069–70</strong>, burning barns, seed-corn, ploughs, and herds.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Having paid Denmark’s fleet to winter quietly on the Humber, William unleashed the <strong>Harrying of the North</strong> across winter <strong>1069–70</strong>. Outraged by the York massacre, he watched northern guerrillas melt into hills whenever royal armies approached. William resolved to strip Edgar Aethling and future Danish fleets of any northern food base.',
          '<span class="para-ref">[1.2]</span> Royal hunting bands fanned out from the Humber to the Tees before crossing freezing Pennines into Cheshire and Staffordshire. Soldiers burned villages and winter grain barns, slaughtered cattle and plough-oxen, smashed farm tools, and destroyed vital spring seed-corn. Amid ruined York on Christmas Day 1069, William wore his royal crown in grim triumph.',
        ],
      },
      {
        stage: 2,
        date: '1070–1086',
        title: 'Immediate & Long-Term Impact',
        tag: '🕯️ FAMINE, REFUGEES & DOMESDAY WASTA',
        actor: 'Northern Families, Evesham Monks & Domesday Scribes',
        trigger: 'Destroyed Seed-Corn & Plough Teams, causing mass starvation and decades of waste.',
        desc: 'immediate and long-term impact • 100,000 • wasta • refugees',
        connective:
          'Starved over 100,000 victims, left sixty per cent of Yorkshire waste in 1086, and ended Northumbria’s rebellions as Normans colonised the north.',
        question: 'What was the immediate and long-term impact of the Harrying?',
        level_4:
          'Immediately, freezing famine killed tens of thousands—Orderic Vitalis estimated 100,000—and drove desperate survivors into slavery or refugee flight; sixteen years later in 1086, roughly 60% of Yorkshire manors remained uncultivated waste (wasta).',
        image: '/images/anglo_saxon_norman/l07_src_b_yorkshire_circuit_map.jpg',
        image_alt:
          'Map of 1086 Domesday shires highlighting the Northern Circuit of Yorkshire, Derbyshire, Nottinghamshire, Lincolnshire, and Rutland',
        caption:
          'The Northern Domesday Circuit centred on Yorkshire (1086), where royal commissioners still recorded roughly sixty per cent of holdings as uncultivated waste sixteen years after 1070 (CC BY-SA 3.0).',
        vss_stat: '1086 Domesday: ~60% of Yorkshire Still Recorded as Waste',
        vss_html:
          'The <strong>immediate and long-term impact</strong> was catastrophic: winter famine killed tens of thousands and drove refugees south, while 60% of Yorkshire lay recorded as <em>wasta</em> in 1086.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Both the <strong>immediate and long-term impact</strong> of the <strong>Harrying</strong> devastated northern society. Across winter 1069–70, homeless families froze by roadsides, ate horses and weeds, or sold themselves into slavery for bread. Chronicler Orderic Vitalis estimated over <strong>100,000 victims</strong> starved while destitute refugees walked south to Evesham Abbey.',
          '<span class="para-ref">[2.2]</span> Long-term scars endured for generations across Yorkshire. Sixteen years later in 1086, Domesday Book still recorded roughly <strong>sixty per cent</strong> of Yorkshire holdings as uncultivated <em>wasta</em> paying zero tax. With 80,000 fewer people than in 1066, Northumbria never rebelled again as Norman barons and French monasteries colonised the north.',
        ],
      },
      {
        stage: 3,
        date: '1066–1087',
        title: 'Changes in Landownership to Normans',
        tag: '📜 OVER 4,000 SAXON THEGNS DISPOSSESSED',
        actor: '190 Tenants-in-Chief vs Dispossessed English Thegns',
        trigger: 'Rebellion Forfeitures & Sheriff Land Grabs, transferring 95% of land to outsiders.',
        desc: 'changes in landownership • Anglo-Saxon to Norman • Robert of Mortain',
        connective:
          'Concentrated half of England’s entire landed wealth into the hands of the King and just ten trusted Norman magnates.',
        question: 'How completely did landownership change from Saxon to Norman?',
        level_4:
          'Between 1066 and 1087, over 4,000 Anglo-Saxon thegns lost their estates through forfeiture, harsh redemption fees, and sheriff land grabs; by 1086, King William, the Church, and ~190 mostly Norman tenants-in-chief controlled over 95% of England.',
        image: '/images/anglo_saxon_norman/ki_robert_de_mortain_bayeux.jpg',
        image_alt:
          'Bayeux Tapestry Scene 44 detail showing Count Robert of Mortain seated holding his sword beneath the embroidered name ROTBERT',
        caption:
          'Bayeux Tapestry Scene 44 detail of William’s half-brother Count Robert of Mortain (ROTBERT), who became England’s largest lay landowner with 793 manors across twenty shires (Public Domain).',
        vss_stat: 'By 1086: < 5% of Land Left in Anglo-Saxon Hands',
        vss_html:
          'Sweeping <strong>changes in landownership</strong> from <strong>Anglo-Saxon to Norman</strong> dispossessed over 4,000 English thegns, leaving under 5% of land in English hands by 1086.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Between 1066 and 1087, England underwent sweeping <strong>changes in landownership</strong> from <strong>Anglo-Saxon to Norman</strong> hands. After every rebellion, William confiscated rebel estates by forfeiture and grouped small Saxon holdings into compact baronial honours or castleries. Surviving English landowners were pushed down into sub-tenants paying heavy rents on soil they once owned.',
          '<span class="para-ref">[3.2]</span> Whereas over 4,000 English thegns held land in 1066, Domesday Book in 1086 recorded roughly <strong>190 tenants-in-chief</strong> holding directly from William. Fewer than five English tenants-in-chief remained, owning under five per cent of England’s land value. William kept twenty per cent, the Church held twenty-five per cent, and ten kinsmen led by <strong>Robert of Mortain</strong> held another quarter.',
        ],
      },
      {
        stage: 4,
        date: '1066–1087',
        title: 'How Land Tenure Tightened Control',
        tag: '⚖️ CONDITIONAL FEUDAL TENURE & RELIEF',
        actor: 'King William I & Feudal Tenants-in-Chief',
        trigger: 'King Owning Every Acre, making every baronial estate conditional on knight service.',
        desc: 'land grabs • feudal relief • forfeiture • castleries',
        connective:
          'Eliminated independent Anglo-Saxon bookland so every landowner owed their fortune—and heirs’ inheritance—directly to the King.',
        question: 'How did new Norman land rules strengthen William’s grip on barons?',
        level_4:
          'Under William, all land belonged ultimately to the King: heirs could no longer inherit automatically without paying royal relief, childless estates reverted to the Crown, and disloyal lords risked instant forfeiture.',
        image: '/images/anglo_saxon_norman/l07_b4_domesday_warwickshire_folio.jpg',
        image_alt:
          'Double-column Latin parchment folio of Great Domesday Book for Warwickshire recording estates before and after 1066 in black and red ink',
        caption:
          'Great Domesday Book folio for Warwickshire (1086), listing former Anglo-Saxon holders such as Earl Edwin alongside the new Norman tenants-in-chief who replaced them (Public Domain).',
        vss_stat: '100% of Land Held Directly or Indirectly From the King',
        vss_html:
          'Ending independent Saxon bookland, William declared all English land belonged to the Crown—requiring royal <strong>relief</strong> fees on inheritance and threatening traitors with instant forfeiture.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Beyond replacing English owners with Frenchmen, William altered land law to tighten royal control over Normans and Saxons alike. Under Edward, nobles held permanent charter bookland and free ceorls chose their own lords. Under William, one overriding rule applied everywhere: <strong>the King owned every acre</strong> in England.',
          '<span class="para-ref">[4.2]</span> Every baron or knight held estates strictly as a conditional tenant performing sworn military service. When a tenant-in-chief died, his heir knelt before William and paid a cash <strong>relief</strong> fixed by the King to inherit. Childless estates reverted straight to the Crown, and any rebellion brought instant <strong>forfeiture</strong>.',
        ],
      },
      {
        stage: 5,
        date: '1066–1087',
        title: 'How William Maintained Royal Power',
        tag: '👑 CROWN-WEARINGS, COINAGE, WRITS & OATHS',
        actor: 'William I on Royal Progress Across England',
        trigger: 'Military Might Married to Sacred Saxon Rituals, projecting legitimacy everywhere.',
        desc: 'maintained royal power • crown-wearings • coinage • writs',
        connective:
          'Fused visible terror and castles with traditional English royal ceremonies, coins, writs, and Church anointing.',
        question: 'How did William maintain royal power beyond military force?',
        level_4:
          'Alongside military strength and castles, William maintained royal power through royal journeys, public crown-wearings three times a year at Winchester, Westminster, and Gloucester, uniform silver pennies, sealed writs, and collective oaths.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Legitimacy Balance',
          title: 'How William I Maintained Royal Power (1066–87): Force vs Legitimacy',
          default_index: 0,
          caption: 'Slide between military deterrence and sacred Anglo-Saxon royal ceremonies to see how William secured obedience.',
          stops: [
            {
              short_label: '1. Visible Might',
              label: 'Military Reputation, Castles, Patronage & Terror',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'Unbeaten at Hastings, Exeter, York, and Ely, William convinced contemporaries God favoured his sword while castles and patronage bound barons to his survival.',
              traits: [
                { category: 'Battlefield Aura', glyph: 'leader', value: 'Crushed Every Rebellion (1068–75)' },
                { category: 'Land Leverage', glyph: 'law', value: 'Controlled Reliefs, Marriages & Forfeitures' },
                { category: 'Harsh Deterrent', glyph: 'people', value: 'Harrying Proved Cost of Defiance' },
              ],
            },
            {
              short_label: '2. Sacred Legitimacy',
              label: 'Crown-Wearings, Royal Coinage, Writs & Salisbury Oath',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              summary:
                'Rather than ruling solely as a foreign conqueror, William deliberately kept Anglo-Saxon royal symbols so subjects saw him as Edward the Confessor’s lawful successor.',
              traits: [
                { category: '3 Crown-Wearings', glyph: 'church', value: 'Easter (Winchester), Whitsun (Westminster), Xmas (Gloucester)' },
                { category: 'Coins & Seal', glyph: 'law', value: 'Royal Mints Re-Struck Pennies Every 2–3 Years' },
                { category: 'Royal Progress', glyph: 'people', value: 'Constant Itinerant Court & Mass Fealty Oaths' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l08_b4_william_great_seal.jpg',
        vss_stat: '3 Annual Crown-Wearings: Winchester, Westminster & Gloucester',
        vss_html:
          'William <strong>maintained royal power</strong> by pairing military strength and patronage with royal journeys, writs, re-minted silver coins, and three grand annual <strong>crown-wearings</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Terror alone could not hold England for twenty-one years, so William <strong>maintained royal power</strong> through sacred, lawful kingship. Travelling constantly across the shires with his household, he let great lords feel royal oversight directly. Three times each year William staged grand public <strong>crown-wearings</strong> at Winchester, Westminster, and Gloucester.',
          '<span class="para-ref">[5.2]</span> Keeping Anglo-Saxon bureaucracy intact, his chancery issued sealed <strong>writs</strong> in Latin after 1070. Meanwhile, royal mints re-stamped every silver penny with William’s crowned portrait every three years. Pairing unbeaten force and patronage with Edward’s laws and Church anointing made rebellion look both hopeless and sinful.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Orderic Vitalis Condemning the Harrying of the North (c1120s)',
        type: 'text',
        quote:
          'Nowhere else had William shown such cruelty. Shamefully he gave way to wrath and made no effort to restrain his fury, punishing the innocent along with the guilty. He ordered crops and herds, tools and food of every kind to be burned to ashes, so that more than 100,000 Christian folk of both sexes and all ages perished of famine. In my writings I have often praised William, yet for this barbarous act I dare not praise him.',
        provenance:
          'Orderic Vitalis, Ecclesiastical History (Book IV, c1120s).',
        question_badge: 'Source Provenance',
        question:
          'Why is Orderic Vitalis’s moral condemnation in Source A especially striking coming from an Anglo-Norman monk?',
        model_answer:
          'Although Orderic normally admired William as a pious church reformer and strong peacekeeper, the deliberate starvation of unarmed Christian men, women, and children shocked even sympathetic twelfth-century churchmen—though his 100,000 figure reflects rhetorical scale rather than a census.',
        context:
          'Even harsh eleventh-century warfare distinguished raiding soldiers from deliberately starving an entire Christian province in winter.',
        discussion_prompt:
          'Why do modern historians treat Orderic’s number of "100,000" cautiously while accepting Domesday evidence of massive depopulation?',
      },
      {
        letter: 'B',
        title: 'Source B: Abbot Aethelwig & Starving Northern Refugees at Evesham (1070)',
        type: 'text',
        quote:
          'Great numbers of old men, young folk, women, and little children fled in misery from the famine in Yorkshire and Staffordshire as far south as the town of Evesham. Abbot Aethelwig took pity upon all who reached him, feeding them daily as best he could, though many who had long gone starved died in the very act of eating.',
        provenance:
          'Translated from the Chronicle of Evesham Abbey / John of Worcester (recording events in Worcestershire in 1070).',
        question_badge: 'Human & Social Impact',
        question:
          'What does Source B reveal about the geographic reach and human consequences of the Harrying of the North?',
        model_answer:
          'Source B proves that devastation across Yorkshire and Staffordshire triggered a desperate refugee crisis stretching over a hundred miles south into Worcestershire, overwhelming monastic charity.',
        context:
          'English Abbot Aethelwig of Evesham was one of the few senior English churchmen trusted by William during the early 1070s.',
        discussion_prompt:
          'How does Source B corroborate Domesday Book’s later record of depopulated northern villages?',
      },
      {
        letter: 'C',
        title: 'Source C: Yorkshire Domesday Entry for Preston in Amounderness (1086)',
        type: 'text',
        quote:
          'Earl Tostig held Preston before 1066, with sixty-one outlying villages attached to it... Sixteen of these villages are inhabited by a few people, though how many live there is unknown. All the rest are waste [wasta]. Roger the Poitevin had it.',
        provenance:
          'Translated from Great Domesday Book, Yorkshire folios (1086).',
        question_badge: 'Cross-Referencing',
        question:
          'How useful is Source C for measuring the long-term impact of the 1069–70 Harrying AND changes in landownership?',
        model_answer:
          'Source C provides official 1086 administrative proof of both transformations at once: forty-five out of sixty-one settlements remained uncultivated waste sixteen years after 1070, while Tostig’s vast Anglo-Saxon estate had passed to Norman lord Roger the Poitevin.',
        context:
          'Across Yorkshire as a whole, Domesday land values fell by roughly two-thirds between 1066 and 1086.',
        discussion_prompt:
          'Could some Yorkshire holdings recorded as wasta in 1086 also reflect landlords hiding livestock from tax commissioners?',
      },
      {
        letter: 'D',
        title: 'Source D: Anglo-Saxon Chronicle (E-Text) on William’s Three Annual Crown-Wearings',
        type: 'text',
        quote:
          'Also he was very dignified: three times every year he wore his royal crown, as often as he was in England. At Easter he wore it at Winchester, at Whitsuntide at Westminster, and at Christmas at Gloucester; and then there were with him all the powerful men over all England—archbishops and bishops, abbots and earls, thegns and knights.',
        provenance:
          'Translated from the Peterborough Anglo-Saxon Chronicle (entry for 1087, written by an Englishman who had seen William at court).',
        question_badge: 'Political Symbolism',
        question:
          'Why were public crown-wearings described in Source D so effective in maintaining William’s royal power?',
        model_answer:
          'Gathering every bishop, abbot, earl, and baron at Winchester, Westminster, and Gloucester three times a year displayed William’s sacred, God-anointed majesty while letting him watch noble loyalty face-to-face and settle disputes.',
        context:
          'Choirs chanted Laudes Regiae hymns proclaiming "To William, crowned by God, life and victory!"',
        discussion_prompt:
          'Why did William deliberately hold crown-wearings in three separate cities across southern and western England?',
      },
      {
        letter: 'E',
        title: 'Source E: Petition of English Monks & Peasants Against Sheriff Picot of Cambridge',
        type: 'text',
        quote:
          'This Picot was a hungry lion, a prowling wolf, a crafty fox, a filthy pig, a shameless dog... He robbed the church of St Etheldreda of many estates and seized the common pasture of the townsfolk of Cambridge to build three watermills of his own.',
        provenance:
          'Translated from the Liber Eliensis, recording local Cambridgeshire grievances against Norman royal Sheriff Picot in the 1070s–80s.',
        question_badge: 'Subaltern Grievance',
        question:
          'What does Source E reveal about illegal Norman ‘land grabs’ alongside formal royal forfeitures?',
        model_answer:
          'Source E shows that greedy Norman sheriffs like Picot exploited English political weakness to seize church estates and village common pastures illegally, deepening local anger against Norman rule.',
        context:
          'Sheriffs kept whatever profit they collected above the fixed annual royal ‘farm’ sum, tempting ruthless extortion.',
        discussion_prompt:
          'Why did King William tolerate ruthless sheriffs like Picot so long as royal revenues arrived on time?',
      },
    ],
    vocab: [
      {
        term: 'Harrying of the North',
        definition:
          'William’s systematic winter 1069–70 scorched-earth campaign between the Humber and Tees that burned crops, seed, tools, and herds.',
      },
      {
        term: 'Wasta',
        definition:
          'Latin term meaning ‘waste’ recorded across roughly 60% of Yorkshire Domesday entries in 1086 for uncultivated, tax-less land.',
      },
      {
        term: 'Tenants-in-chief',
        definition:
          'Roughly 190 major barons, bishops, and abbots who held vast estates directly from King William in return for knight service.',
      },
      {
        term: 'Bookland',
        definition:
          'Pre-Conquest Anglo-Saxon charter land owned permanently that holders could pass on or sell far more freely than Norman feudal fiefs.',
      },
      {
        term: 'Castlery',
        definition:
          'Compact block of surrounding manors grouped together after 1066 specifically to supply, fund, and garrison a strategic Norman castle.',
      },
      {
        term: 'Feudal relief',
        definition:
          'Cash inheritance payment set by the King that an heir had to pay on kneeling before the monarch to reclaim a deceased lord’s estates.',
      },
      {
        term: 'Crown-wearings',
        definition:
          'Grand sacred ceremonies held at Easter (Winchester), Whitsun (Westminster), and Christmas (Gloucester) to display William’s royal authority.',
      },
      {
        term: 'Royal patronage',
        definition:
          'The King’s power to grant forfeited estates, offices, marriages, and titles to reward loyal followers and secure obedience.',
      },
    ],
    vocab_cloze_text:
      'During the winter [Harrying of the North] in 1069–70, royal troops burned barns and seed-corn so thoroughly that 60% of Yorkshire remained [Wasta] in 1086. Replacing independent Saxon [Bookland] with conditional estates, William concentrated wealth among ~190 Norman [Tenants-in-chief] and grouped lands around fortresses as a [Castlery]. Heirs paid a royal [Feudal relief] to inherit, while William reinforced [Royal patronage] through three annual [Crown-wearings] at Winchester, Westminster, and Gloucester.',
    do_now: [
      {
        stage: 1,
        question: 'Who led the eighteen-day defiance of Exeter against King William in early 1068?',
        answer: 'Countess Gytha (King Harold’s mother)',
        explanation: 'From KT 2.2: Gytha rallied Exeter before escaping by sea as William built Rougemont Castle.',
      },
      {
        stage: 2,
        question: 'Where were Norman Earl Robert Cumin and 700 soldiers burned and slain in January 1069?',
        answer: 'Durham',
        explanation: 'From KT 2.2: Cumin’s looting provoked a dawn uprising in Durham.',
      },
      {
        stage: 3,
        question: 'Which King of Denmark sent 240 ships up the Humber in September 1069?',
        answer: 'King Sweyn Estrithson',
        explanation: 'From KT 2.2: Sweyn’s fleet joined Edgar Aethling at York before accepting William’s silver.',
      },
      {
        stage: 4,
        question: 'On which marsh-ringed Cambridgeshire island did Hereward the Wake make his 1070–71 stand?',
        answer: 'The Isle of Ely',
        explanation: 'From KT 2.2: Hereward and Earl Morcar held Ely until monks revealed secret marsh paths.',
      },
      {
        stage: 5,
        question: 'How many houses were demolished in Lincoln to clear space for William’s royal castle?',
        answer: '166 houses',
        explanation: 'From KT 2.1: Urban house clearances made castles resented symbols of conquest.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Between which two northern rivers was the core devastation of the Harrying of the North concentrated in winter 1069–70?', options: ['Thames and Severn', 'Humber and Tees', 'Trent and Mersey', 'Tweed and Forth'], a: 'Humber and Tees', explanation: 'Yorkshire between the Humber and River Tees suffered systematic destruction, alongside marches into Cheshire and Staffordshire.' },
      { stage: 1, q: 'What key strategic aim—beyond revenge for York—drove William to burn northern farms and seed-corn?', options: ['Clearing woodland for sheep pastures', 'Making Yorkshire uninhabitable so future Danish fleets and northern guerrillas could never live off the land', 'Forcing villagers to move to Normandy', 'Building a canal from York to Chester'], a: 'Making Yorkshire uninhabitable so future Danish fleets and northern guerrillas could never live off the land', explanation: 'Scorched earth permanently denied Danish raiders and Scottish-backed rebels a northern supply base.' },
      { stage: 1, q: 'Why did carrying out the Harrying during midwinter (December 1069–March 1070) maximise its lethality?', options: ['Rivers were too dry to sail', 'Destroying stored grain, livestock, and spring seed-corn in freezing weather guaranteed both immediate death and multi-year famine', 'All English soldiers were fighting in France', 'Snow hid Norman castle walls'], a: 'Destroying stored grain, livestock, and spring seed-corn in freezing weather guaranteed both immediate death and multi-year famine', explanation: 'With no stored winter food and no seed or oxen for spring ploughing, famine lasted for years.' },
      { stage: 1, q: 'What symbolic ceremony did William stage inside ruined York on Christmas Day 1069?', options: ['He abdicated in favour of Robert Curthose', 'He ordered his royal regalia brought north and wore his crown publicly amid the ruins', 'He crowned Edgar Aethling Earl of York', 'He abolished geld taxes across Northumbria'], a: 'He ordered his royal regalia brought north and wore his crown publicly amid the ruins', explanation: 'Wearing his royal crown in ruined York proclaimed unshakeable sovereignty over the north.' },
      { stage: 2, q: 'How many people did Anglo-Norman chronicler Orderic Vitalis estimate died of famine after the Harrying?', options: ['More than 1,000', 'More than 10,000', 'More than 100,000', 'Over one million'], a: 'More than 100,000', explanation: 'Orderic wrote that over 100,000 perished from starvation and cold.' },
      { stage: 2, q: 'What desperate measure did some starving Yorkshire survivors take simply to obtain bread in 1070?', options: ['Joined William’s household knights', 'Bowed their heads into perpetual slavery on wealthier estates', 'Sailed to Iceland', 'Minted their own silver coins'], a: 'Bowed their heads into perpetual slavery on wealthier estates', explanation: 'Chronicler Simeon of Durham recorded free families selling themselves into slavery for food.' },
      { stage: 2, q: 'Roughly what proportion of Yorkshire holdings were still recorded as uncultivated wasta (‘waste’) in Domesday Book in 1086?', options: ['Around 5 per cent', 'Around 20 per cent', 'Around 60 per cent', '100 per cent'], a: 'Around 60 per cent', explanation: 'Sixteen years later in 1086, roughly 60% of Yorkshire holdings remained waste paying zero tax.' },
      { stage: 2, q: 'How far south did starving northern refugees walk seeking monastic charity in 1070?', options: ['As far as Worcestershire towns like Evesham', 'Only five miles south of York', 'Across the Channel to Bayeux', 'To Cornwall'], a: 'As far as Worcestershire towns like Evesham', explanation: 'Abbot Aethelwig of Evesham fed destitute refugees from Yorkshire and Staffordshire.' },
      { stage: 3, q: 'Roughly how many Anglo-Saxon thegns lost their independent estates between 1066 and 1086?', options: ['Fewer than 200', 'Over 4,000 thegns', 'Around 500 thegns', 'Zero—most kept their manors'], a: 'Over 4,000 thegns', explanation: 'Over 4,000 pre-Conquest English landholders were replaced by fewer than 200 major tenants-in-chief.' },
      { stage: 3, q: 'By 1086, roughly what percentage of English land by value remained in Anglo-Saxon hands?', options: ['Under 5 per cent', 'Around 35 per cent', 'Around 50 per cent', 'Around 75 per cent'], a: 'Under 5 per cent', explanation: 'Less than five per cent of England’s landed wealth remained with native English tenants-in-chief by 1086.' },
      { stage: 3, q: 'Roughly what share of England’s total landed wealth did King William keep directly in royal hands by 1086?', options: ['Around 2 per cent', 'Around 20 per cent (one-fifth)', 'Around 65 per cent', 'Around 90 per cent'], a: 'Around 20 per cent (one-fifth)', explanation: 'William held roughly 20% as royal demesne—double Edward’s share—alongside 25% Church and ~50% barons.' },
      { stage: 3, q: 'Which two half-brothers of King William became England’s wealthiest Norman lay and church magnates?', options: ['Lanfranc and FitzOsbern', 'Bishop Odo of Bayeux and Count Robert of Mortain', 'Ralph de Gael and Roger de Breteuil', 'Hugh d’Avranches and Walkelin'], a: 'Bishop Odo of Bayeux and Count Robert of Mortain', explanation: 'Robert of Mortain (793 manors) and Bishop Odo of Bayeux held vast estates across twenty+ shires.' },
      { stage: 4, q: 'What fundamental new legal principle governed ALL landownership across Norman England?', options: ['Every ceorl owned his strip outright', 'King William owned every acre of land in England directly or indirectly', 'The Pope could redistribute baronies annually', 'Shire courts elected local landlords'], a: 'King William owned every acre of land in England directly or indirectly', explanation: 'Ending permanent Saxon bookland, all land was held conditionally from the King in return for service.' },
      { stage: 4, q: 'What payment did an heir have to make to the King when a tenant-in-chief died in order to inherit the estates?', options: ['Wergild', 'A feudal relief', 'Peter’s Pence', 'The third penny'], a: 'A feudal relief', explanation: 'Setting high or low reliefs gave William powerful financial leverage over every baronial family.' },
      { stage: 4, q: 'What happened under Norman feudal custom if a tenant-in-chief died leaving no legitimate heirs?', options: ['Peasants divided the manor equally', 'The estate reverted (‘escheated’) straight back to King William to keep or re-grant', 'The sheriff automatically became owner', 'Neighbouring barons fought a duel for it'], a: 'The estate reverted (‘escheated’) straight back to King William to keep or re-grant', explanation: 'Escheat returned heirless fiefs to the royal land bank for fresh patronage.' },
      { stage: 4, q: 'How did Norman reorganisation affect free Anglo-Saxon ceorls between 1066 and 1086?', options: ['Most rose to become knights', 'Thousands lost their independent status and sank into unfree villeinage tied to Norman manors', 'They were exempted from labour service', 'They moved into castles'], a: 'Thousands lost their independent status and sank into unfree villeinage tied to Norman manors', explanation: 'Squeezed by higher rents and new Norman lords, the proportion of free ceorls/sokemen dropped sharply.' },
      { stage: 5, q: 'At which three cities did King William stage his grand annual royal crown-wearings?', options: ['Winchester (Easter), Westminster (Whitsun), and Gloucester (Christmas)', 'York, Durham, and Carlisle', 'Dover, Pevensey, and Hastings', 'Canterbury, Ely, and Norwich'], a: 'Winchester (Easter), Westminster (Whitsun), and Gloucester (Christmas)', explanation: 'The Anglo-Saxon Chronicle highlighted these three sacred seasonal crown-wearings.' },
      { stage: 5, q: 'After c1070, which language replaced Old English as the standard official language of William’s royal writs?', options: ['Greek', 'Latin', 'Old Norse', 'Welsh'], a: 'Latin', explanation: 'Following the 1069–70 rebellions and Lanfranc’s arrival, Latin replaced Old English on royal writs.' },
      { stage: 5, q: 'Why did King William travel constantly around England with his royal court rather than staying in one palace?', options: ['Westminster Abbey had burned down', 'Personal royal progresses let subjects see the King’s majesty, supervised sheriffs, and lived off royal manors across the shires', 'He feared naval attacks on London', 'Norman law banned living in cities'], a: 'Personal royal progresses let subjects see the King’s majesty, supervised sheriffs, and lived off royal manors across the shires', explanation: 'Itinerant kingship projected personal royal authority directly into regional shires.' },
      { stage: 5, q: 'How did royal coinage reinforce William’s authority across every market town in England?', options: ['Every silver penny bore William’s crowned portrait and mints were tightly controlled by the Crown', 'Barons were encouraged to mint private copper coins', 'Only French coins circulated after 1066', 'Coins were replaced by tally sticks'], a: 'Every silver penny bore William’s crowned portrait and mints were tightly controlled by the Crown', explanation: 'Maintaining high silver weight and William’s crowned image reached every subject who handled money.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of the Harrying of the North (1069–70). [4 marks]',
        feature1_model:
          'One feature of the Harrying of the North was systematic winter destruction of agricultural survival between the Humber and Tees. Mobile Norman troops burned barns, crops, ploughs, and spring seed-corn while slaughtering livestock so neither northern guerrillas nor future Danish fleets could live off the land.',
        feature2_model:
          'A second feature was devastating human famine and long-term economic waste. Orderic Vitalis estimated over 100,000 died as starving refugees fled south to Evesham, and sixteen years later in 1086 Domesday Book still recorded roughly 60% of Yorkshire holdings as uncultivated waste (wasta).',
      },
      q4b: {
        question: 'Explain why changes in landownership between 1066 and 1087 made Norman control of England much more secure. [12 marks]',
        stimulus: ['Forfeiture', 'Tenants-in-chief'],
        tier_l1:
          'Changes in landownership made William much safer because he took away land from Anglo-Saxon rebels using forfeiture and gave it to loyal Norman friends called tenants-in-chief. Also, William owned all the land himself so barons had to obey him and supply knights.',
        tier_l2:
          'First, widespread forfeiture removed the economic base of Anglo-Saxon resistance. After Hastings and the 1068–71 rebellions, over 4,000 English thegns lost their estates, leaving less than 5% of English land in Anglo-Saxon hands by 1086 so potential English rebels lacked wealth or armed followers. Second, concentrating land among roughly 190 loyal Norman tenants-in-chief—including trusted kinsmen like Odo of Bayeux and Robert of Mortain—placed castles and manors under men whose own survival depended on keeping William on the throne.',
        tier_l4:
          '<p>First, systematic forfeiture after Hastings and the 1068–71 rebellions permanently stripped the Anglo-Saxon warrior class of the wealth required to fund resistance. Over 4,000 English thegns lost independent ownership, either driven out or reduced to sub-tenants paying heavy rents, leaving under five per cent of English land in native hands by 1086. Without large Mercian or Northumbrian earldoms, dispossessed Englishmen could no longer raise regional armies.</p><p>Second, transferring half of England’s landed wealth to roughly 190 Norman tenants-in-chief—with a quarter held by ten close kinsmen and companions such as Robert of Mortain and William FitzOsbern—placed local military command in loyal Norman hands. Reorganising scattered Saxon holdings into compact castleries around new castles ensured each tenant-in-chief had the resources to garrison strongholds and police surrounding shires.</p><p>Finally, replacing permanent Anglo-Saxon bookland with conditional feudal tenure strengthened William’s grip over his own Norman barons as well. Because the King legally owned every acre in England, tenants-in-chief held estates strictly in return for knight quotas, heirs had to pay royal reliefs set by William to inherit, and any baron who plotted treason—as Roger de Breteuil discovered in 1075—faced instant forfeiture.</p>',
      },
    },
    four_corners: {
      prompt: 'Which mechanism did the most to keep England obedient to William I after 1070?',
      corners: [
        { label: 'Land Revolution', summary: 'Replacing 4,000 Saxon thegns with ~190 conditional Norman tenants-in-chief.' },
        { label: 'Harrying Deterrent', summary: 'Turning 60% of Yorkshire into waste proved the terrifying price of revolt.' },
        { label: 'Castles & Sheriffs', summary: '500 garrisons and ruthless royal sheriffs policing every shire.' },
        { label: 'Sacred Legitimacy', summary: 'Crown-wearings, re-minted coins, writs, and Church anointing.' },
      ],
    },
    standoff: {
      prompt: 'Historians debate the Harrying of the North (1069–70): was it calculated strategic warfare to prevent further invasions, or an excessive act of royal wrath that crippled northern England unnecessarily?',
      leftSide: {
        title: 'Calculated Strategic Denial',
        points: [
          'Aimed to deny Danish fleets and Scottish-backed rebels any agricultural supply base between Humber and Tees.',
          'Northern guerrillas had killed 3,700 Normans at Durham and York while refusing open pitched battle.',
          'Succeeded militarily in ending major Anglo-Danish rebellions in Yorkshire permanently after 1070.',
        ],
      },
      rightSide: {
        title: 'Excessive & Destructive Royal Wrath',
        points: [
          'Even sympathetic chronicler Orderic Vitalis condemned starving tens of thousands of unarmed Christian families.',
          'Left 60% of Yorkshire as uncultivated tax-less waste in 1086, crippling royal geld revenue for decades.',
          'Paid bribes to Sweyn’s Danes and compact castleries could have secured York without mass winter famine.',
        ],
      },
    },
  },
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Baronial Revolt & Royal Consolidation',
    title: 'KT 2.4: The Revolt of the Earls (1075), Waltheof’s Execution & Royal Power',
    enquiry: 'Why did two Norman earls and one Saxon earl rebel in 1075, and what did their defeat prove?',
    datesBadge: '1075–1076',
    topicLabel: 'Key Topic 2: William I in power: securing the kingdom, 1066–87',
    specification_anchor:
      '2.4 Revolt of the Earls, 1075: reasons for and features of the revolt; the defeat of the revolt and its effects, including the execution of Waltheof.',
    learning_objective:
      'Analyse why Ralph de Gael, Roger de Breteuil, and Earl Waltheof plotted the Revolt of the Earls in 1075, explain how Archbishop Lanfranc and English troops defeated it, and evaluate its consequences including Waltheof’s execution.',
    banner_image: '/images/anglo_saxon_norman/l08_banner_norwich_castle_keep.jpg',
    banner_caption:
      'Romanesque blind-arcaded stone keep of Norwich Castle on its steep Norman motte, where Countess Emma held out under siege during the Revolt of the Earls in 1075 (CC BY-SA 2.0).',
    bridges: ['Bridal Plot', 'Waltheof Confesses', 'Severn & Ouse Blocked', '200 Danish Ships', 'Winchester Axe'],
    stages: [
      {
        stage: 1,
        date: 'SPRING 1075',
        title: 'Conspirators & Causes of 1075',
        tag: '🍷 EXNING WEDDING FEAST & SHRINKING EARLDOMS',
        actor: 'Ralph de Gael, Roger de Breteuil & Earl Waltheof',
        trigger: 'Shrinking Second-Generation Earldoms & Forbidden Marriage, uniting three earls.',
        desc: 'Revolt of the Earls • 1075 • Ralph de Gael • Roger de Breteuil',
        connective:
          'United Ralph de Gael, Roger de Breteuil, and Earl Waltheof at Exning to depose William and summon 200 Danish ships.',
        question: 'Why did three earls plot the Revolt of the Earls in 1075?',
        level_4:
          'At an unauthorised wedding feast at Exning in 1075, Earls Ralph de Gael of East Anglia and Roger de Breteuil of Hereford resented William shrinking the lands and powers their fathers had held, drawing in last Saxon Earl Waltheof.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Conspiracy Dossier',
          title: 'The Three Conspirators of the Exning Bridal Plot (Spring 1075)',
          default_index: 0,
          caption:
            'Inspect each earl’s background and grievance to see why second-generation barons turned against King William.',
          items: [
            {
              tab_label: '1. Ralph de Gael',
              title: 'Earl of East Anglia (Anglo-Breton Son of Ralph the Staller)',
              dates: 'Groom at Exning',
              badge: 'Trimmed Estate & Breton Ties',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Grievance', value: 'Inherited Smaller, Less Powerful Earldom Than Father' },
                { label: 'Defiance', value: 'Married Roger’s Sister Emma Without Royal Permission' },
                { label: 'Foreign Link', value: 'Held Castles in Brittany Hostile to William' },
              ],
              takeaway:
                'Resented losing wealth and privilege compared with his father’s pre-1069 East Anglian earldom.',
            },
            {
              tab_label: '2. Roger de Breteuil',
              title: 'Earl of Hereford (Younger Son of William FitzOsbern)',
              dates: 'Inherited Hereford 1071',
              badge: 'Sheriff Interference',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Father’s Giant Shoes', value: 'FitzOsbern Had Died in Flanders in 1071' },
                { label: 'Grievance', value: 'Royal Sheriffs Now Interfered Inside His Marcher Courts' },
                { label: 'Reduced Land', value: 'Denied His Father’s Full Wessex/Isle of Wight Power' },
              ],
              takeaway:
                'Furious that William sent royal sheriffs into Herefordshire once the immediate Welsh crisis eased.',
            },
            {
              tab_label: '3. Earl Waltheof',
              title: 'Earl of Northumbria (Last Surviving Anglo-Saxon Earl)',
              dates: 'Son of Siward; Married Judith',
              badge: 'Reluctant Conspirator',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Past Pardon', value: 'Pardoned After 1069 York Revolt & Wed William’s Niece' },
                { label: 'Temptation', value: 'Offered One-Third of England + Danish Fleet Tie' },
                { label: 'Second Thoughts', value: 'Soon Lost Nerve & Confessed Plot to Lanfranc' },
              ],
              takeaway:
                'Ralph and Roger needed Waltheof’s English name and old Anglo-Danish links to invite King Sweyn’s son Cnut.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l08_banner_norwich_castle_keep.jpg',
        vss_stat: 'Spring 1075: 3 Earls Plot to Split England in Three',
        vss_html:
          'The <strong>Revolt of the Earls</strong> in <strong>1075</strong> began at Exning when <strong>Ralph de Gael</strong> and <strong>Roger de Breteuil</strong>—angry over trimmed earldoms and sheriffs—drew in Saxon <strong>Earl Waltheof</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Unlike earlier English uprisings, the <strong>Revolt of the Earls</strong> in <strong>1075</strong> came from inside William’s ruling circle while the King was in Normandy. Anglo-Breton <strong>Ralph de Gael</strong> of East Anglia and Norman <strong>Roger de Breteuil</strong> of Hereford inherited smaller estates than their fathers. Roger also resented royal sheriffs intruding into his Marcher courts.',
          '<span class="para-ref">[1.2]</span> Defying William’s ban, Roger married his sister Emma to Ralph at a feast at <strong>Exning</strong> in Cambridgeshire. Over wine, they recruited England’s last major Anglo-Saxon noble, <strong>Earl Waltheof</strong> of Northumbria. Together they plotted to depose William, split England in three, and summon 200 Danish ships under Prince Cnut.',
        ],
      },
      {
        stage: 2,
        date: 'SUMMER 1075',
        title: 'Waltheof’s Confession & Lanfranc’s Action',
        tag: '⛪ CONFESSION, EXCOMMUNICATION & CONTAINMENT',
        actor: 'Archbishop Lanfranc, Bishop Wulfstan & Bishop Odo',
        trigger: 'Waltheof’s Confession to Lanfranc, alerting royal garrisons before rebels linked up.',
        desc: 'Lanfranc • Wulfstan • Severn • Norwich siege',
        connective:
          'Pinned Roger west of the River Severn and trapped Ralph’s forces in East Anglia without William even needing to cross the Channel.',
        question: 'How did Lanfranc and loyal English forces crush the 1075 revolt?',
        level_4:
          'After anxious Waltheof confessed the plot to Archbishop Lanfranc, Lanfranc excommunicated Roger and coordinated Anglo-Norman garrisons and loyal English fyrd under Bishop Wulfstan and Bishop Odo to block the Severn and besiege Norwich.',
        image: '/images/anglo_saxon_norman/ki_bishop_odo_bayeux.jpg',
        image_alt:
          'Bayeux Tapestry Scene 43 showing tonsured Bishop Odo of Bayeux seated at the centre of a curved banquet table blessing food and wine on English soil',
        caption:
          'Bayeux Tapestry Scene 43 depicting William’s half-brother Bishop Odo of Bayeux, who led royal forces alongside Bishop Geoffrey of Coutances to crush Ralph de Gael’s East Anglian rebels in 1075 (Public Domain).',
        vss_stat: 'Zero Need for William to Return Until Autumn 1075',
        vss_html:
          'Prompted by Waltheof’s confession, Regent <strong>Lanfranc</strong> excommunicated Roger while English Bishop Wulfstan and Norman <strong>Bishop Odo</strong> blocked the Severn and besieged Emma inside Norwich Castle.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Almost immediately in summer <strong>1075</strong>, uneasy <strong>Waltheof</strong> lost his nerve and confessed the plot to Regent <strong>Archbishop Lanfranc</strong>. Lanfranc urged Waltheof to seek William’s mercy in Normandy and wrote warning Roger de Breteuil to step back. When Roger refused, Lanfranc excommunicated him and put royal castellans on instant alert.',
          '<span class="para-ref">[2.2]</span> Crucially, ordinary Englishmen and surviving English prelates fought for the Crown rather than joining the earls. In Worcestershire, English <strong>Bishop Wulfstan</strong> and Sheriff Urse mustered the local fyrd to block the <strong>River Severn</strong>, trapping Roger inside Herefordshire. Eastward, <strong>Bishop Odo</strong> routed Ralph near Cambridge and besieged bride Emma inside <strong>Norwich Castle</strong>.',
        ],
      },
      {
        stage: 3,
        date: 'AUTUMN 1075–MAY 1076',
        title: 'Defeat of the Revolt & Execution of Waltheof',
        tag: '⚰️ LATE DANISH FLEET & WINCHESTER BEHEADING',
        actor: 'Prince Cnut’s Danes, Countess Emma & Earl Waltheof',
        trigger: 'Three-Month Siege of Norwich & Harsh Treason Law, sealing contrasting fates.',
        desc: 'defeat of the revolt • execution of Waltheof • 31 May 1076',
        connective:
          'Showed the double standard of Norman justice: life prison for Norman Roger, safe passage for Emma, and death for Saxon Waltheof.',
        question: 'How did William punish the three rebels including Earl Waltheof?',
        level_4:
          'Countess Emma held Norwich Castle for three months before winning safe passage to Brittany as Prince Cnut’s 200 Danish ships arrived too late and looted York; William jailed Norman Roger for life yet beheaded Saxon Earl Waltheof at Winchester in May 1076.',
        image: '/images/anglo_saxon_norman/l08_b2_crowland_abbey_waltheof.jpg',
        image_alt:
          'Soaring medieval stone ruins and surviving north aisle tower of Crowland Abbey in the Lincolnshire Fens',
        caption:
          'Crowland Abbey in Lincolnshire, where executed Anglo-Saxon Earl Waltheof was reburied with honour and revered by local English people as a miracle-working martyr (CC BY-SA 4.0).',
        vss_stat: '31 May 1076: Only Senior Noble Executed by William',
        vss_html:
          'Following the <strong>defeat of the revolt</strong> and late Danish looting of York, William jailed Roger for life yet ordered the <strong>execution of Waltheof</strong> at Winchester on 31 May 1076.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Courageous Countess <strong>Emma</strong> defended Norwich Castle for three months while Ralph sailed away to fetch Danish aid. She won honourable safe passage to Brittany for her garrison before surrendering. Only after the <strong>defeat of the revolt</strong> did Prince Cnut’s 200 Danish ships arrive, looting York Minster before sailing to Flanders.',
          '<span class="para-ref">[3.2]</span> At Christmas 1075, William handed out starkly unequal punishments. Captured Bretons were blinded, Ralph lost all English lands, and Norman <strong>Roger de Breteuil</strong> faced life imprisonment because Normans shunned executing barons. Under harsh Anglo-Saxon treason law, however, England’s last Saxon earl suffered the <strong>execution of Waltheof</strong> outside Winchester on <strong>31 May 1076</strong>.',
        ],
      },
      {
        stage: 4,
        date: '1076–1087',
        title: 'Effects on Anglo-Norman Power',
        tag: '🛡️ END OF DANISH INVASIONS & SAXON EARLS',
        actor: 'King William I, Loyal Fyrd & Crowland Monks',
        trigger: 'English Refusal to Back Rebels, proving the Conquest inside England was secure.',
        desc: 'effects • English fyrd • Crowland cult • Brittany siege',
        connective:
          'Confirmed Anglo-Saxon rebellion was finished inside England while shifting future conflict across the Channel to Brittany and Normandy.',
        question: 'What did the defeat of the 1075 revolt prove about Norman England?',
        level_4:
          'The 1075 defeat proved Anglo-Saxon resistance was over—since English bishops and fyrd fought against the rebels—eliminated the last Saxon earl, ended actual Danish landings, and shifted William’s troubles onto continental rivals in Brittany and France.',
        image: '/images/anglo_saxon_norman/l08_b4_william_great_seal.jpg',
        image_alt:
          'Both sides of the Great Seal of King William I showing him enthroned in majesty as King of the English on one face and riding armoured as Duke of the Normans on the other',
        caption:
          'The double-sided Great Seal of William the Conqueror, portraying him enthroned with sword and orb as King of the English and armoured on horseback as Duke of the Normans (Public Domain).',
        vss_stat: '1075–87: Zero Further Rebellions Inside England',
        vss_html:
          'Crushing 1075 proved Anglo-Saxon rebellion was dead: English fyrd men backed Lanfranc, Waltheof’s death ended Saxon earldoms, and threats shifted to Dol in Brittany and Normandy.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Politically, the 1075 defeat strengthened <strong>Norman</strong> England across four lasting effects. Support from Bishop Wulfstan, Abbot Aethelwig, and English fyrd levies proved English communities preferred royal peace under Lanfranc to baronial civil war. Meanwhile, beheading Waltheof removed the last Anglo-Saxon earl, even as locals honoured his tomb at <strong>Crowland Abbey</strong>.',
          '<span class="para-ref">[4.2]</span> Leaving Hereford and East Anglia vacant shrank great earldoms further and boosted royal sheriffs across the shires. Cnut’s abortive 1075 raid also proved the last Viking fleet ever to land in England. Yet when Ralph escaped to Brittany and King Philip I relieved <strong>Dol</strong> in 1076, conflict shifted across the Channel.',
        ],
      },
      {
        stage: 5,
        date: '1066–1087',
        title: 'Key Topic 2 Synthesis: Securing the Kingdom',
        tag: '🏛️ FROM CONQUEROR TO UNCHALLENGED KING',
        actor: 'King William I, Lanfranc & Royal Sheriffs',
        trigger: 'Eleven Years Without English Revolt (1076–87), crowning William’s consolidation.',
        desc: 'castles • land transfer • regency • deterrence',
        connective:
          'Enabled William to spend three-quarters of his final decade across the Channel in Normandy while England stayed peaceful and taxed.',
        question: 'Why did England face zero internal rebellions between 1076 and 1087?',
        level_4:
          'Between 1076 and 1087 England saw zero internal revolts because 500 castles, northern devastation, 95% Norman landownership, Lanfranc’s regency, and Waltheof’s execution convinced both Saxons and Norman barons that rebellion could not succeed.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Key Topic 2 Synthesis',
          title: 'Securing the Kingdom (1066–87): Comparing 1068–71 vs 1075',
          default_index: 0,
          caption: 'Compare the popular Anglo-Saxon risings of 1068–71 with the isolated baronial plot of 1075.',
          stops: [
            {
              short_label: '1. 1068–71 Risings',
              label: 'Mass Anglo-Saxon Resistance Needed William in Person',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              summary:
                'Across Exeter, Mercia, York, and Ely, dispossessed English subjects rallied around Godwin kin, Edgar Aethling, and Hereward—requiring William’s personal winter campaigns.',
              traits: [
                { category: 'Rebel Base', glyph: 'people', value: 'Anglo-Saxon Earls, Thegns & Townsfolk' },
                { category: 'Royal Response', glyph: 'leader', value: 'William Led Sieges & Harrying in Person' },
                { category: 'Aftermath', glyph: 'law', value: 'Triggered 95% Land Transfer to Normans' },
              ],
            },
            {
              short_label: '2. 1075 Revolt',
              label: 'Isolated Baronial Plot Crushed Without William Returning',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              summary:
                'By 1075 Norman castles, Lanfranc’s regency, and English war-weariness were so entrenched that rebel earls were contained before William even left Normandy.',
              traits: [
                { category: 'Rebel Base', glyph: 'leader', value: 'Disgruntled Second-Generation Norman Earls' },
                { category: 'English Stance', glyph: 'people', value: 'Wulfstan & Fyrd Actively Blocked Rebels' },
                { category: 'Proof of Grip', glyph: 'church', value: 'William Spent ~75% of 1076–87 Safely in Normandy' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l08_b2_crowland_abbey_waltheof.jpg',
        vss_stat: '1076–87: ~75% of William’s Time Spent in Normandy',
        vss_html:
          'With castles, sheriffs, Norman landownership, and Lanfranc’s regency locked in place after 1075, England remained completely free of internal rebellion until William’s death in 1087.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Stepping back across Key Topic 2 shows how firmly William’s grip hardened between 1066 and 1076. Earlier popular English uprisings in 1068–71 had required frantic winter marches from Exeter to York and Ely. By 1075, castles, sheriffs, and <strong>Lanfranc’s regency</strong> defeated two rebel earls before William even boarded ship.',
          '<span class="para-ref">[5.2]</span> Consequently, England experienced zero internal rebellions between <strong>1076 and 1087</strong>. Secure royal government let William spend three-quarters of his final decade defending Normandy while English taxes flowed into Winchester. Only across the Channel, among French rivals and his own eldest son, would the ageing Conqueror face fresh defiance.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Anglo-Saxon Chronicle (E-Text) on the Exning Wedding Plot (1075)',
        type: 'text',
        quote:
          'There was that bride-ale that was the ruin of many men: there Earl Roger gave his sister to Earl Ralph at Exning, and there was Earl Waltheof, and bishops and abbots, and they took counsel there how they might drive their lord the King out of his kingdom.',
        provenance:
          'Translated from the Peterborough Anglo-Saxon Chronicle (entry for 1075).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from the English chronicler’s tone in Source A toward the 1075 rebel earls?',
        model_answer:
          'Calling William "their lord the King" and lamenting the wedding as "the ruin of many men" shows that by 1075 English monastic writers viewed the conspiracy as reckless baronial treason rather than a patriotic liberation struggle.',
        context:
          'Ordinary English shires dreaded another round of Danish plunder and royal scorched-earth retaliation.',
        discussion_prompt:
          'Why had English attitudes shifted from backing Edgar Aethling in 1069 to opposing rebel earls in 1075?',
      },
      {
        letter: 'B',
        title: 'Source B: Archbishop Lanfranc’s Letter to King William During the Siege of Norwich (1075)',
        type: 'text',
        quote:
          'I would gladly see you, my lord, as an angel of God, yet do not trouble yourself to cross the sea at this moment for such traitors! Earl Ralph and his followers have fled, our army pursues them daily, and within a few days we trust with God’s mercy to report Norwich Castle surrendered into your hands. Glory be to God on high: your kingdom is being cleansed of the filth of Bretons!',
        provenance:
          'Translated from the surviving Latin correspondence of Archbishop Lanfranc of Canterbury to King William in Normandy, summer 1075.',
        question_badge: 'Historical Utility',
        question:
          'How useful is Source B as direct primary evidence for how Norman government functioned in 1075?',
        model_answer:
          'Written during the crisis itself by Regent Lanfranc to William in Normandy, Source B proves directly that centralised royal administration, church leadership, and loyal garrisons were strong enough to crush earls without William needing to leave France.',
        context:
          'Lanfranc’s letters survive in contemporary Canterbury collections, providing rare verbatim administrative evidence.',
        discussion_prompt:
          'Why did Lanfranc single out "Bretons" in his letter when praising the cleansing of the kingdom?',
      },
      {
        letter: 'C',
        title: 'Source C: Archbishop Lanfranc’s Warning Letter to Earl Roger de Breteuil (1075)',
        type: 'text',
        quote:
          'It grieves me more than I can say to hear rumours of disloyalty concerning you, whom I love for your late father William FitzOsbern’s sake. Remember how gloriously your father served his lord; I beg and command you not to stain your noble lineage with the disgrace of treason, and come speak with me immediately.',
        provenance:
          'Translated from Archbishop Lanfranc’s Latin letters to Earl Roger of Hereford before excommunicating him in 1075.',
        question_badge: 'Church-State Power',
        question:
          'How did Lanfranc combine personal persuasion and spiritual power against Roger de Breteuil?',
        model_answer:
          'Source C shows Lanfranc appealing first to feudal honour and memory of Roger’s loyal father FitzOsbern to split the plotters peacefully—before wielding excommunication once Roger refused to back down.',
        context:
          'Excommunication barred a Christian lord from church sacraments and undermined his knights’ oaths of obedience.',
        discussion_prompt:
          'Why was excommunicating Roger de Breteuil a powerful military weapon as well as a spiritual one?',
      },
      {
        letter: 'D',
        title: 'Source D: Orderic Vitalis on the Execution of Earl Waltheof at Winchester (31 May 1076)',
        type: 'text',
        quote:
          'Early in the morning while the townsfolk of Winchester still slept—lest they wake and rescue so noble a countryman—Norman guards led Earl Waltheof up St Giles’s Hill. Kneeling in prayer, he had reached the words "Lead us not into temptation" when the impatient executioner struck off his head; and men standing nearby swore they heard the severed head finish softly in a clear voice: "But deliver us from evil. Amen."',
        provenance:
          'Orderic Vitalis, Ecclesiastical History (Book IV, c1120s, written after visiting Crowland Abbey in Lincolnshire).',
        question_badge: 'Martyrdom & Provenance',
        question:
          'What do both the dawn timing and the miracle story in Source D reveal about English feelings toward Waltheof’s execution?',
        model_answer:
          'Executing Waltheof before dawn shows Normans still feared popular English sympathy in Winchester, while the miracle legend recorded via Crowland monks shows dispossessed Englishmen turning their last executed earl into a saintly martyr.',
        context:
          'Lanfranc himself declared Waltheof died a penitent Christian innocent of active fighting, though Abbot Ingulf promoted miracles at Crowland.',
        discussion_prompt:
          'Why did William spare Norman rebel Roger de Breteuil’s life yet execute Saxon Earl Waltheof who had confessed?',
      },
      {
        letter: 'E',
        title: 'Source E: Female Agency Under Siege — Countess Emma Holding Norwich Castle (1075)',
        type: 'text',
        quote:
          'After Earl Ralph sailed away toward Denmark to hasten foreign ships, his young bride Emma remained behind inside Norwich Castle, commanding the garrison steadfastly against daily assaults and siege engines until she secured sworn royal guarantees of life and safe passage overseas for all her followers.',
        provenance:
          'Adapted from Orderic Vitalis and John of Worcester on the three-month siege of Norwich Castle in summer 1075.',
        question_badge: 'Female Agency',
        question:
          'What does Countess Emma’s three-month defence of Norwich Castle demonstrate about both noblewomen and castles?',
        model_answer:
          'Source E demonstrates that eleventh-century noblewomen exercised active military command during sieges and that a well-provisioned royal castle enabled defenders to hold out for months and negotiate honourable surrender terms.',
        context:
          'Countess Emma rejoined Ralph in Brittany and later accompanied him on the First Crusade in 1096.',
        discussion_prompt:
          'Compare Countess Gytha at Exeter (1068) and Countess Emma at Norwich (1075): how did noblewomen shape resistance across both eras?',
      },
    ],
    vocab: [
      {
        term: 'Revolt of the Earls',
        definition:
          'The 1075 baronial conspiracy hatched at Exning by Earls Ralph de Gael, Roger de Breteuil, and Waltheof to overthrow William.',
      },
      {
        term: 'Ralph de Gael',
        definition:
          'Anglo-Breton Earl of East Anglia whose unauthorised 1075 marriage to Roger’s sister Emma sparked the Exning conspiracy.',
      },
      {
        term: 'Roger de Breteuil',
        definition:
          'Norman Earl of Hereford (son of FitzOsbern) who rebelled in 1075 over lost land and sheriff interference and was jailed for life.',
      },
      {
        term: 'Earl Waltheof',
        definition:
          'Earl of Northumbria and last surviving Anglo-Saxon earl, beheaded outside Winchester on 31 May 1076 despite confessing the plot.',
      },
      {
        term: 'Excommunication',
        definition:
          'Formal expulsion from the Christian Church and its sacraments, wielded by Archbishop Lanfranc against Roger de Breteuil in 1075.',
      },
      {
        term: 'Bishop Wulfstan',
        definition:
          'Respected Anglo-Saxon Bishop of Worcester whose loyal English militia helped block Roger de Breteuil from crossing the River Severn.',
      },
      {
        term: 'Prince Cnut',
        definition:
          'Son of King Sweyn of Denmark who arrived too late off eastern England in autumn 1075 with 200 ships and looted York Minster.',
      },
      {
        term: 'Crowland Abbey',
        definition:
          'Lincolnshire Fenland monastery where executed Earl Waltheof was buried and venerated by English locals as a martyr.',
      },
    ],
    vocab_cloze_text:
      'In spring 1075, the [Revolt of the Earls] united East Anglian [Ralph de Gael], Hereford’s [Roger de Breteuil], and Saxon [Earl Waltheof]. Alerted by Waltheof’s confession, Lanfranc used [Excommunication] against Roger while loyal [Bishop Wulfstan] blocked the Severn bridges. After Norwich fell, [Prince Cnut] arrived too late with 200 Danish ships, and following Waltheof’s execution in May 1076 English monks honoured his tomb at [Crowland Abbey].',
    do_now: [
      {
        stage: 1,
        question: 'In which winter did William carry out the Harrying of the North?',
        answer: 'Winter 1069–70',
        explanation: 'From KT 2.3: Royal detachments devastated Yorkshire between December 1069 and spring 1070.',
      },
      {
        stage: 2,
        question: 'Roughly what percentage of Yorkshire holdings were recorded as waste (wasta) in 1086?',
        answer: 'Around 60 per cent',
        explanation: 'From KT 2.3: Domesday Book recorded roughly 60% of Yorkshire holdings as uncultivated waste.',
      },
      {
        stage: 3,
        question: 'Under 5% of English land remained in Anglo-Saxon hands by 1086—roughly how many thegns had been dispossessed?',
        answer: 'Over 4,000 Anglo-Saxon thegns',
        explanation: 'From KT 2.3: Over 4,000 thegns were replaced by ~190 mostly Norman tenants-in-chief.',
      },
      {
        stage: 4,
        question: 'What cash inheritance payment did an heir pay King William to reclaim a deceased baron’s fief?',
        answer: 'A feudal relief',
        explanation: 'From KT 2.3: Reliefs gave the King direct financial leverage over baronial succession.',
      },
      {
        stage: 5,
        question: 'Who received the Marcher Earldom of Hereford in 1067 before dying in Flanders in 1071?',
        answer: 'William FitzOsbern',
        explanation: 'From KT 2.1: FitzOsbern was the father of 1075 rebel Roger de Breteuil.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Where did the 1075 conspirators hatch their plot during an unauthorised wedding feast?', options: ['Berkhamsted in Hertfordshire', 'Exning in Cambridgeshire', 'Old Sarum in Wiltshire', 'Pevensey in Sussex'], a: 'Exning in Cambridgeshire', explanation: 'Ralph de Gael married Roger de Breteuil’s sister Emma at Exning in spring 1075.' },
      { stage: 1, q: 'Why did Earls Ralph de Gael and Roger de Breteuil resent King William in 1075?', options: ['William banned them from owning warhorses', 'They inherited smaller estates and weaker powers than their fathers while royal sheriffs interfered in their shires', 'They wanted Edgar Aethling crowned king', 'William forced them to become monks'], a: 'They inherited smaller estates and weaker powers than their fathers while royal sheriffs interfered in their shires', explanation: 'Once England calmed after 1071, William trimmed second-generation earldoms and expanded sheriff oversight.' },
      { stage: 1, q: 'Whose son was rebel Earl Roger de Breteuil of Hereford?', options: ['Bishop Odo’s son', 'William FitzOsbern’s son', 'Earl Godwin’s son', 'Robert of Mortain’s son'], a: 'William FitzOsbern’s son', explanation: 'Roger inherited Hereford after his father William FitzOsbern died fighting in Flanders in 1071.' },
      { stage: 1, q: 'Why was recruiting Earl Waltheof of Northumbria so attractive to Ralph and Roger?', options: ['Waltheof owned 200 warships', 'As England’s last great Anglo-Saxon earl, Waltheof offered potential English support and links to Denmark', 'Waltheof controlled Dover Castle', 'Waltheof was Archbishop of York'], a: 'As England’s last great Anglo-Saxon earl, Waltheof offered potential English support and links to Denmark', explanation: 'Married to William’s niece Judith, Waltheof was the sole surviving senior Saxon earl with Anglo-Danish prestige.' },
      { stage: 2, q: 'Where was King William when the Revolt of the Earls broke out in spring 1075?', options: ['Besieging Ely', 'Across the Channel in Normandy', 'In Scotland fighting Malcolm III', 'On pilgrimage to Rome'], a: 'Across the Channel in Normandy', explanation: 'The plotters timed their rising to exploit William’s absence in Normandy.' },
      { stage: 2, q: 'How did Regent Archbishop Lanfranc learn the details of the 1075 conspiracy so quickly?', options: ['Countess Emma sent a secret letter', 'Uneasy Earl Waltheof lost his nerve and confessed the plot directly to Lanfranc', 'King Sweyn warned Canterbury', 'Sheriff Picot overheard the wedding'], a: 'Uneasy Earl Waltheof lost his nerve and confessed the plot directly to Lanfranc', explanation: 'Waltheof confessed to Lanfranc (and possibly after his wife Judith grew suspicious) and sailed to ask William’s pardon.' },
      { stage: 2, q: 'What spiritual weapon did Archbishop Lanfranc deploy against Earl Roger de Breteuil when Roger ignored warnings?', options: ['Trial by hot iron', 'Excommunication from the Church', 'Interdict on Normandy', 'Papal deposition'], a: 'Excommunication from the Church', explanation: 'Excommunicating Roger stripped his rebellion of religious legitimacy.' },
      { stage: 2, q: 'How did Anglo-Saxon Bishop Wulfstan of Worcester and local English fyrd troops respond to the 1075 revolt?', options: ['They joined Roger de Breteuil eagerly', 'They fought loyally for the Crown alongside Sheriff Urse to block Roger crossing the River Severn', 'They fled into Wales', 'They stayed neutral inside Worcester Cathedral'], a: 'They fought loyally for the Crown alongside Sheriff Urse to block Roger crossing the River Severn', explanation: 'Loyal English support on the Severn prevented Roger uniting with Ralph in the Midlands.' },
      { stage: 3, q: 'Who commanded the three-month defence of Norwich Castle after Earl Ralph sailed away to seek Danish aid?', options: ['Earl Waltheof', 'Ralph’s new bride Countess Emma', 'Countess Gytha', 'Hereward the Wake'], a: 'Ralph’s new bride Countess Emma', explanation: 'Countess Emma held Norwich Castle until negotiating safe passage to Brittany for herself and her garrison.' },
      { stage: 3, q: 'What did Prince Cnut’s 200 Danish warships do when they finally arrived off eastern England in autumn 1075?', options: ['Stormed London Bridge', 'Found the revolt already crushed, plundered York Minster, and sailed away to Flanders', 'Crowned Waltheof in Norwich', 'Defeated Bishop Odo at sea'], a: 'Found the revolt already crushed, plundered York Minster, and sailed away to Flanders', explanation: 'Arriving too late to save Norwich, Cnut dared not fight William in open battle and raided York before leaving.' },
      { stage: 3, q: 'How was Norman rebel Roger de Breteuil punished at Christmas 1075?', options: ['Beheaded at Winchester', 'Pardoned and restored to Hereford', 'Forfeited all lands and imprisoned for the rest of his life', 'Fined twenty shillings'], a: 'Forfeited all lands and imprisoned for the rest of his life', explanation: 'Under Norman custom barons were imprisoned and forfeited rather than executed.' },
      { stage: 3, q: 'What happened to Anglo-Saxon Earl Waltheof on 31 May 1076?', options: ['He was restored to Northumbria', 'He was beheaded on St Giles’s Hill outside Winchester', 'He escaped to Brittany with Ralph', 'He became Abbot of Crowland'], a: 'He was beheaded on St Giles’s Hill outside Winchester', explanation: 'Repeated involvement in 1069 and 1075—plus Anglo-Saxon treason law—led William to execute Waltheof.' },
      { stage: 4, q: 'Where was Earl Waltheof’s body reburied, becoming a shrine for English pilgrims?', options: ['Battle Abbey', 'Crowland Abbey in Lincolnshire', 'Saint-Étienne in Caen', 'Durham Cathedral'], a: 'Crowland Abbey in Lincolnshire', explanation: 'Waltheof had been a generous patron of Crowland Abbey, whose monks recorded healing miracles at his tomb.' },
      { stage: 4, q: 'What did William do with the forfeited earldoms of Hereford and East Anglia after 1075?', options: ['Granted them to Robert Curthose', 'Left both earldoms vacant to prevent future over-mighty regional earls', 'Gave them to Bishop Wulfstan', 'Sold them to Prince Cnut'], a: 'Left both earldoms vacant to prevent future over-mighty regional earls', explanation: 'Leaving forfeited earldoms unfilled strengthened central royal control through sheriffs.' },
      { stage: 4, q: 'What happened when William pursued Ralph de Gael to besiege Dol Castle in Brittany in 1076?', options: ['William conquered all of Brittany', 'King Philip I of France marched up to relieve Dol, forcing William into a rare continental retreat', 'Ralph surrendered and returned to Norwich', 'Prince Cnut burned Rouen'], a: 'King Philip I of France marched up to relieve Dol, forcing William into a rare continental retreat', explanation: 'Defeat at Dol in 1076 showed that while England was secure, William’s continental rivals were uniting against him.' },
      { stage: 4, q: 'Why was Prince Cnut’s abortive 1075 expedition historically significant for Viking England?', options: ['It established a permanent Danish base at Hull', 'It proved the very last time a Danish Viking fleet actually landed on English soil', 'It sank William’s entire Channel fleet', 'It captured Archbishop Lanfranc'], a: 'It proved the very last time a Danish Viking fleet actually landed on English soil', explanation: 'Although Cnut threatened invasion again in 1085 (prompting Domesday), no Danish fleet ever landed again after 1075.' },
      { stage: 5, q: 'How did the social background of the 1075 rebel leaders differ fundamentally from the 1068–71 rebels?', options: ['1075 was led by enslaved thralls', '1075 was led primarily by second-generation Anglo-Norman earls rather than dispossessed Anglo-Saxons', '1075 was led by Welsh princes alone', '1075 was led by parish priests'], a: '1075 was led primarily by second-generation Anglo-Norman earls rather than dispossessed Anglo-Saxons', explanation: 'Ralph and Roger belonged to William’s own victorious elite.' },
      { stage: 5, q: 'Roughly how many internal rebellions broke out inside England between 1076 and William’s death in 1087?', options: ['Zero internal rebellions', 'Three major rebellions', 'Seven rebellions', 'Continuous annual revolts'], a: 'Zero internal rebellions', explanation: 'England remained completely free of internal rebellion for the final eleven years of William’s reign.' },
      { stage: 5, q: 'Roughly what proportion of his time between 1076 and 1087 was King William able to spend outside England in Normandy?', options: ['Under 10 per cent', 'Around 25 per cent', 'Around 75 per cent (three-quarters)', '100 per cent'], a: 'Around 75 per cent (three-quarters)', explanation: 'Secure castles, sheriffs, and Lanfranc’s regency let William spend roughly three-quarters of his final decade in France.' },
      { stage: 5, q: 'Why did ordinary Anglo-Saxon shires back Lanfranc rather than joining the 1075 rebel earls?', options: ['Lanfranc abolished all feudal labour', 'War-weary English communities feared baronial anarchy, Danish looting, and another royal Harrying far more than royal peace', 'Ralph promised to double geld taxes', 'Every thegn had recovered his 1066 lands'], a: 'War-weary English communities feared baronial anarchy, Danish looting, and another royal Harrying far more than royal peace', explanation: 'English bishops and shire levies saw centralised royal order as preferable to predatory rebel barons.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of the defeat of the Revolt of the Earls in 1075. [4 marks]',
        feature1_model:
          'One feature was decisive coordination by Regent Archbishop Lanfranc without King William needing to leave Normandy. Alerted by Earl Waltheof’s confession, Lanfranc excommunicated Roger de Breteuil and directed garrisons to contain both earls separately.',
        feature2_model:
          'A second feature was active military support from Anglo-Saxon leaders and fyrd troops. English Bishop Wulfstan of Worcester and Abbot Aethelwig helped Sheriff Urse block the River Severn bridges in Herefordshire while Bishop Odo besieged Countess Emma in Norwich Castle.',
      },
      q4c: {
        question:
          '‘Archbishop Lanfranc’s leadership was the main reason why the Revolt of the Earls failed in 1075.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['Anglo-Saxon support for the King', 'The Danish fleet'],
        tier_l1:
          'I agree that Lanfranc’s leadership defeated the 1075 revolt because he listened to Waltheof’s confession, excommunicated Roger, and organised the castles while William stayed in Normandy. However, English people like Bishop Wulfstan also fought against the rebels, and the 200 Danish ships arrived far too late.',
        tier_l2:
          'Archbishop Lanfranc’s calm leadership as regent was central to crushing the 1075 rising. Once Waltheof confessed, Lanfranc immediately alerted Midland and eastern castellans, tried diplomacy to split Roger de Breteuil, and excommunicated him when he refused, allowing Bishop Odo and loyal commanders to bottle up both rebels without William even returning from Normandy. However, Anglo-Saxon opposition to the rebels was equally crucial because Bishop Wulfstan, Abbot Aethelwig, and English fyrd levies blocked the River Severn bridges rather than rising for Waltheof. Finally, poor rebel coordination and Prince Cnut’s 200 Danish ships arriving only after Norwich surrendered doomed the plot.',
        tier_l4:
          '<p>Archbishop Lanfranc’s decisive regency leadership was indeed the operational linchpin that dismantled the 1075 Revolt of the Earls so swiftly, yet his orders succeeded so effortlessly only because Anglo-Saxon communities refused to join the conspirators and rebel planning collapsed before Danish ships arrived.</p><p>First, Lanfranc turned intelligence into rapid containment while William remained across the Channel in Normandy. When nervous Earl Waltheof confessed the Exning plot, Lanfranc neither panicked nor recalled the King unnecessarily; instead, he dispatched urgent warnings to royal castellans, sent fatherly letters urging Roger de Breteuil to remember William FitzOsbern’s loyalty, and deployed excommunication to strip Roger of spiritual legitimacy. Directing Bishop Odo and Geoffrey of Coutances against Ralph de Gael in East Anglia, Lanfranc ensured the two rebel earls never united.</p><p>Second, however, Lanfranc’s commands worked only because Anglo-Saxon prelates and shire levies actively fought FOR the Crown. Ralph and Roger had gambled that English resentment would rally behind Waltheof. Instead, war-weary Englishmen dreaded baronial disorder and another Harrying: English Bishop Wulfstan of Worcester and Abbot Aethelwig mustered local fyrd troops alongside Sheriff Urse to seal every crossing on the River Severn, trapping Roger inside Herefordshire.</p><p>Finally, fatal weaknesses inside the conspiracy itself guaranteed defeat. Waltheof’s immediate loss of nerve robbed the plot of northern uprising and secrecy from the start, while Prince Cnut’s 200 Danish warships arrived months too late—only after Countess Emma had surrendered Norwich Castle—leaving the Danes merely to loot York Minster. Overall, while rebel disunity and English loyalty doomed any long-term victory, Lanfranc’s cool command was the main reason the revolt was crushed so cleanly before William even crossed the sea.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the most significant historical lesson of the Revolt of the Earls in 1075?',
      corners: [
        { label: 'Anglo-Saxon Acceptance', summary: 'Bishop Wulfstan and English fyrd fought for William against rebel earls.' },
        { label: 'Regency Strength', summary: 'Lanfranc and royal castles crushed two earls without William returning.' },
        { label: 'End of Saxon Earls', summary: 'Waltheof’s 1076 execution eliminated the last major native earl.' },
        { label: 'Shift to France', summary: 'With England quiet, Ralph’s escape to Brittany moved conflict overseas.' },
      ],
    },
    standoff: {
      prompt: 'Was William’s execution of Earl Waltheof at Winchester in May 1076 justified royal justice or cynical anti-Saxon harshness?',
      leftSide: {
        title: 'Justified Deterrent Against a Repeat Rebel',
        points: [
          'Waltheof had already been pardoned once after fighting at York in 1069 and given William’s niece Judith in marriage.',
          'Swearing treason at Exning broke sacred personal oaths to a king who had trusted him.',
          'Under existing Anglo-Saxon law—under which Waltheof was an English earl—treason against the king carried the death penalty.',
        ],
      },
      rightSide: {
        title: 'Cynical Double Standard Against the Last Saxon Earl',
        points: [
          'Active Norman rebel Roger de Breteuil fought openly yet suffered only imprisonment, whereas Waltheof never raised troops.',
          'Waltheof voluntarily confessed the plot to Lanfranc, who personally testified to his repentance.',
          'Executing him at dawn before Winchester woke suggests William wanted an excuse to eliminate the last Anglo-Saxon earl.',
        ],
      },
    },
  },
];

module.exports = { KT2_LESSONS };
