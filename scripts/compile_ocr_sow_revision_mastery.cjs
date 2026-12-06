/**
 * scripts/compile_ocr_sow_revision_mastery.cjs
 *
 * Compiles the remaining 3 Print Tiers across all 4 Cambridge OCR GCSE (9–1) Ancient History (J198) courses:
 *   1. Walk-In GCSE Teacher Guide & 12-Lesson Scheme of Work (13 Pages A4, staffOnly):
 *      - public/units/<unit>/<unit>_scheme_of_work.html (+ units/<unit>/ mirror)
 *      - public/pdfs/<unit>_scheme_of_work.pdf
 *   2. Visual Revision Guide (& Prescribed Set Sources Companion on Alexander & Cleopatra):
 *      - public/units/<unit>/revision_guide.html (+ units/<unit>/ mirror)
 *      - public/pdfs/<unit>_revision_guide.pdf (Exact 20 Pages on Period Studies; Exact 24 Pages on Depth Studies)
 *   3. J198 Mastery Exam Pack (3 Full Timed Section Mock Papers + Examiner Mark Schemes & Green-Quoted WAGOLLs):
 *      - public/units/<unit>/mastery_pack_full.html (+ units/<unit>/ mirror)
 *      - public/pdfs/<unit>_mastery_pack.pdf (Exact 24 Pages across all 4 courses)
 *
 * Enforces strict pdf-parse page-count gates, 0px overflow auto-calibration, institutional neutrality,
 * and Cambridge OCR Non-Endorsement Notices.
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const UNITS_META = {
  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    title: 'The Persian Empire, 559–465 BC',
    paperCode: 'J198/01 Section A • Compulsory Period Study',
    studyType: 'period',
    isTwoEra: false,
    accent: '#0f172a',
    accentMid: '#0369a1',
    accentWarm: '#9a3412',
    coverImg: '/images/ocr_ancient/persia_bisitun_relief_darius.jpg',
    revPages: 20,
    spagBank: [
      ['Achaemenid', 'Royal Persian dynasty claiming descent from Achaemenes (crystallised under Darius I).'],
      ['Anshan', 'Ancient highland capital in Persis where Cyrus II succeeded as king in 559 BC.'],
      ['Pasargadae', 'Ceremonial garden-palace and tomb capital founded by Cyrus the Great in Persis.'],
      ['Persepolis (Parsa)', 'Monumental terrace palace complex founded by Darius I and expanded by Xerxes I.'],
      ['Satrap / Satrapy', 'Provincial governor ("protector of the kingdom") administering a tax-paying province.'],
      ['Ahuramazda', 'Supreme wise creator god invoked by Darius I and Xerxes I in royal inscriptions.'],
      ['Bardiya / Smerdis', 'Younger brother of Cambyses II; overthrown in 522 BC (called "Gaumata" by Darius).'],
      ['Bisitun Inscription', 'Trilingual cliff relief recording Darius I’s 522–521 BC coup and suppression of nine revolts.'],
      ['Udjahorresnet', 'Egyptian admiral and priest of Sais whose statue records Cambyses honouring Neith.'],
      ['Hellespont', 'Narrow sea strait bridged with pontoon boats by Xerxes’ engineers in 480 BC.'],
      ['Thermopylae', 'Narrow coastal pass defended by King Leonidas in August 480 BC before Athens burned.'],
      ['Eurymedon', 'Double river-mouth battle (c. 466 BC) where Athenian general Cimon defeated Persian forces.'],
    ],
    thematicGrids: [
      {
        kicker: 'THEMATIC COMPARISON GRID 1 • IMPERIAL EXPANSION & MILITARY STRATEGY',
        title: 'Comparing Expansion Across All Four Achaemenid Kings (559–465 BC)',
        cols: ['Monarch & Reign', 'Major Conquests & Campaigns', 'Military Methods & Logistics', 'Limits / Setbacks'],
        rows: [
          ['Cyrus II (559–530 BC)', 'Media (550 BC), Lydia & Ionia (c. 546 BC), Babylon (539 BC).', 'Winter march on Sardis, Thymbra camels vs cavalry, siege ramps, Opis battle.', 'Killed campaigning on northeastern steppe (Massagetae, 530 BC).'],
          ['Cambyses II (530–522 BC)', 'Egypt (Pelusium & Memphis, 525 BC); submission of Cyprus, Libya & Cyrene.', 'Phoenician/Cypriot fleet built from scratch + Arabian camel water-depots across Sinai.', 'Failed Nubian & Siwa expeditions; died during 522 BC revolt in Iran.'],
          ['Darius I (522–486 BC)', 'Crushed 19 battles / 9 rebel kings; Indus valley, Thrace, Aegean islands.', 'Bosphorus & Danube pontoon bridges, Phoenician navy, siege engineering at Miletus.', 'Scythian scorched-earth retreat; defeated by hoplites at Marathon (490 BC).'],
          ['Xerxes I (486–465 BC)', 'Crushed Egypt (485 BC) & Babylon (484 BC); Macedon, Thessaly, Boeotia & Athens.', 'Athos canal, twin Hellespont bridges, Thracian supply depots, huge multi-ethnic fleet.', 'Naval defeat at Salamis (480), Plataea & Mycale (479), Eurymedon (c. 466 BC).'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 2 • TREATMENT OF CONQUERED PEOPLES & RELIGION',
        title: 'Tolerance, Co-Option or Repression? Near Eastern vs Greek Evidence',
        cols: ['King', 'Conciliatory / Pragmatic Actions', 'Harsh / Coercive Actions', 'Key Primary Evidence'],
        rows: [
          ['Cyrus II', 'Protected Esagila at Babylon; restored Mesopotamian & Jewish cults/exiles; kept Median & Lydian elites.', 'Slaughtered resisting Babylonian troops at Opis; enslaved rebel Ionian cities like Priene.', 'Cyrus Cylinder, Nabonidus Chronicle, Ezra 1 & 6, Isaiah 45, Herodotus 1.'],
          ['Cambyses II', 'Adopted pharaonic titulary (Mesuti-Re); cleared Neith’s temple at Sais; buried Apis bull in 524 BC.', 'Cut temple revenues via fiscal decree; executed rebel magistrates after Memphis revolt.', 'Statue of Udjahorresnet, Serapeum Apis Stele & Sarcophagus vs Herodotus 3.'],
          ['Darius I', 'Funded El-Kharga Hibis temple, Red Sea canal stelae, Apis burial (518 BC), Gadatas & Ionian democracies.', 'Impaled rebel leaders on Bisitun; sacked Miletus & deported Milesians in 494 BC.', 'Bisitun Inscription, Canal Stelae, Gadatas Letter, Persepolis Fortification Tablets.'],
          ['Xerxes I', 'Maintained satrapal administration and peaceful multi-ethnic Apadana gift iconography at Persepolis.', 'Stripped rebellious Egyptian/Babylonian temple estates; Daiva Inscription; burned Athens’ Acropolis.', 'Daiva Inscription (XPh), Gate of All Nations, Aeschylus Persians, Herodotus 7–8.'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 3 • ROYAL ARCHITECTURE, PALACES & IDEOLOGY',
        title: 'How Stone Palaces & Inscriptions Projected Achaemenid Kingship',
        cols: ['Site / Monument', 'Builder & Date', 'Architectural Features', 'Political & Religious Message'],
        rows: [
          ['Pasargadae', 'Cyrus II (c. 546–530 BC)', 'Four-fold pairidaeza gardens, Gate R Winged Genius, Palace P/S, 6-tier limestone tomb.', 'Synthesised Ionian, Babylonian, Elamite & Egyptian motifs into harmonious royal rule.'],
          ['Mount Bisitun', 'Darius I (c. 520 BC)', 'Cliff relief + trilingual cuneiform (Old Persian, Elamite, Babylonian) above Royal Road.', 'Legitimised Darius’ 522 BC coup as Ahuramazda’s victory of Truth (Arta) over the Lie (Drauga).'],
          ['Susa Palace', 'Darius I (c. 518–500 BC)', 'Glazed brick archers & winged lions; cedar from Lebanon, gold from Sardis, ivory from Kush.', 'DSf Foundation Charter advertised global imperial reach and cooperative craftsmanship.'],
          ['Persepolis (Parsa)', 'Darius I & Xerxes I', 'Apadana tribute staircases, Gate of All Nations (lamassu), Throne Hall, Treasury.', 'Celebrated voluntary gift-bearing harmony of 23+ subject peoples under Ahuramazda.'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 4 • PERSIA AND THE GREEKS (499–465 BC)',
        title: 'Why Did Persian Expeditions Against Mainland Greece Fail?',
        cols: ['Campaign', 'Persian Aims & Strengths', 'Decisive Turning Point', 'Why Greece Survived'],
        rows: [
          ['Ionian Revolt (499–493 BC)', '600 Phoenician ships + siege warfare; isolated rebel islands one by one.', 'Naval Battle of Lade & Sack of Miletus (494 BC); Artaphernes’ fair tax settlement.', 'Persia won completely in Ionia—Athens’ 20 ships at Sardis triggered later reprisals.'],
          ['Marathon (492–490 BC)', 'Mardonius secured Thrace & Macedon (492); Datis sacked Eretria & landed at Marathon.', 'Miltiades charged at a run with strengthened wings before Persian cavalry re-embarked.', 'Heavy bronze hoplite armour + cohesion in a confined coastal plain beat lighter infantry.'],
          ['Thermopylae & Salamis (480 BC)', 'Twin bridges, Athos canal, northern medising, capture & burning of Athens.', 'Themistocles lured Xerxes’ crowded triremes into narrow Salamis straits (Sept 480 BC).', 'Narrow straits neutralised Persian numbers; heavier Greek rams shattered packed ships.'],
          ['Plataea to Eurymedon (479–466 BC)', 'Mardonius’ picked cavalry & infantry in Boeotia; Aegean naval bases.', 'Spartan hoplites killed Mardonius at Plataea; Mycale (479) & Cimon at Eurymedon (c. 466).', 'Unified Hellenic defence league + Athenian Delian League naval offensive freed Aegean.'],
        ],
      },
    ],
  },

  ocr_alexander: {
    unitId: 'ocr_alexander',
    title: 'Alexander the Great, 356–323 BC',
    paperCode: 'J198/01 Section D • Greek Depth Study',
    studyType: 'depth',
    accent: '#172554',
    accentMid: '#1d4ed8',
    accentWarm: '#991b1b',
    coverImg: '/images/ocr_ancient/alexander_cover_mosaic.jpg',
    revPages: 24,
    spagBank: [
      ['Sarissa', '18-foot iron-tipped cornel-wood pike wielded by the Macedonian infantry phalanx.'],
      ['Companion Cavalry', 'Elite heavy shock horsemen (Hetairoi) led personally by Alexander in wedge formation.'],
      ['Pothos', 'Arrian’s Greek term for Alexander’s restless "longing" to surpass heroic boundaries.'],
      ['Zeus-Ammon', 'Oracle deity at Siwa Oasis where Egyptian priests hailed Alexander as son of the god (331 BC).'],
      ['Gaugamela', 'Decisive October 331 BC plain battle near Arbela breaking Darius III’s imperial army.'],
      ['Proskynesis', 'Persian court ritual of bowing/kissing the hand; resisted by Callisthenes in 327 BC.'],
      ['Cleitus the Black', 'Veteran general who saved Alexander at Granicus; killed by Alexander in drunken rage (328 BC).'],
      ['Callisthenes', 'Aristotle’s nephew and court historian; arrested after the Pages’ Conspiracy (327 BC).'],
      ['Hydaspes (326 BC)', 'Monsoon river crossing in the Punjab defeating King Porus’ 200 war elephants.'],
      ['Hyphasis Mutiny', 'Refusal of exhausted Macedonians at the Beas River (326 BC) to march to the Ganges.'],
      ['Gedrosian Desert', 'Catastrophic 60-day Makran coastal march (325 BC) causing heavy follower losses.'],
      ['Susa Weddings & Opis', 'Mass Macedonian-Persian marriages (324 BC) and veteran mutiny/reconciliation at Opis.'],
    ],
  },

  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    title: 'The Foundations of Rome, 753–440 BC',
    paperCode: 'J198/02 Section A • Compulsory Longer Period Study',
    studyType: 'period',
    isTwoEra: true,
    accent: '#1c1917',
    accentMid: '#991b1b',
    accentWarm: '#9a3412',
    coverImg: '/images/ocr_ancient/rome_etruscan_spouses.jpg',
    revPages: 20,
    spagBank: [
      ['Auspicia / Augury', 'Reading divine will through bird flight (e.g. Romulus’ 12 vultures vs Remus’ 6).'],
      ['Pomerium', 'Sacred ploughed ritual boundary of Rome within which weapons were forbidden.'],
      ['Cloaca Maxima', 'Monumental drainage canal turning marshy Forum valley into Rome’s civic centre.'],
      ['Servian Census', 'Wealth-based citizen classes (Comitia Centuriata) tying military kit to voting power.'],
      ['Consuls & Imperium', 'Two annual magistrates holding royal executive command with mutual veto.'],
      ['Nexum', 'Harsh debt-bondage contract forcing defaulting plebeian farmers into creditor servitude.'],
      ['First Secession (494 BC)', 'Peaceful military withdrawal of plebeians to Mons Sacer winning Tribunes of the Plebs.'],
      ['Sacrosanctitas', 'Religious oath making anyone who harmed a Tribune of the Plebs cursed and forfeit.'],
      ['Foedus Cassianum (493 BC)', 'Mutual defensive alliance between Rome and the Latin League sharing war spoils equally.'],
      ['Concilium Plebis', 'Plebeian-only tribal assembly reformed by Volero Publilius in 471 BC.'],
      ['Decemvirate & Twelve Tables', 'Board of ten men (451–450 BC) codifying Roman law in public bronze; fell under Appius Claudius.'],
      ['Valerio-Horatian Laws (449 BC)', 'Restored appeal (provocatio), tribune sacrosanctity, and binding plebiscita after 2nd Secession.'],
    ],
    thematicGrids: [
      {
        kicker: 'THEMATIC COMPARISON GRID 1 • ALL SEVEN KINGS OF ROME (753–509 BC)',
        title: 'Legendary Founders vs Etruscan Monarchs — Institutions, Warfare & Archaeology',
        cols: ['King & Traditional Dates', 'Political & Religious Reforms', 'Wars & Urban Building', 'Archaeological / Critical Check'],
        rows: [
          ['Romulus & Numa (753–673 BC)', 'Romulus: Senate (100 patres), 3 tribes, asylum. Numa: Pontiffs, Vestals, Janus, 12-month calendar.', 'Sabine war & co-rule with Titus Tatius; Numa maintained 43 years of complete peace.', 'Palatine 8th-c. BC post-hole huts & Lapis Niger prove early settlement, not twin founders.'],
          ['Tullus & Ancus (673–616 BC)', 'Tullus: military expansion. Ancus: fetial war-ritual priests & plebeian settlements on Aventine.', 'Horatii vs Curiatii; Alba Longa razed; Curia Hostilia; Pons Sublicius & Ostia salt-port.', '7th-c. BC Forum paving & Latin chamber tombs confirm growing regional trade & hierarchy.'],
          ['Priscus & Servius (616–535 BC)', 'Priscus doubled equites/Senate. Servius: wealth census, Comitia Centuriata, urban tribes, Diana temple.', 'Cloaca Maxima drainage, Circus Maximus, Capitoline foundation, Servian Wall circuit.', 'Grotta Oscura tufa blocks, François Tomb ("Mastarna") & Sant’Omobono temples confirm boom.'],
          ['Tarquinius Superbus (534–509 BC)', 'Ruled without Senate consultation or popular election; executed rival senators; forced corvée labour.', 'Completed Jupiter Optimus Maximus temple; Gabii subterfuge; siege of Ardea.', 'Pyrgi Gold Tablets & Lapis Satricanus show real strongman rulers around 500 BC across Latium.'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 2 • TWO-ERA Q5* ESSAY PLANNER (MANDATORY J198/02 SKILL)',
        title: 'Spanning At Least Two Eras on Every 20-Mark Foundations of Rome Essay',
        cols: ['Essay Theme', 'Era 1: Regal Rome (753–509 BC)', 'Era 2: Birth of Republic (509–494 BC)', 'Era 3: Conflict of Orders (494–440 BC)'],
        rows: [
          ['Warfare vs Diplomacy', 'Tullus destroys Alba Longa vsRomulus’ Sabine union & Servius’ Latin Diana League.', 'Lake Regillus victory vs Porsena’s treaty & Spurius Cassius’ 493 BC Foedus Cassianum.', 'Coriolanus/Volscian & Aequian wars vs Cincinnatus & Latin League joint defence.'],
          ['Political Change & Power', 'Elective monarchy (Senate interrex) → Servius’ wealth classes → Superbus’ tyranny.', '509 BC revolution: two annual consuls, Valerian provocatio, Dictator office in crisis.', '494 BC Tribunes, 471 BC Concilium Plebis, 451–450 BC Twelve Tables, 449 BC Valerio-Horatian laws.'],
          ['Social & Economic Conflict', 'Patrician patres & clientage; Superbus’ forced plebeian labour in sewers/temples.', 'Patrician monopoly of consulship & public land after kings expelled; war-debt crisis.', 'Nexum debt-bondage → 1st Secession (Mons Sacer), grain crises, Verginia & 2nd Secession.'],
          ['Religion & Civic Identity', 'Augury, Numa’s Vestals/Pontiffs, Sibylline Books, Capitoline Jupiter temple.', 'Dedication of Jupiter (509) & Saturn (497) temples; twin Castor & Pollux at Regillus.', 'Lex Sacrata protecting tribunes; plebeian Ceres-Liber-Libera Aventine cult vs patrician auspices.'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 3 • LIVY & DIONYSIUS VS ARCHAEOLOGY',
        title: 'How Reliable Are Augustan Literary Accounts of Early Rome?',
        cols: ['Topic', 'Literary Tradition (Livy / Dionysius)', 'Material & Epigraphic Evidence', 'Balanced Evaluation'],
        rows: [
          ['Foundation of Rome', 'Trojan Aeneas + Romulus founding city on 21 April 753 BC after killing Remus.', 'Palatine huts (c. 900–750 BC), Forum burials shift to Esquiline, c. 625 BC stone paving.', 'Gradual synoecism of hilltop villages rather than one single-day royal act in 753 BC.'],
          ['Etruscan Rule & Servius', 'Peaceful immigrant Lucumo (Priscus) & palace protégé Servius Tullius.', 'François Tomb at Vulci shows "Mastarna" (Macstrna) & Vibenna brothers fighting Tarquin.', 'Suggests armed Etruscan warband politics later smoothed over by Roman patriotic tradition.'],
          ['509 BC Fall of Monarchy', 'Moral drama of Sextus Tarquinius’ assault on Lucretia & Brutus’ oath of liberty.', 'Lars Porsena’s occupation (Pliny/Tacitus hints) & Lapis Satricanus (Publius Valerius’ sodales).', 'Real aristocratic coup entangled with Etruscan warlords and regional overthrow of kings.'],
          ['Conflict of the Orders', 'Set-piece speeches (Menenius Agrippa’s "Belly & Limbs", Verginia melodrama).', 'Fasti Consulares (plebeian names in early lists), Aventine temple, archaic Twelve Tables clauses.', 'Speeches are rhetorical inventions, but debt, land, and legal codification struggles were real.'],
        ],
      },
      {
        kicker: 'THEMATIC COMPARISON GRID 4 • KEY TURNING POINTS OF THE CONFLICT OF THE ORDERS',
        title: 'Step-by-Step Gains of the Plebeians (494–440 BC)',
        cols: ['Date & Crisis', 'Plebeian Grievance', 'Method of Protest', 'Constitutional Outcome'],
        rows: [
          ['494 BC (First Secession)', 'Returning war veterans thrown into chains under nexum debt-bondage.', 'Armed citizen-soldiers withdrew peacefully to Mons Sacer, refusing Volscian call-up.', 'Creation of sacrosanct Tribunes of the Plebs holding intercessio (veto) & auxilium.'],
          ['471 BC (Lex Publilia)', 'Patricians manipulated tribal voting via clients to block outspoken tribunes.', 'Tribune Volero Publilius rallied plebeian assembly despite consular lictors.', 'Tribunes elected in Concilium Plebis by geographic tribes, strengthening independence.'],
          ['451–450 BC (Decemvirate)', 'Unwritten customary law interpreted in secret solely by patrician consuls/pontiffs.', 'Terentilius’ decade-long campaign forced suspension of consuls/tribunes for Ten Men.', 'Twelve Tables published on bronze in the Forum—accessible written rules, though harsh (Table XI).'],
          ['449–445 BC (Second Secession)', 'Second Decemvirate’s tyranny under Appius Claudius (murder of Siccius Dentatus & Verginia).', 'Second armed secession to Aventine & Mons Sacer forced Decemvirs’ resignation.', 'Valerio-Horatian Laws (449 BC) + Lex Canuleia (445 BC) legalising patrician-plebeian marriage.'],
        ],
      },
    ],
  },

  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    title: 'Cleopatra: Rome and Egypt, 69–30 BC',
    paperCode: 'J198/02 Section C • Roman Depth Study',
    studyType: 'depth',
    accent: '#0f172a',
    accentMid: '#0f766e',
    accentWarm: '#9a3412',
    coverImg: '/images/ocr_ancient/cleo_dendera_relief.jpg',
    revPages: 24,
    spagBank: [
      ['Ptolemy XII Auletes', 'Cleopatra’s father (r. 80–51 BC); paid 6,000 talents for Roman recognition and restored by Gabinius.'],
      ['Gabiniani', 'Roman cavalry/infantry left in Alexandria in 55 BC who backed Ptolemy XIII against Caesar.'],
      ['Pothinus & Achillas', 'Regent eunuch and general of Ptolemy XIII who murdered Pompey (48 BC) and besieged Caesar.'],
      ['Ptolemy XV Caesarion', 'Son of Cleopatra and Julius Caesar (born 47 BC); co-ruler from 44 BC, executed by Octavian (30 BC).'],
      ['Isis / Nea Isis', 'Mother-goddess identity adopted by Cleopatra VII across Egyptian temples and eastern pageantry.'],
      ['Tarsus (41 BC)', 'Cilician river summit where Cleopatra staged an Aphrodite-meets-Dionysus banquet to win Mark Antony.'],
      ['Treaty of Brundisium (40 BC)', 'Pact renewing the Triumvirate, sealed by Antony marrying Octavian’s sister Octavia.'],
      ['Donations of Alexandria', '34 BC gymnasium ceremony proclaiming Cleopatra "Queen of Kings" and granting eastern realms to her children.'],
      ['Vestal Will Scandal (32 BC)', 'Octavian’s illegal seizure of Antony’s will (naming Caesarion & Alexandrian burial) to rally Italy.'],
      ['Marcus Agrippa', 'Octavian’s brilliant naval commander whose blockade trapped Antony and Cleopatra at Actium (31 BC).'],
      ['Battle of Actium', '2 September 31 BC naval clash where Cleopatra’s 60 ships broke out with the war chest, followed by Antony.'],
      ['Augustan Poets', 'Virgil (Aeneid 8), Horace (Ode 1.37), and Propertius—hostile yet grudgingly impressed Roman verse set sources.'],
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

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(full)) return '';
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function cleanLessonTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
    .replace(/^Lesson\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
    .trim();
}

/* ============================================================================
   1. WALK-IN GCSE TEACHER GUIDE & 12-LESSON SCHEME OF WORK (13 PAGES)
   ============================================================================ */
function buildSowHtml(meta) {
  const rawUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${meta.unitId}.json`), 'utf8'));
  const unitData = rawUnit.data || rawUnit;
  const lessons = unitData.lessons || [];
  const tgPath = path.join(ROOT, 'data', 'teacher_guidance', `${meta.unitId}.json`);
  const tgJson = fs.existsSync(tgPath) ? JSON.parse(fs.readFileSync(tgPath, 'utf8')) : { lessons: {} };
  const tgKeys = Object.keys(tgJson.lessons || {});

  const overviewRows = lessons
    .map((l, idx) => {
      const ktNum = Math.floor(idx / 3) + 1;
      const ktSub = (idx % 3) + 1;
      const qList = (l.exam_practice?.questions || []).map((q) => `${q.q_number} (${q.marks}m)`).join(', ');
      return `
        <tr>
          <td style="font-weight:800;white-space:nowrap;color:${meta.accentMid};">KT ${ktNum}.${ktSub}</td>
          <td style="font-weight:700;">${esc(cleanLessonTitle(l.title))}</td>
          <td style="font-style:italic;color:#334155;">${esc(stripTags(l.enquiry_question || l.subtitle || ''))}</td>
          <td style="font-size:6.4pt;">${esc(qList)}</td>
        </tr>`;
    })
    .join('\n');

  const lessonPages = lessons
    .map((l, idx) => {
      const pageNum = idx + 2;
      const ktNum = Math.floor(idx / 3) + 1;
      const ktSub = (idx % 3) + 1;
      const tgKey = `lesson_${ktNum}_${ktSub}`;
      const tg = (tgJson.lessons && (tgJson.lessons[tgKey] || tgJson.lessons[tgKeys[idx]])) || {};
      const tn = l.teacher_notes || {};

      const stagesRows = (l.workbook_stages || [])
        .map(
          (st, sIdx) => `
          <tr>
            <td style="font-weight:800;width:54px;">Stage ${sIdx + 1}</td>
            <td style="font-weight:700;width:34%;">${esc(stripTags(st.question || st.title || ''))}</td>
            <td>${esc(stripTags(st.summary || ''))}</td>
          </tr>`
        )
        .join('\n');

      const miscList = (tg.misconceptions || [])
        .map(
          (m) => `
          <div style="margin-bottom:4px;padding:4px 7px;background:#fef2f2;border-left:3px solid #dc2626;border-radius:2px;">
            <div style="font-weight:800;color:#991b1b;">Pitfall: ${esc(m.misconception)}</div>
            <div style="color:#1e293b;"><strong>Correction:</strong> ${esc(m.correction)}</div>
          </div>`
        )
        .join('\n');

      const deliveryList = Array.isArray(tn.delivery_plan)
        ? tn.delivery_plan
            .slice(0, 5)
            .map((dp) => `<li><strong>${esc(dp.phase || dp.step || 'Phase')}:</strong> ${esc(stripTags(dp.activity || dp.detail || dp.description || dp))}</li>`)
            .join('')
        : '<li><strong>Lesson 1 (50m):</strong> Spaced Do Now (5m) &rarr; Stages 1–3 Dual-Coded Narrative &amp; Workbook Spine (30m) &rarr; Primary Sources A–C Discussion (15m).</li><li><strong>Lesson 2 (50m):</strong> Quick Recall (5m) &rarr; Stages 4–5 Narrative &amp; Sources D–E (20m) &rarr; Timed OCR Exam Practice &amp; Green-Pen WAGOLL Review (25m).</li>';

      return `
      <div class="sow-page" data-page="${pageNum}">
        <div class="sow-hdr">
          <div>
            <div class="sow-kicker">WALK-IN TEACHER CRIB &bull; KT ${ktNum}.${ktSub} (LESSON ${idx + 1} OF 12)</div>
            <h2>${esc(cleanLessonTitle(l.title))}</h2>
            <div class="sow-eq">Enquiry: ${esc(stripTags(l.enquiry_question || l.subtitle || ''))}</div>
          </div>
          <span class="sow-badge">2 &times; 50m Sequence</span>
        </div>

        <div class="sow-box" style="background:#f8fafc;border-left:3.5px solid ${meta.accentMid};">
          <strong>Specialist Primer &amp; Curriculum Focus:</strong> ${esc(stripTags(tg.curriculum_link || tn.primer || ''))}
          ${tn.primer ? `<div style="margin-top:3px;color:#334155;">${esc(stripTags(tn.primer).slice(0, 340))}</div>` : ''}
        </div>

        <div class="sow-box" style="background:#f0fdf4;border-left:3.5px solid #059669;">
          <div><strong>Class Discussion Prompt:</strong> <em>${esc(tg.hinge_question || stripTags(l.enquiry_question || ''))}</em></div>
          ${tg.hinge_guidance ? `<div style="margin-top:2px;color:#065f46;"><strong>Target Reasoning:</strong> ${esc(tg.hinge_guidance)}</div>` : ''}
        </div>

        <div class="sow-subhead">5-Stage Narrative &amp; Workbook Spine Summary</div>
        <table class="sow-table">
          <thead><tr><th>Stage</th><th>Enquiry Stage Question</th><th>Core Historical Takeaway</th></tr></thead>
          <tbody>${stagesRows}</tbody>
        </table>

        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:8px;flex:1;min-height:0;">
          <div style="display:flex;flex-direction:column;">
            <div class="sow-subhead">Exam Misconceptions &amp; Fixes</div>
            ${miscList || '<div class="sow-box">Anchor every claim in specific dates, named actors, and direct passage quotes.</div>'}
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;">
            <div class="sow-subhead">2-Lesson Delivery &amp; Differentiation</div>
            <ul style="padding-left:14px;font-size:6.8pt;line-height:1.3;color:#1e293b;margin:0;">${deliveryList}</ul>
            ${tg.send_adaptation ? `<div class="sow-box" style="background:#eff6ff;border-left:3px solid #2563eb;"><strong>SEND / Access:</strong> ${esc(tg.send_adaptation)}</div>` : ''}
            ${tg.stretch_challenge ? `<div class="sow-box" style="background:#fffbeb;border-left:3px solid #d97706;"><strong>Grade 8–9 Stretch:</strong> ${esc(tg.stretch_challenge)}</div>` : ''}
          </div>
        </div>

        <footer class="sow-ftr">
          <span>The History Revision Hub &bull; ${esc(meta.title)} Teacher Guide &amp; SOW (Staff Copy)</span>
          <span>Page ${pageNum} of 13</span>
        </footer>
      </div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(meta.title)} — Walk-In GCSE Teacher Guide &amp; 12-Lesson Scheme of Work</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #e2e8f0; font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .sow-page {
      width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff; margin: 0 auto 8mm auto;
      padding: 10mm 13mm 8.5mm 13mm; display: flex; flex-direction: column; justify-content: space-between;
      gap: 5px; overflow: hidden; page-break-after: always; break-after: page;
    }
    .sow-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; margin-bottom: 0; }
    @media print { html, body { background: #ffffff !important; } .sow-page { margin: 0 !important; box-shadow: none !important; } }
    .sow-hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid ${meta.accent}; padding-bottom: 4px; }
    .sow-kicker { font-size: 6.8pt; font-weight: 800; color: ${meta.accentWarm}; text-transform: uppercase; letter-spacing: 0.06em; }
    .sow-hdr h2 { font-size: 13pt; font-weight: 900; color: ${meta.accent}; line-height: 1.15; margin-top: 1px; }
    .sow-eq { font-size: 8pt; font-style: italic; color: #334155; margin-top: 1px; }
    .sow-badge { background: ${meta.accent}; color: #ffffff; font-size: 6.6pt; font-weight: 800; padding: 3px 8px; border-radius: 3px; text-transform: uppercase; white-space: nowrap; }
    .sow-box { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 3px; font-size: 7.1pt; line-height: 1.32; }
    .sow-subhead { font-size: 7.2pt; font-weight: 900; text-transform: uppercase; color: ${meta.accent}; letter-spacing: 0.04em; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 3px; }
    .sow-table { width: 100%; border-collapse: collapse; font-size: 6.9pt; line-height: 1.26; }
    .sow-table th, .sow-table td { border: 1px solid #cbd5e1; padding: 3.5px 6px; text-align: left; vertical-align: top; }
    .sow-table th { background: #f1f5f9; font-weight: 800; color: #0f172a; font-size: 6.6pt; text-transform: uppercase; }
    .sow-ftr { display: flex; justify-content: space-between; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.4pt; color: #64748b; font-weight: 700; flex-shrink: 0; }
  </style>
</head>
<body>
  <div class="sow-page" data-page="1">
    <div style="background:${meta.accent};color:#ffffff;padding:12px 16px;border-radius:6px;">
      <div style="font-size:7.2pt;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#cbd5e1;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB &bull; STAFF DELIVERY MANUAL
      </div>
      <h1 style="font-size:18pt;font-weight:900;margin:4px 0 2px 0;">${esc(meta.title)}</h1>
      <div style="font-size:9pt;color:#e2e8f0;">Walk-In GCSE Teacher Guide &amp; 12-Enquiry Scheme of Work &bull; ${esc(meta.paperCode)}</div>
    </div>

    <div class="sow-box" style="background:#f8fafc;border-left:4px solid ${meta.accentMid};">
      <strong>Course Rationale &amp; Non-Specialist Overview:</strong> ${esc(tgJson.unit_overview?.non_specialist_summary || '')}
      <div style="margin-top:3px;"><strong>Assessment Architecture:</strong> ${esc(tgJson.unit_overview?.disciplinary_threads || '')}</div>
    </div>

    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div class="sow-subhead">Complete 12-Enquiry Curriculum Map (24 &times; 50-Minute Lessons + Retrieval &amp; Mock Assessment)</div>
      <table class="sow-table" style="flex:1;">
        <thead><tr><th>Code</th><th>Enquiry Title</th><th>Core Historical Question</th><th>OCR Exam Practice</th></tr></thead>
        <tbody>${overviewRows}</tbody>
      </table>
    </div>

    <footer class="sow-ftr">
      <span>Aligned to Cambridge OCR GCSE (9–1) Ancient History (J198) &bull; Independent publication; not endorsed by OCR</span>
      <span>Page 1 of 13</span>
    </footer>
  </div>
  ${lessonPages}
</body>
</html>`;
}

/* ============================================================================
   2. VISUAL REVISION GUIDE (20 PAGES PERIOD / 24 PAGES DEPTH WITH SET SOURCES)
   ============================================================================ */
function collectDepthSetSources(lessons) {
  const seen = new Set();
  const collected = [];
  lessons.forEach((l, lIdx) => {
    const ktNum = Math.floor(lIdx / 3) + 1;
    const ktSub = (lIdx % 3) + 1;
    // Collect from exam_practice sources first (which carry Green-Quoted model_answer!)
    for (const q of l.exam_practice?.questions || []) {
      for (const src of q.sources || []) {
        const key = stripTags(src.title || '').slice(0, 48).toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const greenQuotes = Array.from(String(q.model_answer || '').matchAll(/ocr-quote-green[^>]*>([\s\S]*?)<\/mark>/gi)).map((m) =>
          stripTags(m[1]).replace(/^["“]|["”]$/g, '')
        );
        collected.push({
          ktCode: `KT ${ktNum}.${ktSub}`,
          title: stripTags(src.title || 'Prescribed Source'),
          provenance: stripTags(src.provenance || ''),
          extract: stripTags(src.content || src.text || '').slice(0, 360),
          quotes: greenQuotes.slice(0, 3),
          ao3Note: stripTags(q.examiner_tip || ''),
        });
      }
    }
    // Also collect visual/material set sources from lesson.sources
    for (const ls of l.sources || []) {
      const t = stripTags(ls.title || '');
      const key = t.slice(0, 48).toLowerCase();
      if (!key || seen.has(key)) continue;
      if (/prescribed|coin|sarcophagus|mosaic|relief|babylon|chalice|denarius|horace|virgil|velleius|plutarch|arrian|diodorus|dio/i.test(t + ' ' + (ls.citation || ''))) {
        seen.add(key);
        collected.push({
          ktCode: `KT ${ktNum}.${ktSub}`,
          title: t,
          provenance: stripTags(ls.citation || ls.provenance || ''),
          extract: stripTags(ls.content || ls.text || ls.caption || '').slice(0, 330),
          quotes: [],
          ao3Note: stripTags(ls.model_answer || ''),
        });
      }
    }
  });
  return collected;
}

function buildRevisionGuideHtml(meta) {
  const rawUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${meta.unitId}.json`), 'utf8'));
  const unitData = rawUnit.data || rawUnit;
  const lessons = unitData.lessons || [];
  const timelineJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'timelines', `${meta.unitId}.json`), 'utf8'));
  const coverB64 = getBase64Image(meta.coverImg);
  const tot = meta.revPages;

  const ftr = (n) =>
    `<footer class="rg-ftr"><span>The History Revision Hub &bull; ${esc(meta.title)} Visual Revision Guide (Independent; Not Endorsed by OCR)</span><span>Page ${n} of ${tot}</span></footer>`;

  // Page 1: Cover + 12-Enquiry Quick Checklist + Exam Tariff Strip
  const p1Rows = lessons
    .map((l, idx) => {
      const ktNum = Math.floor(idx / 3) + 1;
      const ktSub = (idx % 3) + 1;
      return `<tr><td style="font-weight:800;color:${meta.accentMid};width:52px;">KT ${ktNum}.${ktSub}</td><td style="font-weight:700;">${esc(cleanLessonTitle(l.title))}</td><td style="width:48px;text-align:center;">p. ${idx + 2}</td><td style="width:42px;text-align:center;">&#9633;</td></tr>`;
    })
    .join('\n');

  const page1 = `
  <div class="rg-page" data-page="1">
    <div style="background:${meta.accent};color:#ffffff;padding:10px 14px;border-radius:6px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:6.8pt;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#cbd5e1;" data-department-name="The History Department">
          <span class="school-brand-target">The History Department</span> &bull; VISUAL REVISION &amp; EXAM COMPANION
        </div>
        <h1 style="font-size:18pt;font-weight:900;margin:3px 0 1px 0;">${esc(meta.title)}</h1>
        <div style="font-size:8.4pt;color:#e2e8f0;">${esc(meta.paperCode)} &bull; ${tot}-Page Pure Revision Summary</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:76mm 1fr;gap:8px;height:52mm;">
      <div style="background:#0f172a;border-radius:4px;padding:4px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
        <img src="${coverB64}" alt="${esc(meta.title)}" class="archival-image" style="max-width:100%;max-height:100%;object-fit:contain;">
      </div>
      <div style="border:1.3px solid ${meta.accent};border-radius:4px;padding:7px 10px;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="font-size:7.6pt;font-weight:900;color:${meta.accent};text-transform:uppercase;">How to Use This ${tot}-Page Visual Revision Guide</div>
        <div style="font-size:7.2pt;line-height:1.35;color:#1e293b;">
          <strong>1. One-Page Enquiry Sheets (pp. 2–13):</strong> Every lesson distilled into a 5-step causal flow strip, core factual bullets, key terms, and primary evidence anchors.<br>
          <strong>2. ${meta.studyType === 'depth' ? 'Prescribed Set Sources & Green Golden Quotes (pp. 14–21)' : 'Thematic Comparison Matrices (pp. 14–17)'}:</strong> ${meta.studyType === 'depth' ? 'Every prescribed literary & visual source with memorisable short quotes and AO3 accuracy notes.' : 'Cross-period comparison tables ready for high-tariff Q4 & Q5* essays.'}<br>
          <strong>3. Exam Formula &amp; Classical SPaG Toolkit (pp. ${tot - 2}–${tot}):</strong> Step-by-step paragraph structures, timing discipline, and top-tier terminology.
        </div>
      </div>
    </div>

    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div style="font-size:7.2pt;font-weight:900;text-transform:uppercase;color:${meta.accent};margin-bottom:3px;">12-Enquiry Revision Contents &amp; Self-Audit Checklist</div>
      <table class="rg-table" style="flex:1;">
        <thead><tr><th>Code</th><th>Specification Enquiry</th><th>Page</th><th>Revised</th></tr></thead>
        <tbody>${p1Rows}</tbody>
      </table>
    </div>
    ${ftr(1)}
  </div>`;

  // Pages 2–13: One Visual Summary Sheet per Lesson
  const lessonSheets = lessons
    .map((l, idx) => {
      const pNum = idx + 2;
      const ktNum = Math.floor(idx / 3) + 1;
      const ktSub = (idx % 3) + 1;
      const stages = l.workbook_stages || [];
      const blocks = l.narrative_blocks || [];

      const flowHtml = stages
        .slice(0, 5)
        .map(
          (st, sIdx) => `
          <div style="background:${sIdx % 2 === 0 ? '#f1f5f9' : '#e2e8f0'};border-top:3px solid ${meta.accentMid};padding:4px 6px;border-radius:2px;">
            <div style="font-size:6pt;font-weight:900;color:${meta.accentMid};text-transform:uppercase;">Stage ${sIdx + 1} &bull; ${esc(st.date || '')}</div>
            <div style="font-size:6.8pt;font-weight:800;line-height:1.18;margin-top:1px;">${esc(stripTags(st.title || '').replace(/^Stage\s*\d+\s*[:\-–—]\s*/i, ''))}</div>
          </div>`
        )
        .join('');

      const stageCards = blocks
        .slice(0, 5)
        .map((b, bIdx) => {
          const st = stages[bIdx] || {};
          const txt = stripTags(b.content || b.text || '');
          const shortTxt = txt.length > 295 ? txt.slice(0, txt.lastIndexOf(' ', 290)) + '.' : txt;
          return `
          <div style="border:1px solid #cbd5e1;border-left:3.5px solid ${meta.accent};border-radius:3px;padding:4px 7px;background:#ffffff;">
            <div style="display:flex;justify-content:space-between;font-size:7pt;font-weight:900;color:${meta.accent};margin-bottom:1.5px;">
              <span>${bIdx + 1}. ${esc(stripTags(b.title || st.title || ''))}</span>
              <span style="color:${meta.accentWarm};font-size:6.4pt;">${esc(st.date || '')}</span>
            </div>
            <div style="font-size:6.9pt;line-height:1.28;color:#1e293b;">${esc(shortTxt)}</div>
          </div>`;
        })
        .join('\n');

      const vocabRows = (l.vocab || [])
        .slice(0, 6)
        .map(
          (v) => `
          <div style="padding:3px 6px;border-bottom:1px dotted #cbd5e1;font-size:6.6pt;line-height:1.22;">
            <strong style="color:${meta.accent};">${esc(v.term || v.word)}:</strong> ${esc(stripTags(v.definition || v.def || '').slice(0, 125))}
          </div>`
        )
        .join('\n');

      const srcRows = (l.sources || [])
        .slice(0, 3)
        .map(
          (s) => `
          <div style="padding:3.5px 6px;background:#fffbeb;border:1px solid #fde68a;border-radius:3px;font-size:6.5pt;line-height:1.22;">
            <strong style="color:#92400e;">${esc(stripTags(s.title || 'Source'))}:</strong> ${esc(stripTags(s.model_answer || s.caption || '').slice(0, 140))}
          </div>`
        )
        .join('\n');

      return `
      <div class="rg-page" data-page="${pNum}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;">
          <div>
            <div style="font-size:6.8pt;font-weight:900;color:${meta.accentWarm};text-transform:uppercase;">KEY TOPIC ${ktNum}.${ktSub} &bull; ONE-PAGE VISUAL SUMMARY</div>
            <h2 style="font-size:13.2pt;font-weight:900;color:${meta.accent};line-height:1.14;">${idx + 1}. ${esc(cleanLessonTitle(l.title))}</h2>
            <div style="font-size:7.6pt;font-style:italic;color:#475569;">${esc(stripTags(l.enquiry_question || l.subtitle || ''))}</div>
          </div>
          <span style="background:${meta.accentMid};color:#ffffff;font-size:6.6pt;font-weight:800;padding:3px 8px;border-radius:99px;white-space:nowrap;">Enquiry ${idx + 1} / 12</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;">${flowHtml}</div>

        <div style="display:grid;grid-template-columns:1.48fr 1fr;gap:8px;flex:1;min-height:0;">
          <div style="display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
            ${stageCards}
          </div>
          <div style="display:flex;flex-direction:column;justify-content:space-between;gap:5px;">
            <div style="border:1.2px solid #cbd5e1;border-radius:4px;overflow:hidden;background:#f8fafc;">
              <div style="background:${meta.accent};color:#ffffff;padding:3px 7px;font-size:6.6pt;font-weight:900;text-transform:uppercase;">Core Classical Terminology</div>
              ${vocabRows}
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;flex:1;justify-content:flex-end;">
              <div style="font-size:6.7pt;font-weight:900;text-transform:uppercase;color:#92400e;">Ancient Evidence Anchors</div>
              ${srcRows}
            </div>
          </div>
        </div>
        ${ftr(pNum)}
      </div>`;
    })
    .join('\n');

  let middlePages = '';
  if (meta.studyType === 'period') {
    // Pages 14–17: 4 Thematic Comparison Grids
    middlePages = meta.thematicGrids
      .map((g, gIdx) => {
        const pNum = 14 + gIdx;
        const ths = g.cols.map((c) => `<th>${esc(c)}</th>`).join('');
        const trs = g.rows
          .map((r) => `<tr>${r.map((cell, ci) => `<td style="${ci === 0 ? 'font-weight:800;width:19%;color:' + meta.accent : ''}">${esc(cell)}</td>`).join('')}</tr>`)
          .join('\n');
        return `
        <div class="rg-page" data-page="${pNum}">
          <div style="border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;">
            <div style="font-size:6.8pt;font-weight:900;color:${meta.accentWarm};text-transform:uppercase;">${esc(g.kicker)}</div>
            <h2 style="font-size:13.5pt;font-weight:900;color:${meta.accent};">${esc(g.title)}</h2>
          </div>
          <table class="rg-table" style="flex:1;">
            <thead><tr>${ths}</tr></thead>
            <tbody>${trs}</tbody>
          </table>
          ${ftr(pNum)}
        </div>`;
      })
      .join('\n');
  } else {
    // Depth Studies (Alexander & Cleopatra): Pages 14–21 = 8-Page Prescribed Set Sources & Green Golden Quotes Companion!
    const allSources = collectDepthSetSources(lessons);
    while (allSources.length < 24) {
      allSources.push(allSources[allSources.length % Math.max(1, allSources.length)]);
    }
    const eightSlices = [];
    for (let p = 0; p < 8; p++) {
      eightSlices.push(allSources.slice(p * 3, p * 3 + 3));
    }
    middlePages = eightSlices
      .map((slice, pIdx) => {
        const pNum = 14 + pIdx;
        const cards = slice
          .map(
            (s) => `
          <div style="border:1.3px solid #cbd5e1;border-top:3px solid ${meta.accentMid};border-radius:4px;padding:7px 10px;background:#ffffff;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
                <span style="background:${meta.accent};color:#ffffff;font-size:6.2pt;font-weight:800;padding:1px 6px;border-radius:2px;">${esc(s.ktCode)}</span>
                <span style="font-size:6.3pt;font-weight:700;color:#475569;">Prescribed Set Source Dossier</span>
              </div>
              <div style="font-size:9pt;font-weight:900;color:${meta.accent};margin-bottom:2px;">${esc(s.title)}</div>
              ${s.provenance ? `<div style="font-size:6.7pt;font-style:italic;color:#475569;margin-bottom:4px;">${esc(s.provenance)}</div>` : ''}
              <div style="padding:5px 8px;background:#f8fafc;border-left:3px solid ${meta.accentMid};font-family:Georgia,serif;font-size:7.3pt;line-height:1.32;color:#0f172a;">
                &ldquo;${esc(s.extract)}&rdquo;
              </div>
            </div>
            <div style="margin-top:4px;display:flex;flex-direction:column;gap:3px;">
              ${
                s.quotes.length
                  ? `<div style="font-size:6.7pt;"><strong>Green Golden Quotes:</strong> ${s.quotes.map((q) => `<span style="background:#dcfce7;color:#065f46;font-weight:800;padding:1px 4px;border-radius:2px;margin-right:4px;">&ldquo;${esc(q)}&rdquo;</span>`).join('')}</div>`
                  : ''
              }
              ${s.ao3Note ? `<div style="font-size:6.7pt;color:#1e293b;background:#f0fdf4;padding:3px 6px;border-radius:2px;"><strong>AO3 Accuracy / Context Check:</strong> ${esc(s.ao3Note)}</div>` : ''}
            </div>
          </div>`
          )
          .join('\n');

        return `
        <div class="rg-page" data-page="${pNum}">
          <div style="border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;display:flex;justify-content:space-between;align-items:flex-end;">
            <div>
              <div style="font-size:6.8pt;font-weight:900;color:#047857;text-transform:uppercase;">PRESCRIBED SET SOURCES &amp; GREEN GOLDEN QUOTES (${pIdx + 1} OF 8)</div>
              <h2 style="font-size:13pt;font-weight:900;color:${meta.accent};">${esc(meta.title)} — Set Source Dossier</h2>
            </div>
            <span style="background:#dcfce7;color:#065f46;font-size:6.5pt;font-weight:900;padding:2px 7px;border-radius:3px;">AO3 Exam Ready</span>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:7px;min-height:0;">
            ${cards}
          </div>
          ${ftr(pNum)}
        </div>`;
      })
      .join('\n');
  }

  // Final 3 Pages (pp. 18–20 on Period, pp. 22–24 on Depth):
  //   Page tot-2: Master Chronological Spine (24 Milestones)
  //   Page tot-1: OCR J198 Question-by-Question Formula & Timing Blueprint
  //   Page tot  : Classical SPaG & High-Tariff Analytical Vocabulary Bank
  const msRows = (timelineJson.milestones || [])
    .slice(0, 24)
    .map(
      (m) => `
      <div style="border-bottom:1px solid #e2e8f0;padding:2.5px 4px;display:grid;grid-template-columns:68px 1fr;gap:6px;font-size:6.6pt;line-height:1.2;">
        <strong style="color:${meta.accentWarm};">${esc(m.shortDate || m.date)}</strong>
        <div><strong style="color:${meta.accent};">${esc(m.shortTitle || m.title)}:</strong> ${esc(stripTags(String(m.turningPoint || '').replace(/\*\*/g, '')).slice(0, 115))}</div>
      </div>`
    )
    .join('\n');

  const pageChron = `
  <div class="rg-page" data-page="${tot - 2}">
    <div style="border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;">
      <div style="font-size:6.8pt;font-weight:900;color:${meta.accentWarm};text-transform:uppercase;">COMPLETE COURSE CHRONOLOGY &bull; 24 DEFINING TURNING POINTS</div>
      <h2 style="font-size:13.5pt;font-weight:900;color:${meta.accent};">${esc(meta.title)} — Rapid Date &amp; Turning-Point Ladder</h2>
    </div>
    <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-content:space-between;min-height:0;">
      ${msRows}
    </div>
    ${ftr(tot - 2)}
  </div>`;

  const formulaCards =
    meta.studyType === 'period'
      ? [
          ['Q1(a)–(c) Discrete Knowledge [4 Marks • 4 Mins]', 'Write crisp, exact factual names, places, or dates. Never waste time repeating the question stem—save precious minutes for Q4 and Q5*.'],
          ['Q2 Outline Key Features / Events [6 Marks • 7 Mins]', 'Write 1–2 paragraphs of continuous prose outlining 3 distinct historical developments in sequence (pure AO1 factual precision; zero causal evaluation needed).'],
          ['Q3 Unseen Ancient Passage [10 Marks • 12 Mins]', 'CRITICAL RULE: Zero provenance/author-bias paragraphs! Quote 2–3 short phrases directly from Passage A and test each quote against accurate wider historical knowledge (5 AO1 + 5 AO3).'],
          ['Q4 Unseen Passage + Second-Order Concept [15 Marks • 18 Mins]', 'Combine 2–3 direct quotes from Passage A with wider historical facts AND second-order conceptual analysis (5 AO1 + 5 AO2 + 5 AO3), ending with a mini-judgement.'],
          [
            meta.isTwoEra
              ? 'Q5* Two-Era Evaluative Essay [20 Marks + 5 SPaG • 24 Mins]'
              : 'Q5* Period Evaluative Essay [20 Marks + 5 SPaG • 24 Mins]',
            meta.isTwoEra
              ? 'MANDATORY J198/02 RULE: Draw concrete examples from AT LEAST TWO ERAS across the 753–440 BC period! Write 2 paragraphs for, 2 against, and a clinching judgement.'
              : 'Write a balanced two-sided essay (2 paragraphs agreeing, 2 challenging) anchored in precise dates and named kings, ending with a clinching Level-5 verdict (+5 SPaG for specialist spelling & punctuation).',
          ],
        ]
      : [
          ['Rapid Recall Starter [5 Marks • 5 Mins]', 'Answer sub-parts (a)–(c) in crisp single lines using exact classical names, battles, or dates.'],
          ['What Can We Learn From Source A? [5 Marks • 6 Mins • AO3]', 'Select TWO short quotes or visual details from Prescribed Source A and state clearly what valid historical inference we can draw from each.'],
          ['How Accurate Is Source A? [5 Marks • 7 Mins • AO3]', 'Interrogate BOTH content (cross-referencing claims against known events) AND provenance (when the author wrote, what sources they used, and their literary/propaganda purpose).'],
          ['Explain Second-Order Concept [10 Marks • 12 Mins • 0 AO3]', 'CRITICAL RULE: Zero source evaluation marks here! Write 2–3 analytical PEEL paragraphs using accurate factual knowledge (5 AO1 + 5 AO2) to explain why/how far.'],
          ['Prescribed Set-Source Evaluative Essay [20 Marks • 25 Mins • 0 SPaG]', 'HALF THE MARKS (10/20) ARE AO3! You MUST cite, quote, and critically evaluate the reliability/purpose of at least 2–3 Prescribed Ancient Sources alongside balanced own knowledge.'],
        ];

  const pageFormula = `
  <div class="rg-page" data-page="${tot - 1}">
    <div style="border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;">
      <div style="font-size:6.8pt;font-weight:900;color:${meta.accentWarm};text-transform:uppercase;">CAMBRIDGE OCR J198 EXAM BLUEPRINT &amp; TIMING DISCIPLINE</div>
      <h2 style="font-size:13.5pt;font-weight:900;color:${meta.accent};">Question-by-Question Top-Band Exam Formula</h2>
    </div>
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:7px;">
      ${formulaCards
        .map(
          ([hd, bd]) => `
        <div style="border:1.3px solid #cbd5e1;border-left:4px solid ${meta.accentMid};border-radius:4px;padding:8px 11px;background:#f8fafc;flex:1;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:8.6pt;font-weight:900;color:${meta.accent};margin-bottom:3px;">${esc(hd)}</div>
          <div style="font-size:7.6pt;line-height:1.38;color:#1e293b;">${esc(bd)}</div>
        </div>`
        )
        .join('\n')}
    </div>
    ${ftr(tot - 1)}
  </div>`;

  const spagRows = meta.spagBank
    .map(
      ([term, def]) => `
      <tr>
        <td style="font-weight:900;color:${meta.accent};width:28%;">${esc(term)}</td>
        <td>${esc(def)}</td>
      </tr>`
    )
    .join('\n');

  const pageSpag = `
  <div class="rg-page" data-page="${tot}">
    <div style="border-bottom:2.5px solid ${meta.accent};padding-bottom:4px;">
      <div style="font-size:6.8pt;font-weight:900;color:${meta.accentWarm};text-transform:uppercase;">HIGH-TARIFF LEXICON &amp; CLASSICAL SPELLING PRECISION</div>
      <h2 style="font-size:13.5pt;font-weight:900;color:${meta.accent};">12 Non-Negotiable Specialist Terms &amp; Analytical Connectives</h2>
    </div>
    <table class="rg-table" style="flex:1;">
      <thead><tr><th>Specialist Classical Term</th><th>Precise Definition &amp; High-Tariff Exam Deployment</th></tr></thead>
      <tbody>${spagRows}</tbody>
    </table>
    <div style="border:1.3px solid ${meta.accentMid};border-radius:4px;padding:7px 10px;background:#f0f9ff;font-size:7.2pt;line-height:1.35;">
      <strong style="color:${meta.accent};text-transform:uppercase;">Level-5 Analytical Signposts:</strong>
      <em>&ldquo;Superficially, Passage A suggests...; however, cross-referencing with...&rdquo; &bull; &ldquo;More decisive than personal ambition was...&rdquo; &bull; &ldquo;While Augustan/Greek tradition moralised..., contemporary inscriptions confirm...&rdquo;</em>
    </div>
    ${ftr(tot)}
  </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(meta.title)} — Visual Revision Guide</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #e2e8f0; font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .rg-page {
      width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff; margin: 0 auto 8mm auto;
      padding: 9.5mm 12.5mm 8mm 12.5mm; display: flex; flex-direction: column; justify-content: space-between;
      gap: 6px; overflow: hidden; page-break-after: always; break-after: page;
    }
    .rg-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; margin-bottom: 0; }
    @media print { html, body { background: #ffffff !important; } .rg-page { margin: 0 !important; box-shadow: none !important; } }
    .rg-table { width: 100%; border-collapse: collapse; font-size: 7.1pt; line-height: 1.28; }
    .rg-table th, .rg-table td { border: 1px solid #cbd5e1; padding: 4px 6.5px; text-align: left; vertical-align: middle; }
    .rg-table th { background: ${meta.accent}; color: #ffffff; font-size: 6.7pt; font-weight: 800; text-transform: uppercase; }
    .rg-table tbody tr:nth-child(even) { background: #f8fafc; }
    .rg-ftr { display: flex; justify-content: space-between; border-top: 1.2px solid #cbd5e1; padding-top: 3px; font-size: 6.3pt; color: #64748b; font-weight: 700; flex-shrink: 0; }
  </style>
</head>
<body>
  ${page1}
  ${lessonSheets}
  ${middlePages}
  ${pageChron}
  ${pageFormula}
  ${pageSpag}
</body>
</html>`;
}

/* ============================================================================
   3. J198 MASTERY EXAM PACK (EXACT 24 PAGES ACROSS ALL 4 COURSES)
      - Page 1: Cover, Timing Table & Level-5 Rubric Matrix
      - Pages 2–7:   Timed Mock Paper A (2p Paper + 4p Examiner Mark Scheme & Green-Quoted WAGOLLs)
      - Pages 8–13:  Timed Mock Paper B (2p Paper + 4p Examiner Mark Scheme & Green-Quoted WAGOLLs)
      - Pages 14–19: Timed Mock Paper C (2p Paper + 4p Examiner Mark Scheme & Green-Quoted WAGOLLs)
      - Pages 20–23: 4 Additional High-Tariff 20-Mark Essay & Passage Drills + Green-Quoted WAGOLLs (KT1–KT4)
      - Page 24:     Pupil Mock Score Tracker, AO1/AO2/AO3 Self-Diagnosis & Revision Action Plan
   ============================================================================ */
function buildMasteryPackHtml(meta) {
  const rawUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${meta.unitId}.json`), 'utf8'));
  const lessons = (rawUnit.data || rawUnit).lessons || [];
  const ftr = (n) =>
    `<footer class="mp-ftr"><span>The History Revision Hub &bull; ${esc(meta.title)} Mastery Exam Pack (Independent; Not Endorsed by OCR)</span><span>Page ${n} of 24</span></footer>`;

  // Assemble 3 distinct full 5-question OCR Section Mock Papers pulling across KT1–KT4
  const mockDefs = [
    { id: 'A', label: 'Mock Paper A (Foundation & Expansion Focus)', indices: [0, 1, 3, 3, 2] },
    { id: 'B', label: 'Mock Paper B (Crisis, Reform & Turning Points)', indices: [5, 6, 7, 7, 8] },
    { id: 'C', label: 'Mock Paper C (Full-Course Synoptic Simulation)', indices: [9, 10, 11, 11, 6] },
  ];

  const isPeriod = meta.studyType === 'period';
  const totalMarks = isPeriod ? '65 Marks (60 + 5 SPaG)' : '45 Marks (0 SPaG)';
  const timeAllowed = isPeriod ? '65 Minutes' : '55 Minutes';

  const page1 = `
  <div class="mp-page" data-page="1">
    <div style="background:${meta.accent};color:#ffffff;padding:12px 16px;border-radius:6px;">
      <div style="font-size:7pt;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#cbd5e1;" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span> &bull; SUMMATIVE ASSESSMENT SERIES
      </div>
      <h1 style="font-size:18.5pt;font-weight:900;margin:4px 0 2px 0;">${esc(meta.title)} — Mastery Exam Pack</h1>
      <div style="font-size:8.8pt;color:#e2e8f0;">${esc(meta.paperCode)} &bull; 3 Full Timed Mock Papers + Green-Quoted Level-5 WAGOLLs</div>
    </div>

    <div style="border:1.4px solid #0f172a;border-radius:4px;padding:8px 12px;background:#f8fafc;display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px;font-size:8pt;">
      <div><strong>Candidate Name:</strong> ____________________________</div>
      <div><strong>Class:</strong> ______________</div>
      <div><strong>Target:</strong> _________</div>
    </div>

    <div style="border:1.3px solid #cbd5e1;border-radius:4px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:4px 9px;font-size:7pt;font-weight:900;text-transform:uppercase;">Pack Contents &amp; Exam Timing Protocol (${totalMarks} per Paper &bull; ${timeAllowed})</div>
      <table class="mp-table">
        <thead><tr><th>Section</th><th>Pages</th><th>Assessment Focus</th><th>Score</th></tr></thead>
        <tbody>
          <tr><td style="font-weight:800;">Timed Mock Paper A + WAGOLL Key</td><td>pp. 2–7</td><td>Complete 5-Question OCR Section Paper + Full Level-5 Model Answers</td><td>/ ${isPeriod ? 65 : 45}</td></tr>
          <tr><td style="font-weight:800;">Timed Mock Paper B + WAGOLL Key</td><td>pp. 8–13</td><td>Complete 5-Question OCR Section Paper + Full Level-5 Model Answers</td><td>/ ${isPeriod ? 65 : 45}</td></tr>
          <tr><td style="font-weight:800;">Timed Mock Paper C + WAGOLL Key</td><td>pp. 14–19</td><td>Complete Synoptic OCR Section Paper + Full Level-5 Model Answers</td><td>/ ${isPeriod ? 65 : 45}</td></tr>
          <tr><td style="font-weight:800;">High-Tariff Essay Anthology (KT1–KT4)</td><td>pp. 20–23</td><td>Four Extra 20-Mark Evaluative Essays with Green-Quoted WAGOLLs</td><td>4 Essays</td></tr>
          <tr><td style="font-weight:800;">Diagnostic Radar &amp; Action Plan</td><td>Page 24</td><td>AO1 / AO2 / AO3 Breakdown &amp; Personal Pre-Exam Priorities</td><td>Completed &#9633;</td></tr>
        </tbody>
      </table>
    </div>

    <div style="border:1.3px solid #059669;border-radius:4px;padding:9px 12px;background:#f0fdf4;flex:1;display:flex;flex-direction:column;justify-content:center;gap:5px;">
      <div style="font-size:8pt;font-weight:900;color:#065f46;text-transform:uppercase;">How to Study the Green-Quoted Level-5 WAGOLLs</div>
      <div style="font-size:7.4pt;line-height:1.42;color:#1e293b;">
        Every source-based and essay model answer in this pack highlights verbatim ancient evidence in <span class="ocr-quote-green">&ldquo;emerald green&rdquo;</span>. Sit each 2-page Mock Paper under strict timed conditions in your exercise book first, then use a green pen to audit your paragraph structure, factual precision (AO1), conceptual reasoning (AO2), and ancient-source evaluation (AO3).
      </div>
    </div>
    ${ftr(1)}
  </div>`;

  let mockPagesHtml = '';
  mockDefs.forEach((mk, mIdx) => {
    const basePage = 2 + mIdx * 6;
    const q0 = lessons[mk.indices[0]].exam_practice.questions[0];
    const q1 = lessons[mk.indices[1]].exam_practice.questions[1];
    const q2 = lessons[mk.indices[2]].exam_practice.questions[2];
    const q3 = lessons[mk.indices[3]].exam_practice.questions[3];
    const q4 = lessons[mk.indices[4]].exam_practice.questions[4];
    const paperQs = [q0, q1, q2, q3, q4];

    const renderQCard = (q) => {
      const src = q.sources && q.sources[0];
      return `
        <div style="border:1.2px solid #0f172a;border-radius:4px;padding:6px 9px;background:#ffffff;">
          <div style="display:flex;justify-content:space-between;font-size:7.4pt;font-weight:900;color:${meta.accent};margin-bottom:2px;">
            <span>${esc(q.q_number)}</span><span>[${q.marks} Marks${isPeriod && q.marks >= 20 ? " + 5 SPaG" : ""}]</span>
          </div>
          ${
            src
              ? `<div style="background:#f8fafc;border-left:3px solid ${meta.accentMid};padding:4px 7px;margin:3px 0;font-size:6.8pt;line-height:1.26;">
                  <div style="font-weight:800;">${esc(src.title)}</div>
                  ${src.provenance ? `<div style="font-style:italic;color:#475569;font-size:6.3pt;">${esc(src.provenance)}</div>` : ''}
                  <div style="font-family:Georgia,serif;margin-top:2px;">&ldquo;${esc((() => { const t = stripTags(src.content || src.caption || src.title || '').trim(); if (t.length <= 720) return t; const cut = t.slice(0, 720); return cut.slice(0, cut.lastIndexOf(' ')) + '...'; })())}&rdquo;</div>
                </div>`
              : ''
          }
          <div style="font-size:7.6pt;font-weight:700;line-height:1.28;white-space:pre-line;">${esc(q.question)}</div>
        </div>`;
    };

    const renderWagollCard = (q) => `
      <div style="border:1.2px solid #cbd5e1;border-left:4px solid #059669;border-radius:4px;padding:6px 9px;background:#ffffff;flex:1;display:flex;flex-direction:column;justify-content:center;">
        <div style="display:flex;justify-content:space-between;font-size:7.2pt;font-weight:900;color:#065f46;margin-bottom:2px;">
          <span>${esc(q.q_number)} &bull; ${q.marks >= 20 ? "Level-5 WAGOLL" : "Full-Mark Model"}</span><span>${q.marks} / ${q.marks} Marks</span>
        </div>
        <div style="font-size:6.8pt;font-weight:700;color:#0f172a;margin-bottom:3px;">${esc(q.question.replace(/\n/g, ' '))}</div>
        ${q.examiner_tip ? `<div style="font-size:6.3pt;color:#047857;background:#f0fdf4;padding:2px 6px;border-radius:2px;margin-bottom:3px;"><strong>Examiner Tip:</strong> ${esc(q.examiner_tip)}</div>` : ''}
        <div class="wagoll-prose" style="font-size:6.8pt;line-height:1.32;color:#1e293b;">${q.model_answer}</div>
      </div>`;

    // Page +0 & +1: 2-Page Timed Mock Question Paper
    mockPagesHtml += `
    <div class="mp-page" data-page="${basePage}">
      <div style="background:${meta.accent};color:#ffffff;padding:7px 11px;border-radius:4px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:6.4pt;font-weight:800;text-transform:uppercase;color:#cbd5e1;">${esc(meta.paperCode)} &bull; ${timeAllowed}</div>
          <h2 style="font-size:12pt;font-weight:900;">${esc(mk.label)} — Part 1</h2>
        </div>
        <span style="background:${meta.accentWarm};padding:2px 8px;border-radius:3px;font-size:6.8pt;font-weight:900;">${totalMarks}</span>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
        ${renderQCard(paperQs[0])}
        ${renderQCard(paperQs[1])}
        ${renderQCard(paperQs[2])}
      </div>
      ${ftr(basePage)}
    </div>

    <div class="mp-page" data-page="${basePage + 1}">
      <div style="border-bottom:2px solid ${meta.accent};padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
        <h2 style="font-size:11.5pt;font-weight:900;color:${meta.accent};">${esc(mk.label)} — Part 2 (High-Tariff Questions)</h2>
        <span style="font-size:6.8pt;font-weight:800;color:#475569;">Answer in Continuous Prose</span>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:8px;">
        ${renderQCard(paperQs[3])}
        ${renderQCard(paperQs[4])}
        <div style="border:1.2px dashed #64748b;border-radius:4px;padding:7px 10px;background:#f8fafc;font-size:7pt;line-height:1.35;">
          <strong>Pre-Submission Exam Checklist:</strong> &#9633; Exact names &amp; dates BC included &nbsp;&bull;&nbsp; &#9633; Short direct quotes integrated &nbsp;&bull;&nbsp; &#9633; Balanced two-sided argument + clinching final judgement${meta.isTwoEra ? ' spanning >= 2 eras' : ''}.
        </div>
      </div>
      ${ftr(basePage + 1)}
    </div>

    <!-- 4 Pages of Examiner Mark Schemes & Green-Quoted WAGOLLs -->
    <div class="mp-page" data-page="${basePage + 2}">
      <div style="border-bottom:2px solid #059669;padding-bottom:3px;"><h2 style="font-size:11.5pt;font-weight:900;color:#065f46;">Mock ${mk.id} Mark Scheme &amp; WAGOLLs (1 of 4)</h2></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:7px;">${renderWagollCard(paperQs[0])}${renderWagollCard(paperQs[1])}</div>
      ${ftr(basePage + 2)}
    </div>

    <div class="mp-page" data-page="${basePage + 3}">
      <div style="border-bottom:2px solid #059669;padding-bottom:3px;"><h2 style="font-size:11.5pt;font-weight:900;color:#065f46;">Mock ${mk.id} Mark Scheme &amp; WAGOLLs (2 of 4)</h2></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:7px;">${renderWagollCard(paperQs[2])}</div>
      ${ftr(basePage + 3)}
    </div>

    <div class="mp-page" data-page="${basePage + 4}">
      <div style="border-bottom:2px solid #059669;padding-bottom:3px;"><h2 style="font-size:11.5pt;font-weight:900;color:#065f46;">Mock ${mk.id} Mark Scheme &amp; WAGOLLs (3 of 4)</h2></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:7px;">${renderWagollCard(paperQs[3])}</div>
      ${ftr(basePage + 4)}
    </div>

    <div class="mp-page" data-page="${basePage + 5}">
      <div style="border-bottom:2px solid #059669;padding-bottom:3px;"><h2 style="font-size:11.5pt;font-weight:900;color:#065f46;">Mock ${mk.id} Mark Scheme &amp; WAGOLLs (4 of 4 — 20-Mark Essay)</h2></div>
      <div style="flex:1;display:flex;flex-direction:column;gap:7px;">${renderWagollCard(paperQs[4])}</div>
      ${ftr(basePage + 5)}
    </div>`;
  });

  // Pages 20–23: 4 Extra Key-Topic 20-Mark Evaluative Essay WAGOLLs (Lessons 1, 4, 7, 10)
  const extraIndices = [0, 3, 6, 9];
  const extraPagesHtml = extraIndices
    .map((lIdx, idx) => {
      const pNum = 20 + idx;
      const l = lessons[lIdx];
      const eq = l.exam_practice.questions[4];
      return `
      <div class="mp-page" data-page="${pNum}">
        <div style="border-bottom:2px solid ${meta.accent};padding-bottom:3px;display:flex;justify-content:space-between;align-items:baseline;">
          <h2 style="font-size:11.5pt;font-weight:900;color:${meta.accent};">Key Topic ${idx + 1} Extended Essay Masterclass &amp; Level-5 WAGOLL</h2>
          <span style="font-size:6.8pt;font-weight:800;color:#059669;">20-Mark Benchmark</span>
        </div>
        <div style="border:1.3px solid #0f172a;border-radius:4px;padding:7px 10px;background:#f8fafc;">
          <div style="font-size:8pt;font-weight:900;color:${meta.accent};">${esc(eq.q_number)} &nbsp;${esc(eq.question)}</div>
          ${eq.examiner_tip ? `<div style="font-size:6.6pt;color:#334155;margin-top:3px;"><strong>Examiner Strategy:</strong> ${esc(eq.examiner_tip)}</div>` : ''}
        </div>
        <div style="border:1.2px solid #cbd5e1;border-left:4px solid #059669;border-radius:4px;padding:9px 12px;background:#ffffff;flex:1;display:flex;flex-direction:column;justify-content:center;">
          <div style="font-size:7.2pt;font-weight:900;color:#065f46;text-transform:uppercase;margin-bottom:5px;">Full-Mark Level-5 Model Essay:</div>
          <div class="wagoll-prose" style="font-size:7.4pt;line-height:1.42;color:#1e293b;">${eq.model_answer}</div>
        </div>
        ${ftr(pNum)}
      </div>`;
    })
    .join('\n');

  // Page 24: Diagnostic Tracker & Pre-Exam Action Plan
  const page24 = `
  <div class="mp-page" data-page="24">
    <div style="background:${meta.accent};color:#ffffff;padding:9px 13px;border-radius:4px;">
      <div style="font-size:6.5pt;font-weight:800;text-transform:uppercase;color:#cbd5e1;">PERSONAL EXAM DIAGNOSTIC &amp; DIRT TRACKER</div>
      <h2 style="font-size:13pt;font-weight:900;">${esc(meta.title)} — Mock Performance &amp; Priority Planner</h2>
    </div>
    <table class="mp-table">
      <thead><tr><th>Mock Paper</th><th>Date Sat</th><th>Recall &amp; Outline</th><th>Source / Passage</th><th>20m Essay</th><th>Total</th></tr></thead>
      <tbody>
        <tr><td style="font-weight:800;">Mock Paper A</td><td></td><td></td><td></td><td></td><td style="font-weight:800;">/ ${isPeriod ? 65 : 45}</td></tr>
        <tr><td style="font-weight:800;">Mock Paper B</td><td></td><td></td><td></td><td></td><td style="font-weight:800;">/ ${isPeriod ? 65 : 45}</td></tr>
        <tr><td style="font-weight:800;">Mock Paper C</td><td></td><td></td><td></td><td></td><td style="font-weight:800;">/ ${isPeriod ? 65 : 45}</td></tr>
      </tbody>
    </table>
    <div style="border:1.3px solid #cbd5e1;border-radius:4px;padding:10px 12px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="font-size:8pt;font-weight:900;color:${meta.accent};text-transform:uppercase;">Three Personal Revision Priorities Before Exam Day</div>
      <div style="border-bottom:1.1px solid #64748b;height:14mm;"><strong>1. Key Topic / Dates to Re-Revise:</strong></div>
      <div style="border-bottom:1.1px solid #64748b;height:14mm;"><strong>2. Ancient Passages / Set Sources to Memorise:</strong></div>
      <div style="border-bottom:1.1px solid #64748b;height:14mm;"><strong>3. Exam Timing / Essay Judgement Habit:</strong></div>
    </div>
    ${ftr(24)}
  </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(meta.title)} — Mastery Exam Pack</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #e2e8f0; font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .mp-page {
      width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff; margin: 0 auto 8mm auto;
      padding: 9.5mm 12.5mm 8mm 12.5mm; display: flex; flex-direction: column; justify-content: space-between;
      gap: 6px; overflow: hidden; page-break-after: always; break-after: page;
    }
    .mp-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; margin-bottom: 0; }
    @media print { html, body { background: #ffffff !important; } .mp-page { margin: 0 !important; box-shadow: none !important; } }
    .mp-table { width: 100%; border-collapse: collapse; font-size: 7.3pt; line-height: 1.3; }
    .mp-table th, .mp-table td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
    .mp-table th { background: #0f172a; color: #ffffff; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; }
    .wagoll-prose p { margin: 0 0 5px 0; }
    .wagoll-prose p:last-child { margin-bottom: 0; }
    .ocr-quote-green, mark.ocr-quote-green { background: #dcfce7; color: #065f46; font-weight: 800; padding: 0 3px; border-radius: 2px; }
    .mp-ftr { display: flex; justify-content: space-between; border-top: 1.2px solid #cbd5e1; padding-top: 3px; font-size: 6.3pt; color: #64748b; font-weight: 700; flex-shrink: 0; }
  </style>
</head>
<body>
  ${page1}
  ${mockPagesHtml}
  ${extraPagesHtml}
  ${page24}
</body>
</html>`;
}

async function renderHtmlToVerifiedPdf(browser, pubHtmlPath, srcHtmlPath, pdfPath, pageClass, expectedPages) {
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123 });
  await page.goto('file:///' + pubHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.emulateMediaType('print');

  // Auto-calibrate any page container exceeding clientHeight
  await page.evaluate((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      let step = 0;
      while (el.scrollHeight > el.clientHeight + 1 && step < 14) {
        step++;
        const ratio = Math.max(0.86, (el.clientHeight - 4) / el.scrollHeight);
        Array.from(el.children).forEach((ch) => {
          const cur = parseFloat(ch.style.zoom || '1');
          ch.style.zoom = String(Math.min(1, cur * ratio));
        });
      }
    });
  }, pageClass);

  const calibrated = await page.content();
  fs.writeFileSync(pubHtmlPath, calibrated, 'utf8');
  fs.writeFileSync(srcHtmlPath, calibrated, 'utf8');

  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await page.close();

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== expectedPages) {
    throw new Error(`❌ Page count mismatch on ${path.basename(pdfPath)}: expected ${expectedPages}, got ${parsed.numpages}`);
  }
  console.log(`✅ ${path.basename(pdfPath)}: exact ${parsed.numpages}/${expectedPages} pages`);
}

async function main() {
  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(UNITS_META) : [arg];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const unitId of targets) {
      const meta = UNITS_META[unitId];
      const pubDir = path.join(PUBLIC_DIR, 'units', unitId);
      const srcDir = path.join(ROOT, 'units', unitId);
      fs.mkdirSync(pubDir, { recursive: true });
      fs.mkdirSync(srcDir, { recursive: true });
      fs.mkdirSync(PDFS_DIR, { recursive: true });

      // 1. SOW & Teacher Guide (13p)
      const sowHtml = buildSowHtml(meta);
      const pubSow = path.join(pubDir, `${unitId}_scheme_of_work.html`);
      const srcSow = path.join(srcDir, `${unitId}_scheme_of_work.html`);
      fs.writeFileSync(pubSow, sowHtml, 'utf8');
      fs.writeFileSync(srcSow, sowHtml, 'utf8');
      await renderHtmlToVerifiedPdf(browser, pubSow, srcSow, path.join(PDFS_DIR, `${unitId}_scheme_of_work.pdf`), '.sow-page', 13);

      // 2. Visual Revision Guide (20p Period / 24p Depth)
      const revHtml = buildRevisionGuideHtml(meta);
      const pubRev = path.join(pubDir, 'revision_guide.html');
      const srcRev = path.join(srcDir, 'revision_guide.html');
      fs.writeFileSync(pubRev, revHtml, 'utf8');
      fs.writeFileSync(srcRev, revHtml, 'utf8');
      await renderHtmlToVerifiedPdf(browser, pubRev, srcRev, path.join(PDFS_DIR, `${unitId}_revision_guide.pdf`), '.rg-page', meta.revPages);

      // 3. Mastery Exam Pack (24p)
      const mpHtml = buildMasteryPackHtml(meta);
      const pubMp = path.join(pubDir, 'mastery_pack_full.html');
      const srcMp = path.join(srcDir, 'mastery_pack_full.html');
      fs.writeFileSync(pubMp, mpHtml, 'utf8');
      fs.writeFileSync(srcMp, mpHtml, 'utf8');
      await renderHtmlToVerifiedPdf(browser, pubMp, srcMp, path.join(PDFS_DIR, `${unitId}_mastery_pack.pdf`), '.mp-page', 24);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('\n❌ OCR SOW / REVISION / MASTERY COMPILATION FAILED:', err);
    process.exit(1);
  });
}
