/**
 * scripts/render_all_ks2_workbook_markschemes.cjs
 *
 * Compiles BOTH Page-Matched KS2 Teacher Copies for all 11 6-Lesson KS2 Units (22 PDFs):
 *  1. Copy A — Illustrated Workbook Teacher Copy (16p pupil workbook):
 *     - HTML: public/units/<unit>/workbook_markscheme_illustrated.html & units/<unit>/workbook_markscheme_illustrated.html
 *     - PDF:  public/pdfs/<unit>_pupil_workbook_markscheme.pdf
 *  2. Copy B — Structured Spine Workbook Teacher Copy (16p pupil workbook):
 *     - HTML: public/units/<unit>/workbook_markscheme_spine.html & units/<unit>/workbook_markscheme_spine.html
 *     - PDF:  public/pdfs/<unit>_pupil_workbook_spine_markscheme.pdf
 *
 * Usage:
 *   node scripts/render_all_ks2_workbook_markschemes.cjs              # All 11 units
 *   node scripts/render_all_ks2_workbook_markschemes.cjs ks2_romans   # Single unit(s)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT_DIR = path.resolve(__dirname, '..');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const ALL_UNITS = [
  { id: 'ks2_stone_to_iron_age', accentIll: '#92400e', accentSpine: '#1e3a8a', label: 'Stone Age to Iron Age' },
  { id: 'ks2_romans', accentIll: '#991b1b', accentSpine: '#1e3a8a', label: 'The Romans in Britain' },
  { id: 'ks2_anglo_saxons_vikings', accentIll: '#065f46', accentSpine: '#1e3a8a', label: 'Anglo-Saxons & Vikings' },
  { id: 'ks2_ancient_egypt', accentIll: '#b45309', accentSpine: '#1e3a8a', label: 'Ancient Egypt' },
  { id: 'ks2_ancient_greece', accentIll: '#1d4ed8', accentSpine: '#1e3a8a', label: 'Ancient Greece' },
  { id: 'ks2_early_islamic_baghdad', accentIll: '#047857', accentSpine: '#1e3a8a', label: 'Early Islamic Baghdad' },
  { id: 'ks2_maya_civilisation', accentIll: '#0f766e', accentSpine: '#1e3a8a', label: 'The Maya Civilisation' },
  { id: 'ks2_crime_and_punishment', accentIll: '#7f1d1d', accentSpine: '#1e3a8a', label: 'Crime & Punishment Through Time' },
  { id: 'ks2_kingdom_of_benin', accentIll: '#9a3412', accentSpine: '#1e3a8a', label: 'The Kingdom of Benin' },
  { id: 'ks2_victorian_britain', accentIll: '#4338ca', accentSpine: '#1e3a8a', label: 'Victorian Britain' },
  { id: 'ks2_local_history_detective', accentIll: '#0369a1', accentSpine: '#1e3a8a', label: 'Local History Detective' },
];

// Explicit chronological 1->4 rank per printed events[0..3] index for ties/descriptive cards
const CHRONO_ORDER_OVERRIDES = {
  'ks2_stone_to_iron_age/lesson_3': [2, 1, 4, 3],
  'ks2_romans/lesson_2': [4, 1, 3, 2],
  'ks2_romans/lesson_3': [4, 1, 3, 2],
  'ks2_romans/lesson_4': [2, 1, 4, 3],
  'ks2_romans/lesson_5': [4, 1, 2, 3],
  'ks2_romans/lesson_6': [4, 1, 2, 3],
  'ks2_anglo_saxons_vikings/lesson_4': [4, 1, 3, 2],
  'ks2_anglo_saxons_vikings/lesson_5': [4, 1, 3, 2],
  'ks2_anglo_saxons_vikings/lesson_6': [4, 1, 3, 2],
  'ks2_ancient_greece/lesson_4': [3, 1, 4, 2],
  'ks2_early_islamic_baghdad/lesson_6': [4, 1, 2, 3],
  'ks2_maya_civilisation/lesson_5': [4, 1, 3, 2],
  'ks2_kingdom_of_benin/lesson_4': [3, 1, 2, 4],
  'ks2_victorian_britain/lesson_1': [4, 1, 3, 2],
  'ks2_victorian_britain/lesson_2': [4, 1, 3, 2],
  'ks2_local_history_detective/lesson_1': [4, 1, 3, 2],
  'ks2_local_history_detective/lesson_2': [3, 1, 4, 2],
  'ks2_local_history_detective/lesson_4': [4, 1, 3, 2],
};

// Exact Page 15 Grand Finale Keys (Finale A Decoder + Finale B 2-paragraph Whole-Unit Verdict)
const GRAND_FINALE_KEYS = {
  ks2_stone_to_iron_age: {
    finaleATitle: 'Finale A • Site & Discovery Decoder',
    finaleAPairs: [
      { prompt: '1. Doggerland & Star Carr', answer: 'Mesolithic Stone Age' },
      { prompt: '2. Skara Brae & Stonehenge', answer: 'Neolithic Stone Age' },
      { prompt: '3. Amesbury Archer & Must Farm', answer: 'Bronze Age' },
      { prompt: '4. Maiden Castle & Gold Torcs', answer: 'Iron Age' },
    ],
    finaleBQuestion:
      'How did life in Britain transform from Ice Age hunter-gatherers to Neolithic farmers, Bronze Age metalworkers, and Iron Age hillfort tribes?',
    finaleBParas: [
      'Across prehistoric Britain, daily life transformed from tiny seasonal camps to settled farming villages and defended hilltop towns. After Ice Age hunters crossed <strong>Doggerland</strong> and camped at <strong>Star Carr</strong>, Neolithic farmers cleared forests to build stone houses at <strong>Skara Brae</strong> and haul sarsens and bluestones to <strong>Stonehenge</strong>.',
      'Around 2500 BC, newcomers like the <strong>Amesbury Archer</strong> brought copper and bronze metalworking, seen in the preserved wooden stilts and textiles of <strong>Must Farm</strong>. Finally, Iron Age tribes forged tougher iron ploughs and swords, building towering ramparts at hillforts like <strong>Maiden Castle</strong> before Roman armies arrived in AD 43.',
    ],
  },
  ks2_romans: {
    finaleATitle: 'Finale A • Roman Town Name Decoder',
    finaleAPairs: [
      { prompt: '1. Londinium', answer: 'London' },
      { prompt: '2. Camulodunum', answer: 'Colchester' },
      { prompt: '3. Aquae Sulis', answer: 'Bath' },
      { prompt: '4. Eboracum', answer: 'York' },
    ],
    finaleBQuestion: 'How did the Roman Empire conquer Britain and change life on our island forever?',
    finaleBParas: [
      'Emperor Claudius invaded Britain in <strong>AD 43</strong> with 40,000 soldiers, defeating British tribes and overcoming fierce resistance led by Iceni <strong>Queen Boudicca</strong> in AD 60–61. To guard the northern frontier, Emperor Hadrian built the 73-mile stone <strong>Hadrian’s Wall</strong> garrisoned by soldiers from across Europe, North Africa, and Syria.',
      'Over nearly four centuries, Roman surveyors laid straight paved roads linking walled towns like Londinium, York, and Bath—bringing aqueducts, heated bathhouses, mosaic <strong>villas</strong>, and Latin words. Even after legions departed in AD 410, Britain kept straight highways, town foundations, our calendar, and written laws as lasting <strong>Roman legacies</strong>.',
    ],
  },
  ks2_anglo_saxons_vikings: {
    finaleATitle: 'Finale A • Place-Name & Language Decoder',
    finaleAPairs: [
      { prompt: '1. -ham & -ton (Birmingham)', answer: 'Anglo-Saxon Village' },
      { prompt: '2. -by & -thorpe (Whitby)', answer: 'Viking Danelaw Village' },
      { prompt: '3. Coppergate (in Jorvik)', answer: 'Street of the Cup-Makers' },
      { prompt: '4. Wednesday & Thursday', answer: "Woden's & Thunor's Days" },
    ],
    finaleBQuestion:
      'How did Anglo-Saxon kingdoms and Viking invaders struggle and unite to create the Kingdom of England between AD 410 and 1066?',
    finaleBParas: [
      'After Roman rule ended around AD 410, Angles, Saxons, and Jutes built wooden halls and kingdoms shown in the treasures of <strong>Sutton Hoo</strong>, leaving "-ham" and "-ton" village names across the map. From the raid on <strong>Lindisfarne (AD 793)</strong> onwards, Viking fleets attacked monasteries and settled towns like <strong>Jorvik</strong>, trading amber and silk along busy streets like Coppergate.',
      'By winning at Edington and agreeing the <strong>Danelaw</strong> border, <strong>King Alfred</strong> saved Wessex through walled burhs and Old English books. His daughter <strong>Aethelflaed</strong> and grandson <strong>Athelstan</strong> united all England by AD 927, before struggles under King Cnut ended in the dramatic battles of <strong>1066</strong>.',
    ],
  },
  ks2_ancient_egypt: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Kemet Silt & Wooden Shaduf', answer: 'Nile Farming' },
      { prompt: '2. Imhotep, Giza & Deir el-Medina', answer: 'Pyramid Builders' },
      { prompt: '3. Papyrus, Cartouches & Rosetta Stone', answer: 'Egyptian Writing' },
      { prompt: '4. Natron Salt & Feather of Ma’at', answer: 'The Afterlife' },
    ],
    finaleBQuestion:
      'What were the greatest achievements of Ancient Egypt across 3,000 years beside the River Nile, and how can historians prove them?',
    finaleBParas: [
      'Ancient Egypt flourished for 3,000 years because the <strong>River Nile’s</strong> yearly flood nourished black Kemet soil, feeding skilled architects and paid workers at <strong>Giza</strong> and Deir el-Medina who raised enduring stone pyramids and temples. Scribes recorded laws, trade, and royal names in hieroglyphs decoded centuries later using the <strong>Rosetta Stone</strong>.',
      'Pharaohs like <strong>Hatshepsut</strong> expanded peaceful trade while <strong>Ramesses II</strong> signed history’s earliest surviving peace treaty, and beliefs in the afterlife left behind detailed <strong>mummification</strong> burials. Finally, treasures from <strong>Tutankhamun’s</strong> intact tomb and records of <strong>Cleopatra VII</strong> prove how advanced Egyptian science, craft, and society truly were.',
    ],
  },
  ks2_ancient_greece: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Pnyx Voting & Ostrakon Shards', answer: 'Athenian Democracy' },
      { prompt: '2. 776 BC Sacred Truce & Cynisca', answer: 'Ancient Olympics' },
      { prompt: '3. Phalanx Shields & Trireme Oars', answer: 'Persian Wars' },
      { prompt: '4. Parthenon, Socrates & Hippocrates', answer: 'Golden Age Legacy' },
    ],
    finaleBQuestion:
      'How was life organised across Greek city-states, and how did Ancient Greek ideas shape the modern Western world?',
    finaleBParas: [
      'Separated by rugged mountains and seas, independent Greek <strong>poleis</strong> developed contrasting ways of life: while military <strong>Sparta</strong> focused on lifelong discipline, <strong>Athens</strong> invented voting on Pnyx Hill where male citizens debated laws directly. Every four years from <strong>776 BC</strong>, a sacred truce paused wars so athletes could compete at the Olympic Games.',
      'United Greek hoplites and bronze-rammed triremes defeated huge Persian invasions at <strong>Marathon and Salamis</strong>, ushering in a golden age of architecture, theatre, <strong>Hippocrates’</strong> evidence-based medicine, and questioning <strong>philosophy</strong>. Those breakthroughs still shape modern <strong>democracy</strong>, Olympic traditions, science, and thousands of English words today.',
    ],
  },
  ks2_early_islamic_baghdad: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Caliph al-Mansur & Four Gates', answer: 'Round City (AD 762)' },
      { prompt: '2. Rag Paper & Hunayn ibn Ishaq', answer: 'House of Wisdom' },
      { prompt: '3. Al-Khwarizmi, Astrolabes & Al-Razi', answer: 'Science & Medicine' },
      { prompt: '4. Caravanserais, Sakk & Silver Dirhams', answer: 'Silk Road Trade' },
    ],
    finaleBQuestion:
      'Why was the Round City of Baghdad a world crossroads of trade, books, mathematics, and medicine around AD 900?',
    finaleBParas: [
      'Founded by <strong>Caliph al-Mansur</strong> in AD 762 beside the Tigris River, the <strong>Round City of Baghdad</strong> stood at the meeting point of Silk Road caravans and sea routes, where merchants carried spices, silk, and Abbasid <strong>silver dirhams</strong> found as far away as Viking York. Cheap rag-paper mills made books abundant and filled street bookshops.',
      'Inside the <strong>House of Wisdom</strong>, scholars translated Greek, Persian, and Indian texts into Arabic—launching <strong>Al-Khwarizmi’s</strong> algebra, Ibn al-Haytham’s optics, and Al-Razi’s clinical <strong>bimaristan hospitals</strong>. Even after the Mongol siege of <strong>AD 1258</strong>, rescued manuscripts translated in Spain passed these scientific discoveries straight to Europe.',
    ],
  },
  ks2_maya_civilisation: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Cenotes, Reservoirs & Three Sisters', answer: 'Water & Maize' },
      { prompt: '2. Tikal, Sacbe Roads & Pakal’s Jade Mask', answer: 'Classic Cities' },
      { prompt: '3. Shell Zero, Base-20 & Dresden Codex', answer: 'Maths & Glyphs' },
      { prompt: '4. Cacao Beans & Rubber Pok-ta-Pok Ball', answer: 'Daily Life & Sport' },
    ],
    finaleBQuestion:
      'How did the Maya build dazzling stone cities, writing, and astronomy in the rainforest without metal tools or wheels?',
    finaleBParas: [
      'Without iron chisels or wheeled carts, Maya farmers fed huge populations by tapping natural <strong>cenotes</strong>, storing rain in plaster reservoirs, and growing maize alongside beans and squash. Thousands of skilled stonecutters hauled limestone along white <strong>sacbe</strong> causeways to raise soaring step-pyramids at <strong>Tikal</strong> and craft royal treasures like <strong>Pakal’s</strong> jade mask.',
      'Meanwhile, Maya priests and scribes tracked eclipses in bark-paper codices using intricate <strong>glyphs</strong> and an early shell symbol for <strong>zero</strong>, while cities celebrated rituals with cacao drinks and rubber-ball <strong>Pok-ta-Pok</strong> games. Even after Classic lowland cities declined around <strong>AD 900</strong>, builders at Chichén Itzá thrived and seven million Maya still speak Maya languages today.',
    ],
  },
  ks2_crime_and_punishment: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Bath Lead Curse Tablets & Twelve Tables', answer: 'Roman Britain' },
      { prompt: '2. Ten-Man Tithings, Hue & Cry & Wergild', answer: 'Anglo-Saxons' },
      { prompt: '3. Henry II’s 12-Person Juries & Magna Carta', answer: 'Medieval Law' },
      { prompt: '4. 1829 Peelers, 1901 Fingerprints & 1984 DNA', answer: 'Modern Policing' },
    ],
    finaleBQuestion:
      'How and why have crimes, policing, trials, and punishments changed across 2,000 years of British history?',
    finaleBParas: [
      'Across 2,000 years, responsibility for catching criminals shifted from local communities and religious beliefs to trained, scientific police forces. Roman citizens wrote laws on bronze and left <strong>Bath curse tablets</strong>, while Anglo-Saxons relied on neighbour <strong>tithings</strong>, the hue and cry, trial by ordeal, and <strong>wergild</strong> fines until <strong>Henry II</strong> introduced twelve-person juries and <strong>Magna Carta</strong> promised fair trials.',
      'By the 1700s, harsh <strong>Bloody Code</strong> hangings often failed because sympathetic juries refused to convict petty thieves, sparking reformers like <strong>Elizabeth Fry</strong> to push for humane prisons. Finally, Robert Peel’s uniformed <strong>1829 Bobbies</strong>, 1901 fingerprints, and <strong>1984 DNA forensics</strong> transformed detection from guesswork into modern evidence.',
    ],
  },
  ks2_kingdom_of_benin: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Ogiso & 16,000 km Red-Clay Iya', answer: 'Early Rainforest Benin' },
      { prompt: '2. Oba Ewuare’s 9 Gates & Oil Lamps', answer: 'Golden Benin City' },
      { prompt: '3. Igun Street Beeswax & Clay Moulds', answer: 'Lost-Wax Brass Plaques' },
      { prompt: '4. 1485 Manillas → 1897 & Restitution', answer: 'Global Trade & Return' },
    ],
    finaleBQuestion:
      'How did the rainforest Kingdom of Benin build giant earthworks, a sacred royal court, and world-famous brass sculptures?',
    finaleBParas: [
      'Clever Edo builders cleared rainforest settlements and dug the monumental <strong>16,000 km Iya earthworks</strong>—the largest hand-dug earthworks in history—to mark towns and farm plots. Under <strong>Oba Ewuare’s</strong> 15th-century rule, Benin City grew into a well-planned capital with wide avenues lit by palm-oil lamps and bustling craft guilds.',
      'On <strong>Igun Street</strong>, royal casters used complex <strong>lost-wax brass</strong> casting to record Benin’s kings, Portuguese traders from <strong>1485</strong>, and powerful <strong>Queen Mother Idia</strong>, praised in <strong>1668 Dapper</strong> accounts. Although British forces looted thousands of treasures during the <strong>1897</strong> invasion, Edo casters still work on Igun Street and global museums are returning artefacts today.',
    ],
  },
  ks2_victorian_britain: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. Brunel, Railway Time & 1840 Penny Black', answer: 'Shrinking Britain' },
      { prompt: '2. Mill Scavengers, Trappers & 1842 Mines Act', answer: 'Working Children' },
      { prompt: '3. 1870–91 Board Schools, Slates & Three Rs', answer: 'Victorian Schools' },
      { prompt: '4. 1851 Crystal Palace, Swan’s Bulb & Piers', answer: 'Inventions & Leisure' },
    ],
    finaleBQuestion:
      'How did steam power, factory reform, compulsory schools, and new inventions transform childhood and daily life under Queen Victoria?',
    finaleBParas: [
      'Under Queen Victoria, steam power shrank distances across Britain through <strong>Brunel’s railways</strong>, standard Railway Time, and the cheap <strong>Penny Black</strong> stamp. At first, booming cotton mills and deep coal mines relied on exhausted <strong>mill & mine children</strong> until shocking reports and campaigners like <strong>Shaftesbury and Barnardo</strong> won protective laws like the 1842 Mines Act.',
      'From <strong>1870–1891</strong>, new <strong>Board Schools</strong> replaced dangerous child labour with slates, the Three Rs, and free classrooms for all children. Alongside marvels shown at the <strong>1851 Crystal Palace</strong>, electric light, and contrasting rich vs poor homes, faster railways let ordinary families enjoy <strong>seaside Bank Holidays</strong> for the first time.',
    ],
  },
  ks2_local_history_detective: {
    finaleATitle: 'Finale A • Evidence Decoder',
    finaleAPairs: [
      { prompt: '1. -chester, -ton, -by & 1880s OS Maps', answer: 'Map & Name Clues' },
      { prompt: '2. Tudor Jetties, Sash & V.R. Postboxes', answer: 'High Street Dates' },
      { prompt: '3. 1881 Census & 1862 School Logbooks', answer: 'Local Archive Lives' },
      { prompt: '4. 1917 CWGC, Oral History & Listing', answer: 'Memory & Heritage' },
    ],
    finaleBQuestion:
      'How can maps, buildings, archives, memorials, and living memories unlock the history on our own doorstep?',
    finaleBParas: [
      'Every British street carries centuries of clues waiting for local detectives to read. Old <strong>place-names</strong> ("-chester", "-ton", "-by") and detailed <strong>1880s OS maps</strong> reveal Roman forts, lost fields, and Victorian streets, while <strong>High Street</strong> features like Tudor oak jetties, Georgian sash windows, and royal <strong>postbox cyphers</strong> help date standing buildings.',
      'To discover the ordinary people who walked those streets, historians cross-check household jobs on <strong>Censuses</strong> with vivid <strong>School Logbooks</strong> and trace how <strong>canals and railways</strong> reshaped local work. Finally, reading names on local <strong>War Memorials</strong> and recording <strong>oral history</strong> interviews connects living community memories to national history.',
    ],
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&larr;/gi, '←')
    .replace(/&rarr;/gi, '→');
}

function stripTags(s) {
  return decodeHtmlEntities(String(s ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeInlineModelHtml(html) {
  let s = String(html || '').trim();
  if (!s) return '';
  const tokens = [];
  const keepTag = (tag) => {
    const idx = tokens.length;
    tokens.push(tag);
    return `__SAFE_TAG_${idx}__`;
  };
  s = s.replace(/<\/?(strong|em|b|i)\s*>/gi, (m) => keepTag(m.toLowerCase()));
  s = s.replace(/<br\s*\/?>/gi, () => keepTag('<br>'));
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s+([.,;:!?])/g, '$1');
  s = esc(s);
  s = s.replace(/__SAFE_TAG_(\d+)__/g, (_, i) => tokens[Number(i)] || '');
  return s.replace(/(?:\s*<br>\s*){3,}/g, '<br><br>').trim();
}

function splitIntoTwoParagraphs(rawText, highlightTerms = []) {
  const clean = stripTags(rawText);
  if (!clean) return [];
  // Protect common abbreviations before splitting sentences
  const protectedTxt = clean
    .replace(/\b(c|St|Mr|Mrs|Ms|Dr|Prof|Rev|vs)\./gi, '$1__DOT__')
    .replace(/\b(e\.g|i\.e)\./gi, (m) => m.replace(/\./g, '__DOT__'));
  const sentences = protectedTxt
    .split(/(?<=[.!?])\s+(?=[A-Z“"‘'\d])/)
    .map((s) => s.replace(/__DOT__/g, '.').trim())
    .filter(Boolean);

  let paras;
  if (sentences.length >= 3) {
    const mid = Math.ceil(sentences.length / 2);
    paras = [sentences.slice(0, mid).join(' '), sentences.slice(mid).join(' ')];
  } else if (sentences.length === 2 && clean.split(/\s+/).length >= 42) {
    paras = [sentences[0], sentences[1]];
  } else {
    paras = [clean];
  }

  // Safely highlight up to 4 key terms once each across paragraphs without nesting tags
  const terms = [...new Set((highlightTerms || []).map((t) => stripTags(t).replace(/\s*\([^)]*\)\s*/g, '').trim()))]
    .filter((t) => t.length >= 4)
    .sort((a, b) => b.length - a.length)
    .slice(0, 6);

  return paras.map((p) => {
    let out = p;
    let highlighted = 0;
    for (const term of terms) {
      if (highlighted >= 3) break;
      const escapedRegex = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?![^<]*>)\\b(${escapedRegex})\\b`, 'i');
      if (re.test(out)) {
        out = out.replace(re, '<strong>$1</strong>');
        highlighted++;
      }
    }
    return out;
  });
}

function renderParagraphCards(paragraphs, labels) {
  const clean = (paragraphs || []).map(sanitizeInlineModelHtml).filter(Boolean);
  if (!clean.length) return '';
  if (clean.length === 1) {
    return `<p class="wagoll-single-p">${clean[0]}</p>`;
  }
  return clean
    .map((p, idx) => {
      const lbl = (labels && labels[idx]) || `Paragraph ${idx + 1}`;
      return `
      <div class="wagoll-para">
        <div class="wagoll-para-tag">${esc(lbl)}</div>
        <p>${p}</p>
      </div>`;
    })
    .join('\n');
}

function parseEventYear(str) {
  const s = String(str || '');
  let m = s.match(/(\d[\d,]*)\s*(?:–|-)\s*\d[\d,]*\s*(BC|BCE)/i) || s.match(/(\d[\d,]*)\s*(BC|BCE)/i);
  if (m) return -Number(m[1].replace(/,/g, ''));
  m = s.match(/(?:AD|CE)\s*(\d[\d,]*)/i) || s.match(/(\d[\d,]*)\s*(?:AD|CE)/i);
  if (m) return Number(m[1].replace(/,/g, ''));
  m = s.match(/\b(1\d{3}|20\d{2}|[5-9]\d{2})\b/);
  if (m) return Number(m[1]);
  return null;
}

function getChronologyRanks(unitId, lessonId, events) {
  const key = `${unitId}/${lessonId}`;
  if (CHRONO_ORDER_OVERRIDES[key]) {
    return CHRONO_ORDER_OVERRIDES[key];
  }
  const years = events.map(parseEventYear);
  if (years.every((y) => y !== null) && new Set(years).size === events.length) {
    const sorted = [...years].sort((a, b) => a - b);
    return years.map((y) => sorted.indexOf(y) + 1);
  }
  throw new Error(`Missing CHRONO_ORDER_OVERRIDES entry for ${key} (years=${JSON.stringify(years)})`);
}

function parseSpineCentrefoldNodes(unitId) {
  const spPath = path.join(ROOT_DIR, 'public', 'units', unitId, 'pupil_workbook_spine.html');
  const sp = fs.readFileSync(spPath, 'utf8');
  const p89 = (sp.split('<!-- PAGE 8')[1] || '').split('<!-- PAGE 10')[0] || '';
  const matches = [
    ...p89.matchAll(
      /◂\s*([\s\S]*?)<\/div>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*>([\s\S]*?)<\/span>[\s\S]*?<div[^>]*>\s*([\s\S]*?)▸/gi,
    ),
  ];
  return matches.map((m, idx) => ({
    idx: idx + 1,
    page: idx < 3 ? 'p. 8' : 'p. 9',
    leftCue: stripTags(m[1]),
    dates: stripTags(m[2]),
    title: stripTags(m[3]),
    rightCue: stripTags(m[5]),
  }));
}

function wrapMarkSchemeHtml(unitMeta, docTitle, subtitle, accentHex, accentLightHex, accentBorderHex, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(docTitle)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, ${accentHex} 0%, #0f172a 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.80rem; font-weight: 800; color: ${accentHex}; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: ${accentLightHex}; color: ${accentHex}; border: 1px solid ${accentBorderHex}; padding: 1px 7px; border-radius: 4px; font-size: 0.71rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.90rem; color: #0f172a; margin-bottom: 7px; line-height: 1.40; }
    .clue-box { background: #fffbeb; border-left: 4px solid #b45309; padding: 8px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.46; margin-bottom: 8px; color: #1e293b; }
    .disc-box { background: #f0fdf4; border-left: 4px solid #047857; padding: 7px 11px; border-radius: 4px; font-size: 0.80rem; line-height: 1.45; margin-top: 8px; color: #064e3b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 7px; font-size: 0.86rem; line-height: 1.58; color: #0f172a; }
    .wagoll-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: ${accentHex}; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; letter-spacing: 0.03em; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid ${accentHex}; border-radius: 5px; padding: 8px 11px; margin: 0 0 9px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: ${accentHex}; margin-bottom: 4px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.58; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.79rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: ${accentHex}; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .banner, .clue-box, .disc-box, .wagoll-para, tr { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-header, .stem-line { break-after: avoid; page-break-after: avoid; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=${esc(unitMeta.id)}&view=lessons" style="color: ${accentHex}; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to ${esc(unitMeta.label)} Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Copy &amp; Answer Key</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.73rem; color: #64748b; text-align: center; line-height: 1.5;">
    The History Revision Hub &bull; ${esc(subtitle)} &bull; Independent Primary Curriculum Resource
  </footer>
</body>
</html>`;
}

// ============================================================================
// COPY A: ILLUSTRATED WORKBOOK TEACHER COPY (16-PAGE EDITION)
// ============================================================================
function buildIllustratedHtml(unitMeta, unitData, tasksData, stageAnswers) {
  const unitTitle = unitData.title || unitMeta.label;
  const lessons = unitData.lessons || [];
  const gf = GRAND_FINALE_KEYS[unitMeta.id];
  if (!gf) throw new Error(`Missing GRAND_FINALE_KEYS for ${unitMeta.id}`);

  let body = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fde68a; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched KS2 Teacher Copy &amp; WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.40rem;">
        ${esc(unitTitle)} — Illustrated Workbook Teacher Copy
      </h1>
      <div style="font-size: 0.88rem; color: #f8fafc;">
        Matches the 16-Page Illustrated Pupil Workbook Page-for-Page (Missions 01–06 pp. 3–14 &bull; Grand Finale p. 15)
      </div>
    </div>

    <div class="q-card" style="padding: 12px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Pages 1–2 &amp; 16 &bull; Teacher Overview</span>
        <span class="spec-pill">Key Stage 2 &bull; 6 Chronological Enquiries</span>
      </div>
      <div style="font-size: 0.84rem; line-height: 1.52; color: #334155;">
        <strong>How to Use This Teacher Copy:</strong> Each Mission below matches the printed double-page spread (e.g. pp. 3–4 for Mission 01). Task 5 Mission Challenges and the Page 15 Final Verdict are split into <strong>clearly spaced Year 5/6 model paragraphs</strong> with highlighted key vocabulary for live modelling or visualiser feedback.
      </div>
    </div>`;

  for (let idx = 0; idx < lessons.length; idx++) {
    const lesson = lessons[idx];
    const kl = tasksData.lessons[lesson.id];
    if (!kl || !kl.illustrated || !Array.isArray(kl.illustrated.tasks) || kl.illustrated.tasks.length < 5) {
      throw new Error(`Missing illustrated tasks for ${unitMeta.id}/${lesson.id}`);
    }
    const [t1, t2, t3, t4, t5] = kl.illustrated.tasks;
    const pLeft = 3 + idx * 2;
    const pRight = pLeft + 1;
    const eq = lesson.enquiry_question || lesson.inquiry_question || t5.prompt || '';
    const subTitle = stripTags(lesson.title || '').replace(/^(?:Enquiry|Mission)\s+\d+\s*[:–-]\s*/i, '');
    const classDisc =
      (lesson.teacher_notes && lesson.teacher_notes.objectives && lesson.teacher_notes.objectives[0]?.question) ||
      `What is the single most important clue from ${subTitle} to remember for our Page 15 Final Verdict?`;

    // Task 2 Chronology table (printed 4 cards + exact 1->4 rank)
    const ranks = getChronologyRanks(unitMeta.id, lesson.id, t2.events || []);
    const chronoRows = (t2.events || [])
      .map((ev, eIdx) => {
        const rank = ranks[eIdx];
        return `
        <tr>
          <td style="width: 64px; text-align: center; font-weight: 800; color: ${unitMeta.accentIll};">#${rank}</td>
          <td>${esc(stripTags(ev))}</td>
        </tr>`;
      })
      .join('\n');

    // Task 4 Thinking Heads (printed personas + expected contrast viewpoints)
    const personaRows = [0, 1]
      .map((pIdx) => {
        const pers = (t4.personas && t4.personas[pIdx]) || {};
        const vp = (t4.viewpoints && t4.viewpoints[pIdx]) || {};
        return `
        <tr>
          <td style="width: 28%; font-weight: 700;">${esc(stripTags(pers.name || `Person ${pIdx + 1}`))}</td>
          <td style="width: 30%; font-weight: 600;">${esc(stripTags(pers.prompt || ''))}</td>
          <td><strong>${esc(stripTags(vp.name || 'Model Viewpoint'))}:</strong> <em>&ldquo;${esc(stripTags(vp.text || ''))}&rdquo;</em></td>
        </tr>`;
      })
      .join('\n');

    const t1Paras = splitIntoTwoParagraphs(t1.modelAnswer, t1.wordBank);
    const t3Paras = splitIntoTwoParagraphs(t3.modelAnswer, t3.wordBank);
    const t5Paras = splitIntoTwoParagraphs(t5.modelAnswer, t5.wordBank);

    body += `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${pLeft}–${pRight}</span>
        <span class="spec-pill">Mission ${String(idx + 1).padStart(2, '0')} of 06 &bull; Illustrated Edition</span>
      </div>
      <div class="q-title">Mission ${String(idx + 1).padStart(2, '0')}: ${esc(subTitle)}</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Big Enquiry Question:</strong> ${esc(stripTags(eq))}
      </div>

      <div class="sub-q-block" style="margin-top: 0;">
        <div class="sub-q-header">
          <span>Page ${pLeft} &bull; Task 1: ${esc(stripTags(t1.title || 'Source Detective'))}</span>
          <span class="tariff-chip">${esc(stripTags(t1.badge || 'Source Detective'))}</span>
        </div>
        <div class="stem-line">${esc(stripTags(t1.prompt))}</div>
        ${t1.sourceCaption ? `<div style="font-size: 0.78rem; color: #475569; margin-bottom: 6px;"><strong>Source Printed:</strong> ${esc(stripTags(t1.sourceCaption))}</div>` : ''}
        <div class="model-box">
          <div class="wagoll-label">Expected Pupil Answer:</div>
          ${renderParagraphCards(t1Paras, ['Paragraph 1 — Source Observation', 'Paragraph 2 — Historical Meaning'])}
        </div>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pLeft} &bull; Task 2: Chronology Challenge (Order 1 &rarr; 4)</span>
          <span class="tariff-chip">Printed Grid Order Key</span>
        </div>
        <table class="level-table" style="margin-bottom: 7px;">
          <thead><tr><th>Order (1–4)</th><th>Printed Event Card (Top-Left &rarr; Bottom-Right)</th></tr></thead>
          <tbody>${chronoRows}</tbody>
        </table>
        <div class="clue-box" style="margin-bottom: 0;">
          <strong>Quick Explain Key (<em>&ldquo;${esc(stripTags(t2.quickExplainPrompt || 'Which event mattered most, and why?'))}&rdquo;</em>):</strong> ${esc(stripTags(t2.quickExplainAnswer || ''))}
        </div>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pRight} &bull; Task 3: ${esc(stripTags(t3.title || 'Historical Investigation'))}</span>
          <span class="tariff-chip">${esc(stripTags(t3.badge || 'Investigation'))}</span>
        </div>
        <div class="stem-line">${esc(stripTags(t3.prompt))}</div>
        <div class="model-box">
          <div class="wagoll-label">Expected Pupil Investigation Points:</div>
          ${renderParagraphCards(t3Paras, ['Paragraph 1 — Core Cause / Feature', 'Paragraph 2 — Historical Impact'])}
        </div>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pRight} &bull; Task 4: Thinking Heads (Two Viewpoints)</span>
          <span class="tariff-chip">Historical Perspectives</span>
        </div>
        <table class="level-table">
          <thead><tr><th>Printed Persona</th><th>Printed Prompt</th><th>Expected Contrast Viewpoint</th></tr></thead>
          <tbody>${personaRows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pRight} &bull; Task 5: Mission Challenge &bull; Big Enquiry Answer</span>
          <span class="tariff-chip">KS2 Model Paragraph</span>
        </div>
        <div class="stem-line">${esc(stripTags(t5.prompt))}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 7px;">
          <strong>Starter:</strong> &ldquo;${esc(stripTags(t5.starter || ''))}&rdquo; &nbsp;&bull;&nbsp; <strong>Word Bank:</strong> ${esc((t5.wordBank || []).join(' • '))}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Expected / Greater Depth WAGOLL:</div>
          ${renderParagraphCards(t5Paras, ['Paragraph 1 — Key Facts & Explanation', 'Paragraph 2 — Evidence & Wider Impact'])}
        </div>
        <div class="disc-box"><strong>Class Discussion:</strong> ${esc(stripTags(classDisc))}</div>
      </div>
    </div>`;
  }

  // Page 15 Grand Finale Key
  const finaleARows = gf.finaleAPairs
    .map(
      (p) => `
      <tr>
        <td style="width: 52%; font-weight: 700;">${esc(p.prompt)}</td>
        <td style="font-weight: 800; color: ${unitMeta.accentIll};">${esc(p.answer)}</td>
      </tr>`,
    )
    .join('\n');

  body += `
    <div class="q-card" style="border-color: ${unitMeta.accentIll};">
      <div class="page-pill-row">
        <span class="page-pill" style="background: ${unitMeta.accentIll};">Printed Workbook Page 15 &bull; Grand Finale Synoptic Key</span>
        <span class="spec-pill">Whole-Unit Review (Finale A &amp; Finale B)</span>
      </div>
      <div class="q-title">Page 15 ${esc(gf.finaleATitle)}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Printed Clue Pair</th><th>Verified Answer Bank Match</th></tr></thead>
        <tbody>${finaleARows}</tbody>
      </table>
      <div class="sub-q-header" style="margin-top: 4px;">
        <span>Page 15 &bull; Finale B: Whole-Unit Final Verdict</span>
        <span class="tariff-chip">2-Paragraph Synoptic WAGOLL</span>
      </div>
      <div class="stem-line">${esc(gf.finaleBQuestion)}</div>
      <div class="model-box">
        <div class="wagoll-label">Greater Depth Whole-Unit Verdict Model (2 Paragraphs):</div>
        ${renderParagraphCards(gf.finaleBParas, [
          'Paragraph 1 — Foundations, Turning Points & Key Evidence',
          'Paragraph 2 — Change Over Time & Lasting Legacy',
        ])}
      </div>
    </div>`;

  return wrapMarkSchemeHtml(
    unitMeta,
    `Teacher Copy — ${unitTitle} (Illustrated Workbook)`,
    `${unitTitle} • Illustrated Workbook Teacher Copy`,
    unitMeta.accentIll,
    '#fffbeb',
    '#fde68a',
    body,
  );
}

// ============================================================================
// COPY B: STRUCTURED SPINE WORKBOOK TEACHER COPY (16-PAGE EDITION)
// ============================================================================
function buildSpineHtml(unitMeta, unitData, tasksData, stageAnswers) {
  const unitTitle = unitData.title || unitMeta.label;
  const lessons = unitData.lessons || [];
  const centrefoldNodes = parseSpineCentrefoldNodes(unitMeta.id);

  let body = `
    <div class="banner">
      <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #bae6fd; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched KS2 Teacher Copy &amp; WAGOLLs
      </div>
      <h1 style="margin: 5px 0 4px 0; font-size: 1.40rem;">
        ${esc(unitTitle)} — Structured Spine Workbook Teacher Copy
      </h1>
      <div style="font-size: 0.88rem; color: #f8fafc;">
        Matches the 16-Page B&amp;W Structured Spine Workbook Page-for-Page (Enquiries 1–3 pp. 2–7 &bull; Centrefold pp. 8–9 &bull; Enquiries 4–6 pp. 10–15 &bull; Assessment p. 16)
      </div>
    </div>

    <div class="q-card" style="padding: 12px 18px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Cover (p. 1) &amp; Outside Back Cover (p. 16)</span>
        <span class="spec-pill">KS3-Bridge Spine Edition &bull; 3-Stage Spine + Tasks 1–2</span>
      </div>
      <div style="font-size: 0.84rem; line-height: 1.52; color: #334155;">
        <strong>How to Use This Teacher Copy:</strong> Verso (left) tables match the printed <strong>3-Stage Spotlight Spine</strong> verbatim. Recto (right) boxes split Task 1 and Task 2 models into <strong>clearly spaced paragraphs</strong> incorporating the printed connectives and key spellings.
      </div>
    </div>`;

  const renderEnquiry = (idx) => {
    const lesson = lessons[idx];
    const kl = tasksData.lessons[lesson.id];
    if (!kl || !kl.spine || !Array.isArray(kl.spine.tasks) || kl.spine.tasks.length < 2) {
      throw new Error(`Missing spine tasks for ${unitMeta.id}/${lesson.id}`);
    }
    const [spT1, spT2] = kl.spine.tasks;
    const pVerso = idx < 3 ? 2 + idx * 2 : 10 + (idx - 3) * 2;
    const pRecto = pVerso + 1;
    const eq = lesson.enquiry_question || lesson.inquiry_question || spT2.question || '';
    const subTitle = stripTags(lesson.title || '').replace(/^(?:Enquiry|Mission)\s+\d+\s*[:–-]\s*/i, '');
    const classDisc =
      (lesson.teacher_notes && lesson.teacher_notes.objectives && lesson.teacher_notes.objectives[0]?.question) ||
      `Which piece of evidence from ${subTitle} best proves your Task 2 answer?`;

    const saArr = (stageAnswers.lessons && stageAnswers.lessons[lesson.id]) || [];
    const wbStages = lesson.workbook_stages || [];
    const stageRows = [0, 1, 2]
      .map((sIdx) => {
        const wbs = wbStages[sIdx] || {};
        const cribObj = saArr[sIdx] || {};
        const bullets = (cribObj.passage || []).map((p) => `<li>${esc(stripTags(p.bullet))}</li>`).join('');
        const qText = wbs.questionHeading || wbs.question || wbs.title || '';
        const dateBadge = wbs.date || wbs.theme || '';
        return `
          <tr>
            <td style="width: 112px; font-weight: 800;">Stage ${sIdx + 1}<div style="font-size: 0.72rem; color: #475569; font-weight: 600;">${esc(stripTags(dateBadge))}</div></td>
            <td style="width: 34%; font-weight: 700;">${esc(stripTags(qText))}</td>
            <td><ul style="margin: 0; padding-left: 16px;">${bullets}</ul></td>
          </tr>`;
      })
      .join('\n');

    const t1Paras = splitIntoTwoParagraphs(spT1.modelAnswer, spT1.keyTerms);
    const t2Paras = splitIntoTwoParagraphs(spT2.modelAnswer, spT2.keyTerms);

    return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook pp. ${pVerso}–${pRecto}</span>
        <span class="spec-pill">Enquiry ${idx + 1} of 6 &bull; Structured Spine Edition</span>
      </div>
      <div class="q-title">Enquiry ${idx + 1}: ${esc(subTitle)}</div>
      <div style="font-size: 0.85rem; color: #334155; margin-bottom: 10px;">
        <strong>Big Enquiry Question (Pages ${pVerso}–${pRecto}):</strong> ${esc(stripTags(eq))}
      </div>

      <div class="sub-q-block" style="margin-top: 0;">
        <div class="sub-q-header">
          <span>Page ${pVerso} &bull; 3-Stage Spotlight Spine — Teacher Factual Crib Sheet</span>
          <span class="tariff-chip">1-to-1 Stage Notes Key</span>
        </div>
        <table class="level-table">
          <thead><tr><th>Stage</th><th>Printed Stage Question</th><th>Expected Pupil Notes &amp; Facts</th></tr></thead>
          <tbody>${stageRows}</tbody>
        </table>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pRecto} &bull; ${esc(stripTags(spT1.title || 'Task 1: Focused Historian Paragraph'))}</span>
          <span class="tariff-chip">${esc(stripTags(spT1.badge || 'TASK 1'))}</span>
        </div>
        <div class="stem-line">${esc(stripTags(spT1.question))}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 7px;">
          <strong>Connectives:</strong> ${esc(stripTags(spT1.connectives))} &nbsp;&bull;&nbsp; <strong>Key Terms:</strong> ${esc((spT1.keyTerms || []).join(' • '))}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Model Response:</div>
          ${renderParagraphCards(t1Paras, ['Paragraph 1 — Key Facts & Mechanism', 'Paragraph 2 — Development & Detail'])}
        </div>
      </div>

      <div class="sub-q-block">
        <div class="sub-q-header">
          <span>Page ${pRecto} &bull; ${esc(stripTags(spT2.title || 'Task 2: Big Enquiry Paragraph'))}</span>
          <span class="tariff-chip">${esc(stripTags(spT2.badge || 'BIG ENQUIRY PARAGRAPH'))}</span>
        </div>
        <div class="stem-line">${esc(stripTags(spT2.question))}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 7px;">
          <strong>Connectives:</strong> ${esc(stripTags(spT2.connectives))} &nbsp;&bull;&nbsp; <strong>Key Terms:</strong> ${esc((spT2.keyTerms || []).join(' • '))}
        </div>
        <div class="model-box">
          <div class="wagoll-label">Expected / Greater Depth WAGOLL:</div>
          ${renderParagraphCards(t2Paras, ['Paragraph 1 — Core Explanation & Evidence', 'Paragraph 2 — Consequence & Turning Point'])}
        </div>
        <div class="disc-box"><strong>Class Discussion:</strong> ${esc(stripTags(classDisc))}</div>
      </div>
    </div>`;
  };

  for (let i = 0; i < 3; i++) {
    body += renderEnquiry(i);
  }

  // Centrefold Pages 8–9 Mind-Map Key
  const cfRows = (centrefoldNodes.length === 6 ? centrefoldNodes : lessons.map((l, i) => ({
    idx: i + 1,
    page: i < 3 ? 'p. 8' : 'p. 9',
    dates: '',
    title: stripTags(l.title || ''),
    leftCue: 'Context & Causes',
    rightCue: 'Impact & Legacy',
  })))
    .map((n, idx) => {
      const lesson = lessons[idx];
      const saArr = (stageAnswers.lessons && stageAnswers.lessons[lesson.id]) || [];
      const anchorFact = stripTags(saArr[0]?.passage?.[0]?.bullet || '');
      return `
      <tr>
        <td style="width: 68px; font-weight: 800; white-space: nowrap;">${esc(n.page)} #${n.idx}</td>
        <td style="width: 28%; font-weight: 700;">${esc(n.title)}<div style="font-size: 0.72rem; color: #475569; font-weight: 600;">${esc(n.dates)}</div></td>
        <td style="width: 28%; font-size: 0.77rem;"><strong>&#9666;</strong> ${esc(n.leftCue)}<br><strong>&#9656;</strong> ${esc(n.rightCue)}</td>
        <td>${esc(anchorFact)}</td>
      </tr>`;
    })
    .join('\n');

  body += `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Workbook Pages 8–9 &bull; Centrefold Mind-Map Teacher Key</span>
        <span class="spec-pill">6-Node Chronological Spine</span>
      </div>
      <div class="q-title">Pages 8–9 Centrefold Mind-Map Spine &amp; Anchor Facts</div>
      <table class="level-table">
        <thead><tr><th>Node</th><th>Mind-Map Pill</th><th>Left &amp; Right Branch Cues</th><th>Core Anchor Recall Point</th></tr></thead>
        <tbody>${cfRows}</tbody>
      </table>
    </div>`;

  for (let i = 3; i < 6; i++) {
    body += renderEnquiry(i);
  }

  // Page 16 Assessment Guide
  body += `
    <div class="q-card" style="border-color: #334155;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Page 16 &bull; Back Cover Assessment Guide</span>
        <span class="spec-pill">5-Band KS2 Progress Scale (Emerging &rarr; Greater Depth)</span>
      </div>
      <div class="q-title">Page 16 Assessment Descriptors &amp; Teacher Marking Checkpoints</div>
      <table class="level-table">
        <thead><tr><th>Band</th><th>Short Code</th><th>What to Look For in Pupils&rsquo; Task 1 &amp; Task 2 Writing</th></tr></thead>
        <tbody>
          <tr><td><strong>Emerging</strong></td><td>Em</td><td>Recalls key words and dates; writes clear simple sentences using the printed starter stems.</td></tr>
          <tr><td><strong>Emerging+</strong></td><td>Em+</td><td>Describes historical events accurately using key terms and factual details from the 3-Stage Spine.</td></tr>
          <tr><td><strong>Expected</strong></td><td>Ex</td><td>Writes two clear paragraphs explaining why events happened with accurate dates and evidence.</td></tr>
          <tr><td><strong>Expected+</strong></td><td>Ex+</td><td>Connects causes and consequences smoothly; compares different historical experiences across sources.</td></tr>
          <tr><td><strong>Greater Depth</strong></td><td>GD</td><td>Writes fluent, independent historical explanations weaving precise evidence across the whole unit.</td></tr>
        </tbody>
      </table>
    </div>`;

  return wrapMarkSchemeHtml(
    unitMeta,
    `Teacher Copy — ${unitTitle} (Structured Spine Workbook)`,
    `${unitTitle} • Structured Spine Workbook Teacher Copy`,
    unitMeta.accentSpine,
    '#eff6ff',
    '#bfdbfe',
    body,
  );
}

async function compilePdf(browser, htmlPath, pdfPath, label) {
  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  const pdfBuf = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    timeout: 120000,
  });
  await page.close();

  const tmpPdf = `${pdfPath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPdf, pdfBuf);
  try { fs.unlinkSync(pdfPath); } catch (_) {}
  fs.renameSync(tmpPdf, pdfPath);

  const szMiB = fs.statSync(pdfPath).size / (1024 * 1024);
  if (szMiB >= 18) {
    throw new Error(`❌ ${label} PDF exceeded 18 MiB (${szMiB.toFixed(2)} MiB)!`);
  }
  console.log(`✅ Compiled ${label} (${szMiB.toFixed(2)} MiB) -> ${pdfPath}`);
}

async function run() {
  const argFilters = process.argv.slice(2).filter(Boolean);
  const targetUnits = argFilters.length
    ? ALL_UNITS.filter((u) => argFilters.includes(u.id))
    : ALL_UNITS;

  if (!targetUnits.length) {
    throw new Error(`No matching KS2 units for args: ${argFilters.join(', ')}`);
  }

  fs.mkdirSync(PDFS_DIR, { recursive: true });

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

  try {
    for (const unitMeta of targetUnits) {
      const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${unitMeta.id}.json`), 'utf8'));
      const tasksData = JSON.parse(
        fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'ks2_workbook_tasks', `${unitMeta.id}.json`), 'utf8'),
      );
      const stageAnswers = JSON.parse(
        fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'stage_answers', `${unitMeta.id}.json`), 'utf8'),
      );

      const pubDir = path.join(ROOT_DIR, 'public', 'units', unitMeta.id);
      const unitDir = path.join(ROOT_DIR, 'units', unitMeta.id);
      fs.mkdirSync(pubDir, { recursive: true });
      fs.mkdirSync(unitDir, { recursive: true });

      const illHtml = buildIllustratedHtml(unitMeta, unitData, tasksData, stageAnswers);
      const spHtml = buildSpineHtml(unitMeta, unitData, tasksData, stageAnswers);

      const pubIllHtml = path.join(pubDir, 'workbook_markscheme_illustrated.html');
      const unitIllHtml = path.join(unitDir, 'workbook_markscheme_illustrated.html');
      const illPdf = path.join(PDFS_DIR, `${unitMeta.id}_pupil_workbook_markscheme.pdf`);

      const pubSpHtml = path.join(pubDir, 'workbook_markscheme_spine.html');
      const unitSpHtml = path.join(unitDir, 'workbook_markscheme_spine.html');
      const spPdf = path.join(PDFS_DIR, `${unitMeta.id}_pupil_workbook_spine_markscheme.pdf`);

      fs.writeFileSync(pubIllHtml, illHtml, 'utf8');
      fs.writeFileSync(unitIllHtml, illHtml, 'utf8');
      fs.writeFileSync(pubSpHtml, spHtml, 'utf8');
      fs.writeFileSync(unitSpHtml, spHtml, 'utf8');

      await compilePdf(browser, pubIllHtml, illPdf, `${unitMeta.id} Illustrated Teacher Copy`);
      await compilePdf(browser, pubSpHtml, spPdf, `${unitMeta.id} Spine Teacher Copy`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Fatal error in render_all_ks2_workbook_markschemes:', err);
    process.exit(1);
  });
}

module.exports = { run };
