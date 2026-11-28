/**
 * scripts/render_ocr_workbooks.cjs
 *
 * CAMBRIDGE OCR GCSE (9–1) ANCIENT HISTORY (J198)
 * GOLD-STANDARD 12-PAGE KEY TOPIC PUPIL WORKBOOK COMPILER (KT1–KT4 × 4 COURSES = 16 BOOKLETS)
 *
 * Compiles 16 Saddle-Stitch 12-Page Key Topic Booklets (3 Folded A3 Sheets Each) + 4 Merged 48-Page Course Workbooks:
 *   - ocr_persian_empire_pupil_workbook_KT1..KT4.pdf + ocr_persian_empire_pupil_workbook.pdf / _master.pdf
 *   - ocr_alexander_pupil_workbook_KT1..KT4.pdf      + ocr_alexander_pupil_workbook.pdf / _master.pdf
 *   - ocr_foundations_of_rome_pupil_workbook_KT1..KT4.pdf + ocr_foundations_of_rome_pupil_workbook.pdf / _master.pdf
 *   - ocr_cleopatra_pupil_workbook_KT1..KT4.pdf      + ocr_cleopatra_pupil_workbook.pdf / _master.pdf
 *
 * Strict Reprographic & Pedagogical Architecture (12 Pages = Exact Saddle-Stitch Multiple of 4):
 *   - Page 1:     Full-Colour Outside Front Cover (Uncropped object-fit: contain archival plate, Multi-Perspective balance,
 *                 Cover Source Study + Class Discussion prompt, OCR J198 Question Guide Strip, Official KT Spec PLC,
 *                 data-department-name customizer, OCR Non-Endorsement Notice).
 *   - Pages 2–3:  Enquiry X.1 Spread (Verso: 5-Stage Spine 1-to-1 with digital app + Worked Shorthand Example on KT1.1 Stage 1
 *                 + Shuffled 2×5 Spec Vocab Checklist + Lesson QR; Recto: OCR J198 Exam Practice at uniform 8.5mm line pitch).
 *   - Pages 4–5:  Enquiry X.2 Spread (Verso: 5-Stage Spine; Recto: OCR Unseen Passage / Prescribed Set Source Exam Practice).
 *   - Pages 6–7:  Dead-Centre Physical Centrefold Mind-Map Canvas (6 Turning Points = 3 per page along central spine,
 *                 Dual-Pathway Choice A Visual Sketch vs Choice B Structured Mind-Map, pure #000000 monochrome).
 *   - Pages 8–9:  Enquiry X.3 Spread (Verso: 5-Stage Spine; Recto: OCR Unseen Passage Q4 [15m] / Set-Source + Explain [15m]).
 *   - Pages 10–11: Key Topic Consolidation Workout (p.10: 6-Event Chronology Ordering + 3 Cause-Consequence Chains [12m])
 *                 & Closed-Book End-of-Topic 20-Mark Evaluative Essay Mini-Mock (p.11, +5 SPaG on Period Studies,
 *                 Two-Era Rule on Rome, Set-Source AO3 Rule on Depth Studies + DIRT target box).
 *   - Page 12:    Full-Colour Outside Back Cover (OCR Level 5–1 Benchmark Strip, Fast-Marking Progress Ledger,
 *                 4-line Teacher/Peer WWW & EBI Feedback Box, Dual Vector QR Hub, Non-Endorsement Notice).
 *   - Gates:      Pure #000000 monochrome interior (pp. 2–11), uniform 8.5mm handwriting line pitch, zero stem giveaways,
 *                 audit_page_budget.cjs (0px overflow), pdf-parse (numpages === 12 per KT, 48 per Master), QA PNG screenshots.
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const QRCode = require('qrcode');
const { auditPageBudget } = require('./audit_page_budget.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const SHOTS_ROOT = path.join(ROOT, 'scratch', 'qa_shots_ocr_workbooks');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const OCR_WORKBOOK_UNITS = {
  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    courseTitle: 'The Persian Empire, 559–465 BC',
    paperHeaderLeft: 'Cambridge OCR GCSE (9–1) Ancient History • Component 1: Greece and Persia',
    paperHeaderRight: 'J198/01 Section A (Period Study)',
    studyType: 'period',
    isTwoEraEssay: false,
    accent: '#0f172a',
    accentPop: '#9a3412',
    specFile: 'ocr_j198_persian_empire.json',
    workedExampleKt1Stage1:
      '559 BC: Cyrus II = vassal King of Anshan (Persis) → pays yearly tribute to Median King Astyages at Ecbatana; wins support of unhappy Median nobles.',
    kts: [
      {
        ktId: 'KT1',
        ktNum: 1,
        dateRange: '559–530 BC',
        title: 'The Rise of the Persian Empire under Cyrus the Great',
        subtitle: 'Anshan & Lydia • Conquest of Babylon & Imperial Toleration • Pasargadae & Cyrus’ Death',
        lessonIndices: [0, 1, 2],
        cover: {
          img: '/images/ocr_ancient/persia_cover_cyrus_tomb.jpg',
          title: 'Tomb of Cyrus the Great at Pasargadae',
          date: 'c. 540–530 BC',
          repo: 'Pasargadae World Heritage Site, Iran',
          caption: 'Six-stepped limestone burial monument of Cyrus II on the plain of Murghab, blending Mesopotamian ziggurat steps with Ionian stone masonry.',
          clues: [
            'Count the six stepped limestone tiers raising the chamber above the plain.',
            'Notice the austere gabled stone chamber lacking boastful battle reliefs.',
            'Compare Persian highland simplicity with conquered Babylonian grandeur.',
          ],
          discussion: 'What does Cyrus’ plain limestone tomb at Pasargadae suggest about how he wanted Persians and conquered peoples to remember his kingship?',
        },
      },
      {
        ktId: 'KT2',
        ktNum: 2,
        dateRange: '530–522 BC',
        title: 'Cambyses II, Smerdis and the Accession of Darius',
        subtitle: 'Conquest of Egypt • Cambyses & Egyptian Religion • The 522 BC Succession Crisis',
        lessonIndices: [3, 4, 5],
        cover: {
          img: '/images/ocr_ancient/persia_bisitun_relief_darius.jpg',
          title: 'Bisitun Rock Relief & Trilingual Inscription of Darius I',
          date: 'c. 520 BC',
          repo: 'Mount Bisitun, Kermanshah',
          caption: 'Carved 100 metres up a cliff along the Royal Road, Darius stands with his foot on Gaumata beneath Ahuramazda facing nine roped rebel kings.',
          clues: [
            'Spot Gaumata crushed beneath Darius’ foot while nine rebels stand roped at the neck.',
            'Identify the winged figure of Ahuramazda blessing Darius’ kingship from above.',
            'Notice the columns of Old Persian, Elamite, and Babylonian cuneiform text.',
          ],
          discussion: 'Why did Darius carve his version of the 522 BC coup in three languages high above the main highway between Babylon and Media?',
        },
      },
      {
        ktId: 'KT3',
        ktNum: 3,
        dateRange: '522–486 BC',
        title: 'The Reign of Darius the Great',
        subtitle: 'Pacification, Susa & Persepolis • Satrapies & Royal Road • Ionian Revolt & Marathon',
        lessonIndices: [6, 7, 8],
        cover: {
          img: '/images/ocr_ancient/persia_persepolis_apadana_tribute.jpg',
          title: 'Apadana Tribute Procession Relief at Persepolis',
          date: 'c. 515–490 BC',
          repo: 'Persepolis Terrace, Fars',
          caption: 'Subject delegations bring regional gifts—here a Bactrian two-humped camel—up the monumental staircase of Darius’ audience hall.',
          clues: [
            'Observe how delegates walk in dignified regional dress rather than in chains.',
            'Identify the Bactrian camel representing tribute from the eastern frontier.',
            'Notice the carved lotus-rosette border framing the ordered royal procession.',
          ],
          discussion: 'How does the peaceful Persepolis Apadana relief present Persian imperial rule differently from the violent Bisitun cliff carving?',
        },
      },
      {
        ktId: 'KT4',
        ktNum: 4,
        dateRange: '486–465 BC',
        title: 'Xerxes I and the Invasion of Greece',
        subtitle: 'Revolts & Army Assembly • Hellespont, Thermopylae & Athens • Salamis to Eurymedon',
        lessonIndices: [9, 10, 11],
        cover: {
          img: '/images/ocr_ancient/persia_greek_hoplite_vs_persian_kylix.jpg',
          title: 'Greek Hoplite Fighting a Persian Warrior (Attic Red-Figure Kylix)',
          date: 'c. 480–470 BC',
          repo: 'National Museums Scotland, Edinburgh',
          caption: 'Contemporary Athenian drinking-cup tondo contrasting a bronze-armoured Greek hoplite carrying a Pegasus shield with a trousered Persian warrior.',
          clues: [
            'Compare the Greek bronze helmet and large round aspis shield with Persian patterned cloth.',
            'Notice the curved sword Action in close quarters where heavy armour favoured hoplites.',
            'Consider who drank from this cup in Athens shortly after Salamis and Plataea.',
          ],
          discussion: 'How reliable is an Athenian symposium cup painted right after 480 BC as evidence for why Persian infantry struggled in narrow Greek passes?',
        },
      },
    ],
  },

  ocr_alexander: {
    unitId: 'ocr_alexander',
    courseTitle: 'Alexander the Great, 356–323 BC',
    paperHeaderLeft: 'Cambridge OCR GCSE (9–1) Ancient History • Component 1: Greek Depth Study',
    paperHeaderRight: 'J198/01 Section D (Alexander, 356–323 BC)',
    studyType: 'depth',
    qPrefix: { discrete: 'Q16(a)–(c)', learn: 'Q17', accuracy: 'Q18', explain: 'Q19', essay: 'Q20*' },
    accent: '#172554',
    accentPop: '#991b1b',
    specFile: 'ocr_j198_alexander.json',
    workedExampleKt1Stage1:
      '356 BC (Pella): Olympias’ thunderbolt & lion-seal dreams (Plutarch) → fuels Alexander’s lifelong belief in divine birth from Zeus-Ammon & heroic rivalry with Achilles.',
    kts: [
      {
        ktId: 'KT1',
        ktNum: 1,
        dateRange: '356–334 BC',
        title: 'Upbringing, Character, Beliefs and Philip’s Legacy',
        subtitle: 'Olympias, Aristotle & Bucephalus • Assassination of Philip II & Thebes • Macedonian Army',
        lessonIndices: [0, 1, 2],
        cover: {
          img: '/images/ocr_ancient/alex_vergina_larnax.jpg',
          title: 'Golden Larnax & Oak Wreath from Royal Tomb II at Aigai (Vergina)',
          date: 'c. 336 BC',
          repo: 'Museum of the Royal Tombs of Aigai',
          caption: 'Solid gold burial chest embossed with the 16-rayed Macedonian Sun and royal gold oak-leaf wreath associated with Philip II’s dynasty.',
          clues: [
            'Spot the 16-rayed Macedonian starburst emblem beaten into the gold lid.',
            'Examine the delicate hammered gold oak leaves and acorns suspended above.',
            'Connect Macedonian gold wealth to Philip II’s Mount Pangaeus mines.',
          ],
          discussion: 'How far did Philip II’s wealth, court culture, and reformed army make Alexander’s Asian conquests possible before 334 BC?',
        },
      },
      {
        ktId: 'KT2',
        ktNum: 2,
        dateRange: '334–331 BC',
        title: 'Asia Minor, Issus, Tyre and Egypt',
        subtitle: 'Granicus & Gordian Knot • Battle of Issus & Siege of Tyre • Pharaonic Rule & Siwa Oracle',
        lessonIndices: [3, 4, 5],
        cover: {
          img: '/images/ocr_ancient/alexander_cover_mosaic.jpg',
          title: 'The Alexander Mosaic (House of the Faun, Pompeii)',
          date: 'c. 100 BC (after 4th-c. BC Greek painting)',
          repo: 'National Archaeological Museum, Naples',
          caption: 'Monumental floor mosaic capturing Alexander charging bareheaded on Bucephalus straight toward Darius III’s turning royal war chariot.',
          clues: [
            'Trace Alexander’s fixed gaze and couched sarissa aimed directly at Darius III.',
            'Notice Darius’ outstretched hand toward a fallen Persian noble and turning chariot horses.',
            'Spot the forest of long Macedonian pikes bristling across the background.',
          ],
          discussion: 'Does the Pompeii Mosaic portray Darius III as a coward fleeing Issus, or as a tragic ruler trying to save his shattered army?',
        },
      },
      {
        ktId: 'KT3',
        ktNum: 3,
        dateRange: '331–327 BC',
        title: 'Gaugamela, Persepolis and the Eastern Satrapies',
        subtitle: 'Victory at Gaugamela • Burning of Persepolis & Death of Philotas • Cleitus & Proskynesis',
        lessonIndices: [6, 7, 8],
        cover: {
          img: '/images/ocr_ancient/alex_babylon_diary_gaugamela.jpg',
          title: 'Babylonian Astronomical Diary Recording Gaugamela (BM 36761)',
          date: 'October 331 BC',
          repo: 'British Museum, London',
          caption: 'Contemporary Babylonian clay cuneiform tablet recording Persian troops deserting Darius III at Gaugamela and Alexander’s entry into Babylon.',
          clues: [
            'Notice the dense Akkadian cuneiform wedges pressed into damp clay in 331 BC.',
            'Contrast a contemporary Babylonian priest’s diary with Arrian writing 450 years later.',
            'Consider how Babylonians viewed Alexander’s promise not to loot their homes.',
          ],
          discussion: 'Why is a contemporary Babylonian clay tablet so valuable for testing later Greek accounts of Gaugamela by Arrian and Plutarch?',
        },
      },
      {
        ktId: 'KT4',
        ktNum: 4,
        dateRange: '327–323 BC',
        title: 'India, Gedrosia, Mutinies and Death in Babylon',
        subtitle: 'Battle of the Hydaspes & Hyphasis Mutiny • Gedrosian Desert & Susa • Opis & Death at Babylon',
        lessonIndices: [9, 10, 11],
        cover: {
          img: '/images/ocr_ancient/alex_porus_medallion.jpg',
          title: 'Silver "Porus Medallion" (5-Shekel / Decadrachm)',
          date: 'c. 326–323 BC',
          repo: 'British Museum / Numismatic Archive',
          caption: 'Eastern silver medallion struck during Alexander’s lifetime showing a Macedonian cavalryman attacking King Porus atop a towering Indian war elephant.',
          clues: [
            'Compare the scale of Porus’ war elephant against the rearing horse behind it.',
            'Notice how Porus turns on elephant-back to hurl a javelin rather than surrendering.',
            'Reflect on why Macedonian veterans refused to cross the Hyphasis soon afterwards.',
          ],
          discussion: 'What does this contemporary silver medallion reveal about how frightening Indian war elephants were to Alexander’s cavalry in 326 BC?',
        },
      },
    ],
  },

  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    courseTitle: 'The Foundations of Rome, 753–440 BC',
    paperHeaderLeft: 'Cambridge OCR GCSE (9–1) Ancient History • Component 2: Longer Period Study',
    paperHeaderRight: 'J198/02 Section A (Rome, 753–440 BC)',
    studyType: 'period',
    isTwoEraEssay: true,
    accent: '#1c1917',
    accentPop: '#991b1b',
    specFile: 'ocr_j198_foundations_of_rome.json',
    workedExampleKt1Stage1:
      'Myth vs Archaeology: Livy blends Trojan Aeneas + Romulus (753 BC) with Iron Age Palatine post-hole huts (9th–8th c. BC) beside the Tiber ford & salt road.',
    kts: [
      {
        ktId: 'KT1',
        ktNum: 1,
        dateRange: '753–616 BC',
        title: 'The Legendary Kings and Origins of Rome',
        subtitle: 'Aeneas, Romulus & Palatine Archaeology • Numa’s Religion • Tullus Hostilius & Ancus Marcius',
        lessonIndices: [0, 1, 2],
        cover: {
          img: '/images/ocr_ancient/rome_aeneas_anchises_amphora.jpg',
          title: 'Aeneas Carrying Anchises from Troy (Attic Black-Figure Amphora)',
          date: 'c. 520–510 BC',
          repo: 'Louvre Museum, Paris',
          caption: 'Sixth-century BC vase found in Etruria showing armoured Aeneas carrying his aged father Anchises and leading young Ascanius from burning Troy.',
          clues: [
            'Spot Aeneas in hoplite armour carrying elderly Anchises on his shoulders.',
            'Notice young Ascanius walking ahead—proving Trojan myths circulated in Italy by 510 BC.',
            'Compare pious Trojan duty (pietas) with Romulus’ violent murder of Remus.',
          ],
          discussion: 'Why did Roman historians combine the noble Trojan refugee Aeneas with the fierce wolf-raised twins Romulus and Remus?',
        },
      },
      {
        ktId: 'KT2',
        ktNum: 2,
        dateRange: '616–509 BC',
        title: 'The Etruscan Kings: Urban Growth, Reform and Tyranny',
        subtitle: 'Tarquinius Priscus & Cloaca Maxima • Servius Tullius’ Census • Tarquinius Superbus’ Fall',
        lessonIndices: [3, 4, 5],
        cover: {
          img: '/images/ocr_ancient/rome_etruscan_spouses.jpg',
          title: 'Sarcophagus of the Spouses from Cerveteri (Caere)',
          date: 'c. 520 BC',
          repo: 'National Etruscan Museum, Villa Giulia',
          caption: 'Life-size painted terracotta funerary monument showing an Etruscan noblewoman and her husband reclining together as equals at a banquet.',
          clues: [
            'Notice husband and wife reclining side by side in affectionate equality.',
            'Examine the braided hair, pointed shoes, and fine terracotta craftsmanship.',
            'Connect prominent Etruscan women to Tanaquil, Tullia, and Lucretia in Livy Book 1.',
          ],
          discussion: 'What does this Etruscan monument reveal about elite wealth and women’s public status during Rome’s sixth-century BC regal period?',
        },
      },
      {
        ktId: 'KT3',
        ktNum: 3,
        dateRange: '509–494 BC',
        title: 'Birth and Survival of the Roman Republic',
        subtitle: 'Consuls, Brutus & Valerian Laws • Lars Porsena & Horatius • Lake Regillus & Foedus Cassianum',
        lessonIndices: [6, 7, 8],
        cover: {
          img: '/images/ocr_ancient/rome_curia_iulia_forum.jpg',
          title: 'The Curia and Civic Heart of the Roman Forum',
          date: 'Republican Comitium Precinct, Rome',
          repo: 'Forum Romanum Archaeological Park',
          caption: 'Standing above the ancient Comitium assembly ground drained by the Cloaca Maxima, the Senate House anchored Republican aristocratic debate.',
          clues: [
            'Locate the stepped entrance opening directly onto the civic Comitium below.',
            'Recall how draining the marshy valley turned separate hills into one shared Forum.',
            'Consider why replacing a life king with two one-year consuls empowered the Senate.',
          ],
          discussion: 'Did the 509 BC revolution create genuine liberty for ordinary Romans, or mainly hand royal power to patrician senators?',
        },
      },
      {
        ktId: 'KT4',
        ktNum: 4,
        dateRange: '494–440 BC',
        title: 'Secessions, Tribunes and the Twelve Tables',
        subtitle: 'Debt Bondage & First Secession (494 BC) • Volero Publilius & Coriolanus • Decemvirate & 449 BC',
        lessonIndices: [9, 10, 11],
        cover: {
          img: '/images/ocr_ancient/rome_mons_sacer_bridge.jpg',
          title: 'Ancient Bridge over the Aniene beside Mons Sacer (Sacred Mount)',
          date: 'Via Nomentana Approach, Rome',
          repo: 'Monte Sacro, Rome',
          caption: 'Crossing the Aniene three miles northeast of Rome beside Mons Sacer, where plebeian soldiers withdrew in 494 and 449 BC to win political rights.',
          clues: [
            'Observe the natural river barrier separating Mons Sacer from the city of Rome.',
            'Picture plebeian citizen-soldiers camping peacefully outside Rome during wartime.',
            'Connect military strike action to the creation of sacrosanct Tribunes of the Plebs.',
          ],
          discussion: 'Why was peaceful military secession to Mons Sacer far more effective for plebeians than rioting inside the streets of Rome?',
        },
      },
    ],
  },

  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    courseTitle: 'Cleopatra: Rome and Egypt, 69–30 BC',
    paperHeaderLeft: 'Cambridge OCR GCSE (9–1) Ancient History • Component 2: Roman Depth Study',
    paperHeaderRight: 'J198/02 Section C (Cleopatra, 69–30 BC)',
    studyType: 'depth',
    qPrefix: { discrete: 'Q11(a)–(c)', learn: 'Q12', accuracy: 'Q13', explain: 'Q14', essay: 'Q15*' },
    accent: '#0f172a',
    accentPop: '#0f766e',
    specFile: 'ocr_j198_cleopatra.json',
    workedExampleKt1Stage1:
      '69–51 BC: Ptolemaic dynasty = Greek-speaking kings in Alexandria + Egyptian pharaohs up-country; Nile grain & Red Sea trade tempt Roman creditors.',
    kts: [
      {
        ktId: 'KT1',
        ktNum: 1,
        dateRange: '69–48 BC',
        title: 'Egypt, Ptolemy XII and Cleopatra’s Accession',
        subtitle: 'Alexandria, Isis & Egyptian Wealth • Ptolemy XII Auletes & Roman Debt • Civil War with Ptolemy XIII',
        lessonIndices: [0, 1, 2],
        cover: {
          img: '/images/ocr_ancient/cleo_nile_mosaic.jpg',
          title: 'The Nile Mosaic of Palestrina (Praeneste)',
          date: 'c. 100 BC',
          repo: 'National Archaeological Museum, Palestrina',
          caption: 'Panoramic Hellenistic mosaic celebrating Egypt’s annual Nile flood from Ethiopian mountains down to stone temples, warships, and Alexandria’s delta.',
          clues: [
            'Follow the winding Nile past Egyptian pylon temples, reed boats, and banquet canopies.',
            'Spot Greek-style soldiers and officials mingling beside traditional Egyptian shrines.',
            'Connect annual Nile grain surpluses to why Roman politicians coveted Egypt.',
          ],
          discussion: 'How did the Nile flood make Ptolemaic Egypt both fabulously wealthy and dangerously attractive to ambitious Roman generals?',
        },
      },
      {
        ktId: 'KT2',
        ktNum: 2,
        dateRange: '48–44 BC',
        title: 'Cleopatra and Julius Caesar in Egypt and Rome',
        subtitle: 'Pompey’s Murder & Alexandrian War • Birth of Caesarion & Nile Cruise • Cleopatra in Rome & 44 BC',
        lessonIndices: [3, 4, 5],
        cover: {
          img: '/images/ocr_ancient/cleo_eid_mar_coin.jpg',
          title: 'Gold EID MAR Coin of Marcus Junius Brutus',
          date: '43–42 BC',
          repo: 'British Museum Loan / Numismatic Record',
          caption: 'Struck by Caesar’s assassin Brutus, displaying the freedman’s pileus cap of liberty flanked by two daggers above the inscription EID MAR (Ides of March).',
          clues: [
            'Read the bold Latin legend EID·MAR marking 15 March 44 BC.',
            'Identify the central pileus liberty cap worn by emancipated slaves in Rome.',
            'Consider why Caesar’s murder forced Cleopatra and Caesarion to leave Rome at once.',
          ],
          discussion: 'How far did Cleopatra’s royal presence in Rome between 46 and 44 BC fuel Republican fears that Julius Caesar wanted to become a king?',
        },
      },
      {
        ktId: 'KT3',
        ktNum: 3,
        dateRange: '42–34 BC',
        title: 'Cleopatra and Mark Antony in the East',
        subtitle: 'Meeting at Tarsus (41 BC) • Territorial Grants & Parthian Campaign • The Donations of Alexandria',
        lessonIndices: [6, 7, 8],
        cover: {
          img: '/images/ocr_ancient/cleo_dendera_relief.jpg',
          title: 'Cleopatra VII & Ptolemy XV Caesarion at the Temple of Hathor, Dendera',
          date: 'c. 44–30 BC',
          repo: 'Dendera Temple Complex, Upper Egypt',
          caption: 'Monumental Egyptian temple relief showing young Caesarion wearing the Double Crown before Hathor/Isis, supported behind him by Queen Cleopatra VII.',
          clues: [
            'Spot Caesarion placed in front as male pharaoh wearing Upper and Lower Egypt’s crown.',
            'Identify Cleopatra behind him wearing the horned solar disc of Isis-Hathor.',
            'Contrast this pious Egyptian mother-pharaoh image with Roman slanders.',
          ],
          discussion: 'Why did Cleopatra present herself and Caesarion as traditional Egyptian deities on Upper Egyptian temple walls while negotiating with Roman triumvirs?',
        },
      },
      {
        ktId: 'KT4',
        ktNum: 4,
        dateRange: '34–30 BC',
        title: 'Propaganda War, Actium and the Fall of Alexandria',
        subtitle: 'Octavian’s Propaganda War • Naval Battle of Actium (31 BC) • Suicides of Antony & Cleopatra',
        lessonIndices: [9, 10, 11],
        cover: {
          img: '/images/ocr_ancient/cleo_praeneste_bireme.jpg',
          title: 'Marble Warship Relief with Crocodile Emblem (Battle of Actium)',
          date: 'c. 30–20 BC',
          repo: 'Vatican Museums, Rome',
          caption: 'Augustan marble relief depicting armoured marines lined along the deck of a banked warship carrying an Egyptian crocodile emblem on its hull.',
          clues: [
            'Spot the carved crocodile along the lower bow symbolising Ptolemaic Egypt.',
            'Count the banked oars and heavily armed legionaries crowded along the fighting deck.',
            'Recall how Octavian framed civil war against Mark Antony as a war against Egypt.',
          ],
          discussion: 'Why was the crocodile symbol so useful to Octavian when celebrating victory over fellow Roman Mark Antony after Actium?',
        },
      },
    ],
  },
};

function esc(s) {
  return String(s ?? '')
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

function stripMdBold(s) {
  return stripTags(String(s || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1'));
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(full)) throw new Error(`Missing workbook cover image: ${full}`);
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function generateQrSvg(url) {
  const qr = QRCode.create(url, { margin: 1 });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) pathD += `M${c},${r}h1v1h-1z `;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#000000" d="${pathD.trim()}"/></svg>`;
}

function deterministicShuffle(arr, seedNum) {
  const out = [...arr];
  let s = seedNum * 9301 + 49297;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function cleanLessonTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
    .replace(/^Lesson\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
    .trim();
}

function extractVocabTerms(lesson, seed) {
  const prose = (lesson.narrative_blocks || []).map((b) => stripTags(b.content || b.text || '').toLowerCase()).join(' ');
  const terms = [];
  for (const v of lesson.vocab || []) {
    const t = String(v.term || v.word || '').trim();
    if (t && !terms.includes(t)) terms.push(t);
  }
  // Supplement from bold spans in narrative_blocks if fewer than 10 terms
  if (terms.length < 10) {
    for (const b of lesson.narrative_blocks || []) {
      const raw = String(b.content || b.text || '');
      const matches = [
        ...(raw.match(/<strong>([^<]{3,32})<\/strong>/gi) || []),
        ...(raw.match(/\*\*([^*]{3,32})\*\*/g) || []),
      ];
      for (const m of matches) {
        const clean = stripTags(m.replace(/\*\*/g, '')).trim();
        if (clean && clean.split(/\s+/).length <= 4 && !terms.some((x) => x.toLowerCase() === clean.toLowerCase())) {
          terms.push(clean);
        }
      }
    }
  }
  // Keep terms verified in prose first
  const verified = terms.filter((t) => prose.includes(t.toLowerCase().split('(')[0].trim()));
  const pool = verified.length >= 10 ? verified.slice(0, 10) : [...verified, ...terms.filter((t) => !verified.includes(t))].slice(0, 10);
  return deterministicShuffle(pool, seed);
}

function buildBookletConfig(unitId, ktId) {
  const uCfg = OCR_WORKBOOK_UNITS[unitId];
  if (!uCfg) throw new Error(`Unknown OCR unit: ${unitId}`);
  const ktMeta = uCfg.kts.find((k) => k.ktId === ktId);
  if (!ktMeta) throw new Error(`Unknown KT ${ktId} for ${unitId}`);

  const rawUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const unitData = rawUnit.data || rawUnit;
  const specJson = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data', 'specifications', uCfg.specFile), 'utf8'));
  const timelineJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'timelines', `${unitId}.json`), 'utf8'));

  const specSection = (specJson.sections || [])[ktMeta.ktNum - 1] || { topics: [] };
  const ktMilestones = (timelineJson.milestones || []).filter((m) => m.era === `kt${ktMeta.ktNum}`);

  const lessons = ktMeta.lessonIndices.map((lIdx, posInKt) => {
    const l = unitData.lessons[lIdx];
    const spreadNum = lIdx + 1;
    const tbStart = spreadNum * 2 + 2;
    const tbEnd = tbStart + 1;
    const wbLeft = posInKt === 0 ? 2 : posInKt === 1 ? 4 : 8;
    const wbRight = wbLeft + 1;
    const qs = (l.exam_practice && l.exam_practice.questions) || [];

    // Rotate Recto exam practice across the 3 lessons so all OCR tariffs are practised
    let rectoMode = '';
    let rectoQuestions = [];
    if (uCfg.studyType === 'period') {
      if (posInKt === 0) {
        rectoMode = 'period_q1_q2'; // Q1(a)-(c) [4m] + Q2 Outline [6m] = 10m
        rectoQuestions = [qs[0], qs[1]].filter(Boolean);
      } else if (posInKt === 1) {
        rectoMode = 'period_q3'; // Passage A + Q3 [10m]
        rectoQuestions = [qs[2]].filter(Boolean);
      } else {
        rectoMode = 'period_q4'; // Passage A + Q4 [15m]
        rectoQuestions = [qs[3]].filter(Boolean);
      }
    } else {
      if (posInKt === 0) {
        rectoMode = 'depth_discrete_explain'; // Q16/11 [5m] + Q19/14 Explain [10m] = 15m
        rectoQuestions = [qs[0], qs[3]].filter(Boolean);
      } else if (posInKt === 1) {
        rectoMode = 'depth_source_pair'; // Set Source A + Learn [5m] + Accuracy [5m] = 10m
        rectoQuestions = [qs[1], qs[2]].filter(Boolean);
      } else {
        rectoMode = 'depth_accuracy_explain'; // Set Source A + Accuracy [5m] + Explain [10m] = 15m
        rectoQuestions = [qs[2], qs[3]].filter(Boolean);
      }
    }

    const stages = (l.workbook_stages || []).map((st, sIdx) => ({
      step: sIdx + 1,
      date: String(st.date || st.dates || '').trim(),
      title: String(st.title || '').trim(),
      questionHeading: stripTags(st.question || st.questionHeading || ''),
      workedExample: ktMeta.ktNum === 1 && posInKt === 0 && sIdx === 0 ? uCfg.workedExampleKt1Stage1 : '',
    }));

    return {
      lIdx,
      posInKt,
      code: `KT ${ktMeta.ktNum}.${posInKt + 1}`,
      slug: l.slug || l.id,
      title: cleanLessonTitle(l.title),
      inquiryQuestion: stripTags(l.enquiry_question || l.inquiry_question || l.subtitle || ''),
      textbookPages: `pp. ${tbStart}–${tbEnd}`,
      wbLeft,
      wbRight,
      stages,
      vocabBank: extractVocabTerms(l, lIdx + 17),
      rectoMode,
      rectoQuestions,
      allExamQuestions: qs,
    };
  });

  // Centrefold: 6 turning points from ktMilestones (3 on p.6, 3 on p.7)
  const cfNodes = ktMilestones.slice(0, 6).map((m, idx) => ({
    nodeNum: idx + 1,
    date: String(m.shortDate || m.date || '').trim(),
    title: String(m.shortTitle || m.title || '').trim(),
    specCode: `KT ${ktMeta.ktNum}.${Math.min(3, Math.floor(idx / 2) + 1)}`,
    teacherLeft: stripMdBold(m.catalyst || m.turningPoint || ''),
    teacherRight: stripMdBold(m.impact || ''),
  }));

  // Page 10 Workout: 6 shuffled chronology items + 3 Cause->Consequence chains
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const orderedSix = ktMilestones.slice(0, 6).map((m, idx) => ({
    chronOrder: idx + 1,
    year: String(m.shortDate || m.date || '').trim(),
    event: stripMdBold(m.title || m.shortTitle || ''),
    catalyst: stripMdBold(m.catalyst || ''),
    impact: stripMdBold(m.impact || ''),
  }));
  const shuffledSix = deterministicShuffle(orderedSix, ktMeta.ktNum * 31 + unitId.length).map((it, idx) => ({
    ...it,
    letter: letters[idx],
  }));

  const causeChains = [0, 2, 4]
    .map((i) => ktMilestones[i])
    .filter(Boolean)
    .map((m) => ({
      cause: `${m.shortDate || m.date}: ${stripMdBold(m.title)}`,
      prompt: 'State one specific historical detail and explain its direct consequence:',
      answer: `${stripMdBold(m.turningPoint)} → ${stripMdBold(m.impact)}`,
    }));

  // Page 11 Closed-Book Mini-Mock: 20m Evaluative Essay from Lesson 3 (or Lesson 2 if Rome Two-Era check)
  const essayCand =
    lessons[2]?.allExamQuestions?.[4] ||
    lessons[1]?.allExamQuestions?.[4] ||
    lessons[0]?.allExamQuestions?.[4];

  return {
    unitId,
    uCfg,
    ktMeta,
    specSection,
    lessons,
    centrefold: {
      leftNodes: cfNodes.slice(0, 3),
      rightNodes: cfNodes.slice(3, 6),
      qrUrl: `${HUB_BASE}/?view=lessons&unit=${unitId}&lesson=${encodeURIComponent(lessons[0].slug)}`,
    },
    workout: {
      chronologyItems: shuffledSix,
      causeChains,
    },
    miniMock: essayCand,
  };
}

function renderFooter(pageNum, booklet, totalPages = 12) {
  if (pageNum === 1 || pageNum === totalPages) {
    return `
      <div class="page-footer-strip">
        <span class="footer-quip">Aligned to Cambridge OCR GCSE (9–1) Ancient History (J198) &bull; Independent publication; not endorsed by OCR</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
  }
  const isEven = pageNum % 2 === 0;
  return isEven
    ? `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip">${esc(booklet.uCfg.courseTitle)} &bull; Key Topic ${booklet.ktMeta.ktNum} Pupil Workbook</span>
      </div>`
    : `
      <div class="page-footer-strip">
        <span class="footer-quip">The History Revision Hub &bull; ${esc(booklet.uCfg.paperHeaderRight)}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

function renderFrontCover(booklet) {
  const { uCfg, ktMeta, specSection, lessons } = booklet;
  const coverB64 = getBase64Image(ktMeta.cover.img);
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${uCfg.unitId}&lesson=${encodeURIComponent(lessons[0].slug)}`);

  const guideCards =
    uCfg.studyType === 'period'
      ? [
          {
            head: 'Q1–Q2 • Recall & Outline',
            badge: '4m + 6m',
            color: '#0369a1',
            desc: 'Q1(a)–(c): rapid factual names/dates (4m). Q2: continuous prose outlining key features/events (6m, AO1).',
          },
          {
            head: 'Q3–Q4 • Unseen Passage',
            badge: '10m + 15m',
            color: '#0f766e',
            desc: 'Quote short phrases from Passage A and test against own knowledge (Q3: 10m; Q4: 15m with AO2 concept).',
          },
          {
            head: uCfg.isTwoEraEssay ? 'Q5* • Two-Era Essay' : 'Q5* • Evaluative Essay',
            badge: '20m + 5 SPaG',
            color: '#b91c1c',
            desc: uCfg.isTwoEraEssay
              ? 'Balanced argument + clinching judgement across AT LEAST TWO ERAS of Roman history (+5 SPaG).'
              : 'Balanced two-sided argument using precise factual evidence + sustained judgement (+5 SPaG).',
          },
        ]
      : [
          {
            head: `${uCfg.qPrefix.discrete} & ${uCfg.qPrefix.learn}`,
            badge: '5m + 5m',
            color: '#0369a1',
            desc: `Discrete recall (5m) + What can we learn from Prescribed Source A using two direct quotes (5m, AO3).`,
          },
          {
            head: `${uCfg.qPrefix.accuracy} & ${uCfg.qPrefix.explain}`,
            badge: '5m + 10m',
            color: '#0f766e',
            desc: `Evaluate Source A accuracy via author/purpose/context (5m, AO3) + Explain second-order concept (10m, 0 AO3).`,
          },
          {
            head: `${uCfg.qPrefix.essay} • Set-Source Essay`,
            badge: '20m (0 SPaG)',
            color: '#b91c1c',
            desc: `Half of marks (10/20 AO3) require quoting AND critically evaluating Prescribed Set Sources alongside AO1/AO2.`,
          },
        ];

  const guideHtml = guideCards
    .map(
      (g) => `
      <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid ${g.color}; border-radius: 3px; padding: 2.5px 5.5px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1px;">
          <strong style="font-size: 6.3pt; color: #0f172a; text-transform: uppercase;">${esc(g.head)}</strong>
          <span style="font-size: 5.8pt; font-weight: 900; background: #f1f5f9; color: ${g.color}; padding: 0.5px 4px; border-radius: 2px;">${esc(g.badge)}</span>
        </div>
        <div style="font-size: 5.9pt; color: #334155; line-height: 1.16;">${esc(g.desc)}</div>
      </div>`
    )
    .join('');

  const topics = specSection.topics || [];
  const plcRowsHtml = topics
    .map((t, tIdx) => {
      const cleanT = String(t.title || '').replace(/^\d+(?:\.\d+)?\s*/, '').trim();
      const headRow = `
        <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; ${tIdx > 0 ? 'border-top: 1.2px solid #0f172a;' : ''}">
          <td colspan="3" style="padding: 2px 7px; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; color: #0f172a;">
            KT ${ktMeta.ktNum}.${tIdx + 1} &bull; ${esc(cleanT)}
          </td>
        </tr>`;
      const itemRows = (t.points || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.8px solid #e2e8f0; background: #ffffff;">
          <td style="padding: 2.2px 7px; font-size: 6.6pt; line-height: 1.15; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 13mm; text-align: center; border-right: 1px solid #cbd5e1;"><span class="chk-box"></span></td>
          <td style="width: 13mm; text-align: center;"><span class="chk-box"></span></td>
        </tr>`
        )
        .join('');
      return headRow + itemRows;
    })
    .join('');

  return `
  <div class="page page-container recto-page" id="page-1" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3px;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px;" data-department-name="The History Department">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <span class="school-brand-target" style="font-size: 10.5pt; font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase; color: #000000;">The History Department</span>
          <span style="font-size: 7.0pt; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; color: #0f172a;">The History Revision Hub &bull; GCSE Pupil Workbook</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 1px; border-top: 1px solid #000000; padding-top: 1.5px;">
          <span style="font-size: 6.4pt; font-weight: 800; text-transform: uppercase; color: #1e293b;">${esc(uCfg.paperHeaderLeft)}</span>
          <span style="font-size: 6.5pt; font-weight: 900; color: #000000;">${esc(uCfg.paperHeaderRight)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 12px; background: #ffffff;">
        <div style="display: grid; grid-template-columns: 2.2fr 1fr 1.2fr; gap: 14px; font-size: 7.6pt;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><strong style="text-transform: uppercase; font-weight: 900;">Name:</strong><div style="flex: 1; border-bottom: 1.3px solid #000000; height: 13px;"></div></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><strong style="text-transform: uppercase; font-weight: 900;">Class:</strong><div style="flex: 1; border-bottom: 1.3px solid #000000; height: 13px;"></div></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><strong style="text-transform: uppercase; font-weight: 900;">Teacher:</strong><div style="flex: 1; border-bottom: 1.3px solid #000000; height: 13px;"></div></div>
        </div>
      </div>

      <div style="border: 1.6px solid ${uCfg.accent}; border-radius: 4px; padding: 4px 9px; background: ${uCfg.accent}; color: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 7px; margin-bottom: 1.5px;">
            <span style="background: ${uCfg.accentPop}; color: #ffffff; font-size: 6.6pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.6px;">
              Key Topic ${ktMeta.ktNum} &bull; ${esc(ktMeta.dateRange)}
            </span>
            <span style="font-size: 6.4pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
              12-Page Booklet &bull; Notes, Centrefold &amp; Mini-Mock
            </span>
          </div>
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.6pt; margin: 0; font-weight: 900; line-height: 1.14; color: #ffffff;">
            ${esc(ktMeta.title)}
          </h1>
          <div style="font-family: 'Georgia', serif; font-size: 7.3pt; color: #e2e8f0; font-style: italic; line-height: 1.18; margin-top: 1px;">
            ${esc(ktMeta.subtitle)}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2px 3px; border-radius: 3px; flex-shrink: 0;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-size: 4.7pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; Quiz Hub</span>
        </div>
      </div>

      <div style="border: 1.6px solid #0f172a; border-radius: 4px; overflow: hidden; background: #ffffff; display: grid; grid-template-columns: 1.08fr 0.92fr; height: 66mm; flex-shrink: 0;">
        <div style="background: #0b1120; display: flex; flex-direction: column; justify-content: space-between; height: 100%; overflow: hidden; border-right: 1.5px solid #0f172a;">
          <div style="flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 3px; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(ktMeta.cover.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div style="background: #020617; color: #e2e8f0; padding: 2px 6px; font-size: 5.7pt; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1e293b; flex-shrink: 0;">
            <span style="font-weight: 700;">${esc(ktMeta.cover.date)}</span>
            <span style="font-weight: 800; color: #94a3b8;">${esc(ktMeta.cover.repo)}</span>
          </div>
        </div>
        <div style="padding: 4.5px 7.5px; display: flex; flex-direction: column; justify-content: space-between; background: #f8fafc; height: 100%;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="font-size: 5.9pt; font-weight: 900; text-transform: uppercase; color: ${uCfg.accentPop};">Cover Source Study</span>
              <span style="font-size: 5.6pt; font-weight: 800; background: #e2e8f0; color: #0f172a; padding: 0.5px 4px; border-radius: 2px;">${esc(ktMeta.cover.date)}</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 900; color: #0f172a; line-height: 1.14; margin-bottom: 2px;">
              ${esc(ktMeta.cover.title)}
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.4pt; color: #1e293b; line-height: 1.2; margin-bottom: 2.5px;">
              ${esc(ktMeta.cover.caption)}
            </div>
            <div style="border-top: 1px solid #cbd5e1; padding-top: 2px;">
              <div style="font-size: 5.7pt; font-weight: 900; text-transform: uppercase; color: #0f172a; margin-bottom: 1px;">3 Details to Spot in This Source:</div>
              ${ktMeta.cover.clues
                .map(
                  (c, idx) => `
              <div style="font-size: 6.1pt; color: #1e293b; line-height: 1.16; margin-bottom: 1px; display: flex; gap: 3.5px;">
                <strong style="color: ${uCfg.accentPop}; flex-shrink: 0;">${idx + 1}.</strong><span>${esc(c)}</span>
              </div>`
                )
                .join('')}
            </div>
          </div>
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-left: 3px solid ${uCfg.accentPop}; border-radius: 2px; padding: 2px 5px;">
            <div style="font-size: 6.0pt; line-height: 1.16; color: #0f172a;">
              <strong style="text-transform: uppercase; color: ${uCfg.accentPop}; font-size: 5.7pt;">Class Discussion:</strong> <em>${esc(ktMeta.cover.discussion)}</em>
            </div>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex-shrink: 0;">
        ${guideHtml}
      </div>

      <div style="border: 1.5px solid #0f172a; border-radius: 4px; overflow: hidden; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff; border-bottom: 1.5px solid #0f172a;">
              <th style="padding: 2.5px 7px; text-align: left; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid #334155;">
                Hub Topic Checklist &bull; Key Topic ${ktMeta.ktNum} (${esc(ktMeta.dateRange)})
              </th>
              <th style="width: 13mm; padding: 2.5px 2px; text-align: center; font-size: 5.9pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid #334155;">Taught</th>
              <th style="width: 13mm; padding: 2.5px 2px; text-align: center; font-size: 5.9pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      ${renderFooter(1, booklet, 12)}
    </div>
  </div>`;
}

function renderPassageBox(src) {
  if (!src) return '';
  const text = stripTags(src.content || src.text || '');
  const trimmed = text.length > 520 ? text.slice(0, text.lastIndexOf(' ', 515)) + '…' : text;
  return `
    <div style="border: 1.3px solid #000000; border-left: 3.5px solid #000000; border-radius: 2.5px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #f4f4f5; flex-shrink: 0;">
      <div style="font-size: 6.5pt; font-weight: 900; text-transform: uppercase; color: #000000; margin-bottom: 1px;">
        ${esc(src.title || 'Passage A')}
      </div>
      ${src.provenance ? `<div style="font-size: 6.1pt; font-style: italic; color: #000000; margin-bottom: 2px;">${esc(stripTags(src.provenance))}</div>` : ''}
      <div style="font-family: 'Georgia', serif; font-size: 7.4pt; line-height: 1.24; color: #000000;">
        &ldquo;${esc(trimmed)}&rdquo;
      </div>
    </div>`;
}

function renderLessonSpread(lesson, booklet) {
  const { uCfg } = booklet;
  const lessonQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${uCfg.unitId}&lesson=${encodeURIComponent(lesson.slug)}`);

  const stagesHtml = lesson.stages
    .map(
      (st) => `
      <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
        <div style="background: #f4f4f5; color: #000000; padding: 2px 6.5px; display: flex; align-items: baseline; gap: 5px; border-bottom: 1.1px solid #000000; flex-shrink: 0;">
          <span style="background: #000000; color: #ffffff; font-size: 6.5pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">Stage ${st.step}</span>
          ${st.date ? `<span style="font-size: 6.8pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(st.date)}</span><span style="font-weight: 900; font-size: 7pt;">&bull;</span>` : ''}
          <span style="font-family: 'Georgia', serif; font-size: 7.6pt; font-weight: 700; color: #000000; line-height: 1.15; flex: 1; min-width: 0;">${esc(st.questionHeading)}</span>
        </div>
        ${
          st.workedExample
            ? `<div style="padding: 1.5px 6px; font-size: 6.1pt; line-height: 1.18; background: #f4f4f5; border-bottom: 0.9px dashed #000000; color: #000000; flex-shrink: 0;"><strong>Worked Shorthand Note:</strong> <em>${esc(st.workedExample)}</em></div>`
            : ''
        }
        <div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: space-evenly; padding: 0 5px;"></div>
      </div>`
    )
    .join('\n');

  const vocabHtml = lesson.vocabBank
    .map(
      (term) => `
      <div style="display: flex; align-items: center; gap: 3.5px; font-size: 6.0pt; font-weight: 700; color: #000000; line-height: 1.14; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
        <span style="display: inline-block; width: 8px; height: 8px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
        <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
      </div>`
    )
    .join('\n');

  // Build Recto Exam Practice HTML (strictly content-neutral scaffolds, 8.5mm line pitch)
  let rectoBodyHtml = '';
  let rectoMarksLabel = '';
  const rqs = lesson.rectoQuestions;

  if (lesson.rectoMode === 'period_q1_q2') {
    const q1 = rqs[0] || {};
    const q2 = rqs[1] || {};
    rectoMarksLabel = '10 Marks Total • 12 Minutes';
    const q1Lines = String(q1.question || '').split(/\n/).filter(Boolean);
    rectoBodyHtml = `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${esc(q1.q_number || 'Q1(a)–(c)')} &bull; Discrete Factual Recall (4 mins)</strong>
          <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        ${q1Lines
          .map(
            (ln) => `
          <div style="font-family: 'Georgia', serif; font-size: 7.7pt; font-weight: 700; line-height: 1.18; margin-top: 2px;">${esc(ln)}</div>
          <div class="task-line"></div>`
          )
          .join('')}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${esc(q2.q_number || 'Q2')} &bull; Outline Key Features / Events [6 Marks] (8 mins)</strong>
          <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 6</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px;">${esc(q2.question || '')}</div>
        <div style="font-size: 6.2pt; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>OCR Q2 Method:</strong> Write continuous prose covering 2–3 clear, accurate historical developments in sequence. <em>Analytical Connectives: Initially... &bull; Following this... &bull; Furthermore...</em>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin-bottom: 3px;"></div>`;
  } else if (lesson.rectoMode === 'period_q3' || lesson.rectoMode === 'period_q4') {
    const q = rqs[0] || {};
    const src = (q.sources && q.sources[0]) || null;
    const isQ4 = lesson.rectoMode === 'period_q4';
    rectoMarksLabel = isQ4 ? '15 Marks Total • 18 Minutes' : '10 Marks Total • 12 Minutes';
    rectoBodyHtml = `
      ${renderPassageBox(src)}
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${esc(q.q_number || (isQ4 ? 'Q4' : 'Q3'))} &bull; Unseen Ancient Passage Analysis [${q.marks || (isQ4 ? 15 : 10)} Marks]</strong>
          <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${q.marks || (isQ4 ? 15 : 10)}</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.5pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px;">${esc(q.question || '')}</div>
        <div style="font-size: 6.1pt; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>OCR Passage Method:</strong> Quote 2–3 short phrases directly from Passage A &rarr; pair each quote with specific wider historical knowledge${isQ4 ? ' &rarr; reach a clear judgement on the second-order concept' : ' (zero generic author-bias waffle)'}. <em>Connectives: Passage A states &ldquo;...&rdquo;, which reflects... &bull; However, wider evidence shows...</em>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin-bottom: 3px;"></div>`;
  } else if (lesson.rectoMode === 'depth_discrete_explain') {
    const qDisc = rqs[0] || {};
    const qExp = rqs[1] || {};
    rectoMarksLabel = '15 Marks Total • 15 Minutes';
    const dLines = String(qDisc.question || '').split(/\n/).filter(Boolean);
    rectoBodyHtml = `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${esc(qDisc.q_number || 'Discrete Recall')} &bull; Rapid Knowledge Starter [5 Marks]</strong>
          <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 5</span>
        </div>
        ${dLines
          .map(
            (ln) => `
          <div style="font-family: 'Georgia', serif; font-size: 7.6pt; font-weight: 700; line-height: 1.18; margin-top: 2px;">${esc(ln)}</div>
          <div class="task-line"></div>`
          )
          .join('')}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${esc(qExp.q_number || 'Explain')} &bull; Second-Order Analysis [10 Marks &bull; 0 AO3]</strong>
          <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 10</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.5pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px;">${esc(qExp.question || '')}</div>
        <div style="font-size: 6.1pt; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>OCR 10-Mark Explain Method:</strong> Develop 2–3 analytical paragraphs explaining <em>why / how far</em> using precise AO1 facts (zero source evaluation needed on this question). <em>Connectives: Consequently... &bull; This directly enabled... &bull; Equally significant was...</em>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin-bottom: 3px;"></div>`;
  } else if (lesson.rectoMode === 'depth_source_pair') {
    const qLearn = rqs[0] || {};
    const qAcc = rqs[1] || {};
    const src = (qLearn.sources && qLearn.sources[0]) || (qAcc.sources && qAcc.sources[0]) || null;
    rectoMarksLabel = '10 Marks Total • 12 Minutes';
    rectoBodyHtml = `
      ${renderPassageBox(src)}
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 4px; margin-bottom: 3px;">
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
            <strong style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${esc(qLearn.q_number || 'Learn')} &bull; What Can We Learn? [5 Marks &bull; AO3]</strong>
            <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 5</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${esc(qLearn.question || '')}</div>
          <div style="font-size: 6.0pt; border-top: 0.8px dashed #000000; padding-top: 1px; margin-bottom: 2px; flex-shrink: 0;"><strong>Method:</strong> Quote two short details from Passage A and state clearly what each reveals.</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>

        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
            <strong style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${esc(qAcc.q_number || 'Accuracy')} &bull; Evaluate Source Accuracy [5 Marks &bull; AO3]</strong>
            <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 5</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${esc(qAcc.question || '')}</div>
          <div style="font-size: 6.0pt; border-top: 0.8px dashed #000000; padding-top: 1px; margin-bottom: 2px; flex-shrink: 0;"><strong>Method:</strong> Test specific claims in the passage against the ancient author’s sources, purpose, and wider historical facts.</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>
      </div>`;
  } else {
    // depth_accuracy_explain
    const qAcc = rqs[0] || {};
    const qExp = rqs[1] || {};
    const src = (qAcc.sources && qAcc.sources[0]) || null;
    rectoMarksLabel = '15 Marks Total • 17 Minutes';
    rectoBodyHtml = `
      ${renderPassageBox(src)}
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 4px; margin-bottom: 3px;">
        <div style="flex: 0.9; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
            <strong style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${esc(qAcc.q_number || 'Accuracy')} &bull; Prescribed Source Accuracy [5 Marks &bull; AO3]</strong>
            <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 5</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${esc(qAcc.question || '')}</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>

        <div style="flex: 1.1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
            <strong style="font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${esc(qExp.q_number || 'Explain')} &bull; Second-Order Analysis [10 Marks &bull; 0 AO3]</strong>
            <span class="mark-pill">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 10</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${esc(qExp.question || '')}</div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between;"></div>
        </div>
      </div>`;
  }

  return `
  <!-- PAGE ${lesson.wbLeft}: VERSO ENQUIRY NOTES (${lesson.code}) -->
  <div class="page page-container verso-page interior-monochrome" id="page-${lesson.wbLeft}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
            <span style="font-size: 6.8pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${esc(lesson.code)} &bull; 5-Stage Enquiry Notes
            </span>
            <span style="font-size: 6.6pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${esc(lesson.textbookPages)}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.8pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(lesson.inquiryQuestion)}
          </h2>
          <div style="font-size: 6.6pt; font-weight: 700; color: #000000; line-height: 1.14;">
            ${esc(lesson.title)}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${lessonQr}</div>
          <span style="font-size: 4.6pt; font-weight: 900; text-transform: uppercase; margin-top: 1px;">Audio &bull; Quiz</span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-size: 5.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabHtml}
        </div>
      </div>

      ${renderFooter(lesson.wbLeft, booklet, 12)}
    </div>
  </div>

  <!-- PAGE ${lesson.wbRight}: RECTO OCR J198 EXAM PRACTICE (${lesson.code}) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${lesson.wbRight}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <span style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
          ${esc(lesson.code)} &bull; ${esc(uCfg.paperHeaderRight)} Practice
        </span>
        <span style="font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${esc(rectoMarksLabel)}
        </span>
      </div>

      ${rectoBodyHtml}

      ${renderFooter(lesson.wbRight, booklet, 12)}
    </div>
  </div>`;
}

function renderCentrefoldSpread(booklet) {
  const { ktMeta, centrefold } = booklet;
  const qrSvg = generateQrSvg(centrefold.qrUrl);

  const renderNodes = (nodes) =>
    nodes
      .map(
        (n) => `
      <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
          <div style="flex: 1; text-align: right; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
            &#9666; Causes, Actors &amp; Ancient Evidence
          </div>
          <div style="background: #000000; color: #ffffff; padding: 4px 9px; border-radius: 20px; font-size: 7.0pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
            <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.1pt; font-weight: 900;">${esc(n.date)}</span>
            <span style="color: #ffffff;">${esc(n.title)}</span>
            <span style="font-size: 5.9pt; font-weight: 700; color: #ffffff;">(${esc(n.specCode)})</span>
          </div>
          <div style="flex: 1; text-align: left; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
            Direct Consequences &amp; Significance &#9656;
          </div>
        </div>
      </div>`
      )
      .join('\n');

  return `
  <!-- PAGES 6–7: DEAD-CENTRE PHYSICAL CENTREFOLD MIND-MAP CANVAS -->
  <div class="page page-container verso-page interior-monochrome" id="page-6" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Centrefold Spread &bull; Part 1 (pp. 6–7)</span>
          <span style="font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">Key Topic ${ktMeta.ktNum} (${esc(ktMeta.dateRange)})</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Key Topic ${ktMeta.ktNum} Specification Spine &amp; Dual-Pathway Canvas (Nodes 1–3)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2px 6px; font-size: 6.4pt; line-height: 1.2;">
          <strong>DUAL-PATHWAY REVISION CANVAS:</strong> Choose <strong>Pathway A (Dual-Coding Sketches + Labels)</strong> OR <strong>Pathway B (Structured Mind-Map Branches)</strong> around each turning point across the open centrefold.
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 18px; bottom: 18px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(centrefold.leftNodes)}
      </div>

      <div style="text-align: right; font-size: 6.3pt; font-weight: 800; text-transform: uppercase; padding-bottom: 1px; flex-shrink: 0;">
        Specification Spine Continues Across Open Centrefold (Page 7) &rarr;
      </div>
      ${renderFooter(6, booklet, 12)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-7" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Centrefold Spread &bull; Part 2 (pp. 6–7)</span>
            <span style="font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">Interactive Timeline QR &rarr;</span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Key Topic ${ktMeta.ktNum} Climax, Turning Points &amp; Consequences (Nodes 4–6)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2px 6px; font-size: 6.4pt; line-height: 1.2;">
            <strong>CONSOLIDATE &amp; REHEARSE:</strong> Add key dates, ancient authors/inscriptions, and causal links before attempting the closed-book Mini-Mock on Pages 10–11.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-size: 4.6pt; font-weight: 900; text-transform: uppercase; margin-top: 1px;">Living Timeline</span>
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 18px; bottom: 18px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(centrefold.rightNodes)}
      </div>

      <div style="text-align: right; font-size: 6.3pt; font-weight: 800; text-transform: uppercase; padding-bottom: 1px; flex-shrink: 0;">
        Key Topic ${ktMeta.ktNum} Chronological Spine Complete &#10003;
      </div>
      ${renderFooter(7, booklet, 12)}
    </div>
  </div>`;
}

function renderWorkoutAndMiniMockSpread(booklet) {
  const { uCfg, ktMeta, workout, miniMock } = booklet;
  const seqRows = workout.chronologyItems
    .map(
      (it) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-size: 7.4pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${it.letter}</td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.4pt; line-height: 1.16; border-right: 1px solid #000000;">${esc(it.event)}</td>
        <td style="width: 24mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.2px solid #000000; height: 13px; width: 100%;"></div></td>
        <td style="width: 15mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 17px; height: 15px; border: 1.3px solid #000000; border-radius: 2px;"></span></td>
      </tr>`
    )
    .join('\n');

  const chainCards = workout.causeChains
    .map(
      (ch) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1.5px;">
          <div style="font-size: 7.0pt; font-weight: 900; color: #000000;">${esc(ch.cause)}</div>
          <div style="font-size: 6.1pt; font-style: italic; color: #000000;">${esc(ch.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly;"></div>
      </div>`
    )
    .join('\n');

  const isPeriod = uCfg.studyType === 'period';
  const essayMaxMarks = isPeriod ? '25 (20 + 5 SPaG)' : '20';
  const essayRuleBanner = isPeriod
    ? uCfg.isTwoEraEssay
      ? '<strong>OCR J198/02 Q5* Two-Era Essay Rule (20m + 5 SPaG):</strong> Build a balanced two-sided argument drawing specific historical examples from <strong>AT LEAST TWO ERAS</strong> of Roman history, ending with a clinching judgement.'
      : '<strong>OCR J198/01 Q5* Period Essay Rule (20m + 5 SPaG):</strong> Build a balanced two-sided argument supported by precise AO1 dates, individuals, and events, reaching a sustained clinching judgement.'
    : `<strong>OCR Depth Study ${esc(uCfg.qPrefix.essay)} Set-Source Essay Rule (20m &bull; 10 AO1/AO2 + 10 AO3):</strong> Half of your marks come from quoting AND critically evaluating <strong>Prescribed Ancient Sources</strong> (author, purpose, reliability) alongside balanced historical knowledge.`;

  return `
  <!-- PAGE 10: CONSOLIDATION WORKOUT -->
  <div class="page page-container verso-page interior-monochrome" id="page-10" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${ktMeta.ktNum} Consolidation Workout</span>
          <span class="mark-pill">Score: &nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; margin: 0; font-weight: 900;">Chronological Sequencing &amp; Causal Consequence Chains</h2>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-size: 6.6pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–F in Chronological Order (1 = Earliest, 6 = Latest) &amp; Write the Date BC</span>
          <span>[6 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-size: 6.0pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">Specification Turning Point</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Date (BC)</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRows}</tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Turning Point &rarr; Direct Historical Consequence Chains</span>
        <span style="font-size: 6.7pt; font-weight: 900;">[3 &times; 2m = 6 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3.5px; margin-bottom: 2px;">
        ${chainCards}
      </div>

      ${renderFooter(10, booklet, 12)}
    </div>
  </div>

  <!-- PAGE 11: CLOSED-BOOK END-OF-TOPIC EVALUATIVE ESSAY MINI-MOCK -->
  <div class="page page-container recto-page interior-monochrome" id="page-11" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.6px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 2px; margin-bottom: 2.5px;">
          <span style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book End-of-Topic Mini-Mock &bull; 25 Minutes</span>
          <span class="mark-pill" style="background: #ffffff;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${essayMaxMarks}</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; line-height: 1.2; margin-bottom: 2.5px;">
          ${esc(miniMock?.q_number || 'Essay')} &nbsp;${esc(miniMock?.question || '')}
        </div>
        <div style="font-size: 6.1pt; line-height: 1.2; border-top: 0.8px dashed #000000; padding-top: 2px;">
          ${essayRuleBanner}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; margin: 1px 0 4px 0;"></div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-size: 6.2pt; font-weight: 700;">Record score on Back Cover (Page 12)</span>
        </div>
        <div style="font-size: 6.5pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-size: 6.5pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span style="white-space: nowrap;">Next-Step Target (EBI):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
      </div>

      ${renderFooter(11, booklet, 12)}
    </div>
  </div>`;
}

function renderBackCover(booklet) {
  const { uCfg, ktMeta, lessons } = booklet;
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${uCfg.unitId}`);
  const quizQr = generateQrSvg(`${HUB_BASE}/?view=arcade&unit=${uCfg.unitId}`);
  const isPeriod = uCfg.studyType === 'period';
  const mockDenom = isPeriod ? 25 : 20;

  const ledgerRows = lessons
    .map((l) => {
      const maxM = l.rectoMode === 'period_q1_q2' || l.rectoMode === 'period_q3' || l.rectoMode === 'depth_source_pair' ? 10 : 15;
      return `
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 5px 7px; font-weight: 900; color: ${uCfg.accent}; white-space: nowrap; border-right: 1px solid #cbd5e1;">${esc(l.code)}<div style="font-size: 5.8pt; color: #64748b;">pp. ${l.wbLeft}–${l.wbRight}</div></td>
          <td style="padding: 5px 7px; border-right: 1px solid #cbd5e1;"><div style="font-weight: 800; font-size: 7.4pt; color: #0f172a;">${esc(l.title)}</div><div style="font-family: 'Georgia', serif; font-style: italic; font-size: 6.5pt; color: #475569;">${esc(l.inquiryQuestion)}</div></td>
          <td style="text-align: center; font-weight: 800; border-right: 1px solid #cbd5e1;">/ 5</td>
          <td style="text-align: center; font-weight: 800; border-right: 1px solid #cbd5e1;">/ 10</td>
          <td style="text-align: center; font-weight: 900; color: ${uCfg.accent};">/ ${maxM}</td>
        </tr>`;
    })
    .join('\n');

  return `
  <!-- PAGE 12: FULL-COLOUR OUTSIDE BACK COVER -->
  <div class="page page-container verso-page" id="page-12" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 4px;">
      <div style="background: ${uCfg.accent}; color: #ffffff; padding: 6px 10px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-size: 6.4pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #cbd5e1;">The History Revision Hub &bull; Assessment &amp; Revision Ledger</div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.2pt; margin: 1px 0 0 0; font-weight: 900;">Key Topic ${ktMeta.ktNum}: ${esc(ktMeta.title)}</h2>
        </div>
        <span style="background: ${uCfg.accentPop}; color: #ffffff; font-size: 6.8pt; font-weight: 900; padding: 2px 8px; border-radius: 3px; text-transform: uppercase;">${esc(ktMeta.dateRange)}</span>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; background: #ffffff;">
        <div style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; padding: 3.5px 8px; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; color: #0f172a;">
          OCR GCSE (9–1) Ancient History Level Descriptors (20-Mark Essay Benchmark)
        </div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); font-size: 6.1pt; line-height: 1.2;">
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1;"><strong style="color:#64748b;display:block;">Level 1 (1–4m)</strong>Basic general assertions; minimal historical detail.</div>
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1;"><strong style="color:#475569;display:block;">Level 2 (5–8m)</strong>Simple narrative description; implicit relevance.</div>
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1;"><strong style="color:#0369a1;display:block;">Level 3 (9–12m)</strong>Sound factual support; mainly one-sided or asserted.</div>
          <div style="padding: 4px 6px; border-right: 1px solid #cbd5e1;"><strong style="color:#0f766e;display:block;">Level 4 (13–16m)</strong>Balanced two-sided analysis + clear supported judgement.</div>
          <div style="padding: 4px 6px; background: #f0fdf4;"><strong style="color:#065f46;display:block;">Level 5 (17–20m)</strong>Sustained clinching evaluation${isPeriod ? (uCfg.isTwoEraEssay ? ' across >= 2 eras' : ' + precise AO1/AO2') : ' + critical Set-Source AO3'}.</div>
        </div>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f172a; color: #ffffff; padding: 3.5px 8px; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>Key Topic ${ktMeta.ktNum} Fast-Marking Progress Ledger</span>
          <span>Target Grade: _____</span>
        </div>
        <table style="width: 100%; flex: 1; border-collapse: collapse; font-size: 7.0pt;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.2px solid #0f172a; font-size: 6.2pt; text-transform: uppercase;">
              <th style="padding: 3.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Enquiry</th>
              <th style="padding: 3.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Topic &amp; Key Question</th>
              <th style="width: 16mm; padding: 3.5px 3px; border-right: 1px solid #cbd5e1;">5 Stages</th>
              <th style="width: 16mm; padding: 3.5px 3px; border-right: 1px solid #cbd5e1;">Vocab</th>
              <th style="width: 19mm; padding: 3.5px 3px;">Exam Task</th>
            </tr>
          </thead>
          <tbody>
            ${ledgerRows}
            <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 4.5px 7px; font-weight: 900; border-right: 1px solid #cbd5e1;">KT ${ktMeta.ktNum}.W<div style="font-size:5.8pt;color:#64748b;">pp. 6–7, 10</div></td>
              <td style="padding: 4.5px 7px; font-weight: 800; border-right: 1px solid #cbd5e1;">Centrefold Spine Canvas &amp; Consolidation Workout</td>
              <td colspan="2" style="text-align: center; font-size: 6.3pt; font-weight: 700; border-right: 1px solid #cbd5e1;">Centrefold Checked &#9633;</td>
              <td style="text-align: center; font-weight: 900;">/ 12</td>
            </tr>
            <tr style="background: #fef2f2;">
              <td style="padding: 4.5px 7px; font-weight: 900; color: #991b1b; border-right: 1px solid #cbd5e1;">MOCK<div style="font-size:5.8pt;color:#64748b;">Page 11</div></td>
              <td style="padding: 4.5px 7px; font-weight: 800; color: #991b1b; border-right: 1px solid #cbd5e1;">Closed-Book Evaluative Essay Mini-Mock</td>
              <td colspan="2" style="text-align: center; font-size: 6.3pt; font-weight: 700; border-right: 1px solid #cbd5e1;">DIRT Completed &#9633;</td>
              <td style="text-align: center; font-weight: 900; color: #991b1b;">/ ${mockDenom}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; padding: 5px 9px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
          <strong style="font-size: 6.9pt; text-transform: uppercase; color: #0f172a;">Teacher / Peer Booklet Sign-Off &amp; Revision Priorities</strong>
          <span style="font-size: 6.3pt; font-weight: 700; color: #475569;">Parent / Carer Initials: __________</span>
        </div>
        <div class="task-line" style="border-bottom-color: #64748b;"></div>
        <div class="task-line" style="border-bottom-color: #64748b;"></div>
        <div class="task-line" style="border-bottom-color: #64748b;"></div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div style="border: 1.3px solid #0f172a; border-radius: 4px; padding: 4px 8px; display: flex; align-items: center; gap: 8px; background: #f8fafc;">
          <div style="width: 14mm; height: 14mm; flex-shrink: 0; border: 1px solid #0f172a; padding: 1px; background: #ffffff;">${hubQr}</div>
          <div>
            <div style="font-size: 6.8pt; font-weight: 900; text-transform: uppercase; color: #0f172a;">Interactive Course Hub</div>
            <div style="font-size: 6.0pt; color: #334155; line-height: 1.2;">Scan for Studio audio narration, Visual Story Sheets, primary sources, and interactive WAGOLLs.</div>
          </div>
        </div>
        <div style="border: 1.3px solid #0f172a; border-radius: 4px; padding: 4px 8px; display: flex; align-items: center; gap: 8px; background: #f8fafc;">
          <div style="width: 14mm; height: 14mm; flex-shrink: 0; border: 1px solid #0f172a; padding: 1px; background: #ffffff;">${quizQr}</div>
          <div>
            <div style="font-size: 6.8pt; font-weight: 900; text-transform: uppercase; color: #0f172a;">240-Question Quiz &amp; Arcade</div>
            <div style="font-size: 6.0pt; color: #334155; line-height: 1.2;">Practise flashcards, gap-fills, Plenary Standoffs, and timed OCR retrieval drills on mobile or tablet.</div>
          </div>
        </div>
      </div>

      ${renderFooter(12, booklet, 12)}
    </div>
  </div>`;
}

function buildBookletHtml(unitId, ktId) {
  const booklet = buildBookletConfig(unitId, ktId);
  const { uCfg, ktMeta, lessons } = booklet;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(uCfg.courseTitle)} — Key Topic ${ktMeta.ktNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 210mm;
      background: #e2e8f0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #000000;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      margin: 0 auto 8mm auto;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .page { margin: 0 !important; box-shadow: none !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .interior-monochrome, .interior-monochrome * {
      color: #000000;
    }
    .chk-box {
      display: inline-block;
      width: 9.5px;
      height: 9.5px;
      border: 1.3px solid #0f172a;
      border-radius: 1.5px;
      background: #ffffff;
    }
    .mark-pill {
      font-size: 6.9pt;
      font-weight: 900;
      border: 1.3px solid #000000;
      padding: 1px 6px;
      border-radius: 2px;
      background: #f4f4f5;
      white-space: nowrap;
    }
    .task-line {
      height: 8.5mm;
      border-bottom: 1.1px solid #000000;
      width: 100%;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #000000;
      padding-top: 1.5px;
      font-size: 6.1pt;
      font-weight: 700;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-page-num { font-weight: 900; }
  </style>
</head>
<body>
  ${renderFrontCover(booklet)}
  ${renderLessonSpread(lessons[0], booklet)}
  ${renderLessonSpread(lessons[1], booklet)}
  ${renderCentrefoldSpread(booklet)}
  ${renderLessonSpread(lessons[2], booklet)}
  ${renderWorkoutAndMiniMockSpread(booklet)}
  ${renderBackCover(booklet)}

  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="flex: 1; height: auto; min-height: 0; border-bottom: 1.1px solid #000000;"></div>')
          .join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;
}

async function compileCourseWorkbooks(unitId, browser) {
  const pubUnitDir = path.join(PUBLIC_DIR, 'units', unitId);
  const srcUnitDir = path.join(ROOT, 'units', unitId);
  const shotsDir = path.join(SHOTS_ROOT, unitId);
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  fs.mkdirSync(shotsDir, { recursive: true });

  const ktPdfs = [];
  const bodyChunks = [];
  let sampleHead = '';
  let sampleTail = '';

  for (const ktId of ['KT1', 'KT2', 'KT3', 'KT4']) {
    const html = buildBookletHtml(unitId, ktId);
    const pubHtml = path.join(pubUnitDir, `pupil_workbook_${ktId}.html`);
    const srcHtml = path.join(srcUnitDir, `pupil_workbook_${ktId}.html`);
    fs.writeFileSync(pubHtml, html, 'utf8');
    fs.writeFileSync(srcHtml, html, 'utf8');

    if (!sampleHead) {
      sampleHead = html.split('<body>')[0];
      sampleTail = '  <script>' + html.split('<script>')[1];
    }
    const inner = (html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '';
    bodyChunks.push(inner);

    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });

    const budget = await auditPageBudget(page, { pageSelector: '.page' });
    const errs = budget.results.filter((r) => r.totalOverflow > 0 || r.footerCollisionPx > 0 || r.clutterViolations.length > 0 || r.isCroppedSource);
    if (errs.length > 0) {
      console.error(`❌ Workbook budget error on ${unitId} ${ktId}:`, JSON.stringify(errs, null, 2));
      throw new Error(`Workbook page budget check failed on ${unitId} ${ktId}`);
    }

    // Save calibrated HTML with populated writing lines
    const calibrated = await page.content();
    fs.writeFileSync(pubHtml, calibrated, 'utf8');
    fs.writeFileSync(srcHtml, calibrated, 'utf8');

    // Render QA screenshots for KT1 of every course (Cover p.1, Verso p.2, Recto p.3, Recto Passage p.5, Centrefold pp.6-7, Workout/Mock pp.10-11, Back p.12)
    if (ktId === 'KT1') {
      const pageEls = await page.$$('.page');
      for (const pNum of [1, 2, 3, 5, 6, 7, 10, 11, 12]) {
        if (pageEls[pNum - 1]) {
          await pageEls[pNum - 1].screenshot({ path: path.join(shotsDir, `${ktId}_p${String(pNum).padStart(2, '0')}.png`) });
        }
      }
    }

    const pdfPath = path.join(PDFS_DIR, `${unitId}_pupil_workbook_${ktId}.pdf`);
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 12) {
      throw new Error(`❌ Skia Spillover on ${unitId} ${ktId}: expected 12 pages, got ${parsed.numpages}!`);
    }
    ktPdfs.push(pdfPath);
    console.log(`✅ Workbook ${unitId} ${ktId}: 12/12 pages · 0px overflow`);
  }

  // Merge KT1..KT4 into 48-page Master Course Pupil Workbook
  const merged = await PDFDocument.create();
  for (const p of ktPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }
  const mergedBytes = await merged.save();
  const masterPdf = path.join(PDFS_DIR, `${unitId}_pupil_workbook_master.pdf`);
  const stdPdf = path.join(PDFS_DIR, `${unitId}_pupil_workbook.pdf`);
  fs.writeFileSync(masterPdf, mergedBytes);
  fs.writeFileSync(stdPdf, mergedBytes);

  const mParsed = await pdfParse(Buffer.from(mergedBytes));
  if (mParsed.numpages !== 48) {
    throw new Error(`❌ Merged workbook ${unitId} expected 48 pages, got ${mParsed.numpages}`);
  }

  const masterHtml = `${sampleHead}<body>\n${bodyChunks.join('\n')}\n${sampleTail}`;
  fs.writeFileSync(path.join(pubUnitDir, 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(srcUnitDir, 'pupil_workbook.html'), masterHtml, 'utf8');
  console.log(`✅ Merged Master Workbook ${unitId}: 48/48 pages`);
}

async function main() {
  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(OCR_WORKBOOK_UNITS) : [arg];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const u of targets) {
      await compileCourseWorkbooks(u, browser);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ OCR WORKBOOK COMPILATION FAILED:', err);
    process.exit(1);
  });
}

module.exports = { OCR_WORKBOOK_UNITS, buildBookletConfig, compileCourseWorkbooks };
