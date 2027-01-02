/**
 * scripts/render_spain_new_world_workbooks.cjs
 *
 * Compiles the three Gold-Standard Pupil Workbooks AND the 56-Page Combined Master Workbook
 * for Pearson Edexcel GCSE (9–1) History Paper 2 (Option P1 / 1HI0/P1):
 * Spain and the ‘New World’, c1490–c1555:
 *   - KT1: 16 pages (4 lessons: L1–L4)
 *   - KT2: 20 pages (5 lessons: L5–L9)
 *   - KT3: 20 pages (5 lessons: L10–L14)
 *   - Master: 56 pages (KT1 + KT2 + KT3 merged)
 *
 * Uses shared Dec 2026 Gold-Standard components:
 *   - renderStandardFrontCover (multi-perspective archival covers)
 *   - renderGcseOpenVerso (All-5-at-Top Open 8.5mm Verso; worked Stage 1 example on KT1 p. 2 Row 1 ONLY)
 *   - renderGcseEditorialBackCover (examGuideKey: 'edexcel_p2_period')
 * Pure #000000 monochrome interior, 0px overflow gated by check_overflows.cjs --strict + pdf-parse.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  renderStandardFrontCover,
  generateQrSvg,
} = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const GOLDEN_STYLE = (cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/) || [''])[0];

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
    .replace(/^(?:\d+(?:\([a-b]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return esc(text).replace(/(\[\d+\s*marks?\])/gi, '<span style="white-space:nowrap;">$1</span>');
}

function getVocab10(lesson) {
  const seen = new Set();
  const list = [];
  const pushTerm = (t) => {
    const clean = String(t || '').trim();
    if (!clean || clean.length > 30) return;
    const k = clean.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    list.push(clean);
  };
  (lesson.vocab || []).forEach((v) => pushTerm(v.term));
  (lesson.workbook_stages || []).forEach((st) => (st.words || []).forEach(pushTerm));
  return list.slice(0, 10);
}

const KT_METADATA = {
  KT1: {
    keyTopicNum: 1,
    totalPages: 16,
    dateRange: 'c1490–1512',
    title: 'Spain Reaches the Americas',
    subtitle: 'Key Topic 1 Pupil Workbook • Reconquista, Columbus, Tordesillas & Caribbean Rule',
    lessonIndices: [0, 1, 2, 3],
    runningFooterLeft: 'Spain & the ‘New World’ (c1490–1512) • KT1 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P1 (1HI0/P1)',
    cover: {
      imgRel: '/images/spain_new_world/l01_banner_granada_1492.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Surrender of Granada, 2 January 1492',
      photographer: 'Francisco Pradilla (1882)',
      date: '2 Jan 1492',
      repository: 'Wikimedia Commons (PD)',
      title: 'The Surrender of Granada (1492)',
      caption: 'Ending nearly eight centuries of Iberian conflict released restless soldiers and funded Spain’s Atlantic gamble.',
      clues: [
        'Royal banners marking the end of the Reconquista',
        'Armed knights soon seeking land and honour overseas',
        'The moment Castile turned west across the Atlantic',
      ],
      hingeQuestion: 'How did peace at Granada in January 1492 unlock Columbus’s voyage four months later?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KT1 Specification Spine • c1490–1512',
      titleLeft: 'From Granada to the Treaty of Tordesillas (1492–94)',
      titleRight: 'From Santo Domingo to the Laws of Burgos (1496–1512)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_1`,
      leftBoxes: [
        { boxNum: 1, date: 'Jan 1492', title: 'Fall of Granada', kt: 'KT1.1', leftCue: 'Reconquista ends', rightCue: 'Crusading spirit', teacherLeft: 'Isabella (Castile) & Ferdinand (Aragon) defeat Granada after 10-year war.', teacherRight: 'Restless nobles & soldiers seek land, honour, and faith overseas.' },
        { boxNum: 2, date: 'Apr 1492', title: 'Capitulations of Santa Fe', kt: 'KT1.1', leftCue: 'Royal refusals', rightCue: 'Columbus terms', teacherLeft: 'Portugal (Dias 1488), England, France & Spanish advisers refused Columbus.', teacherRight: 'Santángel backs loan; Columbus gains Admiral title & 10% profits.' },
        { boxNum: 3, date: 'Oct 1492', title: 'Bahamas & La Navidad', kt: 'KT1.2', leftCue: 'Crossing risks', rightCue: 'First outpost', teacherLeft: 'Broken rudder, fake logbook, near-mutiny on 3 caravels.', teacherRight: 'Guanahani landfall (12 Oct); Santa María wrecked, 39 left at La Navidad.' },
        { boxNum: 4, date: 'Jun 1494', title: 'Treaty of Tordesillas', kt: 'KT1.3', leftCue: 'Papal line 1493', rightCue: '370 leagues west', teacherLeft: 'Pope Alexander VI drew line at 100 leagues; King John II threatened war.', teacherRight: 'Line moved west; gave Portugal African routes & later Brazil.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1493–95', title: 'Gold & La Navidad Fall', kt: 'KT1.3', leftCue: '1,200 settlers', rightCue: 'Violence spreads', teacherLeft: '17 ships returned; gold tribute & Taino/Carib tensions flared.', teacherRight: 'Caonabó’s men destroyed La Navidad; forced labour began.' },
        { boxNum: 6, date: '1496–1502', title: 'Santo Domingo Colony', kt: 'KT1.4', leftCue: 'Columbus arrested', rightCue: 'Royal governors', teacherLeft: 'Settlers rebelled; Bobadilla sent Columbus home in chains (1500).', teacherRight: 'Ovando built stone capital at Santo Domingo under direct Crown rule.' },
        { boxNum: 7, date: '1503', title: 'House of Trade (Seville)', kt: 'KT1.4', leftCue: 'Monopoly trade', rightCue: 'Royal fifth tax', teacherLeft: 'Smuggling & rival powers threatened colonial treasure.', teacherRight: 'All American ships, charts, emigrants & 20% taxes routed via Seville.' },
        { boxNum: 8, date: '1511–12', title: 'Laws of Burgos', kt: 'KT1.4', leftCue: 'Montesinos 1511', rightCue: 'First code 1512', teacherLeft: 'Dominican friar condemned settler cruelty & Taino death toll.', teacherRight: 'Written rules mandated conversion & rest—weakly enforced across ocean.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Exam Workout • Chronology & Causation',
      specColLabel: 'Edexcel KT1 Turning Point',
      titleLeft: 'From Granada to the Laws of Burgos (1492–1512)',
      titleRight: 'Two 4-Mark Consequence Drills (Paper 2 Q1 Practice)',
      chronologyItems: [
        { letter: 'A', event: 'Columbus leaves 39 sailors at Fort La Navidad after the Santa María wrecks.' },
        { letter: 'B', event: 'Antonio de Montesinos preaches against settler cruelty in Santo Domingo.' },
        { letter: 'C', event: 'Queen Isabella signs the Capitulations of Santa Fe backing Columbus.' },
        { letter: 'D', event: 'King Ferdinand issues the Laws of Burgos to regulate settler treatment of Tainos.' },
        { letter: 'E', event: 'Spain and Portugal sign the Treaty of Tordesillas (370 leagues west).' },
        { letter: 'F', event: 'Granada surrenders, closing the Reconquista in southern Iberia.' },
        { letter: 'G', event: 'Spain opens the House of Trade in Seville to control all American shipping.' },
        { letter: 'H', event: 'Bartholomew Columbus founds the stone colony of Santo Domingo.' },
      ],
      causeConsequenceRows: [
        { cause: '1. Fall of Granada (Jan 1492)', prompt: 'How did ending the Reconquista reshape Spain’s overseas ambitions?' },
        { cause: '2. Portugal’s refusal of 1493 Papal line', prompt: 'What diplomatic compromise followed in June 1494?' },
        { cause: '3. Settler complaints against Columbus (1499–1500)', prompt: 'How did the Crown change colonial government in Hispaniola?' },
        { cause: '4. Montesinos’s 1511 Advent sermon', prompt: 'What legal step did King Ferdinand take in 1512?' },
      ],
      drill1: { question: 'Explain one consequence of Columbus’s first voyage (1492) for Spain’s rivalry with Portugal. [4 marks]' },
      drill2: { question: 'Explain one consequence of the discovery of gold on Hispaniola for Taino communities. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 1 Closed-Book Mini-Mock: Spain Reaches the Americas',
      q1: { stem: 'Explain two consequences of the Treaty of Tordesillas (1494) for Spain and Portugal. [8 marks]' },
      extended: {
        questionNum: '2',
        tariff: 'Question 2 • Analytical Narrative Account',
        type: 'narrative_8',
        stem: 'Write a narrative account analysing how Spain established colonial control in the Caribbean, 1496–1512. [8 marks]',
        stimulus: ['foundation of Santo Domingo (1496)', 'Laws of Burgos (1512)'],
      },
    },
  },

  KT2: {
    keyTopicNum: 2,
    totalPages: 20,
    dateRange: '1513–c1528',
    title: 'The Conquistadors',
    subtitle: 'Key Topic 2 Pupil Workbook • Cuba, Magellan, Cortés, Tenochtitlan & Panama',
    lessonIndices: [4, 5, 6, 7, 8],
    runningFooterLeft: 'Spain & the ‘New World’ (1513–c1528) • KT2 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P1 (1HI0/P1)',
    cover: {
      imgRel: '/images/spain_new_world/l06_p2_lienzo_tlaxcala_alliance.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Lienzo de Tlaxcala panel showing Tlaxcalan leaders meeting Cortés and Malintzin',
      photographer: 'Tlaxcalan Artists (c1552)',
      date: 'c1552',
      repository: 'Wikimedia Commons (PD)',
      title: 'The Lienzo de Tlaxcala (Indigenous Perspective)',
      caption: 'Painted by Tlaxcalan allies to remind Spain of their equal partnership against the Aztec Empire in 1519–21.',
      clues: [
        'Tlaxcalan nobles presenting gifts as proud allies, not servants',
        'Malintzin translating directly between both sides',
        'Evidence that 500 Spaniards never conquered Mexico alone',
      ],
      hingeQuestion: 'Why did Tlaxcalan leaders choose to ally with Cortés against Tenochtitlan in 1519?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KT2 Specification Spine • 1513–c1528',
      titleLeft: 'From Cuba & Magellan to Tlaxcala (1511–19)',
      titleRight: 'From Tenochtitlan’s Fall to New Spain & Panama (1519–28)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_7`,
      leftBoxes: [
        { boxNum: 1, date: '1511–14', title: 'Conquest of Cuba', kt: 'KT2.1', leftCue: 'Hatuey & Caonao', rightCue: 'Launchpad towns', teacherLeft: 'Velázquez founded Baracoa (1511), burned Hatuey (1512), Caonao massacre (1513).', teacherRight: 'Santiago & Havana supplied horses, pigs, ships for 1519 Mexico.' },
        { boxNum: 2, date: 'Sept 1513', title: 'Balboa Sees Pacific', kt: 'KT2.1', leftCue: 'Isthmus trek', rightCue: 'Two oceans', teacherLeft: 'Indigenous guides led Balboa through Darién jungle.', teacherRight: 'Disproved Columbus’s Asia claim; hinted at southern wealth.' },
        { boxNum: 3, date: '1519–22', title: 'Magellan & Philippines', kt: 'KT2.2', leftCue: 'Strait & Mactan', rightCue: 'Victoria returns', teacherLeft: 'Mutiny crushed; Lapulapu killed Magellan at Mactan (1521).', teacherRight: 'Elcano brought 18 men & cloves home (1522); Zaragoza 1529.' },
        { boxNum: 4, date: 'Sept 1519', title: 'Cortés & Tlaxcala', kt: 'KT2.3', leftCue: 'Malintzin bridge', rightCue: 'Cholula terror', teacherLeft: 'Scuttled ships at Veracruz; Malintzin translated Aztec rivalries.', teacherRight: 'Thousands of Tlaxcalan warriors joined; Cholula shocked cities.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: 'Nov 1519', title: 'Tenochtitlan Entry', kt: 'KT2.3', leftCue: 'Gold envoys', rightCue: 'Montezuma host', teacherLeft: 'Coastal gold gifts fuelled greed rather than turning Spain back.', teacherRight: 'Cortés welcomed into island capital, then took Montezuma hostage.' },
        { boxNum: 6, date: 'Jun 1520', title: 'La Noche Triste', kt: 'KT2.4', leftCue: 'Catholic symbols', rightCue: 'Deadly retreat', teacherLeft: 'Crosses in Great Temple & Alvarado’s Toxcatl massacre sparked fury.', teacherRight: '600+ Spaniards drowned fleeing causeways; Montezuma died.' },
        { boxNum: 7, date: 'Aug 1521', title: 'Fall of Tenochtitlan', kt: 'KT2.4', leftCue: 'Smallpox ~40%', rightCue: '13 brigantines', teacherLeft: 'Disease weakened defenders & killed Emperor Cuitláhuac.', teacherRight: 'Prefabricated lake warships cut food/water; Cuauhtémoc surrendered.' },
        { boxNum: 8, date: '1519–28', title: 'New Spain & Panama', kt: 'KT2.5', leftCue: 'Panama 1519', rightCue: 'Audiencia 1528', teacherLeft: 'Pedrarias founded Panama City linking Pacific shipyards to Caribbean.', teacherRight: 'Mexico City built on ruins; royal judges replaced Cortés (1528).' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Exam Workout • Chronology & Causation',
      specColLabel: 'Edexcel KT2 Turning Point',
      titleLeft: 'From Cuba & Balboa to New Spain & Panama (1511–28)',
      titleRight: 'Two 4-Mark Consequence Drills (Paper 2 Q1 Practice)',
      chronologyItems: [
        { letter: 'A', event: 'Elcano sails the Victoria back to Seville with 18 survivors.' },
        { letter: 'B', event: 'Vasco Núñez de Balboa crosses Panama and claims the Pacific Ocean.' },
        { letter: 'C', event: 'Chief Hatuey is burned alive resisting the conquest of Cuba.' },
        { letter: 'D', event: 'Cuauhtémoc surrenders Tenochtitlan after the lake siege.' },
        { letter: 'E', event: 'Spain appoints a Royal Audiencia court to replace Cortés as governor.' },
        { letter: 'F', event: 'Pedrarias Dávila founds Panama City on the Pacific shore.' },
        { letter: 'G', event: 'Chief Lapulapu defeats Magellan’s landing force at Mactan.' },
        { letter: 'H', event: 'Over 600 Spaniards die fleeing Tenochtitlan on La Noche Triste.' },
      ],
      causeConsequenceRows: [
        { cause: '1. Conquest of Cuba (1511–14)', prompt: 'How did Cuba enable Cortés’s 1519 invasion of Mexico?' },
        { cause: '2. Placing Catholic symbols in the Great Temple (1520)', prompt: 'What reaction did this trigger inside Tenochtitlan?' },
        { cause: '3. Arrival of smallpox in Tenochtitlan (1520)', prompt: 'How did disease alter the 1521 siege outcome?' },
        { cause: '4. Founding of Panama City (August 1519)', prompt: 'Why did Panama become vital for southern expeditions and trade?' },
      ],
      drill1: { question: 'Explain one consequence of Magellan’s voyage (1519–22) for global geography and Spain. [4 marks]' },
      drill2: { question: 'Explain one consequence of the fall of Tenochtitlan (1521) for the Aztec population. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 2 Closed-Book Mini-Mock: The Conquistadors',
      q1: { stem: 'Explain two consequences of the Spanish invasion for the Aztecs after 1521. [8 marks]' },
      extended: {
        questionNum: '3',
        tariff: 'Question 3 • Importance of Events',
        type: 'importance_8',
        stem: 'Explain the importance of the founding of a Spanish base at Panama (1519) for the expansion of empire. [8 marks]',
        stimulus: [],
      },
    },
  },

  KT3: {
    keyTopicNum: 3,
    totalPages: 20,
    dateRange: 'c1528–c1555',
    title: 'The Spanish Empire',
    subtitle: 'Key Topic 3 Pupil Workbook • Incas, Cajamarca, New Laws, Potosí & Spain',
    lessonIndices: [9, 10, 11, 12, 13],
    runningFooterLeft: 'Spain & the ‘New World’ (c1528–c1555) • KT3 Pupil Workbook',
    runningFooterRight: 'Edexcel GCSE Option P1 (1HI0/P1)',
    cover: {
      imgRel: '/images/spain_new_world/l11_banner_potosi_cerro_rico.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Cerro Rico silver mountain towering above Potosí in Upper Peru',
      photographer: 'Modern View of Cerro Rico & Potosí',
      date: 'Bolivia (1545 Silver Site)',
      repository: 'Wikimedia Commons (CC/PD)',
      title: 'Cerro Rico Silver Mountain at Potosí (Discovered 1545)',
      caption: 'Located in Upper Peru (modern Bolivia), Cerro Rico fuelled global silver trade at immense cost to Andean mit’a miners.',
      clues: [
        'High-altitude mining city above 4,000 metres in Bolivia',
        'Silver shafts worked under forced Inca-derived mit’a rotation',
        'Source of the royal fifth funding Charles V’s European wars',
      ],
      hingeQuestion: 'Did Potosí silver truly strengthen Spain — or trap its economy in inflation and debt?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_10`,
    },
    centrefold: {
      subtitle: 'KT3 Specification Spine • c1528–c1555',
      titleLeft: 'From Inca Civil War to the New Laws (1527–48)',
      titleRight: 'From Potosí Silver to Imperial Spain (1545–55)',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=lesson_13`,
      leftBoxes: [
        { boxNum: 1, date: '1527–32', title: 'Inca Civil War', kt: 'KT3.1', leftCue: 'Smallpox hits', rightCue: 'Split empire', teacherLeft: 'Huayna Capac died of smallpox before Pizarro arrived.', teacherRight: 'Atahuallpa vs Huascar shattered Andean unity.' },
        { boxNum: 2, date: 'Nov 1532', title: 'Battle of Cajamarca', kt: 'KT3.2', leftCue: '168 Spaniards', rightCue: 'Ransom & death', teacherLeft: 'Ambush in walled plaza killed thousands; seized Atahuallpa.', teacherRight: 'Gold/silver room melted; Atahuallpa still executed (1533).' },
        { boxNum: 3, date: '1536–37', title: 'Siege of Cuzco', kt: 'KT3.2', leftCue: 'Manco Inca & Lima (1535)', rightCue: 'Retreat to Vilcabamba', teacherLeft: 'Puppet emperor led ten-month revolt & seized Sacsayhuamán after Pizarro founded Lima (1535).', teacherRight: 'Almagro relieved Cuzco; Manco withdrew to Vilcabamba as Spaniards fought each other.' },
        { boxNum: 4, date: 'Nov 1542', title: 'New Laws Passed', kt: 'KT3.3', leftCue: 'Las Casas 1542', rightCue: 'Revolt in Peru', teacherLeft: 'Former encomendero lobbied Charles I to end cruelty.', teacherRight: 'Gonzalo Pizarro killed Viceroy Núñez Vela (1546); partial repeal.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1545', title: 'Potosí Silver Strike', kt: 'KT3.4', leftCue: 'Cerro Rico', rightCue: 'Bolivia boomtown', teacherLeft: 'Diego Gualpa found huge veins at 4,000m in Upper Peru.', teacherRight: 'Grew past 100,000 people; forced mit’a & toxic mercury.' },
        { boxNum: 6, date: '1546', title: 'Zacatecas (Mexico)', kt: 'KT3.4', leftCue: 'Twin silver hub', rightCue: 'Quinto real 20%', teacherLeft: 'Rich northern Mexican mines opened one year after Potosí.', teacherRight: 'Royal fifth taxed 20% of stamped bars straight for Madrid.' },
        { boxNum: 7, date: 'Oct 1548', title: 'Founding of La Paz', kt: 'KT3.4', leftCue: 'Peace symbol', rightCue: 'Silver corridor', teacherLeft: 'Alonso de Mendoza marked end of Peru settler civil war.', teacherRight: 'Guarded llama trains moving silver to Lima & Panama.' },
        { boxNum: 8, date: '1524–55', title: 'Imperial Government', kt: 'KT3.5', leftCue: 'Inflation trap', rightCue: 'Council & Seville', teacherLeft: 'Price Revolution doubled prices; Charles V wars drained debt.', teacherRight: 'House of Trade (1503) & Council of Indies (1524) slowed by sea.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Exam Workout • Chronology & Causation',
      specColLabel: 'Edexcel KT3 Turning Point',
      titleLeft: 'From Inca Contact to Potosí & Imperial Government (1528–55)',
      titleRight: 'Two 4-Mark Consequence Drills (Paper 2 Q1 Practice)',
      chronologyItems: [
        { letter: 'A', event: 'Alonso de Mendoza founds Our Lady of Peace (La Paz) in Upper Peru.' },
        { letter: 'B', event: 'Francisco Pizarro ambushes and captures Atahuallpa at Cajamarca.' },
        { letter: 'C', event: 'Andean prospector Diego Gualpa finds silver at Potosí (Bolivia).' },
        { letter: 'D', event: 'Charles I signs the New Laws banning new Indigenous slaves.' },
        { letter: 'E', event: 'Manco Inca leads a ten-month siege of Cuzco.' },
        { letter: 'F', event: 'Rich silver veins open at Zacatecas in northern Mexico.' },
        { letter: 'G', event: 'Gonzalo Pizarro defeats and kills Viceroy Núñez Vela at Añaquito.' },
        { letter: 'H', event: 'Emperor Huayna Capac dies during a smallpox epidemic.' },
      ],
      causeConsequenceRows: [
        { cause: '1. Death of Huayna Capac (c1527–28)', prompt: 'How did his death leave the Inca Empire vulnerable by 1532?' },
        { cause: '2. New Laws ban on inherited encomiendas (1542)', prompt: 'Why did reactions differ between Mexico and Peru?' },
        { cause: '3. Silver strikes at Potosí & Zacatecas (1545–46)', prompt: 'What was the human cost for Indigenous miners?' },
        { cause: '4. Floods of silver entering Seville (1540s–55)', prompt: 'How did silver trigger Spain’s Price Revolution?' },
      ],
      drill1: { question: 'Explain one consequence of the discovery of silver at Potosí (1545) for the Spanish Empire. [4 marks]' },
      drill2: { question: 'Explain one consequence of the New Laws of 1542 for government in Peru. [4 marks]' },
    },
    miniMock: {
      title: 'Key Topic 3 Closed-Book Mini-Mock: The Spanish Empire',
      q1: { stem: 'Explain two consequences of the discovery of silver in Bolivia and Mexico, c1545–55. [8 marks]' },
      extended: {
        questionNum: '2',
        tariff: 'Question 2 • Analytical Narrative Account',
        type: 'narrative_8',
        stem: 'Write a narrative account analysing the key events of the Spanish conquest of Peru, 1532–37. [8 marks]',
        stimulus: ['the Battle of Cajamarca (1532)', 'the Siege of Cuzco (1536–37)'],
      },
    },
  },
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const q1Raw = qs[0] || { marks: 4, question: 'Explain one consequence of this turning point.', model: '' };
  const q2Raw = qs[1] || { marks: 8, question: 'Explain the importance of this turning point.', model: '' };
  const q2Text = cleanQuestionStem(q2Raw.question || '');
  const isNarrative = /narrative/i.test(q2Text);
  const spreadP = 4 + globalIdx * 2;
  const pageSlots = ktNum === 1 ? ['pp. 2–3', 'pp. 4–5', 'pp. 6–7', 'pp. 10–11'] : ['pp. 2–3', 'pp. 4–5', 'pp. 6–7', 'pp. 8–9', 'pp. 12–13'];

  return {
    lessonId: lesson.id,
    lessonSlug: lesson.id,
    id: lesson.id,
    slug: lesson.id,
    code: lesson.prefix || `KT ${ktNum}.${idxInKt + 1}`,
    subTitle: lesson.title.replace(/^KT \d+\.\d+:\s*/, ''),
    inquiryQuestion: lesson.enquiry_question,
    textbookPages: `pp. ${spreadP}–${spreadP + 1}`,
    pages: pageSlots[idxInKt],
    spineMode: 'chronological',
    stages: lesson.workbook_stages || [],
    vocabBank: getVocab10(lesson),
    q1: {
      marks: q1Raw.marks || 4,
      question: q1Raw.question,
      wagoll: q1Raw.model || (q1Raw.model_tiers && (q1Raw.model_tiers.tier_4m || q1Raw.model_tiers.tier_8m)?.text) || '',
      isNarrative: /narrative/i.test(q1Raw.question || ''),
    },
    extended: {
      marks: q2Raw.marks || 8,
      type: isNarrative ? 'narrative_8' : 'importance_8',
      extType: isNarrative ? 'narrative' : 'importance',
      extLabel: isNarrative ? 'Q2 Narrative' : 'Q3 Importance',
      tariff: isNarrative ? 'Question 2 • Analytical Narrative Account (13–15 mins)' : 'Question 3 • Explain the Importance (12–15 mins)',
      stem: q2Raw.question,
      stimulus: Array.isArray(q2Raw.stimulus) ? q2Raw.stimulus : [],
      wagoll: q2Raw.model || (q2Raw.model_tiers && q2Raw.model_tiers.tier_8m?.text) || '',
    },
  };
}

function buildBookletConfig(ktKey) {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'spain_new_world.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(unitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum)
  );
  return { ...meta, lessons };
}

function renderClassicFooter(pageNum, booklet, totalPages) {
  const isEven = pageNum % 2 === 0;
  const fsStyle = (pageNum === 1 || pageNum === totalPages) ? ' style="font-size: 7.5pt;"' : '';
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num"${fsStyle}>Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;${pageNum === 1 || pageNum === totalPages ? ' font-size: 7.5pt;' : ''}">${esc(booklet.runningFooterLeft)}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;${pageNum === 1 || pageNum === totalPages ? ' font-size: 7.5pt;' : ''}">${esc(booklet.runningFooterRight)}</span>
        <span class="footer-page-num"${fsStyle}>Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=spain_new_world&lesson=${cfg.lessonSlug}`;
  const isWorkedPage2 = booklet.keyTopicNum === 1 && leftPageNum === 2;
  const versoHtml = renderGcseOpenVerso({
    unitId: 'spain_new_world',
    lessonId: cfg.lessonSlug,
    pageNum: leftPageNum,
    totalPages,
    code: cfg.code,
    inquiryQuestion: cfg.inquiryQuestion,
    subTitle: cfg.subTitle,
    textbookPages: cfg.textbookPages,
    hubUrl: lessonUrl,
    stages: cfg.stages,
    spineMode: cfg.spineMode,
    vocabBank: cfg.vocabBank,
    workedCue: isWorkedPage2 ? '1492' : '',
    workedNote: isWorkedPage2 ? 'Castile + Aragon united &rarr; Granada falls Jan 1492 &rarr; restless soldiers seek sea conquest' : '',
    pageStyle: 'padding: 4mm 6mm;',
    footerHtml: renderClassicFooter(leftPageNum, booklet, totalPages),
  });

  const q1Is8 = cfg.q1.marks === 8;
  const rx = cfg.extended;
  const totalMarks = cfg.q1.marks + rx.marks;
  const methodStripHtml = rx.type === 'narrative_8'
    ? `<div style="display:grid; grid-template-columns:1fr 1fr 1fr; border-bottom:1px solid #000; background:#f4f4f5;">
        <div style="padding:2px 5px; border-right:1px solid #000; font-family:Inter,sans-serif; font-size:6.2pt; line-height:1.14;"><strong>1. Beginning</strong><br>Cause &amp; trigger</div>
        <div style="padding:2px 5px; border-right:1px solid #000; font-family:Inter,sans-serif; font-size:6.2pt; line-height:1.14;"><strong>2. Middle</strong><br>Turning point link</div>
        <div style="padding:2px 5px; font-family:Inter,sans-serif; font-size:6.2pt; line-height:1.14;"><strong>3. Outcome</strong><br>End result</div>
      </div>
      <div style="padding:2px 6px; font-family:Inter,sans-serif; font-size:6.2pt;"><strong>Causal Linkers:</strong> <em>This led directly to... &bull; Consequently... &bull; As a result... &bull; Ultimately...</em></div>`
    : `<div style="display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid #000; background:#f4f4f5;">
        <div style="padding:2px 5px; border-right:1px solid #000; font-family:Inter,sans-serif; font-size:6.2pt; line-height:1.14;"><strong>Paragraph 1</strong> &bull; First reason it mattered + specific facts</div>
        <div style="padding:2px 5px; font-family:Inter,sans-serif; font-size:6.2pt; line-height:1.14;"><strong>Paragraph 2</strong> &bull; Second distinct reason + link to stem</div>
      </div>
      <div style="padding:2px 6px; font-family:Inter,sans-serif; font-size:6.2pt;"><strong>Importance Linkers:</strong> <em>This mattered because... &bull; Specifically... &bull; Furthermore, it transformed...</em></div>`;

  const stimulusHtml = rx.type === 'narrative_8' && rx.stimulus.length >= 2
    ? `<div style="background:#f4f4f5; border:1px solid #000; border-left:3px solid #000; padding:2px 6px; margin-top:2px; font-family:Inter,sans-serif; font-size:6.8pt; line-height:1.16;">
        <strong>You may use:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} <em>(plus own knowledge).</em>
      </div>` : '';

  const q1Lines = q1Is8
    ? `<div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div>`
    : `<div class="task-line" style="height:8.5mm; flex:none;"></div><div class="task-line" style="height:8.5mm; flex:none;"></div><div class="task-line" style="height:8.5mm; flex:none;"></div><div class="task-line" style="height:8.5mm; flex:none;"></div>`;

  return versoHtml + `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:3.5px; flex-shrink:0;">
        <span style="font-family:Inter,sans-serif; font-size:7.3pt; font-weight:900; text-transform:uppercase;">${esc(cfg.code)} &bull; Edexcel Paper 2 (Option P1) Exam Practice</span>
        <span style="font-family:Inter,sans-serif; font-size:6.9pt; font-weight:800; text-transform:uppercase;">${totalMarks} Marks Total &bull; ${q1Is8 ? '28' : '17'} Mins</span>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; padding:3.5px 7px; margin-bottom:4px; background:#fff; ${q1Is8 ? 'flex:1; min-height:0; display:flex; flex-direction:column;' : 'flex-shrink:0;'}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px; gap:8px; flex-shrink:0;">
          <strong style="font-family:Inter,sans-serif; font-size:7.3pt; font-weight:900; text-transform:uppercase;">${q1Is8 ? 'Question 2 &bull; Analytical Narrative (14 mins)' : 'Question 1 &bull; Explain One Consequence (5 mins)'}</strong>
          <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; border:1.3px solid #000; padding:1px 6px; border-radius:2px; background:#f4f4f5; white-space:nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${cfg.q1.marks}</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.8pt; font-weight:800; line-height:1.18; margin-bottom:2px; flex-shrink:0;">${formatMarksNowrap(cfg.q1.question)}</div>
        <div style="font-family:Inter,sans-serif; font-size:6.3pt; border-top:0.8px dashed #000; padding-top:1.5px; margin-bottom:2px; flex-shrink:0;">
          <strong>Method:</strong> ${q1Is8 ? 'Organise beginning &rarr; middle &rarr; outcome with explicit causal links and specific dates.' : 'State one clear consequence &rarr; add a specific date, name, or fact &rarr; explain what it directly led to.'}
        </div>
        ${q1Lines}
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; overflow:hidden; margin-bottom:3px; background:#fff; flex-shrink:0;">
        <div style="padding:3.5px 7px; border-bottom:1px solid #000;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px; gap:8px;">
            <strong style="font-family:Inter,sans-serif; font-size:7.3pt; font-weight:900; text-transform:uppercase;">${esc(rx.tariff)}</strong>
            <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; border:1.3px solid #000; padding:1px 6px; border-radius:2px; background:#f4f4f5; white-space:nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
          </div>
          <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.8pt; font-weight:800; line-height:1.18;">${formatMarksNowrap(rx.stem)}</div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; margin:1px 0 3px 0;"></div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCentrefoldTimeline(booklet, leftP, rightP, totalPages) {
  const cf = booklet.centrefold;
  const qr = generateQrSvg(cf.qrUrl);
  const renderNodes = (boxes) => boxes.map((b) => `
    <div style="position:relative; z-index:2; flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; min-height:0; padding:6px 0;">
      <div style="display:flex; align-items:center; justify-content:center; gap:7px; width:100%;">
        <div style="flex:1; text-align:right; font-family:Inter,sans-serif; font-size:6.1pt; font-weight:800; text-transform:uppercase; line-height:1.15;">&#9666; ${esc(b.leftCue)}</div>
        <div style="background:#000; color:#fff; padding:4px 9px; border-radius:20px; font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; white-space:nowrap; display:inline-flex; align-items:center; gap:5px; box-shadow:0 0 0 6px #fff; border:1.5px solid #000; flex-shrink:0;">
          <span style="background:#fff; color:#000; padding:1px 5px; border-radius:10px; font-size:6.2pt; font-weight:900;">${esc(b.date)}</span>
          <span>${esc(b.title)}</span>
          <span style="font-size:6.0pt; font-weight:700;">(${esc(b.kt)})</span>
        </div>
        <div style="flex:1; text-align:left; font-family:Inter,sans-serif; font-size:6.1pt; font-weight:800; text-transform:uppercase; line-height:1.15;">${esc(b.rightCue)} &#9656;</div>
      </div>
    </div>`).join('');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5px;">
          <span style="font-family:Inter,sans-serif; font-size:7.5pt; font-weight:900; text-transform:uppercase; background:#000; color:#fff; padding:1.5px 7px; border-radius:2px;">Centrefold Spread &bull; Part 1</span>
          <span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:800; text-transform:uppercase;">${esc(cf.subtitle)}</span>
        </div>
        <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.5pt; margin:1px 0 2px; font-weight:900;">${esc(cf.titleLeft)}</h2>
        <div style="border:1.2px solid #000; border-radius:2.5px; padding:2px 6px; font-family:Inter,sans-serif; font-size:6.8pt; line-height:1.2;"><strong>MIND-MAP CANVAS (pp. ${leftP}–${rightP}):</strong> Branch out causes, leaders, and key details to the left, and direct consequences to the right.</div>
      </div>
      <div style="position:relative; flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; margin:6px 0 2px;">
        <div style="position:absolute; left:50%; top:15px; bottom:15px; width:2.5px; background:#000; transform:translateX(-50%); z-index:1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>
      ${renderClassicFooter(leftP, booklet, totalPages)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; gap:8px; flex-shrink:0;">
        <div style="flex:1;">
          <span style="font-family:Inter,sans-serif; font-size:7.5pt; font-weight:900; text-transform:uppercase; background:#000; color:#fff; padding:1.5px 7px; border-radius:2px;">Centrefold Spread &bull; Part 2</span>
          <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.5pt; margin:2px 0; font-weight:900;">${esc(cf.titleRight)}</h2>
          <div style="border:1.2px solid #000; border-radius:2.5px; padding:2px 6px; font-family:Inter,sans-serif; font-size:6.8pt; line-height:1.2;"><strong>CHECK &amp; REVISE:</strong> Rehearse chronological links across both pages before your closed-book Mini-Mock.</div>
        </div>
        <div style="width:12.5mm; height:12.5mm; border:1.1px solid #000; padding:1px; background:#fff; flex-shrink:0;">${qr}</div>
      </div>
      <div style="position:relative; flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; margin:6px 0 2px;">
        <div style="position:absolute; left:50%; top:15px; bottom:15px; width:2.5px; background:#000; transform:translateX(-50%); z-index:1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      ${renderClassicFooter(rightP, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWorkoutSpread(booklet, leftP, rightP, totalPages) {
  const wk = booklet.workout;
  const seqRows = wk.chronologyItems.map((it) => `
    <tr style="border-bottom:1px solid #000;">
      <td style="width:9mm; text-align:center; font-family:Inter,sans-serif; font-size:7.6pt; font-weight:900; border-right:1px solid #000; padding:3px 2px;">${it.letter}</td>
      <td style="padding:3px 6px; font-family:Georgia,serif; font-size:7.5pt; border-right:1px solid #000;">${esc(it.event)}</td>
      <td style="width:22mm; border-right:1px solid #000; padding:2px 4px;"><div style="border-bottom:1.2px solid #000; height:13px;"></div></td>
      <td style="width:16mm; text-align:center; padding:2px;"><span style="display:inline-block; width:18px; height:16px; border:1.3px solid #000; border-radius:2px;"></span></td>
    </tr>`).join('');
  const matrixRows = wk.causeConsequenceRows.map((r) => `
    <div style="border:1.2px solid #000; border-radius:2.5px; padding:3px 6px; flex:1; min-height:0; display:flex; flex-direction:column;">
      <div style="flex-shrink:0;"><strong style="font-family:Inter,sans-serif; font-size:7.1pt;">${esc(r.cause)}</strong><br><span style="font-family:Inter,sans-serif; font-size:6.3pt; font-style:italic;">${esc(r.prompt)}</span></div>
      <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-evenly;"></div>
    </div>`).join('');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center;"><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; text-transform:uppercase; background:#000; color:#fff; padding:1px 6px; border-radius:2px;">${esc(wk.kicker)}</span><span style="font-family:Inter,sans-serif; font-size:7pt; font-weight:900;">Score: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span></div>
        <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.3pt; margin:2px 0 0; font-weight:900;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; overflow:hidden; margin-bottom:4px; flex-shrink:0;">
        <div style="background:#f4f4f5; border-bottom:1.2px solid #000; padding:2.5px 7px; font-family:Inter,sans-serif; font-size:6.7pt; font-weight:900; display:flex; justify-content:space-between;"><span>TASK A &bull; Number Events A–H Chronologically (1 = Earliest, 8 = Latest)</span><span>[8 Marks]</span></div>
        <table style="width:100%; border-collapse:collapse;"><thead><tr style="background:#000; color:#fff; font-family:Inter,sans-serif; font-size:6.1pt; text-transform:uppercase;"><th style="padding:2px; border-right:1px solid #fff;">ID</th><th style="padding:2px 6px; text-align:left; border-right:1px solid #fff;">${esc(wk.specColLabel)}</th><th style="padding:2px; border-right:1px solid #fff;">Month / Year</th><th style="padding:2px;">Order</th></tr></thead><tbody>${seqRows}</tbody></table>
      </div>
      <div style="font-family:Inter,sans-serif; font-size:6.9pt; font-weight:900; text-transform:uppercase; margin-bottom:2px; flex-shrink:0;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain [4 Marks]</div>
      <div style="display:flex; flex-direction:column; flex:1; min-height:0; gap:3px; margin-bottom:2px;">${matrixRows}</div>
      ${renderClassicFooter(leftP, booklet, totalPages)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between;"><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; text-transform:uppercase; background:#000; color:#fff; padding:1px 6px; border-radius:2px;">KT${booklet.keyTopicNum} Exam Workout &bull; Consequence Practice</span><span style="font-family:Inter,sans-serif; font-size:7pt; font-weight:800;">8 Marks &bull; 10 Mins</span></div>
        <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.3pt; margin:2px 0 0; font-weight:900;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display:flex; flex-direction:column; flex:1; min-height:0; gap:6px; margin-bottom:3px;">
        ${[wk.drill1, wk.drill2].map((dr, i) => `
          <div style="flex:1; min-height:0; border:1.3px solid #000; border-radius:3px; padding:5px 8px; display:flex; flex-direction:column;">
            <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:Inter,sans-serif; font-size:7.3pt; text-transform:uppercase;">Consequence Drill ${i + 1} (5 mins)</strong><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; border:1.2px solid #000; padding:1px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span></div>
            <div style="font-family:'Playfair Display',Georgia,serif; font-size:9pt; font-weight:800; margin-bottom:2px;">${formatMarksNowrap(dr.question)}</div>
            <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div>
          </div>`).join('')}
      </div>
      ${renderClassicFooter(rightP, booklet, totalPages)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread(booklet, leftP, rightP, totalPages) {
  const mm = booklet.miniMock;
  const stim = mm.extended.stimulus && mm.extended.stimulus.length >= 2
    ? `<div style="background:#f4f4f5; border:1px solid #000; border-left:3px solid #000; padding:2.5px 7px; margin-top:2px; font-family:Inter,sans-serif; font-size:6.9pt;"><strong>You may use:</strong> &bull; ${esc(mm.extended.stimulus[0])} &bull; ${esc(mm.extended.stimulus[1])} <em>(plus own knowledge).</em></div>`
    : '';
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border:1.8px solid #000; border-radius:3px; padding:4px 8px; margin-bottom:5px; background:#f4f4f5; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; border-bottom:1.2px solid #000; padding-bottom:2px; margin-bottom:2px;"><span style="font-family:Inter,sans-serif; font-size:7.4pt; font-weight:900; text-transform:uppercase; background:#000; color:#fff; padding:1px 7px; border-radius:2px;">End-of-Topic Mini-Mock &bull; Closed Book</span><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900;">25 Mins &bull; Score: &nbsp;&nbsp;&nbsp;&nbsp; / 16</span></div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:9.6pt; font-weight:900;">${esc(mm.title)}</div>
      </div>
      <div style="font-family:'Playfair Display',Georgia,serif; font-size:9.3pt; font-weight:900; margin-bottom:4px; flex-shrink:0;"><strong>1</strong> &nbsp;${formatMarksNowrap(mm.q1.stem)}</div>
      <div style="display:flex; flex-direction:column; flex:1; min-height:0; gap:6px; margin-bottom:3px;">
        ${['Consequence 1', 'Consequence 2'].map((lbl) => `<div style="flex:1; min-height:0; border:1.3px solid #000; border-radius:3px; padding:5px 8px; display:flex; flex-direction:column;"><div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:Inter,sans-serif; font-size:7.5pt; text-transform:uppercase;">${lbl}:</strong><span style="font-family:Inter,sans-serif; font-size:7.1pt; font-weight:900; border:1.2px solid #000; padding:1px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div></div>`).join('')}
      </div>
      ${renderClassicFooter(leftP, booklet, totalPages)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border:1.5px solid #000; border-radius:3px; padding:4px 8px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; text-transform:uppercase;">${esc(mm.extended.tariff)} &bull; Unscaffolded (13–15 mins)</span><span style="font-family:Inter,sans-serif; font-size:7.2pt; font-weight:900; border:1.2px solid #000; padding:1px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</span></div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:9pt; font-weight:900;"><strong>${mm.extended.questionNum}</strong> &nbsp;${formatMarksNowrap(mm.extended.stem)}</div>
        ${stim}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; margin:1px 0 4px;"></div>
      <div style="border:1.4px solid #000; border-radius:3px; padding:3.5px 8px; background:#f4f4f5; margin-bottom:2px; flex-shrink:0;">
        <div style="font-family:Inter,sans-serif; font-size:6.8pt; font-weight:900; text-transform:uppercase; margin-bottom:2px;">Post-Mock Reflection &amp; Next Step</div>
        <div style="font-family:Inter,sans-serif; font-size:6.6pt; font-weight:800; display:flex; gap:5px; margin-bottom:2px;"><span>WWW:</span><div style="flex:1; border-bottom:1.1px solid #000; height:12px;"></div></div>
        <div style="font-family:Inter,sans-serif; font-size:6.6pt; font-weight:800; display:flex; gap:5px; margin-bottom:2px;"><span>EBI:</span><div style="flex:1; border-bottom:1.1px solid #000; height:12px;"></div></div>
      </div>
      ${renderClassicFooter(rightP, booklet, totalPages)}
    </div>
  </div>`;
}

function renderGeneralNotesSpread(booklet, leftP, rightP, totalPages) {
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; flex-shrink:0; display:flex; justify-content:space-between; align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.8pt; margin:0; font-weight:900;">General Notes &amp; Revision Space (KT${booklet.keyTopicNum})</h2>
        <span style="font-family:Inter,sans-serif; font-size:6.7pt; font-weight:800; text-transform:uppercase;">Dates &bull; Key People &bull; Practice Drafts</span>
      </div>
      <div style="flex:1; min-height:0; display:flex; position:relative;">
        <div style="position:absolute; left:24mm; top:0; bottom:0; width:1.1px; background:#000;"></div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div>
      </div>
      ${renderClassicFooter(leftP, booklet, totalPages)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-${rightP}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border-bottom:2px solid #000; padding-bottom:2.5px; margin-bottom:4px; flex-shrink:0; display:flex; justify-content:space-between; align-items:baseline;">
        <h2 style="font-family:'Playfair Display',Georgia,serif; font-size:10.8pt; margin:0; font-weight:900;">Continuation Notes &amp; Extension Writing</h2>
        <span style="font-family:Inter,sans-serif; font-size:6.7pt; font-weight:800; text-transform:uppercase;">KT${booklet.keyTopicNum} • ${esc(booklet.dateRange)}</span>
      </div>
      <div style="flex:1; min-height:0; display:flex; position:relative;">
        <div style="position:absolute; left:24mm; top:0; bottom:0; width:1.1px; background:#000;"></div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;"></div>
      </div>
      ${renderClassicFooter(rightP, booklet, totalPages)}
    </div>
  </div>`;
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons, totalPages } = booklet;
  const coverB64 = `data:${booklet.cover.mime};base64,${fs.readFileSync(path.join(ROOT, 'public', booklet.cover.imgRel.replace(/^\//, ''))).toString('base64')}`;

  let html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Spain &amp; the ‘New World’ (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}<style>${getGcseBackCoverCss()}</style></head><body>\n`;

  html += renderStandardFrontCover({
    unitId: 'spain_new_world',
    keyTopicNum: booklet.keyTopicNum,
    dateRange: booklet.dateRange,
    title: booklet.title,
    subtitle: booklet.subtitle,
    heroImage: { src: coverB64, ...booklet.cover },
    footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
    totalPageCount: totalPages,
    renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
  });

  if (ktKey === 'KT1') {
    html += renderLessonSpread(lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(lessons[1], 4, 5, booklet, totalPages);
    html += renderLessonSpread(lessons[2], 6, 7, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 8, 9, totalPages);
    html += renderLessonSpread(lessons[3], 10, 11, booklet, totalPages);
    html += renderWorkoutSpread(booklet, 12, 13, totalPages);
    html += renderColdMiniMockSpread(booklet, 14, 15, totalPages);
  } else {
    html += renderLessonSpread(lessons[0], 2, 3, booklet, totalPages);
    html += renderLessonSpread(lessons[1], 4, 5, booklet, totalPages);
    html += renderLessonSpread(lessons[2], 6, 7, booklet, totalPages);
    html += renderLessonSpread(lessons[3], 8, 9, booklet, totalPages);
    html += renderCentrefoldTimeline(booklet, 10, 11, totalPages);
    html += renderLessonSpread(lessons[4], 12, 13, booklet, totalPages);
    html += renderWorkoutSpread(booklet, 14, 15, totalPages);
    html += renderColdMiniMockSpread(booklet, 16, 17, totalPages);
    html += renderGeneralNotesSpread(booklet, 18, 19, totalPages);
  }

  const anchors = [0, 1, 3, 4, 6, 7]
    .map((i) => [...booklet.centrefold.leftBoxes, ...booklet.centrefold.rightBoxes][i])
    .filter(Boolean)
    .map((b) => ({ date: b.date, event: b.title }));

  html += renderGcseEditorialBackCover({
    unitId: 'spain_new_world',
    examCode: 'Edexcel GCSE (1HI0/P1)',
    keyTopicNum: booklet.keyTopicNum,
    title: booklet.title,
    examGuideKey: 'edexcel_p2_period',
    lessons: lessons.map((l) => ({ ...l, id: l.lessonId, code: l.code, pages: l.pages })),
    anchorDates: anchors,
    totalPages,
    footerHtml: renderClassicFooter(totalPages, booklet, totalPages),
  });

  html += `<script>${getGcseOpenVersoScript()}\n${getGcseBackCoverCustomizerScript()}</script></body></html>`;
  return html;
}

async function compileAll() {
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const qaDir = 'C:/Users/fives/.gemini/antigravity/brain/a4d984d9-bfd7-4bae-bb37-c02e0a7203de/scratch/wave3_qa';
  fs.mkdirSync(qaDir, { recursive: true });
  const compiledPdfs = [];
  const combinedChunks = [];

  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const expected = KT_METADATA[ktKey].totalPages;
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'spain_new_world', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'spain_new_world', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');
      combinedChunks.push((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '');

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => { if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines(); });

      execSync(`node "${path.join(ROOT, 'scripts', 'check_overflows.cjs')}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `spain_new_world_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });

      await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
      const shots = ktKey === 'KT1' ? [1, 2, 3, 8, 12, 14, 16] : [1];
      for (const pNum of shots) {
        const el = await page.$(`#page-${pNum}`);
        if (el) await el.screenshot({ path: path.join(qaDir, `wb_${ktKey.toLowerCase()}_p${String(pNum).padStart(2, '0')}.png`) });
      }
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== expected) throw new Error(`❌ ${ktKey}: got ${parsed.numpages}p (expected ${expected}p)!`);
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${ktKey}: ${parsed.numpages}/${expected} pages | ${Math.round(fs.statSync(pdfPath).size / 1024)} KB -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const merged = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    (await merged.copyPages(doc, doc.getPageIndices())).forEach((pg) => merged.addPage(pg));
  }
  const bytes = await merged.save();
  const masterPdf = path.join(ROOT, 'public', 'pdfs', 'spain_new_world_pupil_workbook_master.pdf');
  fs.writeFileSync(masterPdf, bytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'spain_new_world_pupil_workbook.pdf'), bytes);
  const parsedMaster = await pdfParse(fs.readFileSync(masterPdf));
  if (parsedMaster.numpages !== 56) throw new Error(`❌ Master Workbook: expected 56p, got ${parsedMaster.numpages}p`);

  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'spain_new_world', 'pupil_workbook_KT1.html'), 'utf8');
  const masterHtml = `${kt1Sample.split('<body>')[0]}<body>\n${combinedChunks.join('\n')}\n<script>${kt1Sample.split('<script>')[1]}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'spain_new_world', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'spain_new_world', 'pupil_workbook.html'), masterHtml, 'utf8');
  console.log(`✅ Merged & Verified Master Workbook: ${parsedMaster.numpages}/56 pages | ${Math.round(fs.statSync(masterPdf).size / 1024)} KB`);
}

module.exports = { KT_METADATA, buildBookletConfig, buildBookletHtml, compileAll };
if (require.main === module) compileAll().catch((e) => { console.error(e); process.exit(1); });
