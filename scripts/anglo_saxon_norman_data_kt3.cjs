/**
 * Key Topic 3 Lesson Data (Lessons 9–12)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B1: Anglo-Saxon and Norman England, c1060–88
 */

const KT3_LESSONS = [
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Feudalism & Norman Government',
    title: 'KT 3.1: The Feudal System, Tenants-in-Chief & Norman Government',
    enquiry: 'How deeply did feudalism and centralisation transform English landholding and government?',
    datesBadge: '1066–1087',
    topicLabel: 'Key Topic 3: Norman England, 1066–88',
    specification_anchor:
      '3.1 The feudal system and the Church; 3.2 Norman government: feudal hierarchy, tenants-in-chief, knights, landholding, homage, knight service, labour service, forfeiture; centralisation, regents, sheriff and demesne.',
    learning_objective:
      'Analyse the Norman feudal hierarchy (homage, knight service, labour service, forfeiture) and evaluate changes and continuities in government including centralisation of power, regents, the office of sheriff, and the royal demesne.',
    banner_image: '/images/anglo_saxon_norman/l09_banner_white_tower_thames.jpg',
    banner_caption:
      'William the Conqueror’s stone White Tower rising above the River Thames at the Tower of London, begun in the late 1070s under Bishop Gundulf of Rochester to embody centralised royal power (CC BY-SA 3.0).',
    bridges: ['Homage Kneel', '5,000 Knights', 'Tied Villeins', 'Royal Demesne', 'Sheriff Greed'],
    stages: [
      {
        stage: 1,
        date: '1066–1087',
        title: 'Feudal Hierarchy & Homage',
        tag: '🔺 KING, TENANTS-IN-CHIEF, KNIGHTS & PEASANTS',
        actor: 'William I, 190 Tenants-in-Chief & Sub-Tenants',
        trigger: 'Conditional Fiefs & Sworn Homage, tying every rank directly to military and royal duty.',
        desc: 'feudal system • feudal hierarchy • tenants-in-chief • homage',
        connective:
          'Replaced looser Anglo-Saxon lordship with a strict chain of conditional landholding backed by instant forfeiture.',
        question: 'How did homage and forfeiture bind the Norman feudal hierarchy?',
        level_4:
          'Under the feudal system, King William owned all land and granted fiefs to ~190 baronial and church tenants-in-chief who knelt in homage and swore fealty, sub-letting manors to knights while forfeiture punished disloyalty.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Feudal Pyramid',
          title: 'The Norman Feudal Hierarchy (1066–88)',
          default_index: 0,
          caption:
            'Click each rung from King William down to unfree villeins to trace land grants upward and military/labour duties upward.',
          items: [
            {
              tab_label: '1. King William I',
              title: 'Supreme Owner of Every Acre in England',
              dates: '20% Kept as Royal Demesne',
              badge: 'Apex of Hierarchy',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Direct Share', value: 'Kept One-Fifth of All Land as Royal Demesne' },
                { label: 'Control Levers', value: 'Set Reliefs, Wardships, Marriages & Forfeiture' },
                { label: 'Salisbury 1086', value: 'All Landholders Swore Direct Fealty to King' },
              ],
              takeaway:
                'Unlike France, where vassals sometimes obeyed dukes against the king, William demanded overriding loyalty.',
            },
            {
              tab_label: '2. Tenants-in-Chief',
              title: '~190 Barons, Bishops & Abbots Holding Directly From King',
              dates: '~50% Lay Barons • ~25% Church',
              badge: 'Homage & Quotas',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Ritual Bond', value: 'Knelt Bareheaded in Public Homage & Fealty Oath' },
                { label: 'Military Quota', value: 'Supplied Fixed Servitium Debitum of Knights' },
                { label: 'Administrative Role', value: 'Attended Royal Councils & Ran Baronial Honours' },
              ],
              takeaway:
                'Even great abbots and bishops held baronies owing fixed quotas of armed knights to the Crown.',
            },
            {
              tab_label: '3. Knights & Villeins',
              title: '~5,000 Sub-Tenant Knights & Unfree Peasant Farmers',
              dates: '40 Days Knight Service • Week-Work',
              badge: 'Army & Food Base',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Under-Tenants', value: 'Granted Manors via Subinfeudation for 40 Days Service' },
                { label: 'Villeins/Bordars', value: 'Worked Lord’s Demesne 2–3 Days Weekly (Labour Service)' },
                { label: 'Mobility Loss', value: 'Legally Tied to Manor; Needed Licence to Leave' },
              ],
              takeaway:
                'Peasant labour service fed the knights whose forty-day service garrisoned castles and fought wars.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l09_banner_white_tower_thames.jpg',
        vss_stat: '1 King → ~190 Tenants-in-Chief → ~5,000 Knights',
        vss_html:
          'Under the <strong>feudal system</strong>, the <strong>feudal hierarchy</strong> elevated the <strong>importance</strong> of 190 <strong>tenants-in-chief</strong> bound to William through <strong>homage</strong>, conditional <strong>landholding</strong>, and <strong>forfeiture</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> To secure an army without draining royal cash, William reshaped society through the <strong>feudal system</strong> and Norman feudalism. At the summit of the <strong>feudal hierarchy</strong> stood the King, highlighting the importance of roughly 190 lay and church <strong>tenants-in-chief</strong>. All landholding became conditional as each tenant knelt bareheaded in <strong>homage</strong> and swore loyalty.',
          '<span class="para-ref">[1.2]</span> In return for protection and fiefs, tenants-in-chief promised fixed quotas of mounted warriors, counsel at court, and inheritance reliefs. If any lord broke his oath, instant <strong>forfeiture</strong> stripped away every manor. Barons and abbots then sub-let manors to lesser nobles to fill their military quotas.',
        ],
      },
      {
        stage: 2,
        date: '1066–1087',
        title: 'Knight Service & Peasant Labour Service',
        tag: '🐎 40 DAYS ARMED DUTY & TIED VILLEINS',
        actor: 'Norman Knights, Villeins, Bordars & Slaves',
        trigger: 'Expensive Warhorses & Hauberks, funded by tied peasant week-work.',
        desc: 'knights • knight service • labour service • villeins',
        connective:
          'Gave William 5,000 elite mounted warriors unpaid for forty days while squeezing free ceorls into tied villeins.',
        question: 'What linked forty-day knight duty to peasant week-work?',
        level_4:
          'Tenants-in-chief supplied roughly 5,000 knights owing forty days of unpaid knight service and castle guard a year, funded by unfree villeins and bordars performing two to three days of weekly labour service on their lord’s manor.',
        image: '/images/anglo_saxon_norman/l09_b3_portchester_castle_keep.jpg',
        image_alt:
          'Tall four-storey Norman stone castle keep and inner bailey curtain wall at Portchester Castle in Hampshire',
        caption:
          'Norman stone keep and inner bailey at Portchester Castle in Hampshire, garrisoned through rotational forty-day feudal castle-guard service owed by knights (CC BY-SA 2.0).',
        vss_stat: '~5,000 Knights Owing 40 Days Unpaid Service Yearly',
        vss_html:
          'Roughly 5,000 <strong>knights</strong> performed forty days of unpaid <strong>knight service</strong> yearly, sustained across the manorial <strong>economy</strong> by peasants tied to weekly <strong>labour service</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Across England, tenants-in-chief owed quotas totalling roughly 5,000 <strong>knights</strong>, including warriors supplied by monasteries like Abingdon and Ely. Under <strong>knight service</strong>, each knight bought expensive warhorses, chainmail hauberk, helm, and lance at personal cost. Every knight owed the Crown <strong>forty days</strong> of unpaid campaign or castle-guard duty each year.',
          '<span class="para-ref">[2.2]</span> Feeding those knights reshaped the rural <strong>economy</strong> through unpaid <strong>labour service</strong>. Free Anglo-Saxon ceorls fell from forty per cent to twelve per cent as lords squeezed peasants into tied <strong>villeins</strong> and bordars. Peasants performed two or three days of unpaid week-work on the lord’s manor, while enslaved thralls dropped by a quarter.',
        ],
      },
      {
        stage: 3,
        date: '1066–1087',
        title: 'Centralisation of Power & Royal Demesne',
        tag: '👑 ROYAL DEMESNE, SCATTERED FIEFS & REGENTS',
        actor: 'King William I, Bishop Odo & Archbishop Lanfranc',
        trigger: 'Shrinking Great Earldoms & Vast Royal Demesne, concentrating wealth in the Crown.',
        desc: 'changes to government • centralisation of power • demesne • role of the regents',
        connective:
          'Stopped any regional baron rivalling the Crown while regents like Lanfranc governed smoothly during royal absences in France.',
        question: 'Why did the demesne and regents centralise King William’s power?',
        level_4:
          'William centralised power by keeping 20% of England as royal demesne across almost every shire, shrinking old earldoms, scattering barons’ estates, and relying on trusted regents like Bishop Odo, FitzOsbern, and Lanfranc during absences in Normandy.',
        image: '/images/anglo_saxon_norman/ki_william_conqueror_bayeux.jpg',
        image_alt:
          'Bayeux Tapestry Scene 44 showing Duke William seated centrally holding an upright sword flanked by Bishop Odo of Bayeux and Count Robert of Mortain',
        caption:
          'Bayeux Tapestry Scene 44 showing William flanked by his half-brothers Bishop Odo and Robert of Mortain—trusted kinsmen who served as regents and leading tenants-in-chief (Public Domain).',
        vss_stat: 'Royal Demesne Doubled Edward’s Share + Regents Held Realm',
        vss_html:
          'After the Conquest, <strong>changes to government</strong> drove <strong>centralisation of power</strong> under <strong>centralised</strong> rule, limiting <strong>earls</strong>, expanding royal <strong>demesne</strong>, and relying on the <strong>role of the regents</strong> during William’s <strong>absences</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> After the Conquest, Norman <strong>changes to government</strong> brought far greater <strong>centralisation of power</strong> under centralised royal authority. Dismantling giant earldoms like Wessex and Mercia, William sharply reduced the number and power of earls. He scattered barons’ estates across shires and kept one-fifth of England as personal royal <strong>demesne</strong>.',
          '<span class="para-ref">[3.2]</span> Ruling both Normandy and England meant frequent royal <strong>absences</strong> overseas, increasing the <strong>role of the regents</strong>. Early regents <strong>Bishop Odo</strong> and FitzOsbern provoked anger in 1067. From 1075, however, <strong>Archbishop Lanfranc</strong> governed so capably by writ alongside castellans that England stayed peaceful while William fought in France.',
        ],
      },
      {
        stage: 4,
        date: '1066–1087',
        title: 'Transformed Office of Sheriff',
        tag: '⚖️ NORMAN BARON-SHERIFFS & TAX FARMING',
        actor: 'Norman Royal Sheriffs (Picot & Urse d’Abetot)',
        trigger: 'Vacant Earldoms & Fixed Tax Farming, turning sheriffs into mighty shire bosses.',
        desc: 'office of sheriff • sheriff • tax farming • castellans',
        connective:
          'Made the Norman sheriff unrivalled in each county by farming demesne revenues, though squeezing locals bred fierce hatred.',
        question: 'How did the office of sheriff grow stronger after 1066?',
        level_4:
          'Replacing English shire reeves by c1071 with powerful Norman barons who often commanded the royal castle too, the office of sheriff eclipsed earls, enforced feudal and Forest law, and kept surplus profits from ‘farming’ shire revenues.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Institutional Comparison',
          title: 'The Office of Sheriff: Anglo-Saxon Shire Reeve vs Norman Sheriff',
          default_index: 0,
          caption: 'Compare the pre-1066 shire reeve with the unchecked Norman baron-sheriff after 1070.',
          stops: [
            {
              short_label: '1. Saxon Shire Reeve',
              label: 'Middle-Ranking Official Balanced by Great Regional Earls',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              summary:
                'Before 1066, English shire reeves answered to the king on taxes and writs, yet stood clearly below mighty regional earls like Harold or Edwin in shire courts and fyrd command.',
              traits: [
                { category: 'Social Rank', glyph: 'people', value: 'Local English Thegns Rooted in the Shire' },
                { category: 'Check on Power', glyph: 'law', value: 'Balanced by Powerful Earls & Bishops in Court' },
                { category: 'Military Role', glyph: 'leader', value: 'Mustered Fyrd Under the Earl’s Leadership' },
              ],
            },
            {
              short_label: '2. Norman Sheriff',
              label: 'Powerful Baron-Castellan Unchecked by Shrunken Earldoms',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'By c1071 almost every English sheriff had been replaced by an ambitious Norman baron who answered solely to William, commanded the shire castle, and farmed county revenues for personal profit.',
              traits: [
                { category: 'No Rival Earl', glyph: 'leader', value: 'With Earldoms Gone/Shrunk, Sheriff Ruled Shire' },
                { category: 'Castle Link', glyph: 'church', value: 'Often Served Simultaneously as Royal Castellan' },
                { category: 'Shire Farming', glyph: 'law', value: 'Paid Fixed Sum to King & Pocketed Extra Fines/Rents' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l09_b3_portchester_castle_keep.jpg',
        vss_stat: 'By 1071: Almost 100% Norman Sheriffs Across Shires',
        vss_html:
          'The <strong>office of sheriff</strong> grew far stronger after 1070: each Norman <strong>sheriff</strong> answered only to William, commanded royal castles, and pocketed surplus cash above the annual shire farm.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Nowhere did continuity after <strong>1066</strong> mask sharper change than inside the <strong>office of sheriff</strong>. William initially kept English shire reeves, yet by 1071 replaced almost all of them with tough Normans like <strong>Urse d’Abetot</strong> and Picot. With earldoms shrunk and church courts separated, the county <strong>sheriff</strong> stood unrivalled.',
          '<span class="para-ref">[4.2]</span> Often commanding the royal castle too, Norman sheriffs enforced royal writs, mustered fyrd and castle troops, and policed Forest laws. Financially, sheriffs farmed each shire by paying William a fixed yearly sum from royal demesne estates. Keeping every extra penny squeezed from locals made sheriffs effective yet fiercely hated.',
        ],
      },
      {
        stage: 5,
        date: '1066–1087',
        title: 'Continuity vs Change in Government',
        tag: '🪙 PAXS COINAGE, MURDRUM FINE & TRIAL BY COMBAT',
        actor: 'Royal Chancery, Shire Courts & Local Communities',
        trigger: 'Fuse of Saxon Tax/Writ Machinery With Norman Feudal & Legal Additions.',
        desc: 'PAXS penny • murdrum fine • trial by combat • Latin',
        connective:
          'Kept profitable Anglo-Saxon geld tax, mints, and courts while adding Latin writs, trial by combat, and the murdrum fine.',
        question: 'What Anglo-Saxon institutions did Norman government keep or adapt?',
        level_4:
          'Norman government kept Anglo-Saxon shires, hundreds, tithings, geld tax, writs, and silver mints, while centralising land under feudalism, shifting writs to Latin, and adding the murdrum fine and trial by combat.',
        image: '/images/anglo_saxon_norman/l09_b5_william_paxs_penny.jpg',
        image_alt:
          'Obverse and reverse of a struck silver PAXS penny of King William I showing the crowned king facing forward with sceptre and the letters P A X S in the angles of a cross',
        caption:
          'Silver PAXS (‘Peace’) penny of King William I (c1083–86, Portable Antiquities Scheme, CC BY-SA 2.0), struck to uniform weight across tightly regulated royal mints.',
        vss_stat: 'Kept Geld, Writs, Shires & Mints + Added Murdrum & Combat',
        vss_html:
          'Hybrid Anglo-Norman rule kept shires, tithings, writs, geld tax, and <strong>PAXS</strong> silver pennies while introducing feudal tenures, Latin chancery records, trial by combat, and the <strong>murdrum fine</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Assessing Norman government overall reveals a shrewd Anglo-Norman hybrid. Villages still answered to hundred courts, ten-man tithings, and the hue and cry. Meanwhile, William raised England’s lucrative <strong>geld tax</strong> higher than ever and struck uniform silver <strong>PAXS</strong> pennies across royal mints.',
          '<span class="para-ref">[5.2]</span> Targeted innovations simultaneously protected the ruling elite and elevated continental custom. Royal writs switched from Old English into <strong>Latin</strong>, nobles settled land disputes through <strong>trial by combat</strong>, and primogeniture kept baronies undivided. Above all, if any Norman was secretly slain, the hundred owed a crushing 46-mark <strong>murdrum fine</strong>.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Royal Writ of William I Summoning Abbot Aethelwig’s Knights (c1072)',
        type: 'text',
        quote:
          'William, King of the English, to Aethelwig, Abbot of Evesham, greeting. I command you to summon all those who are under your charge and jurisdiction so that they bring before me at Clarendon on the octave of Pentecost the five knights whom you owe me in respect of your abbey, ready and equipped.',
        provenance:
          'Translated from a surviving Latin royal writ of William I to Abbot Aethelwig of Evesham (c1072), among the earliest surviving feudal summonses in England.',
        question_badge: 'Historical Utility',
        question:
          'Why is Source A such important primary evidence for how William combined Anglo-Saxon government with Norman feudalism?',
        model_answer:
          'Source A uses the traditional fast Anglo-Saxon royal writ format—now written in Latin—to enforce a brand-new Norman feudal obligation requiring even a monastery to supply an exact quota of five equipped knights.',
        context:
          'Fixing exact knight quotas (servitium debitum) across both lay baronies and great monasteries gave William ~5,000 knights on call.',
        discussion_prompt:
          'How did forcing English monasteries like Evesham and Ely to supply knights bind the Church into military defence?',
      },
      {
        letter: 'B',
        title: 'Source B: Dialogus de Scaccario / Leges Henrici on the Murdrum Fine',
        type: 'text',
        quote:
          'In the early days after the Conquest, those English who survived used to lie in ambush in lonely woods for the hated Normans and slay them secretly whenever chance offered. Therefore King William enacted that if the murderer of a slain Frenchman was not produced within five days, the whole hundred where the body lay must pay forty-six marks of silver.',
        provenance:
          'Richard FitzNigel, Dialogus de Scaccario (twelfth-century royal treasury manual explaining the origin of William I’s murdrum law).',
        question_badge: 'Causal Analysis',
        question:
          'How did William’s murdrum law adapt Anglo-Saxon collective responsibility to protect the tiny Norman minority?',
        model_answer:
          'Just as Anglo-Saxon tithings held communities financially liable for local crime, the 46-mark murdrum fine bankrupted an entire hundred unless villagers turned in anyone who assassinated a Norman—forcing conquered communities to protect their conquerors.',
        context:
          'Communities tried to prove a dead body was English (‘presentment of Englishry’) to escape the crippling 46-mark fine.',
        discussion_prompt:
          'Why was a 46-mark fine far more effective against secret roadside ambushes than sending cavalry patrols afterward?',
      },
      {
        letter: 'C',
        title: 'Source C: Silver PAXS Penny of William I Struck by Lincoln Moneyer Wihtric (c1083–86)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l09_src_c_paxs_lincoln_penny.jpg',
        image_alt:
          'Obverse and reverse of a silver PAXS penny of William I struck at the Lincoln mint showing the letters P A X S inside four circles around a central cross',
        caption:
          'Silver PAXS penny of William I struck at Lincoln by Anglo-Saxon moneyer Wihtric, c1083–86 (Portable Antiquities Scheme / Derby Museums Trust, CC BY-SA 2.0).',
        provenance:
          'Portable Antiquities Scheme (FindID 253040, Lincoln mint, moneyer Wihtric, c1083–86, CC BY-SA 2.0).',
        question_badge: 'Continuity & Change',
        question:
          'What does the fact that an English-named moneyer (‘Wihtric’) struck William’s Latin PAXS coin at Lincoln tell us about Norman government?',
        model_answer:
          'Source C proves that while William replaced the ruling earls and sheriffs at the top, he sensibly retained skilled Anglo-Saxon technical specialists like royal moneyers to keep England’s superior silver currency running smoothly.',
        context:
          'Every penny carried the mint town and moneyer’s name on the reverse so any underweight coin could be traced and punished immediately.',
        discussion_prompt:
          'Why did William stamp the Latin letters P-A-X-S (‘Peace’) onto millions of English coins in the 1080s?',
      },
      {
        letter: 'D',
        title: 'Source D: Worcester Cathedral Cartulary on Sheriff Urse d’Abetot’s Castle Ditch',
        type: 'text',
        quote:
          'Urse d’Abetot built the castle at Worcester right beside the monastery, so close that the castle moat cut straight across part of the monks’ burial ground. When Archbishop Ealdred heard of it, he confronted Urse to his face in rhyme: "Hattest thou Urs [Bear]? Have thou God’s curse!"',
        provenance:
          'Recorded by William of Malmesbury, Gesta Pontificum Anglorum (c1125), preserving Archbishop Ealdred’s famous Old English rebuke to Norman Sheriff Urse of Worcestershire.',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source D about why Norman royal sheriffs provoked anger even from loyal churchmen?',
        model_answer:
          'Source D illustrates the aggressive, unchecked confidence of Norman baron-sheriffs like Urse d’Abetot, who dug castle ditches through sacred monastic graveyards and seized church lands knowing William valued their military efficiency.',
        context:
          'Remember from KT 2.4 that this very same Sheriff Urse fought beside Bishop Wulfstan to block Roger de Breteuil on the Severn in 1075.',
        discussion_prompt:
          'Why did William rarely sack greedy sheriffs like Urse or Picot unless they stole from the King himself—like Odo in 1082?',
      },
      {
        letter: 'E',
        title: 'Source E: Domesday Evidence of Falling Free Ceorls in Cambridgeshire (1066 vs 1086)',
        type: 'text',
        quote:
          'Across the hundreds of Cambridgeshire, where nine hundred free sokemen and ceorls held land in the time of King Edward [1066] with power to sell or commend themselves to whichever lord they wished, now in 1086 barely two hundred and thirteen remain free; the rest perform week-work as villeins and bordars upon their lords’ manors.',
        provenance:
          'Summarised from Great Domesday Book statistics for Cambridgeshire (1086 vs Tempore Regis Edwardi, 1066).',
        question_badge: 'Social Impact',
        question:
          'How does Source E challenge the claim that ordinary English peasants saw "no real change" after 1066?',
        model_answer:
          'While enslaved thralls declined slightly, Source E shows over three-quarters of Cambridgeshire’s free ceorls and sokemen losing their legal independence and freedom to change lords, sinking into tied manorial villeinage under heavier rents and week-work.',
        context:
          'For free peasant families, losing legal freedom to move or sell land was a profound social demotion.',
        discussion_prompt:
          'Did life change more dramatically after 1066 for an Anglo-Saxon thegn, a free ceorl, or an enslaved thrall?',
      },
    ],
    vocab: [
      {
        term: 'Feudal hierarchy',
        definition:
          'The pyramid of conditional landholding running from King William down through tenants-in-chief and knights to tied peasant villeins.',
      },
      {
        term: 'Homage',
        definition:
          'Public ceremony in which a vassal knelt bareheaded with hands clasped between his lord’s hands, promising loyalty in return for land.',
      },
      {
        term: 'Knight service',
        definition:
          'Feudal military duty requiring a knight to serve the Crown equipped with warhorse and armour unpaid for forty days a year.',
      },
      {
        term: 'Labour service',
        definition:
          'Unpaid agricultural week-work—typically two or three days a week—performed by tied villeins and bordars on their lord’s manor.',
      },
      {
        term: 'Subinfeudation',
        definition:
          'Process by which major tenants-in-chief sub-granted portions of their estates to lesser knights to fulfil their royal military quotas.',
      },
      {
        term: 'Royal demesne',
        definition:
          'Roughly one-fifth of all English land retained directly by King William to provide personal income, castles, and royal hunting grounds.',
      },
      {
        term: 'Murdrum fine',
        definition:
          'Heavy collective fine of forty-six silver marks imposed on an entire hundred if a Norman was killed and the culprit went uncaught.',
      },
      {
        term: 'Primogeniture',
        definition:
          'Norman inheritance rule passing an entire barony or knight’s fief undivided to the eldest son so military quotas stayed intact.',
      },
    ],
    vocab_cloze_text:
      'At the top of the [Feudal hierarchy], King William kept one-fifth of England as his personal [Royal demesne] and required barons to kneel in [Homage]. Through [Subinfeudation], barons granted manors to 5,000 warriors owing forty days of [Knight service], supported by unfree villeins performing weekly [Labour service] while [Primogeniture] kept estates undivided and the 46-mark [Murdrum fine] deterred ambushes.',
    do_now: [
      {
        stage: 1,
        question: 'Which three earls plotted the Revolt of the Earls at Exning in spring 1075?',
        answer: 'Ralph de Gael, Roger de Breteuil, and Earl Waltheof',
        explanation: 'From KT 2.4: Two Anglo-Norman/Breton earls and the last major Anglo-Saxon earl.',
      },
      {
        stage: 2,
        question: 'Which regent coordinated the defeat of the 1075 revolt while William remained in Normandy?',
        answer: 'Archbishop Lanfranc of Canterbury',
        explanation: 'From KT 2.4: Lanfranc alerted castellans and excommunicated Roger de Breteuil.',
      },
      {
        stage: 3,
        question: 'Which Anglo-Saxon bishop helped block Roger de Breteuil from crossing the River Severn in 1075?',
        answer: 'Bishop Wulfstan of Worcester',
        explanation: 'From KT 2.4: Wulfstan and English fyrd troops fought loyally alongside Sheriff Urse.',
      },
      {
        stage: 4,
        question: 'What happened to Earl Waltheof outside Winchester on 31 May 1076?',
        answer: 'He was executed (beheaded)',
        explanation: 'From KT 2.4: Waltheof was the only senior noble executed by William I.',
      },
      {
        stage: 5,
        question: 'How many days’ notice or service had Anglo-Saxon select fyrd levies owed from every five hides?',
        answer: 'One fighter per five hides (normally for forty days)',
        explanation: 'From KT 1.1 & 1.3: William kept the fyrd alongside his new feudal knight quotas.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Roughly how many major lay and church tenants-in-chief held land directly from King William by 1086?', options: ['Around 12', 'Around 190', 'Around 4,000', 'Around 15,000'], a: 'Around 190', explanation: 'Roughly 190 tenants-in-chief replaced over 4,000 pre-Conquest Anglo-Saxon landholders.' },
      { stage: 1, q: 'What ritual act saw a vassal kneel bareheaded with clasped hands placed between his lord’s hands?', options: ['Compurgation', 'Homage', 'Tonsure', 'Murdrum'], a: 'Homage', explanation: 'Homage publicly declared personal submission ("I become your man") before swearing fealty on the Bible.' },
      { stage: 1, q: 'What legal penalty struck any tenant-in-chief or knight who broke his oath of fealty to the King?', options: ['Payment of wergild', 'Forfeiture of all lands and titles', 'Loss of the third penny only', 'Transfer to a different hundred'], a: 'Forfeiture of all lands and titles', explanation: 'Conditional feudal tenure meant treason resulted in complete forfeiture back to the Crown.' },
      { stage: 1, q: 'What was subinfeudation in Norman England?', options: ['Melting old Saxon pennies into PAXS coins', 'Tenants-in-chief granting portions of their fiefs down to under-tenant knights to fulfil military quotas', 'Dividing shires into wapentakes', 'Selling church bishoprics for cash'], a: 'Tenants-in-chief granting portions of their fiefs down to under-tenant knights to fulfil military quotas', explanation: 'Subinfeudation gave knights manors to fund their horses and armour instead of living permanently in a baron’s hall.' },
      { stage: 2, q: 'Roughly how many knights could King William summon across England through feudal quotas?', options: ['Around 500 knights', 'Around 5,000 knights', 'Around 25,000 knights', 'Around 50,000 knights'], a: 'Around 5,000 knights', explanation: 'Combined lay and church quotas (servitium debitum) totalled roughly 5,000 mounted knights.' },
      { stage: 2, q: 'For how many days each year was a feudal knight obliged to serve the King at his own expense?', options: ['Ten days', 'Forty days', 'One hundred days', 'Three hundred and sixty-five days'], a: 'Forty days', explanation: 'Knights owed forty days of unpaid campaign or castle-guard service yearly; longer campaigns required royal pay.' },
      { stage: 2, q: 'How did the Conquest change the proportion of free ceorls/sokemen versus unfree villeins by 1086?', options: ['All villeins became free ceorls', 'Many free ceorls lost independence and sank into tied villeinage owing unpaid week-work', 'Slavery tripled across southern England', 'Peasants stopped paying church tithes'], a: 'Many free ceorls lost independence and sank into tied villeinage owing unpaid week-work', explanation: 'Norman lords squeezed free peasants into tied villeins working two to three days weekly on the lord’s manor.' },
      { stage: 2, q: 'Why did the number of enslaved thralls fall by roughly 25% between 1066 and 1086?', options: ['William passed a statute abolishing slavery in 1067', 'Church disapproval (such as Lanfranc and Wulfstan) combined with lords finding tied villeins cheaper than feeding slaves year-round', 'All slaves emigrated to Normandy', 'Slaves joined the royal knights'], a: 'Church disapproval (such as Lanfranc and Wulfstan) combined with lords finding tied villeins cheaper than feeding slaves year-round', explanation: 'Feeding full-time slaves cost lords money, whereas tied villeins grew their own food while still working free for the lord.' },
      { stage: 3, q: 'What was the ‘royal demesne’ in Norman England?', options: ['Land granted to Pope Gregory VII', 'Roughly one-fifth of all English land retained directly by King William for his own income and castles', 'Common village woodland shared by ceorls', 'Territory north of the River Tees'], a: 'Roughly one-fifth of all English land retained directly by King William for his own income and castles', explanation: 'Holding ~20% of England directly across nearly every shire made William vastly richer than any baron.' },
      { stage: 3, q: 'How did William territorialize most baronial land grants (outside the Welsh Marches) to centralise power?', options: ['He gave each baron three entire neighbouring counties', 'He shrank old earldoms and scattered barons’ estates across multiple shires', 'He rotated baronies every Easter', 'He banned barons owning castles'], a: 'He shrank old earldoms and scattered barons’ estates across multiple shires', explanation: 'Scattered honours prevented most barons building compact regional power blocs like pre-1066 Wessex.' },
      { stage: 3, q: 'Why were regents such as Bishop Odo and later Archbishop Lanfranc vital to Norman government?', options: ['William never learned to ride a horse', 'Ruling both Normandy and England meant William spent long periods across the Channel', 'English law banned kings signing writs', 'Regents elected the Witan'], a: 'Ruling both Normandy and England meant William spent long periods across the Channel', explanation: 'Cross-Channel empire required trusted regents empowered to issue writs and command garrisons in William’s absence.' },
      { stage: 3, q: 'Which regent governed England smoothly during 1075 and much of William’s later absences?', options: ['Roger de Breteuil', 'Archbishop Lanfranc of Canterbury', 'Robert Curthose', 'Edgar Aethling'], a: 'Archbishop Lanfranc of Canterbury', explanation: 'After FitzOsbern’s death (1071) and especially from 1075 (and Odo’s arrest in 1082), Lanfranc was William’s chief regent.' },
      { stage: 4, q: 'By c1071, who had replaced almost every Anglo-Saxon shire reeve across England?', options: ['Elected English burgesses', 'Ambitious Norman barons loyal directly to King William', 'Flemish cloth merchants', 'Benedictine monks'], a: 'Ambitious Norman barons loyal directly to King William', explanation: 'After the 1068–71 risings, virtually every sheriff was a Norman baron answering solely to the King.' },
      { stage: 4, q: 'Why were Norman sheriffs far more powerful inside their shires than pre-1066 shire reeves?', options: ['No great regional earls remained in most shires to check them, and many sheriffs also commanded the royal castle', 'Sheriffs could mint their own coins', 'Sheriffs appointed the Archbishop of Canterbury', 'Sheriffs paid zero money to the King'], a: 'No great regional earls remained in most shires to check them, and many sheriffs also commanded the royal castle', explanation: 'Shrunken earldoms and castle command left the Norman sheriff unmatched locally.' },
      { stage: 4, q: 'Why did the system of ‘farming the shire’ encourage sheriffs like Picot of Cambridge to extort locals?', options: ['Sheriffs paid a fixed annual sum to the King and legally pocketed any surplus cash they squeezed above it', 'William paid sheriffs no land at all', 'Fines went straight to local churches', 'Peasants set their own rents'], a: 'Sheriffs paid a fixed annual sum to the King and legally pocketed any surplus cash they squeezed above it', explanation: 'Keeping every extra penny above the fixed royal farm incentivised ruthless extraction and land grabs.' },
      { stage: 4, q: 'Which two military forces could a Norman sheriff summon when rebellion threatened a county?', options: ['Only mercenaries from Anjou', 'Both the traditional Anglo-Saxon shire fyrd and local feudal castle garrisons', 'Only cathedral monks', 'Danish longships'], a: 'Both the traditional Anglo-Saxon shire fyrd and local feudal castle garrisons', explanation: 'As Urse d’Abetot showed in 1075, sheriffs combined Anglo-Saxon fyrd musters with Norman castle knights.' },
      { stage: 5, q: 'Which profitable Anglo-Saxon tax did William retain and levy repeatedly at higher rates?', options: ['Ship-money', 'The geld (land tax)', 'Poll tax', 'Hearth tax'], a: 'The geld (land tax)', explanation: 'Assessed in hides, the geld remained Europe’s most lucrative land tax—raised steeply in 1067, 1070, and 1084.' },
      { stage: 5, q: 'What was the 46-mark murdrum fine introduced by King William?', options: ['A tax on exported wool', 'A collective fine on an entire hundred if a Norman was found slain and the killer was not caught within five days', 'An inheritance fee paid by earls', 'A fine for missing Sunday mass'], a: 'A collective fine on an entire hundred if a Norman was found slain and the killer was not caught within five days', explanation: 'Collective financial ruin deterred communities from sheltering assassins of Normans.' },
      { stage: 5, q: 'What new judicial method of proof did the Normans add alongside Anglo-Saxon water and iron ordeals?', options: ['Jury votes by secret ballot', 'Trial by combat (armed duel to judge God’s will in noble disputes)', 'Torture on the rack', 'Appeal to the Witan'], a: 'Trial by combat (armed duel to judge God’s will in noble disputes)', explanation: 'Normans introduced judicial trial by combat for serious criminal accusations and baronial land disputes.' },
      { stage: 5, q: 'Why did Norman barons practice primogeniture (passing the whole fief to the eldest son)?', options: ['To copy Welsh custom', 'To prevent estates splintering into tiny fragments unable to fund full knight quotas', 'Because younger sons had to become slaves', 'To avoid paying reliefs'], a: 'To prevent estates splintering into tiny fragments unable to fund full knight quotas', explanation: 'Keeping baronies intact under one eldest heir preserved military efficiency—though it left landless younger sons ambitious.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of feudal knight service in Norman England. [4 marks]',
        feature1_model:
          'One feature of knight service was the fixed military quota (servitium debitum) owed by tenants-in-chief to the King. Roughly 190 lay barons, bishops, and abbots sub-let manors so they could supply around 5,000 mounted knights equipped at their own expense with warhorses, chainmail hauberks, and lances.',
        feature2_model:
          'A second feature was forty days of unpaid annual service and castle guard. Each knight had to campaign or garrison royal castles unpaid for forty days a year after kneeling in homage, risking forfeiture if he failed his duty.',
      },
      q4b: {
        question: 'Explain why government in England became much more centralised under William I than under Edward the Confessor. [12 marks]',
        stimulus: ['The feudal system and the royal demesne', 'The office of sheriff'],
        tier_l1:
          'Government became much more centralised under William because he owned every bit of land himself, kept a fifth of England for his own pocket, and got rid of big earldoms like Wessex. Also, Norman sheriffs answered straight to the King in every county instead of listening to powerful earls.',
        tier_l2:
          'First, the feudal system and vast royal demesne concentrated wealth and land control directly in William’s hands. Unlike Edward the Confessor, who had been overshadowed by the Godwins’ £7,500 estates, William owned every acre legally, kept 20% of England as royal demesne across almost every shire, and shrank or abolished giant earldoms while scattering barons’ lands. Second, transforming the office of sheriff strengthened direct royal oversight because English shire reeves were replaced by c1071 with tough Norman barons who commanded county castles and answered solely to the King.',
        tier_l4:
          '<p>First, feudal landholding and the expanded royal demesne eliminated the over-mighty regional earldoms that had constrained Edward the Confessor. Under Edward, the House of Godwin controlled more land wealth than the Crown; under William, every acre belonged legally to the King. Keeping roughly twenty per cent of England directly as royal demesne—double Edward’s share—while leaving earldoms like Wessex, Mercia, Hereford, and East Anglia vacant or shrunken and scattering barons’ estates across multiple shires ensured no subject could rival royal wealth, reinforced at Salisbury in 1086 when all landholders swore direct fealty to William.</p><p>Second, the transformed office of sheriff gave the Crown an unrivalled royal enforcer inside every shire. Replacing native shire reeves by c1071 with ambitious Norman barons such as Urse d’Abetot and Picot—who often doubled as royal castellans—removed the old balance with regional earls. Answering solely to William, sheriffs enforced Latin royal writs, policed Forest laws, summoned both fyrd and castle knights, and collected heightened geld taxes.</p><p>Finally, William fused efficient Anglo-Saxon central institutions with trusted cross-Channel regents and church reform. Retaining England’s royal chancery, nationwide geld, and uniform PAXS silver mints while empowering Regent Archbishop Lanfranc to govern smoothly during royal absences meant royal authority reached into every shire court, barony, and bishopric simultaneously.</p>',
      },
    },
    four_corners: {
      prompt: 'Which institution changed English life most deeply between 1066 and 1087?',
      corners: [
        { label: 'Feudal Land Tenure', summary: 'Conditional fiefs, 5,000 knights, reliefs, and tied villein week-work.' },
        { label: 'Norman Baron-Sheriffs', summary: 'Unchecked castle-holding county bosses farming taxes for profit.' },
        { label: 'Shrunken Earldoms', summary: 'Ending Godwin-scale regional blocs in favour of royal demesne.' },
        { label: 'Kept Saxon Machinery', summary: 'Writs, geld taxes, shires, tithings, and mints turbocharged by William.' },
      ],
    },
    standoff: {
      prompt: 'Did Norman government represent a revolutionary break from Anglo-Saxon England or shrewd continuity at the top?',
      leftSide: {
        title: 'Revolutionary Feudal Centralisation',
        points: [
          'Replaced permanent Saxon bookland with conditional feudal tenures, homage, reliefs, and 5,000 knights.',
          'Squeezed thousands of free ceorls into tied villeins while abolishing great earldoms like Wessex.',
          'Switched writs to Latin, replaced sheriffs with Normans, and added trial by combat and murdrum fines.',
        ],
      },
      rightSide: {
        title: 'Shrewd Continuity of English Machinery',
        points: [
          'Kept forty shires, hundreds, tithings, the hue and cry, and the fyrd intact at local level.',
          'Relied on England’s unique Anglo-Saxon geld tax, writ chancery, and royal silver mints.',
          'Claimed lawful continuity from Edward the Confessor through coronations and crown-wearings.',
        ],
      },
    },
  },
  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Church Reform & Aristocratic Culture',
    title: 'KT 3.2: Lanfranc’s Reforms of the Church & Norman Aristocratic Culture',
    enquiry: 'How did Lanfranc Normanise the English Church while aristocratic culture reshaped elite life?',
    datesBadge: '1070–1087',
    topicLabel: 'Key Topic 3: Norman England, 1066–88',
    specification_anchor:
      '3.1 & 3.3 The Church in England and Norman aristocracy: Lanfranc’s reforms, building of churches and cathedrals, Church organisation and courts, Church-state relations; aristocratic culture and language (French and Latin), Bishop Odo of Bayeux.',
    learning_objective:
      'Analyse Lanfranc’s reforms of the English Church (hierarchy, synods, courts, Romanesque cathedrals, Church-state relations) and evaluate Norman aristocratic culture, French and Latin language shifts, and the career of Bishop Odo of Bayeux.',
    banner_image: '/images/anglo_saxon_norman/l10_banner_durham_cathedral_nave.jpg',
    banner_caption:
      'Monumental incised Romanesque stone columns and round arches inside the nave of Durham Cathedral, showcasing the towering continental stone architecture brought to England by Norman bishops (CC0).',
    bridges: ['Stigand Deposed', 'Church Courts', 'Romanesque Stone', 'Papal Limit', 'Odo Arrested'],
    stages: [
      {
        stage: 1,
        date: '1070–1080',
        title: 'Lanfranc’s Reforms & Organisation',
        tag: '⛪ STIGAND DEPOSED, SYNODS & CHURCH COURTS',
        actor: 'Archbishop Lanfranc vs Archbishop Stigand',
        trigger: '1070 Papal Legates & Stigand’s Deposition, launching top-to-bottom Norman Church reform.',
        desc: 'Church in England • Lanfranc’s reforms • English Church • Church organisation and courts',
        connective:
          'Replaced native bishops with continental reformers, subordinated York to Canterbury, and created separate spiritual courts.',
        question: 'How did Lanfranc’s reforms reorganise the English Church after 1070?',
        level_4:
          'Appointed Archbishop of Canterbury in 1070 after pluralist Stigand was deposed, Italian monk-scholar Lanfranc established primacy over York, held reform synods banning simony, pluralism, and clerical marriage, appointed archdeacons, and created separate Church courts.',
        image: '/images/anglo_saxon_norman/l10_b1_canterbury_cathedral_towers.jpg',
        image_alt:
          'Exterior towers and stone fabric of Canterbury Cathedral, seat of Archbishop Lanfranc from 1070',
        caption:
          'Canterbury Cathedral, rebuilt completely from fire-damaged Saxon ruins inside seven years by Archbishop Lanfranc from 1070 to assert Canterbury’s primacy over all England (CC BY-SA 4.0).',
        vss_stat: 'By 1080: Only 1 Anglo-Saxon Bishop Left (Wulfstan)',
        vss_html:
          'Across the <strong>reign</strong> of William I, <strong>Lanfranc’s reforms</strong> drove the <strong>Normanisation</strong> of the <strong>Church in England</strong> and <strong>English Church</strong>, reshaping <strong>Church organisation and courts</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Early in William’s reign native prelates stayed in office, yet in 1070 papal legates deposed Stigand for <strong>pluralism</strong> and consecrated Italian scholar <strong>Lanfranc</strong> at Canterbury. Across the <strong>Church in England</strong>, <strong>Lanfranc’s reforms</strong> drove rapid Normanisation of senior clergy. By 1080, kindly Wulfstan of Worcester stood as the lone Anglo-Saxon bishop.',
          '<span class="para-ref">[1.2]</span> Reshaping the <strong>English Church</strong> along continental lines, Lanfranc asserted Canterbury’s primacy over York. His national <strong>synods</strong> banned simony, nepotism, and new clerical marriages while appointing archdeacons under bishops. Reforming <strong>Church organisation and courts</strong> in 1076, he moved spiritual and moral cases out of hundred courts into separate <strong>Church courts</strong>.',
        ],
      },
      {
        stage: 2,
        date: '1070–1088',
        title: 'Building of Churches & Cathedrals',
        tag: '🏛️ URBAN SEES & ROMANESQUE ARCHITECTURE',
        actor: 'Norman Bishops, Cluniac Monks & English Masons',
        trigger: 'Relocating Rural Sees to Walled Burhs, pairing stone cathedrals with royal castles.',
        desc: 'building of churches and cathedrals • Romanesque • urban sees',
        connective:
          'Stamped awe-inspiring Norman stone permanence onto every major English city while reviving strict Benedictine monastic life.',
        question: 'Why did Normans rebuild cathedrals and move bishoprics to cities?',
        level_4:
          'Moving rural Anglo-Saxon bishoprics into strategic walled towns like Lincoln, Salisbury, Chichester, and Norwich, Normans tore down Saxon churches to raise giant Romanesque stone cathedrals alongside new Cluniac monasteries.',
        image: '/images/anglo_saxon_norman/l10_b2_winchester_norman_transept.jpg',
        image_alt:
          'Three-storey Romanesque stone north transept of Winchester Cathedral showing heavy round-headed Norman arches and central crossing tower',
        caption:
          'The unaltered Romanesque north transept of Winchester Cathedral, begun in 1079 by Norman Bishop Walkelin on the scale of a Roman emperor’s basilica (CC BY-SA 2.0).',
        vss_stat: 'Every Major English Cathedral Rebuilt in Romanesque Stone',
        vss_html:
          'Monumental <strong>building of churches and cathedrals</strong> moved rural sees into fortified towns and raised soaring <strong>Romanesque</strong> stone arches at Canterbury, Winchester, Ely, and Durham.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Visually and politically, the <strong>Normans</strong> matched castle-building with the sweeping <strong>building of churches and cathedrals</strong>. Under the 1075 Council of London, Lanfranc moved rural Anglo-Saxon bishoprics into fortified cities where bishops supervised trade and order. Sees shifted to <strong>Lincoln</strong>, Old Sarum, Chichester, and later Norwich.',
          '<span class="para-ref">[2.2]</span> Masons tore down major Saxon churches to rebuild on a giant <strong>Romanesque</strong> scale. Thick stone walls, heavy round arches, and twin towers rose at Canterbury, Winchester, Ely, and Durham. Meanwhile, Lanfranc revived strict Benedictine life, welcomed French <strong>Cluniac</strong> priories like Lewes, and brought village parishes under Norman lords.',
        ],
      },
      {
        stage: 3,
        date: '1073–1087',
        title: 'Church-State Relations Under William I',
        tag: '👑 WILLIAM & LANFRANC VS POPE GREGORY VII',
        actor: 'King William I, Lanfranc & Pope Gregory VII',
        trigger: '1073 Election of Reformer Pope Gregory VII, demanding William swear papal fealty.',
        desc: 'Church-state relations • Pope Gregory VII • royal control',
        connective:
          'Kept William firmly master of the English Church—choosing bishops and vetting papal letters—without triggering a papal rupture.',
        question: 'How did William control Church-state relations against papal claims?',
        level_4:
          'Although devout and paying traditional Peter’s Pence, William strictly controlled Church-state relations: he appointed bishops and abbots himself, barred papal letters or excommunications without royal consent, and politely refused Pope Gregory VII’s 1080 demand for fealty.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Constitutional Boundary',
          title: 'Church-State Relations: William’s "Customs" vs Pope Gregory VII (1073–87)',
          default_index: 0,
          caption:
            'Inspect how William and Lanfranc promoted moral church reform while blocking papal interference over royal power.',
          items: [
            {
              tab_label: '1. Royal Customs',
              title: 'Three Rules Enforced by King William Over the Church',
              dates: 'Recorded by Chronicler Eadmer',
              badge: 'Crown Supremacy',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Papal Letters', value: 'No Pope Recognised or Letter Read Without Royal Nod' },
                { label: 'Synod Decrees', value: 'Lanfranc’s Councils Needed King’s Prior Approval' },
                { label: 'Baronial Immunity', value: 'No Baron/Official Excommunicated Without King’s Leave' },
              ],
              takeaway:
                'Because bishops and abbots held 25% of English land as feudal tenants-in-chief, William treated appointments as vital state security.',
            },
            {
              tab_label: '2. Gregory VII (1080)',
              title: 'Refusing Fealty to Reformist Pope Gregory VII',
              dates: '1080 Firm Royal Reply',
              badge: 'Peter’s Pence Only',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Papal Demand', value: 'Gregory VII Claimed Papal Banner Implied Fealty' },
                { label: 'William’s Refusal', value: '"I Have Not Sworn Fealty, Nor Did Predecessors"' },
                { label: 'Smart Compromise', value: 'Paid Arrears of Peter’s Pence Tax Promptly' },
              ],
              takeaway:
                'Because William and Lanfranc genuinely stamped out simony and clerical corruption, Gregory VII accepted William’s independence rather than quarrelling.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l10_b1_canterbury_cathedral_towers.jpg',
        vss_stat: '1080: Paid Peter’s Pence Yet Refused Fealty to Rome',
        vss_html:
          'Managing <strong>Church-state relations</strong> firmly, William appointed bishops personally, vetted papal letters, and refused <strong>Pope Gregory VII</strong>’s 1080 demand for fealty while paying Peter’s Pence.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Because bishops and abbots held a quarter of England’s land as tenants-in-chief supplying knights, William guarded <strong>Church-state relations</strong> closely. Working with Lanfranc against simony, the devout King still enforced strict royal customs. William personally chose bishops and abbots, vetted synod decrees, and barred papal letters or excommunications without royal consent.',
          '<span class="para-ref">[3.2]</span> Tensions sharpened after 1073 when reformer <strong>Pope Gregory VII</strong> claimed authority over kings and demanded William swear fealty in 1080. William promised arrears of traditional <strong>Peter’s Pence</strong> alms, yet flatly refused fealty because no previous English king had sworn it. Needing allies against Germany’s emperor, Gregory backed down.',
        ],
      },
      {
        stage: 4,
        date: '1066–1088',
        title: 'Norman Aristocracy, Culture & Language',
        tag: '⚜️ CHIVALRY, HUNTING, FRENCH & LATIN',
        actor: 'Norman Barons, Knights & Monastic Scribes',
        trigger: 'Replacement of Saxon Elites, establishing Anglo-Norman French and chivalric display.',
        desc: 'Norman aristocracy • culture and language • French and Latin • chivalry',
        connective:
          'Created a sharp three-language class divide—French at court, Latin in church and law, and Old English among commoners.',
        question: 'How did Norman aristocracy reshape elite culture and language?',
        level_4:
          'The Norman aristocracy displayed power through stone halls, deer hunting, shaved-back hairstyles, primogeniture, penance churches, and chivalric knighthood, while French became the spoken court language and Latin replaced Old English in official writing.',
        image: '/images/anglo_saxon_norman/l10_b4_st_johns_chapel_white_tower.jpg',
        image_alt:
          'Pure early Romanesque round-arched stone columns and barrel-vaulted ambulatory of St John’s Chapel inside the White Tower at the Tower of London',
        caption:
          'St John’s Chapel inside the White Tower in London (c1080), built in gleaming Caen limestone brought from Normandy so royal household knights worshipped right beside the King’s hall (CC BY-SA 4.0).',
        vss_stat: '3 Languages: French (Elite), Latin (Law/Church), English (Folk)',
        vss_html:
          'A proud <strong>Norman aristocracy</strong> transformed elite <strong>culture and language</strong> through chivalry, castles, hunting, and penance, elevating <strong>French and Latin</strong> above spoken Old English.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Ruling England as a proud warrior caste, the <strong>Norman aristocracy</strong> reshaped elite <strong>culture and language</strong>. Barons flaunted stone keeps, shaved-nape hair, falconry, and deer hunting while passing undivided fiefs by primogeniture. Meanwhile, <strong>chivalry</strong> urged ransoming noble captives and founding penance churches for battlefield sins.',
          '<span class="para-ref">[4.2]</span> Daily life reflected the triumph of <strong>French and Latin</strong> across conquered England. After 1070, <strong>Latin</strong> replaced Old English across royal writs, charters, and church courts, pushing English into an unwritten peasant tongue. Spoken <strong>Anglo-Norman French</strong> ruled castles and courts, setting French meats like beef above English farm cows.',
        ],
      },
      {
        stage: 5,
        date: '1066–1088',
        title: 'Rise & Fall of Bishop Odo of Bayeux',
        tag: '👑 EARL OF KENT, TAPESTRY PATRON & 1082 ARREST',
        actor: 'Bishop Odo of Bayeux vs King William & Lanfranc',
        trigger: 'Land Seizures & 1082 Knights Recruitment for Rome, provoking Odo’s arrest.',
        desc: 'Bishop Odo of Bayeux • Earl of Kent • 1082 arrest',
        connective:
          'Proved that not even the King’s richest half-brother stood above royal authority when he lured feudal knights away.',
        question: 'Why did Bishop Odo of Bayeux rise so high yet end in prison?',
        level_4:
          'William’s maternal half-brother Bishop Odo fought at Hastings, commissioned the Bayeux Tapestry, became Earl of Kent and second-richest landholder after the King, yet was arrested in 1082 as ‘Earl of Kent’ for tyranny and recruiting knights for Rome.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Biographical Arc',
          title: 'Bishop Odo of Bayeux (c1036–97): Second Man in the Realm to Royal Prisoner',
          default_index: 0,
          caption: 'Trace Odo’s rise as Earl of Kent and Tapestry patron to his 1082 arrest and imprisonment.',
          stops: [
            {
              short_label: '1. Meteoric Rise',
              label: '1049–81: Half-Brother, Earl of Kent, Regent & Tapestry Patron',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              summary:
                'Made Bishop of Bayeux as a teenager, Odo contributed 100 ships to 1066, rallied troops at Hastings, received Kent and manors across 22 shires worth £3,000+ yearly, and commissioned the Bayeux Tapestry.',
              traits: [
                { category: 'Wealth Rank', glyph: 'law', value: 'Second Richest Landholder in England After King' },
                { category: 'Regent Power', glyph: 'leader', value: 'Co-Regent (1067) & Crushed 1075 Rebels' },
                { category: 'Cultural Legacy', glyph: 'church', value: 'Commissioned 70-Metre Bayeux Tapestry in Kent' },
              ],
            },
            {
              short_label: '2. Overreach & Fall',
              label: '1076–87: Canterbury Land Trial, Papal Plot & 1082 Arrest',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'Forced at the 1076 Trial of Penenden Heath to return stolen Canterbury lands to Lanfranc, Odo crossed the final line in 1082 by illegally recruiting royal knights to march to Italy and buy the papacy.',
              traits: [
                { category: 'Penenden Heath', glyph: 'law', value: '1076: Forced to Return Seized Church Estates' },
                { category: 'Clever Legal Arrest', glyph: 'leader', value: '1082: Arrested as "Earl of Kent", Not as Bishop!' },
                { category: 'Outcome', glyph: 'people', value: 'Imprisoned in Rouen Until Deathbed Release (1087)' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l10_src_d_bayeux_feast_pevensey.jpg',
        vss_stat: '1082: Arrested as Earl of Kent & Jailed Until 1087',
        vss_html:
          'William’s half-brother <strong>Bishop Odo of Bayeux</strong> became Earl of Kent, second-richest lord in England, and patron of the Bayeux Tapestry—until William arrested him in 1082 for recruiting royal knights toward Rome.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> No career captured aristocratic splendour and excess like William’s half-brother, <strong>Bishop Odo of Bayeux</strong>. Having supplied 100 ships and fought at Hastings, Odo became <strong>Earl of Kent</strong> with manors across twenty-two shires. Worth over £3,000 yearly as second-richest lord after William, Odo commissioned the seventy-metre Bayeux Tapestry.',
          '<span class="para-ref">[5.2]</span> Yet Odo’s land grabs angered Englishmen and Lanfranc, who forced him at <strong>Penenden Heath</strong> in 1076 to return twenty-five Canterbury estates. In <strong>1082</strong> Odo went too far by recruiting royal knights for an unauthorised expedition to make himself Pope. William arrested him personally, declaring he seized the secular <em>Earl of Kent</em>, not the bishop.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Bayeux Tapestry Scene 31 — Deposed Pluralist Archbishop Stigand',
        type: 'visual',
        image: '/images/anglo_saxon_norman/ki_archbishop_stigand_bayeux.jpg',
        image_alt:
          'Bayeux Tapestry Scene 31 detail showing Archbishop Stigand standing in liturgical vestments without a mitre beneath the embroidered Latin caption STIGANT ARCHIEPS',
        caption:
          'Bayeux Tapestry Scene 31 detail: ‘Archbishop Stigand’ (STIGANT ARCHIEPISCOPUS), held up by Norman reformers as proof of pre-1070 English church corruption before his deposition (Public Domain).',
        provenance:
          'Bayeux Tapestry Scene 31 detail, c1070s (Public Domain).',
        question_badge: 'Propaganda & Reform',
        question:
          'Why did Norman chroniclers and the Bayeux Tapestry highlight Archbishop Stigand so prominently before Lanfranc’s reforms?',
        model_answer:
          'Highlighting Stigand—who held Winchester and Canterbury simultaneously (pluralism) and wore a pallium from an unrecognised antipope—justified Pope Alexander II’s 1066 blessing and Lanfranc’s 1070 purge of the English Church.',
        context:
          'Deposed at Winchester in Easter 1070, Stigand died under custody in 1072 while Lanfranc rebuilt Canterbury.',
        discussion_prompt:
          'Was Lanfranc’s 1070 purge driven purely by religious zeal, or also by political distrust of English bishops after 1069?',
      },
      {
        letter: 'B',
        title: 'Source B: Romanesque West Front of St Mary’s Norman Priory Church, Portchester',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l10_src_b_portchester_norman_priory.jpg',
        image_alt:
          'Romanesque stone west doorway with carved chevron round arches of St Mary’s Priory Church standing inside the outer bailey walls of Portchester Castle',
        caption:
          'St Mary’s Norman Priory Church standing directly inside the Roman and Norman walls of Portchester Castle in Hampshire, illustrating the twin partnership of stone castle and Romanesque church (CC BY-SA 2.0).',
        provenance:
          'St Mary’s Church, Portchester Castle Outer Bailey, Hampshire (CC BY-SA 2.0, Johan Bakker).',
        question_badge: 'Visual Inference',
        question:
          'What does Source B reveal about the physical and spiritual relationship between Norman castles and churches?',
        model_answer:
          'Source B shows a carved round-arched Romanesque stone church standing inside the same defensive enclosure as a Norman keep, demonstrating how barons sought spiritual salvation through church-building while pairing military and religious authority.',
        context:
          'Between 1070 and 1120 thousands of wooden village churches were also rebuilt in local stone during the ‘Great Rebuilding’.',
        discussion_prompt:
          'How would an illiterate Anglo-Saxon villager react on walking inside a towering white-stone Romanesque nave?',
      },
      {
        letter: 'C',
        title: 'Source C: William I’s Royal Ordinance Creating Separate Church Courts (c1072–76)',
        type: 'text',
        quote:
          'Know that I have decided to amend the episcopal laws which up to my time in the kingdom of the English were not kept properly according to the precepts of the holy canons. Wherefore I command that no bishop or archdeacon shall henceforth hold pleas relating to episcopal laws inside the hundred court, nor bring a case which concerns the rule of souls to the judgement of secular men.',
        provenance:
          'Translated from William I’s royal writ on spiritual jurisdiction addressed to shires across England (c1072–76).',
        question_badge: 'Legal Transformation',
        question:
          'How did William’s ordinance in Source C reshape both the English Church and local shire/hundred courts?',
        model_answer:
          'Source C removed moral and spiritual cases ("the rule of souls") from mixed Anglo-Saxon hundred courts into separate bishop’s and archdeacon’s Church courts governed by canon law—boosting clerical independence while leaving secular courts cleanly under the sheriff.',
        context:
          'A century later under Henry II and Thomas Becket, separate Church courts sparked famous conflict over ‘criminous clerks’.',
        discussion_prompt:
          'Why did both Lanfranc and Norman sheriffs welcome separating Church courts from hundred courts?',
      },
      {
        letter: 'D',
        title: 'Source D: Bayeux Tapestry Scene 43 — Norman Aristocratic Feasting at Pevensey',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l10_src_d_bayeux_feast_pevensey.jpg',
        image_alt:
          'Bayeux Tapestry Scene 43 showing Norman barons with close-shaved napes seated at a semicircular table with horn-blowers and kneeling servers while Bishop Odo blesses food and drink',
        caption:
          'Bayeux Tapestry Scene 43 showing Norman aristocratic dining ritual, shaved-nape hairstyles, horn blasts, and Bishop Odo’s blessing after landing in Sussex (Public Domain).',
        provenance:
          'Bayeux Tapestry Scene 43 (ET HIC EPISCOPUS CIBUS ET POTUM BENEDICIT), c1070s.',
        question_badge: 'Cultural Evidence',
        question:
          'What details in Source D illustrate distinctive features of Norman aristocratic culture?',
        model_answer:
          'Source D highlights distinctive Norman aristocratic markers: hair shaved high up the back of the neck (contrasting with long Anglo-Saxon hair and moustaches), ceremonial kneeling servants, hunting horns, and Bishop Odo presiding at the centre.',
        context:
          'Commissioned by Odo himself, Scene 43 deliberately models the banquet table on Christian Last Supper iconography!',
        discussion_prompt:
          'Look closely at Scene 43: why did Odo’s artists place Odo—not even William—right in the middle of the blessing scene?',
      },
      {
        letter: 'E',
        title: 'Source E: King William’s Letter Refusing Fealty to Pope Gregory VII (1080)',
        type: 'text',
        quote:
          'Your legate Hubert, Holy Father, has admonished me on your behalf to do fealty to you and your successors, and to think better regarding the money which my predecessors were accustomed to send to the Roman Church. One claim I have admitted; the other I have not admitted. I refused to do fealty, nor will I do it, because neither have I promised it, nor do I find that my predecessors ever performed it to your predecessors.',
        provenance:
          'Translated from King William I’s surviving Latin letter to Pope Gregory VII (1080).',
        question_badge: 'Church-State Relations',
        question:
          'How did William use Anglo-Saxon precedent in Source E to defend royal independence against Pope Gregory VII?',
        model_answer:
          'Cleverly invoking continuity with pre-1066 English kings ("my predecessors"), William agreed to pay traditional Peter’s Pence charitable alms while firmly rejecting any feudal subordination of the English Crown to the papacy.',
        context:
          'William’s crisp two-sentence distinction remains one of the clearest royal state letters of the eleventh century.',
        discussion_prompt:
          'Why did Pope Gregory VII accept this blunt refusal from William when he excommunicated the German Emperor Henry IV?',
      },
    ],
    vocab: [
      {
        term: 'Pluralism',
        definition:
          'Church abuse of one clergyman holding more than one bishopric or church post simultaneously to collect multiple incomes, like Stigand.',
      },
      {
        term: 'Simony',
        definition:
          'Corrupt buying or selling of sacred church offices or spiritual promotions for money, outlawed by Lanfranc’s synods.',
      },
      {
        term: 'Celibacy',
        definition:
          'Church rule forbidding priests and bishops to marry so clergy stayed devoted to God rather than passing church land to children.',
      },
      {
        term: 'Synods',
        definition:
          'Formal national church councils convened by Archbishop Lanfranc between 1070 and 1076 to pass canon-law reforms.',
      },
      {
        term: 'Romanesque',
        definition:
          'Monumental continental Norman building style featuring thick stone walls, heavy cylindrical pillars, and rounded semicircular arches.',
      },
      {
        term: 'Chivalry',
        definition:
          'Aristocratic warrior code valuing courage, horsemanship, loyalty to one’s lord, Christian penance, and ransoming noble captives.',
      },
      {
        term: 'Peter’s Pence',
        definition:
          'Traditional annual penny tax per household sent from England to the Pope in Rome, continued by William without swearing fealty.',
      },
      {
        term: 'Penenden Heath',
        definition:
          'Major three-day Kent shire trial in 1076 where Archbishop Lanfranc legally forced Bishop Odo to return seized Canterbury estates.',
      },
    ],
    vocab_cloze_text:
      'After Stigand was deposed for [Pluralism] in 1070, Lanfranc convened national [Synods] banning [Simony] and enforcing clerical [Celibacy]. Across England’s cities, Norman bishops raised round-arched [Romanesque] stone cathedrals while William paid [Peter’s Pence] to Rome without swearing fealty. Among knights, [Chivalry] shaped French-speaking court culture, and at [Penenden Heath] in 1076 Lanfranc curbed Bishop Odo’s land grabs before Odo’s arrest in 1082.',
    do_now: [
      {
        stage: 1,
        question: 'Roughly how many mounted knights owed feudal service across Norman England?',
        answer: 'Around 5,000 knights',
        explanation: 'From KT 3.1: Lay and church tenants-in-chief owed ~5,000 knights for forty days a year.',
      },
      {
        stage: 2,
        question: 'Roughly what proportion of English land did William keep directly as his royal demesne?',
        answer: 'Around one-fifth (20 per cent)',
        explanation: 'From KT 3.1: Double Edward’s royal share, spread across almost every shire.',
      },
      {
        stage: 3,
        question: 'What was the 46-mark collective fine imposed on a hundred if a Norman was secretly killed?',
        answer: 'The murdrum fine',
        explanation: 'From KT 3.1: Protected the small Norman minority against ambushes.',
      },
      {
        stage: 4,
        question: 'What inheritance custom passed a Norman baron’s entire fief undivided to his eldest son?',
        answer: 'Primogeniture',
        explanation: 'From KT 3.1: Kept baronies whole so knight quotas did not fragment.',
      },
      {
        stage: 5,
        question: 'Which silver coin issue of the 1080s stamped the Latin word for ‘Peace’ on the reverse?',
        answer: 'The PAXS penny',
        explanation: 'From KT 3.1: Struck across royal mints to uniform weight.',
      },
    ],
    quiz: [
      { stage: 1, q: 'In what year was Archbishop Stigand deposed and replaced by Lanfranc as Archbishop of Canterbury?', options: ['1066', '1070', '1076', '1082'], a: '1070', explanation: 'Papal legates deposed Stigand at Easter 1070 and Lanfranc was consecrated in August 1070.' },
      { stage: 1, q: 'What corrupt practice was Stigand guilty of by holding both Winchester and Canterbury simultaneously?', options: ['Simony', 'Pluralism', 'Nepotism', 'Forfeiture'], a: 'Pluralism', explanation: 'Holding multiple bishoprics at once to collect both revenues was condemned as pluralism.' },
      { stage: 1, q: 'By 1080, who was the ONLY surviving Anglo-Saxon bishop still in office across England?', options: ['Archbishop Ealdred', 'Bishop Wulfstan of Worcester', 'Bishop Walkelin', 'Bishop Gundulf'], a: 'Bishop Wulfstan of Worcester', explanation: 'Holiness and loyalty during 1075 preserved Wulfstan of Worcester as the lone English bishop.' },
      { stage: 1, q: 'What major change to legal courts did William and Lanfranc introduce by 1076?', options: ['Abolishing hundred courts completely', 'Creating separate Church courts for spiritual and moral cases under canon law', 'Allowing earls to judge bishops', 'Moving all trials to Rouen'], a: 'Creating separate Church courts for spiritual and moral cases under canon law', explanation: 'Spiritual and clerical cases moved out of secular hundred courts into dedicated episcopal Church courts.' },
      { stage: 2, q: 'Why did Lanfranc’s 1075 Council of London relocate rural bishoprics to cities like Lincoln, Salisbury, and Norwich?', options: ['Rural churches had been flooded by the sea', 'Cities were centres of population, trade, and royal castles where bishops could enforce authority effectively', 'Pope Gregory VII banned country churches', 'Monks refused to live near farms'], a: 'Cities were centres of population, trade, and royal castles where bishops could enforce authority effectively', explanation: 'Continental practice placed cathedrals inside strategic fortified cities.' },
      { stage: 2, q: 'Which architectural features characterised the new Norman Romanesque cathedrals at Durham, Winchester, and Ely?', options: ['Pointed Gothic spires and stained-glass walls', 'Massive stone walls, thick cylindrical pillars, and rounded semicircular arches', 'Timber shingle halls and thatched roofs', 'Brick domes and minarets'], a: 'Massive stone walls, thick cylindrical pillars, and rounded semicircular arches', explanation: 'Romanesque architecture projected awe-inspiring stone permanence and Roman imperial grandeur.' },
      { stage: 2, q: 'Which reformed French monastic movement established new priories in England such as Lewes in Sussex?', options: ['The Franciscans', 'The Cluniac order (from Cluny Abbey)', 'The Jesuits', 'The Cistercians'], a: 'The Cluniac order (from Cluny Abbey)', explanation: 'William de Warenne founded England’s first Cluniac priory at Lewes in 1077.' },
      { stage: 2, q: 'How did Lanfranc’s celibacy rules treat existing married rural village priests versus new city/cathedral clergy?', options: ['All married village priests were executed', 'Cathedral canons had to give up wives immediately, existing rural parish priests could keep wives, and all future priests were barred from marrying', 'Marriage was encouraged for bishops', 'All rural churches were closed'], a: 'Cathedral canons had to give up wives immediately, existing rural parish priests could keep wives, and all future priests were barred from marrying', explanation: 'Pragmatic phasing avoided leaving thousands of English villages without priests overnight.' },
      { stage: 3, q: 'Which assertive reformist Pope demanded in 1080 that King William swear fealty to Rome?', options: ['Pope Alexander II', 'Pope Gregory VII', 'Pope Urban II', 'Pope Innocent III'], a: 'Pope Gregory VII', explanation: 'Pope Gregory VII (r. 1073–85) claimed papal authority over kings and emperors across Europe.' },
      { stage: 3, q: 'How did King William respond to Pope Gregory VII’s 1080 demand for fealty and Peter’s Pence?', options: ['He swore fealty immediately at Rome', 'He agreed to pay traditional Peter’s Pence alms yet flatly refused to swear fealty because no predecessor had done so', 'He invaded the Papal States', 'He made Lanfranc an antipope'], a: 'He agreed to pay traditional Peter’s Pence alms yet flatly refused to swear fealty because no predecessor had done so', explanation: 'William upheld royal sovereignty while maintaining polite financial piety.' },
      { stage: 3, q: 'Under William’s royal customs over the Church, what had to happen before any baron or royal official could be excommunicated?', options: ['The hundred jury had to vote', 'King William himself had to grant prior royal permission', 'Bishop Odo had to sign a warrant', 'Three abbots had to fast'], a: 'King William himself had to grant prior royal permission', explanation: 'William prevented bishops using excommunication against his own ministers without royal consent.' },
      { stage: 3, q: 'Why was controlling the appointment of bishops and abbots essential to William’s military security?', options: ['Bishops steered royal warships', 'Bishops and abbots held roughly 25% of English land as tenants-in-chief owing knight quotas', 'Monks manufactured all Norman crossbows', 'Cathedrals stored gunpowder'], a: 'Bishops and abbots held roughly 25% of English land as tenants-in-chief owing knight quotas', explanation: 'Church prelates were major feudal barons holding castles and owing hundreds of knights.' },
      { stage: 4, q: 'Which spoken language became the everyday badge of elite status inside Norman castles and royal courts?', options: ['Classical Latin', 'Anglo-Norman French', 'Old English', 'Old Norse'], a: 'Anglo-Norman French', explanation: 'Anglo-Norman French separated the ruling aristocracy from Old English-speaking villagers.' },
      { stage: 4, q: 'Which language replaced Old English after c1070 as the official written language of writs, laws, and Church records?', options: ['Latin', 'French', 'Greek', 'Welsh'], a: 'Latin', explanation: 'Written administration and liturgy shifted from vernacular Old English into universal Latin.' },
      { stage: 4, q: 'Why did wealthy Norman aristocrats endow monasteries and rebuild churches so generously alongside building castles?', options: ['To avoid paying knights wages', 'Out of genuine fear of Purgatory and Christian penance for violent bloodshed in battle', 'Because stone was free in Normandy', 'To house extra warhorses'], a: 'Out of genuine fear of Purgatory and Christian penance for violent bloodshed in battle', explanation: 'Medieval chivalry blended fierce martial pride with deep anxiety over sin and monastic prayers for the soul.' },
      { stage: 4, q: 'What favourite aristocratic pastime led Normans to fence off vast woodland tracts across England?', options: ['Falconry and horseback deer/boar hunting', 'Archery tournaments for ceorls', 'Sheep shearing', 'Boat racing'], a: 'Falconry and horseback deer/boar hunting', explanation: 'Hunting red and fallow deer on horseback trained knights for war and flaunted aristocratic privilege.' },
      { stage: 5, q: 'How was Bishop Odo of Bayeux related to King William I?', options: ['They were maternal half-brothers (sons of Herleva)', 'Odo was William’s eldest son', 'Odo was Queen Matilda’s uncle', 'They were cousins via Edward the Confessor'], a: 'They were maternal half-brothers (sons of Herleva)', explanation: 'William’s mother Herleva married Herluin de Conteville, bearing Odo of Bayeux and Robert of Mortain.' },
      { stage: 5, q: 'Which strategic English earldom did William grant to Bishop Odo after 1066?', options: ['Earldom of Northumbria', 'Earldom of Kent', 'Earldom of Chester', 'Earldom of Shrewsbury'], a: 'Earldom of Kent', explanation: 'Controlling Kent guarded Dover and the vital Channel ports facing France.' },
      { stage: 5, q: 'What was the outcome of the famous 1076 three-day land trial at Penenden Heath in Kent?', options: ['Lanfranc was exiled to Italy', 'Bishop Odo was legally forced to hand back twenty-five seized estates to Archbishop Lanfranc’s Canterbury church', 'Odo became Archbishop of York', 'Kent was exempted from Domesday'], a: 'Bishop Odo was legally forced to hand back twenty-five seized Canterbury estates to Archbishop Lanfranc’s Canterbury church', explanation: 'Backing Lanfranc at Penenden Heath showed William curbing even his half-brother’s illegal seizures of church land.' },
      { stage: 5, q: 'How did King William overcome his soldiers’ fear of arresting an anointed bishop when seizing Odo in 1082?', options: ['He asked Pope Gregory VII to arrest him', 'William seized Odo with his own hands, declaring he arrested the secular "Earl of Kent", not the Bishop of Bayeux', 'He tricked Odo onto a ship to Norway', 'He waited until Odo resigned his bishopric'], a: 'William seized Odo with his own hands, declaring he arrested the secular "Earl of Kent", not the Bishop of Bayeux', explanation: 'Suggested by Lanfranc, this sharp legal distinction kept Odo imprisoned in Rouen until William’s deathbed in 1087.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of Lanfranc’s reforms of the English Church after 1070. [4 marks]',
        feature1_model:
          'One feature of Lanfranc’s reforms was enforcing continental moral discipline and hierarchy through national synods. Replacing pluralist Stigand in 1070, Lanfranc subordinated York to Canterbury’s primacy, outlawed simony and pluralism, phased in clerical celibacy, and appointed archdeacons to police parish clergy.',
        feature2_model:
          'A second feature was reorganising bishoprics and legal courts. Lanfranc moved rural sees into strategic towns such as Lincoln and Salisbury, rebuilt cathedrals in monumental Romanesque stone, and separated spiritual cases into dedicated Church courts by 1076.',
      },
      q4c: {
        question:
          '‘The main reason for Lanfranc’s reforms of the English Church was to strengthen William I’s political control over England.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['Replacing Anglo-Saxon bishops', 'Ending simony, pluralism, and clerical marriage'],
        tier_l1:
          'I agree that Lanfranc’s reforms helped William control England because he sacked almost all the Anglo-Saxon bishops like Stigand and built huge stone cathedrals next to castles in big towns. However, Lanfranc and William were also genuinely religious men who wanted to stop priests marrying or buying jobs.',
        tier_l2:
          'Political security strongly shaped Lanfranc’s reforms after the 1069–70 rebellions. Because the Church held 25% of English land as feudal tenants-in-chief supplying knights, replacing native prelates like Stigand until only Wulfstan remained by 1080 put loyal Normans in command, while moving bishoprics to fortified cities like Lincoln and Salisbury paired cathedrals with castles. On the other hand, sincere religious reform also mattered deeply: Lanfranc’s synods banned simony and pluralism, enforced clerical celibacy, revived Benedictine monasticism, and created separate Church courts to raise spiritual standards across Christendom.',
        tier_l4:
          '<p>Strengthening William I’s political control over conquered England was undeniably a central driver—especially in the timing of 1070—behind Lanfranc’s reforms, yet viewing them purely as cynical politics ignores the genuine spiritual zeal shared by both Lanfranc and a sincerely pious King.</p><p>First, the political imperative after the 1069–70 northern rebellions explains why wholesale personnel replacement began in 1070. Because bishops and abbots held roughly twenty-five per cent of English land as feudal tenants-in-chief owing knight quotas, William could no longer risk disloyal native prelates like Archbishop Aethelric or Stigand. Replacing Anglo-Saxon churchmen until only Wulfstan of Worcester remained by 1080, subordinating rebellious York to Canterbury’s primacy, and relocating rural sees into castle-guarded cities such as Lincoln, Old Sarum, and Norwich turned Romanesque cathedrals into twin pillars of Norman rule alongside royal castles.</p><p>Second, however, many of Lanfranc’s deepest reforms addressed spiritual concerns across western Christendom that offered little direct military benefit—or even reduced secular meddling. Deposing Stigand for pluralism, outlawing simony, phasing out married parish priests to enforce celibacy, introducing Cluniac monasticism, and issuing new monastic constitutions reflected sincere continental Benedictine piety—the same piety that led William to gain Pope Alexander II’s 1066 banner and found Battle Abbey and Saint-Étienne.</p><p>Finally, creating separate Church courts in 1076 and negotiating Church-state boundaries with Pope Gregory VII proved how political and religious goals reinforced each other: raising moral standards satisfied Rome enough that Gregory accepted William’s refusal of fealty in 1080. Overall, genuine spiritual reform and royal political control were inseparable partners, though securing a quarter of England’s feudal wealth under loyal Norman bishops made political control the decisive priority after 1070.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aspect of Normanisation would an ordinary English town or village family notice most vividly by 1085?',
      corners: [
        { label: 'Romanesque Rebuilding', summary: 'Towering round-arched stone cathedrals and parish churches replacing Saxon timber.' },
        { label: 'Three-Language Divide', summary: 'French spoken by castle lords, Latin in writs/courts, Old English pushed below.' },
        { label: 'New Norman Clergy', summary: 'Foreign bishops, archdeacons, Church courts, and bans on priests’ wives.' },
        { label: 'Aristocratic Display', summary: 'Fenced deer parks, shaved-nape knights, primogeniture, and Odo’s wealth.' },
      ],
    },
    standoff: {
      prompt: 'Does the career of Bishop Odo of Bayeux prove that William’s greatest allies were also a danger to his realm?',
      leftSide: {
        title: 'Indispensable Pillar of Conquest',
        points: [
          'Supplied 100 ships in 1066 and rallied panicking troops with a club at Hastings.',
          'Guarded vital Kentish Channel ports and helped crush the 1075 Revolt of the Earls.',
          'Immortalised Norman legitimacy by commissioning the seventy-metre Bayeux Tapestry.',
        ],
      },
      rightSide: {
        title: 'Greedy Over-Mighty Liability',
        points: [
          'Oppressive 1067 regency and land seizures provoked English uprisings and the 1076 Penenden Heath trial.',
          'Ravaged Durham brutally in 1080 and tried to lure royal knights away to Rome in 1082.',
          'Proved so dangerous that William kept him locked in Rouen until 1087—and Odo immediately rebelled in 1088!',
        ],
      },
    },
  },
  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Forest Laws & Domesday Book, 1086',
    title: 'KT 3.3: The Forest Laws, the Sheriff & Domesday Book, 1086',
    enquiry: 'Why did William enforce harsh Forest laws and compile Domesday Book in 1086?',
    datesBadge: '1079–Aug 1086',
    topicLabel: 'Key Topic 3: Norman England, 1066–88',
    specification_anchor:
      '3.2 & 3.3 Norman England: the Forest and the Forest laws and their significance; the office of sheriff; Domesday Book, 1086 (reasons for creation, how compiled, financial, legal and military significance).',
    learning_objective:
      'Explain the features and significance of the royal Forest and Forest laws, and analyse why Domesday Book (1086) was created, how it was compiled across seven circuits, and its financial, legal, and military significance.',
    banner_image: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
    banner_caption:
      'Record Type facsimile of Great Domesday Book (1086) recording Archbishop Lanfranc’s manor of Croydon in Surrey across 1066 (T.R.E.) and 1086 values, ploughs, villeins, and woodland (Public Domain).',
    bridges: ['New Forest', 'Blinding Law', '1085 Threat', '7 Circuits', 'Salisbury Oath'],
    stages: [
      {
        stage: 1,
        date: 'c1079–1087',
        title: 'The Royal Forest & Forest Laws',
        tag: '🦌 NEW FOREST, VENISON & VERT',
        actor: 'King William I, Royal Foresters & Displaced Villagers',
        trigger: 'William’s Passion for Hunting, placing huge tracts outside ordinary common law.',
        desc: 'Forest • Forest laws • New Forest • venison and vert',
        connective:
          'Extended direct royal jurisdiction across roughly eighteen per cent of royal demesne and private estates alike.',
        question: 'How did the royal Forest and Forest laws restrict local communities?',
        level_4:
          'Obsessed with hunting, William created vast legal zones like Hampshire’s New Forest (~1079) governed by special Forest laws protecting ‘venison’ (deer/boar) and ‘vert’ (greenery), evicting villages and banning hunting dogs or bows.',
        image: '/images/anglo_saxon_norman/l11_b1_new_forest_ancient_oak.jpg',
        image_alt:
          'Ancient spreading oak and holly woodland in the New Forest in Hampshire',
        caption:
          'Ancient oak and holly pasture woodland in Hampshire’s New Forest, designated by King William around 1079 as his premier royal hunting reserve (CC BY-SA 2.0).',
        vss_stat: 'c1079: ~30 Hampshire Villages Cleared for New Forest',
        vss_html:
          'Expanding the royal <strong>Forest</strong> around 1079 at Hampshire’s New Forest, the <strong>introduction</strong> of harsh <strong>Forest laws</strong> protected both hunted deer (venison) and woodland greenery (vert).',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1066 kings hunted on their own lands while nobles hunted freely on theirs. Devoted to chasing deer and wild boar, William placed roughly eighteen per cent of royal demesne plus private woods into royal <strong>Forest</strong>. Here ‘Forest’ meant a special legal zone encompassing heaths, farms, and villages.',
          '<span class="para-ref">[1.2]</span> Around 1079, creating Hampshire’s <strong>New Forest</strong> cleared roughly thirty settlements and brought the introduction of strict <strong>Forest laws</strong> under royal foresters. Laws protected both <strong>venison</strong> (deer and boar) and <strong>vert</strong> (trees and scrub feeding them). Villagers could not carry bows, fell timber, or keep unclipped hunting dogs.',
        ],
      },
      {
        stage: 2,
        date: '1079–1087',
        title: 'Significance of the Forest Laws',
        tag: '⚖️ BLINDING PENALTIES, FINES & ANGER',
        actor: 'English Chroniclers, Poachers & Royal Treasury',
        trigger: 'Mutilation for Killing Deer & Heavy Forest Fines, enriching the Crown while uniting critics.',
        desc: 'significance • blinding • royal revenue • resentment',
        connective:
          'Boosted royal cash income and projected absolute royal sovereignty—yet earned William universal moral condemnation.',
        question: 'Why were the Forest laws of such significance for barons and peasants?',
        level_4:
          'The Forest laws had threefold significance: politically they showed William’s absolute power over barons and peasants alike, financially Forest fines and sold hunting permits enriched the Crown, and socially blinding poachers caused bitter resentment.',
        image: '/images/anglo_saxon_norman/l11_b2_new_forest_beech_pollard.jpg',
        image_alt:
          'Ancient multi-stemmed beech pollard tree standing among holly undergrowth in Queen North Wood in the New Forest',
        caption:
          'Ancient woodland in the New Forest, where felling timber (‘vert’) or taking deer (‘venison’) without royal licence carried heavy cash fines or blinding (CC BY-SA 2.0).',
        vss_stat: 'Blinding Penalty for Slaying the King’s Stag',
        vss_html:
          'The <strong>significance</strong> of the Forest laws was political, financial, and social: lucrative fines enriched Winchester’s treasury, barons bowed to royal wardens, and blinding starving poachers bred lasting hatred.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Evaluating the <strong>significance</strong> of the Forest laws shows why chroniclers loathed them. Depriving peasant families of firewood, pasture, and small game caused bitter hardship. Worse still, killing one of the King’s stags brought <strong>blinding</strong> or castration, prompting monks to mourn that William loved tall deer like a father.',
          '<span class="para-ref">[2.2]</span> Politically and financially, however, the Forest strengthened royal centralisation across the shires. Even powerful Norman barons living inside Forest bounds obeyed royal foresters and bought licences to hunt or clear brush. Meanwhile, heavy Forest fines collected alongside sheriffs poured steady silver into Winchester’s treasury.',
        ],
      },
      {
        stage: 3,
        date: 'DEC 1085–AUG 1086',
        title: 'Why & How Domesday Was Compiled',
        tag: '📖 1085 DANISH INVASION SCARE & 7 CIRCUITS',
        actor: 'William I, Royal Commissioners & Hundred Juries',
        trigger: 'Knut IV’s 1085 Invasion Threat & Billeted Mercenaries, demanding an exact wealth audit.',
        desc: 'Domesday Book • 1086 • Gloucester • 7 circuits',
        connective:
          'Produced Europe’s most detailed national survey inside eight months by cross-checking baronial returns before mixed English and French juries.',
        question: 'Why did William order Domesday Book and how was it compiled?',
        level_4:
          'After King Knut IV of Denmark and Count Robert of Flanders threatened invasion in 1085—forcing William to billet thousands of mercenaries across England—William met his council at Gloucester at Christmas 1085 and sent commissioners across seven circuits using mixed Anglo-French juries.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Survey Pipeline',
          title: 'How Domesday Book Was Compiled in Under Nine Months (Dec 1085–Aug 1086)',
          default_index: 0,
          caption:
            'Trace the four-stage administrative machine that audited 13,418 English settlements between Christmas 1085 and August 1086.',
          items: [
            {
              tab_label: '1. 1085 Trigger',
              title: 'Danish Invasion Scare & Gloucester Council (Xmas 1085)',
              dates: 'Summer–Dec 1085',
              badge: 'Military & Tax Crisis',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Foreign Threat', value: 'King Knut IV of Denmark + Flanders Planned Invasion' },
                { label: 'Mercenary Cost', value: 'William Brought Huge French Mercenary Army to Billet' },
                { label: 'Deep Speech', value: 'Christmas 1085 at Gloucester: Ordered Full Audit' },
              ],
              takeaway:
                'William needed to know exactly who held every hide, how many knights could be quartered, and whether geld tax was underpaid.',
            },
            {
              tab_label: '2. Seven Circuits',
              title: 'Outsider Commissioners & Three-Date Questionnaire',
              dates: 'Jan–Summer 1086',
              badge: 'Zero Local Bias',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: '7 Shires Groups', value: '4 Commissioners Assigned to Shires Where They Owned Zero Land' },
                { label: '3 Time Snapshots', value: '1066 (King Edward), When Granted, & Now in 1086' },
                { label: 'Potential Check', value: 'Asked Could This Manor Be Worth Even More?' },
              ],
              takeaway:
                'Sending outsider bishops and barons stopped local sheriffs or tenants-in-chief hiding wealth.',
            },
            {
              tab_label: '3. Mixed Juries',
              title: 'Public Hundred Inquests & Winchester Scribe',
              dates: 'By 1 August 1086',
              badge: '13,418 Settlements',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Sworn Verification', value: 'Sheriff, Priest, Reeve + 6 Villagers (Half French, Half English)' },
                { label: 'Two Volumes', value: 'Little Domesday (Essex/Norfolk/Suffolk) & Great Domesday' },
                { label: 'Omitted Zones', value: 'London, Winchester & North of Tees (Durham/Northumberland)' },
              ],
              takeaway:
                'One master Anglo-Norman scribe wrote up Great Domesday cleanly in Latin sorted by shire and tenant-in-chief.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
        vss_stat: '13,418 Settlements Surveyed Across 7 Circuits in 8 Months',
        vss_html:
          'Alarmed by Denmark’s 1085 invasion threat, William ordered the Domesday survey at Gloucester, using seven circuits and mixed hundred juries to compile <strong>Domesday Book</strong> by August <strong>1086</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In 1085 King <strong>Knut IV</strong> of Denmark threatened invasion, forcing William to billet thousands of French mercenaries across English estates. Needing an exact wealth audit, William met his council at <strong>Gloucester</strong> at Christmas 1085 and ordered the Domesday survey, completed as <strong>Domesday Book</strong> in <strong>1086</strong>.',
          '<span class="para-ref">[3.2]</span> Commissioners toured <strong>seven circuits</strong> south of the River Tees, omitting only London, Winchester, Durham, and Northumberland. Inside public hundred courts, outsider bishops and barons checked hides, ploughs, villagers, and values across 1066, grant date, and 1086. Sworn juries of priests, reeves, three Frenchmen, and three Englishmen verified every manor before one scribe wrote Great Domesday.',
        ],
      },
      {
        stage: 4,
        date: 'AUG 1086',
        title: 'Financial & Legal Significance',
        tag: '💰 MAXIMISING GELD & SETTLING LAND GRABS',
        actor: 'Royal Exchequer Clerks & Disputing Landholders',
        trigger: 'Final Unappealable Record ("Day of Judgement"), locking tax and legal titles.',
        desc: 'financial, legal and military significance • geld • land disputes',
        connective:
          'Allowed William to raise geld assessments accurately, cancel wrongful tax exemptions, and settle twenty years of chaotic land disputes.',
        question: 'What was the financial and legal significance of Domesday Book?',
        level_4:
          'Financially, Domesday revealed hidden wealth, ended outdated geld exemptions, and fixed fair relief and rent levels; legally, English people nicknamed it ‘Domesday’ (Judgement Day) because its rulings on disputed Norman land grabs could never be appealed.',
        image: '/images/anglo_saxon_norman/l11_b4_domesday_chest_kew.jpg',
        image_alt:
          'Nineteenth-century engraving of the heavy iron-bound medieval wooden treasury chest used to store Domesday Book',
        caption:
          'The iron-strapped triple-locked medieval treasury chest in which Domesday Book was safeguarded at Winchester and Westminster as the Crown’s ultimate legal and tax register (Public Domain).',
        vss_stat: 'Zero Appeal: Nicknamed "Domesday" After Judgement Day',
        vss_html:
          'Domesday’s <strong>financial, legal and military significance</strong> transformed royal <strong>finance</strong> and law: exposing under-taxed estates to boost geld while settling disputed land grabs permanently.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Unpacking the <strong>financial, legal and military significance</strong> of Domesday Book shows how deeply it strengthened royal <strong>finance</strong>. Asking whether each manor could yield more exposed estates whose values had risen since 1066. Royal clerks cancelled wrongful baronial tax exemptions and calculated maximum <strong>geld taxes</strong>, shire farms, and feudal reliefs.',
          '<span class="para-ref">[4.2]</span> Legally, twenty years of forfeitures and sheriff land grabs had left thousands of ownership disputes across shire courts. Giving English villagers an equal half-voice on hundred juries let commissioners settle claims inside special <em>clamores</em> appendices. Because its written Latin verdict allowed zero appeal, English people named it <strong>Domesday</strong> after Judgement Day.',
        ],
      },
      {
        stage: 5,
        date: '1 AUG 1086',
        title: 'Military Significance & Oath of Salisbury',
        tag: '⚔️ 1 AUGUST 1086 • DIRECT FEALTY AT OLD SARUM',
        actor: 'William I, Tenants-in-Chief & All Major Knights',
        trigger: 'Survey Presentation at Old Sarum, binding every knight directly to the King.',
        desc: 'Oath of Salisbury • 1 August 1086 • sub-tenants • military quotas',
        connective:
          'Crowned twenty years of conquest by uniting tax mastery with unbreakable personal loyalty from every landholding warrior in England.',
        question: 'How did the Oath of Salisbury complete Domesday’s military goal?',
        level_4:
          'On 1 August 1086 at Salisbury (Old Sarum), as draft Domesday returns arrived, William summoned not only tenants-in-chief but every significant sub-tenant knight across England to swear direct fealty to him above their immediate lord.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Three-Pillar Synthesis',
          title: 'Financial, Legal & Military Significance of Domesday Book (1086)',
          default_index: 0,
          caption:
            'Review all three exam pillars—Financial, Legal, and Military—alongside the 1 August 1086 Oath of Salisbury.',
          items: [
            {
              tab_label: '1. Financial',
              title: 'Maximising Geld Tax, Demesne Rents & Feudal Incidents',
              dates: '1066 vs 1086 Values',
              badge: 'Revenue Blueprint',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Geld Reassessment', value: 'Ended Secret Baronial Tax Exemptions' },
                { label: 'Feudal Reliefs', value: 'Exact Manor Values Priced Heir Reliefs & Wardships' },
                { label: 'Waste Check', value: 'Distinguished Genuine Northern Waste From Tax Evasion' },
              ],
              takeaway:
                'Allowed William and William Rufus to extract massive cash revenues immediately in 1086–88.',
            },
            {
              tab_label: '2. Legal',
              title: 'Unappealable Title Register & Dispute Arbitration',
              dates: '"Book of Judgement"',
              badge: 'Legal Finality',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Clamores', value: 'Settled Thousands of Sheriff & Baron Land Disputes' },
                { label: 'Mixed Juries', value: 'Incorporated English Local Memory Into Law' },
                { label: 'Conquest Seal', value: 'Legally Erased Pre-1066 Saxon Claims Forever' },
              ],
              takeaway:
                'Turned messy post-Conquest seizures into indisputable written royal law.',
            },
            {
              tab_label: '3. Military',
              title: 'Billeting Capacity & Oath of Salisbury (1 Aug 1086)',
              dates: 'Old Sarum Assembly',
              badge: 'Direct Knight Fealty',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: '1085 Lesson', value: 'Mapped Exact Capacity to Quarter Mercenary Troops' },
                { label: 'Knight Audit', value: 'Showed Every Tenant-in-Chief’s Sub-Tenant Knights' },
                { label: 'Salisbury Oath', value: 'Sub-Tenants Swore Direct Loyalty to King Over Baron' },
              ],
              takeaway:
                'Stopped rebel barons ordering their sub-tenant knights to fight against the Crown.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/atlas/asn_atlas_era_3_castles_cathedrals_domesday_1066_88.svg',
        vss_stat: '1 August 1086: Direct Oath of Fealty Sworn at Salisbury',
        vss_html:
          'Completing its military purpose on <strong>1 August 1086</strong> at <strong>Salisbury</strong>, William made every tenant-in-chief AND sub-tenant knight swear direct fealty to him before sailing to Normandy.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Finally, Domesday carried vital military weight after the 1085 invasion scare, even once mutineers killed Knut IV in July 1086. Royal clerks now held a complete map of who controlled every manor across England. That record showed how many mercenaries estates could feed and whether barons maintained full knight quotas.',
          '<span class="para-ref">[5.2]</span> On <strong>1 August 1086</strong>, as circuit drafts arrived, William summoned all major landholders to Old Sarum for the <strong>Oath of Salisbury</strong>. Crucially, thousands of sub-tenant knights swore direct loyalty to William above their own feudal baron. Having bound every warrior in England personally to the Crown, William sailed to France.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Anglo-Saxon Chronicle Poem on William’s Forest Laws (1087)',
        type: 'text',
        quote:
          'He set up great deer-reserves and laid down laws for them, that whosoever slew hart or hind should be blinded. He forbade killing the harts, and likewise the boars; so much did he love the tall deer as if he were their father! And he also ordained concerning the hares that they should go free. Rich men bemoaned it, and poor men shuddered at it.',
        provenance:
          'Translated from the Peterborough Anglo-Saxon Chronicle (rhyme inside the 1087 obituary of King William).',
        question_badge: 'Perspective & Impact',
        question:
          'Why did the chronicler in Source A note that BOTH "rich men bemoaned it" AND "poor men shuddered at it"?',
        model_answer:
          'Source A captures how uniquely broad resentment of the Forest laws was: wealthy Norman barons resented losing hunting rights on their own estates, while poor English peasants feared starvation or blinding if caught taking game or firewood.',
        context:
          '"As if he were their father" bitterly contrasted William’s tenderness toward wild stags with his harshness toward human subjects.',
        discussion_prompt:
          'Why was blinding a poacher shocking even by eleventh-century Anglo-Saxon legal standards?',
      },
      {
        letter: 'B',
        title: 'Source B: Anglo-Saxon Chronicle on the Gloucester Survey (Christmas 1085)',
        type: 'text',
        quote:
          'Then at midwinter the King was at Gloucester with his council... After this the King had great thought and very deep speech with his council about this land, how it was settled and with what sort of men. Then he sent his men over all England into every shire... So very narrowly did he have it investigated that there was not one single hide nor a yard of land—shameful though it is to tell, though he thought it no shame to do—not even one ox, nor one cow, nor one pig was left out that was not set down in his writing.',
        provenance:
          'Translated from the Peterborough Anglo-Saxon Chronicle (contemporary entry for 1085–86).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source B about both the thoroughness of the Domesday inquest and how English witnesses felt about it?',
        model_answer:
          'Source B proves the survey’s astonishing detail down to individual livestock ("not one ox, nor one cow, nor one pig"), while the monk’s remark—"shameful though it is to tell"—reflects English resentment at intrusive royal tax scrutiny.',
        context:
          'Local circuit drafts (like Little Domesday for East Anglia) recorded exact counts of cows, sheep, pigs, and even beehives!',
        discussion_prompt:
          'Why were livestock counts kept in Little Domesday yet trimmed out when the master scribe compressed Great Domesday?',
      },
      {
        letter: 'C',
        title: 'Source C: Bound Parchment Volumes of Great and Little Domesday Book',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l11_src_c_domesday_volumes_binding.jpg',
        image_alt:
          'Historical line illustration showing the large bound volume of Great Domesday Book alongside the smaller thicker volume of Little Domesday Book',
        caption:
          'Historical illustration of Great Domesday Book and Little Domesday Book (Essex, Norfolk, and Suffolk), compiled across 1086 (Public Domain).',
        provenance:
          'William Andrews, Historic Byways and Highways of Old England (1900, Public Domain).',
        question_badge: 'Administrative Process',
        question:
          'What does the existence of two different-sized volumes in Source C suggest about how Domesday Book was written up in 1086–87?',
        model_answer:
          'Little Domesday preserves the unabridged Eastern Circuit return (Essex, Norfolk, Suffolk) complete with livestock counts, showing the master scribe summarised six circuits into Great Domesday before William’s death in September 1087 halted final compression of the seventh.',
        context:
          'Written on roughly 900 sheepskins in abbreviated Latin with red ink headings, both volumes survive in The National Archives at Kew.',
        discussion_prompt:
          'Why were London and Winchester left out of Domesday Book alongside Durham and Northumberland?',
      },
      {
        letter: 'D',
        title: 'Source D: Ely Inquest Questionnaire Preserving the Commissioners’ Exact Questions (1086)',
        type: 'text',
        quote:
          'Here is subscribed the inquisition of lands as the King’s barons inquire into them—namely by the oath of the sheriff of the shire, and of all the barons and their Frenchmen, and of the whole hundred, the priest, the reeve, and six villeins of each village: what the manor is called; who held it in the time of King Edward; who holds it now; how many hides; how many ploughs... how much it was worth altogether, and how much now; and if more can be had than is now had!',
        provenance:
          'Translated from the Inquisitio Eliensis (Cambridge/Ely copy of the official 1086 Domesday circuit instructions).',
        question_badge: 'Historical Utility',
        question:
          'How useful is Source D for understanding how royal commissioners prevented fraud during the 1086 survey?',
        model_answer:
          'Source D preserves the exact official terms of reference, showing commissioners cross-checked barons’ claims under public oath before the sheriff, parish priest, reeve, Frenchmen, and six English villagers while probing potential extra revenue ("if more can be had").',
        context:
          'Confronting Norman landlords and English villagers together inside the hundred court made hiding hides or ploughs nearly impossible.',
        discussion_prompt:
          'Notice the final question—"if more can be had than is now had": how does that prove Domesday’s financial motive?',
      },
      {
        letter: 'E',
        title: 'Source E: Reference Map — Castles, Reformed Cathedrals, Forest & Domesday (1066–88)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/atlas/asn_atlas_era_3_castles_cathedrals_domesday_1066_88.svg',
        image_alt:
          'Natural Earth GIS historical map of Norman England showing major royal castles, Lanfranc’s reformed cathedrals, the New Forest hunting reserve, un-surveyed lands north of the Tees, Gloucester, Salisbury, Rochester, and Caen',
        caption:
          'Reference Map: White Tower, Lanfranc’s Cathedrals, New Forest (1079), Domesday Survey (1085–86) & Odo’s 1088 Defeat.',
        provenance:
          'The History Revision Hub Cartographic Studio (Natural Earth 1:10m GIS vectors).',
        question_badge: 'Geographical Synthesis',
        question:
          'Using Reference Map Source E, explain why lands north of the River Tees were omitted from Domesday Book in 1086.',
        model_answer:
          'Reference Map Source E highlights Durham and Northumberland north of the Tees: Durham stood under the Prince-Bishop’s autonomous tax liberty, while remote Northumberland remained sparsely controlled frontier territory not yet divided into normal geld-paying shires.',
        context:
          'Gloucester (Dec 1085), Salisbury (Aug 1086), and Winchester (Treasury) formed the southern administrative triangle of Domesday.',
        discussion_prompt:
          'Looking at Reference Map Source E, how close together lay Winchester’s royal treasury, Salisbury, and William’s New Forest?',
      },
    ],
    vocab: [
      {
        term: 'Royal Forest',
        definition:
          'Special legal hunting zones—including woods, heaths, and farms—placed outside common law to protect deer and boar for the King.',
      },
      {
        term: 'Venison and vert',
        definition:
          'The two targets protected by Forest law: hunted quarry (‘venison’: deer and wild boar) and woodland trees/undergrowth (‘vert’) feeding them.',
      },
      {
        term: 'New Forest',
        definition:
          'Vast royal hunting reserve created in Hampshire around 1079 by clearing villages and placing parishes under strict Forest law.',
      },
      {
        term: 'Domesday Book',
        definition:
          'Comprehensive 1086 royal survey of landholders, ploughs, tenants, and values across 13,418 settlements south of the River Tees.',
      },
      {
        term: 'Seven circuits',
        definition:
          'Seven regional groups of shires visited in 1086 by teams of four outsider royal commissioners who owned no local land there.',
      },
      {
        term: 'Clamores',
        definition:
          'Special legal appendices in Domesday Book recording and resolving disputed land grabs and boundary claims between lords.',
      },
      {
        term: 'Little Domesday',
        definition:
          'Detailed, unabridged second Domesday volume covering Essex, Norfolk, and Suffolk that still retains full livestock counts.',
      },
      {
        term: 'Oath of Salisbury',
        definition:
          'Mass assembly at Old Sarum on 1 August 1086 where both tenants-in-chief and sub-tenant knights swore direct fealty to King William.',
      },
    ],
    vocab_cloze_text:
      'Around 1079, William created Hampshire’s [New Forest] as part of his expanding [Royal Forest], where harsh laws protected [Venison and vert] with blinding penalties. Following a Danish invasion scare at Christmas 1085, commissioners toured [Seven circuits] to compile [Domesday Book] alongside East Anglia’s [Little Domesday], settling legal [Clamores] before knights swore direct loyalty at the [Oath of Salisbury] on 1 August 1086.',
    do_now: [
      {
        stage: 1,
        question: 'In what year did Archbishop Lanfranc replace deposed pluralist Stigand at Canterbury?',
        answer: '1070',
        explanation: 'From KT 3.2: Stigand was deposed in Easter 1070 and Lanfranc consecrated in August 1070.',
      },
      {
        stage: 2,
        question: 'What was the name of the monumental round-arched continental stone building style brought by the Normans?',
        answer: 'Romanesque architecture',
        explanation: 'From KT 3.2: Seen at Durham, Winchester, Ely, Canterbury, and the White Tower.',
      },
      {
        stage: 3,
        question: 'Which Pope’s 1080 demand for fealty did King William politely yet firmly refuse?',
        answer: 'Pope Gregory VII',
        explanation: 'From KT 3.2: William paid Peter’s Pence yet refused to swear fealty.',
      },
      {
        stage: 4,
        question: 'On what clever legal distinction did William personally arrest his half-brother Odo in 1082?',
        answer: 'He arrested him as secular ‘Earl of Kent’, not as Bishop of Bayeux',
        explanation: 'From KT 3.2: Suggested by Lanfranc to avoid violating clerical immunity.',
      },
      {
        stage: 5,
        question: 'Which two languages dominated Norman elite castles and written law above spoken Old English?',
        answer: 'Anglo-Norman French and Latin',
        explanation: 'From KT 3.2: French at court and Latin in writs, charters, and church courts.',
      },
    ],
    quiz: [
      { stage: 1, q: 'What did the legal word ‘Forest’ mean in Norman England?', options: ['Only thick pine woods with zero farms', 'Any area of woods, heath, or farmland placed under special royal hunting law outside ordinary common law', 'Land owned by monasteries', 'Unconquered Welsh hills'], a: 'Any area of woods, heath, or farmland placed under special royal hunting law outside ordinary common law', explanation: '‘Forest’ was a legal jurisdiction protecting royal hunting rather than purely dense woodland.' },
      { stage: 1, q: 'Where and roughly when did William create his most famous new royal hunting reserve in southern England?', options: ['Sherwood in 1066', 'The New Forest in Hampshire around 1079', 'Epping in 1087', 'Arden in 1071'], a: 'The New Forest in Hampshire around 1079', explanation: 'Conveniently close to William’s royal capital and treasury at Winchester, Hampshire’s New Forest was designated c1079.' },
      { stage: 1, q: 'Which four animals were protected as ‘beasts of the Forest’ (venison) under William’s Forest laws?', options: ['Foxes, badgers, otters, and wolves', 'Red deer, fallow deer, roe deer, and wild boar', 'Sheep, cattle, goats, and horses', 'Swans, pheasants, hawks, and eagles'], a: 'Red deer, fallow deer, roe deer, and wild boar', explanation: 'Deer (red, fallow, roe) and wild boar were reserved for royal hunting, while ‘vert’ protected their woodland cover.' },
      { stage: 1, q: 'What had to be done to villagers’ dogs living inside a royal Forest so they could not chase deer?', options: ['Painted red', 'Claws clipped (‘lawed’) or kept strictly tied', 'Sent to castles', 'Taxed at forty shillings'], a: 'Claws clipped (‘lawed’) or kept strictly tied', explanation: 'Foresters fined villagers heavily if large dogs inside Forest bounds had unclipped claws capable of bringing down deer.' },
      { stage: 2, q: 'What harsh physical punishment did William’s Forest laws prescribe for anyone caught killing a royal stag?', options: ['Two days in the stocks', 'Blinding (putting out the eyes)', 'Banishment to Scotland', 'Twenty-shilling wergild'], a: 'Blinding (putting out the eyes)', explanation: 'The Anglo-Saxon Chronicle lamented that whoever slew hart or hind was to be blinded.' },
      { stage: 2, q: 'Why did wealthy Norman barons—not just poor English peasants—resent the Forest laws?', options: ['Barons were banned from riding horses anywhere in England', 'Barons whose own estates lay inside Forest bounds could not hunt, fell trees, or clear land without paying the King for a licence', 'Barons had to work as unpaid foresters', 'Forest laws abolished knight service'], a: 'Barons whose own estates lay inside Forest bounds could not hunt, fell trees, or clear land without paying the King for a licence', explanation: 'Forest law overrode feudal baronial rights on private estates inside Forest boundaries.' },
      { stage: 2, q: 'How did the royal Forest benefit King William financially?', options: ['Selling deer meat to France', 'Collecting heavy Forest court fines plus cash fees for hunting, timber, and grazing licences', 'Mining silver in the New Forest', 'Replacing the geld tax'], a: 'Collecting heavy Forest court fines plus cash fees for hunting, timber, and grazing licences', explanation: 'Forest offences and paid royal permits generated substantial extra non-tax Crown revenue.' },
      { stage: 2, q: 'How did English chroniclers later interpret the strange deaths of two of William’s sons (Richard and William Rufus) in the New Forest?', options: ['As Danish assassinations', 'As God’s divine judgement punishing William for clearing churches and starving poor villagers to make a deer park', 'As proof deer were magical', 'As Bishop Odo’s revenge'], a: 'As God’s divine judgement punishing William for clearing churches and starving poor villagers to make a deer park', explanation: 'Monastic writers saw hunting deaths in the New Forest as divine retribution for Forest cruelty.' },
      { stage: 3, q: 'What external military crisis in 1085 directly prompted William to order the Domesday survey at Gloucester at Christmas 1085?', options: ['A Scottish siege of York', 'A threatened invasion by King Knut IV of Denmark allied with Count Robert of Flanders', 'Pope Gregory VII’s crusade', 'A Welsh capture of Shrewsbury'], a: 'A threatened invasion by King Knut IV of Denmark allied with Count Robert of Flanders', explanation: 'Billeting thousands of paid mercenaries across England in 1085 exposed the Crown’s need for exact land and tax records.' },
      { stage: 3, q: 'Into how many regional circuits was England divided so outsider commissioners could audit every shire?', options: ['Three circuits', 'Seven circuits', 'Twelve circuits', 'Forty circuits'], a: 'Seven circuits', explanation: 'Teams of four commissioners toured seven regional circuits where they owned no personal estates.' },
      { stage: 3, q: 'Across which three historical dates did Domesday commissioners record the holder and value of every manor?', options: ['1042, 1053, and 1066', 'In King Edward’s time (1066), when William granted it, and now in 1086', '1066, 1070, and 1075', 'Christmas, Easter, and Whitsun'], a: 'In King Edward’s time (1066), when William granted it, and now in 1086', explanation: 'Comparing 1066 (T.R.E.), grant date, and 1086 revealed war damage, recovery, and hidden tax capacity.' },
      { stage: 3, q: 'Why did Domesday hundred juries include BOTH three Frenchmen AND three Anglo-Saxon villagers alongside the priest and reeve?', options: ['To translate Welsh place-names', 'So local English pre-1066 memory cross-checked Norman landlords’ claims openly on oath, preventing tax fraud', 'Because Normans could not count hides', 'To elect a new shire reeve'], a: 'So local English pre-1066 memory cross-checked Norman landlords’ claims openly on oath, preventing tax fraud', explanation: 'Balancing English villagers and Frenchmen under public oath stopped landlords concealing ploughs or stolen plots.' },
      { stage: 4, q: 'Roughly how many individual settlements across England were recorded in Domesday Book?', options: ['Around 1,200', '13,418 settlements', 'Around 50,000', 'Around 400'], a: '13,418 settlements', explanation: 'Domesday audited 13,418 named settlements south of the River Tees in just eight months.' },
      { stage: 4, q: 'Which major cities and northern regions were omitted from the 1086 Domesday Book?', options: ['Exeter, Norwich, and Kent', 'London, Winchester, and lands north of the River Tees (Durham and Northumberland)', 'Yorkshire and Cheshire', 'Mercia and East Anglia'], a: 'London, Winchester, and lands north of the River Tees (Durham and Northumberland)', explanation: 'Complex royal cities London and Winchester were omitted (or surveyed separately), while Durham/Northumberland were un-shired.' },
      { stage: 4, q: 'Why did Anglo-Saxon people nickname the royal survey ‘Domesday Book’ by the twelfth century?', options: ['It was stored inside a domed tower', 'Like God’s Last Day of Judgement (Doomsday), its written legal rulings were final and could never be appealed', 'It predicted the end of the world in 1100', 'Commissioners wore black robes'], a: 'Like God’s Last Day of Judgement (Doomsday), its written legal rulings were final and could never be appealed', explanation: 'Richard FitzNigel explained its decisions were unalterable, like the Last Judgement.' },
      { stage: 4, q: 'How did Domesday Book strengthen royal finances immediately?', options: ['By abolishing knight service', 'By exposing under-assessed estates to raise geld taxes, cancelling unauthorised exemptions, and pricing feudal reliefs accurately', 'By selling copies to merchants', 'By taxing parish baptisms'], a: 'By exposing under-assessed estates to raise geld taxes, cancelling unauthorised exemptions, and pricing feudal reliefs accurately', explanation: 'Knowing exact manor values let the Crown maximise geld, shire farms, reliefs, and royal wardships.' },
      { stage: 5, q: 'Where and on what exact date did William summon England’s landholders to swear direct loyalty as Domesday neared completion?', options: ['Gloucester on 25 December 1085', 'Salisbury (Old Sarum) on 1 August 1086', 'Westminster on 14 October 1086', 'Winchester on 31 May 1086'], a: 'Salisbury (Old Sarum) on 1 August 1086', explanation: 'The Oath of Salisbury took place at Old Sarum on 1 August 1086.' },
      { stage: 5, q: 'What made the 1 August 1086 Oath of Salisbury constitutionally significant for Norman feudalism?', options: ['Only bishops had to swear it', 'Not just tenants-in-chief, but all significant sub-tenant knights swore direct overriding fealty to King William above their own baron', 'William promised to abolish the Forest laws', 'Robert Curthose was crowned joint king'], a: 'Not just tenants-in-chief, but all significant sub-tenant knights swore direct overriding fealty to King William above their own baron', explanation: 'Sub-tenants could no longer claim duty to a rebel baron excused fighting against the King.' },
      { stage: 5, q: 'How had the 1085 mercenary billeting crisis demonstrated Domesday’s military value?', options: ['Mercenaries wrote the book', 'Knowing every tenant’s exact ploughs and resources let the King billet troops proportionally and verify knight quotas', 'Domesday listed ship designs', 'Castles were demolished afterward'], a: 'Knowing every tenant’s exact ploughs and resources let the King billet troops proportionally and verify knight quotas', explanation: 'Domesday mapped England’s exact logistical capacity to quarter troops and supply feudal knights.' },
      { stage: 5, q: 'Why had King Knut IV’s feared 1085–86 Danish invasion fleet never actually set sail for England?', options: ['A storm sank it in the North Sea', 'Mutinous Danes murdered Knut IV inside Odense church in July 1086', 'William paid Knut £50,000', 'Hardrada’s son attacked Denmark'], a: 'Mutinous Danes murdered Knut IV inside Odense church in July 1086', explanation: 'Internal rebellion and Knut IV’s assassination in July 1086 ended the invasion—though William still reaped Domesday’s benefits!' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of the Forest laws under William I. [4 marks]',
        feature1_model:
          'One feature of the Forest laws was strict legal protection of both ‘venison’ and ‘vert’ across vast designated zones like Hampshire’s New Forest (c1079). Villagers and barons alike were forbidden to hunt red, fallow, or roe deer and wild boar, carry hunting weapons, keep unclipped dogs, or fell trees without a paid royal licence.',
        feature2_model:
          'A second feature was harsh physical mutilation and lucrative royal fines. Enforced by special royal foresters outside ordinary hundred courts, killing a royal stag carried the penalty of blinding, while fines and sold permits enriched the royal treasury.',
      },
      q4b: {
        question: 'Explain why Domesday Book (1086) was significant for Norman rule in England. [12 marks]',
        stimulus: ['Taxation and royal revenue', 'Legal disputes over land'],
        tier_l1:
          'Domesday Book mattered a lot because it listed every manor, plough, and animal across England so William could collect more geld tax without rich barons cheating him. Also, it settled arguments over stolen land for good and helped William check his knights.',
        tier_l2:
          'First, Domesday Book had major financial significance for royal taxation and feudal income. By recording each manor’s value in 1066 and 1086 and asking whether more could be obtained, William exposed hidden wealth, ended unauthorised baronial geld exemptions, and knew exactly how much to charge heirs for feudal reliefs. Second, Domesday carried permanent legal significance because mixed half-English, half-French hundred juries arbitrated thousands of post-Conquest land disputes (clamores), locking Norman ownership into unappealable law.',
        tier_l4:
          '<p>First, Domesday Book revolutionised royal finances by giving the Crown an exact audit of 13,418 settlements to maximise geld taxation and feudal revenues. Asking commissioners not only what each estate paid in 1066 and 1086 but whether "more can be had" uncovered recovered manors, cancelled unauthorised tax exemptions claimed by powerful barons, and distinguished genuine northern waste from tax evasion. Equally, accurate estate valuations let the King price feudal inheritance reliefs, royal wardships, and shire farms at maximum value.</p><p>Second, Domesday possessed decisive legal significance by drawing a permanent, unappealable line under twenty years of chaotic post-Conquest land transfers. Through public hundred inquests swearing six local English villagers alongside Frenchmen, commissioners adjudicated thousands of bitter boundary and sheriff ‘land-grab’ disputes in clamores sections. Recording fewer than 200 tenants-in-chief in authoritative Latin erased pre-1066 Anglo-Saxon claims forever, earning the survey its English nickname ‘Domesday’ after God’s final Judgement.</p><p>Finally, Domesday delivered vital military security in the wake of Knut IV’s 1085 Danish invasion threat. Mapping every lord’s sub-tenants and agricultural resources enabled proportional billeting of troops, audited knight quotas, and culminated on 1 August 1086 in the Oath of Salisbury, where every significant sub-tenant knight swore direct overriding fealty to William personally.</p>',
      },
    },
    four_corners: {
      prompt: 'What was King William’s single most important motive in ordering the Domesday survey at Christmas 1085?',
      corners: [
        { label: 'Maximising Geld & Cash', summary: 'Uncovering hidden wealth, ending exemptions, and pricing reliefs.' },
        { label: '1085 Invasion Defence', summary: 'Billeting mercenaries fairly and auditing every baron’s sub-tenant knights.' },
        { label: 'Legal Title Finality', summary: 'Settling twenty years of chaotic sheriff and baronial land disputes.' },
        { label: 'Supreme Royal Control', summary: 'Culminating in the 1 August 1086 Oath of Salisbury over every knight.' },
      ],
    },
    standoff: {
      prompt: 'Was Domesday Book (1086) primarily an instrument of ruthless financial extraction or an impartial triumph of lawful governance?',
      leftSide: {
        title: 'Ruthless Financial & Feudal Extraction',
        points: [
          'Explicitly asked commissioners whether "more can be had" from every manor across England.',
          'English chroniclers felt shamed that not even one ox, cow, or pig escaped royal tax scrutiny.',
          'Legally cemented the dispossession of over 4,000 Anglo-Saxon thegns without appeal.',
        ],
      },
      rightSide: {
        title: 'Impartial Triumph of Lawful Administration',
        points: [
          'Used outsider commissioners owning zero land in their assigned circuits to prevent corruption.',
          'Gave six English villagers an equal sworn voice beside Frenchmen inside every hundred inquest.',
          'Protected church and lesser tenants against illegal sheriff land grabs in documented clamores rulings.',
        ],
      },
    },
  },
  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'Dynastic Rift & the 1087–88 Succession',
    title: 'KT 3.4: William I’s Personality, Robert Curthose & the 1087–88 Succession',
    enquiry: 'Why did William I quarrel with Robert Curthose, and how did William Rufus defeat Odo’s 1088 rebellion?',
    datesBadge: '1077–Summer 1088',
    topicLabel: 'Key Topic 3: Norman England, 1066–88',
    specification_anchor:
      '3.4 William I and his sons: William I’s character and personality; relationship with his son Robert and revolt in Normandy, 1077–80; William’s death, September 1087, and disputed succession; William Rufus and defeat of Robert and Odo, 1088.',
    learning_objective:
      'Evaluate William I’s character and personality, explain his 1077–80 conflict with eldest son Robert Curthose in Normandy, and analyse William’s death (September 1087), the disputed succession, and how William Rufus defeated Robert and Odo in 1088.',
    banner_image: '/images/anglo_saxon_norman/l12_banner_abbaye_aux_hommes_caen.jpg',
    banner_caption:
      'Wyke Bayliss, Interior of the Abbaye-aux-Hommes (Saint-Étienne) at Caen (1866), founded by William the Conqueror in penance and chosen as his burial church in September 1087 (Public Domain).',
    bridges: ['Stern Peace', 'Gerberoy Wound', 'Rouen Deathbed', 'Split Empire', 'Rochester Won'],
    stages: [
      {
        stage: 1,
        date: '1028–1087',
        title: 'William I’s Character & Personality',
        tag: '👑 STERN PEACEKEEPER, DEVOUT HUSBAND & AVARICE',
        actor: 'King William I & Queen Matilda of Flanders',
        trigger: 'Violent Boyhood Minority in Normandy, forging an iron-willed yet pious ruler.',
        desc: 'character and personality • Matilda • piety • sternness',
        connective:
          'Inspired firm peace and Church reform across England, yet bred dread through stark harshness and greed for gold.',
        question: 'How did chroniclers judge William I’s character and personality?',
        level_4:
          'Hardened by surviving childhood assassinations as illegitimate Duke of Normandy, William’s character and personality combined iron willpower, faithful devotion to Queen Matilda, and genuine Church piety with terrifying sternness, Forest cruelty, and love of gold.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Contemporary Obituary',
          title: 'Judging William I’s Character & Personality (The 1087 Chronicle Verdict)',
          default_index: 0,
          caption: 'Weigh the strengths admired and flaws condemned in the eyewitness 1087 Peterborough obituary.',
          stops: [
            {
              short_label: '1. Strengths Admired',
              label: 'Wise, Dignified, Faithful to Matilda & Law-Enforcing',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              summary:
                'Even the conquered Peterborough chronicler praised William’s wisdom, religious devotion, faithful marriage to Matilda of Flanders, and the ‘good peace’ that let travellers carry gold unmolested.',
              traits: [
                { category: 'Personal Grit', glyph: 'leader', value: 'Survived Illegitimate Boyhood & 1047 Val-ès-Dunes' },
                { category: 'Sincere Piety', glyph: 'church', value: 'Heard Mass Daily; Built Caen & Battle Abbeys' },
                { category: 'Public Order', glyph: 'law', value: 'Crushed Banditry & Abolished Death Penalty (Save Treason)' },
              ],
            },
            {
              short_label: '2. Flaws Condemned',
              label: 'Harsh, Unforgiving, Obsessed With Deer & Greedy for Gold',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'The same eyewitness monk warned that William was "very stark and fierce" beyond measure to anyone resisting his will, avaricious in squeezing rents to the highest bidder, and cruel over Yorkshire and the Forest.',
              traits: [
                { category: 'Avarice', glyph: 'law', value: 'Let Estates to Highest Bidder Regardless of Hardship' },
                { category: 'Wrath', glyph: 'people', value: '1069–70 Harrying Starved Innocents With Guilty' },
                { category: 'Control Freak', glyph: 'leader', value: 'Refused to Share Real Power With Eldest Son Robert' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l12_banner_abbaye_aux_hommes_caen.jpg',
        vss_stat: '1083 Death of Queen Matilda Removed Family Peacemaker',
        vss_html:
          'Shaped by a perilous childhood, William’s <strong>character and personality</strong> blended stern law-keeping, daily piety, and devotion to Queen Matilda with relentless greed for gold and refusal to share power.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Understanding the final crises of the reign begins with William I’s complex <strong>character and personality</strong>. Born illegitimate around 1028, he survived murdered childhood guardians before securing Normandy at Val-ès-Dunes in 1047. Those perils forged iron self-control, military grit, and faithful devotion to <strong>Queen Matilda</strong> until her death in 1083.',
          '<span class="para-ref">[1.2]</span> His 1087 English obituary praised how William heard Mass daily, backed Church reform, and kept firm peace across England. Travellers could walk safely carrying a chest of gold. Yet chroniclers condemned his stark harshness, Forest cruelty, greed for gold, and refusal to share power.',
        ],
      },
      {
        stage: 2,
        date: '1077–1080',
        title: 'Robert Curthose & Revolt in Normandy',
        tag: '⚔️ L’AIGLE PRANK & GERBEROY HUMILIATION',
        actor: 'Robert Curthose, William Rufus, Henry & Queen Matilda',
        trigger: 'Denied Real Power & Brothers’ Water Prank (1077), driving Robert into armed revolt.',
        desc: 'relationship with his son Robert • revolt in Normandy • 1077–80 • Gerberoy',
        connective:
          'Wounded William’s pride publicly at Gerberoy in 1079 and poisoned father-son trust right down to 1087.',
        question: 'Why did Robert Curthose launch his revolt in Normandy in 1077–80?',
        level_4:
          'Mocked by his father as ‘Curthose’ (Short-Boots) and denied real land or money despite being named heir to Normandy, Robert erupted after brothers William Rufus and Henry dumped foul water on him at L’Aigle in 1077, unhorsing his own father at Gerberoy (1079) before Matilda mediated peace in 1080.',
        image: '/images/anglo_saxon_norman/ki_robert_curthose_effigy.jpg',
        image_alt:
          'Painted medieval bog-oak tomb effigy of Robert Curthose in chainmail and surcoat with crossed legs inside Gloucester Cathedral',
        caption:
          'Thirteenth-century painted bog-oak effigy of William’s eldest son Robert Curthose in Gloucester Cathedral, depicting him as an armed crusader duke (CC BY-SA 3.0).',
        vss_stat: 'Jan 1079 at Gerberoy: Robert Unhorses His Own Father!',
        vss_html:
          'A bitter <strong>relationship with his son Robert</strong> (‘Curthose’) exploded into <strong>revolt in Normandy</strong> across <strong>1077–80</strong>, peaking when Robert unhorsed William at Gerberoy before Queen Matilda reconciled them.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> William’s refusal to share authority poisoned his <strong>relationship with his son Robert</strong>. Although barons had sworn oaths naming eldest son <strong>Robert Curthose</strong> (‘Short-Boots’) heir to Normandy, William gave him zero castles or income. Snapping that he would not undress before bedtime, William left generous yet erratic Robert resentful.',
          '<span class="para-ref">[2.2]</span> In 1077 at L’Aigle, younger brothers <strong>William Rufus</strong> and Henry dumped foul water onto Robert, sparking open <strong>revolt in Normandy</strong> across <strong>1077–80</strong>. Sheltered at <strong>Gerberoy</strong> by King Philip I of France and secretly funded by Matilda, Robert fought his father in January 1079. Unrecognised beneath his helm, William was wounded and unhorsed by Robert until Matilda brokered peace in 1080.',
        ],
      },
      {
        stage: 3,
        date: 'SEPT 1087',
        title: 'William’s Death & Disputed Succession',
        tag: '⚰️ MANTES INJURY, ROUEN BEQUEST & CAEN CHAOS',
        actor: 'Dying William I, Robert Curthose, William Rufus & Henry',
        trigger: 'Saddle-Pommel Injury at Mantes & Split Inheritance, dividing Normandy from England.',
        desc: 'William’s death • September 1087 • disputed succession • Caen',
        connective:
          'Split the cross-Channel empire in two—forcing barons who owned lands on both sides of the sea to serve rival brothers.',
        question: 'Why did William’s death in September 1087 divide his barons?',
        level_4:
          'Fatally injured on his saddle pommel burning Mantes, William died at Rouen on 9 September 1087 leaving ancestral Normandy to estranged eldest son Robert Curthose, conquered England (via letter to Lanfranc) to loyal second son William Rufus, and £5,000 silver to Henry—creating an instant disputed succession.',
        image: '/images/anglo_saxon_norman/l12_b3_william_tomb_slab_caen.jpg',
        image_alt:
          'Ledger tomb slab of William the Conqueror inlaid in the black-and-white marble choir floor of the church of Saint-Étienne at Caen',
        caption:
          'Tomb slab of William the Conqueror inside the choir of Saint-Étienne (Abbaye-aux-Hommes) in Caen, where fire, a disputed grave plot, and a burst corpse marred his September 1087 funeral (CC BY-SA 4.0).',
        vss_stat: '9 Sept 1087: Normandy to Robert, England to Rufus, £5,000 to Henry',
        vss_html:
          'Before <strong>William’s death</strong> on 9 <strong>September 1087</strong>, he left Normandy to Robert and sent <strong>William Rufus</strong> to Lanfranc for England—creating a <strong>disputed succession</strong> among cross-Channel barons.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In July 1087, while burning Mantes against Philip I, sixty-year-old William suffered fatal internal injuries against his iron saddle pommel. Carried to Rouen before <strong>William’s death</strong> on 9 <strong>September 1087</strong>, the dying King confessed Yorkshire cruelties and reluctantly freed <strong>Bishop Odo</strong>. His final bequest triggered an immediate <strong>disputed succession</strong>.',
          '<span class="para-ref">[3.2]</span> Custom bound ancestral <strong>Normandy</strong> to eldest son Robert Curthose, even though Robert was again in rebellion. William therefore sent favourite second son <strong>William Rufus</strong> with a letter to Lanfranc to claim conquered England, leaving Henry £5,000 silver. Chaos marred his funeral at <strong>Caen</strong> as servants looted his room, town fires flared, and his swollen body burst in the tomb.',
        ],
      },
      {
        stage: 4,
        date: 'SPRING–SUMMER 1088',
        title: 'Bishop Odo’s 1088 Rebellion',
        tag: '🏰 BARONIAL DILEMMA, PEVENSEY & ROCHESTER',
        actor: 'Bishop Odo of Bayeux, Robert of Mortain & Cross-Channel Barons',
        trigger: 'Divided Feudal Loyalty Across the Channel, uniting Odo and great barons behind easy-going Robert.',
        desc: '1088 • Bishop Odo • Pevensey • Rochester Castle',
        connective:
          'Pitted England’s richest Norman magnates against newly crowned William Rufus inside six months of the Conqueror’s funeral.',
        question: 'Why did Bishop Odo and leading barons rebel against Rufus in 1088?',
        level_4:
          'Restored to Kent on his release, Bishop Odo rallied six of England’s ten biggest barons—including Robert of Mortain, Roger de Montgomery, and Geoffrey of Coutances—in Easter 1088 because cross-Channel lords feared serving two warring brothers and preferred pliable Robert Curthose.',
        image: '/images/anglo_saxon_norman/l12_b4_rochester_castle_siege_site.jpg',
        image_alt:
          'Towering stone ruins of Rochester Castle overlooking the River Medway crossing in Kent',
        caption:
          'Strategic fortress site of Rochester Castle guarding the River Medway between London and Dover, where Bishop Odo made his final stand before surrendering to William Rufus in summer 1088 (CC BY-SA 3.0).',
        vss_stat: 'Easter 1088: Odo + 6 of Top 10 Barons Rebel for Robert',
        vss_html:
          'Restored to Kent yet resenting Lanfranc’s influence, <strong>Bishop Odo</strong> led a major <strong>1088</strong> baronial rebellion at Pevensey and Rochester to reunite England and Normandy under pliable Robert Curthose.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Riding straight to England, energetic <strong>William Rufus</strong> secured Winchester’s treasury and was crowned by Lanfranc at Westminster on 26 September 1087. Splitting England from Normandy, however, created an acute feudal dilemma for barons holding estates on both sides of the Channel. Great magnates feared losing half their lands if forced to serve two rival brothers.',
          '<span class="para-ref">[4.2]</span> Preferring pliable Duke Robert, newly released <strong>Bishop Odo</strong> rallied six of England’s ten richest barons into open rebellion at Easter <strong>1088</strong>. Conspirators included Robert of Mortain, Roger de Montgomery, and Geoffrey of Coutances, raiding from Bristol to Norwich. Meanwhile, Odo and Mortain fortified coastal <strong>Pevensey</strong> and <strong>Rochester Castle</strong> in Kent to welcome Robert’s fleet.',
        ],
      },
      {
        stage: 5,
        date: 'SUMMER 1088',
        title: 'William Rufus & Defeat of Robert and Odo',
        tag: '🛡️ ENGLISH FYRD ALLIANCE & ODO EXILED FOREVER',
        actor: 'King William II Rufus, Lanfranc & the English Fyrd',
        trigger: 'Rufus’s Appeal to the English Nation & Robert’s Failure to Sail, isolating Odo.',
        desc: 'William Rufus • defeat of Robert and Odo • English fyrd • exile',
        connective:
          'Sealed the permanent partnership of Crown, Church, and English people against rebel barons—securing Anglo-Norman kingship.',
        question: 'How did William Rufus secure the defeat of Robert and Odo in 1088?',
        level_4:
          'Backed by Lanfranc and nearly all English bishops, William Rufus won over Roger de Montgomery through diplomacy, rallied the English fyrd by promising lower taxes, fair laws, and milder Forest rules, starved Pevensey and diseased Rochester into surrender while Robert failed to sail, and exiled Odo forever.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Victory Breakdown',
          title: 'Four Reasons Why William Rufus Defeated Robert & Odo (Summer 1088)',
          default_index: 0,
          caption:
            'Trace how Rufus turned a terrifying baronial coalition into total royal victory inside three months.',
          items: [
            {
              tab_label: '1. English Fyrd & Church',
              title: 'Popular Alliance With the English Nation & Bishops',
              dates: 'Spring 1088',
              badge: 'Decisive Manpower',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Church Loyalty', value: 'Lanfranc, Wulfstan & Nearly All Bishops Backed Rufus' },
                { label: 'Popular Promises', value: 'Promised Fair Laws, Lower Taxes & Free Hunting Rights' },
                { label: 'Threatened Stigma', value: 'Branded Anyone Ignoring Fyrd Call as "Nithing" (Coward)' },
              ],
              takeaway:
                'Thousands of English infantry marched eagerly to crush hated Bishop Odo—even shouting against sparing his life at Rochester!',
            },
            {
              tab_label: '2. Pinpoint Strategy',
              title: 'Splitting Montgomery & Striking Kent Directly',
              dates: 'May–July 1088',
              badge: 'Generals’ Contrast',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Divide & Rule', value: 'Detached Mighty Roger de Montgomery With Promises' },
                { label: 'Pevensey Starved', value: 'Six-Week Blockade Captured Mortain & Odo' },
                { label: 'Rochester Siege', value: 'Built Counter-Castles Until Flies & Plague Broke Garrison' },
              ],
              takeaway:
                'Instead of chasing scattered raids in the West, Rufus struck straight at Odo’s Channel landing beaches.',
            },
            {
              tab_label: '3. Robert’s Failure',
              title: 'Duke Robert Curthose Never Set Foot in England',
              dates: 'Summer 1088',
              badge: 'Fatal Lethargy',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Cash Squandered', value: 'Spent Loans on Luxury While Preparing Slowly' },
                { label: 'Small Advance Ship', value: 'English Sailors Guarding Channel Drowned Vanguard' },
                { label: 'Aftermath', value: 'Odo Stripped of Kent & Exiled From England Forever' },
              ],
              takeaway:
                'While Rufus pardoned penitent barons like Mortain to heal his realm, Odo marched out of Rochester to jeering English trumpets, never to return.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l12_b4_rochester_castle_siege_site.jpg',
        vss_stat: 'Summer 1088: Odo Banished Forever as English Fyrd Cheers',
        vss_html:
          'Backed by Lanfranc and the English fyrd, <strong>William Rufus</strong> achieved total <strong>defeat of Robert and Odo</strong> in <strong>1088</strong> at Pevensey and Rochester while lethargic Robert never sailed.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Facing England’s mightiest barons, <strong>William Rufus</strong> acted with decisive speed to achieve the <strong>defeat of Robert and Odo</strong> in <strong>1088</strong>. Backed by Lanfranc, Wulfstan, and England’s bishops, Rufus privately won over Roger de Montgomery with promises. He summoned the English fyrd on pain of being branded <em>nithing</em>, promising lower taxes, fair laws, and eased Forest rules.',
          '<span class="para-ref">[5.2]</span> Striking straight at Kent, Rufus’s English sailors sank Robert’s small advance force while lethargic Robert never sailed from Normandy. Rufus starved Pevensey out in six weeks and besieged plague-struck <strong>Rochester Castle</strong> until Odo surrendered. Amid jeering English fyrd horns, humbled Bishop Odo was stripped of Kent and banished forever, leaving Anglo-Norman kingship secure.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Anglo-Saxon Chronicle (E-Text) Obituary of King William I (1087)',
        type: 'text',
        quote:
          'This King William of whom we speak was a very wise man, and very powerful and more dignified and stronger than any of his predecessors were. He was mild to the good men who loved God, and stark beyond all measure to those men who resisted his will... Amongst other things is not to be forgotten the good peace that he made in this land, so that a man of any substance could travel unmolested over his kingdom with his bosom full of gold. Yet truly in his time people had much distress and very many sorrows: castles he had built, and poor men hard oppressed; the King was so very stark, and took from his subjects many a mark of gold and many a hundred pounds of silver, some by right and much by great unright for little need. He had fallen into covetousness, and greediness he loved above all.',
        provenance:
          'Translated from the Peterborough Anglo-Saxon Chronicle (1087 entry, written explicitly by a monk "who looked upon him and at one time dwelt in his court").',
        question_badge: 'Balanced Evaluation',
        question:
          'Why is Source A considered one of the finest balanced character portraits in medieval historical writing?',
        model_answer:
          'Written first-hand by an Englishman who had lived at William’s court, Source A refuses one-sided propaganda—crediting William’s wisdom, piety, and unprecedented public peace alongside unsparing criticism of castle oppression, ruthless taxation, and greed.',
        context:
          'The author expressly tells readers he records "both the good and the evil" so people may follow the good and shun sin.',
        discussion_prompt:
          'Does Source A suggest ordinary English people valued William’s "good peace" enough to outweigh his heavy taxes?',
      },
      {
        letter: 'B',
        title: 'Source B: Silver Penny of King William II (‘William Rufus’, c1089)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l12_src_b_william_rufus_silver_penny.jpg',
        image_alt:
          'High-resolution photograph of the obverse of a struck silver penny of King William II Rufus showing the crowned king facing forward flanked by stars',
        caption:
          'Silver penny of King William II (‘Rufus’), struck at York shortly after defeating the 1088 baronial rebellion (York Museums Trust, CC BY-SA 4.0).',
        provenance:
          'Silver penny of William II (YORYM:2000.2062, Standard Catalogue 1259, York Museums Trust, CC BY-SA 4.0).',
        question_badge: 'Continuity of Monarchy',
        question:
          'What does Source B indicate about how smoothly central royal administration passed from William I to William Rufus?',
        model_answer:
          'Controlling Winchester’s royal treasury, Domesday records, and England’s uniform royal silver mints immediately in September 1087 gave William Rufus unmatched cash resources to hire knights, equip ships, and outspend Duke Robert in 1088.',
        context:
          'Once safe on the throne after 1088, Rufus famously forgot most of his promises to lower taxes or relax Forest laws!',
        discussion_prompt:
          'Why was holding Winchester’s royal treasury in 1087–88 worth more than Robert’s seniority as eldest son?',
      },
      {
        letter: 'C',
        title: 'Source C: Orderic Vitalis on the Quarrel Between William and Robert Curthose (c1120s)',
        type: 'text',
        quote:
          'Robert demanded: "Sir, my King, give me Normandy, as you promised long ago before all your barons!" The King answered angrily: "It is not my custom to strip off my clothes until I go to bed! So long as I live I will never hand over my native land, nor share the kingdom of England which I won with the sweat of my brow." And at Gerberoy, not recognising his father beneath his helmet, Robert pierced William’s arm with his lance and unhorsed him, before dismounting in horror on hearing his father’s voice.',
        provenance:
          'Adapted from Orderic Vitalis, Ecclesiastical History, and John of Worcester on the 1077–80 revolt and the Battle of Gerberoy (January 1079).',
        question_badge: 'Causal Analysis',
        question:
          'How does Source C explain why William I refused to leave England to Robert Curthose on his deathbed in 1087?',
        model_answer:
          'Source C shows that Robert’s impatience, alliance with King Philip I of France, and public humiliation of his father at Gerberoy convinced William that Robert lacked the loyalty and discipline required to hold conquered England.',
        context:
          'William distinguished inherited ancestral Normandy (bound to Robert by oath) from conquered England (which God could grant to loyal Rufus).',
        discussion_prompt:
          'Who bore greater blame for the 1077–80 family war: impatient Robert or over-controlling William?',
      },
      {
        letter: 'D',
        title: 'Source D: The Rufus Stone Memorial in the New Forest, Hampshire',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l12_src_d_rufus_stone_new_forest.jpg',
        image_alt:
          'Cast-iron encased Rufus Stone memorial standing in an ancient oak glade with a grazing New Forest pony in Hampshire',
        caption:
          'The Rufus Stone in an oak glade of Hampshire’s New Forest, marking the traditional spot where King William II Rufus was killed by a stray hunting arrow in 1100 (CC BY-SA 2.0).',
        provenance:
          'Photograph by Philip Halling (Geograph 3949927, CC BY-SA 2.0) — memorialising the New Forest hunting legacy beyond 1088.',
        question_badge: 'Synoptic Echo',
        question:
          'Why did William Rufus’s 1088 promise to ease the Forest laws prove so popular with the English fyrd—even if broken later?',
        model_answer:
          'As Source D’s New Forest setting recalls, royal hunting reserves symbolised Norman royal harshness to both English villagers and barons, so promising fairer hunting and Forest rules instantly mobilised thousands of English infantry behind Rufus in 1088.',
        context:
          'Twelve years after defeating Odo in 1088, Rufus died in the New Forest—allowing youngest brother Henry I to reunite England and Normandy in 1106.',
        discussion_prompt:
          'Why was Rufus able to break his tax and Forest promises safely once Bishop Odo had been banished?',
      },
      {
        letter: 'E',
        title: 'Source E: Orderic Vitalis on English Fyrd Soldiers Jeering Odo’s Surrender at Rochester (1088)',
        type: 'text',
        quote:
          'Thirty thousand Englishmen had assembled freely for King William Rufus, shouting to the King: "Bring halters! Hang up this traitor Bishop and his accomplices upon the gallows! Why let him go unharmed when perjury and tyranny have cost so many lives?" And when Odo marched forth downcast from Rochester Castle as royal trumpets sounded victory, the English roared insults until he departed England forever.',
        provenance:
          'Orderic Vitalis, Ecclesiastical History (Book VIII, recording the surrender of Rochester Castle in summer 1088).',
        question_badge: 'Subaltern & National Voice',
        question:
          'What does the reaction of English fyrd soldiers at Rochester in Source E reveal about Anglo-Norman England by 1088?',
        model_answer:
          'Source E shows that twenty-two years after Hastings, ordinary English men viewed the anointed Norman King as their lawful protector against tyrannical barons like Bishop Odo—cementing an enduring alliance between the Crown and English subjects.',
        context:
          'Notice Rufus’s Norman barons pleaded for mercy toward Odo (protecting their cousins inside the castle), whereas English soldiers wanted Odo hanged!',
        discussion_prompt:
          'Compare Berkhamsted (1066) with Rochester (1088): how completely had the politics of England turned upside down inside one generation?',
      },
    ],
    vocab: [
      {
        term: 'Robert Curthose',
        definition:
          'William I’s stocky eldest son (‘Short-Boots’) who rebelled in Normandy (1077–80) and inherited the Duchy of Normandy in 1087.',
      },
      {
        term: 'Gerberoy',
        definition:
          'Border castle in northern France where rebel Robert Curthose wounded and unhorsed his father King William in January 1079.',
      },
      {
        term: 'William Rufus',
        definition:
          'William I’s loyal, red-faced second surviving son crowned King William II of England in September 1087.',
      },
      {
        term: 'Mantes',
        definition:
          'French border town burned by William I in July 1087 where his stumbling horse caused his fatal internal saddle-pommel injury.',
      },
      {
        term: 'Patrimony',
        definition:
          'Ancestral family land inherited from one’s forefathers—such as Normandy—expected by custom to pass to the eldest son.',
      },
      {
        term: 'Nithing',
        definition:
          'Shameful Old English word meaning ‘worthless coward’, used by William Rufus in 1088 to compel every Englishman to join the fyrd.',
      },
      {
        term: 'Rochester Castle',
        definition:
          'Strategic Kentish fortress guarding the River Medway where disease and starvation forced Bishop Odo to surrender to Rufus in 1088.',
      },
      {
        term: 'Saint-Étienne',
        definition:
          'Penitential monastery church (Abbaye-aux-Hommes) founded by William at Caen in Normandy where his chaotic 1087 burial took place.',
      },
    ],
    vocab_cloze_text:
      'Mocked by his father, eldest son [Robert Curthose] rebelled across 1077–80 and unhorsed William at [Gerberoy]. Fatally injured at [Mantes] in July 1087 and buried at [Saint-Étienne] in Caen, William left ancestral [Patrimony] in Normandy to Robert while sending [William Rufus] to claim England. When Bishop Odo rebelled in 1088, Rufus summoned the English fyrd on pain of being called [Nithing] and starved Odo into surrender at [Rochester Castle].',
    do_now: [
      {
        stage: 1,
        question: 'Which southern county’s royal hunting reserve did William create around 1079, clearing roughly thirty settlements?',
        answer: 'The New Forest in Hampshire',
        explanation: 'From KT 3.3: Protected venison (deer/boar) and vert (woodland greenery).',
      },
      {
        stage: 2,
        question: 'What harsh punishment did Forest law impose on anyone caught killing one of the King’s stags?',
        answer: 'Blinding',
        explanation: 'From KT 3.3: Condemned by the Anglo-Saxon Chronicle poem.',
      },
      {
        stage: 3,
        question: 'Where did William hold ‘deep speech’ at Christmas 1085 to order the compilation of Domesday Book?',
        answer: 'Gloucester',
        explanation: 'From KT 3.3: Prompted by Knut IV of Denmark’s 1085 invasion threat.',
      },
      {
        stage: 4,
        question: 'Into how many regional circuits was England divided to compile Domesday Book in 1086?',
        answer: 'Seven circuits',
        explanation: 'From KT 3.3: Audited 13,418 settlements in under nine months.',
      },
      {
        stage: 5,
        question: 'Where did both tenants-in-chief and sub-tenant knights swear direct fealty to William on 1 August 1086?',
        answer: 'Salisbury (Old Sarum)',
        explanation: 'From KT 3.3: The Oath of Salisbury bound sub-tenants directly to the King.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Why had William’s early childhood as Duke of Normandy hardened his suspicious, iron-willed character?', options: ['He grew up in a monastery in Rome', 'Born illegitimate (~1028), he inherited Normandy as a boy and survived guardians being murdered around him', 'He was held hostage by King Cnut', 'He lost Normandy to Brittany for ten years'], a: 'Born illegitimate (~1028), he inherited Normandy as a boy and survived guardians being murdered around him', explanation: 'Surviving a violent minority before winning Val-ès-Dunes (1047) forged ruthless self-reliance.' },
      { stage: 1, q: 'Who was William I’s trusted wife and duchess/queen whose death in 1083 removed a vital family peacemaker?', options: ['Queen Edith', 'Matilda of Flanders', 'Countess Emma', 'Countess Judith'], a: 'Matilda of Flanders', explanation: 'William remained deeply devoted to Queen Matilda of Flanders until her death in November 1083.' },
      { stage: 1, q: 'What positive achievement did even the conquered Anglo-Saxon Chronicle praise in William’s 1087 obituary?', options: ['Abolishing the geld tax', 'Enforcing such strong public peace ("good peace") that a man could walk across England carrying gold unharmed', 'Giving land back to ceorls', 'Closing royal castles'], a: 'Enforcing such strong public peace ("good peace") that a man could walk across England carrying gold unharmed', explanation: 'The 1087 obituary praised William’s firm peacekeeping and religious dignity alongside criticising his greed.' },
      { stage: 1, q: 'What serious moral flaw did the 1087 Anglo-Saxon Chronicle condemn above all in William’s character?', options: ['Cowardice in battle', 'Laziness in church attendance', 'Extreme sternness and greedy avarice—renting lands to the highest bidder regardless of poor people’s suffering', 'Drunkenness at banquets'], a: 'Extreme sternness and greedy avarice—renting lands to the highest bidder regardless of poor people’s suffering', explanation: 'Chroniclers agreed avarice (love of gold and silver) darkened William’s later years.' },
      { stage: 2, q: 'What did King William’s mocking nickname ‘Curthose’ for his eldest son Robert mean?', options: ['Red-Face', 'Short-Boots / Dumpy-Legs', 'Fine-Scholar', 'Iron-Arm'], a: 'Short-Boots / Dumpy-Legs', explanation: 'William mocked stocky, short-legged Robert as ‘Curthose’ or ‘Brevis-Ocrea’.' },
      { stage: 2, q: 'What underlying grievance fuelled Robert Curthose’s 1077–80 rebellion against his father?', options: ['William refused to let Robert learn knighthood', 'Despite being sworn heir to Normandy, William refused to grant Robert any independent castles, power, or income', 'Robert wanted to become Archbishop of Rouen', 'William favoured Bishop Odo over his sons'], a: 'Despite being sworn heir to Normandy, William refused to grant Robert any independent castles, power, or income', explanation: 'William’s refusal to share power left twenty-something Robert humiliated and broke among his young companions.' },
      { stage: 2, q: 'What prank at L’Aigle in 1077 sparked the immediate brawl between Robert and his younger brothers William Rufus and Henry?', options: ['Stealing Robert’s warhorse', 'Dumping foul water from an upper gallery onto Robert and his friends playing dice below', 'Burning Robert’s tent', 'Locking Robert out of Caen'], a: 'Dumping foul water from an upper gallery onto Robert and his friends playing dice below', explanation: 'When William refused to punish Rufus and Henry strictly, furious Robert tried to seize Rouen Castle.' },
      { stage: 2, q: 'What humiliating battlefield setback did King William suffer against Robert at Gerberoy Castle in January 1079?', options: ['Lanfranc defected to Robert', 'Backed by King Philip I of France, Robert wounded William in the arm and unhorsed his own father in battle', 'William was captured for six months', 'Rufus joined Robert’s side'], a: 'Backed by King Philip I of France, Robert wounded William in the arm and unhorsed his own father in battle', explanation: 'Gerberoy humiliated the hitherto invincible Conqueror until Queen Matilda mediated reconciliation in Easter 1080.' },
      { stage: 3, q: 'How did King William suffer his fatal internal injury in July 1087?', options: ['Struck by a crossbow bolt at Rochester', 'Thrown forward onto his high iron saddle pommel when his horse stepped on hot embers at burning Mantes', 'Shipwrecked crossing the Channel', 'Poisoned at Rouen'], a: 'Thrown forward onto his high iron saddle pommel when his horse stepped on hot embers at burning Mantes', explanation: 'Sacking Mantes in the Vexin against Philip I caused internal ruptures from which William died six weeks later.' },
      { stage: 3, q: 'On what date and where did William the Conqueror die?', options: ['14 October 1086 at Westminster', '9 September 1087 outside Rouen in Normandy', '25 December 1087 at Winchester', '31 May 1088 at Caen'], a: '9 September 1087 outside Rouen in Normandy', explanation: 'William died at daybreak on 9 September 1087 at the Priory of St Gervase outside Rouen.' },
      { stage: 3, q: 'How did dying William divide his lands and treasure among his three surviving sons—Robert, William Rufus, and Henry?', options: ['All lands equally in thirds', 'Normandy to Robert Curthose, England (via letter to Lanfranc) to loyal William Rufus, and £5,000 silver to Henry', 'England and Normandy both to Rufus', 'Everything to Robert Curthose'], a: 'Normandy to Robert Curthose, England (via letter to Lanfranc) to loyal William Rufus, and £5,000 silver to Henry', explanation: 'Ancestral patrimony (Normandy) went to eldest son Robert, while conquered England went to dutiful Rufus.' },
      { stage: 3, q: 'Which awkward disasters marred William’s deathbed and funeral at Saint-Étienne in Caen in September 1087?', options: ['King Philip I captured the coffin', 'Servants looted his body at Rouen, fire broke out in Caen, a knight claimed the grave plot was stolen, and the swollen corpse burst', 'Robert refused to bury him', 'The ship carrying his coffin sank'], a: 'Servants looted his body at Rouen, fire broke out in Caen, a knight claimed the grave plot was stolen, and the swollen corpse burst', explanation: 'Orderic Vitalis used the chaotic funeral as a moral lesson on the fleeting vanity of earthly power.' },
      { stage: 4, q: 'Why did splitting Normandy (under Robert) from England (under Rufus) alarm England’s greatest Norman barons in 1087–88?', options: ['They wanted Henry crowned immediately', 'Owning vast estates on BOTH sides of the Channel, barons feared losing one half of their lands if they served two rival brothers', 'Rufus spoke only Old English', 'Robert promised to abolish castles'], a: 'Owning vast estates on BOTH sides of the Channel, barons feared losing one half of their lands if they served two rival brothers', explanation: 'Cross-Channel magnates wanted one ruler over both realms—and knew easy-going Robert would be far easier to dominate than stern Rufus.' },
      { stage: 4, q: 'Who led and organised the Easter 1088 baronial rebellion in England on behalf of Robert Curthose?', options: ['Archbishop Lanfranc', 'Newly released Bishop Odo of Bayeux (with half-brother Robert of Mortain)', 'Roger de Breteuil', 'Edgar Aethling'], a: 'Newly released Bishop Odo of Bayeux (with half-brother Robert of Mortain)', explanation: 'Freed reluctantly on William’s deathbed and restored to Kent, Odo plotted immediately to overthrow Rufus and eclipse Lanfranc.' },
      { stage: 4, q: 'Roughly how many of England’s ten wealthiest Domesday barons joined Odo’s 1088 conspiracy initially?', options: ['Only Odo alone', 'Six of the top ten barons', 'All ten plus Lanfranc', 'Zero major barons'], a: 'Six of the top ten barons', explanation: 'Odo, Robert of Mortain, Roger de Montgomery, Geoffrey of Coutances, Robert de Mowbray, and Eustace of Boulogne all joined.' },
      { stage: 4, q: 'Which two strategic Kent/Sussex castles did Odo and Robert of Mortain fortify to await Duke Robert’s fleet from Normandy?', options: ['Dover and Windsor', 'Pevensey Castle and Rochester Castle', 'Portchester and Chepstow', 'Norwich and Lincoln'], a: 'Pevensey Castle and Rochester Castle', explanation: 'Pevensey guarded the Sussex landing beach while Rochester controlled the Medway road to London.' },
      { stage: 5, q: 'How did William Rufus rally thousands of English fyrd infantry to march enthusiastically for him in 1088?', options: ['Threatening another Harrying', 'Promising lower taxes, fair laws, and eased Forest hunting rights while branding shirkers "nithing" (cowards)', 'Offering every soldier five hides of land', 'Crowning Edgar Aethling co-king'], a: 'Promising lower taxes, fair laws, and eased Forest hunting rights while branding shirkers "nithing" (cowards)', explanation: 'Appealing directly in Old English terms mobilised huge loyal English forces against hated Odo.' },
      { stage: 5, q: 'How did Archbishop Lanfranc and England’s bishops respond during the 1088 crisis (apart from William of St Calais at Durham)?', options: ['They stayed neutral in Rome', 'They backed anointed King William Rufus solidly—including veteran English Bishop Wulfstan defending Worcester', 'They crowned Robert Curthose at Canterbury', 'They surrendered Winchester’s treasury to Odo'], a: 'They backed anointed King William Rufus solidly—including veteran English Bishop Wulfstan defending Worcester', explanation: 'Lanfranc’s coronation of Rufus and steady backing from the Church isolated the rebel barons morally.' },
      { stage: 5, q: 'What fatal contribution did Duke Robert Curthose himself make to the failure of the 1088 rebellion?', options: ['He surrendered at Pevensey', 'Lethargic and short of cash, Robert never sailed across the Channel in person while English sailors sank his small vanguard', 'He switched sides to help Rufus', 'He invaded Scotland instead'], a: 'Lethargic and short of cash, Robert never sailed across the Channel in person while English sailors sank his small vanguard', explanation: 'Leaving Odo and Mortain stranded without reinforcements doomed Pevensey and Rochester.' },
      { stage: 5, q: 'What happened to Bishop Odo after heat, flies, and disease forced Rochester Castle to surrender in summer 1088?', options: ['He was beheaded like Waltheof', 'Stripped of all English lands and titles, he was banished from England forever amid jeering English fyrd soldiers', 'He was restored as Regent of Kent', 'He became Pope'], a: 'Stripped of all English lands and titles, he was banished from England forever amid jeering English fyrd soldiers', explanation: 'Rufus spared his uncle’s life at barons’ pleading yet exiled Odo from England permanently, securing his throne.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of Robert Curthose’s revolt against William I in Normandy (1077–80). [4 marks]',
        feature1_model:
          'One feature was dynastic resentment sparked by William’s refusal to share power and a family brawl at L’Aigle in 1077. Although recognised as heir to Normandy, Robert received zero independent castles or income and rebelled with young Norman nobles after brothers William Rufus and Henry dumped foul water on him.',
        feature2_model:
          'A second feature was French royal backing and William’s public humiliation at Gerberoy Castle in January 1079. Sheltered at Gerberoy by King Philip I of France—and secretly sent silver by Queen Matilda—Robert wounded and unhorsed his own father in battle before Matilda mediated peace in 1080.',
      },
      q4c: {
        question:
          '‘The support of the English population and fyrd was the main reason why William Rufus defeated the rebellion of 1088.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['Bishop Odo at Pevensey and Rochester', 'Duke Robert Curthose in Normandy'],
        tier_l1:
          'I agree that English fyrd support saved William Rufus in 1088 because six of the richest Norman barons rebelled against him, so Rufus promised lower taxes and better Forest laws to get thousands of English soldiers to besiege Odo at Rochester. However, Rufus was also a fast general backed by Lanfranc, and Duke Robert never even bothered to sail from Normandy.',
        tier_l2:
          'Support from the English population and fyrd was vital in 1088 because Rufus faced six of England’s ten richest Norman barons, including Bishop Odo and Robert of Mortain. By promising fair laws, lower taxes, and eased Forest rules—and branding shirkers "nithing"—Rufus raised 30,000 English troops and sailors who sank Norman ships and besieged Pevensey and Rochester while Wulfstan held Worcester. However, Rufus’s own decisive generalship and Lanfranc’s Church backing also mattered: Rufus held Winchester’s treasury, detached Roger de Montgomery through diplomacy, and struck straight at Odo in Kent. Finally, Duke Robert Curthose’s failure to sail from Normandy doomed the rebels.',
        tier_l4:
          '<p>Active support from the English population, navy, and fyrd was crucial in giving William Rufus the manpower to outweigh six of his ten mightiest barons in 1088, yet it worked decisively only because Rufus’s pinpoint generalship—backed by Lanfranc and royal cash—exploited Duke Robert Curthose’s fatal failure to cross the Channel.</p><p>First, English military and naval backing rescued Rufus from severe feudal isolation. Because cross-Channel magnates like Odo of Bayeux, Robert of Mortain, and Geoffrey of Coutances rebelled to reunite their estates under pliable Robert, Rufus could not rely solely on feudal knight quotas. Issuing a shrewd appeal branding shirkers nithing and promising fair laws, lower geld taxes, and relaxed Forest rules, Rufus mobilised loyal English sailors who intercepted Norman ships in the Channel and tens of thousands of fyrd infantry who besieged Pevensey and Rochester while Bishop Wulfstan defended Worcester.</p><p>Second, however, Rufus’s own energetic leadership, Winchester’s treasury, and Archbishop Lanfranc’s moral authority directed that manpower with clinical precision. Securing Lanfranc’s anointing and nearly unanimous episcopal loyalty (save Durham), Rufus used his father’s Domesday cash reserves to hire troops, cleverly detached Shrewsbury’s mighty Marcher Earl Roger de Montgomery through private diplomacy, and ignored western sideshows to strike straight at Odo and Mortain’s coastal strongholds at Pevensey and disease-ridden Rochester Castle.</p><p>Finally, Duke Robert Curthose’s lethargy in Normandy turned rebel hopes into a fiasco: squandering borrowed cash and failing to sail in person left Odo starved of relief at Pevensey and Rochester. Overall, while Robert’s absence doomed any rebel triumph, it was Rufus’s shrewd alliance with Lanfranc’s Church and the English fyrd that enabled the Crown to crush England’s richest barons inside one summer.</p>',
      },
    },
    four_corners: {
      prompt: 'Why did the formidable baronial coalition of Easter 1088 collapse inside a single summer?',
      corners: [
        { label: 'English Fyrd & Sailors', summary: '30,000 Englishmen rallied to Rufus’s tax/Forest promises and guarded the Channel.' },
        { label: 'Rufus’s Fast Strategy', summary: 'Held Winchester’s gold, split off Montgomery, and besieged Pevensey/Rochester.' },
        { label: 'Lanfranc & the Church', summary: 'Crowned Rufus promptly and kept almost every bishop loyal to the Crown.' },
        { label: 'Robert’s Lethargy', summary: 'Duke Robert squandered funds in Normandy and never sailed in person.' },
      ],
    },
    standoff: {
      prompt: 'Summing up Anglo-Saxon and Norman England (c1060–88): did William the Conqueror leave behind a stronger, better-governed kingdom or a traumatised land ruled by extraction?',
      leftSide: {
        title: 'Stronger, Unified European Power',
        points: [
          'Ended two centuries of Scandinavian invasions permanently and secured the Welsh Marches.',
          'Fused Saxon writs, shires, and mints with Domesday precision, castles, and reformed Romanesque cathedrals.',
          'By 1088, English subjects and bishops actively rallied behind the Norman Crown against rebel barons.',
        ],
      },
      rightSide: {
        title: 'Traumatised Land Built on Dispossession',
        points: [
          'Starved tens of thousands in the Harrying of the North, leaving 60% of Yorkshire waste in 1086.',
          'Wiped out 4,000 native landholders and pushed thousands of free ceorls down into tied villeinage.',
          'Imposed hated castles, extortionate sheriffs, blinding Forest laws, and a cross-Channel succession split.',
        ],
      },
    },
  },
];

module.exports = { KT3_LESSONS };
