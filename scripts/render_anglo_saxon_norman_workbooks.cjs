/**
 * scripts/render_anglo_saxon_norman_workbooks.cjs
 *
 * Compiles the three 16-Page (4 folded A3 sheets) Golden-Template Pupil Workbooks AND the
 * 48-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B (Option B1 / 1HI0/B1):
 * Anglo-Saxon and Norman England, c1060–88 (KT1, KT2, KT3).
 *
 * Enforces:
 *  - Multi-Perspective Archival Covers across KT1 (English Shield Wall & Norman Cavalry on Bayeux),
 *    KT2 (Old English Peterborough Chronicle recording resistance & Harrying), & KT3 (Great Domesday Book)
 *  - Paper 2 Booklet B1 Exam Tariffs: Q4(a) Two Features (4m) + Q4(b) Explain Why (12m) / Q4(c) How Far Agree (16m, 0 SPaG)
 *  - Uniform 8.5mm handwriting line pitch across Verso & Recto
 *  - Stage 1 Worked Historian Shorthand Example on KT1 Enquiry 1 (Page 2) ONLY
 *  - Pure #000000 monochrome interior (Pages 2–15) + 0px overflow + exact 16/48 page Skia gate
 *  - Zero edits to shared Hub files (`render_standard_cover.cjs` invoked via in-memory B1 spec adaptation)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  renderStandardFrontCover,
  renderStandardBackCover,
  renderVersoLessonQr,
  generateQrSvg,
} = require('./components/render_standard_cover.cjs');
const { UNIT_SPEC_MAP } = require('./components/get_canonical_spec.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const B1_SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b1_anglo_saxon_norman.json'), 'utf8'),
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
    .replace(/^(?:\d+(?:\([a-c]\))?(?:\((?:i|ii)\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

const RAW_LESSON_VOCAB_10 = {
  0: ['Witan', 'Thegns', 'Ceorls', 'Shire reeve', 'Tithing', 'Hue and cry', 'Wergild', 'Burh', 'Geld tax', 'Trial by ordeal'],
  1: ['House of Godwin', 'Earl of Wessex', 'Embassy', 'Ponthieu', 'Relics', 'Earl Tostig', 'Danelaw', 'Morcar', '5 January 1066', 'Succession crisis'],
  2: ['Edgar Aethling', 'Harald Hardrada', 'Papal banner', 'Fyrd', 'Housecarls', 'Gate Fulford', 'Stamford Bridge', 'Tostig Godwinson', '8 September', 'River Derwent'],
  3: ['Pevensey', 'Senlac Hill', 'Shield wall', 'Feigned retreat', 'Gonfanon', 'Gyrth & Leofwine', 'Winchester', 'Wallingford', 'Scorched earth', '14 October 1066'],
  4: ['Berkhamsted', 'Archbishop Ealdred', 'Marcher earldoms', 'Chester', 'Shrewsbury', 'Hereford', 'Motte', 'Bailey', 'Keep', 'William FitzOsbern'],
  5: ['Gytha', 'Exeter', 'Edwin & Morcar', 'Robert Cumin', 'York', 'Sweyn Estrithsson', 'Hereward the Wake', 'Isle of Ely', 'Fenland', 'Warwick Castle'],
  6: ['Harrying of the North', 'Scorched earth', 'Orderic Vitalis', 'Waste', 'Domesday 1086', 'Bookland', 'Forfeiture', 'Tenants-in-chief', 'Feudal relief', 'Crown-wearing'],
  7: ['Exning', 'Ralph de Gael', 'Roger de Breteuil', 'Earl Waltheof', 'Archbishop Lanfranc', 'Bishop Wulfstan', 'River Severn', 'Norwich Castle', 'Danes', 'Winchester 1076'],
  8: ['Feudal hierarchy', 'Homage', 'Knight service', 'Sub-infeudation', 'Villeins', 'Labour service', 'Royal demesne', 'Sheriff', 'PAXS penny', 'Murdrum fine'],
  9: ['Archbishop Stigand', 'Pluralism', 'Simony', 'Synod', 'Celibacy', 'Church courts', 'Romanesque', 'Chivalry', 'Anglo-Norman French', 'Bishop Odo'],
  10: ['Royal Forest', 'New Forest', 'Venison & vert', 'Blinding', 'Gloucester 1085', 'Seven circuits', 'Great Domesday', 'Tenant-in-chief', 'Geld assessment', 'Oath of Salisbury'],
  11: ['Robert Curthose', 'Gerberoy 1079', 'Rouen 1087', 'William Rufus', 'Henry Beauclerc', 'Winchester treasury', 'Bishop Odo', 'Pevensey', 'Rochester Castle', 'English fyrd'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];

function getShuffledVocab10(lessonGlobalIdx) {
  const raw = RAW_LESSON_VOCAB_10[lessonGlobalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

function buildB1SpecBox(ktNum) {
  const sec = B1_SPEC_JSON.sections.find((s) => Number(s.keyTopicNumber) === Number(ktNum));
  return {
    title: `Pearson Edexcel GCSE (1HI0/B1) Topic Checklist • Key Topic ${ktNum}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: t.title,
      items: t.points,
    })),
  };
}

function adaptEeeCoverHtmlToB1(rawHtml) {
  return rawHtml
    .replace(/Early Elizabethan England,\s*1558[–-]88/g, 'Anglo-Saxon and Norman England, c1060–88')
    .replace(/Option B4 \(1HI0\/B4\)/g, 'Option B1 (1HI0/B1)')
    .replace(/Q1 &bull; Two Features/g, 'Q4(a) &bull; Two Features')
    .replace(/Two separate 2-mark features \(1a &amp; 1b\)\./g, 'Two separate 2-mark features (Feature 1 &amp; Feature 2).')
    .replace(/Q2 &bull; Explain Why/g, 'Q4(b) &bull; Explain Why')
    .replace(/Q3 \/ Q4 &bull; How Far Agree/g, 'Q4(c) &bull; How Far Agree')
    .replace(/Choose Q3 OR Q4 \(zero SPaG\)\./g, 'Choose (c)(i) OR (c)(ii) (zero SPaG).')
    .replace(
      /Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/2\)<\/span>/g,
      'Q4(a)<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>',
    )
    .replace(
      /Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/12&bull;16\)<\/span>/g,
      'Q4(b)/(c)<span style="font-size: 5.7pt; color: #cbd5e1;">(/12&bull;16)</span>',
    )
    .replace(/>Q1 Feat</g, '>Q4a Feat<')
    .replace(/unit=eee/g, 'unit=anglo_saxon_norman');
}

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const pages = idxInKt === 3 ? 'pp. 10–11' : `pp. ${2 + idxInKt * 2}–${3 + idxInKt * 2}`;
  const startTbPage = 4 + globalIdx * 2;
  const textbookPages = `pp. ${startTbPage}–${startTbPage + 1}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const q4a = qs.find((q) => q.marks === 4 || q.type === 'features_4') || null;
  const q4b = qs.find((q) => q.marks === 12 || q.type === 'explain_12') || null;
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
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    q1: {
      question: `${cleanQuestionStem(q4a ? q4a.question : '')} [4 marks]`,
      wagoll: q4a ? q4a.model || '' : '',
      options: (q4a && q4a.model_tiers && q4a.model_tiers.tier_4m && q4a.model_tiers.tier_4m.options) || [],
    },
    extended: isEval16
      ? {
          type: 'evaluative_16',
          marks: 16,
          extType: 'Q3',
          extLabel: 'Q4c Agree',
          tariff: 'Question 4(c) &bull; How Far Do You Agree? (24 mins &bull; 0 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extType: 'Q2',
          extLabel: 'Q4b Why',
          tariff: 'Question 4(b) &bull; Explain Why (18 mins)',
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
    dateRange: 'c1060–66',
    title: 'Anglo-Saxon England & the Norman Conquest, 1060–66',
    subtitle: 'Saxon Society, the House of Godwin, Gate Fulford, Stamford Bridge & the Battle of Hastings',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B1) • Anglo-Saxon & Norman England, c1060–88',
    runningFooterRight: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    lessonIndices: [0, 1, 2, 3],
    cover: {
      imgRel: '/images/anglo_saxon_norman/l04_b2_bayeux_infantry_cavalry_scene52.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Bayeux Tapestry Scene 52 showing charging Norman mailed knights on warhorses clashing directly against the locked Anglo-Saxon foot shield wall on Senlac Hill, 14 October 1066',
      photographer: 'Anglo-Saxon Embroiderers (Canterbury Workshop)',
      date: 'c. 1070s',
      repository: 'Musée de la Tapisserie de Bayeux (Public Domain)',
      title: 'English Shield Wall vs Norman Heavy Cavalry at Hastings',
      caption: 'Stitched in coloured wool on linen by skilled Anglo-Saxon needlewomen within a decade of 1066, Scene 52 captures both sides in collision: English housecarls locking round shields and two-handed axes on foot against Duke William’s stirruped cavalry.',
      clues: [
        'Overlapping shields and long-hafted battle-axes of King Harold’s English housecarls holding the ridge on foot.',
        'Norman knights in knee-length mail hauberks and conical nasal helmets charging with couched lances.',
        'Lower border strewn with fallen English and Norman dead—showing the brutal cost before afternoon feigned retreats.',
      ],
      hingeQuestion: 'Why was Harold’s uphill shield wall able to repel frontal cavalry charges all morning yet collapse in the afternoon?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (c1060–1066)',
      titleLeft: 'Saxon Society, Godwin Power & the 1066 Crisis',
      titleRight: 'Gate Fulford, Stamford Bridge & Battle of Hastings',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman`,
      leftBoxes: [
        { boxNum: 1, date: 'c1060', title: 'Shires, Writs, Wergild & Burhs', kt: 'KT 1.1', leftCue: '40 Shires, Tithings & Reeve', rightCue: 'Geld Tax, Silver Mints & Church', teacherLeft: 'Forty shires subdivided into hundreds and ten-man tithings enforced the hue and cry and cash wergild blood-prices.', teacherRight: 'Royal sealed writs, hide-based geld taxes, and burh silver mints made England wealthy and centrally governed.' },
        { boxNum: 2, date: '1053–1064', title: 'Godwin Power & Normandy Oath', kt: 'KT 1.2', leftCue: '£7,500 Godwin Estates & Wales', rightCue: 'Ponthieu & Sacred Relic Oath', teacherLeft: 'Harold of Wessex and his brothers controlled richer estates than Edward and crushed Gruffudd ap Llywelyn (1063).', teacherRight: 'Rescued from Ponthieu in 1064, Harold swore a solemn oath over relics in Normandy backing Duke William’s claim.' },
        { boxNum: 3, date: 'OCT–NOV 1065', title: 'Rising Against Tostig & Exile', kt: 'KT 1.2', leftCue: 'Heavy Geld & Noble Murders', rightCue: 'Harold Backs Morcar Over Brother', teacherLeft: 'Northumbrian thegns rebelled against southern outsider Tostig’s heavy geld taxes, Danelaw breaches, and noble killings.', teacherRight: 'Fearing civil war before an expected succession crisis, Harold accepted Morcar as earl and drove Tostig into exile.' },
        { boxNum: 4, date: '5–6 JAN 1066', title: 'Edward’s Death & Four Claimants', kt: 'KT 1.3', leftCue: 'Witan Crowns King Harold II', rightCue: 'William, Hardrada & Young Edgar', teacherLeft: 'Childless Edward died on 5 January; backed by deathbed words and the Witan, Harold II was crowned on 6 January.', teacherRight: 'Duke William won Pope Alexander II’s banner, Harald Hardrada allied with Tostig, and teenager Edgar was passed over.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '8 & 20 SEPT 1066', title: 'Fyrd Disbanded & Gate Fulford', kt: 'KT 1.3', leftCue: 'Southern Coast Left Open', rightCue: 'Edwin & Morcar Mauled Near York', teacherLeft: 'Exhausted provisions forced Harold to stand down his southern fyrd and fleet on 8 September after four months’ watch.', teacherRight: 'On 20 September Hardrada and Tostig defeated Earls Edwin and Morcar outside York in marshy ground at Gate Fulford.' },
        { boxNum: 6, date: '25 SEPT 1066', title: 'Victory at Stamford Bridge', kt: 'KT 1.3', leftCue: '185-Mile Forced March in 5 Days', rightCue: 'Hardrada & Tostig Slain', teacherLeft: 'Harold marched 185 miles north in five days, catching Norwegian warriors unarmoured across the River Derwent.', teacherRight: 'Only 24 of 300 Viking ships escaped, yet elite English housecarls suffered heavy losses 250 miles from Sussex.' },
        { boxNum: 7, date: '28 SEPT–14 OCT', title: 'Pevensey Landing & Hastings', kt: 'KT 1.4', leftCue: 'Senlac Shield Wall vs Cavalry', rightCue: 'Feigned Retreats Break the Ridge', teacherLeft: 'William landed at Pevensey, built castles, and raided Wessex to lure Harold onto Senlac Hill before full fyrd muster.', teacherRight: 'Unmasking to halt Breton panic, William used two afternoon feigned retreats and high arrows to kill Harold.' },
        { boxNum: 8, date: 'OCT–DEC 1066', title: 'Scorched Ring to Berkhamsted', kt: 'KT 1.4', leftCue: 'Dover, Winchester & Wallingford', rightCue: 'Edgar & Earls Submit to William', teacherLeft: 'William secured Dover, seized Winchester’s treasury, crossed at Wallingford, and burned a wide arc north of London.', teacherRight: 'Isolated in London, Edgar Aethling, Edwin, Morcar, and Ealdred submitted at Berkhamsted before Christmas coronation.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing the 1066 Succession Crisis & Conquest (1064–Dec 1066)',
      specColLabel: 'Key Topic 1 Specification Event (1064–66)',
      chronologyItems: [
        { letter: 'A', event: 'Duke William defeats and kills King Harold II at the Battle of Hastings', year: '14 Oct 1066', order: 7 },
        { letter: 'B', event: 'Northumbrian thegns rebel at York against Earl Tostig, forcing his exile to Flanders', year: 'Oct–Nov 1065', order: 2 },
        { letter: 'C', event: 'Harold marches 185 miles north to slay Harald Hardrada and Tostig at Stamford Bridge', year: '25 Sept 1066', order: 5 },
        { letter: 'D', event: 'Earl Harold Godwinson swears a sacred relic oath to Duke William during his Normandy embassy', year: 'c1064', order: 1 },
        { letter: 'E', event: 'Edgar Aethling, Edwin, Morcar, and Archbishop Ealdred submit to William at Berkhamsted', year: 'Dec 1066', order: 8 },
        { letter: 'F', event: 'Childless King Edward the Confessor dies and the Witan crowns Harold II at Westminster', year: '5–6 Jan 1066', order: 3 },
        { letter: 'G', event: 'Channel winds shift south, allowing Duke William’s fleet to land unopposed at Pevensey', year: '28 Sept 1066', order: 6 },
        { letter: 'H', event: 'Harald Hardrada and Tostig defeat young Earls Edwin and Morcar at the Battle of Gate Fulford', year: '20 Sept 1066', order: 4 },
      ],
      causeConsequenceRows: [
        { cause: '1. Harold Godwinson refuses to crush the 1065 Northumbrian rising for his brother Tostig', prompt: 'Explain the dangerous military consequence for Harold in September 1066:', answer: 'Furious at his exile, Tostig raided England’s coast and allied with Harald Hardrada, guiding 300 Norwegian ships up the Humber to attack York.' },
        { cause: '2. Provisions run out after four months guarding the south coast (8 September 1066)', prompt: 'Explain how this combined with Stamford Bridge when winds shifted on 27 September:', answer: 'Disbanding the southern fyrd and fleet while Harold fought 250 miles north in Yorkshire allowed William to land 7,000 men unopposed at Pevensey.' },
        { cause: '3. Rumour spreads at Hastings that Duke William has been killed on the left flank', prompt: 'Explain how William saved his army and turned panic into an afternoon tactic:', answer: 'William pushed back his nasal helmet shouting he lived, encircled pursuing Saxons, and repeated two deliberate feigned retreats to thin the shield wall.' },
        { cause: '4. William burns villages in a wide arc via Dover, Winchester, and Wallingford (Nov 1066)', prompt: 'Explain why surviving English leaders surrendered at Berkhamsted without a second battle:', answer: 'Losing Winchester’s treasury and surrounding supplies—while teenager Edgar lacked Harold’s authority—convinced earls and bishops to submit.' },
      ],
      titleRight: 'Paper 2 Option B1 Feature Drills (KT1 Exam Readiness)',
      drill1: {
        question: 'Describe two features of the power of the House of Godwin by 1065. [4 marks]',
        wagoll: 'One feature of Godwin power was immense landed wealth and control of key earldoms. By 1065 Harold held Wessex, Tostig Northumbria, Gyrth East Anglia, and Leofwine the south-east Midlands, generating roughly £7,500 a year—more than King Edward’s own £6,000 estates.\n\nA second feature was military prestige and royal marriage ties. King Edward was married to Harold’s sister Edith of Wessex, while Harold’s victorious 1063 Welsh campaign against Gruffudd ap Llywelyn proved him England’s foremost military commander.',
      },
      drill2: {
        question: 'Describe two features of the Battle of Stamford Bridge (25 September 1066). [4 marks]',
        wagoll: 'One feature of Stamford Bridge was King Harold’s lightning surprise march. Covering 185 miles from London to Yorkshire in just five days, Harold caught Harald Hardrada and Tostig’s Norwegian army divided across the River Derwent without their mail shirts.\n\nA second feature was the decisive destruction of the Viking invasion at heavy cost to English troops. Hardrada and Tostig were both killed and only 24 of 300 longships sailed home, yet elite English housecarls suffered severe losses days before William landed.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Anglo-Saxon England & Conquest, 1060–66',
      q4a: {
        stem: 'Describe two features of the role of the Witan in Anglo-Saxon England. [4 marks]',
        wagoll1: 'One feature of the Witan was advising the king on major matters of state, war, and law-making. Composed of leading earls, archbishops, and bishops summoned whenever the king chose, the council discussed foreign threats, religious affairs, and rebellions such as the 1065 Northumbrian rising.',
        wagoll2: 'A second feature of the Witan was its constitutional power to elect and legitimise a new monarch when a king died. Because succession was not strictly automatic by birth alone, the Witan chose proven warrior Earl Harold Godwinson on 5–6 January 1066 ahead of young Edgar Aethling.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why William of Normandy won the Battle of Hastings on 14 October 1066. [12 marks]',
        stimulus: ['Norman tactics and feigned retreats', 'Harold’s leadership decisions'],
        wagoll: 'First, Duke William’s superior combined-arms army and disciplined afternoon feigned retreats broke a shield wall that frontal charges could not pierce. Unlike Harold’s all-infantry force fighting exclusively on foot, William deployed archers, heavy footmen, and ~2,000 stirruped knights flexibly. After halting morning panic on his Breton wing by lifting his helmet to show his face and cutting down isolated English pursuers, William ordered two deliberate afternoon feigned retreats that lured housecarls and fyrdmen off Senlac ridge onto open ground while high-angled arrows struck defenders around Harold.\n\nSecond, Harold’s strategic exhaustion and hasty command decisions left his army depleted before combat began. Forced to fight Gate Fulford (20 September) and march 185 miles in five days to win Stamford Bridge (25 September), Harold rushed back down from London and provoked battle on 14 October without waiting for northern levies or full southern fyrd reinforcements—leaving gaps filled by undisciplined militias who broke formation down the slope.\n\nFinally, William’s meticulous pre-battle preparation, pre-cut castles, and papal banner contrasted with catastrophic English command losses late in the day. Landing unopposed at Pevensey while winds finally turned, William rested his well-fed troops behind fortifications and raided Harold’s Wessex estates to force an impulsive march; once Gyrth, Leofwine, and Harold himself fell beneath their banners at dusk, leaderless English survivors fled.',
      },
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 16,
    dateRange: '1066–87',
    title: 'William I in Power: Securing the Kingdom, 1066–87',
    subtitle: 'Submission, Marcher Earldoms, Castles, Rebellions (1068–71), Harrying of the North & 1075 Revolt',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B1) • Anglo-Saxon & Norman England, c1060–88',
    runningFooterRight: 'Key Topic 2: William I in Power — Securing the Kingdom, 1066–87',
    lessonIndices: [4, 5, 6, 7],
    cover: {
      imgRel: '/images/anglo_saxon_norman/l01_src_c_anglo_saxon_chronicle.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Illuminated Old English parchment folio of the Peterborough Manuscript of the Anglo-Saxon Chronicle (Bodleian Library MS Laud Misc. 636)',
      photographer: 'English Monastic Scribe of Peterborough Abbey',
      date: '11th–12th Century Annal',
      repository: 'Bodleian Library, Oxford (MS Laud Misc. 636 • Public Domain)',
      title: 'The Peterborough Anglo-Saxon Chronicle: English Witness to Conquest',
      caption: 'Written in vernacular Old English rather than Norman Latin, the Peterborough Chronicle preserves the conquered English perspective—recording castles built ‘wretchedly on poor men’s necks’, Hereward’s Fenland resistance at Ely, and the winter famine of 1069–70.',
      clues: [
        'Insular Old English script keeping English historical memory alive inside conquered Fenland monasteries.',
        'Records how castles, heavy geld taxes, and broken promises drove English risings between 1068 and 1071.',
        'Bears witness to civilian suffering during the Harrying of the North alongside Orderic Vitalis.',
      ],
      hingeQuestion: 'Why did fierce rebellions erupt across Exeter, Mercia, York, and Ely between 1068 and 1071 yet fail to restore an Anglo-Saxon king?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (1066–1087)',
      titleLeft: 'Berkhamsted, Marcher Earldoms, Castles & 1068–69 Revolts',
      titleRight: 'Harrying of the North, Ely (1071), Land Shift & 1075 Revolt',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman`,
      leftBoxes: [
        { boxNum: 1, date: 'DEC 1066–MAR 1067', title: 'Berkhamsted, Coronation & Hostages', kt: 'KT 2.1', leftCue: 'Westminster Oath (25 Dec)', rightCue: 'English Earls Taken to Normandy', teacherLeft: 'Crowned by Ealdred on Christmas Day 1066, William swore fair laws even as panicked guards burned nearby houses.', teacherRight: 'In March 1067 William paraded Edgar, Edwin, Morcar, Waltheof, and Stigand in Normandy as honourable hostages.' },
        { boxNum: 2, date: '1067–1068', title: 'Marcher Earldoms & ~500 Castles', kt: 'KT 2.1', leftCue: 'Chester, Shrewsbury & Hereford', rightCue: 'Motte, Bailey & Cavalry Dominance', teacherLeft: 'Compact tax-exempt Marcher earldoms gave Hugh d’Avranches, Roger de Montgomery, and FitzOsbern border powers.', teacherRight: 'Around 500 motte-and-bailey castles towered over demolished urban burh plots to house mounted Norman garrisons.' },
        { boxNum: 3, date: '1068', title: 'Siege of Exeter & Edwin & Morcar', kt: 'KT 2.2', leftCue: '18-Day Siege of Gytha’s Exeter', rightCue: 'Warwick Castle Halts Earls’ Revolt', teacherLeft: 'Using English fyrd troops, William besieged Harold’s mother Gytha at Exeter for 18 days and raised Rougemont Castle.', teacherRight: 'Angry at lost lands and broken marriage promises, Edwin and Morcar rebelled until rapid castle-building forced surrender.' },
        { boxNum: 4, date: 'JAN & SEPT 1069', title: 'Robert Cumin & York Uprising', kt: 'KT 2.2', leftCue: 'Cumin Burned at Durham (Jan)', rightCue: '240 Danish Ships Take York (Sept)', teacherLeft: 'Rebels slaughtered brutal Earl Robert Cumin at Durham before Edgar Aethling marched down from Malcolm III’s Scotland.', teacherRight: 'Joined by King Sweyn’s 240 Danish ships in Sept 1069, rebels wiped out 3,000 Normans at York.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: 'WINTER 1069–1070', title: 'The Harrying of the North', kt: 'KT 2.3', leftCue: 'Bribed Danes + Scorched Earth', rightCue: 'Famine & 60% Yorkshire Waste', teacherLeft: 'After paying Danes to leave, William burned crops, livestock, and ploughs from the Humber to the Tees in midwinter.', teacherRight: 'Orderic Vitalis lamented ~100,000 deaths; 60% of Yorkshire remained uncultivated ‘waste’ in Domesday Book (1086).' },
        { boxNum: 6, date: '1070–1071', title: 'Hereward the Wake at Ely', kt: 'KT 2.2', leftCue: 'Peterborough Raid & Fen Island', rightCue: 'Causeway Siege & Morcar Jailed', teacherLeft: 'Dispossessed thegn Hereward sacked Norman-held Peterborough Abbey with Danes, then held marsh-ringed Ely with Morcar.', teacherRight: 'Once Sweyn sailed home with treasure, William bridged the Fens via Ely monks; Morcar was jailed for life.' },
        { boxNum: 7, date: '1066–1087', title: 'Revolution in Landownership', kt: 'KT 2.3', leftCue: '4,000+ Saxon Thegns Dispossessed', rightCue: '~190 Conditional Norman Lords', teacherLeft: 'Forfeiture reduced Anglo-Saxon elite landholding from ~100% in 1066 to under 5% by 1086 (just 2 major English tenants).', teacherRight: 'Scattered fiefs held conditionally from the King required homage, knight quotas, and costly inheritance reliefs.' },
        { boxNum: 8, date: '1075–MAY 1076', title: 'Revolt of the Earls & Waltheof', kt: 'KT 2.4', leftCue: 'Ralph, Roger & Lanfranc’s Action', rightCue: 'Waltheof Beheaded at Winchester', teacherLeft: 'Regent Lanfranc and English fyrd under Wulfstan blocked Roger at the Severn and besieged Norwich before 200 Danish ships arrived.', teacherRight: 'Ralph was exiled, Roger jailed for life, and penitent Saxon Waltheof beheaded in May 1076—followed by 11 peaceful years.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Castles, Rebellions, the Harrying & 1075 Revolt (1066–76)',
      specColLabel: 'Key Topic 2 Specification Event (1066–76)',
      chronologyItems: [
        { letter: 'A', event: 'Earl Waltheof is beheaded outside Winchester following the failed Revolt of the Earls', year: 'May 1076', order: 8 },
        { letter: 'B', event: 'Archbishop Ealdred crowns William I at Westminster Abbey on Christmas Day', year: '25 Dec 1066', order: 1 },
        { letter: 'C', event: 'William wages the winter Harrying of the North, burning crops between the Humber and Tees', year: '1069–70', order: 5 },
        { letter: 'D', event: 'William besieges Harold’s mother Gytha at Exeter for 18 days and builds Rougemont Castle', year: 'Early 1068', order: 2 },
        { letter: 'E', event: 'Hereward the Wake and Earl Morcar make their final Fenland stand on the Isle of Ely', year: '1070–71', order: 6 },
        { letter: 'F', event: 'Edgar Aethling and 240 Danish ships capture York and kill 3,000 Norman defenders', year: 'Sept 1069', order: 4 },
        { letter: 'G', event: 'Ralph de Gael and Roger de Breteuil plot rebellion at the Exning wedding feast', year: '1075', order: 7 },
        { letter: 'H', event: 'Earls Edwin and Morcar flee court to lead a Mercian revolt, halted as William builds Warwick Castle', year: 'Summer 1068', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Odo of Bayeux and William FitzOsbern allow abuses and castle seizures as regents (1067)', prompt: 'Explain how this combined with shrunk earldoms to spark Edwin and Morcar’s 1068 revolt:', answer: 'Broken promises of fair lordship, land losses, and William blocking Edwin’s marriage pushed the earls to flee court and rally Mercian and Welsh allies.' },
        { cause: '2. Anglo-Danish rebels and 240 Danish ships destroy 3,000 Normans at York (Sept 1069)', prompt: 'Explain William’s two-pronged diplomatic and military response in winter 1069–70:', answer: 'William paid Sweyn’s Danes silver to leave York, then systematically burned northern crops, livestock, and barns so neither rebels nor Vikings could live off Yorkshire.' },
        { cause: '3. Repeated rebellions between 1068 and 1071 trigger widespread royal forfeiture', prompt: 'Explain how English landownership changed between 1066 and 1086:', answer: 'Over 4,000 Saxon thegns lost inheritable bookland as 95% of estates passed to ~190 conditional Norman tenants-in-chief holding scattered fiefs.' },
        { cause: '4. Second-generation earls Ralph de Gael and Roger de Breteuil rebel while William is in Normandy (1075)', prompt: 'Explain why English fyrdmen and bishops helped Regent Lanfranc crush the revolt:', answer: 'English troops preferred royal order to predatory Marcher barons, blocking Roger at the Severn so 200 Danish ships arrived too late to intervene.' },
      ],
      titleRight: 'Paper 2 Option B1 Feature Drills (KT2 Exam Readiness)',
      drill1: {
        question: 'Describe two features of motte-and-bailey castles in Norman England. [4 marks]',
        wagoll: 'One feature of motte-and-bailey castles was their twin-part defensive layout built for speed. Conscripted English labourers heaped up a steep earthen mound (motte) topped by a wooden watchtower keep, overlooking an enclosed outer bailey protected by a timber palisade and deep ditch.\n\nA second feature was their offensive role housing mounted garrisons inside key towns. Unlike communal Anglo-Saxon burhs, castles demolished urban houses in centres such as York, Lincoln, and Warwick so small troops of Norman knights could sally out rapidly to crush unrest.',
      },
      drill2: {
        question: 'Describe two features of Hereward the Wake’s rebellion at Ely (1070–71). [4 marks]',
        wagoll: 'One feature of the Ely rebellion was guerrilla warfare from a marsh-surrounded Fenland island. Dispossessed Lincolnshire thegn Hereward sacked Peterborough Abbey alongside Danish allies to keep treasure from incoming Norman Abbot Turold, then defended waterlogged Ely with Earl Morcar.\n\nA second feature was its collapse once Danish ships left and William bridged the marshes. After Sweyn Estrithsson sailed home with plundered silver, local monks showed William’s engineers a secret causeway across the Fens, forcing Morcar’s capture while Hereward escaped.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Securing the Kingdom, 1066–87',
      q4a: {
        stem: 'Describe two features of the Marcher earldoms created by William I. [4 marks]',
        wagoll1: 'One feature of the Marcher earldoms—Chester, Shrewsbury, and Hereford—was their compact border location granted to trusted companions Hugh d’Avranches, Roger de Montgomery, and William FitzOsbern to block Welsh raids and anchor western shires.',
        wagoll2: 'A second feature was their exceptional military and tax autonomy. Marcher earls controlled their own sheriffs and shire courts, paid zero royal geld tax so revenues funded defence, and could build castles without seeking prior royal permission.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why the Revolt of the Earls in 1075 failed. [12 marks]',
        stimulus: ['role of Archbishop Lanfranc', 'lack of Anglo-Saxon support'],
        wagoll: 'First, Regent Archbishop Lanfranc acted with decisive intelligence, spiritual authority, and military coordination while King William remained in Normandy. Once nervous Saxon conspirator Earl Waltheof lost his nerve and confessed the Exning wedding plot—which Waltheof and Countess Judith had exposed—Lanfranc urged Roger de Breteuil to return to obedience, then formally excommunicated him, cutting rebel legitimacy while alerting royal garrisons across Mercia and East Anglia.\n\nSecond, Anglo-Saxon bishops and fyrd militia rallied loyally behind the Crown rather than joining rebellious Norman earls, bottling both risings inside separate regions. In the west, English Bishop Wulfstan of Worcester and Abbot Aethelwig of Evesham led English fyrdmen alongside Norman sheriffs to block Roger from crossing the River Severn; in the east, Odo and Geoffrey de Mandeville defeated Ralph de Gael and besieged Countess Emma inside Norwich Castle.\n\nFinally, poor rebel coordination meant King Sweyn’s 200 Danish ships under Prince Knut arrived far too late. By the time the Danish fleet reached the east coast, Norwich had surrendered and William had returned to fortify coasts, leaving Knut only to raid York Minster and sail home.',
      },
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 16,
    dateRange: '1066–88',
    title: 'Norman England: Feudalism, Church, Government & Succession, 1066–88',
    subtitle: 'Feudal Hierarchy, Lanfranc’s Church, Sheriffs, Forest Laws, Domesday Book, Odo & 1088',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B1) • Anglo-Saxon & Norman England, c1060–88',
    runningFooterRight: 'Key Topic 3: Norman England, 1066–88',
    lessonIndices: [8, 9, 10, 11],
    cover: {
      imgRel: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Original 1086 parchment folio of Great Domesday Book written in abbreviated red-and-black Latin script (The National Archives, Kew, E 31/2/1)',
      photographer: 'Anglo-Norman Royal Chancery Scribes',
      date: '1086',
      repository: 'The National Archives, Kew (E 31/2/1 • OGL v3.0 / Public Domain)',
      title: 'Great Domesday Book (1086): Surveying Conquered England',
      caption: 'Ordered by William I at Gloucester in December 1085 and sworn before mixed hundred juries of four Frenchmen and four English villagers, Great Domesday recorded 13,418 settlements—locking Norman land titles, geld taxes, and peasant obligations into law.',
      clues: [
        'Red rubricated shire headings and tenant-in-chief lists placing the King’s demesne manors first in every county.',
        'Records three dates (1066 under King Edward, when granted, and 1086) exposing the 95% shift in elite ownership.',
        'Counts villeins, bordars, slaves, plough-teams, mills, and cash values down to the last ox and pig.',
      ],
      hingeQuestion: 'Did Norman rule transform every layer of English life between 1066 and 1088, or mainly replace the elite at the top?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (1066–1088)',
      titleLeft: 'Feudalism, Lanfranc’s Church, Sheriffs & Forest Laws',
      titleRight: 'Arrest of Odo (1082), Domesday (1086), 1087 Death & 1088',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman`,
      leftBoxes: [
        { boxNum: 1, date: '1066–1086', title: 'Feudal Hierarchy & Knight Service', kt: 'KT 3.1', leftCue: '~190 Tenants-in-Chief & ~5,000 Knights', rightCue: 'Homage, Reliefs, Forfeiture & Villeins', teacherLeft: 'William owned all land: ~20% royal demesne, ~25% Church, ~50% barons supplying ~5,000 knights for 40 days yearly.', teacherRight: 'Sworn homage and forfeiture disciplined lords while free ceorls shrank into tied villeins owing unpaid week-work.' },
        { boxNum: 2, date: 'AUG 1070–1076', title: 'Lanfranc’s Church Reforms', kt: 'KT 3.1', leftCue: 'Stigand Deposed & Urban Sees', rightCue: 'Synods, Celibacy & Church Courts', teacherLeft: 'Lanfranc replaced Saxon bishops (leaving only Wulfstan by 1087), asserted primacy over York, and raised Romanesque cathedrals.', teacherRight: 'Banned simony, pluralism, and future clerical marriage, and created separate spiritual Church courts in 1076.' },
        { boxNum: 3, date: '1070–1086', title: 'Centralisation & Norman Sheriffs', kt: 'KT 3.2', leftCue: 'Shrunk Earldoms & Royal Regents', rightCue: 'Castle-Holding Baron-Sheriffs', teacherLeft: 'Kept shires, geld, and PAXS silver mints while shrinks in earldoms and regents (Odo, Lanfranc) centralised royal authority.', teacherRight: 'Norman sheriffs answered only to William, ran urban castles, farmed shire revenues, and enforced murdrum fines.' },
        { boxNum: 4, date: 'c1079', title: 'New Forest & Royal Forest Laws', kt: 'KT 3.2', leftCue: '18% of England Under Forest Law', rightCue: 'Venison, Vert & Blinding Penalties', teacherLeft: 'Cleared settlements in Hampshire’s New Forest so special royal courts protected deer (venison) and woodland (vert).', teacherRight: 'Resented by both peasants and barons: banned bows and un-lawed dogs while punishing poachers with blinding and fines.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1077–1082', title: 'Gerberoy Clash & Arrest of Odo', kt: 'KT 3.3/4', leftCue: 'Robert Curthose Unhorses William (1079)', rightCue: 'Odo Jailed as Earl of Kent (1082)', teacherLeft: 'Mocked by brothers Rufus and Henry, landless heir Robert Curthose rebelled and unhorsed his father at Gerberoy (1079).', teacherRight: 'In 1082 William arrested mighty half-brother Odo—England’s second richest landholder—as secular Earl of Kent.' },
        { boxNum: 6, date: 'DEC 1085–AUG 1086', title: 'Domesday Survey & Salisbury Oath', kt: 'KT 3.2', leftCue: 'Knut IV Scare & 13,418 Settlements', rightCue: 'Direct Sub-Tenant Oath (1 Aug 1086)', teacherLeft: 'Commissioners audited 7 circuits before mixed juries, maximising geld taxes and settling post-1066 land titles.', teacherRight: 'At Old Sarum on 1 August 1086 all major sub-tenant landholders swore direct personal allegiance to King William.' },
        { boxNum: 7, date: '9 SEPT 1087', title: 'Death of William I at Rouen', kt: 'KT 3.4', leftCue: 'Mantes Injury & Split Bequest', rightCue: 'Normandy to Robert / England to Rufus', teacherLeft: 'Mortally injured at Mantes, guilt-stricken William freed Morcar and reluctantly released Odo at Rouen.', teacherRight: 'Left ancestral Normandy to eldest son Robert Curthose, acquired England to loyal William Rufus, and £5,000 to Henry.' },
        { boxNum: 8, date: 'SPRING–SUMMER 1088', title: 'Rufus Defeats Odo’s Rebellion', kt: 'KT 3.4', leftCue: 'Cross-Channel Barons Split Loyalty', rightCue: 'Lanfranc, 30,000 Fyrd & Rochester Siege', teacherLeft: 'Fearing divided loyalty between two lords, Odo and Robert of Mortain rose to unite both realms under pliable Robert.', teacherRight: 'Backed by Lanfranc, Winchester’s treasury, and 30,000 English fyrdmen, Rufus starved Odo out of Rochester while Robert never sailed.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Church Reform, Curthose, Domesday & the 1088 Crisis (1070–88)',
      specColLabel: 'Key Topic 3 Specification Event (1070–88)',
      chronologyItems: [
        { letter: 'A', event: 'King William II (Rufus) and 30,000 English fyrd troops starve Bishop Odo out of Rochester Castle', year: 'Summer 1088', order: 8 },
        { letter: 'B', event: 'Papal legates depose pluralist Stigand and Lanfranc becomes Archbishop of Canterbury', year: 'Aug 1070', order: 1 },
        { letter: 'C', event: 'King William orders the Domesday inquest at his Gloucester Christmas court after Knut IV’s threat', year: 'Dec 1085', order: 5 },
        { letter: 'D', event: 'Rebellious eldest son Robert Curthose unhorses and wounds his father at the Siege of Gerberoy', year: 'Jan 1079', order: 3 },
        { letter: 'E', event: 'Sub-tenant landholders gather at Old Sarum to swear direct loyalty in the Oath of Salisbury', year: '1 Aug 1086', order: 6 },
        { letter: 'F', event: 'Synod of Winchester establishes separate spiritual Church courts for clerical and moral cases', year: '1076', order: 2 },
        { letter: 'G', event: 'William arrests his half-brother Bishop Odo as secular Earl of Kent for luring knights toward Rome', year: '1082', order: 4 },
        { letter: 'H', event: 'Mortally injured at Mantes, William I dies at Rouen splitting Normandy and England', year: '9 Sept 1087', order: 7 },
      ],
      causeConsequenceRows: [
        { cause: '1. William shrinks earldoms and spends up to three-quarters of his later reign in Normandy', prompt: 'Explain how regents and Norman sheriffs filled the gap in English government:', answer: 'Trusted regents like Lanfranc governed centrally while castle-holding Norman sheriffs answered straight to the King and farmed shire revenues.' },
        { cause: '2. King Knut IV of Denmark and Count Robert of Flanders prepare a giant invasion fleet (1085)', prompt: 'Explain why this emergency led directly to both Domesday Book and the Oath of Salisbury:', answer: 'Quartering thousands of mercenaries pushed William to audit England’s exact tax/military capacity across 7 circuits and take direct sub-tenant oaths in Aug 1086.' },
        { cause: '3. Dying William I divides Normandy (Robert Curthose) from England (William Rufus) in Sept 1087', prompt: 'Explain why this triggered a major baronial rebellion led by Bishop Odo at Easter 1088:', answer: 'Magnates holding estates on both sides of the Channel feared forfeiting half their lands in war between rival brothers and preferred one weak ruler, Robert.' },
        { cause: '4. Norman French becomes the language of royal courts while Latin replaces Old English in writs (after 1070)', prompt: 'Explain the impact on surviving Anglo-Saxon landowners and vernacular monastic culture:', answer: 'Excluded from governance and legal patronage in their own tongue, English elites were marginalised while French chivalric and stone castle culture dominated.' },
      ],
      titleRight: 'Paper 2 Option B1 Feature Drills (KT3 Exam Readiness)',
      drill1: {
        question: 'Describe two features of feudal knight service in Norman England. [4 marks]',
        wagoll: 'One feature of knight service was the fixed military quota owed conditionally by tenants-in-chief. In return for holding fiefs from the King, ~190 barons and senior churchmen had to equip and supply roughly 5,000 mounted, mail-clad knights upon royal summons.\n\nA second feature was forty days’ unpaid annual duty and castle-guard. Knights owed up to forty days’ military service a year—including garrisoning royal castles—funded either by living inside a baron’s household or holding sub-infeudated manors worked by peasant villeins.',
      },
      drill2: {
        question: 'Describe two features of the career of Bishop Odo of Bayeux in Norman England. [4 marks]',
        wagoll: 'One feature of Odo’s career was immense wealth, patronage, and co-regency power. Appointed Earl of Kent after financing 100 invasion ships, William’s half-brother became England’s richest landholder after the King across 22 shires, commissioning the Bayeux Tapestry while provoking anger through ruthless land grabs.\n\nA second feature was his dramatic fall in 1082 and final exile in 1088. Imprisoned by William for five years as secular Earl of Kent for recruiting knights toward Rome, Odo led the failed 1088 rebellion against William Rufus and was banished from England forever.',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: Norman England & Succession, 1066–88',
      q4a: {
        stem: 'Describe two features of Norman aristocratic culture and language after 1066. [4 marks]',
        wagoll1: 'One feature of Norman aristocratic culture was chivalric display combined with pious penance. Knights prized heavy warhorses, mail hauberks, deer hunting, and primogeniture inheritance making eldest sons sole heirs, while founding Romanesque abbeys and cathedrals to atone for bloodshed.',
        wagoll2: 'A second feature was a sharp linguistic divide separating rulers from subjects. Anglo-Norman French became the spoken language of court, castles, and law while Latin replaced Old English in royal writs after 1070, leaving English as the everyday tongue of peasant villagers.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why relations between King William I and his eldest son Robert Curthose broke down between 1077 and 1080. [12 marks]',
        stimulus: ['William’s refusal to share power in Normandy', 'the quarrel at L’Aigle and Siege of Gerberoy'],
        wagoll: 'First, William stubbornly refused to delegate real land, cash, or ducal authority even though Normandy barons had already recognised Robert Curthose as heir before 1066. Determined never to surrender power before death, William mocked his stocky eldest son as ‘Curthose’ (‘short-boots’) and kept him financially dependent on handouts, leaving Robert humiliated before his own young aristocratic companions.\n\nSecond, sibling rivalry with younger brothers William Rufus and Henry exploded into open rebellion after the 1077 prank at L’Aigle. When Rufus and Henry tipped dirty chamber-pot water onto Robert and his friends from an upper gallery and William failed to punish his dutiful younger sons severely, furious Robert tried to seize Rouen Castle and fled into exile across Flanders and France.\n\nFinally, foreign meddling by King Philip I of France and secret maternal funding from Queen Matilda escalated family anger into humiliating battlefield combat. Installed by Philip in the border fortress of Gerberoy to raid Normandy—while Matilda secretly sent silver behind William’s back—Robert unhorsed and wounded his own father in January 1079 before nobles and Matilda brokered an uneasy 1080 truce.',
      },
    },
  },
};

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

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
        <span class="footer-quip" style="text-align: right;">${booklet.runningFooterLeft}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${booklet.runningFooterRight}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman&lesson=${cfg.lessonId}`;
  const rx = cfg.extended;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || '';
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';
      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          ${leftPageNum === 2 && booklet.keyTopicNum === 1 && st.step === 1
            ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #334155;">
                  <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> King &rarr; earls &rarr; ~4,000 thegns (5+ hides) &rarr; free ceorls &rarr; ~10% enslaved
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #334155;">
                  Ceorl gaining 5 hides + church/bell-house &rarr; rose to thegn; bad harvest debt &rarr; risked slavery
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000;"></div>
              </div>`
            : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`
          }
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  const methodStripHtml =
    rx.type === 'evaluative_16'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">1. Case FOR Statement</strong>
            <span>Opening thesis + specific B1 evidence explaining why stated factor mattered</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">2. Counter-Factors</strong>
            <span>Weigh two rival factors (include own knowledge beyond bullets; cap 8/16)</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">3. Criteria Verdict</strong>
            <span>Sustained judgement comparing trigger vs root/decisive cause (0 SPaG)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Unquestionably... &bull; By contrast... &bull; Overall, while...</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; Reason 1</strong>
            <span>Clear causal point + precise B1 detail + explain <em>why</em> this caused the outcome</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Reason 2</strong>
            <span>Second distinct factor + specific dates/names + direct causal link back to stem</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 3 &bull; Own Knowledge</strong>
            <span>Third independent factor beyond the 2 stimulus bullets (capped at 6/12 without)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Consequently... &bull; Furthermore... &bull; This directly meant that...</em>
        </div>`;

  const stimulusHtml =
    Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.15; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  const totalRectoMarks = 4 + rx.marks;
  const totalRectoMins = rx.marks === 16 ? 29 : 23;

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; 5-Stage Chronological Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'anglo_saxon_norman',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 2 (Option B1 / 1HI0/B1) Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">
          ${totalRectoMarks} Marks Total &bull; ${totalRectoMins} Minutes
        </span>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
            Question 4(a) &bull; Describe Two Features (5 mins &bull; 2 &times; 2m)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px;">
          ${formatMarksNowrap(esc(cfg.q1.question))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>Method:</strong> Identify a valid feature (1m) + add 1 sentence of specific factual detail (1m) for BOTH Feature 1 and Feature 2.
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Feature 1:</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Feature 2:</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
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

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>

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
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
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
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Leaders &amp; Key Details to the left &bull; Direct Consequences to the right).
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

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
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
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological chains across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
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
  <div class="page page-container verso-page interior-monochrome" id="page-12" style="padding: 4mm 6mm;">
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
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Month/Year</span>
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

  <div class="page page-container recto-page interior-monochrome" id="page-13" style="padding: 4mm 6mm;">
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
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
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
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 5px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">23 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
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
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Feature 1 (Identify feature + supporting historical detail):</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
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

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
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

function buildBookletConfig(ktKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'anglo_saxon_norman.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons } = booklet;
  const coverDiskPath = path.join(ROOT, 'public', booklet.cover.imgRel.replace(/^\//, ''));
  const coverB64 = `data:${booklet.cover.mime};base64,${fs.readFileSync(coverDiskPath).toString('base64')}`;

  const backCoverRows = [
    ...lessons.map((l, idx) => ({
      num: idx + 1,
      code: l.code,
      pages: l.pages,
      title: l.subTitle,
      enquiryQuestion: l.inquiryQuestion,
      qrUrl: `${HUB_BASE}/?view=lessons&unit=anglo_saxon_norman&lesson=${l.lessonId}`,
      doNowMarks: 10,
      q1aMarks: 4,
      extType: l.extended.extType,
      extLabel: l.extended.extLabel,
      extMarks: l.extended.marks,
    })),
    {
      isWorkout: true,
      code: `KT ${booklet.keyTopicNum}.W`,
      pages: 'pp. 12–13',
      title: 'Chronology, Causation & Q4(a) Two-Features Workout',
      enquiryQuestion: '8-event chronological order, 4-row cause-to-consequence matrix & two 4-mark Q4(a) feature drills.',
      wCol1Label: 'Chronology',
      wCol1Marks: 8,
      wCol2Label: 'Causal',
      wCol2Marks: 4,
      wCol3Label: '2×Q4(a)',
      wCol3Marks: 8,
    },
  ];

  const savedEeeSpec = UNIT_SPEC_MAP.eee;
  let frontCoverHtml = '';
  let backCoverHtml = '';
  try {
    delete UNIT_SPEC_MAP.eee;
    frontCoverHtml = adaptEeeCoverHtmlToB1(
      renderStandardFrontCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        dateRange: booklet.dateRange,
        title: booklet.title,
        subtitle: booklet.subtitle,
        specBox: buildB1SpecBox(booklet.keyTopicNum),
        heroImage: {
          src: coverB64,
          cmeHeroHeightMm: booklet.cover.cmeHeroHeightMm,
          alt: booklet.cover.alt,
          photographer: booklet.cover.photographer,
          date: booklet.cover.date,
          repository: booklet.cover.repository,
          title: booklet.cover.title,
          caption: booklet.cover.caption,
          clues: booklet.cover.clues,
          hingeQuestion: booklet.cover.hingeQuestion,
          hubUrl: booklet.cover.hubUrl,
        },
        footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
        totalPageCount: 16,
        renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
      }),
    );

    backCoverHtml = adaptEeeCoverHtmlToB1(
      renderStandardBackCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        enquiries: backCoverRows,
        footerQuip: booklet.runningFooterLeft,
        totalPageCount: 16,
        renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
      }),
    );
  } finally {
    if (savedEeeSpec !== undefined) UNIT_SPEC_MAP.eee = savedEeeSpec;
  }

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Anglo-Saxon &amp; Norman England (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
</head>
<body>
`;

  html += frontCoverHtml;
  html += renderLessonSpread(lessons[0], 2, 3, booklet, 16);
  html += renderLessonSpread(lessons[1], 4, 5, booklet, 16);
  html += renderLessonSpread(lessons[2], 6, 7, booklet, 16);
  html += renderCentrefoldTimeline(booklet, 8, 9, 16);
  html += renderLessonSpread(lessons[3], 10, 11, booklet, 16);
  html += renderWorkoutSpread(booklet, 16);
  html += renderColdMiniMockSpread(booklet, 14, 15, 16);
  html += backCoverHtml;

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>')
          .join('');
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
  const prevDir = path.join(ROOT, 'temp_backups', 'gis_renders_anglo_saxon_norman', 'print_previews');
  fs.mkdirSync(prevDir, { recursive: true });

  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'anglo_saxon_norman', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'anglo_saxon_norman', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const bodyInner = (html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '';
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `anglo_saxon_norman_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });

      await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
      const pagesToShot = ktKey === 'KT1' ? [1, 2, 3, 5, 8, 9, 12, 13, 14, 15, 16] : [1];
      for (const pNum of pagesToShot) {
        const el = await page.$('#page-' + pNum);
        if (el) {
          await el.screenshot({
            path: path.join(prevDir, `wb_${ktKey.toLowerCase()}_p${String(pNum).padStart(2, '0')}.png`),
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

  // Merge KT1 + KT2 + KT3 into 48-page Master Pupil Workbook PDF + HTML
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'anglo_saxon_norman_pupil_workbook_master.pdf');
  const masterBytes = await mergedPdf.save();
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'anglo_saxon_norman_pupil_workbook.pdf'), masterBytes);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 48) {
    throw new Error(`❌ Master Workbook expected 48 pages, got ${masterParsed.numpages}`);
  }

  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'anglo_saxon_norman', 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample.split('<body>')[0];
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'anglo_saxon_norman', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'anglo_saxon_norman', 'pupil_workbook.html'), masterHtml, 'utf8');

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
