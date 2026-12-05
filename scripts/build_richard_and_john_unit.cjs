/**
 * Master Deterministic Digital Unit Compiler for Paper 2 Option B2 (1HI0/B2):
 * The reigns of King Richard I and King John, 1189–1216 (`richard_and_john`)
 *
 * Writes unit-scoped files and synchronises Master Rights Database:
 *  - data/richard_and_john.json
 *  - public/data/richard_and_john.json
 *  - units/richard_and_john/data.js
 *  - data/rights/richard_and_john_rights.json
 *  - scripts/master_rights_database.json (units.richard_and_john)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./richard_and_john_data_kt1.cjs');
const { KT2_LESSONS } = require('./richard_and_john_data_kt2.cjs');
const { KT3_LESSONS } = require('./richard_and_john_data_kt3.cjs');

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

// 16 Multi-Perspective Key Individuals (8 Audited Tomb/Portrait Plates + 8 Wax-Seal Monograms)
const KEY_INDIVIDUALS = [
  {
    id: 'richard_i',
    name: 'King Richard I (‘Lionheart’)',
    role: 'Angevin King of England, Duke of Normandy & Count of Anjou (1189–99)',
    lifespan: '8 September 1157–6 April 1199',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_richard_i_effigy.jpg',
    achievements: [
      'Crowned at Westminster on 3 September 1189 after raising rapid funds via offices, charters, and Scotland’s quitclaim, spending barely six months inside England over ten years.',
      'Led England’s Third Crusade fleet, conquered Cyprus in May 1191, captured Acre alongside Philip II, crushed Saladin’s cavalry at Arsuf (September 1191), and negotiated the 1192 Treaty of Jaffa.',
      'Endured German captivity under Emperor Henry VI (1192–94) before reclaiming Normandy fortress by fortress and building Chateau Gaillard in 1196–98 until a crossbow bolt at Châlus ended his life.',
    ],
    significance:
      'Personified medieval chivalric kingship and brilliant military engineering, yet his long absences and massive ransom strained English taxation and fostered violent rivalries back home.',
    exam_distinction:
      'Contrast Richard’s absenteeism and heavy 1189/1194 tax demands with his unmatched skill in trusting loyal ministers like Hubert Walter to govern England smoothly.',
  },
  {
    id: 'king_john',
    name: 'King John (‘Lackland’)',
    role: 'Angevin King of England & Lord of Ireland (1199–1216)',
    lifespan: '24 December 1166–18/19 October 1216',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_king_john_effigy.jpg',
    achievements: [
      'Rebelled against Richard’s ministers in 1193–94 before securing England and Normandy in 1199, yet ruined Angevin unity through Isabella of Angoulême’s 1200 marriage and Prince Arthur’s 1203 murder.',
      'Lost Normandy when Chateau Gaillard and Rouen fell in 1204, forcing him back inside England permanently where he modernised royal Chancery records, customs tolls, and Short Cross silver coin.',
      'Defied Pope Innocent III through the 1208–13 Interdict before bowing at Dover (1213), suffered crushing defeat at Bouvines (1214), sealed Magna Carta at Runnymede (June 1215), and died at Newark amid civil war.',
    ],
    significance:
      'An energetic, suspicious administrator whose loss of Normandy, arbitrary cruelty, and heavy taxes turned feudal monarchy into an existential baronial crisis resolved only after his death.',
    exam_distinction:
      'Avoid simple ‘bad king’ clichés: pair John’s administrative alertness and Rochester siege skill against his fatal inability to inspire personal noble trust.',
  },
  {
    id: 'eleanor_of_aquitaine',
    name: 'Queen Eleanor of Aquitaine',
    role: 'Duchess of Aquitaine, Queen Mother & Royal Crisis Anchor (1189–1204)',
    lifespan: 'c1122–1 April 1204',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_eleanor_aquitaine_effigy.jpg',
    achievements: [
      'Freed from Henry II’s captivity in July 1189, immediately toured England securing oaths for Richard I, pardoned prisoners, and governed the realm steadily while Richard prepared to sail east.',
      'Crossed the wintry Alps at age seventy in 1191 carrying Berengaria of Navarre to Sicily, then thwarted Prince John’s 1193 treachery before carrying Richard’s German ransom personally across Europe.',
      'At nearly eighty in 1199–1202, rallied Aquitaine to John’s succession and withstood Prince Arthur’s siege at Mirebeau until John rescued her in 1202.',
    ],
    significance:
      'Served as the indispensable political glue holding the scattered Angevin Empire together for fifteen turbulent years across two sons’ reigns.',
    exam_distinction:
      'Cite Eleanor in both KT1 (1189 loyalty tour) and KT2 (ransom collection & 1193–94 crisis defence against John and Philip II).',
  },
  {
    id: 'philip_ii_augustus',
    name: 'King Philip II Augustus of France',
    role: 'Capetian King of France & Master Strategist Against Angevin Power (1180–1223)',
    lifespan: '21 August 1165–14 July 1223',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_philip_ii_augustus.jpg',
    achievements: [
      'Joined Richard I at Vézelay and the Siege of Acre in 1191 before sailing home angrily to exploit Richard’s German captivity alongside Prince John.',
      'Checked by Richard along the Seine between 1194 and 1199, yet patiently doubled Capetian treasury incomes and prepared superior siege artillery.',
      'Seized the legal opening of John’s 1200 Lusignan quarrel and Prince Arthur’s 1203 murder to storm Chateau Gaillard and conquer Normandy in 1204—then sealed Capetian supremacy at Bouvines (1214).',
    ],
    significance:
      'By dismantling the continental Angevin Empire in 1204 and crushing John’s allies at Bouvines, Philip II trapped John inside England and directly set up Magna Carta.',
    exam_distinction:
      'Balance Philip II’s patient Capetian finances and town diplomacy against King John’s military errors when judging why Normandy fell in 1204.',
  },
  {
    id: 'saladin',
    name: 'Sultan Saladin (Salah al-Din Yusuf)',
    role: 'Ayyubid Sultan of Egypt and Syria & Defender of Jerusalem',
    lifespan: '1137–4 March 1193',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_saladin_portrait.jpg',
    achievements: [
      'United fractious Muslim emirates across Egypt and Syria before shattering the Crusader army at Hattin (July 1187), capturing the True Cross and retaking Jerusalem in October 1187.',
      'Withstood the two-year Siege of Acre and kept his vast coalition intact in southern Palestine despite fierce defeat by Richard I at Arsuf (1191) and Jaffa (1192).',
      'Outlasted Crusader manpower by destroying coastal fortresses like Ascalon, forcing Richard to accept the September 1192 Treaty of Jaffa keeping Jerusalem under Muslim rule.',
    ],
    significance:
      'Challenged Christian chroniclers’ prejudices through chivalric courtesy and medical gifts while proving strategically that a distant sea-borne crusade could not hold Jerusalem.',
    exam_distinction:
      'Use Saladin’s scorched-earth containment and water-line strategy at Jaffa to explain why Arsuf never delivered Jerusalem.',
  },
  {
    id: 'innocent_iii',
    name: 'Pope Innocent III',
    role: 'Supreme Pontiff of Western Christendom & England’s Feudal Overlord (1198–1216)',
    lifespan: 'c1160–16 July 1216',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_pope_innocent_iii.jpg',
    achievements: [
      'Rejected both rival Canterbury candidates in 1207 and consecrated English theologian Stephen Langton, demanding John respect Church autonomy.',
      'Punished royal defiance by laying the 1208–13 Interdict across England and excommunicating John in 1209 until Dover submission turned England into a papal fief paying 1,000 marks yearly.',
      'Halted Philip II’s 1213 invasion plan—then faithfully defended his royal vassal in August 1215 by issuing Bull Etsi karissimus to annul Magna Carta.',
    ],
    significance:
      'Demonstrated the peak political reach of the medieval Papacy: humiliating John into submission yet triggering the Barons’ War by voiding Runnymede’s charter.',
    exam_distinction:
      'Trace the ironic reversal from 1208 (Rome attacking John) to 1215 (Rome protecting John and condemning the barons).',
  },
  {
    id: 'william_marshal',
    name: 'William Marshal (Earl of Pembroke)',
    role: 'Tournament Champion, Royal Counsellor & Protector of England (1216–19)',
    lifespan: 'c1147–14 May 1219',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_william_marshal_effigy.jpg',
    achievements: [
      'Served four Angevin rulers with unmatched knightly honour—even holding estates in both Normandy and England before serving steadily as an anchor during John’s stormy 1215 crisis.',
      'Accepted leadership as elderly Rector (‘Protector’) of the nine-year-old boy-king Henry III in October 1216 when Prince Louis held two-thirds of the baronage.',
      'Shrewdly reissued a revised Magna Carta at Bristol (November 1216), won the Battle of Lincoln (May 1217), and healed the realm through merciful peace terms.',
    ],
    significance:
      'Saved the Plantagenet dynasty from French conquest in 1216–17 by pairing battle courage at age seventy with statesmanship that split moderate barons away from Louis.',
    exam_distinction:
      'Contrast Marshal’s unifying 1216 Bristol Magna Carta reissue against John’s stubborn betrayal of Runnymede a year earlier.',
  },
  {
    id: 'hubert_walter',
    name: 'Archbishop Hubert Walter',
    role: 'Archbishop of Canterbury, Chief Justiciar & Lord Chancellor (1193–1205)',
    lifespan: 'c1160–13 July 1205',
    entity_type: 'person',
    image: '/images/richard_and_john/ki_hubert_walter_tomb.jpg',
    achievements: [
      'Fought beside Richard I at Acre, negotiated with Saladin, and organised the return home of surviving English crusaders in 1192–93.',
      'Crushed Prince John’s 1193–94 revolt, gathered Richard’s vast 100,000-mark ransom, and introduced the 1194 Archae Jewish debt chests, Knights of the Shire keepers of the peace, and Pipe/Chancery reforms.',
      'Served loyally as John’s Chancellor until dying in July 1205—whose vacant Canterbury seat instantly ignited John’s quarrel with Innocent III.',
    ],
    significance:
      'Proved England’s royal administration worked brilliantly without the king present whenever fair, professional administrators held the levers.',
    exam_distinction:
      'Anchor Hubert Walter’s 1194–98 innovations directly to KT1.3 (administration) and KT3.1 (the Canterbury vacancy upon his 1205 death).',
  },
  {
    id: 'geoffrey_fitz_peter',
    name: 'Geoffrey fitz Peter (Earl of Essex)',
    role: 'Chief Justiciar of England Under Richard I & King John (1198–1213)',
    lifespan: 'c1162–14 October 1213',
    entity_type: 'person',
    monogram: 'GF',
    achievements: [
      'Trained under Henry II’s royal judges before replacing Hubert Walter as Chief Justiciar in 1198—governing day-to-day English justice across sixteen tense years.',
      'Maintained regular eyre courts, Pipe Roll audits, and sheriffs’ collections while restraining John’s worst extortion through careful legal counsel.',
      'When Geoffrey died in October 1213 and John replaced him with Poitevin Bishop Peter des Roches, English barons felt their last native shield inside court had vanished.',
    ],
    significance:
      'Embodied stable native Angevin governance until his 1213 death—which terrified John into thinking he finally stood free of baronial restraint.',
    exam_distinction:
      'Remember John’s reported relief in 1213 (“Now I am truly King and Lord of England!”) as evidence of how strongly Geoffrey fitz Peter had checked royal impulses.',
  },
  {
    id: 'benedict_of_york',
    name: 'Benedict of York & England’s Jewish Communities',
    role: 'Jewish Financiers & Crown Wards (London, York, Lincoln & Norwich)',
    lifespan: 'Community Presence 1189–1216',
    entity_type: 'group',
    monogram: 'BY',
    achievements: [
      'Built vital urban credit networks from stone town houses like Jew’s House in Lincoln, funding abbeys, castles, and indebted baronial families.',
      'Targeted during the 1189 Westminster coronation riot—where Benedict suffered forced baptism before winning Richard’s permission to return to Judaism—and the March 1190 York Castle massacre of ~150 Jews.',
      'Regulated tightly after 1194 inside sealed Archae chests so the Exchequer taxed Jewish loans continuously, culminating in John’s cruel 66,000-mark 1210 Bristol Tallage.',
    ],
    significance:
      'Reveal both economic dependence and lethal vulnerability: legally barred from land and guilds, Jewish families sat trapped between angry debtors and a greedy Crown.',
    exam_distinction:
      'Always link antisemitic religious violence in 1189–90 with indebted knights destroying loan deeds and royal exploitation via the 1194 Archae and 1210 Bristol Tallage.',
  },
  {
    id: 'baldwin_of_canterbury',
    name: 'Archbishop Baldwin & Ordinary English Crusaders',
    role: 'Cistercian Preacher, English Archers, Sailors, Sappers & Camp Women',
    lifespan: 'Crusade Recruitment & Campaign, 1188–92',
    entity_type: 'group',
    monogram: 'BC',
    achievements: [
      'Archbishop Baldwin toured Wales and England with Gerald of Wales in 1188, drawing 3,000 vows through emotional cross-preaching before dying of fever in the Siege of Acre (1190).',
      'Backed England’s 100-ship fleet with working Cinque Ports mariners, crossbowmen, specialist mining sappers, and faithful camp laundresses who kept worn troops healthy.',
      'Paid heavy social costs back home through the 1188 Saladin Tithe and family separation across three-year Mediterranean voyages.',
    ],
    significance:
      'Correct the knight-only myth of the Third Crusade: preaching enthusiasm, coastal shipping, skilled sappers, and camp women drove England’s military machine.',
    exam_distinction:
      'Pair Baldwin’s 1188 preaching tour (religion) directly with working sailors, miners, and laundresses (composition of the army) in KT2.1 answers.',
  },
  {
    id: 'roger_de_lacy',
    name: 'Constable Roger de Lacy',
    role: 'Royalist Defender of Chateau Gaillard (1203–1204)',
    lifespan: 'c1170–1211',
    entity_type: 'person',
    monogram: 'RL',
    achievements: [
      'Entrusted with defending Richard I’s pride—Chateau Gaillard on the Seine cliffs—against King Philip II’s siege army across the bitter winter of 1203–04.',
      'Sustained morale for six relentless months even after King John bungled the late-1203 Seine relief attempt and sailed away across the Channel forever.',
      'Held the inner bailey heroically until French climbers slipped through a chapel latrine chute on 6 March 1204, earning honourable parole from admiring Philip II.',
    ],
    significance:
      'Demonstrated that Chateau Gaillard was structurally brilliant—and proved its fall stemmed from John’s strategic abandonment rather than weak engineering.',
    exam_distinction:
      'Cite Roger de Lacy’s six-month hold alongside the winter civilian expulsion tragedy to evaluate John’s responsibility for losing Normandy.',
  },
  {
    id: 'stephen_langton',
    name: 'Archbishop Stephen Langton',
    role: 'Paris Scholar, Archbishop of Canterbury (1207–28) & Magna Carta Mediator',
    lifespan: 'c1150–9 July 1228',
    entity_type: 'person',
    monogram: 'SL',
    achievements: [
      'Renowned Lincolnshire biblical scholar consecrated at Viterbo by Pope Innocent III in 1207, inadvertently sparking the five-year English Interdict.',
      'Returned joyfully in 1213 and uncovered Henry I’s old 1100 Coronation Charter, urging angry northern barons to demand lawful written liberties rather than endless bloodshed.',
      'Mediated patiently at Runnymede in June 1215 before suffering papal suspension later that autumn for refusing to excommunicate English reformers.',
    ],
    significance:
      'Transformed raw baronial debt grievances into an enduring constitutional language linking Church freedom, fair trial, and royal submission to the law.',
    exam_distinction:
      'Show how Langton bridged KT3.1 (victim of royal exclusion) and KT3.3 (architect of constructive compromise at Runnymede).',
  },
  {
    id: 'robert_fitzwalter',
    name: 'Robert FitzWalter (‘Marshal of the Army of God’)',
    role: 'East Anglian Rebel Leader & Clause 61 Enforcer (1212–17)',
    lifespan: 'c1180–9 December 1235',
    entity_type: 'person',
    monogram: 'RF',
    achievements: [
      'Conspired with Eustace de Vesci in the August 1212 Welsh assassination plot before fleeing to France and watching John demolish his London Baynard’s Castle.',
      'Accepted pardoned return in 1213, only to lead rebel barons’ refusal of John’s post-Bouvines three-mark scutage in late 1214.',
      'Commanded the Army of God during the May 1215 march on London, sat among the twenty-five Magna Carta enforcers, and later invited Prince Louis to London.',
    ],
    significance:
      'Reveals the personal vendettas, heavy debts, and aristocratic pride driving England’s hardline baronial opposition alongside Langton’s legal ideals.',
    exam_distinction:
      'Use FitzWalter to weigh genuine constitutional grievance against personal baronial resentment and self-interest.',
  },
  {
    id: 'nicola_de_la_haye',
    name: 'Nicola de la Haye (Castellan of Lincoln)',
    role: 'Hereditary Castellan, Royal Sheriff of Lincolnshire & Defender of Lincoln (1216–17)',
    lifespan: 'c1150–1230',
    entity_type: 'person',
    monogram: 'NH',
    achievements: [
      'Inherited custodianship of vital Lincoln Castle in northern England, serving Richard I loyally during the 1191 Longchamp crisis and earning rare royal trust under King John.',
      'Appointed Sheriff of Lincolnshire by John in October 1216 during the darkest hour of Prince Louis’s invasion while eastern towns fell around her.',
      'In her late sixties, stubbornly defended Lincoln Castle against rebel forces and French knights through winter 1216 until William Marshal’s May 1217 relief shattered the besiegers.',
    ],
    significance:
      'Proved medieval aristocratic women could command royal fortresses, uphold shire law, and preserve an endangered boy-king’s northern lifeline at decisive moments.',
    exam_distinction:
      'Highlight Nicola de la Haye alongside Hubert de Burgh (Dover) to explain why Prince Louis never conquered all England despite holding London.',
  },
  {
    id: 'prince_louis',
    name: 'Prince Louis of France (Later King Louis VIII)',
    role: 'Capetian Claimant & Invader of England (1216–17)',
    lifespan: '5 September 1187–8 November 1226',
    entity_type: 'person',
    monogram: 'PL',
    achievements: [
      'Checked King John’s Poitou advance outside La Roche-aux-Moines in July 1214 weeks before his father’s crushing victory at Bouvines.',
      'Invited by English rebel barons to depose John; landed unhindered on Thanet in May 1216, entered St Paul’s Cathedral, and accepted homage from London and two-thirds of English earls.',
      'Lost momentum once John died in October 1216 and William Marshal reissued Magna Carta, departing peacefully in 1217 after defeats at Lincoln and Sandwich.',
    ],
    significance:
      'Nearly ended Plantagenet rule in England—proving how catastrophically civil war and John’s tyranny opened the door to French conquest.',
    exam_distinction:
      'Explain why Louis’s triumphant May–September 1216 advance unravelled so rapidly once John died and Marshal offered the November 1216 charter.',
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
      type: 'feature_4',
      marks: 4,
      spag_marks: 0,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(a). ${q4a.question}`,
      prompt: 'Identify Feature 1 + supporting historical detail (2 marks), then Feature 2 + supporting historical detail (2 marks). Keep it concise (~5 mins).',
      examiner_tip: 'Edexcel Paper 2 Option B2: Give two clearly separated features with accurate 1189–1216 factual support—never repeat the same point twice.',
      model: full4aModel,
      scaffolding: {
        acronym: '2 Distinct Features + Specific Detail • 5 mins',
        button_label: 'Feature Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: ['One key feature was...', 'In addition, another important feature was...'],
        connectives_label: 'Descriptive Connectives',
        connectives_bank: ['For instance', 'Specifically', 'Furthermore', 'Consequently'],
        vocab_bank: l.vocab.slice(0, 6).map((v) => v.term),
      },
      model_tiers: {
        tier_2m: {
          title: '2/4 General Features',
          score: '2 / 4 Marks',
          level: 'Level 1 (Simple Statements)',
          text: '<p>One feature was a clear pattern or method. A second feature was how people responded at the time.</p>',
          verdict: 'Level 1 (2/4) — Features named too vaguely; add explicit medieval names, institutions, sums, or dates.',
        },
        tier_4m: {
          title: '4/4 Full Marks ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (Pearson Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: full4aModel,
          verdict: 'Level 2 (4/4) — Two valid, distinct Option B2 features each securely backed by precise historical knowledge.',
        },
      },
    },
  ];

  if (l.exam_practice.q4b) {
    const q4b = l.exam_practice.q4b;
    questions.push({
      tariff: '12 marks',
      type: 'explain_12',
      marks: 12,
      spag_marks: 0,
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (KT${ktNum} Booklet)`,
      question: `4(b). ${q4b.question}`,
      stimulus: q4b.stimulus,
      bullet_points: q4b.stimulus,
      prompt:
        'Write 3 analytical paragraphs covering both stimulus bullets PLUS a third point from your own knowledge (mandatory to unlock Level 3/4 above 8/12).',
      examiner_tip:
        'Edexcel caps essays using ONLY the two printed stimulus bullets at Level 2 (max 8/12). Always introduce an independent third factor cleanly.',
      model: q4b.tier_l4,
      scaffolding: {
        acronym: 'PEEL × 3 + Independent Own Knowledge (Cap 8/12) • 18 mins',
        button_label: 'Analytical Starters',
        acronym_title: '',
        guidance: '',
        sentence_starters: [
          'Firstly, a major reason was...',
          'This led directly to...',
          'In addition, another factor from my own knowledge was...',
          'Ultimately, these developments combined to...',
        ],
        connectives_label: 'Causal Connectives',
        connectives_bank: ['Consequently', 'As a direct result', 'Furthermore', 'This accelerated'],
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
            'Level 4 (12/12) — Three analytical PEEL paragraphs combining precise Option B2 evidence with independent own knowledge beyond the stimulus bullets.',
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
        'Opening judgement → Arguments FOR the stated factor → Counter-arguments weighing OTHER factors (including own knowledge beyond the bullets) → Sustained criteria-based conclusion (Zero SPaG marks on Paper 2 B2).',
      examiner_tip:
        'Paper 2 Booklet B carries 16 marks (0 SPaG). Capped at Level 2 (8/16) if you only use the two stimulus bullets—always weigh at least three factors using explicit judgement criteria (e.g. underlying cause vs immediate trigger).',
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
        connectives_bank: ['Unquestionably', 'By contrast', 'Nevertheless', 'More fundamentally', 'Without this catalyst', 'Overall'],
        vocab_bank: l.vocab.map((v) => v.term),
      },
      model_tiers: {
        tier_4m: {
          title: '4/16 Simple Judgement',
          score: '4 / 16 Marks',
          level: 'Level 1 (Unsupported Assertions)',
          text: `<p>${q4c.tier_l1}</p>`,
          verdict:
            'Level 1 (4/16) — Recognises both sides in simple everyday terms, needing specific Option B2 evidence and structured analytical criteria.',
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
            'Level 4 (16/16) — Sustained thesis from opening line to conclusion, weighing the stated factor against counter-factors with independent own knowledge and explicit judgement criteria.',
        },
      },
    });
  }

  const mainMarks = l.exam_practice.q4c ? 16 : 12;
  return {
    type: 'feature_and_extended',
    title: `Edexcel GCSE (9–1) Paper 2 Option B2 Exam Practice (${l.prefix} • Printed KT${ktNum} Booklet pp. ${pageVerso}–${pageRecto})`,
    tariff: `4 marks Two Features + ${mainMarks} marks Extended (${l.exam_practice.q4c ? 'How Far Agree' : 'Explain Why'})`,
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Key Topic 1: Life and government in England, 1189–1216',
    2: 'Key Topic 2: Involvements overseas, 1189–1204',
    3: 'Key Topic 3: King John’s downfall, 1205–16',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];
  const usedVssImages = new Set([rawLesson.banner_image]);
  const reservedStageImages = new Set(rawLesson.stages.map((s) => s.image).filter(Boolean));
  const vssFallbackPool = [
    ...rawLesson.sources.map((s) => s.image).filter(Boolean),
    '/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg',
    '/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg',
    '/images/richard_and_john/atlas/rj_atlas_era_3_interdict_barons_war_1205_16.svg',
    '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
    '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg',
    '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg',
  ];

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

    let cardImg = st.image || st.vss_img || '';
    if (!cardImg || usedVssImages.has(cardImg)) {
      cardImg =
        vssFallbackPool.find((cand) => cand && !usedVssImages.has(cand) && !reservedStageImages.has(cand)) ||
        vssFallbackPool.find((cand) => cand && !usedVssImages.has(cand)) ||
        rawLesson.banner_image;
    }
    usedVssImages.add(cardImg);

    vss_cards.push({
      badge: `Stage ${st.stage}`,
      heading: st.title.length > 35 ? st.title.slice(0, 34).trim() : st.title,
      date: st.date,
      img: cardImg,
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
    stat: `Paper 2 Option B2 • 4m + ${rawLesson.exam_practice.q4c ? '16m' : '12m'}`,
    html: `For Paper 2 Option B2, connect <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> using precise dates and causal links.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Connect ${rawLesson.stages[0].title} through to ${lastSt.title} using precise dates and causal links.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `rj_l${idx + 1}_source_${s.letter.toLowerCase()}`,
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
        source_context: `${s.context} Class Discussion: ${s.discussion_prompt}`,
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
    curriculum_link: `${rawLesson.specification_anchor} (Edexcel Paper 2 Option B2: 4m Features, 12m Explain Why, 16m How Far Agree).`,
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
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Visual Story Sheet, d3-geo Era Atlas, and interactive Concept Widget Stepper.`,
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
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & B2 Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & Paper 2 Option B2 Exam Practice`,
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
            phase: 'Phase 3: Edexcel Paper 2 Booklet B2 Exam Practice (20 mins)',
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
        misconception: `Confusing ${rawLesson.datesBadge} chronology with earlier Angevin rule (Henry II before 1189) or later Henry III baronial wars after 1217 in Paper 2 Option B2 answers.`,
        correction: `Anchor students strictly within 1189–1216 (${rawLesson.datesBadge}) using the 5-Stage Chronological Spine and d3-geo Era Atlas.`,
      },
      {
        misconception: 'Relying only on the two printed stimulus bullets in Q4(b) (12m) or Q4(c) (16m) extended essays.',
        correction: 'Edexcel caps responses without independent own knowledge beyond the stimulus at 8/12 (or 8/16 on essays); always plan a third distinct factor.',
      },
    ],
    send_adaptation:
      'Project the 6-card Visual Story Sheet alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate whether Richard I’s absence, King John’s personal character, or wider feudal/economic pressures mattered most in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const kiMatch = KEY_INDIVIDUALS.find((k) => k.id === rawLesson.key_individual_id) || KEY_INDIVIDUALS[0];
  const tasks = [
    {
      type: 'workbook_verso',
      title: 'Verso: 5-Stage Chronological Spine',
      desc: 'Trace Stages 1–5 causal turning points using paragraph evidence ([1.1]–[5.2]).',
    },
    {
      type: 'workbook_recto',
      title: `Recto: ${rawLesson.tasks?.recto_focus || 'Source & Paper 2B Enquiry'}`,
      desc: `Apply historical thinking and complete ${rawLesson.tasks?.exam_focus || 'Paper 2B Practice'} (${rawLesson.exam_practice?.q4c ? '4m + 16m' : '4m + 12m'}).`,
    },
  ];

  return {
    id: canonicalLessonId,
    slug: `richard_and_john_${canonicalLessonId}`,
    alias_ids: [rawLesson.id, `rj_l${idx + 1}`],
    unitId: 'richard_and_john',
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
    key_individual_id: rawLesson.key_individual_id,
    key_individual: kiMatch,
    recto_graphic: rawLesson.recto_graphic,
    tasks,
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
      guidance: 'Use at least two named Angevin individuals, dates, or feudal/legal terms in your 60-second partner turn.',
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
      slug: `rj_l${rawLesson.num}_visual_story_sheet`,
      ktBadge: `Key Topic ${rawLesson.prefix.replace('KT ', '')} • Lesson ${idx + 1}`,
      datesBadge: rawLesson.datesBadge,
      topicLabel: rawLesson.topicLabel,
      title: rawLesson.enquiry,
      spokenTitle: rawLesson.enquiry,
      url: `/units/richard_and_john/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
      thumbUrl: rawLesson.banner_image,
      provenanceNote: 'British Library, National Archives, Musée Condé, Fontevraud Abbey, Historic England & Natural Earth GIS (Zero AI Imagery)',
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 3).map((v) => {
        const firstSent = String(v.definition || '').split(/\.\s+/)[0].replace(/\.$/, '').trim();
        return {
          term: v.term,
          def: `${firstSent}.`,
        };
      }),
    },
  };
}

// Embedded Provenance Lookup for All 74 Visual Assets (71 Archival JPEGs + 3 Hub GIS SVGs)
const PROVENANCE_BY_ASSET = {
  '/images/richard_and_john/unit_cover_richard_john_ms.jpg': {
    artifact_title: 'Illuminated Portrait Miniature of King John of England (Historia Anglorum)',
    date: 'c. 1250–1259',
    creator: 'Matthew Paris (c. 1200–1259)',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Royal MS 14 C. VII, fol. 9r',
    rights_status: 'Public Domain (13th-Century Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:BL_MS_Royal_14_C_VII_f.9.jpg',
  },
  '/images/richard_and_john/kt1_cover_three_estates_ms.jpg': {
    artifact_title: 'Medieval Illuminated Miniature Depicting Cleric, Knight, and Peasant Labourer (The Three Estates)',
    date: 'c. 13th century',
    creator: 'French-Anglo Illuminated Workshop (Li Livres dou Sante)',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Sloane MS 2435, fol. 85r',
    rights_status: 'Public Domain (13th-Century Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Cleric,_Knight,_and_Workman_representing_the_Three_Classes.jpg',
  },
  '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg': {
    artifact_title: 'Limestone Cliff Ruin of Chateau Gaillard Overlooking the River Seine at Les Andelys',
    date: '1196–1198 (photographed 2019)',
    creator: 'Zairon / Wikimedia Commons',
    repository: 'Les Andelys, Normandy / Wikimedia Commons',
    accession_id: 'File:Les Andelys Château Gaillard 08.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Les_Andelys_Ch%C3%A2teau_Gaillard_08.jpg',
  },
  '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg': {
    artifact_title: 'Original 1215 Latin Sheepskin Parchment Charter of Magna Carta',
    date: 'June 1215',
    creator: 'Royal Chancery of King John & Runnymede Barons',
    repository: 'British Library Digital Collections / Wikimedia Commons',
    accession_id: 'BL Cotton MS Augustus II.106',
    rights_status: 'Public Domain (Original 1215 Parchment Charter — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Magna_Carta_(British_Library_Cotton_MS_Augustus_II.106).jpg',
  },
  '/images/richard_and_john/ki_richard_i_effigy.jpg': {
    artifact_title: 'Limestone Tomb Effigy (Gisant) of King Richard I at Fontevraud Abbey',
    date: 'c. 1199–1204 (photographed 2010)',
    creator: 'ElanorGamgee / Wikimedia Commons',
    repository: 'Abbaye Royale de Fontevraud / Wikimedia Commons',
    accession_id: 'File:Gisant richard coeur de lion.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Gisant_richard_coeur_de_lion.jpg',
  },
  '/images/richard_and_john/ki_king_john_effigy.jpg': {
    artifact_title: 'Purbeck Marble Tomb Effigy of King John in Worcester Cathedral Choir',
    date: 'c. 1230s (Geograph photograph)',
    creator: 'Royal Sculptors of Henry III / Geograph UK Contributor',
    repository: 'Worcester Cathedral / Historic England Listed Building 1389920',
    accession_id: 'Historic England 1389920 / Geograph 8207621',
    rights_status: 'CC BY-SA 2.0 (Geograph / UK CDPA 1988 s.62 Freedom of Panorama)',
    source_url: 'https://historicengland.org.uk/listing/the-list/list-entry/1389920',
  },
  '/images/richard_and_john/ki_eleanor_aquitaine_effigy.jpg': {
    artifact_title: 'Painted Limestone Tomb Effigy of Queen Eleanor of Aquitaine Reading a Book at Fontevraud',
    date: 'c. 1204 (photographed 2012)',
    creator: 'Adam Bishop / Wikimedia Commons',
    repository: 'Abbaye Royale de Fontevraud / Wikimedia Commons',
    accession_id: 'File:Church of Fontevraud Abbey Eleanor of Aquitaine effigy detail.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Church_of_Fontevraud_Abbey_Eleanor_of_Aquitaine_effigy_detail.jpg',
  },
  '/images/richard_and_john/ki_philip_ii_augustus.jpg': {
    artifact_title: 'Medieval Miniature of King Philip II Augustus Clashing with English Royal Forces',
    date: '14th century (Grandes Chroniques de France)',
    creator: 'Mahiet Workshop (14th-Century French Illuminator)',
    repository: 'British Library / Wikimedia Commons',
    accession_id: 'File:John of England battling Philip II of France.jpg',
    rights_status: 'Public Domain (14th-Century Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:John_of_England_battling_Philip_II_of_France.jpg',
  },
  '/images/richard_and_john/ki_saladin_portrait.jpg': {
    artifact_title: 'Medieval Manuscript Miniature Depicting Sultan Saladin Seated Before Christian Prisoners',
    date: '14th–15th century (BNF Français 22495)',
    creator: 'Anonymous French Chronicle Illuminator',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    accession_id: 'BNF Français 22495',
    rights_status: 'Public Domain (Medieval Manuscript Miniature — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Saladin_et_prisonniers_chr%C3%A9tiens_-_Fran%C3%A7ais_22495.jpg',
  },
  '/images/richard_and_john/ki_pope_innocent_iii.jpg': {
    artifact_title: 'Fresco Portrait of Pope Innocent III at the Monastery of Sacro Speco, Subiaco',
    date: 'c. 1219 (Photograph: Carlo Raso)',
    creator: '13th-Century Roman Fresco Master',
    repository: 'Monastero di San Benedetto (Sacro Speco), Subiaco / Wikimedia Commons',
    accession_id: 'File:Pope Innocent III (Monastery of Subiaco).jpg',
    rights_status: 'Public Domain (13th-Century Religious Fresco — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Pope_Innocent_III_(Monastery_of_Subiaco).jpg',
  },
  '/images/richard_and_john/ki_william_marshal_effigy.jpg': {
    artifact_title: 'Purbeck Marble Effigy Portrait of William Marshal inside Temple Church, London',
    date: 'c. 1220–1230 (photographed 2021)',
    creator: 'Tipcake / Wikimedia Commons',
    repository: 'Temple Church, London / Wikimedia Commons',
    accession_id: 'File:Head from the tomb effigy William Marshal, 2nd earl of Pembroke.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Head_from_the_tomb_effigy_William_Marshal,_2nd_earl_of_Pembroke.jpg',
  },
  '/images/richard_and_john/ki_hubert_walter_tomb.jpg': {
    artifact_title: 'Purbeck Marble Tomb and Effigy of Archbishop Hubert Walter, Canterbury Cathedral',
    date: 'c. 1205 (photographed 2012)',
    creator: 'Adam Bishop / Wikimedia Commons',
    repository: 'Canterbury Cathedral, Kent / Wikimedia Commons',
    accession_id: 'File:Canterbury Cathedral Hubert Walter tomb.JPG',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Canterbury_Cathedral_Hubert_Walter_tomb.JPG',
  },
  '/images/richard_and_john/l01_banner_canterbury_cathedral_quire.jpg': {
    artifact_title: 'East Choir of Canterbury Cathedral Rebuilt in Late Twelfth-Century Gothic',
    date: '1174–1184 (photographed 2014)',
    creator: 'Diliff / Wikimedia Commons',
    repository: 'Canterbury Cathedral / Wikimedia Commons',
    accession_id: 'File:Canterbury Cathedral Choir 1, Kent, UK - Diliff.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Canterbury_Cathedral_Choir_1,_Kent,_UK_-_Diliff.jpg',
  },
  '/images/richard_and_john/l01_b1_feudal_homage_ms.jpg': {
    artifact_title: 'Medieval Illuminated Scene of Anglo-French Feudal Homage Between Crown and Vassal',
    date: '14th century',
    creator: 'French Chronicle Workshop (BNF)',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    accession_id: 'File:Edouard I angleterre philippe IV le bel.png',
    rights_status: 'Public Domain (Medieval Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Edouard_I_angleterre_philippe_IV_le_bel.png',
  },
  '/images/richard_and_john/l01_b3_knight_service_armour_ms.jpg': {
    artifact_title: 'Illuminated Illustration of a Kneeling Knight in Chainmail from the Westminster Psalter',
    date: 'Early 13th century (c. 1200–1250)',
    creator: 'English Monastic Workshop (Photograph: Levan Ramishvili)',
    repository: 'British Library / Wikimedia Commons',
    accession_id: 'BL Royal MS 2 A. XXII',
    rights_status: 'Public Domain (13th-Century English Psalter — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Kneeling_Knight_from_Westminster_Psalter,_13th_Century_(29372750322).jpg',
  },
  '/images/richard_and_john/l01_b5_monks_scriptorium_ms.jpg': {
    artifact_title: 'Nave Arcade Ruins of Cistercian Tintern Abbey in the Wye Valley',
    date: '12th–13th century (photographed 2023)',
    creator: 'Julian Paren / Geograph Britain & Ireland',
    repository: 'Tintern Abbey / Wikimedia Commons',
    accession_id: 'Geograph 7608251',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_nave_of_Tintern_Abbey_-_geograph.org.uk_-_7608251.jpg',
  },
  '/images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg': {
    artifact_title: 'English Silver Short Cross Penny Struck During King Richard I’s Reign (FindID 613154)',
    date: 'c. 1189–1199 (catalogued 2014)',
    creator: 'The Portable Antiquities Scheme / Dot Boughton',
    repository: 'Portable Antiquities Scheme / Wikimedia Commons',
    accession_id: 'PAS FindID 613154',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Medieval_coin,_Short_cross_penny_of_Richard_I_(FindID_613154).jpg',
  },
  '/images/richard_and_john/l01_src_c_salisbury_chapter_house.jpg': {
    artifact_title: 'Worn Stone Steps Rising Toward Wells Cathedral’s Medieval Chapter House',
    date: '13th–14th century (photographed 2015)',
    creator: 'Stevekeiretsu / Wikimedia Commons',
    repository: 'Wells Cathedral, Somerset / Wikimedia Commons',
    accession_id: 'File:Wells Cathedral Chapter House stairs.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Wells_Cathedral_Chapter_House_stairs.jpg',
  },
  '/images/richard_and_john/l02_banner_winchester_cathedral_nave.jpg': {
    artifact_title: 'Massive Norman Stone Arches of the Transept inside Winchester Cathedral',
    date: 'c. 1079–1093 (Geograph 1557096)',
    creator: 'Graham Horn / Geograph Britain and Ireland',
    repository: 'Winchester Cathedral / Geograph / Wikimedia Commons',
    accession_id: 'Geograph 1557096 / File:Winchester Cathedral - geograph.org.uk - 1557096.jpg',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Winchester_Cathedral_-_geograph.org.uk_-_1557096.jpg',
  },
  '/images/richard_and_john/l02_b1_coronation_ritual_ms.jpg': {
    artifact_title: 'Medieval Illumination of the 1189 Coronation of King Richard I from the Chroniques de Saint-Denis',
    date: '14th century',
    creator: 'Grandes Chroniques de France Illuminators',
    repository: 'Bibliothèque municipale de Toulouse / Wikimedia Commons',
    accession_id: 'File:Couronnement de Richard Cœur de Lion.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Couronnement_de_Richard_C%C5%93ur_de_Lion.jpg',
  },
  '/images/richard_and_john/l02_b3_richard_i_great_seal.jpg': {
    artifact_title: 'Engraved Rendering of King Richard I’s Second Great Seal',
    date: '1198 original seal / 19th-century engraving',
    creator: 'William C. Prime / Royal Chancery Engraver',
    repository: 'Wikimedia Commons',
    accession_id: 'File:Seal of Richard I of England.webp',
    rights_status: 'Public Domain (Pre-1929 Historical Work)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Seal_of_Richard_I_of_England.webp',
  },
  '/images/richard_and_john/l02_b5_rouen_castle_tower.jpg': {
    artifact_title: 'Norman Square Stone Donjon Keep of Château de Falaise in Normandy',
    date: '12th century (photographed 2006)',
    creator: 'Ollamh / Wikimedia Commons',
    repository: 'Château de Falaise, Normandy / Wikimedia Commons',
    accession_id: 'File:Falaise Chateau Guillaume Conquerant 1.jpg',
    rights_status: 'Public Domain (Creator Released)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Falaise_Chateau_Guillaume_Conquerant_1.jpg',
  },
  '/images/richard_and_john/l02_src_a_richard_i_portrait_bl.jpg': {
    artifact_title: 'Enthroned Manuscript Miniature of King Richard I Holding the Sceptre',
    date: 'c. 1250–1259',
    creator: 'Matthew Paris',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Cotton MS Claudius D. VI',
    rights_status: 'Public Domain (13th-Century English Chronicle — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Richard_I_of_England_in_the_Brief_Abridgement_of_the_Chronicles_of_England.jpg',
  },
  '/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg': {
    artifact_title: 'Stone Great Tower Keep of Dover Castle Built Under Henry II and Guarded by Richard and John',
    date: '1180s (photographed 2016)',
    creator: 'DeFacto / Wikimedia Commons',
    repository: 'Dover Castle, Kent / Wikimedia Commons',
    accession_id: 'File:Dover Castle - Henry II\'s Great Tower.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Dover_Castle_-_Henry_II%27s_Great_Tower.jpg',
  },
  '/images/richard_and_john/l03_b1_scarborough_castle_keep.jpg': {
    artifact_title: 'Twelfth-Century Royal Stone Keep of Scarborough Castle on the Yorkshire Headland',
    date: '12th century (photographed 2019)',
    creator: 'Beep boop beep / Wikimedia Commons',
    repository: 'Scarborough Castle, North Yorkshire / Wikimedia Commons',
    accession_id: 'File:Scarborough Castle keep.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Scarborough_Castle_keep.jpg',
  },
  '/images/richard_and_john/l03_b3_pipe_roll_exchequer.jpg': {
    artifact_title: 'Notched Medieval English Exchequer Wooden Tally Stick Used to Audit Sheriff Payments',
    date: '12th–13th century (photographed 2009)',
    creator: 'Ealdgyth / Wikimedia Commons',
    repository: 'British Museum / Wikimedia Commons',
    accession_id: 'File:Britmustallystickcern.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Britmustallystickcern.jpg',
  },
  '/images/richard_and_john/l03_b4_john_short_cross_penny.jpg': {
    artifact_title: 'Silver Short Cross Penny Struck During King John’s Reign (FindID 418869)',
    date: 'c. 1205–1216 (catalogued 2010)',
    creator: 'Leicestershire County Council / Wendy Scott',
    repository: 'Portable Antiquities Scheme / Wikimedia Commons',
    accession_id: 'PAS FindID 418869',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Medieval_silver_short_cross_penny_of_King_John_(FindID_418869).jpg',
  },
  '/images/richard_and_john/l03_src_b_john_great_seal.jpg': {
    artifact_title: 'Double-Sided Wax Impression of King John’s Royal Great Seal',
    date: '1199–1216',
    creator: 'Royal Chancery Seal Engraver for King John',
    repository: 'British Library, London',
    accession_id: 'BL Add MS 4838',
    rights_status: 'Public Domain (13th-Century Seal Impression — Term Expired)',
    source_url: 'https://www.bl.uk/collection-items/articles-of-the-barons',
  },
  '/images/richard_and_john/l03_src_d_corfe_castle_ruins.jpg': {
    artifact_title: 'Purbeck Stone Keep Ruins of Royal Fortress Corfe Castle in Dorset',
    date: '12th–13th century (Geograph 3098044)',
    creator: 'AJD / Geograph Britain and Ireland',
    repository: 'Corfe Castle, Dorset / Wikimedia Commons',
    accession_id: 'Geograph 3098044',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Corfe_Castle_Keep_-_geograph.org.uk_-_3098044.jpg',
  },
  '/images/richard_and_john/l04_banner_cliffords_tower_york.jpg': {
    artifact_title: 'Clifford’s Tower atop York Castle Motte Above the River Ouse',
    date: '13th-century stone keep on 1190 timber castle site',
    creator: 'Edward Tremethick / Wikimedia Commons',
    repository: 'York Castle / Wikimedia Commons',
    accession_id: 'File:Clifford\'s Tower York.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Clifford%27s_Tower_York.jpg',
  },
  '/images/richard_and_john/l04_b1_medieval_ox_plough.jpg': {
    artifact_title: 'Medieval Illuminated Miniature of Peasant Ploughman Guiding Two Oxen',
    date: 'Early 15th century (illuminated manuscript agriculture)',
    creator: 'Limbourg Brothers (Très Riches Heures, March folio 3v)',
    repository: 'Musée Condé, Chantilly',
    accession_id: 'MS 65, fol. 3v',
    rights_status: 'Public Domain (Pre-1900 Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Detail_of_Les_tres_riches_heures_-_March.jpg',
  },
  '/images/richard_and_john/l04_b2_luttrell_watermill.jpg': {
    artifact_title: 'Illuminated Detail of an English Manorial Watermill and Eel Traps (Luttrell Psalter)',
    date: 'c. 1325–1335',
    creator: 'East Anglian Monastic Workshop',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Add MS 42130, fol. 181r',
    rights_status: 'Public Domain / CC0 1.0 Universal',
    source_url: 'https://commons.wikimedia.org/wiki/File:Psalm_103;_a_watermill_-_Luttrell_Psalter_(c.1325-1335),_f.181_-_BL_Add_MS_42130.jpg',
  },
  '/images/richard_and_john/l04_b3_jews_house_lincoln.jpg': {
    artifact_title: 'Twelfth-Century Limestone Merchant Townhouse Known as Jew’s House on Steep Hill, Lincoln',
    date: 'c. 1170 (photographed 2010)',
    creator: 'Marek69 / Wikimedia Commons',
    repository: 'Lincoln / Wikimedia Commons',
    accession_id: 'File:Jew\'s House, Lincoln.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Jew%27s_House,_Lincoln.jpg',
  },
  '/images/richard_and_john/l04_b5_moyses_hall_bury.jpg': {
    artifact_title: 'Late Twelfth-Century Norman Stone House Named Moyses Hall in Bury St Edmunds',
    date: 'c. 1180 (Geograph photograph)',
    creator: 'Keith Evans / Geograph Britain and Ireland',
    repository: 'Bury St Edmunds, Suffolk / Wikimedia Commons',
    accession_id: 'File:Bury St Edmunds - Moyses Hall.jpg',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Bury_St_Edmunds_-_Moyses_Hall.jpg',
  },
  '/images/richard_and_john/l04_src_b_york_shambles_medieval.jpg': {
    artifact_title: 'Narrow Overhanging Timber-Framed Lanes of The Shambles Market Quarter in York',
    date: 'Medieval street plan (photographed 2010)',
    creator: 'Sebastian Mrozek / Wikimedia Commons',
    repository: 'York / Wikimedia Commons',
    accession_id: 'File:The Shambles, York.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:The_Shambles,_York.jpg',
  },
  '/images/richard_and_john/l04_src_c_aaron_lincoln_charter_site.jpg': {
    artifact_title: 'Twelfth-Century Norman Stone Townhouse in Lincoln Associated with Aaron of Lincoln',
    date: 'c. 1170–1180 (Geograph 5166335)',
    creator: 'Michael Garlick / Geograph Britain and Ireland',
    repository: 'Lincoln / Wikimedia Commons',
    accession_id: 'Geograph 5166335',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lincoln,_Norman_house_(1170-80)_mistakenly_known_as_%22Aaron_the_Jews_House%22_1_-_geograph.org.uk_-_5166335.jpg',
  },
  '/images/richard_and_john/l05_banner_temple_church_round_nave.jpg': {
    artifact_title: 'Twelfth-Century Stone Exterior of the Knights Templar Temple Church in London',
    date: 'Consecrated 1185 (photographed 2018)',
    creator: 'Pko / Wikimedia Commons',
    repository: 'Temple Church, London / Wikimedia Commons',
    accession_id: 'File:London Temple Church chancel exterior 03.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:London_Temple_Church_chancel_exterior_03.jpg',
  },
  '/images/richard_and_john/l05_b1_vezelay_basilica_burgundy.jpg': {
    artifact_title: 'Romanesque Stone Basilica of Sainte-Marie-Madeleine at Vézelay, Muster Point of 1190',
    date: '12th century (photographed 2011)',
    creator: 'Delta 51 / Wikimedia Commons',
    repository: 'Vézelay, Burgundy / Wikimedia Commons',
    accession_id: 'File:Basilique Sainte-Marie-Madeleine de Vézelay.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Basilique_Sainte-Marie-Madeleine_de_V%C3%A9zelay.jpg',
  },
  '/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg': {
    artifact_title: 'Medieval Manuscript Miniature of Crusaders Embarking on Timber Warships with Banners',
    date: 'c. 1330–1340',
    creator: 'Guillaume de Saint-Pathus Workshop',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    accession_id: 'BNF Français 5716',
    rights_status: 'Public Domain (14th-Century Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Seventh_crusade.jpg',
  },
  '/images/richard_and_john/l05_b5_knights_templar_seals_ms.jpg': {
    artifact_title: 'Thirteenth-Century Matthew Paris Drawing of Two Knights Templar Riding One Charger',
    date: 'c. 1240–1253',
    creator: 'Matthew Paris',
    repository: 'Corpus Christi College, Cambridge / Wikimedia Commons',
    accession_id: 'MS 16 / File:Templari MatthewParis.jpg',
    rights_status: 'Public Domain (13th-Century English Chronicle — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Templari_MatthewParis.jpg',
  },
  '/images/richard_and_john/l06_banner_acre_crusader_walls.jpg': {
    artifact_title: 'Medieval Stone Sea Walls of Acre Protecting the Harbour Bastion',
    date: '12th–13th century core (photographed 2006)',
    creator: 'User:Mattes / Wikimedia Commons',
    repository: 'Acre / Wikimedia Commons',
    accession_id: 'File:Israel Batch 3 (353).JPG',
    rights_status: 'Public Domain (Creator Released)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Israel_Batch_3_(353).JPG',
  },
  '/images/richard_and_john/l06_b1_messina_sicily_harbour.jpg': {
    artifact_title: 'Vaulted Stone Hall of Limassol Castle in Cyprus Where Richard I Wed Berengaria in 1191',
    date: '12th–14th century (photographed 2019)',
    creator: 'Julian Lupyan / Wikimedia Commons',
    repository: 'Limassol Castle, Cyprus / Wikimedia Commons',
    accession_id: 'File:Interior of Limassol Castle, Cyprus.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Interior_of_Limassol_Castle,_Cyprus.jpg',
  },
  '/images/richard_and_john/l06_b2_siege_of_acre_ms.jpg': {
    artifact_title: 'Illuminated Miniature Depicting Kings Philip II and Richard I Commanding the Siege of Acre',
    date: '14th century (Grandes Chroniques de France)',
    creator: 'French Royal Workshop',
    repository: 'Bibliothèque nationale de France / Wikimedia Commons',
    accession_id: 'File:Philippe Auguste et Richard Acre.jpg',
    rights_status: 'Public Domain (14th-Century Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Philippe_Auguste_et_Richard_Acre.jpg',
  },
  '/images/richard_and_john/l06_b4_chertsey_tiles_richard_saladin.jpg': {
    artifact_title: 'Thirteenth-Century Inlaid Chertsey Abbey Floor Tiles Showing Richard I Charging Saladin',
    date: 'c. 1250–1270',
    creator: 'Surrey Royal Tile Makers',
    repository: 'British Museum, London / Wikimedia Commons',
    accession_id: 'BM 1885,1113.9065–9070',
    rights_status: 'CC BY-SA 3.0 (Wikimedia Photograph)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Britishmuseumrichardandsaladintiles.jpg',
  },
  '/images/richard_and_john/l06_src_a_jerusalem_medieval_walls.jpg': {
    artifact_title: 'Ashlar Stone Ramparts and Citadel Tower of Jerusalem Along the Western Skyline',
    date: 'Medieval & Ottoman foundations (photographed 2016)',
    creator: 'Bukvoed / Wikimedia Commons',
    repository: 'Jerusalem Citadel / Wikimedia Commons',
    accession_id: 'File:Jerusalem-Tower-of-David-KC-933.jpg',
    rights_status: 'CC BY 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Jerusalem-Tower-of-David-KC-933.jpg',
  },
  '/images/richard_and_john/l07_banner_trifels_castle_palatinate.jpg': {
    artifact_title: 'Sandstone Crag and Imperial Castle of Trifels in the Palatinate Forest',
    date: '12th-century Imperial Fortress (photographed 2011)',
    creator: 'Steffen 962 / Wikimedia Commons',
    repository: 'Trifels Castle, Rhineland-Palatinate / Wikimedia Commons',
    accession_id: 'File:2011 Pfälzerwald 113 Trifelsland Panorama.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:2011_Pf%C3%A4lzerwald_113_Trifelsland_Panorama.jpg',
  },
  '/images/richard_and_john/l07_b1_durnstein_castle_danube.jpg': {
    artifact_title: 'Hilltop Ruins of Dürnstein Castle Overlooking the River Danube in Austria',
    date: '12th century (photographed 2018)',
    creator: 'Uoaei1 / Wikimedia Commons',
    repository: 'Dürnstein, Lower Austria / Wikimedia Commons',
    accession_id: 'File:Dürnstein Panorama 02.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:D%C3%BCrnstein_Panorama_02.jpg',
  },
  '/images/richard_and_john/l07_b3_emperor_henry_vi_manesse.jpg': {
    artifact_title: 'Illuminated Portrait of Holy Roman Emperor Henry VI Seated with Sword and Sceptre',
    date: 'c. 1300–1340 (Codex Manesse)',
    creator: 'Meister des Codex Manesse',
    repository: 'Universitätsbibliothek Heidelberg / Wikimedia Commons',
    accession_id: 'Codex Manesse Cod. Pal. germ. 848, fol. 6r',
    rights_status: 'Public Domain (Early 14th-Century Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Codex_Manesse_Heinrich_VI._(HRR).jpg',
  },
  '/images/richard_and_john/l07_b5_richard_lionheart_ransom_charter.jpg': {
    artifact_title: 'Cistercian Abbey Stonework of Rievaulx Abbey Surrendered in Wool Toward Richard I’s 1193 Ransom',
    date: '12th–13th century (Geograph 253748)',
    creator: 'Stanley Howe / Geograph Britain and Ireland',
    repository: 'Rievaulx Abbey, Yorkshire / Wikimedia Commons',
    accession_id: 'Geograph 253748',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Rievaulx_Abbey_ruins_-_geograph.org.uk_-_253748.jpg',
  },
  '/images/richard_and_john/l08_banner_chateau_gaillard_bastion.jpg': {
    artifact_title: 'Curved Donjon and Inner Curtain Bastion of Chateau Gaillard on the Seine Cliffs',
    date: '1196–1198 (photographed 2010)',
    creator: 'Eric Barbet / Wikimedia Commons',
    repository: 'Les Andelys, Normandy / Wikimedia Commons',
    accession_id: 'File:Château Gaillard - Les Andelys.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_Gaillard_-_Les_Andelys.jpg',
  },
  '/images/richard_and_john/l08_b2_gisors_castle_normandy.jpg': {
    artifact_title: 'Octagonal Stone Keep Atop the Motte of Gisors Frontier Castle in the Norman Vexin',
    date: '12th century (photographed 2007)',
    creator: 'Nitot / Wikimedia Commons',
    repository: 'Château de Gisors, Normandy / Wikimedia Commons',
    accession_id: 'File:Chateau-de-Gisors.jpg',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Chateau-de-Gisors.jpg',
  },
  '/images/richard_and_john/l08_b4_chinon_castle_loire.jpg': {
    artifact_title: 'Plateau Curtain Walls and Towers of Chinon Fortress Above the Loire Valley',
    date: '12th–13th century (photographed 2017)',
    creator: 'W. Bulach / Wikimedia Commons',
    repository: 'Forteresse Royale de Chinon / Wikimedia Commons',
    accession_id: 'File:0 1137 Chinon - Château de Chinon.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:0_1137_Chinon_-_Ch%C3%A2teau_de_Chinon.jpg',
  },
  '/images/richard_and_john/l08_src_b_caen_castle_normandy.jpg': {
    artifact_title: 'Ramparts and Outer Gateway of Ducal Caen Castle in Lower Normandy',
    date: '11th–13th century (photographed 2017)',
    creator: 'Gzen92 / Wikimedia Commons',
    repository: 'Château de Caen, Normandy / Wikimedia Commons',
    accession_id: 'File:Château (Caen).jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_(Caen).jpg',
  },
  '/images/richard_and_john/l09_banner_canterbury_christ_church_gate.jpg': {
    artifact_title: 'Towering Corona Spire and Gothic Choir Stonework of Canterbury Cathedral',
    date: 'Late 12th century (photographed 2019)',
    creator: 'DimiTalen / Wikimedia Commons',
    repository: 'Canterbury Cathedral / Wikimedia Commons',
    accession_id: 'File:Top of The Corona from the south, Canterbury Cathedral, 2019.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Top_of_The_Corona_from_the_south,_Canterbury_Cathedral,_2019.jpg',
  },
  '/images/richard_and_john/l09_b2_medieval_church_bell_tower.jpg': {
    artifact_title: 'Weathered Norman Stone Abbey Doorway of Romsey Abbey in Hampshire',
    date: '12th century (photographed 2019)',
    creator: 'User:Hassocks5489 / Wikimedia Commons',
    repository: 'Romsey Abbey / Wikimedia Commons',
    accession_id: 'NHLE 1092649',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Abbey_Church_of_St_Mary_and_St_Ethelflaeda,_Church_Place,_Romsey_(NHLE_Code_1092649)_(September_2019)_(Doorway).jpg',
  },
  '/images/richard_and_john/l09_b4_john_crown_pandulf_1213.jpg': {
    artifact_title: 'Historical Engraving Depicting King John Offering England’s Crown to Papal Legate Pandulf (1213)',
    date: 'Published 1563',
    creator: 'John Foxe & John Day (Actes and Monuments)',
    repository: 'British Library / Wikimedia Commons',
    accession_id: 'File:King Iohn offering his Corwne to Pandulphus, Legate.gif',
    rights_status: 'Public Domain (Published 1563 — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:King_Iohn_offering_his_Corwne_to_Pandulphus,_Legate.gif',
  },
  '/images/richard_and_john/l09_src_c_stephen_langton_seal.jpg': {
    artifact_title: 'Aerial Photograph of Lincoln Cathedral Gothic Cloisters and Ten-Sided Chapter House',
    date: '13th century (photographed 2019)',
    creator: 'DrMoschi / Wikimedia Commons',
    repository: 'Lincoln Cathedral / Wikimedia Commons',
    accession_id: 'File:Lincoln Cathedral aerial view of cloisters and chapter house.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lincoln_Cathedral_aerial_view_of_cloisters_and_chapter_house.jpg',
  },
  '/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg': {
    artifact_title: 'Illuminated Battle Scene Depicting French and Allied Knights Clashing at the 1214 Battle of Bouvines',
    date: 'c. 1470 (Ms. 5090)',
    creator: 'Loyset Liédet',
    repository: 'Bibliothèque de l’Arsenal, Paris / Wikimedia Commons',
    accession_id: 'File:Bataille de Bouvines (1214) - Ms. 5090.jpg',
    rights_status: 'Public Domain (15th-Century Illuminated Manuscript — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Bataille_de_Bouvines_(1214)_-_Ms._5090.jpg',
  },
  '/images/richard_and_john/l10_b1_bramber_medieval_castle.jpg': {
    artifact_title: 'Twelfth-Century Flint and Stone Curtain Walls of Framlingham Castle, Suffolk',
    date: 'c. 1190 (Geograph 4658276)',
    creator: 'David Kemp / Geograph Britain and Ireland',
    repository: 'Framlingham Castle / Wikimedia Commons',
    accession_id: 'Geograph 4658276',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Framlingham_castle,_exterior_of_curtain_walls_-_geograph.org.uk_-_4658276.jpg',
  },
  '/images/richard_and_john/l10_b4_northampton_barons_march_map.jpg': {
    artifact_title: 'Medieval Curtain Gatehouse and Norman White Tower of the Tower of London',
    date: '11th–13th century (photographed 2017)',
    creator: 'Oleg Yunakov / Wikimedia Commons',
    repository: 'Tower of London / Wikimedia Commons',
    accession_id: 'File:Outer curtain wall and entrance gate at the Tower of London.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Outer_curtain_wall_and_entrance_gate_at_the_Tower_of_London,_with_the_medieval_White_Tower_visible_in_the_background.jpg',
  },
  '/images/richard_and_john/l10_b5_king_john_royal_hunting.jpg': {
    artifact_title: 'Illuminated Marginal Scene of King John Hunting Stags on Horseback (Statutes of England)',
    date: '14th century (BL Cotton MS Claudius D. II, fol. 116)',
    creator: 'English Chancery Illuminator',
    repository: 'British Library, London / Wikimedia Commons',
    accession_id: 'BL Cotton MS Claudius D. II, fol. 116',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:King_John_hunting_-_Statutes_of_England_(14th_C),_f.116_-_BL_Cotton_MS_Claudius_D_II.jpg',
  },
  '/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg': {
    artifact_title: 'Vaulted Interior of Lincoln Cathedral Chapter House, Repository of One of Four Surviving 1215 Magna Cartas',
    date: 'c. 1220 (photographed 2015)',
    creator: 'Michael D Beckwith / Wikimedia Commons',
    repository: 'Lincoln Cathedral / Wikimedia Commons',
    accession_id: 'File:Lincoln Cathedral Chapter House.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Lincoln_Cathedral_Chapter_House.jpg',
  },
  '/images/richard_and_john/l11_b1_runnymede_island.jpg': {
    artifact_title: 'Riverside Meadow and Island at Runnymede Beside the River Thames Near Windsor',
    date: 'Early 20th century (Newberry Library NBY 440217)',
    creator: 'Henry B. Wimbush (Raphael Tuck & Sons)',
    repository: 'Newberry Library, Chicago / Wikimedia Commons',
    accession_id: 'Newberry Library NBY 440217',
    rights_status: 'Public Domain (Pre-1929 / Author Died 1943)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Magna_Charta_Island_(NBY_440217).jpg',
  },
  '/images/richard_and_john/l11_b2_articles_of_the_barons_1215.jpg': {
    artifact_title: 'Classical Stone Magna Carta Memorial Rotunda Overlooking Runnymede Meadow, Surrey',
    date: '2025 photograph (1957 monument)',
    creator: 'Bex Walton / Wikimedia Commons',
    repository: 'National Trust Runnymede / Wikimedia Commons',
    accession_id: 'File:Magna Carta Monument, Runnymede, Surrey - May 2025 - 02.jpg',
    rights_status: 'CC BY 2.0 (UK CDPA 1988 s.62 Freedom of Panorama)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Magna_Carta_Monument,_Runnymede,_Surrey_-_May_2025_-_02.jpg',
  },
  '/images/richard_and_john/l11_b4_rochester_castle_keep.jpg': {
    artifact_title: 'Great Norman Square Keep of Rochester Castle Showing Round Rebuilt South-East Corner Turret',
    date: '12th–13th century (photographed 2011)',
    creator: 'Clem Rutter / Wikimedia Commons',
    repository: 'Rochester Castle, Kent / Wikimedia Commons',
    accession_id: 'File:Rochester Castle Keep and Bailey 0038stcpcropped.png',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Rochester_Castle_Keep_and_Bailey_0038stcpcropped.png',
  },
  '/images/richard_and_john/l11_src_c_dover_castle_siege_tunnels.jpg': {
    artifact_title: 'Outer Northern Stone Gatehouses and Battlements of Dover Castle Defended by Hubert de Burgh in 1216',
    date: '12th–13th century (photographed 2016)',
    creator: 'DeFacto / Wikimedia Commons',
    repository: 'Dover Castle, Kent / Wikimedia Commons',
    accession_id: 'File:Dover Castle from the north.jpg',
    rights_status: 'CC BY-SA 4.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Dover_Castle_from_the_north.jpg',
  },
  '/images/richard_and_john/l12_banner_gloucester_cathedral_nave.jpg': {
    artifact_title: 'Massive Norman Cylindrical Pillars Inside Gloucester Cathedral Nave Where Henry III Was Crowned in 1216',
    date: '11th–12th century (photographed 2015)',
    creator: 'Michael D Beckwith / Wikimedia Commons',
    repository: 'Gloucester Cathedral / Wikimedia Commons',
    accession_id: 'File:Gloucester Cathedral Nave.jpg',
    rights_status: 'CC0 1.0 Public Domain Dedication',
    source_url: 'https://commons.wikimedia.org/wiki/File:Gloucester_Cathedral_Nave.jpg',
  },
  '/images/richard_and_john/l12_b1_newark_castle_trent.jpg': {
    artifact_title: 'Riverside Curtain Wall and Gatehouse of Newark Castle Above the River Trent',
    date: '12th–13th century (Geograph 7688881)',
    creator: 'DS Pugh / Geograph Britain and Ireland',
    repository: 'Newark Castle, Nottinghamshire / Wikimedia Commons',
    accession_id: 'Geograph 7688881',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:River_Trent_and_Newark_Castle_-_geograph.org.uk_-_7688881.jpg',
  },
  '/images/richard_and_john/l12_b3_henry_iii_coronation_1216_ms.jpg': {
    artifact_title: 'Gilt-Bronze Westminster Abbey Tomb Effigy Head of King Henry III',
    date: 'c. 1291 effigy by William Torel (Geograph photograph)',
    creator: 'Valerie McGlinchey / Geograph Britain and Ireland',
    repository: 'Westminster Abbey / Wikimedia Commons',
    accession_id: 'File:Henry III funeral head.jpg',
    rights_status: 'CC BY-SA 2.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:Henry_III_funeral_head.jpg',
  },
  '/images/richard_and_john/l12_b5_lincoln_castle_west_gate.jpg': {
    artifact_title: 'Twelfth-Century Stone West Gatehouse Inside Lincoln Castle Held by Nicola de la Haye',
    date: '12th century (photographed 2011)',
    creator: 'Richard Nevell / Wikimedia Commons',
    repository: 'Lincoln Castle / Wikimedia Commons',
    accession_id: 'File:West gatehouse inner face, Lincoln Castle (4).JPG',
    rights_status: 'CC BY-SA 3.0 (Commercial Use Permitted)',
    source_url: 'https://commons.wikimedia.org/wiki/File:West_gatehouse_inner_face,_Lincoln_Castle_(4).JPG',
  },
  '/images/richard_and_john/l12_src_b_battle_of_lincoln_matthew_paris.jpg': {
    artifact_title: 'Matthew Paris Illuminated Scene of Baronial Siege Combat and Crossbowmen at Lincoln',
    date: 'c. 1240–1253 (Chronica Majora)',
    creator: 'Matthew Paris',
    repository: 'Corpus Christi College, Cambridge / Wikimedia Commons',
    accession_id: 'CCCC MS 16 / File:BitvaLincoln1217.jpg',
    rights_status: 'Public Domain (13th-Century English Chronicle — Term Expired)',
    source_url: 'https://commons.wikimedia.org/wiki/File:BitvaLincoln1217.jpg',
  },
  '/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg': {
    artifact_title: 'Custom Geographic Era Atlas I: Angevin England, Wales & Continental Domains (1189–1216)',
    date: '2026 Digital Cartography',
    creator: 'The History Revision Hub GIS Engine (d3-geo / Natural Earth)',
    repository: 'The History Revision Hub Cartographic Archive',
    accession_id: 'RJ-GIS-ERA-01',
    rights_status: 'Public Domain Geographic Vectors / Hub IP Cartography (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/',
  },
  '/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg': {
    artifact_title: 'Custom Geographic Era Atlas II: Third Crusade, German Ransom & Loss of Normandy (1189–1204)',
    date: '2026 Digital Cartography',
    creator: 'The History Revision Hub GIS Engine (d3-geo / Natural Earth)',
    repository: 'The History Revision Hub Cartographic Archive',
    accession_id: 'RJ-GIS-ERA-02',
    rights_status: 'Public Domain Geographic Vectors / Hub IP Cartography (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/',
  },
  '/images/richard_and_john/atlas/rj_atlas_era_3_interdict_barons_war_1205_16.svg': {
    artifact_title: 'Custom Geographic Era Atlas III: Papal Interdict, Runnymede & First Barons’ War (1205–1216)',
    date: '2026 Digital Cartography',
    creator: 'The History Revision Hub GIS Engine (d3-geo / Natural Earth)',
    repository: 'The History Revision Hub Cartographic Archive',
    accession_id: 'RJ-GIS-ERA-03',
    rights_status: 'Public Domain Geographic Vectors / Hub IP Cartography (Commercial Use Permitted)',
    source_url: 'https://www.naturalearthdata.com/',
  },
};

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
    }
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(
    0,
    'Unit Cover & Dossiers',
    'Unit Cover',
    '/images/richard_and_john/unit_cover_richard_john_ms.jpg',
    'Portrait of King John (Matthew Paris)',
  );
  ['kt1_cover_three_estates_ms.jpg', 'kt2_cover_chateau_gaillard_seine.jpg', 'kt3_cover_magna_carta_1215.jpg'].forEach((cover, cIdx) => {
    pushVisual(0, 'Key Topic Booklet Covers', `KT${cIdx + 1} Cover`, `/images/richard_and_john/${cover}`, cover);
  });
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
          date: '12th–13th century (Public Domain Primary Text)',
          creator: s.provenance,
          repository: 'Published Public-Domain Critical Edition / The National Archives Pipe & Fine Rolls',
          accession_id: s.id,
          rights_status: 'Public Domain Medieval Chronicle / Royal Charter / Pipe Roll — Term Expired (>750 Years Old; Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'richard_and_john',
    unit_title: 'The reigns of King Richard I and King John, 1189–1216',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'Pearson Edexcel GCSE (9–1) History Paper 2 Option B2 (1HI0/B2)',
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
    id: 'richard_and_john',
    title: 'King Richard I & King John, 1189–1216',
    subtitle: 'Pearson Edexcel GCSE (9–1) Paper 2 • British Depth Study Option B2 (1HI0/B2)',
    enquiry: 'How did the absentee crusader Richard I and the embattled King John test medieval English kingship, faith, and feudal law between 1189 and 1216?',
    enquiry_question:
      'How did the absentee crusader Richard I and the embattled King John test medieval English kingship, faith, and feudal law between 1189 and 1216?',
    period: '1189–1216',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • Paper 2 British Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Pearson Edexcel GCSE (9–1) History (1HI0/B2)',
    specification_file: 'paper2_b2_richard_and_john.json',
    non_endorsement_notice:
      'Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent commercial resource — not endorsed by Pearson.',
    desc: 'From the feudal pyramid, royal exchequer, and the 1189–90 anti-Jewish pogroms to the Third Crusade at Acre and Arsuf, Richard I’s German ransom, the fall of Chateau Gaillard and Normandy, Pope Innocent III’s Interdict, Magna Carta at Runnymede, and William Marshal’s 1216 rescue of Henry III.',
    icon: 'fa-crown',
    color: '#b45309',
    bg: 'rgba(180, 83, 9, 0.12)',
    cover_image: '/images/richard_and_john/unit_cover_richard_john_ms.jpg',
    cover_caption:
      'Thirteenth-century British Library chronicle portrait of King John by Matthew Paris (Public Domain): crowned above a realm torn between papal overlordship, crusading tax burdens, and Magna Carta.',
    homepage_background: '/images/richard_and_john/unit_cover_richard_john_ms.jpg',
    thematic_strands: [
      { id: 'feudal_kingship', label: 'Feudal Order, Kingship & Baronial Power (1189–1216)', color: '#b91c1c' },
      { id: 'exchequer_society', label: 'Exchequer Taxation, Towns, Peasants & Jews', color: '#0284c7' },
      { id: 'overseas_warfare', label: 'Third Crusade, Ransom & Fall of Normandy (1189–1204)', color: '#b45309' },
      { id: 'papacy_magna_carta', label: 'Papal Interdict, Magna Carta & 1216 Succession', color: '#059669' },
    ],
    lesson_reflection: {
      prompt: 'Which caused greater strain inside England between 1189 and 1216: King Richard I’s long overseas absences or King John’s presence and personal rule?',
      criteria: ['Taxation, Scutages & Exchequer Justice', 'Overseas Prestige vs Normandy’s Fall', 'Baronial Trust, Church & Magna Carta'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Key Topic 1: Life and government in England, 1189–1216',
        subtitle: 'Feudal Pyramid & Church, Absentee Richard vs Present John, Exchequer Taxes & Towns/Villages/Jews',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Key Topic 2: Involvements overseas, 1189–1204',
        subtitle: 'Crusade Ideal & Army, Acre & Arsuf vs Jerusalem, Ransom Crisis & Fall of Chateau Gaillard/Normandy',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Key Topic 3: King John’s downfall, 1205–16',
        subtitle: 'Papal Interdict & Dover Settlement, Bouvines & 1215 Revolt, Magna Carta & Rochester, Death & Marshal Protector',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'rj_wb_master',
        title: 'Complete Course Pupil Workbook (KT1–KT3 • 48 Pages)',
        url: '/pdfs/richard_and_john_pupil_workbook.pdf',
        markscheme_url: '/pdfs/richard_and_john_pupil_workbook_master_markscheme.pdf',
      },
      {
        id: 'rj_wb_kt1',
        title: 'Key Topic 1 Pupil Workbook: Life & Government in England, 1189–1216 (16 Pages)',
        url: '/pdfs/richard_and_john_pupil_workbook_KT1.pdf',
        markscheme_url: '/pdfs/richard_and_john_pupil_workbook_KT1_markscheme.pdf',
      },
      {
        id: 'rj_wb_kt2',
        title: 'Key Topic 2 Pupil Workbook: Involvements Overseas, 1189–1204 (16 Pages)',
        url: '/pdfs/richard_and_john_pupil_workbook_KT2.pdf',
        markscheme_url: '/pdfs/richard_and_john_pupil_workbook_KT2_markscheme.pdf',
      },
      {
        id: 'rj_wb_kt3',
        title: 'Key Topic 3 Pupil Workbook: King John’s Downfall, 1205–16 (16 Pages)',
        url: '/pdfs/richard_and_john_pupil_workbook_KT3.pdf',
        markscheme_url: '/pdfs/richard_and_john_pupil_workbook_KT3_markscheme.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'rj_mastery_full',
        title: 'Mastery Exam Pack (4 × 32-Mark Paper 2 B2 Mocks + Grade 9 WAGOLLs)',
        url: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
      },
      {
        id: 'rj_mock_1',
        title: 'Paper 2 Option B2 Summative Mock Paper 1 (32 Marks)',
        url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_1_markscheme.pdf',
      },
      {
        id: 'rj_mock_2',
        title: 'Paper 2 Option B2 Summative Mock Paper 2 (32 Marks)',
        url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_2_markscheme.pdf',
      },
      {
        id: 'rj_mock_3',
        title: 'Paper 2 Option B2 Summative Mock Paper 3 (32 Marks)',
        url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_3_markscheme.pdf',
      },
      {
        id: 'rj_mock_4',
        title: 'Paper 2 Option B2 Summative Mock Paper 4 (32 Marks)',
        url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_4_paper.pdf',
        markscheme_url: '/pdfs/mocks/richard_and_john/richard_and_john_mock_4_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'richard_and_john'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'richard_and_john.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'richard_and_john.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'richard_and_john', 'data.js'),
    `// Auto-generated unit module for richard_and_john (Paper 2 Option B2: 1HI0/B2)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'richard_and_john_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  // Merge directly into scripts/master_rights_database.json
  const masterRightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  if (fs.existsSync(masterRightsPath)) {
    const masterDb = JSON.parse(fs.readFileSync(masterRightsPath, 'utf8'));
    if (!masterDb.units) masterDb.units = {};
    masterDb.units.richard_and_john = rightsJson;
    if (typeof masterDb.total_sources_documented === 'number') {
      masterDb.total_sources_documented = Object.values(masterDb.units).reduce(
        (sum, u) => sum + ((u && Array.isArray(u.sources) ? u.sources.length : 0)),
        0,
      );
    }
    fs.writeFileSync(masterRightsPath, JSON.stringify(masterDb, null, 2) + '\n', 'utf8');
  }

  console.log(
    `✅ Built richard_and_john digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${lessons.reduce((s, l) => s + l.quiz.length, 0)} MCQs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records (synced to master_rights_database.json).`,
  );
}

main();
