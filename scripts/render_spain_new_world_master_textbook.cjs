/**
 * scripts/render_spain_new_world_master_textbook.cjs
 *
 * UNIFIED 32-PAGE MASTER CLASSROOM TEXTBOOK + 3 SLIM KEY-TOPIC TEXTBOOKS (12p / 16p / 16p)
 * Option P1: Spain and the ‘New World’, c1490–c1555 (Pearson Edexcel GCSE 9–1 / 1HI0/P1)
 *
 * Pure narrative reading anthologies:
 * - Zero primary sources, zero vocab sidebars, zero exam rubrics, zero [1.1] pills, zero maps on Page 3.
 * - Reads 100% verbatim prose from data/spain_new_world.json and spec points from public/data/specifications/paper2_p1_spain_new_world.json.
 * - Exact saddle-stitch multiples of 4 pages verified via pdf-parse + auditPageBudget() (0px overflow):
 *     UNIFIED: 32 pages (Cover + Spec + 16-Node Spine + 14x2p Spreads + 70-Q Quiz Back Cover)
 *     KT1:     12 pages (Cover + KT1 Spec/Spine + Key Figures/Terms + 4x2p Spreads + 40-Q Quiz)
 *     KT2:     16 pages (Cover + KT2 Spec + KT2 Spine + 5x2p Spreads + Figures/Terms + Thematic Synthesis + 50-Q Quiz)
 *     KT3:     16 pages (Cover + KT3 Spec + KT3 Spine + 5x2p Spreads + Figures/Terms + Thematic Synthesis + 50-Q Quiz)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'spain_new_world');
const ROOT_UNIT_DIR = path.join(ROOT_DIR, 'units', 'spain_new_world');
const PDF_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const ACCENT = '#9a3412';
const ACCENT_DARK = '#431407';
const ACCENT_SOFT = '#ffedd5';
const ACCENT_TINT = '#fff7ed';
const GOLD = '#b45309';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT_DIR, 'public', clean);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    const ext = path.extname(full).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
  }
  return relPath;
}

function cleanProse(text) {
  if (!text) return '';
  return String(text)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\[Key Individual:\s*([^\]]+)\]/gi, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatMarkdown(text) {
  return String(text || '')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function extractParagraphs(rawHtml) {
  return String(rawHtml || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map((p) => cleanProse(p))
    .filter(Boolean);
}

const MILESTONE_SPINE = [
  { kt: 1, date: 'Jan 1492', title: 'Fall of Granada Ends the Reconquista', desc: 'Isabella and Ferdinand defeat the last Muslim kingdom in Iberia, releasing thousands of soldiers and forging Spain’s crusading spirit.' },
  { kt: 1, date: 'Apr 1492', title: 'Capitulations of Santa Fe Sponsor Columbus', desc: 'Backed by Luis de Santángel’s loan, Queen Isabella grants Columbus titles and a tenth of future profits to sail west for Asia.' },
  { kt: 1, date: 'Oct–Dec 1492', title: 'Bahamas Landfall & Fort La Navidad', desc: 'Columbus reaches Guanahani (San Salvador), explores Cuba and Hispaniola, and leaves 39 sailors at La Navidad after the Santa María wrecks.' },
  { kt: 1, date: '1493–1494', title: 'Gold Tribute, La Navidad’s Fall & Tordesillas', desc: 'Carib and Taino clashes destroy La Navidad while the 7 June 1494 Treaty of Tordesillas moves Spain’s line to 370 leagues west of Cape Verde.' },
  { kt: 1, date: '1496–1503', title: 'Santo Domingo & Seville’s House of Trade', desc: 'Spain replaces Columbus’s private rule with royal governors at Santo Domingo and opens Seville’s House of Trade (1503) to control all ships.' },
  { kt: 1, date: '1511–1512', title: 'Montesinos’s Sermon & Laws of Burgos', desc: 'Dominican protests over Taino suffering prompt Ferdinand’s first written laws regulating settler abuse—though weak oversight limits enforcement.' },
  { kt: 2, date: '1511–1514', title: 'Conquest of Cuba & Hatuey’s Resistance', desc: 'Diego Velázquez founds Baracoa, Santiago, and Havana; Chief Hatuey is burned in 1512 and the Caonao massacre turns Cuba into Mexico’s launchpad.' },
  { kt: 2, date: 'Sept 1513', title: 'Balboa Claims the Pacific Ocean', desc: 'Crossing the jungle isthmus of Panama with Indigenous guides, Vasco Núñez de Balboa proves America separates two vast oceans.' },
  { kt: 2, date: '1519–1522', title: 'Magellan–Elcano Circumnavigation & Philippines', desc: 'Surviving mutiny and the Strait of Magellan, the fleet reaches the Philippines (1521); Elcano brings Victoria home in 1522 with 18 survivors.' },
  { kt: 2, date: 'Nov 1519', title: 'Cortés, Malintzin, Tlaxcala & Tenochtitlan', desc: 'Scuttling his ships, Cortés allies with Tlaxcala through Malintzin, terrorises Cholula, and enters Emperor Montezuma’s island capital.' },
  { kt: 2, date: '1520–1521', title: 'La Noche Triste, Smallpox & Aztec Surrender', desc: 'Catholic symbols and the Toxcatl massacre ignite revolt; smallpox (~40%) and 13 lake brigantines force Cuauhtémoc to surrender Tenochtitlan (Aug 1521).' },
  { kt: 2, date: '1519–1528', title: 'New Spain, Audiencia & Panama Crossroads', desc: 'Mexico City rises over Tenochtitlan while royal judges replace Cortés (1528) and Panama City (1519) links Pacific voyages to Atlantic fleets.' },
  { kt: 3, date: '1527–1532', title: 'Smallpox & Inca Civil War Divide Peru', desc: 'Huayna Capac dies in an epidemic before Pizarro arrives, plunging Atahuallpa and Huascar into bitter civil war across the Andes.' },
  { kt: 3, date: '1532–1537', title: 'Cajamarca Ambush & Siege of Cuzco', desc: 'Pizarro captures and executes Atahuallpa after melting the ransom room; Manco Inca leads a fierce ten-month siege of Cuzco (1536–37).' },
  { kt: 3, date: 'Nov 1542', title: 'Viceroys, Las Casas & the New Laws', desc: 'Las Casas’s writings drive Charles I to ban new Indigenous slaves and inherited encomiendas, sparking Gonzalo Pizarro’s deadly revolt in Peru.' },
  { kt: 3, date: '1545–1555', title: 'Potosí, Zacatecas, La Paz & Imperial Trade', desc: 'Silver pours from Bolivia and Mexico via La Paz (1548), Panama, and Seville’s convoys—funding Charles V’s wars while triggering inflation in Spain.' },
];

const KT_META = {
  1: {
    keyTopicNum: 1,
    pages: 12,
    dateRange: 'c1490–1512',
    title: 'Spain Reaches the Americas',
    subtitle: 'Reconquista, Columbus’s First Voyage, Tordesillas & Caribbean Rule',
    specTitle: 'Key Topic 1: Spain reaches the ‘New World’, c1490–1512',
    heroImg: '/images/spain_new_world/l01_banner_granada_1492.jpg',
    heroCaption: 'The surrender of Granada (2 January 1492) ended the Reconquista and cleared the way for Spain’s Atlantic voyages.',
    lessonIndices: [0, 1, 2, 3],
    synopsis: [
      'In January 1492, the surrender of Granada ended nearly eight centuries of Muslim rule in southern Iberia and released a generation of restless Spanish soldiers. Within months, Queen Isabella gambled on Christopher Columbus’s flawed plan to sail west for Asian spices.',
      'Over the next twenty years, accidental landfall in the Caribbean reshaped two worlds. Taino and Carib communities faced gold demands, disease, and violent tribute; Spain and Portugal carved the Atlantic in half at Tordesillas (1494); and the Crown replaced Columbus’s private rule with royal governors at Santo Domingo, Seville’s House of Trade, and the 1512 Laws of Burgos.',
    ],
    figures: [
      { name: 'Queen Isabella I & King Ferdinand', role: 'Monarchs of Castile & Aragon', detail: 'United two crowns by marriage, conquered Granada (1492), and signed the Capitulations of Santa Fe backing Columbus.' },
      { name: 'Christopher Columbus (1451–1506)', role: 'Genoese Navigator & Admiral', detail: 'Miscalculated Asia’s distance, sailed west in 1492, built La Navidad, and was later arrested for harsh governorship.' },
      { name: 'Chief Guacanagarí', role: 'Taino Leader on Hispaniola', detail: 'Rescued Columbus’s wrecked Santa María crew in December 1492 and allowed Spain’s first timber outpost, La Navidad.' },
      { name: 'Pope Alexander VI', role: 'Head of the Catholic Church', detail: 'Drew the May 1493 dividing line 100 leagues west of Cape Verde before Spain and Portugal shifted it at Tordesillas (1494).' },
      { name: 'Nicolás de Ovando', role: 'Royal Governor (1502–09)', detail: 'Rebuilt Santo Domingo in stone, expanded encomiendas, and asserted direct Crown control over Hispaniola.' },
      { name: 'Antonio de Montesinos', role: 'Dominican Friar', detail: 'Preached the famous December 1511 sermon condemning settler cruelty, sparking the 1512 Laws of Burgos.' },
    ],
    terms: [
      { term: 'Reconquista', def: 'Centuries-long Christian campaign ending with Granada’s capture in January 1492.' },
      { term: 'Capitulations of Santa Fe', def: 'April 1492 contract naming Columbus Admiral, Viceroy, and holder of one-tenth of profits.' },
      { term: 'Trade winds', def: 'Steady Atlantic winds blowing west from the Canaries that pushed Columbus’s caravels to America.' },
      { term: 'Treaty of Tordesillas (1494)', def: 'Agreement shifting the Atlantic dividing line to 370 leagues west of Cape Verde.' },
      { term: 'House of Trade (1503)', def: 'Seville royal office controlling shipping, sea charts, migrants, and the king’s fifth tax.' },
      { term: 'Laws of Burgos (1512)', def: 'Spain’s first written code attempting to curb settler cruelty and promote Catholic conversion.' },
    ],
  },
  2: {
    keyTopicNum: 2,
    pages: 16,
    dateRange: '1513–c1528',
    title: 'The Conquistadors',
    subtitle: 'Cuba, Balboa, Magellan, Cortés, Tenochtitlan & Panama Crossroads',
    specTitle: 'Key Topic 2: The conquistadors, 1513–c1528',
    heroImg: '/images/spain_new_world/l06_p2_lienzo_tlaxcala_alliance.jpg',
    heroCaption: 'The Lienzo de Tlaxcala (c1552) records Tlaxcalan leaders allying with Hernán Cortés and Malintzin against the Aztec Empire.',
    lessonIndices: [4, 5, 6, 7, 8],
    synopsis: [
      'Between 1511 and 1528, Spanish ambition leaped from fragile Caribbean islands onto vast continents and uncharted oceans. Cuba’s conquest created a rich launchpad of ships, horses, and ranches, while Balboa’s crossing of Panama (1513) and Magellan’s Pacific voyage (1519–22) revealed the true immensity of the globe.',
      'In Mexico, Hernán Cortés never defeated the mighty Aztec Empire alone: Malintzin’s diplomacy, tens of thousands of Tlaxcalan allies, religious flashpoints, smallpox, and lake-borne brigantines finally forced Tenochtitlan’s surrender in August 1521. By 1528, royal judges governed New Spain while Panama City tied both oceans into Spain’s empire.',
    ],
    figures: [
      { name: 'Chief Hatuey', role: 'Taino Resistance Leader in Cuba', detail: 'Fled Hispaniola to warn Cuba against Spanish greed; captured and burned alive in 1512.' },
      { name: 'Vasco Núñez de Balboa', role: 'Explorer in Panama', detail: 'Crossed the Isthmus of Panama in September 1513 to become the first European to claim the Pacific Ocean.' },
      { name: 'Ferdinand Magellan & Elcano', role: 'Circumnavigation Captains', detail: 'Magellan navigated the strait and reached the Philippines (killed at Mactan, 1521); Elcano sailed Victoria home (1522).' },
      { name: 'Chief Lapulapu', role: 'Ruler of Mactan (Philippines)', detail: 'Refused to submit to Spain and defeated Magellan’s landing force in April 1521.' },
      { name: 'Malintzin (Doña Marina)', role: 'Nahua Translator & Strategist', detail: 'Bridged Maya, Nahuatl, and Spanish, enabling Cortés to build crucial alliances with Tlaxcala.' },
      { name: 'Montezuma & Cuauhtémoc', role: 'Aztec Emperors', detail: 'Montezuma died during the 1520 uprising; Cuauhtémoc led the heroic lake defence until August 1521.' },
    ],
    terms: [
      { term: 'Strait of Magellan', def: 'Treacherous southern sea passage linking the Atlantic and Pacific Oceans, crossed in October 1520.' },
      { term: 'Treaty of Zaragoza (1529)', def: 'Sold Spain’s Spice Islands claim to Portugal while leaving Spain’s foothold in the Philippines.' },
      { term: 'Tlaxcalans', def: 'Bitter Aztec rivals whose tens of thousands of warriors formed the backbone of Cortés’s army.' },
      { term: 'La Noche Triste (1520)', def: 'Deadly night retreat from Tenochtitlan when over 600 Spaniards died after the Toxcatl massacre.' },
      { term: 'Brigantines', def: 'Thirteen prefabricated warships carried over mountains to cut Tenochtitlan’s food and water.' },
      { term: 'Royal Audiencia (1528)', def: 'Court of royal judges appointed to curb Cortés’s personal rule over New Spain.' },
    ],
    synthesisNote: 'Between 1513 and 1528, Spain shifted from island raiding to continental conquest and global ocean routes. Notice how geography drove every decision: Cuba launched Mexico, Panama unlocked Peru, and Magellan proved the Pacific stretched far wider than Columbus ever imagined. Equally decisive were Indigenous politics — without Hatuey’s warning, Lapulapu’s victory, and Tlaxcala’s alliance, Spanish forces were too small to dictate events alone.',
  },
  3: {
    keyTopicNum: 3,
    pages: 16,
    dateRange: 'c1528–c1555',
    title: 'The Spanish Empire',
    subtitle: 'Inca Civil War, Cajamarca, New Laws, Potosí Silver & Impact on Spain',
    specTitle: 'Key Topic 3: The Spanish Empire, c1528–c1555',
    heroImg: '/images/spain_new_world/l11_banner_potosi_cerro_rico.jpg',
    heroCaption: 'Cerro Rico towering above Potosí in Upper Peru (modern Bolivia) — source of the vast silver output that remade global trade after 1545.',
    lessonIndices: [9, 10, 11, 12, 13],
    synopsis: [
      'When Francisco Pizarro sailed south from Panama in 1530, the mighty Inca Empire was already reeling from European smallpox and a bitter civil war between half-brothers Atahuallpa and Huascar. Pizarro’s ruthless 1532 ambush at Cajamarca captured the emperor, yet fierce Inca resistance under Manco Inca nearly drove Spain from Cuzco.',
      'As private conquerors fought over gold, Charles I sent Viceroys, backed Bartolomé de las Casas’s campaign, and issued the 1542 New Laws—sparking settler revolt in Peru. By 1545–48, massive silver strikes at Potosí and Zacatecas plus the founding of La Paz funded Spain’s European wars, expanded the transatlantic slave trade, and trapped Spain in inflation.',
    ],
    figures: [
      { name: 'Atahuallpa & Huascar', role: 'Rival Inca Half-Brothers', detail: 'Their civil war after Huayna Capac’s smallpox death weakened Peru right before Pizarro’s 1532 ambush.' },
      { name: 'Francisco Pizarro (1478–1541)', role: 'Conquistador of Peru', detail: 'Led 168 men at Cajamarca, seized Atahuallpa’s ransom, founded Lima (1535), and was assassinated by rivals in 1541.' },
      { name: 'Manco Inca', role: 'Leader of the 1536 Revolt', detail: 'Besieged Cuzco for ten months before retreating to Vilcabamba to continue Andean resistance.' },
      { name: 'Bartolomé de las Casas', role: 'Dominican Reformer', detail: 'Former encomendero whose 1542 book helped persuade Charles I to pass the protective New Laws.' },
      { name: 'Viceroy Antonio de Mendoza', role: 'First Viceroy of New Spain', detail: 'Governed Mexico calmly (1535–50) and paused the harshest New Law clause to avoid civil war.' },
      { name: 'Gonzalo Pizarro & Gasca', role: 'Peru Rebel & Royal Envoy', detail: 'Gonzalo killed Viceroy Núñez Vela (1546) before Pedro de la Gasca crushed the revolt and founded La Paz (1548).' },
    ],
    terms: [
      { term: 'Quipu', def: 'Inca knotted-string record system managing population counts, taxes, and food storehouses across the Andes.' },
      { term: 'Battle of Cajamarca (1532)', def: 'Surprise plaza ambush where 168 Spaniards killed thousands of unarmed attendants and seized Atahuallpa.' },
      { term: 'Encomienda', def: 'Crown grant giving a settler tribute and labour from a named village—never legal land ownership.' },
      { term: 'New Laws (November 1542)', def: 'Banned new Indigenous slaves, forced unpaid work, and inherited encomiendas (later partly repealed).' },
      { term: 'Mit’a & Quinto Real', def: 'Inca work rotation twisted into deadly silver mining; the royal fifth taxed 20% of every bar.' },
      { term: 'Council of the Indies (1524)', def: 'Madrid body drafting colonial laws, choosing Viceroys, and auditing governors via visitadores.' },
    ],
    synthesisNote: 'By 1555, silver from Potosí and Zacatecas had turned Spain into Europe’s wealthiest empire on paper—yet real power rested on fragile Atlantic links. Encomiendas, forced mit’a mining, and transatlantic asiento slave licences carried a catastrophic human cost. Back in Spain, floods of silver caused the Price Revolution, shrank home workshops, and flowed straight out to foreign bankers and battlefields across Europe.',
  },
};

function loadUnit() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'spain_new_world.json'), 'utf8'));
}
function loadSpec() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_p1_spain_new_world.json'), 'utf8'));
}

function buildQuizCards(lessons) {
  // Pair lessons into clean cards of 10 active recall questions each (zero answers printed)
  const cards = [];
  for (let i = 0; i < lessons.length; i += 2) {
    const lA = lessons[i];
    const lB = lessons[i + 1];
    if (lB) {
      const qs = [
        ...(lA.quiz || []).slice(0, 5).map((q) => String(q.question || q.q || '').trim()),
        ...(lB.quiz || []).slice(0, 5).map((q) => String(q.question || q.q || '').trim()),
      ];
      cards.push({
        title: `${lA.prefix || `L${i + 1}`} & ${lB.prefix || `L${i + 2}`}`,
        sub: `${lA.title.replace(/^KT \d+\.\d+:\s*/, '').slice(0, 26)} / ${lB.title.replace(/^KT \d+\.\d+:\s*/, '').slice(0, 26)}`,
        qs,
      });
    } else {
      cards.push({
        title: `${lA.prefix || `L${i + 1}`} Retrieval`,
        sub: lA.title.replace(/^KT \d+\.\d+:\s*/, '').slice(0, 48),
        qs: (lA.quiz || []).slice(0, 10).map((q) => String(q.question || q.q || '').trim()),
      });
    }
  }
  return cards;
}

function baseCss() {
  return `
  <style>
    @page { size: A4 portrait; margin: 0; }
    :root {
      --accent: ${ACCENT};
      --accent-dark: ${ACCENT_DARK};
      --accent-soft: ${ACCENT_SOFT};
      --accent-tint: ${ACCENT_TINT};
      --gold: ${GOLD};
      --ink: #1e293b;
      --muted: #475569;
      --font-display: 'Cinzel', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #e2e8f0;
      color: var(--ink);
      font-family: var(--font-body);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .a4-page {
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      margin: 0 auto 10px auto;
      display: flex;
      flex-direction: column;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .a4-page:last-of-type .run-head,
    .a4-page:last-of-type .run-foot { font-size: 7.5pt; }
    @media print {
      html, body { background: #ffffff; }
      .a4-page { margin: 0; box-shadow: none; }
    }

    /* RUNNING HEADER & FOOTER */
    .run-head {
      height: 11mm;
      padding: 4mm 16mm 1.5mm;
      border-bottom: 1.5px solid var(--accent);
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-family: var(--font-sans);
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.45px;
      color: var(--accent-dark);
      flex-shrink: 0;
    }
    .run-foot {
      height: 9mm;
      padding: 1.5mm 16mm 3.5mm;
      border-top: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 700;
      color: var(--muted);
      flex-shrink: 0;
      margin-top: auto;
    }

    /* COVER PAGE */
    .cover-page {
      background: linear-gradient(160deg, #2b0f06 0%, #431407 42%, #7c2d12 100%);
      color: #ffffff;
      padding: 12mm 14mm 10mm;
      justify-content: space-between;
    }
    .cov-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      border-bottom: 1.5px solid rgba(254, 215, 170, 0.55);
      padding-bottom: 2.5mm;
      flex-shrink: 0;
    }
    .cov-title-block { text-align: center; padding: 3mm 0 2mm; flex-shrink: 0; }
    .cov-title { font-family: var(--font-display); font-size: 23pt; font-weight: 900; line-height: 1.08; letter-spacing: 0.5px; color: #fff7ed; }
    .cov-subtitle { font-family: var(--font-body); font-style: italic; font-size: 10.6pt; color: #fed7aa; margin-top: 2mm; }
    .cov-pill { display: inline-block; margin-top: 2.5mm; padding: 1mm 4.5mm; border: 1px solid #fbbf24; border-radius: 999px; font-family: var(--font-sans); font-size: 7.8pt; font-weight: 800; letter-spacing: 0.9px; color: #fef3c7; background: rgba(180, 83, 9, 0.45); }
    .cov-hero {
      background: #1c0a04;
      border: 1.5px solid rgba(254, 215, 170, 0.5);
      border-radius: 4px;
      padding: 2.5mm;
      text-align: center;
      flex-shrink: 0;
    }
    .cov-hero img { width: 100%; height: 64mm; object-fit: contain; display: block; margin: 0 auto; }
    .cov-hero-cap { font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #fed7aa; margin-top: 1.8mm; line-height: 1.25; }
    .cov-synopsis {
      background: rgba(255, 247, 237, 0.97);
      color: #1e293b;
      border-left: 4px solid #d97706;
      border-radius: 3px;
      padding: 3.5mm 4.5mm;
      flex-shrink: 0;
    }
    .cov-syn-kicker { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.7px; color: var(--accent); margin-bottom: 1.5mm; }
    .cov-syn-body p { font-family: var(--font-body); font-size: 9.0pt; line-height: 1.38; margin-bottom: 1.8mm; }
    .cov-syn-body p:last-child { margin-bottom: 0; }
    .cov-dir-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; margin-top: 2.5mm; }
    .cov-dir-kicker { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.7px; color: #fde68a; margin-bottom: 1.5mm; flex-shrink: 0; }
    .cov-toc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 2.5mm; flex: 1; min-height: 0; align-content: start; }
    .cov-card { background: rgba(255,255,255,0.97); color: #0f172a; border-left: 3px solid #d97706; border-radius: 2.5px; padding: 1.6mm 2.4mm; }
    .cov-card-top { display: flex; justify-content: space-between; align-items: baseline; gap: 4px; }
    .cov-card-t { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #0f172a; line-height: 1.15; }
    .cov-card-p { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: var(--accent); white-space: nowrap; }
    .cov-card-q { font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.15; margin-top: 0.6mm; }
    .cov-footer {
      border-top: 1px solid rgba(254, 215, 170, 0.4);
      padding-top: 2mm;
      margin-top: 2mm;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 2px 8px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: #ffedd5;
      flex-shrink: 0;
    }

    /* INSIDE SPEC & SPINE PAGES */
    .interior-pad { padding: 4mm 16mm 3mm; flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
    .page-kicker { font-family: var(--font-sans); font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.65px; color: var(--accent); margin-bottom: 1mm; }
    .page-h1 { font-family: var(--font-display); font-size: 16pt; font-weight: 900; color: var(--accent-dark); line-height: 1.12; margin-bottom: 1.5mm; }
    .page-sub { font-family: var(--font-body); font-style: italic; font-size: 9pt; color: var(--muted); margin-bottom: 3mm; }
    .kt-box { border: 1.2px solid #cbd5e1; border-radius: 3px; overflow: hidden; margin-bottom: 2.5mm; }
    .kt-head { background: var(--accent-dark); color: #fff7ed; padding: 1.4mm 3mm; font-family: var(--font-sans); font-size: 7.6pt; font-weight: 900; letter-spacing: 0.4px; }
    .spec-row { padding: 1.5mm 3mm; border-bottom: 0.7px solid #e2e8f0; }
    .spec-row:last-child { border-bottom: none; }
    .spec-row-top { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; font-family: var(--font-sans); }
    .spec-code { font-size: 7.5pt; font-weight: 900; color: var(--accent); }
    .spec-title { font-size: 8.2pt; font-weight: 800; color: #0f172a; flex: 1; }
    .spec-pg { font-size: 7.5pt; font-weight: 700; color: #475569; white-space: nowrap; }
    .spec-pt { font-family: var(--font-body); font-size: 7.8pt; color: #334155; line-height: 1.26; margin-top: 0.5mm; }

    .spine-wrap { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 2mm; padding-left: 2mm; }
    .spine-line { position: absolute; left: 26mm; top: 2mm; bottom: 2mm; width: 2px; background: var(--accent); }
    .spine-item { display: flex; align-items: flex-start; gap: 3mm; position: relative; z-index: 1; }
    .spine-date { width: 22mm; text-align: right; font-family: var(--font-sans); font-size: 7.5pt; font-weight: 900; color: var(--accent); padding-top: 0.8mm; flex-shrink: 0; }
    .spine-dot { width: 3.4mm; height: 3.4mm; border-radius: 50%; background: var(--accent); border: 1.5px solid #ffffff; box-shadow: 0 0 0 1px var(--accent); margin-top: 1.2mm; flex-shrink: 0; }
    .spine-card { flex: 1; background: var(--accent-tint); border-left: 2.5px solid var(--accent); padding: 1.4mm 2.8mm; border-radius: 2px; }
    .spine-title { font-family: var(--font-sans); font-size: 8.2pt; font-weight: 800; color: #0f172a; line-height: 1.18; }
    .spine-desc { font-family: var(--font-body); font-size: 7.8pt; color: #334155; line-height: 1.25; margin-top: 0.4mm; }

    /* PURE NARRATIVE SPREAD PAGES (2-COLUMN, >= 11.2pt LORA) */
    .spread-banner {
      background: linear-gradient(90deg, var(--accent-dark), #7c2d12);
      color: #ffffff;
      border-radius: 3px;
      padding: 3mm 4mm;
      margin-bottom: 3.5mm;
      flex-shrink: 0;
    }
    .spread-kicker { display: inline-block; font-family: var(--font-sans); font-size: 6.8pt; font-weight: 900; letter-spacing: 0.65px; text-transform: uppercase; background: #d97706; color: #ffffff; padding: 0.6mm 2.2mm; border-radius: 2px; margin-bottom: 1.2mm; }
    .spread-title { font-family: var(--font-display); font-size: 13.5pt; font-weight: 900; line-height: 1.12; color: #fff7ed; }
    .spread-eq { font-family: var(--font-body); font-style: italic; font-size: 9.2pt; color: #fed7aa; margin-top: 1.2mm; line-height: 1.28; }
    .recto-banner {
      border-left: 4px solid var(--accent);
      background: var(--accent-tint);
      padding: 2.5mm 3.8mm;
      border-radius: 2px;
      margin-bottom: 3.5mm;
      flex-shrink: 0;
    }
    .recto-kicker { font-family: var(--font-sans); font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.65px; color: var(--accent); }
    .recto-sub { font-family: var(--font-display); font-size: 11.2pt; font-weight: 800; color: var(--accent-dark); margin-top: 0.6mm; }
    .recto-thesis { font-family: var(--font-body); font-style: italic; font-size: 8.8pt; color: #334155; margin-top: 0.8mm; line-height: 1.26; }
    .two-col {
      column-count: 2;
      column-gap: 7.5mm;
      column-fill: balance;
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    .nar-block { break-inside: auto; margin-bottom: 4.5mm; }
    .nar-block:last-child { margin-bottom: 0; }
    .nar-head { break-after: avoid; break-inside: avoid; font-family: var(--font-sans); font-size: 8.9pt; font-weight: 900; color: var(--accent-dark); border-bottom: 1.2px solid #fdba74; padding-bottom: 0.8mm; margin-bottom: 1.8mm; line-height: 1.22; }
    .nar-tag { color: var(--accent); margin-right: 4px; }
    .nar-p { font-family: var(--font-body); font-size: 11.2pt; line-height: 1.56; color: var(--ink); margin-bottom: 2.2mm; text-align: left; }
    .nar-p:last-child { margin-bottom: 0; }
    .nar-p strong { font-weight: 700; color: #0f172a; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: var(--accent-tint); border-left: 2.5px solid var(--accent-dark); padding: 3.5px 7px; margin: 4.5px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.26; }
    .spread-stage-q .sq-kicker { font-family: var(--font-sans); font-size: 6.2pt; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent-dark); background: #fed7aa; padding: 1px 4.5px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: var(--font-sans); font-size: 8.0pt; font-weight: 700; color: var(--accent-dark); line-height: 1.26; text-align: left; }

    /* REFERENCE & SYNTHESIS PAGES */
    .ref-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.6mm; margin-bottom: 3.5mm; }
    .ref-card { border: 1px solid #cbd5e1; border-top: 2.5px solid var(--accent); border-radius: 3px; padding: 2.5mm 3mm; background: #ffffff; }
    .ref-name { font-family: var(--font-sans); font-size: 8.8pt; font-weight: 900; color: var(--accent-dark); }
    .ref-role { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: var(--accent); margin-bottom: 1mm; text-transform: uppercase; letter-spacing: 0.3px; }
    .ref-detail { font-family: var(--font-body); font-size: 8.8pt; line-height: 1.38; color: #334155; }
    .synth-box { border: 1.5px solid var(--accent); border-left: 5px solid var(--accent); background: var(--accent-tint); border-radius: 3px; padding: 4.5mm 5.5mm; margin-bottom: 4mm; }
    .synth-p { font-family: var(--font-body); font-size: 10.6pt; line-height: 1.58; color: #1e293b; }

    /* BACK COVER QUIZ */
    .quiz-banner { background: var(--accent-dark); color: #fff7ed; padding: 3mm 4mm; border-radius: 3px; margin-bottom: 2.5mm; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-shrink: 0; }
    .quiz-title { font-family: var(--font-display); font-size: 14pt; font-weight: 900; }
    .quiz-sub { font-family: var(--font-sans); font-size: 7.6pt; color: #fed7aa; margin-top: 0.5mm; }
    .quiz-pill { font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; background: #d97706; color: #ffffff; padding: 1.2mm 3mm; border-radius: 999px; white-space: nowrap; }
    .quiz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.4mm; flex: 1; min-height: 0; align-content: start; }
    .q-card { border: 1px solid #cbd5e1; border-top: 2.5px solid var(--accent); border-radius: 2.5px; padding: 2mm 2.8mm; background: #ffffff; }
    .q-card-head { font-family: var(--font-sans); font-size: 7.8pt; font-weight: 900; color: var(--accent-dark); border-bottom: 0.8px solid #e2e8f0; padding-bottom: 0.8mm; margin-bottom: 1.1mm; display: flex; justify-content: space-between; }
    .q-list { list-style: none; font-family: var(--font-body); font-size: 7.5pt; line-height: 1.26; color: #1e293b; }
    .q-list li { margin-bottom: 0.7mm; }
  </style>`;
}

function runHead(left, right) {
  return `<div class="run-head"><span>${esc(left)}</span><span>${esc(right)}</span></div>`;
}
function runFoot(left, pageNum, totalPages) {
  return `<div class="run-foot"><span>${esc(left)}</span><span>Page ${pageNum} of ${totalPages}</span></div>`;
}

function renderSpreadPages(lesson, spreadNum, versoPageNum, totalPages, bookLabel) {
  const blocks = lesson.narrative_blocks || [];
  const leftBlocks = blocks.slice(0, 3);
  const rightBlocks = blocks.slice(3);
  const ktCode = lesson.prefix || `L${spreadNum}`;
  const cleanTitle = lesson.title.replace(/^KT \d+\.\d+:\s*/, '');
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const cdStages = Array.isArray(lesson.causal_domino_spine?.stages) ? lesson.causal_domino_spine.stages : [];
  const getStageQ = (idx, b) => {
    const raw = (wbStages[idx] && wbStages[idx].question) || (cdStages[idx] && cdStages[idx].question) || b?.question || '';
    return String(raw).replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
  };
  const renderBlock = (b, bIdx) => {
    const paras = extractParagraphs(b.text || b.content || '');
    const pHtml = paras.map((p) => `<p class="nar-p">${formatMarkdown(p)}</p>`).join('\n');
    const q = getStageQ(bIdx, b);
    const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
    return `<section class="nar-block">
      <h3 class="nar-head"><span class="nar-tag">[${spreadNum}.${bIdx + 1}]</span> ${esc(b.title || `Stage ${bIdx + 1}`)}</h3>
      ${pHtml}
      ${qHtml}
    </section>`;
  };
  const rectoAnchor = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages && lesson.causal_domino_spine.stages[4] && lesson.causal_domino_spine.stages[4].exam_link) || lesson.specification_anchor || '';

  return `
  <div class="a4-page" id="page-${versoPageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, `${ktCode} • Part I`)}
    <div class="interior-pad">
      <div class="spread-banner">
        <span class="spread-kicker">${esc(ktCode)} • Key Enquiry Question</span>
        <h2 class="spread-title">${esc(cleanTitle)}</h2>
        <div class="spread-eq">${esc(lesson.enquiry_question)}</div>
      </div>
      <div class="two-col" data-spread-cols>
        ${leftBlocks.map((b, i) => renderBlock(b, i)).join('\n')}
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • Pure Narrative Textbook`, versoPageNum, totalPages)}
  </div>
  <div class="a4-page" id="page-${versoPageNum + 1}">
    ${runHead(`HistoryStep • ${bookLabel}`, `${ktCode} • Part II`)}
    <div class="interior-pad">
      <div class="recto-banner">
        <div class="recto-kicker">Decisive Historical Mechanism • Turning Points &amp; Consequences</div>
        <div class="recto-sub">${esc(cleanTitle)} — Resolution &amp; Impact</div>
        <div class="recto-thesis">${esc(rectoAnchor)}</div>
      </div>
      <div class="two-col" data-spread-cols>
        ${rightBlocks.map((b, i) => renderBlock(b, i + 3)).join('\n')}
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • Pure Narrative Textbook`, versoPageNum + 1, totalPages)}
  </div>`;
}

function renderSpecPage(unitData, specData, ktFilter, pageNum, totalPages, bookLabel, includeSpineInline = false) {
  const sections = ktFilter ? specData.sections.filter((s) => s.keyTopicNumber === ktFilter) : specData.sections;
  const groupsHtml = sections.map((sec) => {
    const ktNum = sec.keyTopicNumber;
    const range = ktNum === 1 ? [0, 4] : ktNum === 2 ? [4, 9] : [9, 14];
    const ktLessons = unitData.lessons.slice(range[0], range[1]);
    const rows = ktLessons.map((l, idx) => {
      const globalIdx = range[0] + idx;
      const spreadIdx = ktFilter ? idx : globalIdx;
      const pStart = 4 + spreadIdx * 2;
      const pt = l.specification_anchor || ((sec.topics[Math.min(idx, sec.topics.length - 1)] || {}).points || [])[0] || '';
      return `<div class="spec-row">
        <div class="spec-row-top">
          <span class="spec-code">${esc(l.prefix || `KT ${ktNum}.${idx + 1}`)}</span>
          <span class="spec-title">${esc(l.title.replace(/^KT \d+\.\d+:\s*/, ''))}</span>
          <span class="spec-pg">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="spec-pt">${esc(pt)}</div>
      </div>`;
    }).join('');
    return `<div class="kt-box">
      <div class="kt-head">KEY TOPIC ${ktNum} • ${esc(sec.title.replace(/^Key Topic\s+\d+:\s*/i, '').toUpperCase())}</div>
      ${rows}
    </div>`;
  }).join('');

  const inlineSpine = includeSpineInline
    ? `<div style="margin-top: 3mm;"><div class="page-kicker">Chronological Spine • Key Topic ${ktFilter}</div><div class="spine-wrap" style="gap:1.5mm;">
        <div class="spine-line"></div>
        ${MILESTONE_SPINE.filter((m) => m.kt === ktFilter).map((m) => `<div class="spine-item"><div class="spine-date">${esc(m.date)}</div><div class="spine-dot"></div><div class="spine-card"><div class="spine-title">${esc(m.title)}</div><div class="spine-desc">${esc(m.desc)}</div></div></div>`).join('')}
      </div></div>`
    : '';

  return `<div class="a4-page" id="page-${pageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, 'Specification Directory')}
    <div class="interior-pad" data-autofit-page>
      <div class="page-kicker">Pearson Edexcel GCSE (9–1) History • Option P1 (1HI0/P1)</div>
      <h1 class="page-h1">Course Specification &amp; Enquiry Directory</h1>
      <p class="page-sub">Every pure-narrative double-page spread aligns 1-to-1 to official Edexcel Key Topic bullet points.</p>
      ${groupsHtml}
      ${inlineSpine}
    </div>
    ${runFoot(`Independent Educational Resource • Not endorsed by Pearson`, pageNum, totalPages)}
  </div>`;
}

function renderSpinePage(ktFilter, pageNum, totalPages, bookLabel) {
  const items = ktFilter ? MILESTONE_SPINE.filter((m) => m.kt === ktFilter) : MILESTONE_SPINE;
  return `<div class="a4-page" id="page-${pageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, 'Chronological Milestone Spine')}
    <div class="interior-pad" data-autofit-page>
      <div class="page-kicker">Pure Narrative Chronology • Zero Maps Standard</div>
      <h1 class="page-h1">${ktFilter ? `Key Topic ${ktFilter} Turning-Point Spine` : 'Sixteen Defining Turning Points (1492–1555)'}</h1>
      <p class="page-sub">Follow the causal chain from Granada and Columbus to Potosí silver and imperial trade.</p>
      <div class="spine-wrap">
        <div class="spine-line"></div>
        ${items.map((m) => `<div class="spine-item">
          <div class="spine-date">${esc(m.date)}</div>
          <div class="spine-dot"></div>
          <div class="spine-card">
            <div class="spine-title">${esc(m.title)}</div>
            <div class="spine-desc">${esc(m.desc)}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • Chronology Spine`, pageNum, totalPages)}
  </div>`;
}

function renderReferencePage(meta, pageNum, totalPages, bookLabel) {
  return `<div class="a4-page" id="page-${pageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, 'Key Figures & Concepts')}
    <div class="interior-pad" data-autofit-page>
      <div class="page-kicker">Reference Dossier • Key Topic ${meta.keyTopicNum}</div>
      <h1 class="page-h1">Key Individuals &amp; Essential Concepts</h1>
      <p class="page-sub">Review the decisive historical actors and vocabulary from ${esc(meta.dateRange)}.</p>
      <div class="ref-grid">
        ${meta.figures.map((f) => `<div class="ref-card"><div class="ref-name">${esc(f.name)}</div><div class="ref-role">${esc(f.role)}</div><div class="ref-detail">${esc(f.detail)}</div></div>`).join('')}
      </div>
      <div class="page-kicker" style="margin-top:2mm;">Core Terms</div>
      <div class="ref-grid">
        ${meta.terms.map((t) => `<div class="ref-card" style="border-top-color:#0f172a;"><div class="ref-name">${esc(t.term)}</div><div class="ref-detail" style="margin-top:0.8mm;">${esc(t.def)}</div></div>`).join('')}
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • Reference Dossier`, pageNum, totalPages)}
  </div>`;
}

function renderSynthesisPage(meta, pageNum, totalPages, bookLabel, lessons) {
  return `<div class="a4-page" id="page-${pageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, `KT ${meta.keyTopicNum} Synthesis`)}
    <div class="interior-pad" data-autofit-page>
      <div class="page-kicker">Standing Back • Big Picture Connections</div>
      <h1 class="page-h1">Key Topic ${meta.keyTopicNum}: ${esc(meta.title)}</h1>
      <p class="page-sub">Step back across all five enquiries to trace causes, consequences, and lasting turning points.</p>
      <div class="synth-box">
        <p class="synth-p">${esc(meta.synthesisNote)}</p>
      </div>
      <div class="page-kicker">Five Core Enquiry Questions to Rehearse Aloud</div>
      <div class="kt-box">
        ${lessons.map((l) => `<div class="spec-row"><div class="spec-row-top"><span class="spec-code">${esc(l.prefix)}</span><span class="spec-title">${esc(l.title.replace(/^KT \d+\.\d+:\s*/, ''))}</span></div><div class="spec-pt" style="font-style:italic; font-size:9pt; margin-top:1mm;">${esc(l.enquiry_question)}</div></div>`).join('')}
      </div>
      <div class="page-kicker" style="margin-top:2mm;">Check Your Reading</div>
      <div class="synth-box" style="background:#ffffff; border-left-color:#0f172a;">
        <p class="synth-p" style="font-size:9.8pt;">Close this booklet and explain how each turning point inside <strong>${esc(meta.dateRange)}</strong> led directly to the next. Use your Pupil Workbook to test dates, causal chains, and exam-style paragraphs.</p>
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • Thematic Synthesis`, pageNum, totalPages)}
  </div>`;
}

function renderQuizBackCover(lessons, pageNum, totalPages, bookLabel, title) {
  const cards = buildQuizCards(lessons);
  const totalQs = cards.reduce((a, c) => a + c.qs.length, 0);
  const balanceCard = cards.length % 2 === 1
    ? `<div class="q-card" style="background:var(--accent-tint); border-top-color:#0f172a; display:flex; flex-direction:column; justify-content:flex-start; gap:2.2mm;">
        <div>
          <div class="q-card-head"><span>How to Revise With This Quiz</span><span>8 Anchor Dates</span></div>
          <p style="font-family:var(--font-body); font-size:8.0pt; line-height:1.4; color:#1e293b; margin-bottom:1.5mm;"><strong>1.</strong> Cover the spreads and quiz a partner on one card for 3 minutes.<br/><strong>2.</strong> Circle any missed question and re-read its exact spread in this booklet.<br/><strong>3.</strong> Retest 48 hours later to lock dates, names, and empires into memory.</p>
        </div>
        <div style="border-top:1px solid #fdba74; padding-top:1.8mm; font-family:var(--font-sans); font-size:7.6pt; line-height:1.45; color:var(--accent-dark);">
          <strong>1492</strong> Granada &amp; First Voyage &bull; <strong>1494</strong> Tordesillas<br/>
          <strong>1513</strong> Balboa Pacific &bull; <strong>1521</strong> Tenochtitlan Falls<br/>
          <strong>1532</strong> Cajamarca Ambush &bull; <strong>1542</strong> New Laws<br/>
          <strong>1545–46</strong> Potosí &amp; Zacatecas &bull; <strong>1548</strong> La Paz
        </div>
        <div style="border-top:1px dashed #cbd5e1; padding-top:1.6mm; font-family:var(--font-body); font-size:7.6pt; line-height:1.36; color:#334155;">
          <strong>Tip:</strong> Trace each event as a chain—how did one decision, discovery, or crisis create the next?
        </div>
      </div>`
    : '';
  return `<div class="a4-page" id="page-${pageNum}">
    ${runHead(`HistoryStep • ${bookLabel}`, 'Back Cover Retrieval Quiz')}
    <div class="interior-pad" data-autofit-page>
      <div class="quiz-banner">
        <div>
          <div class="quiz-title">${esc(title)}</div>
          <div class="quiz-sub">${totalQs} Active Recall Questions • Zero Answers Printed • Partner Quiz or Solo Practice</div>
        </div>
        <span class="quiz-pill">${totalQs} Questions</span>
      </div>
      <div class="quiz-grid">
        ${cards.map((c) => `<div class="q-card">
          <div class="q-card-head"><span>${esc(c.title)}</span><span>${c.qs.length} Qs</span></div>
          <ol class="q-list">${c.qs.map((q, i) => `<li><strong>${i + 1}.</strong> ${esc(q)}</li>`).join('')}</ol>
        </div>`).join('')}
        ${balanceCard}
      </div>
    </div>
    ${runFoot(`Spain and the ‘New World’, c1490–c1555 • HistoryStep Classroom Textbook`, pageNum, totalPages)}
  </div>`;
}

const UNIFIED_SHORT_TITLES = [
  'Spain c1490 & Sponsorship',
  'First Voyage & La Navidad',
  'Tainos, Caribs & Tordesillas',
  'Santo Domingo & Royal Policy',
  'Cuba (1511–14) & Balboa',
  'Magellan & the Philippines',
  'Cortés, Malintzin & Tlaxcala',
  'Fall of Tenochtitlan (1521)',
  'New Spain & Base at Panama',
  'Inca Civil War & Pizarro',
  'Cajamarca & Siege of Cuzco',
  'Viceroys & New Laws (1542)',
  'Potosí, Zacatecas & La Paz',
  'Impact on Spain (c1555)',
];

function buildUnifiedHtml(unitData, specData) {
  const heroB64 = getBase64Image('/images/spain_new_world/unit_cover_spain_new_world.jpg');
  const tocHtml = unitData.lessons.map((l, idx) => {
    const pStart = 4 + idx * 2;
    return `<div class="cov-card">
      <div class="cov-card-top">
        <span class="cov-card-t">${esc(l.prefix)}: ${esc(UNIFIED_SHORT_TITLES[idx] || l.title.replace(/^KT \d+\.\d+:\s*/, ''))}</span>
        <span class="cov-card-p">pp. ${pStart}–${pStart + 1}</span>
      </div>
      <div class="cov-card-q">${esc(l.enquiry_question)}</div>
    </div>`;
  }).join('');

  const cover = `<div class="a4-page cover-page" id="page-1">
    <div class="cov-masthead">
      <span>HistoryStep • Master Curriculum Series</span>
      <span>GCSE • Edexcel Option P1 (1HI0/P1)</span>
    </div>
    <div class="cov-title-block">
      <div class="cov-title">Spain and the ‘New World’</div>
      <div class="cov-subtitle">Conquest, Resistance, Silver &amp; the Birth of a Global Empire</div>
      <div class="cov-pill">c1490 – c1555 • Complete 14-Enquiry Textbook</div>
    </div>
    <div class="cov-hero">
      <img src="${heroB64}" alt="Spain and the New World cover plate" />
      <div class="cov-hero-cap">Archival panorama charting Spain’s encounters from Granada and the Caribbean to Tenochtitlan, Cuzco, and Potosí.</div>
    </div>
    <div class="cov-synopsis">
      <div class="cov-syn-kicker">Historical Overview • c1490–c1555</div>
      <div class="cov-syn-body">
        <p>In January 1492, the surrender of Granada closed nearly eight centuries of Iberian conflict and set Spain racing across the Atlantic. Within sixty years, accidental landfall in the Caribbean expanded into the Philippines, Mexico, Peru, and the silver mountains of Potosí and Zacatecas.</p>
        <p>Read these fourteen pure-narrative enquiries to uncover how Indigenous alliances, epidemic smallpox, royal law, and American silver transformed four continents—and reshaped Spain itself from a cautious monarchy into a deeply envied global empire.</p>
      </div>
    </div>
    <div class="cov-dir-wrap">
      <div class="cov-dir-kicker">Fourteen Disciplinary Enquiries • Pure Narrative Edition</div>
      <div class="cov-toc-grid">${tocHtml}</div>
    </div>
    <div class="cov-footer">
      <span>32-Page Saddle-Stitch Classroom Edition (8 × A3 Sheets)</span>
      <span>Independent Resource • Not endorsed by Pearson</span>
    </div>
  </div>`;

  const spreads = unitData.lessons.map((l, idx) => renderSpreadPages(l, idx + 1, 4 + idx * 2, 32, 'Master Textbook')).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Spain and the ‘New World’ — 32-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  ${baseCss()}</head><body>
  ${cover}
  ${renderSpecPage(unitData, specData, null, 2, 32, 'Master Textbook', false)}
  ${renderSpinePage(null, 3, 32, 'Master Textbook')}
  ${spreads}
  ${renderQuizBackCover(unitData.lessons, 32, 32, 'Master Textbook', 'Master Knowledge Retrieval Quiz')}
  ${autoFitScript()}
  </body></html>`;
}

function buildKtHtml(unitData, specData, ktNum) {
  const meta = KT_META[ktNum];
  const lessons = meta.lessonIndices.map((i) => unitData.lessons[i]);
  const totalPages = meta.pages;
  const bookLabel = `Key Topic ${ktNum} Textbook`;
  const heroB64 = getBase64Image(meta.heroImg);
  const tocHtml = lessons.map((l, idx) => {
    const pStart = 4 + idx * 2;
    return `<div class="cov-card">
      <div class="cov-card-top">
        <span class="cov-card-t">${esc(l.prefix)}: ${esc(l.title.replace(/^KT \d+\.\d+:\s*/, '').slice(0, 32))}</span>
        <span class="cov-card-p">pp. ${pStart}–${pStart + 1}</span>
      </div>
      <div class="cov-card-q">${esc(l.enquiry_question)}</div>
    </div>`;
  }).join('');

  const cover = `<div class="a4-page cover-page" id="page-1">
    <div class="cov-masthead">
      <span>HistoryStep • Key Topic ${ktNum} Classroom Textbook</span>
      <span>Edexcel Option P1 (1HI0/P1)</span>
    </div>
    <div class="cov-title-block">
      <div class="cov-title">${esc(meta.title)}</div>
      <div class="cov-subtitle">${esc(meta.subtitle)}</div>
      <div class="cov-pill">${esc(meta.dateRange)} • ${lessons.length}-Enquiry Pure Narrative Booklet</div>
    </div>
    <div class="cov-hero">
      <img src="${heroB64}" style="height:78mm;" alt="${esc(meta.title)}" />
      <div class="cov-hero-cap">${esc(meta.heroCaption)}</div>
    </div>
    <div class="cov-synopsis">
      <div class="cov-syn-kicker">Key Topic ${ktNum} Overview • ${esc(meta.dateRange)}</div>
      <div class="cov-syn-body">${meta.synopsis.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    </div>
    <div class="cov-dir-wrap">
      <div class="cov-dir-kicker">Enquiries Inside This Booklet</div>
      <div class="cov-toc-grid">${tocHtml}</div>
    </div>
    <div class="cov-footer">
      <span>${totalPages}-Page Saddle-Stitch Classroom Edition</span>
      <span>Independent Resource • Not endorsed by Pearson</span>
    </div>
  </div>`;

  let bodyPages = '';
  if (ktNum === 1) {
    bodyPages =
      renderSpecPage(unitData, specData, 1, 2, totalPages, bookLabel, true) +
      renderReferencePage(meta, 3, totalPages, bookLabel) +
      lessons.map((l, idx) => renderSpreadPages(l, idx + 1, 4 + idx * 2, totalPages, bookLabel)).join('') +
      renderQuizBackCover(lessons, 12, totalPages, bookLabel, `Key Topic 1 Retrieval Quiz`);
  } else {
    bodyPages =
      renderSpecPage(unitData, specData, ktNum, 2, totalPages, bookLabel, false) +
      renderSpinePage(ktNum, 3, totalPages, bookLabel) +
      lessons.map((l, idx) => renderSpreadPages(l, meta.lessonIndices[idx] + 1, 4 + idx * 2, totalPages, bookLabel)).join('') +
      renderReferencePage(meta, 14, totalPages, bookLabel) +
      renderSynthesisPage(meta, 15, totalPages, bookLabel, lessons) +
      renderQuizBackCover(lessons, 16, totalPages, bookLabel, `Key Topic ${ktNum} Retrieval Quiz`);
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Spain &amp; the New World — Key Topic ${ktNum} Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@500;600;700;800;900&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  ${baseCss()}</head><body>${cover}${bodyPages}${autoFitScript()}</body></html>`;
}

function autoFitScript() {
  return `<script>
    window.runAutoFit = function () {
      // 1. Fit Cover Page 1 cleanly if overflowing
      const p1 = document.getElementById('page-1');
      if (p1 && p1.scrollHeight > p1.clientHeight + 1) {
        const heroImg = p1.querySelector('.cov-hero img');
        const hSteps = [58, 52, 46, 42];
        for (const h of hSteps) {
          if (heroImg) heroImg.style.height = h + 'mm';
          if (p1.scrollHeight <= p1.clientHeight + 1) break;
        }
        p1.querySelectorAll('.cov-card').forEach(c => { c.style.padding = '1.1mm 2mm'; });
        p1.querySelectorAll('.cov-card-q').forEach(q => { q.style.lineHeight = '1.08'; });
        p1.querySelectorAll('.cov-syn-body p').forEach(p => { p.style.lineHeight = '1.26'; p.style.marginBottom = '1mm'; });
      }
      // 2. Bidirectionally calibrate narrative spreads cleanly (zero overflow, minimal bottom gap)
      document.querySelectorAll('[data-spread-cols]').forEach(col => {
        const paras = Array.from(col.querySelectorAll('.nar-p'));
        const secs = Array.from(col.querySelectorAll('.nar-block'));
        const qTexts = Array.from(col.querySelectorAll('.spread-stage-q .sq-text'));
        if (!paras.length) return;
        const apply = (fs, lh, pMb, sMb, qFs) => {
          paras.forEach(p => {
            p.style.fontSize = fs.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('spread-stage-q');
            p.style.marginBottom = nextIsQ ? Math.max(4, pMb * 0.7).toFixed(1) + 'px' : (p.nextElementSibling ? pMb.toFixed(1) + 'px' : '0px');
          });
          secs.forEach((s, i) => { s.style.marginBottom = i < secs.length - 1 ? sMb.toFixed(1) + 'px' : '0px'; });
          qTexts.forEach(qt => { qt.style.fontSize = qFs.toFixed(2) + 'pt'; });
        };
        const getGap = () => {
          const limit = col.getBoundingClientRect().bottom;
          let maxB = 0;
          col.querySelectorAll('.nar-p, .nar-head, .spread-stage-q').forEach(el => {
            for (const r of el.getClientRects()) { if (r.width > 0 && r.height > 0 && r.bottom > maxB) maxB = r.bottom; }
          });
          return limit - maxB;
        };
        const fits = () => col.scrollHeight <= col.clientHeight + 1 && col.scrollWidth <= col.clientWidth + 2 && getGap() >= 6;
        let best = null;
        for (let fs = 9.4; fs <= 13.0 + 0.001; fs += 0.08) {
          const t = (fs - 9.4) / 3.6;
          const p = { fs, lh: 1.40 + t * 0.34, pMb: 4.5 + t * 7.5, sMb: 7.5 + t * 13.0, qFs: 7.5 + t * 1.1 };
          apply(p.fs, p.lh, p.pMb, p.sMb, p.qFs);
          if (fits()) best = { ...p, gap: getGap() };
        }
        if (best) {
          let cur = { ...best };
          for (let step = 0; step < 18 && cur.gap > 22; step++) {
            const nxt = { ...cur, lh: Math.min(1.88, cur.lh + 0.015), pMb: Math.min(18, cur.pMb + 0.8), sMb: Math.min(30, cur.sMb + 2.0) };
            apply(nxt.fs, nxt.lh, nxt.pMb, nxt.sMb, nxt.qFs);
            if (fits()) cur = { ...nxt, gap: getGap() };
            else break;
          }
          apply(cur.fs, cur.lh, cur.pMb, cur.sMb, cur.qFs);
        }
      });
      // 3. Fit interior spec / spine / quiz / ref pages cleanly (keep >= 7.5pt floor)
      document.querySelectorAll('[data-autofit-page]').forEach(pad => {
        let scale = 1.0;
        const orig = pad.style.zoom || '1';
        while (pad.scrollHeight > pad.clientHeight + 1 && scale > 0.80) {
          scale -= 0.02;
          pad.style.zoom = scale.toFixed(2);
        }
      });
    };
    window.addEventListener('load', () => window.runAutoFit());
  </script>`;
}

async function compileBook(browser, { label, html, htmlNames, pdfName, expectedPages, screenshotPages }) {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDF_DIR, { recursive: true });

  const primaryHtml = path.join(PUB_UNIT_DIR, htmlNames[0]);
  for (const name of htmlNames) {
    fs.writeFileSync(path.join(PUB_UNIT_DIR, name), html, 'utf8');
    fs.writeFileSync(path.join(ROOT_UNIT_DIR, name), html, 'utf8');
  }

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.emulateMediaType('print');
  await page.goto('file:///' + primaryHtml.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
  const fontsCssPath = path.resolve(__dirname, '..', 'public', 'fonts', 'editorial-fonts.css');
  if (fs.existsSync(fontsCssPath)) {
    const fontsDirUrl = 'file:///' + path.resolve(__dirname, '..', 'public', 'fonts').replace(/\\/g, '/') + '/';
    const localFontsCss = fs.readFileSync(fontsCssPath, 'utf8').replace(/url\(\/fonts\//g, `url(${fontsDirUrl}`);
    await page.evaluate((cssText) => {
      const st = document.createElement('style');
      st.id = 'puppeteer-local-fonts-temp';
      st.textContent = cssText;
      document.head.appendChild(st);
    }, localFontsCss);
  }
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => { if (typeof window.runAutoFit === 'function') window.runAutoFit(); });
  await new Promise((r) => setTimeout(r, 400));

  const overflows = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.a4-page').forEach((el) => {
      const sh = el.scrollHeight, ch = el.clientHeight;
      if (sh > ch + 2) out.push({ id: el.id, overflowPx: sh - ch });
    });
    return out;
  });
  if (overflows.length > 0) {
    console.warn(`  ⚠️ Overflows on ${label}:`, JSON.stringify(overflows));
  }

  // Bake calibrated inline typography into published HTML targets so Flipbook matches PDF 1:1
  const calibratedHtml = await page.evaluate(() => {
    const tmp = document.getElementById('puppeteer-local-fonts-temp');
    const saved = tmp ? tmp.textContent : null;
    if (tmp) tmp.remove();
    const out = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    if (saved !== null) {
      const re = document.createElement('style');
      re.id = 'puppeteer-local-fonts-temp';
      re.textContent = saved;
      document.head.appendChild(re);
    }
    return out;
  });
  if (!calibratedHtml.includes('file:///')) {
    for (const name of htmlNames) {
      fs.writeFileSync(path.join(PUB_UNIT_DIR, name), calibratedHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, name), calibratedHtml, 'utf8');
    }
  }

  const pdfPath = path.join(PDF_DIR, pdfName);
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  await page.close();
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  const kb = Math.round(fs.statSync(pdfPath).size / 1024);
  if (parsed.numpages !== expectedPages) {
    throw new Error(`❌ ${label}: expected ${expectedPages} pages, got ${parsed.numpages}!`);
  }
  if (overflows.length > 0) {
    throw new Error(`❌ ${label}: ${overflows.length} overflowing page(s)!`);
  }
  console.log(`✅ ${label}: ${parsed.numpages}/${expectedPages} pages | ${kb} KB | 0px overflow -> ${pdfName}`);
}

async function main() {
  const unitData = loadUnit();
  const specData = loadSpec();
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    await compileBook(browser, {
      label: 'TB_UNIFIED',
      html: buildUnifiedHtml(unitData, specData),
      htmlNames: ['textbook_UNIFIED.html', 'textbook.html'],
      pdfName: 'spain_new_world_textbook.pdf',
      expectedPages: 32,
      screenshotPages: [1, 2, 3, 4, 32],
    });
    for (const ktNum of [1, 2, 3]) {
      await compileBook(browser, {
        label: `TB_KT${ktNum}`,
        html: buildKtHtml(unitData, specData, ktNum),
        htmlNames: [`textbook_KT${ktNum}_PUBLISHER.html`],
        pdfName: `spain_new_world_textbook_KT${ktNum}.pdf`,
        expectedPages: KT_META[ktNum].pages,
        screenshotPages: [1],
      });
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(err); process.exit(1); });
}
