/**
 * scripts/generate_spain_new_world_mastery_pack.cjs
 *
 * Compiles 4 Edexcel Paper 2 Option P1 (1HI0/P1) 32-Mark Summative Mock Papers,
 * 4 paired Grade 9 WAGOLL Teacher Mark Schemes, and the unified
 * Complete Course Mastery Exam Pack (`spain_new_world_mastery_pack_FULL.pdf`).
 *
 * Strictly independent branding: "HistoryStep • Independent Practice Paper • Not endorsed by Pearson Education Ltd".
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'spain_new_world');
const ROOT_UNIT_DIR = path.join(ROOT, 'units', 'spain_new_world');
const MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'spain_new_world');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const MOCK_PAPERS = [
  {
    id: 'spain_new_world_mock_a',
    seriesLabel: 'Hub Summative Mock Paper A',
    subtitle: 'Granada, Columbus, Tenochtitlan & Potosí Silver',
    q1a: {
      tag: 'Key Topic 1: Spanish Exploration (Fall of Granada 1492)',
      stem: 'Explain one consequence of the crusading spirit in Spain c1490 for Spanish exploration.',
      model: 'One consequence of Granada’s surrender in January 1492 was that Spain gained both the royal focus and restless fighters needed to sponsor Atlantic voyages. Centuries of Reconquista warfare ended overnight, leaving thousands of trained soldiers seeking new land, honour, and Catholic conquest overseas. Consequently, Queen Isabella approved Columbus’s Capitulations of Santa Fe in April 1492.',
    },
    q1b: {
      tag: 'Key Topic 3: Silver Boom (Potosí 1545)',
      stem: 'Explain one consequence of the discovery of silver in Bolivia in 1545 for Spain’s economy.',
      model: 'One consequence of Potosí’s silver veins was a massive surge in royal income alongside damaging inflation inside Spain. The royal fifth tax delivered twenty per cent of stamped silver bars straight to Madrid, paying for Charles V’s wars across Europe. Yet flooding Spain with coins while workshops shrank triggered the Price Revolution, doubling and tripling everyday food prices.',
    },
    q2: {
      tag: 'Key Topic 2: Conquest of Mexico (1519–21)',
      stem: 'Write a narrative account analysing the key events in Cortés’s conquest of the Aztec Empire in the years 1519–21.',
      stimulus: ['alliance with Tlaxcala (1519)', 'La Noche Triste (June 1520)'],
      model: 'Hernán Cortés sailed illegally from Cuba in February 1519, founded Veracruz, and scuttled his ships so 500 Spaniards had to march inland rather than retreat. Using Malintzin to translate Maya and Nahuatl, he learned that powerful city-states hated Aztec tribute taxes. Consequently, after hard battles, Cortés forged a vital alliance with tens of thousands of Tlaxcalan warriors, crushed Cholula in October 1519, and entered Tenochtitlan as Emperor Montezuma’s uneasy guest.<br><br>Holding Montezuma hostage soon provoked deadly backlash. Placing Catholic symbols inside the Great Temple and Pedro de Alvarado’s massacre during the Toxcatl festival ignited an Aztec uprising in May 1520. After Montezuma died, over 600 Spaniards drowned fleeing Tenochtitlan’s flooded causeways on La Noche Triste in June 1520, temporarily driving Cortés back to Tlaxcala.<br><br>However, European smallpox swept Tenochtitlan later in 1520, killing roughly forty per cent of its population including Emperor Cuitláhuac. Meanwhile, Cortés built thirteen prefabricated brigantines, carried them over the mountains to Lake Texcoco, and cut Tenochtitlan’s food and fresh water with massive Tlaxcalan armies. Starving and exhausted, Cuauhtémoc surrendered on 13 August 1521, ending the Aztec Empire and founding New Spain.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of the Treaty of Tordesillas (1494) for rivalry between Spain and Portugal.',
        model: 'First, the Treaty of Tordesillas was vital because it prevented open war between two Catholic kingdoms right after Columbus returned in 1493. When Pope Alexander VI drew a line 100 leagues west of Cape Verde, King John II of Portugal threatened naval conflict. Moving the line to 370 leagues west in June 1494 settled the Atlantic dispute peacefully and gave Spain freedom to expand across the Caribbean, Mexico, and Peru.<br><br>Second, the treaty reshaped global empires for centuries. Pushing the meridian west secured Portugal’s safe sea winds around Africa to Asian spice ports and accidentally placed eastern Brazil inside Portugal’s zone when sailors arrived in 1500. Thus, Tordesillas fixed South America’s lasting linguistic divide between Portuguese Brazil and Spanish-speaking neighbours.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of Balboa’s claim over the Pacific (1513) for Spanish exploration.',
        model: 'First, Vasco Núñez de Balboa’s September 1513 crossing of Panama shattered Columbus’s claim that Spain had reached Asia. Guided by Indigenous hosts across dense jungle mountains, Balboa waded into the South Sea and proved a vast unknown ocean lay beyond the Americas. Consequently, Spain realised the continent stood between two oceans rather than on Asia’s doorstep.<br><br>Second, Balboa’s discovery reoriented Spanish expeditions toward South America and western spice routes. It inspired Charles I to fund Magellan’s 1519–22 circumnavigation in search of a southern strait to Asia, and prompted Pedrarias Dávila to found Panama City on the Pacific shore in 1519—creating the exact shipyard base from which Francisco Pizarro launched the conquest of Peru.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of Las Casas for Spanish government in the 1540s.',
        model: 'First, Bartolomé de las Casas forced Spain’s royal court to confront colonial brutality because he spoke as a former Cuban encomendero turned Dominican friar. Presenting A Short Account of the Destruction of the Indies to Charles I in 1542 gave vivid firsthand evidence of massacres and unpaid work that royal ministers could no longer dismiss as distant rumours.<br><br>Second, his lobbying directly drove the New Laws of November 1542, which banned creating new Indigenous slaves, outlawed unpaid forced labour, and ended inherited encomiendas. Although settler revolt in Peru forced Charles I to repeal the inheritance rule, thousands gained freedom from formal slavery and Crown debate over justice reshaped imperial law.',
      },
    ],
  },
  {
    id: 'spain_new_world_mock_b',
    seriesLabel: 'Hub Summative Mock Paper B',
    subtitle: 'Tordesillas, Cuba, Cajamarca & the New Laws',
    q1a: {
      tag: 'Key Topic 1: Caribbean Claims (Santo Domingo 1496)',
      stem: 'Explain one consequence of the foundation of Santo Domingo in 1496.',
      model: 'One consequence of founding Santo Domingo was the replacement of Columbus’s chaotic private rule with direct royal government. After angry settlers rebelled against Columbus, Commissioner Bobadilla arrested him in 1500 and King Ferdinand appointed Governor Nicolás de Ovando in 1502. Consequently, stone buildings, royal courts, and encomienda estates made Hispaniola Spain’s first lasting Caribbean capital.',
    },
    q1b: {
      tag: 'Key Topic 2: Conquest of Cuba (1511–14)',
      stem: 'Explain one consequence of the Spanish conquest of Cuba (1511–14).',
      model: 'One consequence of conquering Cuba was turning the island into Spain’s primary springboard for mainland exploration. Once Velázquez crushed Hatuey’s resistance and founded Santiago and Havana, encomienda farms stocked ships with horses, pigs, and cassava bread directly opposite Mexico’s Yucatán coast. Therefore, Hernán Cortés launched his 1519 invasion straight from Cuba.',
    },
    q2: {
      tag: 'Key Topic 3: Conquest of Peru (1530–37)',
      stem: 'Write a narrative account analysing the key events in the Spanish conquest of Peru in the years 1530–37.',
      stimulus: ['the Battle of Cajamarca (1532)', 'the Siege of Cuzco (1536–37)'],
      model: 'When Francisco Pizarro sailed south from Panama in December 1530 with 168 men, European smallpox had already killed Inca Emperor Huayna Capac and sparked a devastating civil war between half-brothers Atahuallpa and Huascar. Reaching Tumbes in 1532, Pizarro marched inland into a fractured empire just as Atahuallpa defeated Huascar and marched toward Cuzco.<br><br>At Cajamarca on 16 November 1532, Pizarro sprang a surprise ambush inside the walled plaza after Atahuallpa rejected Friar Valverde’s Bible. Steel blades, horses, and cannons killed thousands of unarmed attendants without a single Spanish death, capturing the emperor himself. Despite Atahuallpa filling a huge room with gold and silver ransom, Pizarro executed him in July 1533 and entered Cuzco behind a puppet ruler, Manco Inca.<br><br>Spanish cruelty soon backfired. Escaping in 1536, Manco Inca seized Sacsayhuamán and besieged Cuzco for ten brutal months, burning thatched roofs and nearly driving Spain out of the Andes. Only Diego de Almagro’s returning expedition broke the siege in 1537, pushing Manco into mountain refuge at Vilcabamba before rival Spaniards turned their swords on each other.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of Magellan’s voyage (1519–22) for Spanish exploration and geography.',
        model: 'First, Ferdinand Magellan’s expedition proved the Americas stood separate from Asia and revealed the immense width of the Pacific Ocean. Sailing through the treacherous Strait of Magellan in October 1520 and starving for months before reaching Guam and the Philippines in 1521 overturned Columbus’s mistaken distance calculations permanently.<br><br>Second, Juan Sebastián Elcano bringing the Victoria back to Seville in September 1522 completed the first recorded circumnavigation of the globe. Eighteen survivors delivered cloves proving a westward route existed, reshaped European world maps, and paved the way for Spain’s long-term claim to the Philippines after the 1529 Treaty of Zaragoza.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of the founding of Panama (1519) for the development of the Spanish Empire.',
        model: 'First, Panama City acted as the essential Pacific shipyard launching Spain’s exploration of South America. Founded by Pedrarias Dávila in August 1519, its docks built ships, trained pilots, and supplied horses and crews directly for Francisco Pizarro’s voyages toward the Inca Empire—making the conquest of Peru geographically possible.<br><br>Second, Panama became the empire’s vital economic bridge linking two oceans. Paved by Indigenous and enslaved African labour, the Camino Real mule track carried silver shipped up from Peru across the narrow jungle isthmus to Nombre de Dios, where armed Atlantic galleons sailed straight for Seville.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of the New Laws (1542) for relations between the Spanish Crown and settlers.',
        model: 'First, the New Laws tested whether Madrid could rein in rich private conquistador families across the Atlantic. By outlawing new Indigenous slaves, ending unpaid forced work, and forbidding settlers from inheriting encomiendas, Charles I struck directly at settler wealth built after the conquests of Mexico and Peru.<br><br>Second, reactions exposed the severe limits of distant royal power. While Viceroy Mendoza calmly paused enforcement in Mexico, furious encomenderos in Peru led by Gonzalo Pizarro killed Viceroy Núñez Vela in 1546. Although Pedro de la Gasca crushed Gonzalo by 1548, Charles had already repealed the inheritance ban—proving royal authority required compromise.',
      },
    ],
  },
  {
    id: 'spain_new_world_mock_c',
    seriesLabel: 'Hub Summative Mock Paper C',
    subtitle: 'Columbus 1492, New Spain, Silver & Imperial Government',
    q1a: {
      tag: 'Key Topic 1: First Contact (Discovery of Gold 1493)',
      stem: 'Explain one consequence of the discovery of gold in the Caribbean for the Tainos.',
      model: 'One consequence of discovering gold on Hispaniola was the collapse of peaceful trade into forced labour and brutal violence. Columbus demanded heavy quarterly gold tributes from Taino villages, punishing shortfalls with mutilation or death while armed settlers raided food stores. Combined with European smallpox, forced mining drove steep demographic collapse across the Caribbean.',
    },
    q1b: {
      tag: 'Key Topic 2: Aftermath in Mexico (Audiencia 1528)',
      stem: 'Explain one consequence of Cortes’s actions as Governor and Captain-General of New Spain (1523–28).',
      model: 'One consequence of Hernán Cortés’s independent rule as Governor and Captain-General of New Spain was the Crown’s decision to install the Royal Audiencia in 1528. Alarmed that victorious conquistadors might carve out rival kingdoms, Charles I sent royal judges to hear appeals, oversee taxes, and govern directly in the Crown’s name—preparing the way for Viceroy Antonio de Mendoza in 1535.',
    },
    q2: {
      tag: 'Key Topic 1: First Voyage & Tordesillas (1492–94)',
      stem: 'Write a narrative account analysing the key events of Spanish claims in the Caribbean in the years 1492–94.',
      stimulus: ['Columbus’s departure from Palos (August 1492)', 'the Papal Bull (May 1493)'],
      model: 'After signing the Capitulations of Santa Fe in April 1492, Columbus left Palos in August with three caravels—the Niña, Pinta, and Santa María. Following rudder repairs in the Canary Islands, steady westward trade winds alarmed his crew until Columbus kept a false smaller logbook to prevent mutiny. On 12 October 1492 he reached Guanahani in the Bahamas, built Fort La Navidad from the wrecked Santa María on Hispaniola, and returned to Europe in early 1493.<br><br>Stopping briefly in Lisbon sparked an immediate diplomatic crisis. King John II argued the islands lay inside Portugal’s 1479 treaty sphere and prepared warships. Seeking peace between two Catholic kingdoms, Ferdinand and Isabella appealed to Spanish-born Pope Alexander VI, whose May 1493 Papal Bull drew a dividing line 100 leagues west of Cape Verde.<br><br>King John II furiously rejected the papal line as far too tight for Portuguese ships sailing around Africa. Diplomats therefore met at Tordesillas and signed a binding treaty on 7 June 1494, pushing the meridian 270 leagues further west to 370 leagues west of Cape Verde. This compromise averted war, handed Spain most of the Americas, and later left eastern Brazil Portuguese.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of Malintzin and the Tlaxcalans for Cortés’s expedition to Mexico (1519).',
        model: 'First, Malintzin (Doña Marina) gave Cortés the diplomatic intelligence he needed to survive inside unfamiliar Mesoamerica. Translating between Maya, Nahuatl, and Spanish, she warned Cortés about rivals’ intentions and explained that subject towns resented harsh Aztec tribute—turning political resentment into an invasion weapon.<br><br>Second, allying with Tlaxcala supplied the sheer military manpower Cortés lacked. Five hundred Spaniards alone could never conquer Tenochtitlan’s 200,000 inhabitants; tens of thousands of Tlaxcalan warriors fought beside Spain at Cholula, rescued survivors after La Noche Triste, and hauled prefabricated brigantines across the mountains for the 1521 siege.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of the founding of La Paz (1548) for Spanish control of Upper Peru.',
        model: 'First, Alonso de Mendoza’s founding of Our Lady of Peace (La Paz) in October 1548 symbolised royal victory over four years of settler rebellion. Built after Pedro de la Gasca defeated Gonzalo Pizarro, the loyal city anchored Crown law, courts, and peace across a turbulent frontier.<br><br>Second, La Paz provided the practical transport hub linking Potosí’s silver to global fleets. Sitting inside a sheltered canyon with milder air and fresh water below Potosí’s icy peak, La Paz guarded llama trains hauling stamped silver bars onward to Lima, Panama, and Seville.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of Seville’s House of Trade (1503) for governing Spain’s empire.',
        model: 'First, Seville’s House of Trade gave Madrid tight economic control over every ship crossing the Atlantic. Opened in 1503 safely inland from sea pirates, it logged emigrants, guarded secret sea charts, trained licensed pilots, and collected the king’s twenty per cent royal fifth tax on every gold and silver cargo.<br><br>Second, armed flota convoys organised through Seville defended treasure against foreign pirates and rivals—yet routing an entire hemisphere’s goods through one narrow port created high prices, supply delays, and booming illegal smuggling by English and French traders.',
      },
    ],
  },
  {
    id: 'spain_new_world_mock_radar',
    seriesLabel: 'Hub Summative Mock Paper D (Unexamined Radar)',
    subtitle: 'Laws of Burgos, Smallpox, La Navidad & Slave Trade',
    q1a: {
      tag: 'Key Topic 1: Imperial Policy (Laws of Burgos 1512)',
      stem: 'Explain one consequence of the work of Catholic missionaries for Indigenous peoples in the Caribbean.',
      model: 'One consequence of the 1512 Laws of Burgos was establishing the legal principle of Crown protection—yet with very little real improvement in daily life. Sparked by Montesinos’s 1511 sermon, the laws mandated Catholic teaching and limits on harsh work, but weak royal oversight across the Atlantic let settlers ignore most protections while populations kept falling.',
    },
    q1b: {
      tag: 'Key Topic 3: Impact on Spain (Transatlantic Slave Trade)',
      stem: 'Explain one consequence of shrinking Indigenous populations for the transatlantic slave trade.',
      model: 'One consequence of steep Indigenous demographic collapse from disease and forced labour was Spain’s massive expansion of the transatlantic slave trade. To keep Caribbean sugar farms, Mexican workshops, and Andean mines running, Madrid sold royal asiento licences allowing merchants to ship tens of thousands of enslaved Africans across the Atlantic in brutal conditions.',
    },
    q2: {
      tag: 'Key Topic 2: Fall of Tenochtitlan & New Spain (1520–28)',
      stem: 'Write a narrative account analysing how Spanish rule replaced Aztec power in Mexico in the years 1520–28.',
      stimulus: ['smallpox epidemic in Tenochtitlan (1520)', 'building of Mexico City (1521–24)'],
      model: 'After La Noche Triste forced Cortés out of Tenochtitlan in June 1520, European smallpox swept the crowded island capital later that year, killing roughly forty per cent of inhabitants including Emperor Cuitláhuac. Weakened defenders struggled to hold causeways while Cortés returned with thirteen prefabricated lake brigantines and massive Tlaxcalan armies.<br><br>Cutting fresh water and food led Cuauhtémoc to surrender Tenochtitlan on 13 August 1521. Cortés immediately drained and filled central canals to raise Spanish-style Mexico City directly over Aztec temple stones, rewarding loyal fighters with encomiendas while twelve Franciscan friars arrived in 1524 to convert populations and burn painted codices.<br><br>Yet Spain’s monarchs quickly grew wary of Cortés ruling Mexico like a private king. Replacing him with the Royal Audiencia court in 1528 installed trusted royal judges, turning wild conquest territory into the regulated colony of New Spain.',
    },
    q3: [
      {
        letter: 'Option A',
        stem: 'The importance of Queen Isabella’s sponsorship for Columbus’s 1492 voyage.',
        model: 'First, Queen Isabella’s approval broke seven years of royal rejections across Europe. After Portugal backed Dias, England and France refused, and Spanish scholars warned Columbus’s Asia maths was badly wrong, Luis de Santángel’s loan persuasion convinced Isabella that the financial risk stayed modest compared to potential spice wealth and Catholic expansion.<br><br>Second, signing the Capitulations of Santa Fe in April 1492 supplied legal authority, ships from Palos, and a royal promise of titles and profit shares that motivated Columbus to sail into uncharted Atlantic waters—triggering Europe’s permanent encounter with the Americas.',
      },
      {
        letter: 'Option B',
        stem: 'The importance of smallpox for the Spanish conquests of Mexico and Peru.',
        model: 'First, smallpox devastated Tenochtitlan during the crucial pause between La Noche Triste (June 1520) and the 1521 siege. Killing roughly forty per cent of residents, destroying leadership including Emperor Cuitláhuac, and breaking city morale allowed Cortés’s alliance to capture an empire otherwise far larger than Spain’s force.<br><br>Second, smallpox weakened the Inca Empire years before Francisco Pizarro even marched inland. Killing Emperor Huayna Capac and his chosen heir around 1527 ignited the bitter civil war between Atahuallpa and Huascar—handing Pizarro a shattered, divided Andes in 1532.',
      },
      {
        letter: 'Option C',
        stem: 'The importance of Zacatecas (1546) and Potosí (1545) for Spain’s European empire.',
        model: 'First, twin silver strikes at Potosí in Bolivia (1545) and Zacatecas in northern Mexico (1546) shifted Spain’s colonial wealth from scarce island gold into industrial-scale global treasure. Stamped bars paid Charles V’s royal fifth directly into armies fighting France, Ottoman Turks, and Protestant princes across Europe.<br><br>Second, American silver carried severe hidden weaknesses. Buying finished cloth and ships from rivals shrank Spanish workshops, floods of coin sparked painful inflation called the Price Revolution, and wars spent silver faster than miners dug it—leaving Spain deeply indebted to foreign bankers by 1555.',
      },
    ],
  },
];

function renderPaperHtml(mock) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.seriesLabel)} — Spain &amp; the New World</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #fff; }
    .page { width: 210mm; height: 297mm; padding: 14mm 15mm; page-break-after: always; display: flex; flex-direction: column; position: relative; }
    .page:last-of-type { page-break-after: avoid !important; }
    .cover { border: 2px solid #0f172a; justify-content: space-between; padding: 16mm; }
    .q-head { border-bottom: 2px solid #0f172a; padding-bottom: 3mm; margin-bottom: 5mm; display: flex; justify-content: space-between; align-items: baseline; }
    .lines { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 4mm 0; }
    .line { border-bottom: 1px solid #475569; height: 8.5mm; flex: none; }
    .stim { border: 1.5px solid #0f172a; background: #f8fafc; padding: 3mm 4mm; margin: 3mm 0; font-size: 9.5pt; }
    .foot { border-top: 1px solid #cbd5e1; padding-top: 2mm; font-size: 7.5pt; color: #475569; display: flex; justify-content: space-between; margin-top: auto; }
  </style></head><body>
  <div class="page cover">
    <div>
      <div style="display:flex; justify-content:space-between; font-size:8.5pt; font-weight:800; letter-spacing:0.6px; border-bottom:2px solid #9a3412; padding-bottom:3mm;">
        <span>HISTORYSTEP • INDEPENDENT PRACTICE PAPER</span><span>1HI0/P1 STYLE</span>
      </div>
      <h1 style="font-size:21pt; color:#431407; margin:12mm 0 2mm;">${esc(mock.seriesLabel)}</h1>
      <div style="font-size:13pt; font-weight:700; color:#9a3412;">Paper 2 Period Study: Spain and the ‘New World’, c1490–c1555</div>
      <div style="font-size:10pt; color:#475569; margin-top:2mm;">Focus: ${esc(mock.subtitle)}</div>
      <div style="margin-top:10mm; border:1.5px solid #0f172a; padding:5mm; background:#fff7ed; font-size:9.5pt; line-height:1.55;">
        <strong>Time allowed:</strong> 55 minutes &nbsp;&bull;&nbsp; <strong>Total marks:</strong> 32 marks (0 SPaG on Period Study)<br>
        <strong>Instructions:</strong> Answer <strong>Question 1</strong> (two consequences, 8 marks), <strong>Question 2</strong> (analytical narrative, 8 marks), and <strong>TWO options from Question 3</strong> (importance, 16 marks).
      </div>
      <div style="margin-top:10mm; display:grid; grid-template-columns:1fr 1fr; gap:6mm; font-size:9.5pt;">
        <div style="border-bottom:1.5px solid #0f172a; padding-bottom:2mm;"><strong>Name:</strong></div>
        <div style="border-bottom:1.5px solid #0f172a; padding-bottom:2mm;"><strong>Class / Teacher:</strong></div>
      </div>
    </div>
    <div style="border:1.5px solid #0f172a; padding:4mm;">
      <table style="width:100%; border-collapse:collapse; font-size:9pt;">
        <tr style="background:#f1f5f9;"><th style="border:1px solid #0f172a; padding:2mm; text-align:left;">Question</th><th style="border:1px solid #0f172a; padding:2mm;">Marks</th><th style="border:1px solid #0f172a; padding:2mm;">Score</th></tr>
        <tr><td style="border:1px solid #0f172a; padding:2mm;">1(a) &amp; 1(b) Two Consequences</td><td style="border:1px solid #0f172a; padding:2mm; text-align:center;">8</td><td style="border:1px solid #0f172a; padding:2mm;"></td></tr>
        <tr><td style="border:1px solid #0f172a; padding:2mm;">2 Analytical Narrative</td><td style="border:1px solid #0f172a; padding:2mm; text-align:center;">8</td><td style="border:1px solid #0f172a; padding:2mm;"></td></tr>
        <tr><td style="border:1px solid #0f172a; padding:2mm;">3 Explain Two of Three Options</td><td style="border:1px solid #0f172a; padding:2mm; text-align:center;">16</td><td style="border:1px solid #0f172a; padding:2mm;"></td></tr>
        <tr style="font-weight:900; background:#fff7ed;"><td style="border:1px solid #0f172a; padding:2mm;">TOTAL</td><td style="border:1px solid #0f172a; padding:2mm; text-align:center;">32</td><td style="border:1px solid #0f172a; padding:2mm;"></td></tr>
      </table>
    </div>
    <div class="foot"><span>HistoryStep &bull; Independent Practice Paper &bull; Not endorsed by Pearson Education Ltd</span><span>Page 1 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 1 • TWO CONSEQUENCES [8 MARKS]</strong><span>10 Mins</span></div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">1(a) ${esc(mock.q1a.stem)} [4 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm; margin-bottom:8mm;">${'<div class="line"></div>'.repeat(11)}</div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">1(b) ${esc(mock.q1b.stem)} [4 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(11)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • Spain and the ‘New World’, c1490–c1555</span><span>Page 2 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 2 • ANALYTICAL NARRATIVE [8 MARKS]</strong><span>15 Mins</span></div>
    <div style="font-size:10.5pt; font-weight:700; margin-bottom:2mm;">2. ${esc(mock.q2.stem)} [8 marks]</div>
    <div class="stim"><strong>You may use the following in your answer:</strong><ul style="margin:2mm 0 2mm 6mm;"><li>${esc(mock.q2.stimulus[0])}</li><li>${esc(mock.q2.stimulus[1])}</li></ul><em>You must also use information of your own.</em></div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(23)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • Continue on extra paper if needed</span><span>Page 3 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 3 • IMPORTANCE (CHOOSE TWO OF THREE) [16 MARKS]</strong><span>25 Mins</span></div>
    <div style="font-size:10pt; margin-bottom:3mm;">Explain <strong>two</strong> of the following (8 marks each):</div>
    <ul style="font-size:10pt; font-weight:700; line-height:1.45; margin:0 0 4mm 6mm;">
      ${mock.q3.map((o) => `<li>${esc(o.letter)}: ${esc(o.stem)}</li>`).join('')}
    </ul>
    <div style="font-size:9.5pt; font-weight:800; margin-bottom:1mm;">First Chosen Option: ______________________ [8 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(22)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • Spain and the ‘New World’, c1490–c1555</span><span>Page 4 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>QUESTION 3 • SECOND CHOSEN OPTION [8 MARKS]</strong><span>12–13 Mins</span></div>
    <div style="font-size:9.5pt; font-weight:800; margin-bottom:2mm;">Second Chosen Option: ______________________ [8 marks]</div>
    <div style="display:flex; flex-direction:column; gap:1mm;">${'<div class="line"></div>'.repeat(26)}</div>
    <div class="foot"><span>${esc(mock.seriesLabel)} • Spain and the ‘New World’, c1490–c1555</span><span>Page 5 of 6</span></div>
  </div>

  <div class="page">
    <div class="q-head"><strong>EXTRA LINED CONTINUATION &amp; SELF-REVIEW CHECKLIST</strong><span>End of Paper</span></div>
    <div style="display:flex; flex-direction:column; gap:1mm; margin-bottom:6mm;">${'<div class="line"></div>'.repeat(20)}</div>
    <div style="border:1.5px solid #0f172a; padding:4mm; background:#fff7ed; font-size:9pt; line-height:1.55;">
      <strong>Final Check Before Handing In:</strong><br>
      &#9633; Q1(a) &amp; Q1(b): Two separate consequences backed by specific dates, names, and outcomes.<br>
      &#9633; Q2 Narrative: Clear beginning &rarr; middle &rarr; outcome sequence with explicit causal links &amp; own knowledge.<br>
      &#9633; Q3 Importance: EXACTLY two options answered, each with two distinct explained reasons.
    </div>
    <div class="foot"><span>HistoryStep &bull; Independent Practice Paper &bull; Not endorsed by Pearson Education Ltd</span><span>Page 6 of 6</span></div>
  </div>
  </body></html>`;
}

function renderMarkSchemeHtml(mock) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.seriesLabel)} — Mark Scheme</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 900px; margin: 0 auto; }
    .banner { background: linear-gradient(135deg, #431407, #9a3412); color: #fff; padding: 16px 20px; border-radius: 6px; margin-bottom: 14px; }
    .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
    .tag { display: inline-block; background: #ffedd5; color: #9a3412; font-size: 8pt; font-weight: 800; padding: 2px 7px; border-radius: 3px; margin-bottom: 5px; }
    .model { background: #f8fafc; border-left: 4px solid #9a3412; padding: 10px 12px; font-size: 9.5pt; margin-top: 6px; }
    h2 { font-size: 11.5pt; margin: 2px 0 6px; color: #431407; }
  </style></head><body>
  <div class="banner"><div style="font-size:8pt; font-weight:800; color:#fed7aa; letter-spacing:0.6px;">HISTORYSTEP TEACHER MARK SCHEME • NOT ENDORSED BY PEARSON</div><h1 style="margin:4px 0 2px; font-size:16pt;">${esc(mock.seriesLabel)}: Spain and the ‘New World’, c1490–c1555</h1><div style="font-size:9.5pt; color:#ffedd5;">Edexcel Paper 2 Option P1 (1HI0/P1) &bull; 32 Marks Total &bull; ${esc(mock.subtitle)}</div></div>
  <div class="card"><span class="tag">${esc(mock.q1a.tag)}</span><h2>1(a) ${esc(mock.q1a.stem)} [4m]</h2><div class="model"><strong>Level 2 Model (4/4):</strong> ${mock.q1a.model}</div></div>
  <div class="card"><span class="tag">${esc(mock.q1b.tag)}</span><h2>1(b) ${esc(mock.q1b.stem)} [4m]</h2><div class="model"><strong>Level 2 Model (4/4):</strong> ${mock.q1b.model}</div></div>
  <div class="card"><span class="tag">${esc(mock.q2.tag)}</span><h2>2. ${esc(mock.q2.stem)} [8m]</h2><div style="font-size:8.5pt; color:#334155;">AO1 (4m) + AO2 (4m) • 0 SPaG • Level 3 (6–8m) requires cohesive beginning–middle–outcome causal links &amp; own knowledge.</div><div class="model"><strong>Level 3 Model (8/8):</strong><br>${mock.q2.model}</div></div>
  <div class="card"><span class="tag">Question 3 • Two of Three Options (16m Total)</span><h2>3. Explain the importance of two of the following [2 × 8m]</h2>
    ${mock.q3.map((o) => `<div style="margin-top:8px;"><strong>${esc(o.letter)}: ${esc(o.stem)}</strong><div class="model">${o.model}</div></div>`).join('')}
  </div>
  <div style="text-align:center; font-size:7.5pt; color:#475569; border-top:1px solid #cbd5e1; padding-top:6px;">HistoryStep &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd</div>
  </body></html>`;
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(ROOT_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MOCK_PDF_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

  const qaDir = 'C:/Users/fives/.gemini/antigravity/brain/a4d984d9-bfd7-4bae-bb37-c02e0a7203de/scratch/wave3_qa';
  fs.mkdirSync(qaDir, { recursive: true });

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });

  const packPdfs = [];
  try {
    for (const mock of MOCK_PAPERS) {
      const pHtml = renderPaperHtml(mock);
      const msHtml = renderMarkSchemeHtml(mock);
      const pubP = path.join(PUB_UNIT_DIR, `${mock.id}.html`);
      const pubMs = path.join(PUB_UNIT_DIR, `${mock.id}_mark_scheme.html`);
      fs.writeFileSync(pubP, pHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, `${mock.id}.html`), pHtml, 'utf8');
      fs.writeFileSync(pubMs, msHtml, 'utf8');
      fs.writeFileSync(path.join(ROOT_UNIT_DIR, `${mock.id}_mark_scheme.html`), msHtml, 'utf8');

      const p1 = await browser.newPage();
      await p1.goto('file:///' + pubP.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
      const pdfP = path.join(MOCK_PDF_DIR, `${mock.id}.pdf`);
      await p1.pdf({ path: pdfP, format: 'A4', printBackground: true, preferCSSPageSize: true });
      if (mock.id === 'spain_new_world_mock_a') {
        await p1.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
        const el = await p1.$('.page.cover');
        if (el) await el.screenshot({ path: path.join(qaDir, 'mock_a_p01.png') });
      }
      await p1.close();
      const parsedP = await pdfParse(fs.readFileSync(pdfP));
      if (parsedP.numpages !== 6) throw new Error(`Mock ${mock.id} expected 6p, got ${parsedP.numpages}`);

      const p2 = await browser.newPage();
      await p2.goto('file:///' + pubMs.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
      const pdfMs = path.join(MOCK_PDF_DIR, `${mock.id}_mark_scheme.pdf`);
      await p2.pdf({ path: pdfMs, format: 'A4', printBackground: true });
      await p2.close();
      const parsedMs = await pdfParse(fs.readFileSync(pdfMs));

      packPdfs.push(pdfP, pdfMs);
      console.log(`✅ ${mock.id}: paper ${parsedP.numpages}p | mark scheme ${parsedMs.numpages}p`);
    }
  } finally {
    await browser.close();
  }

  const merged = await PDFDocument.create();
  for (const pf of packPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(pf));
    (await merged.copyPages(doc, doc.getPageIndices())).forEach((pg) => merged.addPage(pg));
  }
  const fullPath = path.join(PUB_PDF_DIR, 'spain_new_world_mastery_pack_FULL.pdf');
  fs.writeFileSync(fullPath, await merged.save());
  const fullParsed = await pdfParse(fs.readFileSync(fullPath));
  console.log(`✅ Complete Course Mastery Pack: ${fullParsed.numpages} pages | ${Math.round(fs.statSync(fullPath).size / 1024)} KB -> ${fullPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
