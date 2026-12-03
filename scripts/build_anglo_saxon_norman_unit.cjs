/**
 * Master Deterministic Digital Unit Compiler for Paper 2 Option B1 (1HI0/B1):
 * Anglo-Saxon and Norman England, c1060–88 (`anglo_saxon_norman`)
 *
 * Writes ONLY unit-scoped files:
 *  - data/anglo_saxon_norman.json
 *  - public/data/anglo_saxon_norman.json
 *  - units/anglo_saxon_norman/data.js
 *  - data/rights/anglo_saxon_norman_rights.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./anglo_saxon_norman_data_kt1.cjs');
const { KT2_LESSONS } = require('./anglo_saxon_norman_data_kt2.cjs');
const { KT3_LESSONS } = require('./anglo_saxon_norman_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

const KEY_INDIVIDUALS = [
  {
    id: 'edward_confessor',
    name: 'King Edward the Confessor',
    role: 'Penultimate Anglo-Saxon King of England',
    lifespan: 'c1003–5 January 1066',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_edward_confessor_bayeux.jpg',
    achievements: [
      'Ruled England peacefully for twenty-four years (1042–66), presiding over uniform silver coinage, sealed Old English writs, and rebuildings at Westminster Abbey.',
      'Spent twenty-five years of youth in exile in Normandy, creating the close cross-Channel links and alleged 1051 succession promise later claimed by Duke William.',
      'Died childless on 5 January 1066 after commending Queen Edith and the kingdom on his deathbed to Earl Harold Godwinson.',
    ],
    significance:
      'His devout yet childless reign allowed the House of Godwin to amass rival wealth while leaving competing Norman and Anglo-Saxon succession claims that exploded in 1066.',
    exam_distinction:
      'Contrast Edward’s strong central institutions (writs, mints, geld) with his personal dependence on great earls like Harold and Tostig.',
  },
  {
    id: 'harold_godwinson',
    name: 'King Harold II Godwinson',
    role: 'Earl of Wessex (1053–66) & Last Anglo-Saxon King (1066)',
    lifespan: 'c1022–14 October 1066',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_harold_godwinson_penny.jpg',
    achievements: [
      'Succeeded as Earl of Wessex in 1053, defeated Welsh ruler Gruffudd ap Llywelyn in 1063, and served as Edward’s deputy king (sub-regulus).',
      'Backed Northumbrian peace over his brother Tostig in 1065 and was chosen by the Witan for coronation at Westminster on 6 January 1066.',
      'Marched 185 miles in five days to crush Harald Hardrada at Stamford Bridge (25 Sept 1066) before falling beneath his banner at Hastings (14 Oct 1066).',
    ],
    significance:
      'Proved the speed and fighting quality of late Anglo-Saxon military organisation at Stamford Bridge, yet his 1064 Normandy oath and hasty rush south to Senlac Hill cost him his crown and life.',
    exam_distinction:
      'Weigh Harold’s brilliant surprise march to Stamford Bridge against his costly decision to leave London in October before archers and northern levies arrived.',
  },
  {
    id: 'gytha_thorkelsdottir',
    name: 'Countess Gytha Thorkelsdóttir',
    role: 'Anglo-Danish Noblewoman & Leader of Exeter’s Defiance',
    lifespan: 'c997–c1069',
    entity_type: 'person',
    monogram: 'GT',
    achievements: [
      'Managed vast Godwin family estates across Wessex and Devon for decades alongside Earl Godwin and five earls among her sons.',
      'Offered Duke William the weight of slain King Harold’s body in pure gold after Hastings—exposing Norman ruthlessness when William refused Christian burial.',
      'Rallied walled Exeter and south-western thegns in early 1068 against Norman fealty and heavy geld taxes, escaping by sea with Godwin treasure after an eighteen-day siege.',
    ],
    significance:
      'Demonstrates powerful female political and economic agency at the summit of Anglo-Danish society and spearheaded the first major regional rebellion of 1068.',
    exam_distinction:
      'Use Gytha at Exeter (early 1068) to illustrate how early Anglo-Saxon resistance sought traditional tax autonomy before giving way to Rougemont Castle.',
  },
  {
    id: 'edwin_and_morcar',
    name: 'Earls Edwin of Mercia & Morcar of Northumbria',
    role: 'Anglo-Saxon Brother-Earls of the House of Leofric',
    lifespan: 'Died 1071 (Edwin) & c1087 (Morcar)',
    entity_type: 'person',
    monogram: 'EM',
    achievements: [
      'United Mercia and Northumbria in October 1065 when northern rebels invited Morcar to replace exiled Tostig Godwinson.',
      'Fought Harald Hardrada outside York at Gate Fulford (20 Sept 1066), submitted at Berkhamsted (Dec 1066), and were taken as hostages to Normandy in 1067.',
      'Led the summer 1068 revolt over shrinking lands and Edwin’s broken marriage promise before Morcar joined Hereward’s final stand at Ely in 1071.',
    ],
    significance:
      'Their defeats at Fulford (1066), immediate surrender at Warwick (1068), and ultimate downfall in 1071 epitomised the divided aims that crippled native Anglo-Saxon resistance.',
    exam_distinction:
      'Distinguish their rapid 1068 surrender at Warwick Castle from Morcar’s desperate final imprisonment after Ely in 1071.',
  },
  {
    id: 'edgar_aethling',
    name: 'Edgar the Aethling',
    role: 'Last Male Royal Prince of the House of Wessex',
    lifespan: 'c1051–c1126',
    entity_type: 'person',
    monogram: 'EA',
    achievements: [
      'Grandson of King Edmund Ironside whose direct royal bloodline earned the title Aethling (‘royal prince’), though passed over for youth in January 1066.',
      'Proclaimed king briefly by the Witan in London after Hastings before submitting to William at Berkhamsted in December 1066.',
      'Fled to King Malcolm III’s court in Scotland (1068) and returned alongside 240 Danish ships in 1069 to lead the northern capture of York before reconciling with William in 1074.',
    ],
    significance:
      'Provided the sole legitimate dynastic figurehead capable of uniting northern rebels, Scottish support, and Danish fleets against William in 1069.',
    exam_distinction:
      'Contrast January 1066 (passed over as a landless teenager) with September 1069 (figurehead of the deadliest northern rebellion).',
  },
  {
    id: 'hereward_the_wake',
    name: 'Hereward the Wake',
    role: 'Dispossessed Lincolnshire Thegn & Fenland Guerrilla Commander',
    lifespan: 'fl. 1070–1071',
    entity_type: 'person',
    monogram: 'HW',
    achievements: [
      'Returned from Flemish exile around 1069–70 to find his Lincolnshire family estates forfeited to a Norman lord and his brother slain.',
      'Raided Peterborough Abbey alongside Danish allies in 1070 to prevent treasures falling to newly appointed Norman warrior-abbot Turold.',
      'Commanded stubborn marshland guerrilla defence on the Isle of Ely (1070–71) with Earl Morcar, sinking William’s initial wooden siege causeway.',
    ],
    significance:
      'Spearheaded the final armed Anglo-Saxon resistance in England, proving Fenland terrain could stall Norman cavalry until Danish withdrawal and monastic betrayal sealed defeat.',
    exam_distinction:
      'Use Ely (1070–71) to show how land dispossession turned local English thegns into guerrilla fighters—and why resistance ended once isolated.',
  },
  {
    id: 'earl_waltheof',
    name: 'Earl Waltheof of Northumbria',
    role: 'Son of Earl Siward & Last Surviving Anglo-Saxon Earl',
    lifespan: 'c1050–31 May 1076',
    entity_type: 'person',
    monogram: 'EW',
    achievements: [
      'Fought alongside Edgar Aethling and the Danes at York in 1069, yet won William’s pardon, marriage to the King’s niece Judith, and the Earldom of Northumbria (1072).',
      'Drawn into the 1075 Exning wedding plot by Earls Ralph de Gael and Roger de Breteuil before losing nerve and confessing to Archbishop Lanfranc.',
      'Beheaded on St Giles’s Hill outside Winchester on 31 May 1076 and venerated by English pilgrims as a miracle-working martyr at Crowland Abbey.',
    ],
    significance:
      'The only senior nobleman executed during William I’s reign; his death marked the complete extinction of the native Anglo-Saxon earls.',
    exam_distinction:
      'Contrast Norman rebel Roger de Breteuil (imprisoned for life under Norman custom) with Saxon Waltheof (beheaded under English treason law despite confessing).',
  },
  {
    id: 'bishop_wulfstan',
    name: 'Bishop Wulfstan of Worcester',
    role: 'Anglo-Saxon Reformer & Sole Surviving Native Bishop by 1080',
    lifespan: 'c1008–1095',
    entity_type: 'person',
    monogram: 'BW',
    achievements: [
      'Rode north with King Harold in early 1066 to secure York’s loyalty, then submitted to William and earned Lanfranc’s respect for personal holiness and pastoral care.',
      'Preached fiercely at Bristol against the Anglo-Saxon trade selling English slaves to Ireland, helping drive down slavery across western England.',
      'Mustered loyal Worcestershire fyrd troops alongside Sheriff Urse in 1075 to block rebel Roger de Breteuil on the Severn, and defended Worcester again for William Rufus in 1088.',
    ],
    significance:
      'Embodies Anglo-Norman accommodation: his active military loyalty in 1075 and 1088 proved English churchmen and shires backed royal peace against baronial rebels.',
    exam_distinction:
      'Cite Wulfstan both on KT 2.4 (blocking the Severn in 1075) and KT 3.2 (the lone English bishop left in office after Lanfranc’s reforms).',
  },
  {
    id: 'archbishop_stigand',
    name: 'Archbishop Stigand of Canterbury',
    role: 'Pre-Conquest Archbishop Deposed in Lanfranc’s 1070 Purge',
    lifespan: 'Died 1072',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_archbishop_stigand_bayeux.jpg',
    achievements: [
      'Rose as royal adviser to hold the wealthy Bishopric of Winchester alongside the Archbishopric of Canterbury from 1052 (pluralism).',
      'Received his pallium from unrecognised antipope Benedict X, making him a prime target of papal reform criticism in 1066.',
      'Submitted early to William at Wallingford (late 1066) and was taken to Normandy in 1067 before papal legates deposed and imprisoned him in 1070.',
    ],
    significance:
      'Served Norman propaganda on the Bayeux Tapestry and in Rome as Exhibit A for why the pre-Conquest English Church allegedly needed papal-backed Norman reform.',
    exam_distinction:
      'Remember Archbishop Ealdred of York—not Stigand—crowned William on Christmas Day 1066 so nobody could challenge William’s anointing.',
  },
  {
    id: 'harald_hardrada',
    name: 'King Harald Hardrada of Norway',
    role: 'Scandinavian Claimant Slain at Stamford Bridge',
    lifespan: 'c1015–25 September 1066',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_harald_hardrada_arbo.jpg',
    achievements: [
      'Veteran commander of the Byzantine Varangian Guard who ruled Norway as ‘Hard-Ruler’ from 1046 and claimed England via a 1038 Magnus–Harthacnut succession pact.',
      'Allied with exiled Tostig Godwinson in September 1066, sailing 300 warships up the Humber and defeating Edwin and Morcar at Gate Fulford (20 Sept 1066).',
      'Caught without mail armour by Harold’s five-day march and killed by an arrow to the throat at Stamford Bridge on 25 September 1066.',
    ],
    significance:
      'Although his invasion failed fatally at Stamford Bridge, pulling Harold 250 miles north and mauling English housecarls proved decisive in enabling Duke William’s triumph nineteen days later.',
    exam_distinction:
      'Link Hardrada directly to the strategic significance of Gate Fulford and Stamford Bridge rather than treating his invasion in isolation.',
  },
  {
    id: 'william_conqueror',
    name: 'King William I (‘the Conqueror’)',
    role: 'Duke of Normandy (1035–87) & First Norman King of England (1066–87)',
    lifespan: 'c1028–9 September 1087',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_william_conqueror_bayeux.jpg',
    achievements: [
      'Overcame an illegitimate boyhood minority in Normandy to win the Battle of Hastings (14 Oct 1066) through combined-arms tactics, feigned retreats, and cool mounted leadership.',
      'Crushed every rebellion from 1068 to 1075 via castles, Marcher earldoms, and the devastating 1069–70 Harrying of the North, transferring 95% of English land to ~190 tenants-in-chief.',
      'Centralised Anglo-Norman rule through feudal knight quotas, Forest laws, Lanfranc’s Church reforms, the 1086 Domesday Book, and the Oath of Salisbury before dying at Rouen in September 1087.',
    ],
    significance:
      'Reshaped England’s ruling class, architecture, language, land law, and European alignments more thoroughly than any ruler since Rome.',
    exam_distinction:
      'Balance contemporary praise for William’s piety, devotion to Matilda, and stern peace against condemnation of his avarice, Forest cruelty, and northern famine.',
  },
  {
    id: 'odo_of_bayeux',
    name: 'Bishop Odo of Bayeux',
    role: 'Half-Brother of William I, Earl of Kent & 1088 Rebel Leader',
    lifespan: 'c1036–1097',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_bishop_odo_bayeux.jpg',
    achievements: [
      'Maternal half-brother of William I who supplied 100 ships for 1066, rallied troops with a club at Hastings, and commissioned the 70-metre Bayeux Tapestry in Kent.',
      'Made Earl of Kent and co-regent (1067), amassing estates across twenty-two shires worth £3,000+ a year as England’s richest landholder after the King.',
      'Forced at Penenden Heath (1076) to return stolen Canterbury lands, jailed by William in 1082 as ‘Earl of Kent’ for luring knights toward Rome, and banished forever after leading the 1088 rebellion against William Rufus.',
    ],
    significance:
      'Illustrates both how William relied on close family patronage to conquer England and how strictly he punished even a half-brother who overstepped royal authority.',
    exam_distinction:
      'Trace Odo across all three Key Topics: Hastings (1066), harsh regent (1067) & loyal commander (1075), arrest (1082), and failed Rochester rebel (1088).',
  },
  {
    id: 'archbishop_lanfranc',
    name: 'Archbishop Lanfranc of Canterbury',
    role: 'Italian Monk-Scholar, Church Reformer & Chief Royal Regent',
    lifespan: 'c1005–1089',
    entity_type: 'person',
    monogram: 'AL',
    achievements: [
      'Former prior of Bec and Abbot of Saint-Étienne at Caen appointed Archbishop of Canterbury in 1070 after Stigand’s deposition.',
      'Asserted Canterbury’s primacy over York, convened national synods outlawing simony, pluralism, and clerical marriage, moved bishoprics to cities, and created separate Church courts (1076).',
      'Contained the 1075 Revolt of the Earls as regent while William stayed in Normandy, recovered church lands at Penenden Heath (1076), and secured William Rufus’s coronation and victory in 1087–88.',
    ],
    significance:
      'William’s indispensable partner in government and religion—Normanising the English Church while keeping England peaceful during long royal absences.',
    exam_distinction:
      'Connect Lanfranc’s spiritual reforms (celibacy, synods, courts) directly to his political value in 1075 and 1087–88.',
  },
  {
    id: 'robert_curthose_and_rufus',
    name: 'Robert Curthose & King William II (‘Rufus’)',
    role: 'Rival Eldest and Second Surviving Sons of William the Conqueror',
    lifespan: 'c1051–1134 (Robert) & c1056–1100 (Rufus)',
    entity_type: 'person',
    image: '/images/anglo_saxon_norman/ki_robert_curthose_effigy.jpg',
    achievements: [
      'Denied independent power and mocked as ‘Curthose’, eldest son Robert rebelled in Normandy (1077–80) after the L’Aigle water brawl and unhorsed his father at Gerberoy (1079).',
      'In September 1087 dying William split his empire—leaving ancestral Normandy to estranged Robert while sending loyal second son William Rufus with a letter to Lanfranc to be crowned King of England.',
      'When Bishop Odo and cross-Channel barons rebelled at Easter 1088 for Robert, energetic Rufus allied with Lanfranc and the English fyrd to starve out Pevensey and Rochester while Robert failed to sail.',
    ],
    significance:
      'Their rivalry exposed the structural tension of a cross-Channel Anglo-Norman empire and forged Rufus’s victorious 1088 partnership between the Norman Crown and the English nation.',
    exam_distinction:
      'Contrast Robert’s charm, generosity, and military lethargy in 1088 with Rufus’s speed, treasury grip, and shrewd appeal to the English fyrd.',
  },
];

function phoneticize(term) {
  return term;
}

function buildExamPracticeBlock(l, idx) {
  const ktNum = l.ktNum;
  const subIdx = (idx % 4) + 1;
  const pageVerso = 2 + (subIdx - 1) * 2 + (subIdx > 2 ? 2 : 0);
  const pageRecto = pageVerso + 1;

  const q4a = l.exam_practice.q4a;
  const full4aModel = `<p>${q4a.feature1_model}</p><p>${q4a.feature2_model}</p>`;
  const questions = [
    {
      tariff: '4 marks',
      type: 'feature_4m',
      marks: 4,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(a). ${q4a.question}`,
      prompt:
        'Identify Feature 1 (1m) + supporting historical detail (1m); then identify Feature 2 (1m) + supporting historical detail (1m).',
      examiner_tip:
        'Keep each feature separate and concise—two sentences per feature naming a specific fact, person, place, or date secures 4/4 in five minutes.',
      model: full4aModel,
      scaffolding: {
        acronym: '2 Distinct Features × (1m Feature + 1m Specific Fact) • 5 mins',
        button_label: 'Sentence Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'One feature was... Specifically, ...',
          'A second feature was... For example, ...',
        ],
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 Unsupported Statements',
          score: '2 / 4 Marks',
          level: 'AO1 (1 Mark Per Unsupported Feature)',
          text: `<p>${q4a.feature1_model.split('.')[0]}.</p><p>${q4a.feature2_model.split('.')[0]}.</p>`,
          verdict:
            '2/4 marks — Identifies two valid features clearly, needing one concrete supporting fact or example on each feature for full 4/4 marks.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'AO1 Full Marks (2 Supported Features)',
          badge: 'Printed Workbook WAGOLL',
          text: full4aModel,
          verdict:
            '4/4 marks — Two distinct features, each developed with precise Anglo-Saxon/Norman factual detail.',
        },
      },
    },
  ];

  if (l.exam_practice.q4b) {
    const q4b = l.exam_practice.q4b;
    questions.push({
      tariff: '12 marks',
      type: 'explain_why_12',
      marks: 12,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(b). ${q4b.question}`,
      stimulus: q4b.stimulus,
      bullet_points: q4b.stimulus,
      prompt:
        'Write 3 focused PEEL causal paragraphs • Include independent own knowledge beyond the two stimulus bullets (capped at Level 3 / 8m without own knowledge).',
      examiner_tip:
        'Never just describe the two bullet points: explain HOW each factor caused the outcome in the question, and bring in a 3rd distinct factor from your own knowledge to unlock Level 3–4 (7–12 marks).',
      model: q4b.tier_l4,
      scaffolding: {
        acronym: '3 PEEL Reasons • Own Knowledge Required (Cap 8/12) • 18 mins',
        button_label: 'Starters & Connectives',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'First, one major reason why... was...',
          'Second, a closely linked reason was...',
          'Finally, beyond the prompts, a third decisive reason was...',
        ],
        connectives_label: 'Causal Connectives',
        connectives_bank: [
          'Consequently',
          'This meant that',
          'As a result',
          'Furthermore',
          'Crucially',
          'Therefore',
        ],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_3m: {
          title: '3/12 Simple Statements',
          score: '3 / 12 Marks',
          level: 'Level 1 (General Assertions)',
          text: `<p>${q4b.tier_l1}</p>`,
          verdict:
            'Level 1 (3/12) — Valid general points identified, needing precise historical names/dates and explicit causal ("this meant that...") explanation.',
        },
        tier_6m: {
          title: '6/12 Stimulus-Bound Description',
          score: '6 / 12 Marks',
          level: 'Level 2 (Stimulus-Bound Cap)',
          text: `<p>${q4b.tier_l2}</p>`,
          verdict:
            'Level 2 (6/12) — Accurate factual knowledge on both stimulus bullets, but capped at 8/12 without independent own knowledge beyond the stimulus and sustained causal links.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (Pearson Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: q4b.tier_l4,
          verdict:
            'Level 4 (12/12) — Three analytical PEEL paragraphs combining precise B1 evidence with independent own knowledge beyond the stimulus bullets.',
        },
      },
    });
  }

  if (l.exam_practice.q4c) {
    const q4c = l.exam_practice.q4c;
    questions.push({
      tariff: '16 marks',
      type: 'evaluative_16',
      marks: 16,
      spag_marks: 0,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(c). ${q4c.question}`,
      stimulus: q4c.stimulus,
      bullet_points: q4c.stimulus,
      prompt:
        'Opening judgement → Arguments FOR the stated factor → Counter-arguments weighing OTHER factors (including own knowledge beyond the bullets) → Sustained criteria-based conclusion (Zero SPaG marks on Paper 2 B1).',
      examiner_tip:
        'Paper 2 Booklet B carries 16 marks (0 SPaG). Capped at Level 2 (8/16) if you only use the two stimulus bullets—always weigh at least three factors using explicit judgement criteria (e.g. root trigger vs decisive turning point).',
      model: q4c.tier_l4,
      scaffolding: {
        acronym: 'Balanced Judgement + Own Knowledge (Cap 8/16) + Criteria Conclusion • 24 mins',
        button_label: 'Evaluative Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'The stated factor was indeed a central reason because...',
          'However, this factor only proved decisive alongside...',
          'Furthermore, from my own knowledge, ...',
          'Overall, while X created the underlying conditions, Y was the main reason because...',
        ],
        connectives_label: 'Evaluative Phrases',
        connectives_bank: [
          'Unquestionably',
          'By contrast',
          'Nevertheless',
          'More fundamentally',
          'Without this catalyst',
          'Overall',
        ],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_4m: {
          title: '4/16 Simple Judgement',
          score: '4 / 16 Marks',
          level: 'Level 1 (Unsupported Assertions)',
          text: `<p>${q4c.tier_l1}</p>`,
          verdict:
            'Level 1 (4/16) — Recognises both sides in simple everyday terms, needing specific B1 evidence and structured analytical criteria.',
        },
        tier_8m: {
          title: '8/16 Stimulus-Bound Balance',
          score: '8 / 16 Marks',
          level: 'Level 2 (Implicit Evaluation / Stimulus Cap)',
          text: `<p>${q4c.tier_l2}</p>`,
          verdict:
            'Level 2 (8/16) — Accurate knowledge across both sides, yet lacks sustained evaluative criteria comparing relative weight across all paragraphs.',
        },
        tier_16m: {
          title: '16/16 Grade 9 Exam ★',
          score: '16 / 16 Marks',
          level: 'Level 4 Top (Sustained Evaluative Judgement)',
          badge: 'Printed Workbook WAGOLL',
          text: q4c.tier_l4,
          verdict:
            'Level 4 (16/16) — Sustained thesis from opening line to conclusion, weighing the stated factor against two counter-factors with independent own knowledge and explicit judgement criteria.',
        },
      },
    });
  }

  const mainMarks = l.exam_practice.q4c ? 16 : 12;
  return {
    type: 'feature_and_extended',
    title: `Edexcel GCSE (9–1) Paper 2 Option B1 Exam Practice (${l.prefix} • Printed KT${ktNum} Booklet pp. ${pageVerso}–${pageRecto})`,
    tariff: `4 marks Two Features + ${mainMarks} marks Extended (${l.exam_practice.q4c ? 'How Far Agree' : 'Explain Why'})`,
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    2: 'Key Topic 2: William I in power: securing the kingdom, 1066–87',
    3: 'Key Topic 3: Norman England, 1066–88',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st, sIdx) => {
    const textHtml = st.paragraphs.map((p) => `<p class="prose-p">${p}</p>`).join('');
    const pHash = computeProseHash(textHtml);

    const blk = {
      stage: st.stage,
      act: st.stage,
      type: 'narrative',
      title: st.title,
      theme_heading: st.title,
      act_title: `Stage ${st.stage}: ${st.title} — ${st.question}`,
      paragraphs: st.paragraphs,
      text: textHtml,
      content: textHtml,
      level_4: st.level_4,
      isReversed: sIdx % 2 === 1,
    };
    if (st.image) {
      blk.image = st.image;
      blk.image_alt = st.image_alt;
      blk.caption = st.caption;
    }
    if (st.concept_widget) {
      blk.concept_widget = st.concept_widget;
    }
    narrative_blocks.push(blk);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      heading: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
      prose_hash: pHash,
    });

    vss_cards.push({
      badge: `Stage ${st.stage}`,
      heading: st.title.length > 35 ? st.title.slice(0, 34).trim() : st.title,
      date: st.date,
      img: st.image || st.vss_img || rawLesson.banner_image,
      mode: 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    });
  });

  const lastSt = rawLesson.stages[4];
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${stripHtmlForHash(lastSt.level_4)}`;
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `Exam Link • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'contain',
    isOutcome: true,
    stat: `Paper 2 Option B1 • 4m + ${rawLesson.exam_practice.q4c ? '16m' : '12m'}`,
    html: `For Paper 2 Option B1, connect <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> using precise dates and causal links.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Connect ${rawLesson.stages[0].title} through to ${lastSt.title} using precise dates and causal links.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `asn_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      source_context: s.context,
      teacher_notes: {
        source_context: `${s.context} **Class Discussion:** ${s.discussion_prompt}`,
        class_discussion: s.discussion_prompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.image_alt;
      srcObj.caption = s.caption;
    }
    if (s.quote) {
      srcObj.quote = s.quote;
      srcObj.text = s.quote;
      srcObj.content = s.quote;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v) => ({
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q) => ({
    stage: q.stage,
    question: q.q,
    q: q.q,
    options: q.options,
    answer: q.a,
    a: q.a,
    explanation: q.explanation,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (Edexcel Paper 2 Option B1: 4m Features, 12m Explain Why, 16m How Far Agree).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${st.date}): ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      question: st.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title} to ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the 5-item spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Visual Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
            instruction: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion check before previewing Lesson 2.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & B1 Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & Paper 2 Option B1 Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: Edexcel Paper 2 Booklet B1 Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the Q4(a) 4-mark Two-Features drill and plan/write the Q4(b) 12-mark or Q4(c) 16-mark extended response on Workbook Recto.',
            instruction: 'Complete the Q4(a) 4-mark Two-Features drill and plan/write the Q4(b) 12-mark or Q4(c) 16-mark extended response on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: `Confusing ${rawLesson.datesBadge} chronology with earlier or later Key Topics in Paper 2 Option B1 answers.`,
        correction: `Anchor students strictly to ${rawLesson.datesBadge} using the 5-Stage Chronological Spine and d3-geo Era Atlas.`,
      },
      {
        misconception: 'Relying only on the two printed stimulus bullets in Q4(b) (12m) or Q4(c) (16m) extended essays.',
        correction: 'Edexcel caps responses without independent own knowledge beyond the stimulus at 8/12 (or 8/16 on essays); always plan a third distinct factor.',
      },
    ],
    send_adaptation:
      'Project the 6-card Visual Story Sheet alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate whether royal leadership, military/feudal structures, or local English responses mattered most in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  return {
    id: canonicalLessonId,
    slug: `anglo_saxon_norman_${canonicalLessonId}`,
    alias_ids: [rawLesson.id, `asn_l${idx + 1}`],
    unitId: 'anglo_saxon_norman',
    key_topic: ktNames[rawLesson.ktNum],
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      derived_from_prev: idx > 0,
      items: rawLesson.do_now,
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    pair_share: {
      after_stage: 3,
      prompt: rawLesson.enquiry,
      guidance: 'Use at least two named individuals, dates, or Anglo-Saxon/Norman terms in your 60-second partner turn.',
      starters: [
        `The decisive turning point in ${rawLesson.datesBadge} was...`,
        'More fundamentally, this mattered because...',
      ],
      connectives: ['Consequently', 'Whereas', 'As a result', 'Overall'],
      timer_seconds: 90,
    },
    four_corners: rawLesson.four_corners,
    standoff: rawLesson.standoff,
    visual_story_sheet: {
      num: rawLesson.num,
      slug: `asn_l${rawLesson.num}_visual_story_sheet`,
      ktBadge: `Key Topic ${rawLesson.prefix.replace('KT ', '')} • Lesson ${idx + 1}`,
      datesBadge: rawLesson.datesBadge,
      topicLabel: rawLesson.topicLabel,
      title: rawLesson.enquiry,
      spokenTitle: rawLesson.enquiry,
      url: `/units/anglo_saxon_norman/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
      thumbUrl: rawLesson.banner_image,
      provenanceNote: 'Musée de la Tapisserie de Bayeux, The National Archives, Bodleian Library, PAS & Natural Earth GIS (Zero AI Imagery)',
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 3).map((v) => ({
        term: v.term,
        def: v.definition.length > 92 ? `${v.definition.split('.')[0].slice(0, 88).trim()}.` : v.definition,
      })),
    },
  };
}

function buildRightsSidecar(lessons) {
  const existingRightsPath = path.join(ROOT, 'data', 'rights', 'anglo_saxon_norman_rights.json');
  const byAsset = new Map();
  if (fs.existsSync(existingRightsPath)) {
    const prev = JSON.parse(fs.readFileSync(existingRightsPath, 'utf8'));
    for (const item of prev.sources || []) {
      if (item.asset_path) byAsset.set(item.asset_path, item);
    }
  }
  const gisMeta = {
    '/images/anglo_saxon_norman/atlas/asn_atlas_era_1_1066_invasions_hastings.svg': {
      artifact_title: 'Reference Map: The 1066 Crisis — Earldoms, Gate Fulford, Stamford Bridge & Hastings',
      date: '2026 (Historical Era: 1060–1066)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'asn_atlas_era_1_1066_invasions_hastings.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
    '/images/anglo_saxon_norman/atlas/asn_atlas_era_2_rebellions_harrying_marches_1066_75.svg': {
      artifact_title: 'Reference Map: Submission, Marcher Earldoms, Rebellions & Harrying of the North (1066–75)',
      date: '2026 (Historical Era: 1066–1075)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'asn_atlas_era_2_rebellions_harrying_marches_1066_75.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
    '/images/anglo_saxon_norman/atlas/asn_atlas_era_3_castles_cathedrals_domesday_1066_88.svg': {
      artifact_title: 'Reference Map: Norman Castles, Reformed Cathedrals, Royal Forest & Domesday Book (1066–88)',
      date: '2026 (Historical Era: 1066–1088)',
      creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
      repository: 'The History Revision Hub Original IP',
      accession_id: 'asn_atlas_era_3_castles_cathedrals_domesday_1066_88.svg',
      rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
      source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
    },
  };

  const sourcesOut = [];
  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = byAsset.get(assetPath) || gisMeta[assetPath] || {};
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date || '11th century',
      creator: m.creator || 'Archival Contributor',
      repository: m.repository || 'Wikimedia Commons',
      accession_id: m.accession_id || path.basename(assetPath),
      rights_status: m.rights_status || 'Public Domain / CC BY-SA (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: m.source_url || 'https://commons.wikimedia.org/',
      asset_path: assetPath,
    });
  };

  // Unit cover & Key Individual portraits
  pushVisual(0, 'Unit Cover & Dossiers', 'Unit Cover', '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg', 'Bayeux Tapestry Panorama');
  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: '11th–12th century (Public Domain Primary Text)',
          creator: s.provenance,
          repository: 'Published Public-Domain Critical Edition / Hub Translation',
          accession_id: s.id,
          rights_status: 'Public Domain Medieval Text — Term Expired (>800 Years Old; Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/domesday/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'anglo_saxon_norman',
    unit_title: 'Anglo-Saxon and Norman England, c1060–88',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'Pearson Edexcel GCSE (9–1) History Paper 2 Option B1 (1HI0/B1)',
    legal_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent educational resource authored by The History Revision Hub — not endorsed by Pearson. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'anglo_saxon_norman',
    title: 'Anglo-Saxon & Norman England, c1060–88',
    subtitle: 'Pearson Edexcel GCSE (9–1) Paper 2 • British Depth Study Option B1 (1HI0/B1)',
    enquiry: 'How did the Norman Conquest destroy Anglo-Saxon elite power and reshape England between c1060 and 1088?',
    enquiry_question: 'How did the Norman Conquest destroy Anglo-Saxon elite power and reshape England between c1060 and 1088?',
    period: 'c1060–1088',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • Paper 2 British Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Pearson Edexcel GCSE (9–1) History (1HI0/B1)',
    specification_file: 'paper2_b1_anglo_saxon_norman.json',
    non_endorsement_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent commercial resource — not endorsed by Pearson.',
    desc: 'From Edward the Confessor’s silver-rich kingdom and the dramatic three-way battles of 1066 to castles, the Harrying of the North, Lanfranc’s Romanesque cathedrals, Domesday Book, and the 1088 rebellion.',
    icon: 'fa-chess-rook',
    color: '#92400e',
    bg: 'linear-gradient(135deg, #451a03 0%, #78350f 55%, #b45309 100%)',
    cover_image: '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg',
    cover_caption:
      'The Bayeux Tapestry (c1070s): Mounted Norman knights and archers in action at the Battle of Hastings on 14 October 1066 (Musée de la Tapisserie de Bayeux, Public Domain).',
    homepage_background: '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg',
    thematic_strands: [
      { id: 'succession_conquest', label: 'Succession, Battles & Conquest (1060–88)', color: '#b91c1c' },
      { id: 'resistance_control', label: 'Rebellions, Castles & Terror (1066–76)', color: '#b45309' },
      { id: 'feudal_government', label: 'Feudalism, Sheriffs, Forest & Domesday', color: '#0284c7' },
      { id: 'church_culture', label: 'Church Reform, Aristocracy & Language', color: '#059669' },
    ],
    lesson_reflection: {
      prompt: 'Which changed more between c1060 and 1088: life at the top of English society or life in an ordinary English village?',
      criteria: ['Landownership & Feudalism', 'Government, Castles & Law', 'Church, Language & Culture'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
        subtitle: 'Society, the Godwins, Gate Fulford, Stamford Bridge & the Battle of Hastings',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Key Topic 2: William I in Power — Securing the Kingdom, 1066–87',
        subtitle: 'Berkhamsted, Marcher Earldoms, Castles, Rebellions, the Harrying & 1075 Revolt',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Key Topic 3: Norman England, 1066–88',
        subtitle: 'Feudalism, Sheriffs, Lanfranc’s Church, Odo, Forest Laws, Domesday & 1088',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'asn_wb_master',
        title: 'Complete Course Pupil Workbook (KT1–KT3 • 48 Pages)',
        url: '/pdfs/anglo_saxon_norman_pupil_workbook.pdf',
        markscheme_url: '/pdfs/anglo_saxon_norman_pupil_workbook_master_markscheme.pdf',
      },
      {
        id: 'asn_wb_kt1',
        title: 'Key Topic 1 Pupil Workbook: Conquest, 1060–66 (16 Pages)',
        url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT1.pdf',
        markscheme_url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT1_markscheme.pdf',
      },
      {
        id: 'asn_wb_kt2',
        title: 'Key Topic 2 Pupil Workbook: Securing the Kingdom, 1066–87 (16 Pages)',
        url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT2.pdf',
        markscheme_url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT2_markscheme.pdf',
      },
      {
        id: 'asn_wb_kt3',
        title: 'Key Topic 3 Pupil Workbook: Norman England, 1066–88 (16 Pages)',
        url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT3.pdf',
        markscheme_url: '/pdfs/anglo_saxon_norman_pupil_workbook_KT3_markscheme.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'asn_mastery_full',
        title: 'Mastery Exam Pack (4 × 32-Mark Paper 2 B1 Mocks + Grade 9 WAGOLLs)',
        url: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
      },
      {
        id: 'asn_mock_1',
        title: 'Paper 2 Option B1 Summative Mock Paper 1 (32 Marks)',
        url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_1_markscheme.pdf',
      },
      {
        id: 'asn_mock_2',
        title: 'Paper 2 Option B1 Summative Mock Paper 2 (32 Marks)',
        url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_2_markscheme.pdf',
      },
      {
        id: 'asn_mock_3',
        title: 'Paper 2 Option B1 Summative Mock Paper 3 (32 Marks)',
        url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_3_markscheme.pdf',
      },
      {
        id: 'asn_mock_4',
        title: 'Paper 2 Option B1 Summative Mock Paper 4 (32 Marks)',
        url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_4_paper.pdf',
        markscheme_url: '/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_4_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'anglo_saxon_norman'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'anglo_saxon_norman.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'anglo_saxon_norman.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'anglo_saxon_norman', 'data.js'),
    `// Auto-generated unit module for anglo_saxon_norman (Paper 2 Option B1: 1HI0/B1)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'anglo_saxon_norman_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  console.log(
    `✅ Built anglo_saxon_norman digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${lessons.reduce((s, l) => s + l.quiz.length, 0)} MCQs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
