/**
 * scripts/render_richard_and_john_workbooks.cjs
 *
 * Compiles the three 16-Page (4 folded A3 sheets) Gold-Standard Pupil Workbooks AND the
 * 48-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B (Option B2 / 1HI0/B2):
 * The reigns of King Richard I and King John, 1189–1216 (KT1, KT2, KT3).
 *
 * Architecture:
 *  - Single-layer mirrored narrow margins (@page { size: A4 portrait; margin: 0; }, verso 7mm 9mm 7mm 6mm, recto 7mm 6mm 7mm 9mm)
 *  - White-label Department header (data-department-name + .school-brand-target)
 *  - Multi-perspective archival Front Covers + Lora >= 9.2pt overview + full B2 Specification PLC + Paper 2B exam guide
 *  - Pure #000000 monochrome interior (Pages 2–15)
 *  - Cornell 16mm margin + borderless open 8.5mm ruled lines Versos (Stage 1 worked Cornell shorthand on KT1 p.2 ONLY)
 *  - Topic-led Rectos: lesson.recto_graphic analytical organiser + Q1(a)/(b) [2×2m] + Q2 [12m] / Q3–4 [16m, 0 SPaG] + open 8.5mm lines
 *  - Centrefold Master Timeline Mind-Map Canvas (pp. 8–9), Consolidation Workout (pp. 12–13), Closed-Book Mini-Mock (pp. 14–15)
 *  - Page 16 Outside Back Cover & Expanded Assessment Record modeled directly on renderWfBackCover
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\d89c1a44-38c2-4785-ba26-c6655f38c2fb\\scratch\\print_previews_rj';

const B2_SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b2_richard_and_john.json'), 'utf8'),
);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^(?:\d+\s*\.?\s*)?(?:\([a-c]\))?(?:\((?:i|ii)\))?\.?\s*/i, '')
    .replace(/^\d+\s*\([a-c]\)\.?\s*/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];

function getShuffledVocab10(lesson) {
  const raw = (lesson.vocab || []).map((v) => v.term || v.word).filter(Boolean);
  if (raw.length <= SHUFFLE_ORDER.length) {
    const out = SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
    return out.length === raw.length ? out : raw;
  }
  return raw.slice(0, 10);
}

function buildB2SpecBox(ktNum) {
  const sec = B2_SPEC_JSON.sections[ktNum - 1];
  return {
    title: `Edexcel 1HI0/B2 Personal Learning Checklist • Key Topic ${ktNum}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: String(t.title || ''),
      items: (t.points || []).map((p) => String(p || '')),
    })),
  };
}

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const pages = idxInKt === 3 ? 'pp. 10–11' : `pp. ${2 + idxInKt * 2}–${3 + idxInKt * 2}`;
  const startTbPage = 4 + globalIdx * 2;
  const textbookPages = `pp. ${startTbPage}–${startTbPage + 1}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const q4a = qs.find((q) => q.marks === 4 || q.type === 'feature_4m') || null;
  const q4b = qs.find((q) => q.marks === 12 || q.type === 'explain_why_12') || null;
  const q4c = qs.find((q) => q.marks === 16 || q.type === 'evaluative_16') || null;
  const chosenExt = q4c || q4b;
  const isEval16 = Boolean(q4c);

  return {
    code,
    pages,
    lessonId: lesson.id,
    lessonSlug: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages,
    spineMode: lesson.spine_mode || 'chronological',
    rectoGraphic: lesson.recto_graphic || {
      type: 'causal_chain',
      title: subTitle,
      subtitle: 'Link key individuals, dates, and causal consequences across all stages.',
    },
    stages: (lesson.workbook_stages || []).map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      title: st.title || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(lesson),
    q1: {
      question: `${cleanQuestionStem(q4a ? q4a.question : '')} [4 marks]`,
      wagoll: q4a ? q4a.model || '' : '',
      options: (q4a && q4a.model_tiers && q4a.model_tiers.tier_4m && q4a.model_tiers.tier_4m.options) || [],
    },
    extended: isEval16
      ? {
          type: 'evaluative_16',
          marks: 16,
          extType: 'Q4c',
          extLabel: 'Q3 Essay',
          tariff: 'Question 3 &bull; How Far Do You Agree? (25 mins &bull; 0 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extType: 'Q4b',
          extLabel: 'Q2 Why',
          tariff: 'Question 2 &bull; Explain Why (18 mins &bull; 0 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [12 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        },
  };
}

const KT_METADATA = {
  KT1: {
    id: 'KT1',
    keyTopicNum: 1,
    totalPages: 16,
    dateRange: '1189–1216',
    title: 'Life and Government in England, 1189–1216',
    subtitle: 'Feudal Hierarchy, Angevin Kingship, Sheriffs, Town Charters & Medieval Jewry',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B2) • King Richard I & King John, 1189–1216',
    runningFooterRight: 'Key Topic 1: Life and Government in England, 1189–1216',
    lessonIndices: [0, 1, 2, 3],
    cover: {
      imgRel: '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
      mime: 'image/jpeg',
      alt: 'Thirteenth-century illuminated manuscript depicting the Three Estates: cleric, knight, and peasant labourer',
      caption: 'Li Livres dou Sante (BL Sloane MS 2435, c. 13th century): Three Estates',
      repo: 'British Library / Public Domain',
      blurb1:
        'When Richard the Lionheart took the English crown in 1189, royal power rested on interlocking feudal oaths of homage, parish church preaching, and an ancient shire-and-Exchequer machinery able to raise cash even while the king spent only months in England.',
      blurb2:
        'Across Key Topic 1, compare Richard I’s chivalric prestige with King John’s suspicion-stained succession after Prince Arthur’s disappearance, examine how sheriffs squeezed towns and scutages, and trace antisemitic pogroms from 1189 London to Clifford’s Tower in York.',
      keyQuestion:
        'How did feudal duties, royal finance, and the medieval Church hold Angevin England together—and why did minority persecution and fiscal pressure expose fault lines?',
      hingeQuestion:
        'What does the medieval division into those who pray, fight, and work reveal about why peasant labour and baronial knight service kept Angevin England functioning during Richard’s absence?',
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (1189–1216)',
      titleLeft: 'Feudal Hierarchy, Coronation, Absent Rule & Regents',
      titleRight: 'Sheriffs, Crown Finances, Chartered Towns & English Jewry',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=richard_and_john`,
      leftBoxes: [
        {
          boxNum: 1,
          date: '1189–1216',
          title: 'Feudal Ties & Church Power',
          kt: 'KT 1.1',
          leftCue: 'Homage, 40-Day Knights & Villeins',
          rightCue: 'Tithes, Courts & Forfeiture Threat',
          teacherLeft: 'King granted land via ~200 tenants-in-chief and knights while tied villeins owed week-work and boon-work.',
          teacherRight: 'Church collected tenth tithes, controlled salvation and literacy, and held rebellious lords via forfeiture.',
        },
        {
          boxNum: 2,
          date: 'SEP 1189–1190',
          title: 'Richard Crowned & York Pogrom',
          kt: 'KT 1.2/4',
          leftCue: 'Chivalry, Oath & Pogroms Ignited',
          rightCue: '150 Jews Die at Clifford’s Tower',
          teacherLeft: 'Crowned 3 Sept 1189; coronation riot spread antisemitic attacks despite royal decrees protecting Jewish debts.',
          teacherRight: 'Indebted gentry led by Richard Malebisse trapped York’s Jewish community at Clifford’s Tower (16 Mar 1190).',
        },
        {
          boxNum: 3,
          date: '1191–1198',
          title: 'Longchamp, John & Hubert Walter',
          kt: 'KT 1.2/3',
          leftCue: 'Absent King: Barons Oust Longchamp',
          rightCue: 'Archbishop Walter Keeps Peace',
          teacherLeft: 'After arrogant Justiciar Longchamp alienated barons (1191), Richard appointed skilled Chief Justiciar Hubert Walter (1193–98).',
          teacherRight: 'Walter ran Pipe Rolls, Archae debt registries (1194), and local keeper-knights while Richard fought in France.',
        },
        {
          boxNum: 4,
          date: 'MAY 1199–1203',
          title: 'John’s Coup & Prince Arthur',
          kt: 'KT 1.2',
          leftCue: 'Walter Crowns John Over Arthur',
          rightCue: 'Mirebeau Victory & Rouen Murder',
          teacherLeft: 'English barons backed experienced John ahead of twelve-year-old nephew Arthur of Brittany in May 1199.',
          teacherRight: 'Capturing Arthur at Mirebeau (1202), John reportedly stabbed him at Rouen (1203), shattering noble loyalty.',
        },
      ],
      rightBoxes: [
        {
          boxNum: 5,
          date: '1199–1207',
          title: 'Scutage, Incidents & 1207 Tax',
          kt: 'KT 1.3',
          leftCue: 'High Reliefs, Wardship & Forest Fines',
          rightCue: '1207 Thirteenth on Moveables (£60k)',
          teacherLeft: 'Demesne sheriffs farmed higher increments as John turned feudal reliefs, heiress marriages, and scutage into weapons.',
          teacherRight: 'With council consent John taxed every landowner’s and peasant’s thirteenth penny on goods, raising ~£60,000.',
        },
        {
          boxNum: 6,
          date: '1189–1216',
          title: 'Open Fields vs Chartered Towns',
          kt: 'KT 1.4',
          leftCue: '3-Field Strips & Harvest Dependence',
          rightCue: 'Merchant Guilds & Royal Charters',
          teacherLeft: 'Nine in ten villagers farmed scattered strips in open fields, leaving a third fallow while owing lordly dues.',
          teacherRight: 'Towns like London and Lincoln bought royal charters allowing guilds, weekly markets, and freer status.',
        },
        {
          boxNum: 7,
          date: '1210–1216',
          title: 'Bristol Tallage & Crown Jewry',
          kt: 'KT 1.4',
          leftCue: 'Special Royal Property Exploited',
          rightCue: '66,000-Mark Tallage Ruins Families',
          teacherLeft: 'Legally the king’s protected chattels, Jewish lenders filled gaps Christian usury bans created across England.',
          teacherRight: 'In 1210 John jailed community leaders and imposed a 66,000-mark Bristol tallage—forcing families to flee or impoverish.',
        },
        {
          boxNum: 8,
          date: '1208–1215',
          title: 'Present King, Mounting Resentment',
          kt: 'KT 1.3',
          leftCue: 'John Supervises Eyres in Person',
          rightCue: 'Northern Barons Turn Towards Revolt',
          teacherLeft: 'Unlike absent Richard, John travelled relentlessly through shires hearing pleas, selling pardons, and auditing sheriffs.',
          teacherRight: 'Unforgiving personal justice plus steep taxes alienated northern barons long before Runnymede.',
        },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Feudal Society, Crown Finance & English Jewry (1189–1215)',
      specColLabel: 'Key Topic 1 Specification Event (1189–1215)',
      chronologyItems: [
        { letter: 'A', event: 'Barons in London back John over Arthur of Brittany, crowning him King of England', year: 'May 1199', order: 5 },
        { letter: 'B', event: 'King John forces the 66,000-mark Bristol Tallage upon England’s Jewish communities', year: 'Nov 1210', order: 8 },
        { letter: 'C', event: 'Indebted gentry and townsfolk besiege York’s Jewish community at Clifford’s Tower', year: 'March 1190', order: 2 },
        { letter: 'D', event: 'King Richard I is anointed and crowned at Westminster before riots break out in London', year: 'Sept 1189', order: 1 },
        { letter: 'E', event: 'John passes the thirteenth tax on moveables and income, raising nearly £60,000', year: 'Feb 1207', order: 7 },
        { letter: 'F', event: 'Hubert Walter becomes Chief Justiciar and later establishes the Archae Jewish debt registries', year: '1193–94', order: 3 },
        { letter: 'G', event: 'Arthur of Brittany disappears in John’s captivity at Rouen after Mirebeau', year: 'April 1203', order: 6 },
        { letter: 'H', event: 'Hubert Walter appoints local knights as keepers of the peace to strengthen shire law', year: '1195', order: 4 },
      ],
      causeConsequenceRows: [
        {
          cause: '1. Canon law bans Christians from usury while Angevin kings tax towns and barons heavily',
          prompt: 'Explain how Jewish financiers held a precarious position under royal protection:',
          answer: 'Crown Archae recorded loans so kings could inherit bonds and seize wealth, making Jewish lenders targets of debtor hatred.',
        },
        {
          cause: '2. King Richard I governs England mostly in absence via William Longchamp and Hubert Walter',
          prompt: 'Contrast how the two Chief Justiciars affected English stability in 1189–98:',
          answer: 'Arrogant Longchamp provoked rebellion in 1191, whereas Walter kept taxes flowing and local knights loyal.',
        },
        {
          cause: '3. John seizes Prince Arthur at Mirebeau (1202) and Arthur vanishes at Rouen (1203)',
          prompt: 'Explain why Arthur’s presumed murder damaged John far beyond Normandy:',
          answer: 'Breton and Angevin barons viewed Arthur as lawful heir; his unexplained death destroyed trust in John’s royal honour.',
        },
        {
          cause: '4. Townsfolk club together to buy royal charters from cash-hungry monarchs after 1189',
          prompt: 'Explain how charters transformed urban life compared with rural villein bondage:',
          answer: 'Freed from sheriff increments, burgesses ran guilds and courts, whereas villeins stayed bound to three-field lordly dues.',
        },
      ],
      titleRight: 'Paper 2 Option B2 Feature Drills (KT1 Exam Readiness)',
      drill1: {
        question: 'Describe two features of the role of sheriffs in English government, 1189–1216. [4 marks]',
        wagoll: 'One feature was financial extraction: county sheriffs collected royal demesne farm rents, Eyre court fines, and scutage arrears—paying increasing fixed annual profits (‘increments’) straight into the Winchester Exchequer.\n\nA second feature was law enforcement and castle custody: sheriffs summoned the shire court twice yearly, impounded rebel estates under royal forfeiture, and garrisoned Crown fortresses such as Dover and Scarborough.',
      },
      drill2: {
        question: 'Describe two features of medieval towns and their role in England, 1189–1216. [4 marks]',
        wagoll: 'One feature was chartered self-government: towns such as London and Lincoln paid lump sums for royal charters freeing burgesses from sheriff taxes and granting local mayors and borough courts.\n\nA second feature was regulated economic trade via merchant and craft guilds, which fixed fair weights and prices at weekly markets while attracting runaway villeins seeking freedom after living inside town walls for a year and a day.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Life & Government in England, 1189–1216',
      q4a: {
        stem: 'Describe two features of how King John raised revenue from his subjects between 1199 and 1214. [4 marks]',
        wagoll1: 'One feature was the aggressive exploitation of feudal incidents: John demanded massive inheritance reliefs—such as 7,000 marks from Nicholas de Stuteville—alongside selling wardships and widowed heiresses to the highest bidder.',
        wagoll2: 'A second feature was national taxation on moveable wealth and income, notably the 1207 Thirteenth, which levied one shilling per pound on every layperson’s goods and crops to raise roughly £60,000.',
      },
      q4b: {
        tariff: 'Question 2 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Hubert Walter was successful in governing England during Richard I’s absence, 1193–98. [12 marks]',
        stimulus: ['experience in law, Church, and royal administration', 'reforms to local policing and taxation'],
        wagoll: 'First, Hubert Walter combined unmatched dual authority across both Church and state that silenced elite rivals. Appointed Archbishop of Canterbury, Papal Legate, and Chief Justiciar in 1193, Walter enjoyed far higher prestige than fallen predecessor William Longchamp, uniting royal bishops and Anglo-Norman barons behind Richard I’s ransom and French war effort.\n\nSecond, Walter’s practical administrative reforms kept the shires orderly and the treasury solvent under severe pressure. In 1194 he ordered judicial Eyres and established the Archae (locked chests registering Jewish loans so debtors could not burn records like at York in 1190), while in 1195 he empowered local gentry knights as keepers of the peace to enforce the Hue and Cry and curb violent crime.\n\nFinally, beyond the stimulus bullets, Richard I’s total trust and clear strategic backing gave Walter decisive room to act. Having fought beside Richard at Acre and negotiated his German ransom, Walter faced no royal second-guessing—allowing him to even crush William FitzOsbert’s 1196 London tax protest before retiring undefeated as Archbishop in 1198.',
      },
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 16,
    dateRange: '1189–1204',
    title: 'Involvements Overseas, 1189–1204',
    subtitle: 'Third Crusade, Acre & Arsuf, Richard’s Ransom, Chateau Gaillard & Loss of Normandy',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B2) • King Richard I & King John, 1189–1216',
    runningFooterRight: 'Key Topic 2: Involvements Overseas, 1189–1204',
    lessonIndices: [4, 5, 6, 7],
    cover: {
      imgRel: '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg',
      mime: 'image/jpeg',
      alt: 'Limestone ruin of King Richard I’s fortress Chateau Gaillard perched high on a chalk cliff bend overlooking the River Seine at Les Andelys',
      caption: 'Château Gaillard above the River Seine (built 1196–98): Key fortress of Normandy',
      repo: 'Les Andelys / CC BY-SA 4.0',
      blurb1:
        'Called out by Pope Gregory VIII after Sultan Saladin’s victory at Hattin in 1187, Richard the Lionheart raised the Saladin Tithe and led knights, Welsh bowmen, sappers, and Templars eastward—capturing Acre and defeating Saladin at Arsuf yet halting short of Jerusalem.',
      blurb2:
        'On the homeward voyage Duke Leopold V seized Richard near Vienna, costing England a crushing 150,000-mark ransom. Freed in 1194, Richard engineered Château Gaillard in two years to shield Normandy—yet by March 1204 King John lost the castle, the duchy, and Anjou.',
      keyQuestion:
        'Why could Richard I defend the Angevin Empire from Acre to the Seine, whereas King John lost Normandy to Philip II in 1204?',
      hingeQuestion:
        'Why did building the most scientifically advanced concentric castle in twelfth-century Europe still fail to save Normandy once baronial loyalty collapsed under King John?',
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (1187–1204)',
      titleLeft: 'The Third Crusade, Acre, Arsuf & Stalemate in Outremer',
      titleRight: 'Capture, 150,000-Mark Ransom, Chateau Gaillard & 1204 Fall',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=richard_and_john`,
      leftBoxes: [
        {
          boxNum: 1,
          date: 'OCT 1187–JUL 1190',
          title: 'Hattin, Tithe & Vézelay Muster',
          kt: 'KT 2.1',
          leftCue: 'Indulgence & Saladin 10% Tithe',
          rightCue: 'Anglo-French Forces Meet at Vézelay',
          teacherLeft: 'Saladin’s July 1187 Hattin triumph sparked Audita Tremendi; Baldwin preached in Wales as the 10% Tithe raised bullion.',
          teacherRight: 'Richard and Philip II marched knights, infantry, Welsh archers, Templars, and Hospitallers from Vézelay.',
        },
        {
          boxNum: 2,
          date: 'JUN–SEP 1191',
          title: 'Siege of Acre & Battle of Arsuf',
          kt: 'KT 2.2',
          leftCue: 'Acre Falls (Jul); Philip Leaves',
          rightCue: 'Disciplined March Wins Arsuf (7 Sep)',
          teacherLeft: 'After seizing Cyprus and marrying Berengaria, Richard’s miners breached Acre (12 Jul); insulted Leopold and Philip departed.',
          teacherRight: 'Guarded by coastal fleet and heavy mail, Richard held formation under arrow storms to smash Saladin at Arsuf.',
        },
        {
          boxNum: 3,
          date: '1192–OCT 1192',
          title: 'Jerusalem Halt & Treaty of Jaffa',
          kt: 'KT 2.2',
          leftCue: 'Dry Wells & John’s Plotting',
          rightCue: '3-Year Truce & Christian Pilgrims',
          teacherLeft: 'Twice advancing within 12 miles, Richard refused to siege Jerusalem due to Saladin’s scorched earth and baronial splits.',
          teacherRight: 'Retaking Jaffa (Aug 1192), Richard agreed the 3-year Treaty of Jaffa keeping coastal strips and pilgrim access.',
        },
        {
          boxNum: 4,
          date: 'DEC 1192–FEB 1194',
          title: 'Dürnstein Capture & Ransom',
          kt: 'KT 2.3',
          leftCue: 'Adriatic Wreck & Leopold’s Grudge',
          rightCue: '150,000-Mark German Ransom Strain',
          teacherLeft: 'Shipwrecked near Aquileia, Richard was arrested near Vienna by Leopold V and sold to greedy Emperor Henry VI.',
          teacherRight: 'Eleanor levied 25% taxes, wool, and church plate to pay 100,000 marks immediately so Richard went free (Feb 1194).',
        },
      ],
      rightBoxes: [
        {
          boxNum: 5,
          date: 'MAR–APR 1194',
          title: 'John Forgiven & Winchester Crown',
          kt: 'KT 2.3',
          leftCue: 'Nottingham Retaken; “Mere Child”',
          rightCue: 'Second Crown-Wearing Resets Rule',
          teacherLeft: 'Returning to England, Richard reduced John’s Nottingham garrison and forgave his brother before heading to Normandy.',
          teacherRight: 'A ceremonial second crown-wearing at Winchester (April 1194) erased captivity’s stain and rallied barons.',
        },
        {
          boxNum: 6,
          date: '1196–1199',
          title: 'Chateau Gaillard Built on Seine',
          kt: 'KT 2.4',
          leftCue: '£12k+ Fortress & Concentric Rings',
          rightCue: 'Richard Dies at Chalus (1199)',
          teacherLeft: 'Brushing aside treaties, Richard spent £12,000–£20,000 building stone curtain walls and machicolations above Les Andelys.',
          teacherRight: 'Just as Richard recovered lost Vexin castles, a crossbow bolt at Chalus killed him (April 1199).',
        },
        {
          boxNum: 7,
          date: '1200–1203',
          title: 'Le Goulet & Lusignan Missteps',
          kt: 'KT 2.4',
          leftCue: 'John Pays 20,000-Mark Fine (1200)',
          rightCue: 'Isabella Marriage & Arthur Scandal',
          teacherLeft: 'John recognised Philip II’s overlordship at Le Goulet (1200), then infuriated Lusignan vassals by marrying Isabella.',
          teacherRight: 'Summoned to Paris as a rebel vassal (1202) and blamed for Arthur’s death (1203), John lost French barons.',
        },
        {
          boxNum: 8,
          date: 'AUG 1203–JUN 1204',
          title: 'Fall of Chateau Gaillard & Normandy',
          kt: 'KT 2.4',
          leftCue: '8-Month Blockade & Latrine Breach',
          rightCue: 'John Flees to England; Cash Loss',
          teacherLeft: 'Roger de Lacy’s starving garrison held eight months until French sappers breached the castle (6 March 1204).',
          teacherRight: 'Rather than fight without loyal barons or silver, John sailed to England as Rouen surrendered (June 1204).',
        },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing the Third Crusade, Ransom & Loss of Normandy (1187–1204)',
      specColLabel: 'Key Topic 2 Specification Event (1187–1204)',
      chronologyItems: [
        { letter: 'A', event: 'Chateau Gaillard surrenders to King Philip II of France after an eight-month siege', year: 'March 1204', order: 8 },
        { letter: 'B', event: 'Richard I defeats Saladin’s cavalry ambush in disciplined march order at Arsuf', year: 'Sept 1191', order: 3 },
        { letter: 'C', event: 'Sultan Saladin crushes the Crusader army at Hattin and captures Jerusalem', year: '1187', order: 1 },
        { letter: 'D', event: 'King John signs the Treaty of Le Goulet, accepting Philip II as overlord of his French lands', year: 'May 1200', order: 7 },
        { letter: 'E', event: 'Duke Leopold V of Austria arrests disguised Richard I near Vienna at Erdberg', year: 'Dec 1192', order: 4 },
        { letter: 'F', event: 'Richard I captures Acre alongside Philip II before quarrels split the Christian camp', year: 'July 1191', order: 2 },
        { letter: 'G', event: 'Richard I begins building his master concentric fortress of Chateau Gaillard on the Seine', year: '1196', order: 6 },
        { letter: 'H', event: 'Freed upon payment of 100,000 marks down, Richard holds a second crown-wearing at Winchester', year: 'Apr 1194', order: 5 },
      ],
      causeConsequenceRows: [
        {
          cause: '1. Richard strips Duke Leopold’s banner from Acre’s walls and publicly scorns Philip II’s departure',
          prompt: 'Explain the personal and political consequence during Richard’s winter 1192 voyage home:',
          answer: 'Forced overland through Austria after shipwreck, Richard walked straight into vengeful Leopold V’s ambush near Vienna.',
        },
        {
          cause: '2. Emperor Henry VI demands 150,000 marks (£100,000) to release King Richard from Trifels',
          prompt: 'Explain how raising the ransom affected both English taxpayers and the Church in 1193–94:',
          answer: 'Eleanor levied a 25% income tax, seized Cistercian wool clips, and melted gold chalices—leaving England cash-starved.',
        },
        {
          cause: '3. Saladin poisons wells around Jerusalem while French barons split from Richard’s camp (1192)',
          prompt: 'Explain why victorious Richard halted 12 miles from Jerusalem and signed the Treaty of Jaffa:',
          answer: 'Without secure desert water or knights to garrison Jerusalem once crusaders sailed home, siege meant certain disaster.',
        },
        {
          cause: '4. John marries Hugh de Lusignan’s fiancée Isabella without compensation and Arthur disappears (1203)',
          prompt: 'Explain why this ruined John’s ability to defend Normandy against Philip II in 1203–04:',
          answer: 'Normandy’s castles opened their gates to Philip because vassals saw John break feudal law and betray their trust.',
        },
      ],
      titleRight: 'Paper 2 Option B2 Feature Drills (KT2 Exam Readiness)',
      drill1: {
        question: 'Describe two features of how England raised Richard I’s ransom in 1193–94. [4 marks]',
        wagoll: 'One feature was emergency national income and wool taxation organised by Queen Eleanor and Hubert Walter, imposing a quarter (25%) tax on every layperson’s income and goods alongside confiscating a year’s sheep wool from Cistercian monasteries.\n\nA second feature was stripping Church treasures and royal scutage: cathedrals surrendered golden plate and chalices while knights paid 20 shillings per fee to build the 100,000-mark down payment sent to Germany in February 1194.',
      },
      drill2: {
        question: 'Describe two features of how Chateau Gaillard was defended during the siege of 1203–04. [4 marks]',
        wagoll: 'One feature was its concentric stone design and steep cliff position under Constable Roger de Lacy, combining a sheer drop to the River Seine, angled fluted inner walls that deflected missiles, and stone machicolations.\n\nA second feature was de Lacy’s ruthless endurance across an eight-month French river blockade: turning out 400 non-combatant civilians into the freezing ditches to preserve rations until sappers breached the weakened outworks in March 1204.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Involvements Overseas, 1189–1204',
      q4a: {
        stem: 'Describe two features of the English crusading army that fought in the Third Crusade, 1189–92. [4 marks]',
        wagoll1: 'One feature was its broad social and multi-regional composition: heavy Anglo-Norman knights marched alongside English infantrymen, fierce Welsh longbowmen, expert siege miners, and crossbowmen financed by the 1188 Saladin Tithe.',
        wagoll2: 'A second feature was strict royal discipline and dedicated fleet support: Richard’s Mediterranean ships hauled food, horses, and felt-and-mail armour south along the coast while religious Knights Templar guarded the rear.',
      },
      q4b: {
        tariff: 'Question 2 &bull; Explain Why [12 Marks]',
        stem: 'Explain why King Richard I failed to recapture Jerusalem during the Third Crusade (1191–92). [12 marks]',
        stimulus: ['Saladin’s scorched-earth tactics and leadership', 'divisions among the crusader leaders and fear of losing Jerusalem after departure'],
        wagoll: 'First, Sultan Saladin’s shrewd scorched-earth defence turned Jerusalem’s barren hills into a deadly trap for any besieging Christian army. After his cavalry defeat at Arsuf in September 1191, Saladin poisoned rural wells, burned crops, dismantled Ascalon’s walls, and fortified Jerusalem’s Tower of David—meaning Richard’s supply lines from coastal Jaffa stretched across parched hills vulnerable to guerrilla ambushes.\n\nSecond, bitter divisions among the crusading leaders left Richard with neither the unity nor the winter numbers to hold the city. Having quarrelled openly over Conrad of Montferrat and Cyprus, Philip II Augustus abandoned the crusade after Acre in July 1191, taking French knights home, while Leopold of Austria left soon after—exposing harsh tensions between the remaining French duke of Burgundy and English troops.\n\nFinally, beyond the prompts, Richard recognised a crucial strategic problem: winning Jerusalem would fail as soon as crusaders sailed home. As Knights Templar and Hospitaller advisors warned in June 1192, once pilgrim knights returned to Europe—and with brother John plotting in England—a tiny Christian garrison inside inland Jerusalem would be starved out by Saladin’s intact Egyptian and Syrian armies, leading Richard to secure coastal Jaffa instead.',
      },
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 16,
    dateRange: '1205–16',
    title: 'King John’s Downfall, 1205–16',
    subtitle: 'Pope Innocent III & Interdict, Bouvines, Magna Carta, Barons’ War & 1216 Succession',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B2) • King Richard I & King John, 1189–1216',
    runningFooterRight: 'Key Topic 3: King John’s Downfall, 1205–16',
    lessonIndices: [8, 9, 10, 11],
    cover: {
      imgRel: '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg',
      mime: 'image/jpeg',
      alt: 'Original June 1215 sheepskin parchment charter of Magna Carta written in Latin iron-gall ink at Runnymede',
      caption: 'Magna Carta (BL Cotton MS Augustus II.106, June 1215): Runnymede Charter',
      repo: 'British Library / Public Domain',
      blurb1:
        'Following the 1204 catastrophe, John collided head-on with Pope Innocent III over Stephen Langton—enduring a five-year Papal Interdict and Excommunication until bowing at Dover in May 1213 while crushing baronial wallets with eleven scutages and arbitrary punishments.',
      blurb2:
        'When John’s continental coalition shattered at Bouvines in July 1214, rebel barons seized London and forced Magna Carta at Runnymede. Within months civil war and Prince Louis’s invasion engulfed England—until John’s death in October 1216 let William Marshal save nine-year-old Henry III.',
      keyQuestion:
        'How did the Papal Interdict, defeat at Bouvines, and arbitrary fiscal rule provoke Magna Carta—and how did William Marshal snatch victory in 1217?',
      hingeQuestion:
        'Why did King John’s surrender of his kingdom as a papal fief in 1213 fail to protect him from armed baronial rebellion just two years later?',
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (1205–1216)',
      titleLeft: 'Papal Interdict, Excommunication, De Braose & Bouvines',
      titleRight: 'Magna Carta, First Barons’ War, John’s Death & Regency Victory',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=richard_and_john`,
      leftBoxes: [
        {
          boxNum: 1,
          date: '1205–MAR 1208',
          title: 'Canterbury Row & Papal Interdict',
          kt: 'KT 3.1',
          leftCue: 'Langton Chosen Over John de Grey',
          rightCue: 'Church Doors Shut (March 1208)',
          teacherLeft: 'Innocent III rejected both disputed Canterbury candidates in 1207 and consecrated English scholar Stephen Langton.',
          teacherRight: 'Infuriated John exiled bishops and suffered the March 1208 Interdict, halting public Mass and churchyard burials.',
        },
        {
          boxNum: 2,
          date: 'NOV 1209–1212',
          title: 'Excommunication & De Braose',
          kt: 'KT 3.1/2',
          leftCue: 'John Cursed; Seizes Church Cash',
          rightCue: 'Maud Starved; 1212 Plot Uncovered',
          teacherLeft: 'Excommunicated in Nov 1209, John seized wealthy vacant sees, collecting huge cash while Poitevin favourites thrived.',
          teacherRight: 'Starving debtor Maud de Braose at Windsor (1210) terrified barons into plotting John’s murder in 1212.',
        },
        {
          boxNum: 3,
          date: 'MAY 1213–JUL 1214',
          title: 'Dover Peace & Bouvines Disaster',
          kt: 'KT 3.1/2',
          leftCue: 'Papal Fief + 1,000-Mark Tribute',
          rightCue: 'Philip II Wins Bouvines (27 Jul)',
          teacherLeft: 'Dreading a papal-backed French crusade, John met Pandulf at Dover (1213), becoming a papal vassal paying 1,000 marks/yr.',
          teacherRight: 'Spending English tax cash on allies, John lost at Roche-au-Moine while Philip smashed Otto IV at Bouvines.',
        },
        {
          boxNum: 4,
          date: 'MAY–15 JUN 1215',
          title: 'London Falls & Runnymede Charter',
          kt: 'KT 3.3',
          leftCue: 'Barons Take London (17 May 1215)',
          rightCue: 'Magna Carta Sealed at Runnymede',
          teacherLeft: 'Northern rebels (‘Army of God’) marched south after John stalled, entering London while rich merchants backed them.',
          teacherRight: 'Cornered on Thames meadow Runnymede (15 June), John sealed Magna Carta limiting reliefs, justice sales, and tax.',
        },
      ],
      rightBoxes: [
        {
          boxNum: 5,
          date: 'AUG–NOV 1215',
          title: 'Papal Annulment & Rochester Siege',
          kt: 'KT 3.3',
          leftCue: 'Innocent III Cancels Magna Carta',
          rightCue: 'Pig-Fat Fire Breaches Rochester',
          teacherLeft: 'Pope Innocent III declared Clause 61 void under feudal law (24 Aug) while rebels summoned Prince Louis of France.',
          teacherRight: 'Using 40 fat bacon pigs to burn timber props, John’s miners brought down Rochester Castle keep (Nov 1215).',
        },
        {
          boxNum: 6,
          date: 'MAY–OCT 1216',
          title: 'Prince Louis Invades; John Dies',
          kt: 'KT 3.3/4',
          leftCue: 'Louis Takes London; Dover Holds',
          rightCue: 'Wash Loss & Newark Death (19 Oct)',
          teacherLeft: 'Landing at Thanet (May 1216), Louis took Winchester and half the barons as Hubert de Burgh defended Dover.',
          teacherRight: 'Swamped by tides crossing the Wash and racked by dysentery, John died at Newark Castle (18–19 October 1216).',
        },
        {
          boxNum: 7,
          date: '28 OCT–NOV 1216',
          title: 'Henry III Crowned & Bristol Charter',
          kt: 'KT 3.4',
          leftCue: 'Gold Chaplet Crowns 9-Year-Old Boy',
          rightCue: 'Marshal Reissues Magna Carta',
          teacherLeft: 'Without Westminster regalia, loyal bishops crowned nine-year-old Henry III at Gloucester Abbey on 28 October 1216.',
          teacherRight: 'Veteran Protector William Marshal reissued Magna Carta at Bristol (12 Nov)—stripping excuses to fight for Louis.',
        },
        {
          boxNum: 8,
          date: 'MAY–SEP 1217',
          title: 'Lincoln Fair, Sandwich & Lambeth',
          kt: 'KT 3.4',
          leftCue: 'Marshal & Nicola Rescue Lincoln',
          rightCue: 'Hubert’s Ships & Peace (Sept 1217)',
          teacherLeft: 'After castellan Nicola de la Haye held Lincoln Castle, Marshal smashed Franco-rebel besiegers (20 May 1217).',
          teacherRight: 'De Burgh’s fleet sank French reinforcements off Sandwich (August), forcing Louis out under Treaty of Lambeth.',
        },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing the Interdict, Bouvines, Magna Carta & Barons’ War (1208–17)',
      specColLabel: 'Key Topic 3 Specification Event (1208–17)',
      chronologyItems: [
        { letter: 'A', event: 'William Marshal and Nicola de la Haye crush Franco-rebel forces at the Battle of Lincoln', year: 'May 1217', order: 8 },
        { letter: 'B', event: 'King John yields England to Pandulf as a papal fief at Dover to avert a French invasion', year: 'May 1213', order: 3 },
        { letter: 'C', event: 'Pope Innocent III places England under Interdict, closing church doors across the realm', year: 'March 1208', order: 1 },
        { letter: 'D', event: 'Cornered on Thames meadow Runnymede, King John seals Magna Carta with his Great Seal', year: '15 Jun 1215', order: 5 },
        { letter: 'E', event: 'Battered by dysentery after losing baggage in the Wash, King John dies at Newark Castle', year: 'Oct 1216', order: 6 },
        { letter: 'F', event: 'Philip II Augustus shatters John’s German-Flemish coalition at the Battle of Bouvines', year: 'July 1214', order: 4 },
        { letter: 'G', event: 'John orders Maud de Braose and her son starved inside Windsor Castle after a debt feud', year: '1210', order: 2 },
        { letter: 'H', event: 'William Marshal reissues Magna Carta at Bristol on behalf of young King Henry III', year: 'Nov 1216', order: 7 },
      ],
      causeConsequenceRows: [
        {
          cause: '1. John refuses Pope Innocent III’s choice of Archbishop Stephen Langton (1207–08)',
          prompt: 'Explain how the Interdict and Excommunication affected both parishioners and Crown cash:',
          answer: 'Churches locked doors and barred churchyard burials for years, while John seized rich bishoprics to fund war.',
        },
        {
          cause: '2. John loses at Roche-au-Moine while Philip II smashes John’s allies at Bouvines (July 1214)',
          prompt: 'Explain why military defeat triggered armed rebellion by English barons in spring 1215:',
          answer: 'Eleven scutages had bought humiliation instead of Normandy; northerners refused fresh demands and took London.',
        },
        {
          cause: '3. Clause 61 sets up a twenty-five-baron committee empowered to distrain royal castles',
          prompt: 'Explain why both King John and Pope Innocent III rejected Magna Carta by August 1215:',
          answer: 'John felt blackmailed by vassals; Innocent annulled it as coerced treason, pushing barons to invite Prince Louis.',
        },
        {
          cause: '4. King John dies at Newark in October 1216, leaving innocent nine-year-old Henry III',
          prompt: 'Explain how William Marshal’s Bristol Charter destroyed Prince Louis’s baronial support:',
          answer: 'Reissuing Magna Carta removed rebels’ grievance against a hated tyrant—turning English lords against foreign Louis.',
        },
      ],
      titleRight: 'Paper 2 Option B2 Feature Drills (KT3 Exam Readiness)',
      drill1: {
        question: 'Describe two features of how King John’s quarrels with the barons escalated between 1204 and 1214. [4 marks]',
        wagoll: 'One feature was relentless arbitrary taxation without baronial consent: John demanded eleven scutages in sixteen years, charged crippling inheritance reliefs up to 10,000 marks, and rewarded loyal Poitevin mercenaries over English peers.\n\nA second feature was deep personal terror and distrust: seizing baronial sons as hostages and starving Maud de Braose and her son inside Windsor in 1210 convinced lords by the 1212 Plot that no noble family was safe.',
      },
      drill2: {
        question: 'Describe two problems facing Henry III’s supporters immediately after King John’s death in October 1216. [4 marks]',
        wagoll: 'One feature was massive territorial occupation by a rival French claimant: Prince Louis controlled London, Westminster Abbey (holding the real coronation crown), and over half of England’s rebel-held counties and eastern ports.\n\nA second feature was dangerous minority kingship and empty royal coffers: Henry III was only nine years old, had to be crowned rapidly at Gloucester using his mother’s gold circlet, and needed loyal barons to unite around aging regent William Marshal.',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: King John’s Downfall, 1205–16',
      q4a: {
        stem: 'Describe two features of Magna Carta sealed at Runnymede in June 1215. [4 marks]',
        wagoll1: 'One feature was protecting free people and barons against arbitrary royal justice and extortion: Clause 2 capped feudal inheritance reliefs at £100 per barony, while Clauses 39 and 40 barred unlawful imprisonment and promised never to sell or delay justice.',
        wagoll2: 'A second feature was creating an enforcement mechanism under Clause 61: twenty-five elected barons were authorised to monitor John’s compliance and legally seize royal castles and lands if the king broke his promises.',
      },
      q4b: {
        tariff: 'Question 2 &bull; Explain Why [12 Marks]',
        stem: 'Explain why English barons rebelled against King John in 1215. [12 marks]',
        stimulus: ['King John’s financial exactions and scutage', 'defeat at the Battle of Bouvines (1214)'],
        wagoll: 'First, John’s relentless financial exactions drained baronial estates year after year without restoring their lost French lands. Charging eleven scutages—nearly every year—alongside crushing 7,000-to-10,000-mark inheritance reliefs, forest fines, and the 1207 thirteenth drove peers into Jewish and Crown debt, leaving barons angry that John bled them dry solely to enrich mercenary Poitevin favourites.\n\nSecond, John’s humiliating failure to regain Normandy at the Battle of Bouvines in July 1214 shattered his last shred of military credibility. Having spent nearly 200,000 marks wrung from England on German and Flemish allies, John fled back empty-handed from Poitou as Philip II crushed Otto IV’s coalition—prompting northerners to refuse John’s fresh 1214 Poitou scutage outright.\n\nFinally, beyond the stimulus prompts, John’s arbitrary cruelty and distrust convinced barons he could never be bound by unwritten feudal custom. Seizing noble children as hostages and starving Maud de Braose and her son at Windsor in 1210 made peers fear for their lives, pushing rebel Robert FitzWalter’s ‘Army of God’ to march on London in May 1215 once peaceful talks failed.',
      },
    },
  },
};

function renderCoverChecklistRows(specBox) {
  const groups = specBox.subtopics || [];
  return groups
    .map((g, gIdx) => {
      const cleanTitle = String(g.title || '').replace(/^\d+[\.\s]+/, '').trim();
      const hdr = `
      <tr style="background: #eff6ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; color: #1b365d; text-transform: uppercase; letter-spacing: 0.2px;">
          ${gIdx + 1}. ${esc(cleanTitle)}
        </td>
      </tr>`;
      const pts = (g.items || [])
        .map(
          (item) => `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 2.4px 7px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.2; color: #0f172a; border-right: 1px solid #cbd5e1;">
          ${esc(String(item || '').replace(/\bT he\b/g, 'The'))}
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
          <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #1b365d; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle;">
          <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #1b365d; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
      </tr>`,
        )
        .join('');
      return hdr + pts;
    })
    .join('');
}

function renderB2FrontCover(booklet, totalPages = 16) {
  const cv = booklet.cover;
  const coverDiskPath = path.join(ROOT, 'public', cv.imgRel.replace(/^\//, ''));
  const coverB64 = `data:${cv.mime};base64,${fs.readFileSync(coverDiskPath).toString('base64')}`;
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=richard_and_john&lesson=lesson_${booklet.lessonIndices[0] + 1}`);
  const specBox = buildB2SpecBox(booklet.keyTopicNum);
  const plcRowsHtml = renderCoverChecklistRows(specBox);

  return `
  <div class="page page-container recto-page" id="page-1" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4px;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1b365d; padding-bottom: 2.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; color: #1b365d;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #ffffff; background: #1b365d; padding: 1.5px 8px; border-radius: 2px;">
          Edexcel GCSE (9&ndash;1) &bull; Paper 2 Option B2 (1HI0/B2)
        </span>
      </div>

      <div style="display: grid; grid-template-columns: 1.6fr 1fr 0.9fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 44px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 42px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 48px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Target:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #0b192e 0%, #1b365d 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; gap: 10px; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #fcd34d; margin-bottom: 1px;">
            Key Topic ${booklet.keyTopicNum} Pupil Workbook (${totalPages} Pages &bull; ${esc(booklet.dateRange)})
          </div>
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16.5pt; font-weight: 900; margin: 0 0 1px 0; line-height: 1.08; color: #ffffff;">
            ${esc(booklet.title)}
          </h1>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #f8fafc; font-weight: 500;">
            ${esc(booklet.subtitle)}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f223d; line-height: 1.05;">Audio</span>
        </div>
      </div>

      <div style="border: 1.4px solid #1b365d; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 58mm 1fr; background: #ffffff;">
          <div style="height: 44mm; background: #0f172a; border-right: 1.4px solid #1b365d; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(cv.alt)}" class="archival-image" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <div style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;" data-cover-blurb-box>
            <div>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0 0 5px 0;">
                ${esc(cv.blurb1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0;">
                ${esc(cv.blurb2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3px solid #b45309; background: #fffbeb; padding: 3.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.24; color: #0f172a; margin-top: 3px;">
              <strong style="color: #1b365d; text-transform: uppercase;">Key Question:</strong> <em>${esc(cv.keyQuestion)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; padding: 2px 8px; border-top: 1.1px solid #1b365d; background: #f8fafc;">
          <span><em>${esc(cv.caption)}</em></span>
          <span style="font-weight: 700;">${esc(cv.repo)}</span>
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #1b365d; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1b365d; color: #ffffff; padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>${esc(specBox.title)}</span>
          <span>Tick as Mastered</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.2px solid #1b365d; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 7px; text-align: left; border-right: 1px solid #cbd5e1;">Official Pearson Edexcel Specification Content (1189&ndash;1216)</th>
              <th style="padding: 2px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 2px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1b365d; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f223d; color: #ffffff; padding: 2px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>Edexcel Paper 2 Booklet B Option B2 (1HI0/B2) Exam Structure</span>
          <span>32 Marks &bull; 55 Minutes &bull; 0 SPaG</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; padding: 4px; background: #f8fafc;">
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #0284c7; background: #ffffff; padding: 3px 6px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #0369a1;">Q4(a) &bull; 4m (6 mins)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Describe two distinct features with exact B2 detail (2 &times; 2m).</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #0f766e; background: #ffffff; padding: 3px 6px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #0f766e;">Q4(b) &bull; 12m (19 mins)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">3 PEEL paragraphs (2 stimulus + 1 own knowledge; max 8/12 without).</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #b91c1c; background: #ffffff; padding: 3px 6px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #b91c1c;">Q4(c) &bull; 16m (30 mins)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Choose (c)(i) or (c)(ii): weigh FOR &amp; AGAINST + verdict (0 SPaG).</div>
          </div>
        </div>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

function renderClassicFooter(pageNum, booklet, totalPages = 16) {
  if (pageNum === totalPages) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</span>
      </div>`;
  }
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${esc(booklet.runningFooterLeft)}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${esc(booklet.runningFooterRight)}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderTopicLedOrganiserStrip(cfg) {
  const rg = cfg.rectoGraphic || {};
  const pills = (cfg.stages || [])
    .slice(0, 5)
    .map(
      (st) =>
        `<span style="border: 1px solid #000000; border-radius: 2px; padding: 1px 4px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; background: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${st.step}. ${esc(st.title || st.date)}</span>`,
    )
    .join('');

  return `
      <div style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; border-radius: 2.5px; padding: 2.5px 6px; background: #f4f4f5; margin-bottom: 3px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">Concept Organiser &bull; ${esc(rg.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-style: italic; color: #000000; white-space: nowrap;">Apply stages 1&ndash;5</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.18; margin: 1px 0 2px 0;">${esc(rg.subtitle)}</div>
        <div style="display: flex; flex-wrap: wrap; gap: 3px;">${pills}</div>
      </div>`;
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=richard_and_john&lesson=${cfg.lessonId}`;
  const rx = cfg.extended;
  const isThematic = cfg.spineMode === 'thematic';

  const roadmapRowsHtml = cfg.stages
    .map((st, idx) => {
      const pillText = isThematic ? st.theme || st.date || '' : st.date || '';
      return `
        <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.22; border-bottom: ${idx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${idx < cfg.stages.length - 1 ? '1.8px' : '0'};">
          <span style="font-weight: 900; font-size: 7.5pt; min-width: 18px; color: #000000;">Q${st.step}.</span>
          <span style="font-weight: 800; font-size: 7.2pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(pillText)}</span>
          <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.questionHeading)}</span>
        </div>`;
    })
    .join('\n');

  // Strict mandate: Stage 1 worked Cornell shorthand on KT1 Enquiry 1 (Page 2) ONLY
  const workedAttr =
    leftPageNum === 2 && booklet.keyTopicNum === 1
      ? `data-worked-cue="Q1. 1189–1216" data-worked-note="[MODELLED Q1 NOTE] King owns land → ~200 tenants-in-chief → knights owe 40 days → villeins owe labour service"`
      : '';

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  const neutralConnectives =
    rx.type === 'evaluative_16'
      ? 'Initially &bull; Furthermore &bull; By contrast &bull; Crucially, this meant &bull; Consequently &bull; Overall judgement'
      : 'First &bull; Moreover &bull; Crucially, this caused &bull; Beyond the prompt &bull; Consequently &bull; Directly leading to';

  const methodStripHtml =
    rx.type === 'evaluative_16'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">1. Case FOR Statement</strong>
            <span>Opening thesis + B2 evidence explaining why stated factor mattered</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">2. Counter-Factors</strong>
            <span>Weigh two rival factors + own knowledge beyond bullets (cap 11/16 if &lt;3 aspects)</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">3. Criteria Verdict</strong>
            <span>Judgement weighing trigger vs decisive root cause (0 SPaG)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Stages 1&ndash;5 &bull; <strong>Connectives:</strong> <em>${neutralConnectives}</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Para 1 &bull; Reason 1</strong>
            <span>Clear causal factor + exact B2 detail + explain <em>why</em> outcome occurred</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Para 2 &bull; Reason 2</strong>
            <span>Second factor + dates/names + direct link back to exact question</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Para 3 &bull; Own Knowledge</strong>
            <span>Independent factor beyond the 2 stimulus bullets (capped 8/12 without)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Stages 1&ndash;5 &bull; <strong>Connectives:</strong> <em>${neutralConnectives}</em>
        </div>`;

  const stimulusHtml =
    Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.15; color: #000000;">
          <strong>You may use:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  const totalRectoMarks = 4 + rx.marks;
  const totalRectoMins = rx.marks === 16 ? 30 : 24;

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'richard_and_john',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.0,
        })}
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span>Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 3.5px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          ${cfg.code} &bull; Edexcel Paper 2 (Option B2 / 1HI0/B2) Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${totalRectoMarks} Marks Total &bull; ${totalRectoMins} Minutes
        </span>
      </div>

      ${renderTopicLedOrganiserStrip(cfg)}

      <div style="border-top: 1.2px solid #000000; border-bottom: 0.8px dashed #000000; padding: 2.5px 2px 2px 2px; margin-bottom: 1px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">
            Question 1(a) &amp; 1(b) &bull; Describe Features (5 mins &bull; 2 &times; 2m)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.16;">
          ${formatMarksNowrap(esc(cfg.q1.question))}
        </div>
      </div>

      <div style="flex-shrink: 0; margin-bottom: 4px;">
        <div class="task-line" style="height: 8.5mm; display: flex; align-items: flex-end; padding-bottom: 1.5px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800;">Feature 1:</div>
        <div class="task-line" style="height: 8.5mm;"></div>
        <div class="task-line" style="height: 8.5mm; display: flex; align-items: flex-end; padding-bottom: 1.5px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800;">Feature 2:</div>
        <div class="task-line" style="height: 8.5mm;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">
              ${rx.tariff}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${rx.marks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(rx.stem))}
          </div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCentrefoldTimeline(booklet, leftPageNum = 8, rightPageNum = 9, totalPages = 16) {
  const cf = booklet.centrefold;
  const timelineQrSvg = generateQrSvg(cf.qrUrl);

  const renderNodes = (boxes) =>
    boxes
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 9px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.1pt; font-weight: 900;">${esc(b.date)}</span>
              <span style="color: #ffffff;">${esc(b.title)}</span>
              <span style="font-size: 5.9pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${esc(cf.subtitle)}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${esc(cf.titleLeft)}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.8pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8&ndash;9):</strong> Retrieve your keywords and branch out your mind-map across the open page (Causes, Leaders &amp; Key Details to the left &bull; Direct Consequences to the right).
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Specification Spine Continues Across Centrefold (Page 9) &#10132;
        </span>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cf.titleRight)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.8pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological chains across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14&ndash;15.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Chronological Spine Complete &#10132;
        </span>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWorkoutSpread(booklet, totalPages = 16) {
  const wk = booklet.workout;
  const seqRowsHtml = wk.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${item.letter}</td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.4pt; line-height: 1.15; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.2px solid #000000; height: 13px; width: 100%;"></div></td>
        <td style="width: 16mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 18px; height: 16px; border: 1.3px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(wk.kicker)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A&ndash;H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Month/Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${esc(wk.specColLabel)}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Q4(a) Two-Features Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border-top: 1.4px solid #000000; padding: 4px 2px 0 2px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">Q4(a) Two-Features Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(dr.question))}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px; margin-bottom: 2px; flex-shrink: 0;">
            <strong>Checklist:</strong> &#9633; Feature 1 stated + specific detail (2m) &nbsp;&bull;&nbsp; &#9633; Feature 2 stated + specific detail (2m)
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>`,
          )
          .join('\n')}
      </div>
      ${renderClassicFooter(13, booklet, totalPages)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const mm = booklet.miniMock;
  const stimulusBoxHtml =
    Array.isArray(mm.q4b.stimulus) && mm.q4b.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.9pt; line-height: 1.2; color: #000000;">
          <strong>You may use the following in your answer:</strong>
          <div style="margin: 1.5px 0 1.5px 6px;">&bull; ${esc(mm.q4b.stimulus[0])}<br>&bull; ${esc(mm.q4b.stimulus[1])}</div>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 5px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">24 Minutes &bull; Total Score (pp. ${leftPageNum}&ndash;${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700; white-space: nowrap;">Answer BOTH 4(a) (p. ${leftPageNum}) and 4(b) (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>4(a)</strong> &nbsp;${formatMarksNowrap(esc(mm.q4a.stem))}</div>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        <div style="flex: 1; min-height: 0; border-top: 1.4px solid #000000; padding: 4px 2px 0 2px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Feature 1 (Identify feature + supporting historical detail):</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
        <div style="flex: 1; min-height: 0; border-top: 1.4px solid #000000; padding: 4px 2px 0 2px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Feature 2 (Identify second feature + supporting historical detail):</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${mm.q4b.tariff} &bull; Unscaffolded Exam Practice (18 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>4(b)</strong> &nbsp;${formatMarksNowrap(esc(mm.q4b.stem))}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700;">Record your total (/16) on the Back Cover (Page ${totalPages})</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6.2mm;"></div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

/**
 * Outside Back Cover & Expanded Assessment Record (Page 16),
 * modeled directly on renderWfBackCover in scripts/render_medicine_western_front_twopage_workbook.cjs.
 */
function wordTrim(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return sp > Math.floor(max * 0.5) ? cut.slice(0, sp) : cut;
}

const QR_SHORT_LABELS = {
  'KT 1.1': 'Feudal & Church',
  'KT 1.2': 'Kingship & Coup',
  'KT 1.3': 'Sheriffs & Tax',
  'KT 1.4': 'Towns & Jewry',
  'KT 2.1': 'Crusade & Army',
  'KT 2.2': 'Acre & Arsuf',
  'KT 2.3': '1192–94 Ransom',
  'KT 2.4': 'Château Gaillard',
  'KT 3.1': 'Papal Interdict',
  'KT 3.2': 'Tax & Bouvines',
  'KT 3.3': 'Magna Carta',
  'KT 3.4': '1216 Recovery',
};

function renderB2BackCover(booklet, totalPages = 16) {
  const { lessons } = booklet;
  const assessmentRows = [
    ...lessons.map((l) => {
      const extTopic = wordTrim(l.subTitle.split('&mdash;')[0].split('—')[0], 42);
      const extFocus =
        l.extended.marks === 16
          ? `<strong>Q4(c):</strong> Essay &mdash; ${extTopic} [16m]`
          : `<strong>Q4(b):</strong> Explain Why &mdash; ${wordTrim(l.subTitle, 40)} [12m]`;
      return {
        enquiry: l.code,
        q1: `<strong>Q4(a):</strong> Two Features &mdash; ${wordTrim(l.subTitle, 42)} [4m]`,
        p1: l.pages.split('–')[1] ? `p. ${l.pages.split('–')[1]}` : l.pages,
        max1: 4,
        q2: extFocus,
        p2: l.pages,
        max2: l.extended.marks,
      };
    }),
    {
      enquiry: `KT${booklet.keyTopicNum}.W`,
      q1: '<strong>Task A+B:</strong> 8-Event Chronology &amp; Causal Matrix [12m]',
      p1: 'p. 12',
      max1: 12,
      q2: '<strong>Drills 1&ndash;2:</strong> Twin Q4(a) Two-Features Drills [8m]',
      p2: 'p. 13',
      max2: 8,
    },
    {
      enquiry: `KT${booklet.keyTopicNum}.M`,
      q1: '<strong>Mini-Mock Q4(a):</strong> Closed-Book Two Features [4m]',
      p1: 'p. 14',
      max1: 4,
      q2: '<strong>Mini-Mock Q4(b):</strong> Closed-Book Explain Why [12m]',
      p2: 'p. 15',
      max2: 12,
    },
  ];

  const tableBodyHtml = assessmentRows
    .map(
      (item) => `
      <tr style="border-bottom: 1px dashed #cbd5e1;">
        <td rowspan="2" style="padding: 8px 4px; text-align: center; font-weight: 900; font-size: 8.6pt; border-right: 1.2px solid #cbd5e1; background: #f0f4f9; color: #0f284e; vertical-align: middle;">
          ${esc(item.enquiry)}
        </td>
        <td style="padding: 8px 7px; font-weight: 600; line-height: 1.28; border-right: 1.2px solid #cbd5e1; font-size: 7.7pt; color: #0f284e;">
          ${item.q1}
        </td>
        <td style="padding: 8px 4px; text-align: center; font-weight: 800; font-size: 7.8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${esc(item.p1)}
        </td>
        <td style="padding: 8px 4px; text-align: center; font-size: 8.6pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max1}
        </td>
        <td rowspan="2" style="padding: 5px 7px; vertical-align: top; font-size: 7.5pt; background: #ffffff;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #475569; font-weight: 700; text-transform: uppercase; margin-bottom: 2px;">
            Feedback &bull; Targets:
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-around; height: 21mm;">
            <div style="border-bottom: 1px dotted #94a3b8; height: 5.2mm;"></div>
            <div style="border-bottom: 1px dotted #94a3b8; height: 5.2mm;"></div>
            <div style="border-bottom: 1px dotted #94a3b8; height: 5.2mm;"></div>
            <div style="border-bottom: 1px dotted #94a3b8; height: 5.2mm;"></div>
          </div>
        </td>
      </tr>
      <tr style="border-bottom: 1.5px solid #0f284e;">
        <td style="padding: 8px 7px; font-weight: 600; line-height: 1.28; border-right: 1.2px solid #cbd5e1; font-size: 7.7pt; color: #0f284e;">
          ${item.q2}
        </td>
        <td style="padding: 8px 4px; text-align: center; font-weight: 800; font-size: 7.8pt; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          ${esc(item.p2)}
        </td>
        <td style="padding: 8px 4px; text-align: center; font-size: 8.6pt; font-weight: 900; border-right: 1.2px solid #cbd5e1; white-space: nowrap; color: #0f284e;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${item.max2}
        </td>
      </tr>`,
    )
    .join('\n');

  const qrCardsHtml = [
    ...lessons.map((l) => {
      const lessonUrl = `${HUB_BASE}/?unit=richard_and_john&lesson=${l.lessonId}&view=lessons`;
      const quizUrl = `${HUB_BASE}/?unit=richard_and_john&lesson=${l.lessonId}&quiz=true`;
      return `
        <div style="border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 2px; background: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">${esc(l.code)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; margin-bottom: 2px;">${esc(QR_SHORT_LABELS[l.code] || wordTrim(l.subTitle, 14))}</div>
          <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 2px; width: 100%;">
            <div style="width: 14.5mm; height: 14.5mm; margin: 0 auto 1px auto;">${generateQrSvg(lessonUrl)}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 0.5px 3px; border-radius: 2px;">Lesson Hub</span>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
            <div style="width: 14.5mm; height: 14.5mm; margin: 0 auto 1px auto;">${generateQrSvg(quizUrl)}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 0.5px 3px; border-radius: 2px;">20-Q Quiz</span>
          </div>
        </div>`;
    }),
    (() => {
      const specUrl = `${HUB_BASE}/?unit=richard_and_john&view=lessons`;
      const examUrl = `${HUB_BASE}/?unit=richard_and_john&view=mock-exams`;
      return `
        <div style="border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 2px; background: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">KT ${booklet.keyTopicNum} Hub</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; margin-bottom: 2px;">Exam &amp; Pack</div>
          <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 2px; width: 100%;">
            <div style="width: 14.5mm; height: 14.5mm; margin: 0 auto 1px auto;">${generateQrSvg(specUrl)}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; background: #0f284e; color: #ffffff; padding: 0.5px 3px; border-radius: 2px;">Course Hub</span>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; width: 100%;">
            <div style="width: 14.5mm; height: 14.5mm; margin: 0 auto 1px auto;">${generateQrSvg(examUrl)}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-transform: uppercase; background: #b91c1c; color: #ffffff; padding: 0.5px 3px; border-radius: 2px;">Paper 2B Pack</span>
          </div>
        </div>`;
    })(),
  ].join('\n');

  return `
  <div class="page page-container verso-page" id="page-${totalPages}" data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 5px;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <div>
          <span style="font-family: 'Inter', sans-serif; font-size: 9.4pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.8px;">
            <span class="school-brand-target">The History Department</span>
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; color: #0f284e;">
          KEY TOPIC ${booklet.keyTopicNum} ASSESSMENT RECORD &bull; EDEXCEL 1HI0/B2 &bull; ${esc(booklet.dateRange)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 7px 12px; background: #ffffff; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; align-items: center; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 6px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 6px;">Target:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.0pt; color: #0f284e; text-transform: uppercase; margin-right: 6px;">Current Grade:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; text-transform: uppercase; letter-spacing: 0.4px;">
              <th style="padding: 6px 4px; text-align: center; width: 8%; font-size: 7.6pt; font-weight: 800;">Enquiry</th>
              <th style="padding: 6px 7px; text-align: left; width: 42%; font-size: 7.6pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Assessment Component Focus</th>
              <th style="padding: 6px 4px; text-align: center; width: 8%; font-size: 7.6pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Page</th>
              <th style="padding: 6px 4px; text-align: center; width: 10%; font-size: 7.6pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Score</th>
              <th style="padding: 6px 7px; text-align: left; width: 32%; font-size: 7.6pt; font-weight: 800; border-left: 1px solid rgba(255,255,255,0.25);">Teacher Comment &amp; Next Steps</th>
            </tr>
          </thead>
          <tbody>
            ${tableBodyHtml}
          </tbody>
        </table>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 5px 6px; background: #f0f4f9; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e;">
            &bull; Digital Learning &amp; Retrieval Hub &bull; Interactive Lessons &amp; 20-Question Quizzes
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569;">
            The History Revision Hub &bull; Scan for Audio &amp; Quizzes
          </span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px;">
          ${qrCardsHtml}
        </div>
      </div>

      ${renderClassicFooter(totalPages, booklet, totalPages)}
    </div>
  </div>`;
}

const WORKBOOK_CSS = `<style>
  *, *::before, *::after { box-sizing: border-box; }
  @page {
    size: A4 portrait;
    margin: 0;
  }
  body {
    font-family: 'Georgia', 'Garamond', serif;
    font-size: 8.8pt;
    line-height: 1.3;
    color: #000000;
    margin: 0;
    padding: 0;
    background: #e2e8f0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  @media screen {
    body { padding: 18px 0; }
    .page {
      background: #ffffff;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
      margin: 0 auto 20px auto !important;
    }
  }
  @media print {
    body { background: #ffffff; padding: 0; }
    .page {
      margin: 0 !important;
      box-shadow: none !important;
      page-break-after: always;
      break-after: page;
    }
    .page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
  }
  .page {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    position: relative;
    display: flex;
    flex-direction: column;
    background: #ffffff;
  }
  .page.verso-page { padding: 7mm 9mm 7mm 6mm !important; }
  .page.recto-page { padding: 7mm 6mm 7mm 9mm !important; }
  .page-body-full { flex: 1; min-height: 0; display: flex; flex-direction: column; height: 100%; }
  .archival-image { object-fit: contain !important; }
  .task-line {
    border-bottom: 1.0px solid #000000;
    height: 8.5mm;
    width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .page-footer-strip {
    border-top: 1.2px solid #000000;
    padding-top: 2px;
    margin-top: 2px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: 'Inter', sans-serif;
    font-size: 7.5pt;
    color: #000000;
    flex-shrink: 0;
  }
  .footer-page-num { font-weight: 800; }
  .footer-quip { font-style: italic; font-weight: 600; }
  .interior-monochrome, .interior-monochrome * { color: #000000 !important; }
  .interior-monochrome [style*="background: #000000"],
  .interior-monochrome [style*="background: #000000"] * {
    color: #ffffff !important;
  }
</style>`;

function buildBookletConfig(ktKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'richard_and_john.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons } = booklet;

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>King Richard I &amp; King John (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${WORKBOOK_CSS}
</head>
<body>
`;

  html += renderB2FrontCover(booklet, 16);
  html += renderLessonSpread(lessons[0], 2, 3, booklet, 16);
  html += renderLessonSpread(lessons[1], 4, 5, booklet, 16);
  html += renderLessonSpread(lessons[2], 6, 7, booklet, 16);
  html += renderCentrefoldTimeline(booklet, 8, 9, 16);
  html += renderLessonSpread(lessons[3], 10, 11, booklet, 16);
  html += renderWorkoutSpread(booklet, 16);
  html += renderColdMiniMockSpread(booklet, 14, 15, 16);
  html += renderB2BackCover(booklet, 16);

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.8pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>',
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box;"></div>',
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;

  return html;
}

async function compileAll() {
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  try {
    for (const [ktIdx, ktKey] of ['KT1', 'KT2', 'KT3'].entries()) {
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'richard_and_john', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'richard_and_john', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      // Re-index page IDs when concatenating into 48p Master HTML
      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        (_, n) => `id="page-${ktIdx * 16 + Number(n)}"`,
      );
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `richard_and_john_pupil_workbook_${ktKey}.pdf`);
      fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });

      await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
      const pagesToShot = ktKey === 'KT1' ? [1, 2, 3, 8, 9, 12, 14, 16] : [1];
      for (const pNum of pagesToShot) {
        const el = await page.$('#page-' + pNum);
        if (el) {
          await el.screenshot({
            path: path.join(SCRATCH_PREVIEWS, `wb_${ktKey.toLowerCase()}_p${String(pNum).padStart(2, '0')}.png`),
          });
        }
      }
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 16) {
        throw new Error(`❌ Skia Spillover on ${ktKey}: got ${parsed.numpages} pages (expected 16)!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${ktKey}: 16/16 pages, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'richard_and_john_pupil_workbook_master.pdf');
  const masterBytes = await mergedPdf.save({ useObjectStreams: true });
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'richard_and_john_pupil_workbook.pdf'), masterBytes);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 48) {
    throw new Error(`❌ Master Workbook expected 48 pages, got ${masterParsed.numpages}`);
  }

  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'richard_and_john', 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample.split('<body>')[0];
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'richard_and_john', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'richard_and_john', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(`✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/48 pages -> ${masterPdfPath}`);
}

module.exports = {
  KT_METADATA,
  buildBookletConfig,
  buildBookletHtml,
  compileAll,
};

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
