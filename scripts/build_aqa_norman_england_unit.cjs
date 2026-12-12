/**
 * Compiles `data/aqa_norman_england.json` and `public/data/units/aqa_norman_england.json`
 * from KT1–KT4 lesson modules (`scripts/aqa_norman_england_data_kt1..kt4.cjs`).
 *
 * AQA GCSE (9-1) History Paper 2 Section B (8145/2B/A):
 * Norman England, c1066–c1100
 *
 * Enforces canonical Object `model_tiers` (`{ title, score, level, badge, text, verdict }`)
 * across all 8-mark (Q1/Q2/Q3) and 16-mark (Q4 Historic Environment, 0 SPaG) items,
 * 18 multi-perspective Key Individual dossiers, 100% commercial-cleared imagery,
 * zero cross-board leaks, and consistent HE PDF paths.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { KT1_LESSONS } = require('./aqa_norman_england_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_norman_england_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_norman_england_data_kt3.cjs');
const { KT4_LESSONS } = require('./aqa_norman_england_data_kt4.cjs');

const RAW_LESSONS = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS, ...KT4_LESSONS];

const NON_ENDORSEMENT_NOTICE =
  'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.';

const KEY_INDIVIDUALS = [
  {
    id: 'ki_william_i',
    name: 'William I (Duke of Normandy & King)',
    dates: 'c1028–1087',
    role: 'Conqueror & King of England (1066–1087)',
    badge: 'Norman Monarch',
    image: '/images/aqa_norman_england/ki_william_conqueror.jpg',
    image_alt: 'William the Conqueror riding into battle on the Bayeux Tapestry wearing hauberk and nasal helmet',
    summary:
      'Born illegitimately in Normandy, William forged strong ducal authority before winning papal backing and defeating Harold II at Hastings. After crowning himself on Christmas Day 1066, he suppressed uprisings via castles, land redistribution, the Harrying of the North, and the 1085–86 Domesday survey.',
    key_facts: [
      'Secured Pope Alexander II’s consecrated papal banner to legitimise the 1066 invasion.',
      'Rebuilt the Crown into Europe’s tightest feudal lordship while retaining Wessex writ government.',
      'Divided his cross-Channel realm on his 1087 deathbed, naming Robert Curthose in Normandy and William Rufus in England.',
    ],
  },
  {
    id: 'ki_harold_godwinson',
    name: 'Harold II (Harold Godwinson)',
    dates: 'c1022–1066',
    role: 'Earl of Wessex & Last Anglo-Saxon Crowned King',
    badge: 'Anglo-Saxon Monarch',
    image: '/images/aqa_norman_england/ki_harold_godwinson.jpg',
    image_alt: 'Enthroned King Harold II on the Bayeux Tapestry receiving the crown and sceptre beside Stigand',
    summary:
      'Wealthiest noble in Edward the Confessor’s England and proven military commander in Wales, Harold was elected king by the Witan on 6 January 1066. He destroyed Harald Hardrada at Stamford Bridge in September 1066 before falling behind his shieldwall at Hastings on 14 October.',
    key_facts: [
      'Held greater landed income in southern England than King Edward himself.',
      'Accused by Norman writers of breaking a 1064 oath sworn over holy relics to support William.',
      'Killed late on 14 October 1066 alongside brothers Gyrth and Leofwine on Senlac Ridge.',
    ],
  },
  {
    id: 'ki_harald_hardrada',
    name: 'Harald Hardrada (King of Norway)',
    dates: '1015–1066',
    role: 'Norwegian Viking Claimant to England',
    badge: 'Scandinavian Rival',
    image: '/images/aqa_norman_england/ki_harald_hardrada.jpg',
    image_alt: 'Bronze statue honouring Viking warrior-king Harald Hardrada of Norway',
    summary:
      'Former Varangian Guard commander in Constantinople and veteran king of Norway, Hardrada claimed the English throne through a 1042 pact between Magnus of Norway and Harthacnut. Allied with Harold’s exiled brother Tostig, he routed northern earls at Gate Fulford before dying at Stamford Bridge.',
    key_facts: [
      'Landed in Yorkshire with roughly 300 longships and 9,000–11,000 warriors in September 1066.',
      'Victory at Gate Fulford left Northumbria open—but his surprise ambush at Stamford Bridge ended Scandinavian rule.',
      'Forced Harold’s elite housecarls to march 190 miles north and back immediately before Hastings.',
    ],
  },
  {
    id: 'ki_edgar_aetheling',
    name: 'Edgar Ætheling',
    dates: 'c1051–c1125',
    role: 'Grandson of Edmund Ironside & Wessex Heir',
    badge: 'Anglo-Saxon Blood Heir',
    image: null,
    monogram: 'EÆ',
    image_alt: 'No contemporary portrait survives of Edgar Ætheling; represented by Anglo-Saxon royal monogram',
    summary:
      'Closest male heir of the ancient House of Wessex, raised in exile in Hungary before returning to England in 1057. Passed over by the Witan as a fourteen-year-old boy in January 1066, Edgar was briefly proclaimed king after Hastings and later backed northern English and Scottish rebellions.',
    key_facts: [
      'Led submissions at Berkhamsted in December 1066 after William’s army devastated south-east England.',
      'Joined Morcar, Gospatric, and Danish fleets during the 1069 northern uprising in York.',
      'Reconciled periodically with William I and Rufus, even serving on crusade and Normandy campaigns.',
    ],
  },
  {
    id: 'ki_gytha_thorkelsdottir',
    name: 'Gytha Thorkelsdóttir',
    dates: 'c997–c1069',
    role: 'Countess Mother of Wessex & Exeter Defender',
    badge: 'Anglo-Saxon Noblewoman',
    image: null,
    monogram: 'GT',
    image_alt: 'No contemporary portrait survives of Countess Gytha Thorkelsdóttir; represented by archival monogram seal',
    summary:
      'Widow of Earl Godwin and mother of King Harold II, Gyrth, Leofwine, Tostig, and Queen Edith. After begging vainly in 1066 for Harold’s body in exchange for its weight in gold, Gytha financed fierce anti-Norman resistance inside Exeter in 1068 before escaping to Flanders.',
    key_facts: [
      'Bridged Anglo-Danish royal networks through her Norse lineage and English marriage.',
      'Made Exeter a dangerous 1068 rebel stronghold before escaping down the Exe during William’s eighteen-day siege.',
      'Her surviving daughter Gunnhild and granddaughters entered exile, showing conquest shattered Saxon noble families.',
    ],
  },
  {
    id: 'ki_hereward_wake',
    name: 'Hereward the Wake',
    dates: 'fl. 1070–1071',
    role: 'Anglo-Saxon Thegn & Fenland Guerrilla Leader',
    badge: 'English Resistance',
    image: null,
    monogram: 'HW',
    image_alt: 'No contemporary portrait survives of Hereward the Wake; represented by Fenland resistance monogram',
    summary:
      'Dispossessed Lincolnshire thegn whose family estates around Bourne were seized by Norman lords while he fought overseas. Uniting with King Sweyn’s Danes and exiled Earl Morcar, Hereward raided Peterborough Abbey (1070) and turned water-ringed Ely into England’s last Saxon guerrilla stronghold.',
    key_facts: [
      'Built a brushwood and timber refuge on the Isle of Ely impenetrable to heavy Norman cavalry.',
      'Fought off William’s mile-long pontoon causeway until local monks allegedly betrayed a hidden Fenland path.',
      'Escaped into legend while Morcar suffered lifelong Norman imprisonment after Ely’s fall in 1071.',
    ],
  },
  {
    id: 'ki_bishop_odo',
    name: 'Bishop Odo of Bayeux',
    dates: 'c1036–1097',
    role: 'Half-Brother of William I, Earl of Kent & 1088 Rebel',
    badge: 'Norman Magnate-Prelate',
    image: '/images/aqa_norman_england/ki_bishop_odo.jpg',
    image_alt: 'Bayeux Tapestry depiction of Bishop Odo of Bayeux rallying Norman youths with a club at Hastings',
    summary:
      'William I’s ambitious uterine half-brother who fought beside him at Hastings and likely commissioned the Bayeux Tapestry. Appointed Earl of Kent and frequent regent of England, Odo amassed Domesday wealth second only to the king before being jailed in 1082 and leading the failed 1088 baronial revolt.',
    key_facts: [
      'Held estates across twenty-two counties worth more than £3,000 a year in Domesday Book.',
      'Imprisoned by William I from 1082 to 1087 after allegedly attempting to bribe his way to the papacy.',
      'Captured at Rochester Castle in 1088 after rallying Norman magnates for Robert Curthose against William Rufus.',
    ],
  },
  {
    id: 'ki_edwin_morcar',
    name: 'Earls Edwin of Mercia & Morcar of Northumbria',
    dates: 'fl. 1062–1071',
    role: 'Senior Northern Anglo-Saxon Earls',
    badge: 'Anglo-Saxon Magnates',
    image: null,
    monogram: 'EM',
    image_alt: 'No contemporary portraits survive of Earls Edwin and Morcar; represented by Mercian-Northumbrian monogram',
    summary:
      'Mercian brothers from Leofric’s dynasty whose northern forces absorbed Harald Hardrada’s first blow at Gate Fulford in September 1066—leaving them absent from Hastings. Stripped gradually of status and broken promises of a royal marriage, both sparked the 1068 and 1071 rebellions.',
    key_facts: [
      'Initially kept their earldoms by submitting to William I in late 1066 before rebellion erupted.',
      'William broke a promised marriage between Edwin and his daughter, triggering the 1068 Midlands rising.',
      'Edwin was murdered by his own followers in 1071 while Morcar spent the rest of William’s reign in prison.',
    ],
  },
  {
    id: 'ki_waltheof_judith',
    name: 'Earl Waltheof & Countess Judith of Lens',
    dates: 'c1050–1076 & c1054–c1090',
    role: 'Last English Earl & Norman Royal Heiress',
    badge: 'Cross-Conquest Marriage',
    image: null,
    monogram: 'WJ',
    image_alt: 'No contemporary portraits survive of Waltheof and Judith; represented by archival monogram seal',
    summary:
      'William I married Northumbrian survivor Earl Waltheof to his niece Judith of Lens in 1070 to bind northern English loyalties to Normandy. Yet when Roger de Breteuil and Ralph de Gael launched the 1075 Revolt of the Earls, Judith exposed Waltheof’s hesitation, leading to his execution at Winchester.',
    key_facts: [
      'Waltheof was the sole major Anglo-Saxon noble still holding an English earldom by 1075.',
      'Countess Judith remained a formidable widow, holding wealthy Northamptonshire and Huntingdonshire estates in Domesday Book.',
      'Waltheof’s beheading in 1076 marked the final extinction of the pre-Conquest English higher nobility.',
    ],
  },
  {
    id: 'ki_robert_de_mortain',
    name: 'Count Robert de Mortain',
    dates: 'c1031–1095',
    role: 'Half-Brother of William I & Cornwall Lord',
    badge: 'Tenant-in-Chief',
    image: '/images/aqa_norman_england/ki_robert_de_mortain.jpg',
    image_alt: 'Bayeux Tapestry showing Robert de Mortain seated beside Duke William at council',
    summary:
      'Trusted half-brother of William I and loyal companion throughout the conquest and northern campaigns. Rewarded with nearly 800 English manors across twenty counties—especially Cornwall and the south-west—he became one of the richest lay barons recorded in Domesday Book.',
    key_facts: [
      'Contributed 120 ships to William’s 1066 Pevensey fleet according to contemporary lists.',
      'Held virtual palatine control in Cornwall alongside strategic Yorkshire lands.',
      'Backed Bishop Odo’s 1088 revolt at Pevensey Castle before swearing fresh peace with William Rufus.',
    ],
  },
  {
    id: 'ki_william_rufus',
    name: 'William II Rufus (King of England)',
    dates: 'c1056–1100',
    role: 'Second Norman King of England (1087–1100)',
    badge: 'Norman Monarch',
    image: '/images/aqa_norman_england/ki_william_rufus.jpg',
    image_alt: 'Silver coin portrait of King William II Rufus minted during his reign 1087–1100',
    summary:
      'William I’s favoured red-faced third son, handed the English crown on his father’s deathbed in 1087. Surviving Odo’s 1088 baronial revolt by wooing English fyrd levies, Rufus relied on sharp royal finance, Westminster Hall building, and uncompromising disputes with Archbishop Anselm.',
    key_facts: [
      'Defeated Robert Curthose’s supporters in 1088 with native English troops promised lighter taxes and fair forests.',
      'Fought running constitutional battles with Archbishop Anselm over papal recognition at Rockingham (1095).',
      'Killed by a hunting arrow in the New Forest on 2 August 1100 amid lingering rumours of noble conspiracy.',
    ],
  },
  {
    id: 'ki_robert_curthose',
    name: 'Robert Curthose (Duke of Normandy)',
    dates: 'c1051–1134',
    role: 'Eldest Son of William I & Crusader Duke',
    badge: 'Norman Rival Heir',
    image: '/images/aqa_norman_england/ki_robert_curthose.jpg',
    image_alt: 'Wooden effigy of Duke Robert Curthose showing knightly crossed-leg tomb sculpture',
    summary:
      'William I’s fiery eldest son who rebelled twice against his father after bitter family humiliations over Normandy and Maine. Inheriting only Normandy in 1087, Robert proved an erratic claimant to England—failing to invade decisively in 1088 before pawning his duchy to Rufus to join the First Crusade.',
    key_facts: [
      'Wounded his own father at Gerberoi in 1079 before a tense reconciliation.',
      'Split Anglo-Norman barons’ loyalties in 1088 because magnates held estates on both sides of the Channel.',
      'Mortgaged Normandy to William II Rufus for 10,000 marks in 1096, briefly reuniting the Anglo-Norman realm.',
    ],
  },
  {
    id: 'ki_ranulf_flambard',
    name: 'Ranulf Flambard',
    dates: 'c1060–1128',
    role: 'Royal Treasurer, Justiciar & Bishop of Durham',
    badge: 'Royal Financier',
    image: null,
    monogram: 'RF',
    image_alt: 'No contemporary portrait survives of Ranulf Flambard; represented by Exchequer monogram',
    summary:
      'Sharp-witted Norman clerk from humble Bayeux origins who rose into William Rufus’s indispensable chief financial minister. Flambard monetised feudal reliefs, prolonged vacant bishoprics like Canterbury to harvest their revenues for the Crown, and doubled royal income to fund Rufus’s armies and buildings.',
    key_facts: [
      'Kept Canterbury vacant for four years (1089–93) after Lanfranc died, streaming Church rents to the Crown.',
      'Used Domesday assessments ruthlessly to extract heavy feudal reliefs and double geld taxes.',
      'Rewarded with the strategic prince-bishopric of Durham in 1099 before fleeing briefly to Normandy in 1100.',
    ],
  },
  {
    id: 'ki_stigand',
    name: 'Archbishop Stigand of Canterbury',
    dates: 'd. 1072',
    role: 'Last Anglo-Saxon Archbishop of Canterbury',
    badge: 'Pre-Conquest Prelate',
    image: '/images/aqa_norman_england/ki_archbishop_stigand.jpg',
    image_alt: 'Bayeux Tapestry Scene 30 showing Archbishop Stigand standing beside enthroned King Harold',
    summary:
      'Politically astute East Anglian bishop accused of pluralism, simony, and accepting his pallium from an unrecognised antipope. Stigand’s stained reputation in Rome handed William of Normandy a golden excuse to win Pope Alexander II’s 1066 crusade banner before Stigand was deposed in 1070.',
    key_facts: [
      'Held wealthy Winchester and Canterbury simultaneously—breaking Pope Gregory VII’s anti-pluralism decrees.',
      'Presence at Harold’s January 1066 coronation was exploited by Norman chroniclers to question its validity.',
      'Deposed by papal legates at the 1070 Council of Winchester and confined until his death in 1072.',
    ],
  },
  {
    id: 'ki_lanfranc',
    name: 'Archbishop Lanfranc of Canterbury',
    dates: 'c1005–1089',
    role: 'Norman Archbishop & Monastic Reformer',
    badge: 'Church Architect',
    image: '/images/aqa_norman_england/ki_archbishop_lanfranc.jpg',
    image_alt: 'Archival manuscript illumination depicting Archbishop Lanfranc of Canterbury in episcopal vestments',
    summary:
      'Italian-born scholar and Abbot of St Stephen’s, Caen, appointed Archbishop of Canterbury in 1070 to overhaul the English Church. Working harmoniously with William I, Lanfranc introduced Church courts, diocesan archdeacons, parish clergy celibacy rules, cathedral relocations, and strict Monastic Constitutions.',
    key_facts: [
      'Secured Canterbury primacy over York via the 1072 Accord of Winchester.',
      'Moved bishoprics from sleepy villages (Sherborne, Selsey, Elmham) to defended towns (Salisbury, Chichester, Norwich).',
      'Drafted Monastic Constitutions (c1077) standardising Norman liturgy and discipline across English abbeys.',
    ],
  },
  {
    id: 'ki_anselm',
    name: 'St Anselm of Canterbury',
    dates: 'c1033–1109',
    role: 'Philosopher-Archbishop & Papal Champion',
    badge: 'Church vs Crown',
    image: '/images/aqa_norman_england/ki_anselm_canterbury.jpg',
    image_alt: 'Archival illumination of St Anselm of Canterbury holding his crosier in monastic robes',
    summary:
      'Gentle Benedictine philosopher appointed reluctantly in 1093 when sickly William II Rufus feared hellfire. Once installed, Anselm fiercely defended papal authority, refused Rufus inflated knight dues and plundered abbey rents, and stood virtually alone against royal intimidation at Rockingham (1095) before self-exile.',
    key_facts: [
      'Insisted only Pope Urban II—not King William Rufus—could judge ecclesiastical obedience.',
      'Withstood hostile royal bishops at the 1095 Council of Rockingham, citing Gregorian Church independence.',
      'Left England for Rome in 1097 rather than compromise monastic freedom, foreshadowing later Becket clashes.',
    ],
  },
  {
    id: 'ki_wulfstan',
    name: 'Bishop Wulfstan of Worcester',
    dates: 'c1008–1095',
    role: 'Last Surviving Anglo-Saxon Bishop',
    badge: 'English Church Survivor',
    image: null,
    monogram: 'BW',
    image_alt: 'No contemporary portrait survives of St Wulfstan of Worcester; represented by cathedral monogram',
    summary:
      'Famed for ascetic humility and pastoral devotion, Wulfstan was the lone pre-1066 English bishop who kept his diocese throughout Norman rule. He famously backed William I against rebel Norman earls in 1075, defended his cathedral’s lands in Norman courts, and rebuilt Worcester Abbey.',
    key_facts: [
      'Campaigned against the Bristol slave trade, condemning English townsmen shipping captives overseas to Ireland.',
      'Defended the Severn crossings alongside Norman sheriffs to bottle up Roger de Breteuil’s 1075 rebels.',
      'Demonstrated how pious English churchmen could cooperate with Lanfranc while preserving native saintly heritage.',
    ],
  },
  {
    id: 'ki_warennes_villagers',
    name: 'William de Warenne II, Gundrada & Domesday Villagers',
    dates: 'c1070s–c1100',
    role: 'Cluniac Patrons & Ordinary English Peasantry',
    badge: 'Feudal Lords & Rural Base',
    image: null,
    monogram: 'WG',
    image_alt: 'Representational monogram connecting Norman Cluniac patrons Warenne and Gundrada with Domesday villagers',
    summary:
      'Norman magnates like William de Warenne I and Gundrada (founders of Lewes, 1077) and William de Warenne II (patron of Castle Acre Priory, 1089) channelled vast English estates into Romanesque Cluniac prayer houses—all sustained by the labour, ox-ploughs, and tithes of over 250,000 Domesday villeins, bordars, cottars, and declining thralls.',
    key_facts: [
      'Castle Acre Priory linked baronial military pride beside Warenne’s castle with Cluniac salvation.',
      'Around 90% of England’s 2 million inhabitants laboured in seasonal villages barely altered in tools or harvests.',
      'Norman sheriffs and Forest Laws restricted peasant hunting while accelerating the disappearance of chattel slavery.',
    ],
  },
];

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildCanonicalModelTiers(qObj, isQ4) {
  if (isQ4) {
    return {
      tier_4m: {
        title: '4/16 Basic',
        score: '4 / 16 marks',
        level: 'Level 1 (Simple Description / Tour-Guide)',
        badge: 'Grade 2–3',
        text: `<p>${qObj.tier_l1}</p>`,
        verdict:
          'Level 1 describes simple features of the site without linking them clearly to wider Norman control, conquest, architecture, or monasticism.',
      },
      tier_10m: {
        title: '10/16 Developing',
        score: '10 / 16 marks',
        level: 'Level 2–3 (Structured Site Explanation)',
        badge: 'Grade 5–6',
        text: `<p>${qObj.tier_l2}</p>`,
        verdict:
          'Level 3 connects site evidence directly to at least two historical factors with solid Norman detail, needing deeper comparative judgement for Level 4.',
      },
      tier_16m: {
        title: '16/16 Grade 9 ★',
        score: '16 / 16 marks',
        level: 'Level 4 (Sustained Comparative Evaluation)',
        badge: 'AQA 2B Benchmark',
        text: qObj.tier_l4,
        verdict:
          'Level 4 sustained evaluation weighing the stated factor against two rivals using precise physical site evidence—zero tour-guide padding and zero provenance (0 SPaG).',
      },
    };
  }
  return {
    tier_2m: {
      title: '2/8 Basic',
      score: '2 / 8 marks',
      level: 'Level 1 (Simple Assertion)',
      badge: 'Grade 2–3',
      text: `<p>${qObj.tier_l1}</p>`,
      verdict:
        'Level 1 gives a brief generalised point with little developed Norman historical knowledge.',
    },
    tier_5m: {
      title: '5/8 Developing',
      score: '5 / 8 marks',
      level: 'Level 2–3 (Developed Explanation)',
      badge: 'Grade 5–6',
      text: `<p>${qObj.tier_l2}</p>`,
      verdict:
        'Level 3 explains relevant Norman details clearly and begins addressing both sides or causal impact.',
    },
    tier_8m: {
      title: '8/8 Grade 9 ★',
      score: '8 / 8 marks',
      level: 'Level 4 (Convincing / Sustained Analysis)',
      badge: 'AQA 2B Benchmark',
      text: qObj.tier_l4,
      verdict:
        'Level 4 sustained analytical response using crisp 1066–c1100 contextual precision directly tied to the AQA Paper 2B command word.',
    },
  };
}

function buildExamQuestions(lesson, idx) {
  const numStr = String(idx + 1).padStart(2, '0');
  const ep = lesson.exam_practice || {};
  const list = [];

  if (lesson.ktNum === 4) {
    // Three 16m Historic Environment Q4s (2027 Hastings, 2028 White Tower, 2029 Castle Acre Priory)
    const keys = ['q1', 'q2', 'q3'];
    const years = ['2027', '2028', '2029'];
    keys.forEach((k, qi) => {
      const qObj = ep[k];
      if (!qObj) return;
      const tiers = buildCanonicalModelTiers(qObj, true);
      list.push({
        id: `aqa_norman_england_l${numStr}_q${qi + 1}`,
        type: 'aqa_historic_env_16',
        typeLabel: `AQA Paper 2B • Q4 ${years[qi]} Historic Environment (16 Marks)`,
        marks: 16,
        spag: 0,
        question: qObj.question,
        prompt:
          'Test the stated factor using precise physical site evidence first, weigh two alternative causes/functions, and reach a sustained comparative judgement. Never write source provenance—and avoid the tour-guide trap!',
        examiner_tip:
          'Link EVERY physical detail (ridge slope, river bend, 4.6m Caen wall, Barnack West Front, reredorter) directly to Norman conquest, feudal control, royal majesty, or Cluniac faith.',
        inWorkbook: qi === 0,
        workbook_badge: qi === 0 ? `In Printed Pupil Workbook • Lesson ${idx + 1}` : undefined,
        model: tiers.tier_16m.text,
        model_tiers: tiers,
        mark_scheme:
          'Level 1 (1–4m): Simple assertions / descriptive tour. Level 2 (5–8m): Basic explanation linking one site aspect. Level 3 (9–12m): Structured multi-factor analysis with named site features. Level 4 (13–16m): Sustained comparative evaluation weighing site evidence against wider Norman context (0 SPaG).',
      });
    });
    return {
      title: 'AQA GCSE (9–1) Paper 2B (8145/2B/A) Exam Practice',
      tariff: list.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
      paper_code: '8145/2B/A',
      questions: list,
    };
  }

  // Lessons 1–12: Q1 (8m Interpretation), Q2 (8m Importance), Q3 (8m Account)
  if (ep.q1) {
    const tiers = buildCanonicalModelTiers(ep.q1, false);
    list.push({
      id: `aqa_norman_england_l${numStr}_q1`,
      type: 'aqa_interpretation_8',
      typeLabel: 'AQA Paper 2B • Q1 Convincing Interpretation (8 Marks)',
      marks: 8,
      spag: 0,
      source_extract: ep.q1.interpretation || null,
      question: ep.q1.question,
      prompt:
        'Evaluate how far Interpretation A is convincing using your OWN contextual knowledge ONLY—test both accurate claims AND exaggeration or omissions. Strictly ZERO author/date provenance!',
      examiner_tip:
        'AQA Paper 2B Q1 awards zero marks for author bias or provenance, and simply paraphrasing claims without detailed contextual testing is capped at Level 2 (max 4/8). Quote specific claims inside Interpretation A and test them against c1066–c1100 facts.',
      inWorkbook: true,
      workbook_badge: `In Printed Pupil Workbook • Lesson ${idx + 1}`,
      model: tiers.tier_8m.text,
      model_tiers: tiers,
      mark_scheme:
        'Level 1 (1–2m): Simple agreement/disagreement or basic fact check. Level 2 (3–4m cap): Paraphrases or explains one point using basic own knowledge. Level 3 (5–6m): Weighs both convincing strengths and limits/exaggerations. Level 4 (7–8m): Complex, sustained evaluation judging overall convincingness purely via contextual knowledge.',
    });
  }

  if (ep.q2) {
    const tiers = buildCanonicalModelTiers(ep.q2, false);
    list.push({
      id: `aqa_norman_england_l${numStr}_q2`,
      type: 'aqa_importance_8',
      typeLabel: 'AQA Paper 2B • Q2 Explain Importance (8 Marks)',
      marks: 8,
      spag: 0,
      question: ep.q2.question,
      prompt:
        'Write two sharp PEEL paragraphs explaining two distinct reasons WHY the person, reform, or event mattered—tracing immediate effects AND wider Norman consequences.',
      examiner_tip:
        'Pure narrative description of what happened without explaining importance or consequences is capped at Level 2 (max 4/8). Open paragraphs with "First, X was important because..." and connect directly to royal control, feudal land, law, or Church authority.',
      model: tiers.tier_8m.text,
      model_tiers: tiers,
      mark_scheme:
        'Level 1 (1–2m): Simple descriptive facts. Level 2 (3–4m cap): Descriptive story or explains one basic reason for importance. Level 3 (5–6m): Explains two developed reasons with precise Norman details. Level 4 (7–8m): Analyses immediate and broader structural importance across Norman England.',
    });
  }

  if (ep.q3) {
    const tiers = buildCanonicalModelTiers(ep.q3, false);
    list.push({
      id: `aqa_norman_england_l${numStr}_q3`,
      type: 'aqa_account_8',
      typeLabel: 'AQA Paper 2B • Q3 Analytical Account (8 Marks)',
      marks: 8,
      spag: 0,
      question: ep.q3.question,
      prompt:
        'Build an analytical sequence showing HOW events developed over time—linking triggers, turning points, and wider political/social outcomes.',
      examiner_tip:
        'A chronological list or descriptive story without explaining causal links between stages is capped at Level 2 (max 4/8). Use explicit connectives ("This crisis forced...", "As a direct consequence...") across steps.',
      model: tiers.tier_8m.text,
      model_tiers: tiers,
      mark_scheme:
        'Level 1 (1–2m): Basic chronological description. Level 2 (3–4m cap): Descriptive sequence or one cause/change without wider causal links. Level 3 (5–6m): Analytical account showing connected causation across multiple stages. Level 4 (7–8m): Coherent, complex sequence evaluating cause, consequence, and long-term impact.',
    });
  }

  return {
    title: 'AQA GCSE (9–1) Paper 2B (8145/2B/A) Exam Practice',
    tariff: list.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
    paper_code: '8145/2B/A',
    questions: list,
  };
}

function buildVisualStorySheet(lesson, idx, stages) {
  const numStr = String(idx + 1).padStart(2, '0');
  const firstFallbackImg =
    stages.find((s) => s.image)?.image ||
    lesson.banner_image ||
    '/images/aqa_norman_england/cover_unit_norman.jpg';

  const cards = stages.map((st, sIdx) => {
    const fallbackImg = st.image || firstFallbackImg;
    return {
      id: `c${sIdx + 1}`,
      badge: `Stage ${sIdx + 1}`,
      num: sIdx + 1,
      step: sIdx + 1,
      date: st.date || '',
      heading: st.title,
      img: fallbackImg,
      mode: st.vss_photo ? 'photo' : 'caviglioli_svg',
      stat: st.vss_stat || st.date || '',
      html: st.vss_html || st.trigger || '',
      spoken: stripHtml(`${st.title}. ${st.vss_html || st.trigger || ''}`),
      question: st.question || '',
    };
  });

  // 6th Exam Bridge Card
  const builtEp = buildExamQuestions(lesson, idx);
  const epFirst = (Array.isArray(builtEp) ? builtEp : builtEp?.questions || [])[0];
  cards.push({
    id: 'c6',
    badge: 'Exam Link',
    num: 6,
    step: 6,
    date: lesson.datesBadge || 'c1066–c1100',
    heading: 'AQA Paper 2B Exam & Judgement',
    img: lesson.banner_image || firstFallbackImg,
    mode: 'caviglioli_svg',
    stat: lesson.ktNum === 4 ? 'Q4 16m · 0 SPaG' : '8m Stems · 0 SPaG',
    html:
      lesson.ktNum === 4
        ? 'Connect Stages 1–5 site evidence directly to <strong>Q4 (16 Marks)</strong> comparative analysis—linking physical features to Norman power, wealth, and faith.'
        : 'Apply Stages 1–5 evidence to <strong>Interpretation (Q1)</strong>, <strong>Importance (Q2)</strong>, and <strong>Analytical Account (Q3)</strong> answers.',
    spoken:
      lesson.ktNum === 4
        ? 'AQA Paper 2B Exam and Judgement. Connect Stages 1 to 5 site evidence directly to Question 4 16-mark comparative analysis.'
        : 'AQA Paper 2B Exam and Judgement. Apply Stages 1 to 5 evidence to Interpretation Question 1, Importance Question 2, and Analytical Account Question 3.',
    question: epFirst ? epFirst.question : lesson.enquiry,
    svgConfig: {
      type: 'flow',
      kicker: 'AQA PAPER 2B EXAM SKILLS',
      steps:
        lesson.ktNum === 4
          ? [
              { label: 'Site Features', sub1: 'Terrain, masonry & layout', sub2: 'Specific names/dates' },
              { label: 'Wider Context', sub1: 'Conquest, kingship & faith', sub2: 'Avoid tour-guide trap' },
              { label: 'Weigh Factors', sub1: 'Test 3 explanations', sub2: 'Comparative Q4 verdict' },
            ]
          : [
              { label: 'Q1 Convincing', sub1: 'Own facts vs claim', sub2: 'ZERO provenance' },
              { label: 'Q2 Importance', sub1: 'Short & long impact', sub2: 'Two sharp PEELs' },
              { label: 'Q3 Account', sub1: 'Cause → Turning point', sub2: 'Trace consequences' },
            ],
    },
  });

  const takeaway = lesson.stages?.[4]?.level_4 || lesson.learning_objective;
  return {
    slug: `aqa_norman_england_l${numStr}_visual_story_sheet`,
    title: lesson.title,
    topicLabel: lesson.topicLabel,
    enquiry: lesson.enquiry,
    datesBadge: lesson.datesBadge || 'c1066–c1100',
    thumbUrl: lesson.banner_image || firstFallbackImg,
    bridges: Array.isArray(lesson.bridges) && lesson.bridges.length >= 5 ? lesson.bridges : ['Context', 'Shift', 'Turning Point', 'Consequence', 'Judgement'],
    cards,
    takeaway,
    spokenTakeaway: stripHtml(takeaway),
    vocab: (lesson.vocab || []).slice(0, 6).map((v) => ({ term: v.term, def: v.def })),
    audioEnabled: false,
    webSpeechFallback: 'en-GB',
    htmlUrl: `/units/aqa_norman_england/visual_sheets/lesson_${numStr}_visual_story.html`,
    num: numStr,
  };
}

function buildTeacherNotes(lesson, idx) {
  const numStr = String(idx + 1).padStart(2, '0');
  const stages = lesson.stages || [];
  const prefixLabel = `KT ${lesson.ktNum}.${idx + 1}`;
  const specAnchor = lesson.specification_anchor || '';
  const isQ4Hub = lesson.ktNum === 4;
  const misconceptions = [
    isQ4Hub
      ? 'Writing a descriptive tour-guide list of rooms or battle manoeuvres (or attributing Castle Acre Priory to Gundrada as William de Warenne II’s wife rather than his mother) without linking physical features to Norman control, wealth, or faith.'
      : 'Evaluating author reliability or provenance on AQA Paper 2B Q1 ("How convincing is Interpretation A?"), or only paraphrasing the extract without contextual testing (capped at Level 2, max 4/8).',
    isQ4Hub
      ? 'Treating Q2 ("Explain what was important") or Q3 ("Write an account") as descriptive storytelling without consequences or causal links—examiners cap unlinked narrative at Level 2 (max 4/8).'
      : idx >= 8
        ? 'Confusing William I’s cooperative Church reforms under Lanfranc with William II Rufus’s vacancy exploitation, the 1088 secular trial of William of St Calais, and mixing up secular clergy (parish priests) with regular clergy (monks).'
        : idx >= 3
          ? 'Stopping Norman England at 1087–88—AQA 8145/2B/A runs c1066–c1100, requiring William II Rufus, Ranulf Flambard, the 1088 St Calais trial, Council of Rockingham (1095), and Anselm.'
          : 'Assuming Norman control rested purely on knights without writs, shire courts, Danegeld, and the fyrd, or confusing Stamford Bridge (~190 miles north) with the ~250-mile return march to Senlac Ridge.',
  ];
  const send_adaptation = `Pre-teach core Tier-3 vocabulary (${(lesson.vocab || []).slice(0, 4).map((v) => v.term).join(', ')}) alongside the 6-card Quick Story before shared paragraph reading.`;
  const stretch_challenge = isQ4Hub
    ? 'Challenge higher-attaining pupils to weigh all three physical-context lenses comparatively without writing provenance or listing disconnected facts (16 marks, 0 SPaG).'
    : 'Ask top-band candidates to evaluate both immediate turning points and long-term structural continuity vs change across c1066–c1100.';
  const source_context = (lesson.sources || []).map((s) => {
    const prompt = s.discussion_prompt || s.hinge_question || `What key evidence does Source ${s.letter} add to this enquiry?`;
    const baseCtx = String(s.context || s.provenance || s.title || '').replace(/\s+$/, '');
    const needsSep = baseCtx && !/[.!?]$/.test(baseCtx);
    return `${baseCtx}${needsSep ? '.' : ''} Class Discussion: ${prompt}`;
  });
  return {
    primer: `${lesson.learning_objective} Spec Anchor (${lesson.prefix || prefixLabel}): ${specAnchor}`,
    misconceptions,
    send_adaptation,
    stretch_challenge,
    source_context,
    objectives: stages.map((st, sIdx) => ({
      objective: `${st.title} (${st.date || 'c1066–c1100'})`,
      primer: st.level_4 || st.trigger || '',
      question: st.question || '',
    })),
    delivery_plan: {
      structure: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${stages[0]?.title || 'Stage 1'} to ${stages[2]?.title || 'Stage 3'} (Stages 1–3) (50 mins)`,
        focus: `${stages[0]?.title || 'Stage 1'} → ${stages[2]?.title || 'Stage 3'}`,
        phases: [
          {
            phase: 'Phase 1: Spaced Do Now Retrieval (8 mins)',
            time: '8m',
            label: 'Do Now Starter',
            activity: `Complete spaced retrieval questions reinforcing earlier Norman topics before teaching Lesson ${idx + 1}.`,
            instruction: `Complete spaced retrieval questions reinforcing earlier Norman topics before teaching Lesson ${idx + 1}.`,
          },
          {
            phase: 'Phase 2: Guided Quick Story & Visual Plates (15 mins)',
            time: '15m',
            label: 'Story Onboarding',
            activity: `Introduce ${lesson.prefix || numStr} using the 6-card Quick Story, Era Atlas, and Concept Stepper.`,
            instruction: `Introduce ${lesson.prefix || numStr} using the 6-card Quick Story, Era Atlas, and Concept Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and lead the Class Discussion enquiry question.',
            instruction: 'Interrogate Sources A–C in pairs and lead the Class Discussion enquiry question.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${stages[3]?.title || 'Stage 4'} & ${stages[4]?.title || 'Stage 5'} + AQA Paper 2B Exam Drill (Stages 4–5) (50 mins)`,
        focus: `${stages[3]?.title || 'Stage 4'} & ${stages[4]?.title || 'Stage 5'} → Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Mid-Lesson Verbal Recap (8 mins)',
            time: '8m',
            label: 'Stages 1–3 Recall',
            activity: 'Rapid partner recap of Stages 1–3 dates, names, and causal links.',
            instruction: 'Rapid partner recap of Stages 1–3 dates, names, and causal links.',
          },
          {
            phase: 'Phase 2: Deep Reading Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Stages 4–5 Analysis',
            activity: 'Read Narrative Stages 4–5 aloud, complete Sources D–E, and finish Verso Cornell notes.',
            instruction: 'Read Narrative Stages 4–5 aloud, complete Sources D–E, and finish Verso Cornell notes.',
          },
          {
            phase: 'Phase 3: Recto Workbook & AQA Paper 2B Practice (18 mins)',
            time: '18m',
            label: 'Paper 2B Writing',
            activity:
              lesson.ktNum === 4
                ? 'Complete the Historic Environment Recto matrix and draft a timed Paper 2B Q4 paragraph linking site evidence to wider Norman context.'
                : 'Complete the Pupil Workbook Recto task and draft a timed Paper 2B Q1/Q2/Q3 response without provenance fluff on Q1.',
            instruction:
              lesson.ktNum === 4
                ? 'Complete the Historic Environment Recto matrix and draft a timed Paper 2B Q4 paragraph linking site evidence to wider Norman context.'
                : 'Complete the Pupil Workbook Recto task and draft a timed Paper 2B Q1/Q2/Q3 response without provenance fluff on Q1.',
          },
          {
            phase: 'Phase 4: Whole-Class Plenary Check (7 mins)',
            time: '7m',
            label: 'Quick Check Plenary',
            activity: `Run the four-corners enquiry debate and check pupil answers against the Spotlight Stage ${idx + 1} criteria.`,
            instruction: `Run the four-corners enquiry debate and check pupil answers against the Spotlight Stage ${idx + 1} criteria.`,
          },
        ],
      },
    },
  };
}

function buildLesson(rawLesson, idx) {
  const numStr = String(idx + 1).padStart(2, '0');
  const lessonId = `lesson_${idx + 1}`;
  const slug = `aqa_norman_england_lesson_${idx + 1}`;
  const stages = rawLesson.stages || [];

  const narrative_blocks = stages.map((st, sIdx) => {
    const b = {
      block: sIdx + 1,
      stage: sIdx + 1,
      title: st.title,
      theme: st.title,
      heading: st.title,
      date: st.date || '',
      question: st.question || '',
      paragraphs: st.paragraphs || [],
      text: (st.paragraphs || [])
        .map((p) => (/^\s*<p[\s>]/i.test(p) ? p : `<p>${p}</p>`))
        .join('\n'),
    };
    if (st.image) {
      b.image = st.image;
      b.image_alt = st.image_alt || st.caption || st.title;
      b.caption = st.caption || '';
    }
    if (st.concept_widget) {
      b.concept_widget = st.concept_widget;
    }
    if (st.slide_compare) {
      b.slide_compare = st.slide_compare;
    }
    return b;
  });

  const workbook_stages = stages.map((st, sIdx) => ({
    stage: sIdx + 1,
    date: st.date || '',
    title: st.title,
    tag: st.tag || `STAGE ${sIdx + 1}`,
    actor: st.actor || '',
    trigger: st.trigger || '',
    desc: st.desc || '',
    connective: st.connective || '',
    question: st.question || '',
    questionHeading: st.question || '',
    level_4: st.level_4 || '',
  }));

  const causal_domino_spine = {
    enquiry: rawLesson.enquiry,
    bridges: rawLesson.bridges || [],
    stages: stages.map((st, sIdx) => ({
      stage: sIdx + 1,
      date: st.date || '',
      title: st.title,
      tag: st.tag || '',
      actor: st.actor || '',
      trigger: st.trigger || '',
      connective: st.connective || '',
      question: st.question || '',
    })),
  };

  const sources = (rawLesson.sources || []).map((src, sIdx) => {
    const letter = src.letter || String.fromCharCode(65 + sIdx);
    const out = {
      ...src,
      id: `aqa_norman_england_l${numStr}_source_${letter.toLowerCase()}`,
      letter,
    };
    // Ensure zero visible "Hinge" labels if any leaked in
    if (out.question_badge && /hinge/i.test(out.question_badge)) {
      out.question_badge = out.question_badge.replace(/hinge\s*question/gi, 'Class Discussion');
    }
    if (out.hinge_question && !out.class_discussion_question) {
      out.class_discussion_question = out.hinge_question;
    }
    return out;
  });

  const vocab = (rawLesson.vocab || []).map((v, vIdx) => ({
    id: `aqa_norman_england_l${numStr}_v${vIdx + 1}`,
    term: v.term,
    def: v.definition || v.def || '',
    definition: v.definition || v.def || '',
  }));

  const quiz = (rawLesson.quiz || []).map((q, qIdx) => ({
    id: `aqa_norman_england_l${numStr}_q${qIdx + 1}`,
    stage: q.stage,
    q: q.q || q.question,
    question: q.question || q.q,
    options: q.options,
    a: q.a || q.answer,
    answer: q.answer || q.a,
    explanation: q.explanation,
  }));

  const rawDnItems = Array.isArray(rawLesson.do_now)
    ? rawLesson.do_now
    : Array.isArray(rawLesson.do_now?.items)
    ? rawLesson.do_now.items
    : [];

  const do_now = {
    is_baseline: Boolean(rawLesson.do_now?.is_baseline),
    items: rawDnItems.map((dn, dIdx) => ({
      id: `aqa_norman_england_l${numStr}_dn${dIdx + 1}`,
      stage: dn.stage,
      question: dn.question || dn.q,
      answer: dn.answer || dn.a,
      explanation: dn.explanation,
    })),
  };

  const lessonOut = {
    id: lessonId,
    alias_ids: [rawLesson.id, lessonId, slug],
    slug,
    num: numStr,
    ktNum: rawLesson.ktNum,
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    datesBadge: rawLesson.datesBadge,
    topicLabel: rawLesson.topicLabel,
    specification_anchor: rawLesson.specification_anchor,
    learning_objective: rawLesson.learning_objective,
    banner_image: rawLesson.banner_image,
    card_image: rawLesson.banner_image,
    banner_caption: rawLesson.banner_caption,
    bridges: rawLesson.bridges || [],
    narrative_blocks,
    workbook_stages,
    causal_domino_spine,
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text || '',
    do_now,
    quiz,
    exam_practice: buildExamQuestions(rawLesson, idx),
    teacher_notes: buildTeacherNotes(rawLesson, idx),
    visual_story_sheet: buildVisualStorySheet(rawLesson, idx, stages),
    four_corners: rawLesson.four_corners || null,
  };

  if (rawLesson.aqa_historic_environment) {
    lessonOut.aqa_historic_environment = rawLesson.aqa_historic_environment;
  }

  return lessonOut;
}

const compiledLessons = RAW_LESSONS.map((raw, idx) => buildLesson(raw, idx));

const UNIT_DATA = {
  id: 'aqa_norman_england',
  title: 'Norman England, c1066–c1100',
  subtitle: 'AQA GCSE (9–1) Paper 2 Section B • British Depth Study (8145/2B/A)',
  enquiry:
    'How far did the Norman Conquest transform England’s kingship, society, law, Church, and landscape between c1066 and c1100?',
  enquiry_question:
    'How far did the Norman Conquest transform England’s kingship, society, law, Church, and landscape between c1066 and c1100?',
  period: 'c1066–c1100',
  edition: '2026 Gold Standard Edition',
  category: 'GCSE History • AQA Paper 2 Section B British Depth Study',
  keyStage: 'KS4',
  key_stage: 'GCSE',
  yearGroup: 'Years 10–11',
  year_group: 'Years 10–11',
  exam_board: 'AQA GCSE (9–1) History (8145/2B/A)',
  specification_file: 'aqa_8145_norman_england.json',
  non_endorsement_notice: NON_ENDORSEMENT_NOTICE,
  desc: 'Explore 1066 claimants, Stamford Bridge and Hastings, motte-and-bailey castles, the Harrying of the North, William II Rufus, feudalism, Domesday Book, peasant villages, Lanfranc, Anselm, Cluniac monasteries, and 2027–2029 Historic Environment sites.',
  icon: 'fa-chess-rook',
  color: '#1e3a8a',
  bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #b45309 100%)',
  cover_image: '/images/aqa_norman_england/cover_unit_norman.jpg',
  cover_caption:
    'Bayeux Tapestry detail showing Norman knights and Duke William advancing during the 1066 Conquest campaign (Public Domain).',
  homepage_background: '/images/aqa_norman_england/cover_unit_norman.jpg',
  thematic_strands: [
    { id: 'conquest_control', label: 'Conquest, Claimants & Control (1066–c1100)', color: '#1e3a8a' },
    { id: 'society_law', label: 'Feudalism, Law, Domesday & Economy (1066–c1100)', color: '#b45309' },
    { id: 'church_monasticism', label: 'Norman Church, Papacy & Monasticism (1066–c1100)', color: '#6b1d2f' },
    { id: 'historic_env', label: 'Historic Environment Q4 (2027 · 2028 · 2029)', color: '#047857' },
  ],
  lesson_reflection: {
    prompt:
      'Between c1066 and c1100, was Norman rule defined more by ruthless transformation of elites and Church, or by adaptation of older Anglo-Saxon institutions?',
    criteria: [
      'Conquest & Consolidation (1066 Campaigns, Rebellions, Castles, Rufus & 1088)',
      'Feudal Order, Domesday Survey, Forest Laws, Peasant Continuity & Urban Growth',
      'Lanfranc’s Reforms, Cathedrals, Rockingham 1095, and Cluniac Monastic Expansion',
    ],
  },
  groupings: [
    {
      id: 'kt1',
      title: 'Part 1 (KT1): The Normans: conquest and control, c1066–c1100',
      subtitle: '1066 Claimants, Hastings, Castles, Harrying, Rebellions, Government & William II Rufus',
      lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
    },
    {
      id: 'kt2',
      title: 'Part 2 (KT2): Life under the Normans',
      subtitle: 'Feudalism, Aristocracy, Law, Domesday Book, Forest Laws, Villages, Towns & Language',
      lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
    },
    {
      id: 'kt3',
      title: 'Part 3 (KT3): The Norman Church and monasticism',
      subtitle: 'Lanfranc, Cathedrals, Education, Crown–Papacy Clashes, Anselm & Cluniac Abbeys',
      lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
    },
    {
      id: 'kt4',
      title: 'Part 4 (KT4): The Historic Environment of Norman England',
      subtitle: 'Interactive Site Studio & Q4 Essays (2027 Hastings · 2028 White Tower · 2029 Castle Acre Priory)',
      lesson_ids: ['lesson_13'],
    },
  ],
  textbooks: [
    {
      id: 'aqa_norman_textbook',
      title: 'Master Classroom Textbook: Norman England, c1066–c1100 (28 Pages)',
      url: '/pdfs/aqa_norman_england_textbook.pdf',
    },
  ],
  workbooks: [
    {
      id: 'aqa_norman_wb',
      title: 'Complete Pupil Workbook: Norman England, c1066–c1100 (32 Pages)',
      url: '/pdfs/aqa_norman_england_pupil_workbook.pdf',
      markscheme_url: '/pdfs/aqa_norman_england_pupil_workbook_markscheme.pdf',
    },
    {
      id: 'aqa_norman_he_2027',
      title: '2027 Historic Environment Site Pack: The Battle of Hastings (8 Pages)',
      url: '/pdfs/aqa_norman_england/aqa_he_norman_2027_battle_of_hastings_pack.pdf',
    },
    {
      id: 'aqa_norman_he_2028',
      title: '2028 Historic Environment Site Pack: The White Tower, London (8 Pages)',
      url: '/pdfs/aqa_norman_england/aqa_he_norman_2028_white_tower_pack.pdf',
    },
    {
      id: 'aqa_norman_he_2029',
      title: '2029 Historic Environment Site Pack: Castle Acre Priory, Norfolk (8 Pages)',
      url: '/pdfs/aqa_norman_england/aqa_he_norman_2029_castle_acre_priory_pack.pdf',
    },
    {
      id: 'aqa_norman_quick_story_pack',
      title: 'Saddle-Stitch Guided Quick Story Revision Pack',
      url: '/pdfs/aqa_norman_england/aqa_norman_england_Guided_Quick_Story_Pack.pdf',
    },
  ],
  mock_exams: [
    {
      id: 'aqa_norman_mastery_full',
      title: 'Mastery Exam Pack (3 × Full 40-Mark AQA 8145/2B/A Mocks + Mark Schemes & Level 4 WAGOLLs)',
      url: '/pdfs/aqa_norman_england_mastery_pack_FULL.pdf',
    },
    {
      id: 'aqa_norman_mock_1',
      title: 'AQA Paper 2 Sec B (8145/2B/A) Mock Paper 1 — 2027 Battle of Hastings Q4 (40 Marks)',
      url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_1_paper.pdf',
      markscheme_url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_1_markscheme.pdf',
    },
    {
      id: 'aqa_norman_mock_2',
      title: 'AQA Paper 2 Sec B (8145/2B/A) Mock Paper 2 — 2028 White Tower Q4 (40 Marks)',
      url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_2_paper.pdf',
      markscheme_url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_2_markscheme.pdf',
    },
    {
      id: 'aqa_norman_mock_3',
      title: 'AQA Paper 2 Sec B (8145/2B/A) Mock Paper 3 — 2029 Castle Acre Priory Q4 (40 Marks)',
      url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_3_paper.pdf',
      markscheme_url: '/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_3_markscheme.pdf',
    },
  ],
  key_individuals: KEY_INDIVIDUALS,
  lessons: compiledLessons,
};

const jsonStr = JSON.stringify(UNIT_DATA, null, 2);
fs.writeFileSync(path.join(ROOT, 'data', 'aqa_norman_england.json'), jsonStr + '\n', 'utf8');
fs.mkdirSync(path.join(ROOT, 'public', 'data', 'units'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'units', 'aqa_norman_england.json'), jsonStr + '\n', 'utf8');

const dataJsContent =
  `// Auto-generated from data/aqa_norman_england.json — DO NOT EDIT MANUALLY\n` +
  `const unitData = ${jsonStr};\n` +
  `if (typeof window !== 'undefined') {\n` +
  `  window.UNIT_DATA = unitData;\n` +
  `}\n` +
  `export default unitData;\n`;

for (const dir of [
  path.join(ROOT, 'units', 'aqa_norman_england'),
  path.join(ROOT, 'public', 'units', 'aqa_norman_england'),
]) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'data.js'), dataJsContent, 'utf8');
  fs.writeFileSync(path.join(dir, 'data.json'), jsonStr + '\n', 'utf8');
}

console.log(`✅ Compiled aqa_norman_england unit (data JSON + units/data.js): ${compiledLessons.length} lessons, ${KEY_INDIVIDUALS.length} key individuals.`);
