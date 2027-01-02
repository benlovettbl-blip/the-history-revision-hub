/**
 * scripts/render_ocr_28page_master_textbooks.cjs
 *
 * CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY (J198)
 * 28-PAGE MASTER CLASSROOM TEXTBOOK COMPILER ENGINE
 *
 * Compiles all 4 OCR J198 Master Classroom Textbooks directly from live SSOT JSON:
 *   1. ocr_persian_empire      -> public/pdfs/ocr_persian_empire_textbook.pdf      (28 Pages)
 *   2. ocr_alexander           -> public/pdfs/ocr_alexander_textbook.pdf           (28 Pages)
 *   3. ocr_foundations_of_rome -> public/pdfs/ocr_foundations_of_rome_textbook.pdf (28 Pages)
 *   4. ocr_cleopatra           -> public/pdfs/ocr_cleopatra_textbook.pdf           (28 Pages)
 *
 * Enforces 100% of the GCSE 28-Page Master Classroom Textbook Publishing Standard:
 *   - Page 1:  Master Cover (Masthead, date pill, 82mm × 76mm uncropped hero plate + archival caption,
 *              2-paragraph HISTORICAL OVERVIEW, enlarged 2×6 12-Enquiry TOC with autoFitCoverEnquiries(),
 *              zero core concepts strip, zero double-headers, OCR Non-Endorsement Notice).
 *   - Page 2:  Inside Front Cover Course Specification & Disciplinary Directory (KT1–KT4 + 12 lessons,
 *              official OCR J198 specification anchors + Spread X • pp. Y–Z, autoFitInsideCoverDirectory()).
 *   - Page 3:  Master Chronological Milestone Spine (16 causal turning points, vertical line + node dots,
 *              zero Ref [X.Y] clutter tags, STRICTLY ZERO MAPS on Page 3, autoFitPage3Milestones()).
 *   - Pages 4–27: 12 Double-Page Pure Narrative Spreads (100% verbatim narrative_blocks from data/<unit>.json,
 *              Lora >= 11.5pt, line-height >= 1.58, 2 balanced columns, zero primary sources, zero vocab boxes,
 *              zero exam rubrics, zero in-prose [1.3] pills, zero §/Δ symbols).
 *   - Page 28: 60-Question Master Knowledge Retrieval Quiz (6 cards × 10 Qs, pp. X–Y • Ref [A.1]–[B.5],
 *              Partner Quiz / Solo Practice banner, zero answers printed).
 *   - Automated Gates: audit_page_budget.cjs (0px overflow, <= 25px footer gap), pdf-parse (numpages === 28),
 *              and 60/60 verbatim narrative block verification.
 *
 * Usage:
 *   node scripts/render_ocr_28page_master_textbooks.cjs [all | ocr_persian_empire | ocr_alexander | ocr_foundations_of_rome | ocr_cleopatra]
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget } = require('./audit_page_budget.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const SHOTS_ROOT = path.join(ROOT, 'scratch', 'qa_shots_ocr_textbooks');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const OCR_TEXTBOOK_CONFIGS = {
  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    specFile: 'ocr_j198_persian_empire.json',
    paperBadge: 'CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY • J198/01 SECTION A',
    specPill: 'OCR J198/01 Period Study • 559–465 BC',
    title: 'The Persian Empire',
    subtitle: '559–465 BC • Cyrus the Great • Cambyses II • Darius I • Xerxes I & Greece',
    dateRange: '559–465 BC',
    overviewTag: 'IMPERIAL KINGSHIP, TOLERANCE & WAR',
    navy: '#0f172a',
    accent: '#0369a1',
    terracotta: '#9a3412',
    goldDark: '#92400e',
    heroImage: '/images/ocr_ancient/persia_bisitun_relief_darius.jpg',
    heroAlt: 'Limestone rock relief and trilingual cuneiform inscription of Darius I at Mount Bisitun (c. 520 BC)',
    heroCaption:
      'Plate I: Trilingual rock relief of King Darius I at Mount Bisitun, Iran (c. 520 BC), depicting Darius beneath the winged emblem of Ahuramazda facing nine bound rebel rulers.',
    overviewParas: [
      'Between 559 and 465 BC, the Achaemenid kings forged the largest empire the ancient Near East had ever seen. Rising from highland Persis, Cyrus the Great toppled Media, Lydia, and Babylon by pairing swift cavalry campaigns with calculated respect for local gods, priesthoods, and royal customs. His son Cambyses II extended Persian rule down the Nile into Egypt, before the succession crisis of 522 BC brought Darius I to the throne and reshaped the realm through satrapies, royal roads, coinage, and monumental palaces at Susa and Persepolis.',
      'Expansion toward the Aegean drew Persia into a generation of conflict with the Greek city-states. From the Ionian Revolt and the burning of Sardis to Datis’ landing at Marathon and Xerxes’ grand expedition across the Hellespont in 480 BC, imperial ambition collided with fractured Greek resistance at Thermopylae, Salamis, and Plataea. This 28-page classroom textbook presents an unbroken narrative across all twelve enquiries.',
    ],
    kts: [
      { num: 1, code: 'KT 1', title: 'The Rise of the Persian Empire under Cyrus the Great (559–530 BC)', lessonIndices: [0, 1, 2] },
      { num: 2, code: 'KT 2', title: 'Cambyses II, Smerdis and the Accession of Darius (530–522 BC)', lessonIndices: [3, 4, 5] },
      { num: 3, code: 'KT 3', title: 'The Reign of Darius the Great (522–486 BC)', lessonIndices: [6, 7, 8] },
      { num: 4, code: 'KT 4', title: 'Xerxes I and the Greeks (486–465 BC)', lessonIndices: [9, 10, 11] },
    ],
  },

  ocr_alexander: {
    unitId: 'ocr_alexander',
    specFile: 'ocr_j198_alexander.json',
    paperBadge: 'CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY • J198/01 SECTION D',
    specPill: 'OCR J198/01 Greek Depth Study • 356–323 BC',
    title: 'Alexander the Great',
    subtitle: '356–323 BC • Macedon • Granicus to Gaugamela • Bactria & India • Babylon',
    dateRange: '356–323 BC',
    overviewTag: 'MACEDONIAN KINGSHIP, CONQUEST & MUTINY',
    navy: '#172554',
    accent: '#1d4ed8',
    terracotta: '#991b1b',
    goldDark: '#92400e',
    heroImage: '/images/ocr_ancient/alexander_cover_mosaic.jpg',
    heroAlt: 'The Alexander Mosaic from the House of the Faun, Pompeii, showing Alexander charging Darius III',
    heroCaption:
      'Plate I: Roman floor mosaic from the House of the Faun, Pompeii (c. 100 BC; National Archaeological Museum, Naples), depicting Alexander on Bucephalus charging King Darius III.',
    overviewParas: [
      'Born at Pella in 356 BC to King Philip II and Queen Olympias, Alexander inherited the reformed Macedonian phalanx, Companion cavalry, and a planned campaign against Achaemenid Persia. Within thirteen years of his accession in 336 BC, he crossed the Hellespont, defeated Persian armies at the Granicus, Issus, and Gaugamela, captured Tyre after a seven-month siege, was hailed as son of Ammon at Siwa, and marched into Babylon, Susa, and Persepolis.',
      'Yet military triumph bred bitter strain inside his own court. As Alexander pushed into Bactria, Sogdiana, and the Indus valley against King Porus, Persian court dress, proskynesis, the killings of Philotas, Parmenion, and Cleitus, and the gruelling Gedrosian desert march alienated Macedonian veterans at the Hyphasis and Opis before his sudden death in Babylon in June 323 BC.',
    ],
    kts: [
      { num: 1, code: 'KT 1', title: 'Upbringing, Character, Beliefs and Philip’s Legacy (356–334 BC)', lessonIndices: [0, 1, 2] },
      { num: 2, code: 'KT 2', title: 'Asia Minor, Issus, Tyre, Egypt & Gaugamela (334–330 BC)', lessonIndices: [3, 4, 5] },
      { num: 3, code: 'KT 3', title: 'Eastern Satrapies, Proskynesis and India (330–325 BC)', lessonIndices: [6, 7, 8] },
      { num: 4, code: 'KT 4', title: 'Gedrosia, Susa, Opis and Death in Babylon (325–323 BC)', lessonIndices: [9, 10, 11] },
    ],
  },

  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    specFile: 'ocr_j198_foundations_of_rome.json',
    paperBadge: 'CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY • J198/02 SECTION A',
    specPill: 'OCR J198/02 Longer Period Study • 753–440 BC',
    title: 'The Foundations of Rome',
    subtitle: '753–440 BC • From Kingship to Republic • Etruscan Rule • Conflict of the Orders',
    dateRange: '753–440 BC',
    overviewTag: 'MYTH, KINGSHIP & REPUBLICAN STRUGGLE',
    navy: '#1c1917',
    accent: '#991b1b',
    terracotta: '#9a3412',
    goldDark: '#78350f',
    heroImage: '/images/ocr_ancient/rome_etruscan_spouses.jpg',
    heroAlt: 'Terracotta Sarcophagus of the Spouses from Cerveteri (c. 520 BC, National Etruscan Museum, Villa Giulia)',
    heroCaption:
      'Plate I: Painted terracotta Sarcophagus of the Spouses from Etruscan Caere / Cerveteri (c. 520 BC; Villa Giulia, Rome), reflecting central Italian elite culture during Rome’s regal era.',
    overviewParas: [
      'How did a cluster of Iron Age huts above the River Tiber grow into a self-governing Republic? Roman writers such as Livy and Dionysius of Halicarnassus traced Rome’s origins from Aeneas’ flight from Troy and Romulus’ foundation in 753 BC through Numa’s priesthoods, Tullus Hostilius’ destruction of Alba Longa, and the urban works, census classes, and walls of the Etruscan kings Tarquinius Priscus and Servius Tullius.',
      'The violent tyranny of Tarquinius Superbus and the outrage against Lucretia in 509 BC sparked the expulsion of the kings and the creation of two annual consuls. Surviving Lars Porsena, Lake Regillus, and Latin wars, the young Republic was reshaped from within by plebeian debt protests, the 494 BC First Secession to Mons Sacer, the tribunes of the plebs, the Decemvirate’s Twelve Tables, and the Valerio-Horatian laws of 449 BC.',
    ],
    kts: [
      { num: 1, code: 'KT 1', title: 'The Legendary Kings and Origins of Rome (753–616 BC)', lessonIndices: [0, 1, 2] },
      { num: 2, code: 'KT 2', title: 'The Etruscan Kings: Urban Growth, Reform and Tyranny (616–509 BC)', lessonIndices: [3, 4, 5] },
      { num: 3, code: 'KT 3', title: 'Birth and Survival of the Roman Republic (509–494 BC)', lessonIndices: [6, 7, 8] },
      { num: 4, code: 'KT 4', title: 'Secessions, Tribunes and the Twelve Tables (494–440 BC)', lessonIndices: [9, 10, 11] },
    ],
  },

  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    specFile: 'ocr_j198_cleopatra.json',
    paperBadge: 'CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY • J198/02 SECTION C',
    specPill: 'OCR J198/02 Roman Depth Study • 69–30 BC',
    title: 'Cleopatra: Rome and Egypt',
    subtitle: '69–30 BC • Ptolemaic Egypt • Julius Caesar • Mark Antony • Actium & Alexandria',
    dateRange: '69–30 BC',
    overviewTag: 'DYNASTIC POWER, DIPLOMACY & PROPAGANDA',
    navy: '#0f172a',
    accent: '#0f766e',
    terracotta: '#9a3412',
    goldDark: '#92400e',
    heroImage: '/images/ocr_ancient/cleo_dendera_relief.jpg',
    heroAlt: 'Temple of Hathor at Dendera relief plate depicting Cleopatra VII and Ptolemy XV Caesarion making offerings',
    heroCaption:
      'Plate I: Architectural relief record from the Temple of Hathor at Dendera (c. 44–30 BC; Lepsius plate), showing Queen Cleopatra VII and her son Ptolemy XV Caesarion as traditional Egyptian pharaohs.',
    overviewParas: [
      'Cleopatra VII ruled the wealthiest surviving Hellenistic kingdom in the Mediterranean under the growing shadow of Republican Rome. Inheriting heavy Roman debts from her father Ptolemy XII Auletes in 51 BC and driven out by her brother Ptolemy XIII’s court faction, she forged a daring political and personal alliance with Julius Caesar during the Alexandrian War, bore Ptolemy XV Caesarion, and resided in Rome until Caesar’s assassination on the Ides of March in 44 BC.',
      'Returning to Alexandria to secure Egypt’s grain, coinage, and religious cults as the New Isis, Cleopatra answered Roman triumvir Mark Antony’s summons to Tarsus in 41 BC. Their eastern settlements and the 34 BC Donations of Alexandria enabled Octavian to frame a Roman civil war as a foreign crusade against an eastern queen, culminating at the naval Battle of Actium in 31 BC and the fall of Alexandria in August 30 BC.',
    ],
    kts: [
      { num: 1, code: 'KT 1', title: 'Egypt, Ptolemy XII and Cleopatra’s Accession (69–47 BC)', lessonIndices: [0, 1, 2] },
      { num: 2, code: 'KT 2', title: 'Graeco-Egyptian Persona, Domestic Rule & Rome (51–30 BC)', lessonIndices: [3, 4, 5] },
      { num: 3, code: 'KT 3', title: 'Cleopatra and Mark Antony in the East (42–34 BC)', lessonIndices: [6, 7, 8] },
      { num: 4, code: 'KT 4', title: 'Propaganda, Actium and the Fall of Egypt (34–30 BC)', lessonIndices: [9, 10, 11] },
    ],
  },
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing textbook image asset: ${full}`);
  }
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function cleanLessonTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*(?:Enquiry)?\s*[:\-–—]\s*/i, '')
    .replace(/^Enquiry\s*\d+\s*[:\-–—]\s*/i, '')
    .replace(/^Lesson\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
    .trim();
}

function cleanBlockTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Stage\s*\d+|Act\s*[IVX\d]+|\[\d+\.\d+\])\s*[:\-–—\.]\s*/i, '')
    .trim();
}

function cleanProseHtml(rawHtml) {
  if (!rawHtml) return '';
  return String(rawHtml)
    .replace(/<span\s+class=["']para-ref["']>[\s\S]*?<\/span>\s*/gi, '')
    .replace(/(^|>|\s)\[\s*\d+\.\d+\s*\]\s*/g, '$1')
    .replace(/[§Δ]/g, '')
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .trim();
}

function extractParagraphs(block) {
  const cleaned = cleanProseHtml(block.content || block.text || '');
  const pMatches = cleaned.match(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  if (pMatches && pMatches.length > 0) {
    return pMatches
      .map((p) => p.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '').trim())
      .filter(Boolean);
  }
  return cleaned
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function countWords(str) {
  const t = stripTags(str);
  return t ? t.split(/\s+/).length : 0;
}

function stripMdBold(s) {
  return stripTags(String(s || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1'));
}

function buildSpecLessonBlurbs(specJson, unitLessons) {
  const kts = Array.isArray(specJson.sections)
    ? specJson.sections
    : Array.isArray(specJson.key_topics)
      ? specJson.key_topics
      : [];
  const blurbs = new Array(12).fill('');
  kts.forEach((kt, ktIdx) => {
    const subs = Array.isArray(kt.topics)
      ? kt.topics
      : Array.isArray(kt.subtopics)
        ? kt.subtopics
        : [];
    for (let i = 0; i < 3; i++) {
      const lIdx = ktIdx * 3 + i;
      const sub = subs[i];
      if (sub && Array.isArray(sub.points) && sub.points.length) {
        const cleanSubT = String(sub.title || '').replace(/^\d+(?:\.\d+)?\s*/, '').trim();
        const joined = sub.points.join(' • ');
        blurbs[lIdx] = `<strong>Specification Focus (${esc(cleanSubT)}):</strong> ${esc(joined)}.`;
      } else if (unitLessons[lIdx]) {
        blurbs[lIdx] = esc(stripTags(unitLessons[lIdx].subtitle || unitLessons[lIdx].enquiry || unitLessons[lIdx].enquiryQuestion || unitLessons[lIdx].enquiry_question || ''));
      }
    }
  });
  return blurbs;
}

function buildMilestones(timelineJson, unitLessons) {
  const events = Array.isArray(timelineJson.milestones)
    ? timelineJson.milestones
    : Array.isArray(timelineJson.events)
      ? timelineJson.events
      : Array.isArray(timelineJson)
        ? timelineJson
        : [];

  if (events.length >= 16) {
    const picked = [];
    for (let i = 0; i < 16; i++) {
      const idx = Math.min(events.length - 1, Math.round((i * (events.length - 1)) / 15));
      if (!picked.includes(events[idx])) picked.push(events[idx]);
    }
    while (picked.length < 16) {
      const next = events.find((e) => !picked.includes(e));
      if (!next) break;
      picked.push(next);
    }
    return picked.slice(0, 16).map((ev) => {
      const rawDesc = ev.turningPoint || ev.summary || ev.description || ev.impact || ev.catalyst || '';
      const cleanDesc = stripMdBold(rawDesc).replace(/\.\.+/g, '.').trim();
      return {
        date: String(ev.shortDate || ev.date || ev.year_display || ev.year || '').trim(),
        title: String(ev.title || ev.headline || '').replace(/\[\d+\.\d+\]/g, '').trim(),
        desc: cleanDesc,
      };
    });
  }

  // Fallback: derive 16 milestones from lessons (1–2 per lesson)
  const fallback = [];
  unitLessons.forEach((l, idx) => {
    const stages = Array.isArray(l.workbook_stages) ? l.workbook_stages : [];
    const picks = idx % 3 === 0 && stages.length >= 4 ? [stages[0], stages[3]] : [stages[1] || stages[0]];
    picks.filter(Boolean).forEach((st) => {
      fallback.push({
        date: String(st.date || st.dates || l.period || '').trim(),
        title: cleanBlockTitle(st.title || l.title),
        desc: stripTags(st.summary || st.question || ''),
      });
    });
  });
  return fallback.slice(0, 16);
}

function buildQuizCards(unitLessons) {
  // 6 cards × 10 recall questions (5 questions per lesson across Lessons 1–12 = 60 questions)
  const cards = [];
  for (let cardIdx = 0; cardIdx < 6; cardIdx++) {
    const lA = cardIdx * 2;
    const lB = lA + 1;
    const startPage = (lA + 1) * 2 + 2;
    const endPage = (lB + 1) * 2 + 3;
    const questions = [];

    for (const lIdx of [lA, lB]) {
      const lesson = unitLessons[lIdx] || {};
      const quizArr = Array.isArray(lesson.quiz) ? lesson.quiz : [];
      const chosen = [];
      // Pick 5 crisp recall questions evenly spaced across the 20-Q lesson bank
      const step = Math.max(1, Math.floor(quizArr.length / 5));
      for (let k = 0; k < quizArr.length && chosen.length < 5; k += step) {
        const q = stripTags(quizArr[k]?.question || '');
        if (q && q.length <= 135) chosen.push(q);
      }
      for (const qObj of quizArr) {
        if (chosen.length >= 5) break;
        const q = stripTags(qObj?.question || '');
        if (q && !chosen.includes(q)) chosen.push(q);
      }
      questions.push(...chosen.slice(0, 5));
    }

    cards.push({
      cardNum: cardIdx + 1,
      enqA: lA + 1,
      enqB: lB + 1,
      locator: `pp. ${startPage}–${endPage} • Ref [${lA + 1}.1]–[${lB + 1}.5]`,
      questions,
    });
  }
  return cards;
}

function buildTextbookHtml(cfg) {
  const unitJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${cfg.unitId}.json`), 'utf8'));
  const unitData = unitJson.data || unitJson;
  const lessons = unitData.lessons || [];
  if (lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in ${cfg.unitId}, found ${lessons.length}`);
  }

  const specJson = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'data', 'specifications', cfg.specFile), 'utf8')
  );
  const timelinePath = path.join(ROOT, 'data', 'timelines', `${cfg.unitId}.json`);
  const timelineJson = fs.existsSync(timelinePath)
    ? JSON.parse(fs.readFileSync(timelinePath, 'utf8'))
    : {};

  const coverImgB64 = getBase64Image(cfg.heroImage);
  const specBlurbs = buildSpecLessonBlurbs(specJson, lessons);
  const milestones = buildMilestones(timelineJson, lessons);
  const quizCards = buildQuizCards(lessons);

  // Page 1: 2×6 Enlarged 12-Enquiry Table of Contents Directory
  const coverTocHtml = lessons
    .map((l, idx) => {
      const enqNum = idx + 1;
      const ktNum = Math.floor(idx / 3) + 1;
      const ktSub = (idx % 3) + 1;
      const startP = enqNum * 2 + 2;
      const endP = startP + 1;
      const cleanT = cleanLessonTitle(l.title);
      const eq = stripTags(l.enquiry || l.enquiryQuestion || l.enquiry_question || l.inquiry_question || l.subtitle || '');
      return `
        <div class="cover-enq-card">
          <div class="cec-top">
            <span class="cec-code">KT ${ktNum}.${ktSub}</span>
            <span class="cec-pages">pp. ${startP}&ndash;${endP}</span>
          </div>
          <div class="cec-title">${esc(cleanT)}</div>
          <div class="cec-eq">${esc(eq)}</div>
        </div>`;
    })
    .join('\n');

  // Page 2: Inside Front Cover Course Specification & Disciplinary Directory
  const insideCoverHtml = cfg.kts
    .map((kt) => {
      const rows = kt.lessonIndices
        .map((lIdx, subIdx) => {
          const lesson = lessons[lIdx];
          const spreadNum = lIdx + 1;
          const pStart = spreadNum * 2 + 2;
          const pEnd = pStart + 1;
          const cleanT = cleanLessonTitle(lesson.title);
          return `
            <div class="inside-spec-row">
              <div class="isr-header">
                <div class="isr-left">
                  <span class="isr-code">KT ${kt.num}.${subIdx + 1}</span>
                  <span class="isr-question">${esc(cleanT)}</span>
                </div>
                <span class="isr-pages">Spread ${spreadNum} &bull; pp. ${pStart}&ndash;${pEnd}</span>
              </div>
              <p class="isr-blurb">${specBlurbs[lIdx]}</p>
            </div>`;
        })
        .join('\n');

      return `
        <div class="inside-kt-group">
          <div class="inside-kt-header">
            <span class="ikt-badge">${esc(kt.code)}</span>
            <span class="ikt-title">${esc(kt.title)}</span>
          </div>
          <div class="inside-kt-rows">
            ${rows}
          </div>
        </div>`;
    })
    .join('\n');

  // Page 3: Master Chronological Milestone Spine (Zero Maps Standard, Zero Ref [X.Y] clutter)
  const milestoneItemsHtml = milestones
    .map(
      (m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${esc(m.date)}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row">
            <span class="spine-title">${esc(m.title)}</span>
          </div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`
    )
    .join('\n');

  // Pages 4–27: 12 Double-Page Pure Narrative Spreads
  let spreadsHtml = '';
  lessons.forEach((lesson, idx) => {
    const enqNum = idx + 1;
    const ktNum = Math.floor(idx / 3) + 1;
    const ktSub = (idx % 3) + 1;
    const ktMeta = cfg.kts[ktNum - 1];
    const versoPage = enqNum * 2 + 2;
    const rectoPage = versoPage + 1;
    const cleanT = cleanLessonTitle(lesson.title);
    const eq = stripTags(lesson.enquiry || lesson.enquiryQuestion || lesson.enquiry_question || lesson.inquiry_question || lesson.subtitle || '');
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];

    // Choose [0,1] + [2,3,4] vs [0,1,2] + [3,4] to balance word volume cleanly across Verso & Recto
    // Verso has a slightly taller Enquiry Banner, so 2 blocks (~255w) on Verso + 3 blocks (~375w) on Recto
    // balances column heights closely; if Blocks 0+1+2 are unusually short vs 3+4, check word ratio.
    const w01 = countWords((blocks[0]?.content || blocks[0]?.text || '') + ' ' + (blocks[1]?.content || blocks[1]?.text || ''));
    const w234 = countWords(
      (blocks[2]?.content || blocks[2]?.text || '') +
        ' ' +
        (blocks[3]?.content || blocks[3]?.text || '') +
        ' ' +
        (blocks[4]?.content || blocks[4]?.text || '')
    );
    const w012 = w01 + countWords(blocks[2]?.content || blocks[2]?.text || '');
    const w34 = countWords((blocks[3]?.content || blocks[3]?.text || '') + ' ' + (blocks[4]?.content || blocks[4]?.text || ''));

    // Target Verso ~42-48% of words (accounting for Verso title banner)
    const splitAfter = Math.abs(w01 / (w01 + w234) - 0.44) <= Math.abs(w012 / (w012 + w34) - 0.44) ? 2 : 3;
    const versoBlocks = blocks.slice(0, splitAfter);
    const rectoBlocks = blocks.slice(splitAfter);

    const cdStages = Array.isArray(lesson.causal_domino_spine?.stages) ? lesson.causal_domino_spine.stages : [];
    const renderBlock = (blk, bIdx) => {
      const st = stages[bIdx] || {};
      const dateStr = String(blk.dates || blk.date || st.date || st.dates || '').trim();
      const bTitle = cleanBlockTitle(blk.title || st.title || `Section ${bIdx + 1}`);
      const paras = extractParagraphs(blk);
      const rawQ = st.question || (cdStages[bIdx] && cdStages[bIdx].question) || blk.question || '';
      const cleanQ = stripTags(rawQ).replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      const qHtml = cleanQ
        ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(cleanQ)}</span></div>`
        : '';
      return `
        <section class="narrative-block">
          <div class="block-header">
            <span class="block-ref">[${enqNum}.${bIdx + 1}]</span>
            ${dateStr ? `<span class="block-date">${esc(dateStr)}</span>` : ''}
            <h2 class="block-title">${esc(bTitle)}</h2>
          </div>
          ${paras.map((p) => `<p class="prose-p">${p}</p>`).join('\n')}
          ${qHtml}
        </section>`;
    };

    const versoBlocksHtml = versoBlocks.map((b, i) => renderBlock(b, i)).join('\n');
    const rectoBlocksHtml = rectoBlocks.map((b, i) => renderBlock(b, splitAfter + i)).join('\n');

    const lastStage = stages[stages.length - 1] || {};
    const decisiveMechanism =
      stripTags(lesson.key_takeaway || lesson.decisive_mechanism || lastStage.summary || lesson.subtitle || eq);

    spreadsHtml += `
    <div class="a4-page verso textbook-page" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span>HISTORYSTEP &bull; ${esc(cfg.title.toUpperCase())}</span>
        <span>KT ${ktNum}.${ktSub} &bull; ENQUIRY ${String(enqNum).padStart(2, '0')} PART I</span>
      </header>

      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${esc(ktMeta.code)} &bull; ENQUIRY ${String(enqNum).padStart(2, '0')} (KT ${ktNum}.${ktSub})</span>
          <span class="enquiry-subtitle-tag">${esc(cfg.dateRange)} &bull; Part I: Origins &amp; Context</span>
        </div>
        <h1 class="enquiry-main-title">${esc(cleanT)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(eq)}</span>
        </div>
      </div>

      <main class="page-prose-body">
        <div class="prose-two-column">
          ${versoBlocksHtml}
        </div>
      </main>

      <footer class="page-running-footer">
        <span>HistoryStep &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)}) &bull; Spread ${enqNum} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span>${esc(cfg.paperBadge)}</span>
        <span>KT ${ktNum}.${ktSub} &bull; ENQUIRY ${String(enqNum).padStart(2, '0')} PART II</span>
      </header>

      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">KT ${ktNum}.${ktSub} PART II: CONTINUED (STAGES 3&ndash;5)</span>
          <span class="recto-subhead">${esc(cleanT)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(decisiveMechanism)}</span>
        </div>
      </div>

      <main class="page-prose-body">
        <div class="prose-two-column">
          ${rectoBlocksHtml}
        </div>
      </main>

      <footer class="page-running-footer">
        <span>HistoryStep &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)}) &bull; Spread ${enqNum} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  // Page 28: 60-Question Master Knowledge Retrieval Quiz
  let qCounter = 1;
  const quizCardsHtml = quizCards
    .map((c) => {
      const itemsHtml = c.questions
        .map((q) => {
          const n = qCounter++;
          return `
            <li class="quiz-q-item">
              <span class="q-num">${n}.</span>
              <span class="q-text">${esc(q)}</span>
            </li>`;
        })
        .join('\n');
      return `
        <div class="quiz-card">
          <div class="quiz-card-head">
            <span class="quiz-card-title">ENQUIRIES ${c.enqA} &amp; ${c.enqB}</span>
            <span class="quiz-card-range">${esc(c.locator)}</span>
          </div>
          <ul class="quiz-card-list">
            ${itemsHtml}
          </ul>
        </div>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(cfg.title)} (${esc(cfg.dateRange)}) — 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <style>
    :root {
      --tb-navy: ${cfg.navy};
      --tb-accent: ${cfg.accent};
      --tb-terracotta: ${cfg.terracotta};
      --tb-gold: ${cfg.goldDark};
      --tb-ink: #0f172a;
      --font-display: 'Cinzel', Georgia, serif;
      --font-body: 'Lora', Georgia, serif;
      --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    html, body {
      width: 210mm;
      background: #e2e8f0;
      color: var(--tb-ink);
      font-family: var(--font-body);
      font-size: 11.5pt;
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .a4-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      position: relative;
      background: #ffffff;
      padding: 10mm 14mm 8.5mm 14mm;
      margin: 0 auto 8mm auto;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }

    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }

    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { margin: 0 !important; box-shadow: none !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }

    .page-running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      border-bottom: 1.5px solid var(--tb-navy);
      padding-bottom: 1.6mm;
      margin-bottom: 2.2mm;
      font-family: var(--font-sans);
      font-size: 6.1pt;
      font-weight: 800;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.03em;
      flex-shrink: 0;
    }
    .page-running-header span {
      white-space: nowrap;
    }

    .page-running-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #cbd5e1;
      padding-top: 1.4mm;
      margin-top: 1.5mm;
      font-family: var(--font-sans);
      font-size: 6.5pt;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }

    .page-num {
      font-weight: 900;
      color: var(--tb-navy);
      font-size: 7.4pt;
    }

    /* PAGE 1: MASTER FRONT COVER */
    .front-cover {
      background: linear-gradient(155deg, #0b1329 0%, var(--tb-navy) 55%, #1e293b 100%);
      color: #ffffff;
      padding: 9.5mm 14mm 8mm 14mm !important;
    }

    .cover-top-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.22);
      padding-bottom: 1.5mm;
      font-family: var(--font-sans);
      flex-shrink: 0;
    }

    .masthead-title {
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #ffffff;
    }

    .masthead-badge {
      background: rgba(255, 255, 255, 0.14);
      color: #f8fafc;
      font-size: 7.5pt;
      font-weight: 800;
      padding: 1.5px 6px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .cover-title-group {
      text-align: center;
      padding: 1.4mm 0 1.2mm 0;
      flex-shrink: 0;
    }

    .cover-spec-pill {
      display: inline-block;
      background: rgba(255, 255, 255, 0.15);
      color: #e2e8f0;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 1.5px 9px;
      border-radius: 12px;
      margin-bottom: 1mm;
      text-transform: uppercase;
    }

    .cover-title-group h1 {
      font-family: var(--font-display);
      font-size: 19.5pt;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: 0.03em;
      line-height: 1.08;
      text-transform: uppercase;
      margin-bottom: 0.8mm;
    }

    .cover-title-group p {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.6pt;
      color: #cbd5e1;
    }

    /* Side-by-side 82mm × 76mm Hero Plate + 2-Paragraph Historical Overview */
    .cover-hero-overview-row {
      display: grid;
      grid-template-columns: 82mm 1fr;
      gap: 4mm;
      align-items: stretch;
      margin-bottom: 2.5mm;
      flex-shrink: 0;
    }

    .cover-hero-artwork-frame {
      width: 82mm;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 4px;
      overflow: hidden;
      background: #020617;
      display: flex;
      flex-direction: column;
    }

    .cover-hero-img-box {
      width: 82mm;
      height: 58mm;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.8mm;
      background: #020617;
    }

    .cover-hero-img-box img.archival-image {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }

    .cover-hero-caption {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.18;
      color: #cbd5e1;
      background: #090f1f;
      padding: 1.5mm 2.2mm;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
    }

    .cover-synopsis-card {
      background: #fdfbf7;
      color: #0f172a;
      border-left: 4px solid var(--tb-accent);
      border-radius: 4px;
      padding: 2.4mm 3.4mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-synopsis-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 1mm;
      margin-bottom: 1.2mm;
      flex-shrink: 0;
    }

    .cover-synopsis-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .cover-synopsis-tag {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      letter-spacing: 0.03em;
    }

    .cover-synopsis-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      gap: 1.2mm;
    }

    .cover-synopsis-body p {
      font-family: var(--font-body);
      font-size: 7.6pt;
      line-height: 1.3;
      color: #1e293b;
      text-align: justify;
    }

    /* Enlarged 2×6 12-Enquiry Table of Contents Directory */
    .cover-toc-section {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .cover-toc-heading {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #e2e8f0;
      margin-bottom: 1.2mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }

    .cover-toc-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(6, 1fr);
      gap: 1.4mm 2.6mm;
    }

    .cover-enq-card {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-left: 3px solid #93c5fd;
      border-radius: 3px;
      padding: 1.2mm 2.2mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .cec-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 0.3mm;
    }

    .cec-code {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 900;
      color: #93c5fd;
      letter-spacing: 0.03em;
    }

    .cec-pages {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      color: #cbd5e1;
    }

    .cec-title {
      font-family: var(--font-sans);
      font-size: 7.6pt;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.13;
      margin-bottom: 0.3mm;
    }

    .cec-eq {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 7.5pt;
      color: #e2e8f0;
      line-height: 1.14;
    }

    .cover-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      padding-top: 1.2mm;
      margin-top: 1.4mm;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: #cbd5e1;
      letter-spacing: 0.01em;
      flex-shrink: 0;
    }

    /* PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY */
    .inside-cover-header-strip, .spine-header-strip {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 1.6mm;
      margin-bottom: 2.2mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-shrink: 0;
    }

    .ichs-title-group h2, .shs-title-group h2 {
      font-family: var(--font-display);
      font-size: 11.2pt;
      font-weight: 800;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .ichs-title-group p, .shs-title-group p {
      font-family: var(--font-sans);
      font-size: 6.6pt;
      color: var(--tb-terracotta);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-top: 1px;
    }

    .ichs-badge, .shs-badge {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .inside-cover-content {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 6px;
    }

    .inside-kt-header {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-navy);
      padding: 2px 8px;
      margin-bottom: 2.5px;
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .ikt-badge {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 900;
      color: var(--tb-navy);
      white-space: nowrap;
    }

    .ikt-title {
      font-family: var(--font-display);
      font-size: 8.2pt;
      font-weight: 800;
      color: var(--tb-navy);
    }

    .inside-kt-rows {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .inside-spec-row {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--tb-accent);
      padding: 3px 8px;
      border-radius: 2px;
    }

    .isr-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1px;
      gap: 6px;
    }

    .isr-left {
      display: flex;
      align-items: baseline;
      gap: 6px;
      min-width: 0;
    }

    .isr-code {
      font-family: var(--font-sans);
      font-size: 7.2pt;
      font-weight: 900;
      color: var(--tb-accent);
      white-space: nowrap;
    }

    .isr-question {
      font-family: var(--font-sans);
      font-size: 8.0pt;
      font-weight: 800;
      color: #0f172a;
    }

    .isr-pages {
      font-family: var(--font-sans);
      font-size: 6.6pt;
      font-weight: 700;
      color: #475569;
      white-space: nowrap;
    }

    .isr-blurb {
      font-family: var(--font-sans);
      font-size: 7.2pt;
      line-height: 1.26;
      color: #334155;
      margin: 0;
    }

    /* PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE (ZERO MAPS) */
    .spine-container {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4.5px;
      position: relative;
    }

    .spine-container::before {
      content: '';
      position: absolute;
      left: 22.8mm;
      top: 5px;
      bottom: 5px;
      width: 1.6px;
      background: #cbd5e1;
      z-index: 1;
    }

    .spine-item {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      position: relative;
      z-index: 2;
    }

    .spine-date-badge {
      width: 21mm;
      text-align: right;
      font-family: var(--font-sans);
      font-size: 7.0pt;
      font-weight: 900;
      color: var(--tb-terracotta);
      padding-top: 2px;
      flex-shrink: 0;
    }

    .spine-dot {
      width: 7px;
      height: 7px;
      background: #ffffff;
      border: 2px solid var(--tb-navy);
      border-radius: 50%;
      margin-top: 4px;
      flex-shrink: 0;
      box-shadow: 0 0 0 1.5px #ffffff;
    }

    .spine-content {
      flex: 1;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 2.5px solid var(--tb-navy);
      padding: 3px 8px;
      border-radius: 2px;
    }

    .spine-title {
      font-family: var(--font-sans);
      font-size: 8.0pt;
      font-weight: 800;
      color: #0f172a;
    }

    .spine-desc {
      font-family: var(--font-body);
      font-size: 7.4pt;
      line-height: 1.26;
      color: #334155;
      margin: 0;
    }

    /* PAGES 4–27: 12 PURE NARRATIVE SPREADS */
    .enquiry-title-banner, .recto-header-banner {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 2.2mm;
      margin-bottom: 3.2mm;
      flex-shrink: 0;
    }

    .enquiry-meta-row, .recto-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 1.2mm;
    }

    .enquiry-badge {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 900;
      color: var(--tb-navy);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .enquiry-subtitle-tag, .recto-part-tag {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .recto-subhead {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 700;
      color: #475569;
    }

    .enquiry-main-title {
      font-family: var(--font-display);
      font-size: 14.0pt;
      font-weight: 800;
      color: var(--tb-navy);
      line-height: 1.14;
      margin-bottom: 1.8mm;
    }

    .enquiry-question-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-accent);
      padding: 2mm 3.2mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .eq-badge {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-accent);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .eq-text {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--tb-navy);
      line-height: 1.25;
    }

    .recto-anchor-box {
      background: #fdfbf7;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--tb-gold);
      padding: 2mm 3.2mm;
      border-radius: 2px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .anchor-badge {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-gold);
      padding: 1.5px 5px;
      border-radius: 2px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .anchor-text {
      font-family: var(--font-body);
      font-style: italic;
      font-size: 8.6pt;
      color: #1e293b;
      line-height: 1.26;
    }

    .page-prose-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }

    .prose-two-column {
      column-count: 2;
      column-gap: 7.5mm;
      column-fill: balance;
      text-align: justify;
      hyphens: auto;
    }

    .spread-stage-q {
      break-inside: avoid;
      break-before: avoid;
      background: #f8fafc;
      border-left: 2.5px solid var(--tb-accent);
      padding: 3px 6.5px;
      margin: 4px 0 0 0;
      border-radius: 0 3px 3px 0;
      display: flex;
      align-items: baseline;
      gap: 5px;
      line-height: 1.24;
    }
    .spread-stage-q .sq-kicker {
      font-family: var(--font-sans);
      font-size: 6.0pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--tb-navy);
      background: #e0f2fe;
      padding: 1px 4px;
      border-radius: 2px;
      flex-shrink: 0;
    }
    .spread-stage-q .sq-text {
      font-family: var(--font-sans);
      font-size: 7.7pt;
      font-weight: 700;
      color: var(--tb-navy);
      line-height: 1.24;
      text-align: left;
    }

    .narrative-block {
      break-inside: auto;
      margin-bottom: 3.5mm;
    }

    .block-header {
      break-after: avoid;
      break-inside: avoid;
      display: flex;
      align-items: baseline;
      gap: 5px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 1.5px;
      margin-bottom: 2mm;
      flex-wrap: wrap;
    }

    .block-ref {
      font-family: var(--font-sans);
      font-size: 6.8pt;
      font-weight: 900;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 1px 4.5px;
      border-radius: 2px;
      white-space: nowrap;
    }

    .block-date {
      font-family: var(--font-sans);
      font-size: 6.6pt;
      font-weight: 800;
      color: var(--tb-terracotta);
      white-space: nowrap;
    }

    .block-title {
      font-family: var(--font-display);
      font-size: 8.6pt;
      font-weight: 800;
      color: var(--tb-navy);
      line-height: 1.15;
    }

    .prose-p {
      font-family: var(--font-body);
      font-size: 11.8pt;
      line-height: 1.60;
      color: var(--tb-ink);
      margin-bottom: 3mm;
      text-align: justify;
      hyphens: auto;
      orphans: 2;
      widows: 2;
    }

    /* PAGE 28: MASTER KNOWLEDGE RETRIEVAL QUIZ */
    .quiz-top-masthead {
      border-bottom: 2px solid var(--tb-navy);
      padding-bottom: 1.6mm;
      margin-bottom: 1.8mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-shrink: 0;
    }

    .qtm-title-group h2 {
      font-family: var(--font-display);
      font-size: 12.6pt;
      font-weight: 900;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .qtm-title-group p {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      color: var(--tb-terracotta);
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 1px;
    }

    .qtm-badge {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 800;
      color: #ffffff;
      background: var(--tb-navy);
      padding: 2px 7px;
      border-radius: 2px;
      text-transform: uppercase;
    }

    .quiz-instructions-banner {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3px solid var(--tb-accent);
      padding: 1.3mm 2.8mm;
      border-radius: 2px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.22;
      color: #334155;
      margin-bottom: 1.6mm;
      flex-shrink: 0;
    }

    .quiz-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 2.0mm 2.8mm;
    }

    .quiz-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-top: 2.5px solid var(--tb-navy);
      border-radius: 3px;
      padding: 1.5mm 2.4mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .quiz-card-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 0.6mm;
      margin-bottom: 0.8mm;
    }

    .quiz-card-title {
      font-family: var(--font-display);
      font-size: 7.5pt;
      font-weight: 800;
      color: var(--tb-navy);
    }

    .quiz-card-range {
      font-family: var(--font-sans);
      font-size: 7.5pt;
      font-weight: 700;
      color: #64748b;
    }

    .quiz-card-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 1;
      gap: 0.5px;
    }

    .quiz-q-item {
      display: flex;
      align-items: baseline;
      gap: 3px;
      font-family: var(--font-sans);
      font-size: 7.5pt;
      line-height: 1.12;
      color: #0f172a;
    }

    .q-num {
      font-weight: 800;
      color: #475569;
      min-width: 13px;
      text-align: right;
      flex-shrink: 0;
    }

    .q-text { flex: 1; }
  </style>
</head>
<body>

  <!-- PAGE 1: MASTER FRONT COVER -->
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead">
      <span class="masthead-title" data-department-name="The History Department">HISTORYSTEP &bull; <span class="school-brand-target">The History Department</span></span>
      <span class="masthead-badge">${esc(cfg.paperBadge)}</span>
    </header>

    <div class="cover-title-group">
      <span class="cover-spec-pill">${esc(cfg.specPill)}</span>
      <h1>${esc(cfg.title)}</h1>
      <p>${esc(cfg.subtitle)}</p>
    </div>

    <div class="cover-hero-overview-row">
      <div class="cover-hero-artwork-frame">
        <div class="cover-hero-img-box">
          <img src="${coverImgB64}" alt="${esc(cfg.heroAlt)}" class="archival-image">
        </div>
        <div class="cover-hero-caption">${esc(cfg.heroCaption)}</div>
      </div>

      <div class="cover-synopsis-card">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; ${esc(cfg.dateRange)}</span>
          <span class="cover-synopsis-tag">${esc(cfg.overviewTag)}</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>${esc(cfg.overviewParas[0])}</p>
          <p>${esc(cfg.overviewParas[1])}</p>
        </div>
      </div>
    </div>

    <div class="cover-toc-section">
      <div class="cover-toc-heading">
        <span>12 CANONICAL ENQUIRIES &bull; DOUBLE-PAGE PURE NARRATIVE SPREADS (PP. 4&ndash;27)</span>
        <span>28-PAGE MASTER CLASSROOM TEXTBOOK</span>
      </div>
      <div class="cover-toc-grid" id="cover-toc-grid">
        ${coverTocHtml}
      </div>
    </div>

    <footer class="cover-footer">
      <span>Page 1 &bull; Master Cover</span>
      <span>Aligned to Cambridge OCR GCSE (9&ndash;1) Ancient History (J198) &bull; Independent publication; not endorsed by OCR</span>
    </footer>
  </div>

  <!-- PAGE 2: INSIDE FRONT COVER SPECIFICATION DIRECTORY -->
  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>${esc(cfg.paperBadge)}</span>
      <span>INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>

    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Key Topics 1&ndash;4) &bull; ${esc(cfg.dateRange)}</p>
      </div>
      <span class="ichs-badge">Specification Alignment</span>
    </div>

    <div class="inside-cover-content">
      ${insideCoverHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)}) &bull; Course Specification &amp; Disciplinary Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <!-- PAGE 3: MASTER CHRONOLOGICAL MILESTONE SPINE (STRICTLY ZERO MAPS) -->
  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span>HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span>${esc(cfg.paperBadge)}</span>
      <span>CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>

    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (${esc(cfg.dateRange)}) &bull; Advance Organizer</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>

    <div class="spine-container">
      ${milestoneItemsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)}) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  <!-- PAGES 4–27: 12 CANONICAL ENQUIRY SPREADS -->
  ${spreadsHtml}

  <!-- PAGE 28: MASTER KNOWLEDGE RETRIEVAL QUIZ -->
  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)})</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>

    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your exercise book. Each topic card tests 10 core facts, individuals, dates, and turning points across two spreads. Cross-referenced block codes cite the exact narrative sections where every answer is explained. <em>(Zero answers printed.)</em>
    </div>

    <div class="quiz-grid" id="quiz-grid">
      ${quizCardsHtml}
    </div>

    <footer class="page-running-footer">
      <span>HistoryStep &bull; ${esc(cfg.title)} (${esc(cfg.dateRange)}) &bull; Independent Resource; Not Endorsed by Cambridge OCR</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>

  <script>
    function autoFitCoverEnquiries() {
      const page = document.querySelector('#page-1');
      const footer = page ? page.querySelector('.cover-footer') : null;
      const synopsisPs = page ? Array.from(page.querySelectorAll('#cover-synopsis-body p')) : [];
      const heroBox = page ? page.querySelector('.cover-hero-img-box') : null;
      const titles = page ? Array.from(page.querySelectorAll('.cec-title')) : [];
      const eqs = page ? Array.from(page.querySelectorAll('.cec-eq')) : [];
      const cards = page ? Array.from(page.querySelectorAll('.cover-enq-card')) : [];
      const grid = page ? page.querySelector('#cover-toc-grid') : null;
      if (!page || !footer || !grid) return;

      let synFs = 7.6;
      let heroH = 58;
      let padMm = 1.2;
      let iter = 0;

      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footer.getBoundingClientRect().top - 4) && iter < 25) {
        synFs = Math.max(7.5, synFs - 0.05);
        heroH = Math.max(42, heroH - 1.5);
        padMm = Math.max(0.7, padMm - 0.08);
        if (heroBox) heroBox.style.height = heroH.toFixed(1) + 'mm';
        synopsisPs.forEach(p => { p.style.fontSize = synFs.toFixed(2) + 'pt'; p.style.lineHeight = '1.22'; });
        titles.forEach(t => { t.style.fontSize = '7.5pt'; });
        eqs.forEach(e => { e.style.fontSize = '7.5pt'; e.style.lineHeight = '1.12'; });
        cards.forEach(c => { c.style.padding = padMm.toFixed(1) + 'mm 2.0mm'; });
        iter++;
      }
    }

    function autoFitInsideCoverDirectory() {
      const page = document.querySelector('#page-2');
      if (!page) return;
      const content = page.querySelector('.inside-cover-content');
      const footer = page.querySelector('.page-running-footer');
      const rows = Array.from(page.querySelectorAll('.inside-spec-row'));
      const blurbs = Array.from(page.querySelectorAll('.isr-blurb'));
      const questions = Array.from(page.querySelectorAll('.isr-question'));
      const ktRows = Array.from(page.querySelectorAll('.inside-kt-rows'));
      if (!content || !footer || !rows.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => {
        const last = rows[rows.length - 1];
        return last ? last.getBoundingClientRect().bottom : 0;
      };

      const apply = (fs, padY, rGap, gGap) => {
        content.style.gap = gGap.toFixed(1) + 'px';
        ktRows.forEach(kr => { kr.style.gap = rGap.toFixed(1) + 'px'; });
        rows.forEach(r => { r.style.padding = padY.toFixed(1) + 'px 8px'; });
        blurbs.forEach(b => { b.style.fontSize = fs.toFixed(2) + 'pt'; b.style.lineHeight = '1.26'; });
        questions.forEach(q => { q.style.fontSize = (fs + 0.7).toFixed(2) + 'pt'; });
      };

      let fs = 7.2, padY = 3.0, rGap = 3.0, gGap = 6.0;
      apply(fs, padY, rGap, gGap);

      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 5.8) {
        fs -= 0.1;
        padY = Math.max(1.5, padY - 0.12);
        rGap = Math.max(1.5, rGap - 0.12);
        gGap = Math.max(3.0, gGap - 0.25);
        apply(fs, padY, rGap, gGap);
      }

      if (footerTop - getLastBottom() > 14 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, padY, rGap, gGap };
        for (let tFs = fs + 0.1; tFs <= 8.5; tFs += 0.1) {
          const tPad = padY + (tFs - fs) * 1.4;
          const tRGap = rGap + (tFs - fs) * 1.2;
          const tGGap = gGap + (tFs - fs) * 2.2;
          apply(tFs, tPad, tRGap, tGGap);
          if (getLastBottom() <= footerTop - 7 && page.scrollHeight <= page.clientHeight) {
            best = { fs: tFs, padY: tPad, rGap: tRGap, gGap: tGGap };
          } else {
            break;
          }
        }
        apply(best.fs, best.padY, best.rGap, best.gGap);
      }
    }

    function autoFitPage3Milestones() {
      const page = document.querySelector('#page-3');
      if (!page) return;
      const spineContainer = page.querySelector('.spine-container');
      const footer = page.querySelector('.page-running-footer');
      const items = Array.from(page.querySelectorAll('.spine-item'));
      const descs = Array.from(page.querySelectorAll('.spine-desc'));
      const titles = Array.from(page.querySelectorAll('.spine-title'));
      const badges = Array.from(page.querySelectorAll('.spine-date-badge'));
      const contents = Array.from(page.querySelectorAll('.spine-content'));
      if (!spineContainer || !footer || !items.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      const getLastBottom = () => items[items.length - 1].getBoundingClientRect().bottom;

      const apply = (fs, gap, padY) => {
        spineContainer.style.gap = gap.toFixed(1) + 'px';
        descs.forEach(d => { d.style.fontSize = fs.toFixed(2) + 'pt'; d.style.lineHeight = '1.26'; });
        titles.forEach(t => { t.style.fontSize = (fs + 0.6).toFixed(2) + 'pt'; });
        badges.forEach(b => { b.style.fontSize = Math.max(6.2, fs - 0.3).toFixed(2) + 'pt'; });
        contents.forEach(c => { c.style.paddingTop = padY.toFixed(1) + 'px'; c.style.paddingBottom = padY.toFixed(1) + 'px'; });
      };

      let fs = 7.4, gap = 4.5, padY = 3.0;
      apply(fs, gap, padY);

      while ((page.scrollHeight > page.clientHeight || getLastBottom() > footerTop - 6) && fs > 6.0) {
        fs -= 0.1;
        gap = Math.max(2.0, gap - 0.2);
        padY = Math.max(1.5, padY - 0.15);
        apply(fs, gap, padY);
      }

      if (footerTop - getLastBottom() > 12 && page.scrollHeight <= page.clientHeight) {
        let best = { fs, gap, padY };
        for (let tFs = fs + 0.1; tFs <= 8.8; tFs += 0.1) {
          const tGap = gap + (tFs - fs) * 2.0;
          const tPad = padY + (tFs - fs) * 1.2;
          apply(tFs, tGap, tPad);
          if (getLastBottom() <= footerTop - 7 && page.scrollHeight <= page.clientHeight) {
            best = { fs: tFs, gap: tGap, padY: tPad };
          } else {
            break;
          }
        }
        apply(best.fs, best.gap, best.padY);
      }
      // Fine-tune gap if small residual space remains above footer
      let rem = footerTop - getLastBottom();
      if (rem > 14 && items.length > 1) {
        const extraPerGap = Math.min(3.5, (rem - 10) / (items.length - 1));
        spineContainer.style.gap = ( parseFloat(spineContainer.style.gap) + extraPerGap ).toFixed(2) + 'px';
      }
    }

    function autoFitSpreadTypography() {
      document.querySelectorAll('.textbook-page').forEach(page => {
        const prose = page.querySelector('.prose-two-column');
        const footer = page.querySelector('.page-running-footer');
        const paragraphs = Array.from(page.querySelectorAll('.prose-p'));
        const blocks = Array.from(page.querySelectorAll('.narrative-block'));
        if (!prose || !footer || !paragraphs.length) return;

        const footerTop = footer.getBoundingClientRect().top;
        const qBoxes = Array.from(page.querySelectorAll('.spread-stage-q'));
        const qTexts = Array.from(page.querySelectorAll('.spread-stage-q .sq-text'));
        const getLowest = () => {
          let low = 0;
          paragraphs.forEach(p => { low = Math.max(low, p.getBoundingClientRect().bottom); });
          qBoxes.forEach(q => { low = Math.max(low, q.getBoundingClientRect().bottom); });
          return low;
        };

        const apply = (fs, lh, mb, bmb) => {
          paragraphs.forEach(p => {
            p.style.fontSize = fs.toFixed(2) + 'pt';
            p.style.lineHeight = lh.toFixed(2);
            const nextIsQ = p.nextElementSibling && p.nextElementSibling.classList.contains('spread-stage-q');
            p.style.marginBottom = nextIsQ ? Math.max(3.5, mb * 0.65).toFixed(1) + 'px' : mb.toFixed(1) + 'px';
          });
          blocks.forEach((b, idx) => {
            b.style.marginBottom = idx === blocks.length - 1 ? '0px' : bmb.toFixed(1) + 'px';
          });
          const qFs = Math.max(7.2, Math.min(8.4, 7.5 + (fs - 11.0) * 0.35));
          qTexts.forEach(qt => { qt.style.fontSize = qFs.toFixed(2) + 'pt'; });
        };

        // Start at mandated 11.5pt floor and scale UP to fill >=95% of page budget cleanly
        let fs = 11.5, lh = 1.58, mb = 8.0, bmb = 12.0;
        apply(fs, lh, mb, bmb);

        // If 3 dense blocks exceed budget at 11.5pt/8px, tighten paragraph/block margins first, then gentle step down if needed
        while ((getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && mb > 2.5) {
          mb -= 0.5;
          bmb = Math.max(4.5, bmb - 0.8);
          apply(fs, lh, mb, bmb);
        }
        while ((getLowest() > footerTop - 6 || page.scrollHeight > page.clientHeight || prose.scrollWidth > prose.clientWidth + 2) && fs > 10.2) {
          fs -= 0.1;
          lh = Math.max(1.42, lh - 0.015);
          apply(fs, lh, mb, bmb);
        }

        // Scale UP typography & breathing room across column-balancing jumps so footerGap <= 22px
        if (footerTop - getLowest() > 18 && page.scrollHeight <= page.clientHeight) {
          let best = { fs, lh, mb, bmb, gap: footerTop - getLowest() };
          for (let step = 1; step <= 60; step++) {
            const tFs = Math.min(14.8, fs + step * 0.08);
            const tLh = Math.min(1.88, 1.58 + step * 0.005);
            const tMb = Math.min(24.0, mb + step * 0.35);
            const tBmb = Math.min(34.0, bmb + step * 0.45);
            apply(tFs, tLh, tMb, tBmb);
            const curGap = footerTop - getLowest();
            if (curGap >= 6 && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
              if (curGap < best.gap) best = { fs: tFs, lh: tLh, mb: tMb, bmb: tBmb, gap: curGap };
              if (curGap <= 18) break;
            } else if (curGap < -35 || page.scrollHeight > page.clientHeight + 25) {
              break;
            }
          }
          apply(best.fs, best.lh, best.mb, best.bmb);

          // Fine vertical fill pass: try mb, bmb, and lh independently in tiny increments
          let curGap = footerTop - getLowest();
          let fLh = best.lh, fMb = best.mb, fBmb = best.bmb;
          for (let i = 0; i < 60 && curGap > 22; i++) {
            let improved = false;
            const cMb = Math.min(36.0, fMb + 0.35);
            if (cMb > fMb) {
              apply(best.fs, fLh, cMb, fBmb);
              const g1 = footerTop - getLowest();
              if (g1 >= 6 && g1 < curGap && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
                fMb = cMb; curGap = g1; improved = true;
              } else { apply(best.fs, fLh, fMb, fBmb); }
            }
            if (curGap <= 22) break;
            const cBmb = Math.min(48.0, fBmb + 0.5);
            if (cBmb > fBmb) {
              apply(best.fs, fLh, fMb, cBmb);
              const g2 = footerTop - getLowest();
              if (g2 >= 6 && g2 < curGap && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
                fBmb = cBmb; curGap = g2; improved = true;
              } else { apply(best.fs, fLh, fMb, fBmb); }
            }
            if (curGap <= 22) break;
            const cLh = Math.min(2.08, fLh + 0.008);
            if (cLh > fLh) {
              apply(best.fs, cLh, fMb, fBmb);
              const g3 = footerTop - getLowest();
              if (g3 >= 6 && g3 < curGap && page.scrollHeight <= page.clientHeight && prose.scrollWidth <= prose.clientWidth + 2) {
                fLh = cLh; curGap = g3; improved = true;
              } else { apply(best.fs, fLh, fMb, fBmb); }
            }
            if (!improved) break;
          }
          // Balance remaining single-line column-wrap margin cleanly between header and footer
          curGap = footerTop - getLowest();
          if (curGap > 22 && curGap <= 58) {
            const padStep = Math.max(0, Math.floor(curGap - 18));
            if (padStep > 0) {
              prose.style.paddingTop = padStep + 'px';
              if (footerTop - getLowest() < 6 || page.scrollHeight > page.clientHeight) {
                prose.style.paddingTop = '0px';
              }
            }
          }
        }
      });
    }

    function autoFitQuizPage() {
      const page = document.querySelector('#page-28');
      if (!page) return;
      const grid = page.querySelector('#quiz-grid');
      const footer = page.querySelector('.page-running-footer');
      const items = Array.from(page.querySelectorAll('.quiz-q-item'));
      const cards = Array.from(page.querySelectorAll('.quiz-card'));
      if (!grid || !footer || !items.length) return;

      const footerTop = footer.getBoundingClientRect().top;
      let fs = 7.5, lh = 1.12, pad = 1.5, iter = 0;
      while ((page.scrollHeight > page.clientHeight || grid.getBoundingClientRect().bottom > footerTop - 4) && iter < 25) {
        lh = Math.max(1.04, lh - 0.015);
        pad = Math.max(0.8, pad - 0.1);
        if (iter >= 8) fs = Math.max(6.2, fs - 0.1);
        items.forEach(it => { it.style.fontSize = fs.toFixed(2) + 'pt'; it.style.lineHeight = lh.toFixed(2); });
        cards.forEach(c => { c.style.padding = pad.toFixed(1) + 'mm 2.2mm'; });
        iter++;
      }
    }

    window.runAllTextbookCalibration = function () {
      autoFitCoverEnquiries();
      autoFitInsideCoverDirectory();
      autoFitPage3Milestones();
      autoFitSpreadTypography();
      autoFitQuizPage();
    };

    window.addEventListener('load', window.runAllTextbookCalibration);
  </script>
</body>
</html>`;

  return { html, lessons };
}

async function compileTextbookUnit(unitId, browser) {
  const cfg = OCR_TEXTBOOK_CONFIGS[unitId];
  if (!cfg) throw new Error(`Unknown OCR textbook unit: ${unitId}`);

  console.log(`\n============================================================`);
  console.log(`📘 COMPILING 28-PAGE OCR MASTER TEXTBOOK: [${unitId}]`);
  console.log(`============================================================`);

  const { html, lessons } = buildTextbookHtml(cfg);

  const pubDir = path.join(PUBLIC_DIR, 'units', unitId);
  const srcDir = path.join(ROOT, 'units', unitId);
  const shotsDir = path.join(SHOTS_ROOT, unitId);
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  fs.mkdirSync(shotsDir, { recursive: true });

  const pubHtmlPath = path.join(pubDir, 'textbook.html');
  const srcHtmlPath = path.join(srcDir, 'textbook.html');
  const pdfOutPath = path.join(PDFS_DIR, `${unitId}_textbook.pdf`);

  fs.writeFileSync(pubHtmlPath, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.goto('file:///' + pubHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    if (typeof window.runAllTextbookCalibration === 'function') {
      window.runAllTextbookCalibration();
    }
  });

  // Verify minimum spread body font >= 11.5pt
  const spreadFonts = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.textbook-page')).map((pg) => {
      const p = pg.querySelector('.prose-p');
      const px = p ? parseFloat(window.getComputedStyle(p).fontSize) : 0;
      return { page: pg.getAttribute('data-page'), pt: +(px * 0.75).toFixed(2) };
    });
  });
  const underFont = spreadFonts.filter((f) => f.pt < 11.45);
  if (underFont.length > 0) {
    throw new Error(`Font floor violation (< 11.5pt) on ${unitId}: ${JSON.stringify(underFont)}`);
  }

  // Run Universal Page Budget Audit
  const budget = await auditPageBudget(page, { pageSelector: '.a4-page' });
  const pageErrors = budget.results.filter((r) => r.totalOverflow > 0 || r.footerCollisionPx > 0 || r.clutterViolations.length > 0 || r.isCroppedSource);
  if (pageErrors.length > 0) {
    console.error(`❌ Page budget errors on ${unitId}:`, JSON.stringify(pageErrors, null, 2));
    throw new Error(`auditPageBudget failed on ${unitId}`);
  }

  // Save calibrated HTML to both public/units and units/
  const calibratedHtml = await page.content();
  fs.writeFileSync(pubHtmlPath, calibratedHtml, 'utf8');
  fs.writeFileSync(srcHtmlPath, calibratedHtml, 'utf8');

  // Render QA screenshots of key architectural pages (Pages 1, 2, 3, 4, 5, 28)
  const pageEls = await page.$$('.a4-page');
  for (const pNum of [1, 2, 3, 4, 5, 28]) {
    if (pageEls[pNum - 1]) {
      await pageEls[pNum - 1].screenshot({ path: path.join(shotsDir, `p${String(pNum).padStart(2, '0')}.png`) });
    }
  }

  await page.pdf({
    path: pdfOutPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await page.close();

  // Skia PDF Page-Count & 60/60 Verbatim Narrative Block Sync Gate
  const pdfBuf = fs.readFileSync(pdfOutPath);
  const parsed = await pdfParse(pdfBuf);
  if (parsed.numpages !== 28) {
    throw new Error(`❌ Skia PDF Spillover on ${unitId}: expected 28 pages, got ${parsed.numpages}!`);
  }

  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase();
  const normPdf = norm(parsed.text);
  let matched = 0;
  let total = 0;
  lessons.forEach((l) => {
    (l.narrative_blocks || []).forEach((b) => {
      total++;
      const cleanTxt = norm(stripTags(cleanProseHtml(b.content || b.text || '')));
      if (cleanTxt.length >= 60 && normPdf.includes(cleanTxt.slice(0, 40)) && normPdf.includes(cleanTxt.slice(-40))) {
        matched++;
      }
    });
  });
  if (matched !== total) {
    throw new Error(`Verbatim block sync mismatch on ${unitId}: matched ${matched}/${total}`);
  }

  const minPt = Math.min(...spreadFonts.map((f) => f.pt));
  const maxPt = Math.max(...spreadFonts.map((f) => f.pt));
  console.log(
    `✅ ${unitId}: 28/28 pages · 0px overflow · Lora ${minPt}–${maxPt}pt · Verbatim ${matched}/${total} blocks · ${(pdfBuf.length / 1024).toFixed(0)} KB`
  );
}

async function main() {
  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(OCR_TEXTBOOK_CONFIGS) : [arg];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const u of targets) {
      await compileTextbookUnit(u, browser);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ OCR 28-PAGE TEXTBOOK COMPILATION FAILED:', err);
    process.exit(1);
  });
}

module.exports = { OCR_TEXTBOOK_CONFIGS, compileTextbookUnit };
