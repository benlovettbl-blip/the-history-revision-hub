#!/usr/bin/env node
/**
 * scripts/patch_ocr_cleopatra_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/ocr_cleopatra.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels, zero jingles, zero banned brand/school tokens
 *   - All Grade 9 ancient names, dates, BC chronology, prescribed ancient authors & causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1 (0..2) & KT3 (6..8)
 *   - Rotating Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 (3..5) & KT4 (9..11)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations with Eyes-First inspected,
 *     commercially cleared archival assets already registered in master_rights_database.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'ocr_cleopatra.json');

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function under100(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const r = n % 10;
  return r ? `${TENS[t]}-${ONES[r]}` : TENS[t];
}

function under1000(n) {
  if (n < 100) return under100(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  return r ? `${ONES[h]} hundred and ${under100(r)}` : `${ONES[h]} hundred`;
}

function numberToBritishWords(num) {
  if (num === 0) return 'zero';
  if (num < 0) return `minus ${numberToBritishWords(-num)}`;
  if (num >= 1000000) {
    const m = Math.floor(num / 1000000);
    const r = num % 1000000;
    return r ? `${under1000(m)} million ${numberToBritishWords(r)}` : `${under1000(m)} million`;
  }
  if (num >= 1000) {
    const k = Math.floor(num / 1000);
    const r = num % 1000;
    if (!r) return `${under1000(k)} thousand`;
    const joiner = r < 100 ? ' and ' : ' ';
    return `${under1000(k)} thousand${joiner}${under1000(r)}`;
  }
  return under1000(num);
}

function applyCleopatraPhonetics(raw) {
  let t = String(raw || '').trim();
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Expand British calendar dates first while years remain numeric (e.g. "2 September 31 BC")
  t = expandBritishDatesForSpeech(t);

  // Roman numerals & titles
  t = t
    .replace(/\bPtolemy\s+I(['’]s)?\b/g, (_, s) => `Ptolemy the First${s || ''}`)
    .replace(/\bPtolemy\s+II(['’]s)?\b/g, (_, s) => `Ptolemy the Second${s || ''}`)
    .replace(/\bPtolemy\s+XII(['’]s)?\b/g, (_, s) => `Ptolemy the Twelfth${s || ''}`)
    .replace(/\bPtolemy\s+XIII(['’]s)?\b/g, (_, s) => `Ptolemy the Thirteenth${s || ''}`)
    .replace(/\bPtolemy\s+XIV(['’]s)?\b/g, (_, s) => `Ptolemy the Fourteenth${s || ''}`)
    .replace(/\bPtolemy\s+XV(['’]s)?\b/g, (_, s) => `Ptolemy the Fifteenth${s || ''}`)
    .replace(/\bCleopatra\s+VII(['’]s)?\b/g, (_, s) => `Cleopatra the Seventh${s || ''}`)
    .replace(/\bBerenice\s+IV(['’]s)?\b/g, (_, s) => `Berenice the Fourth${s || ''}`)
    .replace(/\bArsinoe\s+IV(['’]s)?\b/g, (_, s) => `Ar-sin-oh-ee the Fourth${s || ''}`)
    .replace(/\bPhraates\s+IV(['’]s)?\b/g, (_, s) => `Fray-uh-teez the Fourth${s || ''}`)
    .replace(/\bBook\s+([1-9])\b/g, (_, n) => `Book ${ONES[Number(n)] || n}`);

  // Decimals & BC / AD dates
  t = t
    .replace(/\b17\.5\s+million\b/gi, 'seventeen point five million')
    .replace(/\b(\d{1,2})\s*[–-]\s*(\d{1,2})\s+BC\b/g, (_, y1, y2) => `${under100(Number(y1))} to ${under100(Number(y2))} B C`)
    .replace(/\b(\d{1,2})\s+(to|and)\s+(\d{1,2})\s+BC\b/g, (_, y1, conj, y2) => `${under100(Number(y1))} ${conj} ${under100(Number(y2))} B C`)
    .replace(/\b(\d{1,2})\s+BC\b/g, (_, y1) => `${under100(Number(y1))} B C`)
    .replace(/\bAD\s+(\d{1,2})\b/g, (_, y1) => `A D ${under100(Number(y1))}`);

  // Comma-formatted, hyphenated & plain numbers
  t = t
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`)
    .replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Ancient Greek, Egyptian & Latin proper nouns and terminology
  const pairs = [
    [/\bGraeco-Egyptian\b/g, 'Gree-ko-Egyptian'],
    [/\bHorace(['’]s)?\b/g, (_, s) => `Hor-iss${s || ''}`],
    [/\bAuletes(['’]s)?\b/g, (_, s) => `Aw-lee-tees${s || ''}`],
    [/\bMouseion\b/g, 'Moo-zay-on'],
    [/\bPothinus(['’]s)?\b/g, (_, s) => `Poh-thigh-nus${s || ''}`],
    [/\bAchillas(['’]s)?\b/g, (_, s) => `Uh-kill-as${s || ''}`],
    [/\bTheodotus(['’]s)?\b/g, (_, s) => `Thee-odd-uh-tus${s || ''}`],
    [/\bPelusium\b/g, 'Peh-loo-zee-um'],
    [/\bPharsalus\b/g, 'Far-say-lus'],
    [/\bArsinoe(['’]s)?\b/g, (_, s) => `Ar-sin-oh-ee${s || ''}`],
    [/\bPharos\b/g, 'Fair-oss'],
    [/\bNea\s+Isis\b/g, 'Nay-uh Eye-sis'],
    [/\bIsis-Hathor(['’]s)?\b/g, (_, s) => `Eye-sis-Hathor${s || ''}`],
    [/\bIsis-Aphrodite\b/g, 'Eye-sis-Aphrodite'],
    [/\bIsis\b/g, 'Eye-sis'],
    [/\buraeus\b/gi, 'yoo-ray-us'],
    [/\bAscalon(['’]s)?\b/g, (_, s) => `As-kuh-lon${s || ''}`],
    [/\bCoele-Syria\b/g, 'See-lee-Syria'],
    [/\bActium(['’]s)?\b/g, (_, s) => `Ak-tee-um${s || ''}`],
    [/\bDictator\s+Perpetuo\b/g, 'Dictator Per-pet-yoo-oh'],
    [/\bTarsus(['’]s)?\b/g, (_, s) => `Tar-sus${s || ''}`],
    [/\bCydnus\b/g, 'Sid-nus'],
    [/\bDionysus(['’]s)?\b/g, (_, s) => `Dye-uh-nye-sus${s || ''}`],
    [/\bBrundisium\b/g, 'Brun-diz-ee-um'],
    [/\bTarentum(['’]s)?\b/g, (_, s) => `Tuh-ren-tum${s || ''}`],
    [/\bAntioch(['’]s)?\b/g, (_, s) => `An-tee-ok${s || ''}`],
    [/\bAgrippa(['’]s)?\b/g, (_, s) => `Uh-grip-puh${s || ''}`],
    [/\bLeucocome\b/g, 'Loo-koh-koh-mee'],
    [/\bVelleius(['’]s)?\b/g, (_, s) => `Vell-ee-us${s || ''}`],
    [/\bArtavasdes\b/g, 'Ar-tuh-vas-deez'],
    [/\bCanidius(['’]s)?\b/g, (_, s) => `Kuh-nid-ee-us${s || ''}`],
    [/\bMethone\b/g, 'Meh-thoh-nee'],
    [/\bAhenobarbus\b/g, 'Ah-hee-noh-bar-bus'],
    [/\bNicarchus\b/g, 'Nye-kar-kus'],
    [/\bAnubis\b/g, 'Uh-noo-bis'],
    [/\bCharmion(['’]s)?\b/g, (_, s) => `Kar-mee-on${s || ''}`],
    [/\bProculeius\b/g, 'Prok-yoo-lee-us'],
    [/\bAreius(['’]s)?\b/g, (_, s) => `Ah-rye-us${s || ''}`],
    [/\bThalamegos\b/g, 'Thal-ah-may-gos'],
    [/\bRegina\s+Regum\b/g, 'Reh-jee-nuh Ray-goom'],
    [/\bArmenia\s+Devicta\b/g, 'Armenia Deh-vik-tuh'],
    [/\bAegypto\s+Capta\b/g, 'Eye-jip-toh Kap-tuh'],
    [/\bOdes\b/g, 'Ohdz'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }

  t = t
    .replace(/—/g, ' — ')
    .replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return t;
}

const COVER_FIXES = {
  lesson_1_1: {
    hookSub:
      'Press Play to explore Alexandria’s marble Pharos lighthouse as two historians unpack heritage, character, and Roman clientage.',
  },
  lesson_1_2: {
    hookSub:
      'Press Play to explore Isis’ island temple at Philae as two historians trace Egypt’s 51–48 BC civil war.',
  },
  lesson_1_3: {
    hookSub:
      'Press Play to explore Alexandria’s royal palace as two historians unpack the bed-sack gamble, harbour war, and Caesarion.',
  },
  lesson_2_1: {
    hookSub:
      'Press Play to explore Dendera’s temple wall as two historians decode Cleopatra’s Graeco-Egyptian coins and Isis cult.',
  },
  lesson_2_2: {
    hookSub:
      'Press Play to explore the Temple of Horus at Edfu as two historians trace granary relief, co-rule, and Levant timber.',
  },
  lesson_2_3: {
    hookSub:
      'Press Play to explore Pompey’s Curia as two historians weigh Senate honours, Cicero’s letter, and the Ides of March.',
  },
  lesson_3_1: {
    hookSub:
      'Press Play to explore Tarsus on the River Cydnus as two historians weigh gilded spectacle against cold statecraft.',
  },
  lesson_3_2: {
    hookSub:
      'Press Play to explore Athens beneath the Acropolis as two historians trace Brundisium, Parthia, and Octavia’s 35 BC trap.',
  },
  lesson_3_3: {
    hookSub:
      'Press Play to explore Alexandria’s court as two historians trace Armenia, Regina Regum silver, and the Vestal will.',
  },
  lesson_4_1: {
    hookSub:
      'Press Play to explore western Greece as two historians trace Methone’s blockade, hollow crews, and Canidius’ plea.',
  },
  lesson_4_2: {
    hookSub:
      'Press Play to explore Actium’s bay as two historians weigh loaded ocean sails, Agrippa’s sweep, and Augustan spin.',
  },
  lesson_4_3: {
    hookSub:
      'Press Play to explore Alexandria’s royal tomb as two historians unpack Proculeius, the asp mystery, and Horace.',
  },
};

const B7_IMAGE_FIXES = {
  lesson_1_1: {
    image: '/images/ocr_ancient/cleo_ptolemy_xii_coin.jpg',
    caption:
      'Silver tetradrachm of Ptolemy XII Auletes, whose 6,000- and 10,000-talent bribes bound Egypt to Roman generals.',
    sourceTag: 'THREE FORCES · 69–51 BC',
    sourceMeta: 'Ptolemy XII Silver Tetradrachm · BnF',
  },
  lesson_1_2: {
    image: '/images/ocr_ancient/cleo_dendera_turin_cc0.jpg',
    caption:
      'Archival view of Upper Egypt’s Dendera wall, reflecting priestly loyalty before Pelusium and Pompey’s murder.',
    sourceTag: 'CRISIS SEQUENCE · 51–48 BC',
    sourceMeta: 'Museo Egizio Turin · Temple Wall',
  },
  lesson_1_3: {
    image: '/images/ocr_ancient/cleo_pharos_coin.jpg',
    caption:
      'Alexandrian bronze Pharos coin linking harbour battles, Nile victory, and Cleopatra’s royal survival.',
    sourceTag: 'WAR TO DYNASTY · 48–47 BC',
    sourceMeta: 'Münzkabinett Berlin · Pharos Coin',
  },
  lesson_2_1: {
    image: '/units/ks2_ancient_egypt/assets/osiris_isis_horus_gold_triad.jpg',
    caption:
      'Gold triad of Horus, Osiris, and Isis—the protective mother myth Cleopatra paired with Hellenistic coins.',
    sourceTag: 'ARCHAEOLOGY · THREE PROOFS',
    sourceMeta: 'Osiris, Isis & Horus Gold Triad',
  },
  lesson_2_2: {
    image: '/images/ocr_ancient/alex_tyre_al_mina.jpg',
    caption:
      'Ancient coastal ruins of Tyre on the Levantine shore recovered by Cleopatra in 37 BC alongside Cilician timber.',
    sourceTag: 'STATECRAFT · THREE PILLARS',
    sourceMeta: 'Al-Mina Site, Tyre · CC BY 4.0',
  },
  lesson_2_3: {
    image: '/images/ocr_foundations_of_rome/cinema/c01_tiber_broken_bridge_vanvitelli.jpg',
    caption:
      'View along Rome’s River Tiber, across which Cleopatra held court in Julius Caesar’s gardens before 44 BC.',
    sourceTag: 'ROME STAY · THREE VIEWS',
    sourceMeta: 'River Tiber in Rome · CC BY-SA 4.0',
  },
  lesson_3_1: {
    image: '/images/ocr_ancient/persia_miletus_ruins_ionia.jpg',
    caption:
      'Classical ruins of Ionian Miletus near Ephesus, framing Antony’s eastern command before the Tarsus bargain.',
    sourceTag: 'TARSUS SEQUENCE · 41 BC',
    sourceMeta: 'Ionian Ruins of Miletus · CC BY-SA 3.0',
  },
  lesson_3_2: {
    image: '/images/ocr_foundations_of_rome/cinema/c02_forum_panorama_1870.jpg',
    caption:
      'Archival 1870 panorama of the Roman Forum, where snubbing Octavia destroyed Antony’s western sympathy.',
    sourceTag: 'EASTERN TURN · 40–35 BC',
    sourceMeta: 'Roman Forum Panorama · 1870',
  },
  lesson_3_3: {
    image: '/images/ocr_ancient/rome_rostra_forum.jpg',
    caption:
      'The stone Rostra speaker’s platform in Rome’s Forum, where Octavian turned Antony’s will and titles into war.',
    sourceTag: 'BREAKDOWN PROOF · 34–32 BC',
    sourceMeta: 'Roman Forum Rostra · CC BY-SA 3.0',
  },
  lesson_4_1: {
    image: '/images/ocr_ancient/rome_temple_vesta.jpg',
    caption:
      'Temple of Vesta in the Roman Forum, beside the precinct where Octavian seized Antony’s will for Italy’s oath.',
    sourceTag: 'WHY ANTONY WEAKENED · 32–31 BC',
    sourceMeta: 'Temple of Vesta · CC0',
  },
  lesson_4_2: {
    image: '/units/ks2_ancient_egypt/assets/nile_delta_satellite_space.jpg',
    caption:
      'Orbital view of Egypt’s Nile Delta, destination of Cleopatra’s sixty purple-sailed ships breaking clear from Actium.',
    sourceTag: 'ACTIUM EVIDENCE · 31 BC',
    sourceMeta: 'Nile Delta Coastline · Public Domain',
  },
  lesson_4_3: {
    image: '/units/ks2_ancient_egypt/assets/rosetta_stone_three_scripts.jpg',
    caption:
      'Bilingual Ptolemaic decree in three scripts, symbolising the three-century dynasty that ended in 30 BC.',
    sourceTag: '30–28 BC · TRIUMPH & LEGACY',
    sourceMeta: 'Ptolemaic Royal Decree · Public Domain',
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'Born in 69 BC beside Alexandria’s harbour, Cleopatra entered a threatened kingdom. How did heritage, schooling, and Roman debt shape her?',
    'High above Alexandria’s sea lanes rose the white marble Pharos Lighthouse. <short pause> Cleopatra’s ancestor Ptolemy I seized Egypt after Alexander’s death. Her Greek-speaking family wore royal diadems yet ruled as Egyptian pharaohs.',
    'Beside Alexandria’s Great Library, princesses studied rhetoric, medicine, and politics. <short pause> Plutarch marvels that Cleopatra spoke nine languages fluently. She was the first Ptolemy in three centuries to speak native Egyptian.',
    'Ancient writers praised more than her looks. Plutarch admired her sweet voice, sharp wit, and humour. <short pause> Once, divers hooked a salted fish onto Mark Antony’s line. Even hostile Horace praised her courage.',
    'Why did Rome track Egypt’s fertile delta so closely? Nile harvests fed crowded Rome, yet traditional senators hated foreign kings. <short pause> Jealous nobles feared one rival Roman general seizing Egypt’s grain and gold.',
    'In 59 BC, Cleopatra’s father Ptolemy XII Auletes borrowed wildly. He paid Caesar and Pompey six thousand talents for Senate backing. <short pause> When Rome annexed Cyprus next year, angry Alexandrians drove him out.',
    'In 55 BC, Auletes promised Syrian governor Aulus Gabinius 10,000 talents to restore him. <short pause> Gabinius killed eldest daughter Berenice IV and left Roman troops behind. Young Cleopatra saw survival meant Roman power.',
    'Three forces shaped Cleopatra’s youth by 51 BC. Mouseion learning gave her nine languages, while Nile wheat drew Roman greed. <short pause> Worse, Auletes’ huge bribes left Gabinian soldiers guarding Alexandria’s palace.',
    'Across Alexandria’s wide harbour, young Cleopatra held huge natural gifts. Her sharp mind, nine tongues, and Egypt’s wealth gave her real power. <short pause> Yet Roman debts left Egypt a fragile client state.',
    'When Ptolemy XII died in spring 51 BC, eighteen-year-old Cleopatra knew priests and Roman soldiers both mattered. <short pause> Soon, bitter civil war with her own brother would test every skill she had.',
  ],
  lesson_1_2: [
    'When Ptolemy XII died in 51 BC, Egypt split between royal siblings. Why did joint rule explode into civil war?',
    'Twin sandstone pylons rose above Isis’ island temple at Philae along the Upper Nile. <short pause> Auletes’ will paired eighteen-year-old Cleopatra with ten-year-old Ptolemy XIII. She honoured the sacred Buchis bull and dropped his name.',
    'Crisis hit in 50 BC when Syrian governor Bibulus summoned Alexandria’s Roman Gabinian garrison. <short pause> Settled locally, those troops murdered Bibulus’ two sons. Cleopatra sent the killers in chains to Rome, angering her own army.',
    'A failed Nile flood brought famine while Cleopatra ordered all grain sent to Alexandria. <short pause> Regents Pothinus, Achillas, and Theodotus seized power for Ptolemy XIII. Cleopatra fled to Syria and raised mercenaries.',
    'Beaten by Julius Caesar at Pharsalus, Pompey the Great fled to Egypt in 48 BC. <short pause> Saying dead men do not bite, Theodotus and Achillas stabbed him offshore. Arriving Caesar wept over his head.',
    'Greek elites expected queens beside male co-rulers, turning siblings into court rivals. <short pause> Ptolemy XIII fought her until drowning in 47 BC. Younger sister Arsinoe IV even led troops before dying at Ephesus.',
    'Caesar marched into Alexandria behind Roman rods with 4,000 troops, sparking street riots. <short pause> Demanding 17.5 million drachmas, Caesar was insulted by Pothinus with mouldy grain. Locked outside, Cleopatra planned a daring return.',
    'Three steps turned palace factions into war. Upper Egyptian priests cheered solo Cleopatra before Pothinus used famine and troops against her. <short pause> Then Pompey’s murder delivered angry Julius Caesar straight into Alexandria.',
    'Beside Philae’s Nile waters, sibling co-rule could never keep Egypt peaceful. <short pause> Palace regents turned a boy-king into their pawn. Pompey’s murder pulled Rome’s own civil war straight onto Egyptian soil.',
    'Locked beyond Alexandria’s gates by Pothinus’ sentries, twenty-one-year-old Cleopatra had one desperate gamble left. <short pause> At dusk, she climbed into a tiny boat hiding inside a linen bed-sack.',
  ],
  lesson_1_3: [
    'Behind guarded palace walls in 48 BC, Cleopatra gambled everything on Julius Caesar. How did one night’s gamble reshape Egypt?',
    'At dusk, Sicilian friend Apollodorus carried a tied bundle past Pothinus’ palace guards. <short pause> Plutarch writes that Cleopatra rolled out of a linen bed-sack. Her daring wit and royal poise gripped fifty-two-year-old Caesar.',
    'Caesar backed Cleopatra for wheat, unpaid debts, and loyalty. Next morning, Ptolemy XIII flung down his diadem crying betrayal. <short pause> Caesar confirmed joint rule and restored Cyprus, yet Achillas besieged him with 20,000 troops.',
    'For four winter months, fighting raged across Alexandria’s harbour. Caesar executed Pothinus and burned enemy ships, scorching part of the Great Library. <short pause> Cut off, he swam off Pharos mole holding official papers dry.',
    'Mithridates’ relief army broke the siege in 47 BC, and Ptolemy XIII drowned in the Nile. <short pause> Fearing a rebel Roman governor, Caesar left three legions instead of annexing Egypt, then cruised south.',
    'In summer 47 BC, Cleopatra bore a son nicknamed Caesarion, securing a male Ptolemaic heir. <short pause> Mark Antony said Caesar claimed him, while Gaius Oppius denied it. Roman law barred foreign heirs anyway.',
    'Egypt and Rome both felt the shockwave. Egypt gained three Roman legions beside nominal boy co-ruler Ptolemy XIV and regained Cyprus. <short pause> Back in Rome, jealous senators hated Caesar lingering beside a queen.',
    'Three turning points sealed 48 and 47 BC. Alexandria’s harbour siege tested Caesar’s four thousand Romans until Nile victory crushed rivals. <short pause> Then Caesarion’s birth gave Cleopatra an heir carved at Dendera.',
    'Inside Alexandria’s palace, Caesar never backed Cleopatra for romance alone. <short pause> Rome needed steady Nile grain, unpaid Ptolemaic debts, and a loyal monarch instead of one risky Roman governor.',
    'Cleopatra came out of 47 BC shielded by Roman legions and holding a royal son. <short pause> Next, she had to win both Greeks and Egyptians by projecting divine power.',
  ],
  lesson_2_1: [
    'Before Roman poets mocked Cleopatra, she carved her own royal image in stone and silver. How did her dual image work?',
    'Monumental sandstone figures cover the south wall of Hathor’s temple at Dendera. <short pause> Young Caesarion steps forward in Egypt’s Double Crown to protect cosmic order. Cleopatra follows behind shaking Isis-Hathor’s sacred rattle.',
    'Ruling both Greek cities and Nile villages meant switching visual styles deliberately. <short pause> Royal statues blended Egyptian uraeus cobras and wigs with a Greek double cornucopia. The horn of plenty promised rich Nile harvests.',
    'A surviving silver coin from Ascalon drops all Hollywood glamour. Cleopatra wears neat melon-wave hair and a broad royal diadem. <short pause> Her stern jaw and hooked nose echo Ptolemy XII to prove true royal blood.',
    'Calling herself Nea Isis—New Isis—became sharp politics after Caesar’s murder. <short pause> In myth, loyal Isis guarded young Horus until he claimed his father’s throne. Greeks linked Isis straight to Aphrodite.',
    'On Cyprus, bronze coins showed veiled Cleopatra holding a sceptre and baby Caesarion like young Horus. <short pause> The back frames a double cornucopia with one Greek title: Of Queen Cleopatra. Ptolemy XIV vanished.',
    'Alongside Upper Nile temples like Kom Ombo, Dendera preserves Cleopatra’s own voice in stone. <short pause> Written decades before Augustan poetry, these official works prove pious pharaonic rule alongside her young co-pharaoh.',
    'Three objects prove how carefully Cleopatra targeted different crowds. Ascalon silver sold Macedonian bloodline, gold Isis symbols promised divine protection, and Cyprus bronze erased co-ruler rivals.',
    'Across Dendera’s broad sandstone wall, Cleopatra’s public image was never random luxury. <short pause> She spoke to Greek towns with stern royal diadems while reassuring Egyptian priests through ancient pharaonic ritual.',
    'Because coins and temple stone carry zero time gap, they test hostile Augustan myths. <short pause> Next, we see how those sacred images kept Egypt peaceful on the ground.',
  ],
  lesson_2_2: [
    'Roman writers dwelled on Cleopatra’s romances, yet Egypt stayed calm for twenty-one years. How did she govern and expand?',
    'A painted winged sun-disk crowns the massive portico of Horus’ temple at Edfu. <short pause> Earlier Ptolemies taxed Egypt harshly and sparked revolts. Cleopatra spoke native Egyptian, funded temples, and kept the countryside loyal.',
    'From the Buchis bull rite to Caesarion’s shrine at Hermonthis, Cleopatra courted native priests carefully. <short pause> Across twenty-one turbulent years, not one Egyptian rebellion broke out across the Nile countryside.',
    'Winning Greek Alexandria was harder while three Roman legions patrolled its streets. <short pause> Honouring custom, Cleopatra wed young Ptolemy XIV, backed Mouseion scholars, and staged civic shows until Greek citizens cheered.',
    'When failed Nile floods brought famine from 43 to 41 BC, Cleopatra opened royal granaries and checked tax bullies. <short pause> After Ptolemy XIV died in 44 BC, she crowned three-year-old Caesarion as co-pharaoh.',
    'Abroad, she used Roman allies to rebuild Ptolemy I’s lost empire. Caesar restored Cyprus, and Antony added Phoenicia, Coele-Syria, and Rough Cilicia in 37 BC. <short pause> Cleopatra stamped a bold Year One coin era.',
    'Every coastal grant solved a clear Egyptian weakness. Egypt grew wheat yet lacked tall warship timber. <short pause> Rough Cilicia’s cedars built her two-hundred-ship fleet, while King Herod paid two hundred talents yearly for Jericho balsam.',
    'Three pillars linked domestic peace to foreign strength. Priestly support kept Upper Egypt revolt-free, granary decrees calmed hungry Alexandria, and Tyre’s Levant coast supplied naval timber and silver.',
    'Inside Edfu’s broad courtyard, Cleopatra outshone almost every earlier Ptolemy as an administrator. <short pause> She kept native priests, Greek citizens, and famine relief balanced while rebuilding Egypt’s eastern coastal empire.',
    'Secure inside Egypt, Cleopatra still needed a formal Senate treaty to outlast Caesar’s life. <short pause> In late summer 46 BC, she sailed west into Rome itself.',
  ],
  lesson_2_3: [
    'From 46 to 44 BC, Cleopatra lived inside Rome itself. What did she win, and why did senators detest her?',
    'White-togaed plotters raised bloody daggers around Julius Caesar inside Pompey’s hall. <short pause> Earlier, Cleopatra spent eighteen months in Rome winning Senate ally status. Watching sister Arsinoe IV in golden chains horrified her.',
    'Roman crowds pitied captive Arsinoe, teaching Cleopatra never to suffer a triumph. <short pause> Cassius Dio confirms she won official status as Rome’s friend and ally. That treaty shielded Egypt after Caesar died.',
    'Still, nobles raged when Caesar lodged her across the Tiber while wed to Calpurnia. <short pause> Placing her gold statue in Venus Genetrix’s temple stoked royal fears. Rumours of a marriage bill worsened anger.',
    'Our lone live literary witness is Cicero in June 44 BC. He wrote: I detest the Queen. <short pause> Annoyed by missing books and her envoys’ pride, Cicero proves Roman hostility predated Actium.',
    'Sixty plotters killed Dictator Perpetuo Caesar on 15 March 44 BC over life rule, not Cleopatra alone. <short pause> Worse still, Caesar’s will adopted young Octavian and left Caesarion nothing.',
    'Cleopatra fled Rome in April 44 BC clutching her Senate alliance treaty. <short pause> After young Ptolemy XIV died that summer, she raised three-year-old Caesarion beside her on Egypt’s throne.',
    'Three clues explain Cleopatra’s stay in Rome. Across the Tiber she won her treaty while Cicero proved elite anger. <short pause> Brutus’ Eid Mar coin also proves dictatorship, not Egypt, killed Caesar.',
    'Over Pompey’s bloodied floor, Cassius Dio later blamed Cleopatra too heavily for Caesar’s fall. <short pause> Senators struck chiefly because they hated living under a Dictator for Life.',
    'Even so, Cleopatra sailed home to Alexandria leaving dark suspicion behind in Italy. <short pause> As Caesar’s killers fought Antony and Octavian, a new eastern summons waited.',
  ],
  lesson_3_1: [
    'After Caesar’s murder, Mark Antony claimed Rome’s East and summoned Cleopatra to Tarsus. Was their meeting romance or statecraft?',
    'On the River Cydnus, Cleopatra reclined beneath golden curtains and fresh rose garlands. <short pause> Plutarch describes purple sails, silver oars, and fragrant incense drifting over Tarsus. Meanwhile, Antony’s own triremes rocked beside the bank.',
    'After fighting Octavian at Mutina, Antony joined Octavian and Lepidus in the 43 BC Second Triumvirate. <short pause> Crushing Brutus and Cassius at Philippi in 42 BC gave Antony Rome’s East—and an expensive Parthian war.',
    'Cleopatra had stalled Cassius with famine excuses, though her Cyprus commander sent ships. <short pause> Hailed as Dionysus at Ephesus in 41 BC, Antony sent Quintus Dellius east. Cleopatra ignored his letters until ready.',
    'Dressed as Aphrodite—linked in Egypt with Isis—she met Antony’s Dionysus title as a sovereign equal. <short pause> Tarsus’ marketplace emptied to watch. When Antony invited her ashore, she invited him aboard her ship instead.',
    'Beneath jewelled goblets and soldier jokes lay cold political bargaining. <short pause> Cleopatra cleared her record over Cassius and got Antony to execute rival sister Arsinoe IV. In return, she pledged ships, grain, and silver.',
    'In Alexandria’s winter club, the Inimitable Livers, medical student Philotas saw eight boars roasting for twelve guests. <short pause> Yet Parthia’s Syrian raid and wife Fulvia’s Italian war pulled Antony west before twins arrived.',
    'Three stages drove 41 BC at Tarsus. Expected as a nervous vassal, Cleopatra used Cydnus spectacle to flip the power balance. <short pause> Her banquet traded Parthian war funds for Arsinoe’s death.',
    'From Tarsus’ gilded deck, Plutarch uses eight roasting boars to paint Antony wasting precious time. <short pause> In truth, both leaders walked away having traded Egyptian silver for dynastic safety.',
    'Early in 40 BC, Antony sailed west to patch up Rome with Octavian for over three years. <short pause> Soon, a Roman marriage to Octavia would test their fragile alliance.',
  ],
  lesson_3_2: [
    'Between 40 and 35 BC, Mark Antony balanced Roman marriage with eastern rule. How did broken deals force him back?',
    'Tall marble columns lined Athens’ skyline beneath the sacred Acropolis. <short pause> Here Antony wintered calmly with new Roman wife Octavia Minor. He stayed away over three years while Cleopatra raised twins alone.',
    'Events in 40 BC prove Antony was not yet ruled by passion alone. <short pause> Under the Pact of Brundisium, he split Rome with Octavian and wed Octavia. Any insult to her meant war.',
    'When Octavia fixed the 37 BC Treaty of Tarentum, Antony lent 120 warships. Yet Octavian withheld 20,000 promised troops. <short pause> Short of men and cash, Antony summoned Cleopatra to Antioch and ceded coastal ports.',
    'In 36 BC, Agrippa beat Sextus Pompeius off Sicily while Antony’s Parthian campaign collapsed. <short pause> Losing 300 siege wagons and 20,000 men in snow, he fled to Leucocome. Cleopatra saved him with silver and coats.',
    'In spring 35 BC, Octavia sailed east with 2,000 picked soldiers and supplies. <short pause> Plutarch notes Octavian hoped Antony would snub her. Antony took the troops and sent Octavia home to Rome.',
    'Egypt won timber ports, royal safety, and three children from their pact. <short pause> Back in Italy, Velleius Paterculus mocked Antony as New Dionysus while loyal Octavia raised his young family.',
    'Rome’s Forum tracked this huge shift clearly. Brundisium tied Antony to Italy, yet Parthia broke his army. <short pause> Antioch’s joint silver proved he could no longer fight without Egypt.',
    'In sunlit Athens, Antony did not turn back to Egypt from blind love alone. <short pause> Octavian’s withheld legions and winter Parthian loss left Cleopatra’s gold his only lifeline.',
    'Still, turning loyal Octavia away at Athens gave Octavian priceless rage across Italy. <short pause> One year later, a grand ceremony in Alexandria would snap Roman patience.',
  ],
  lesson_3_3: [
    'Between 34 and 32 BC, the fragile Triumvirate broke apart completely. How far did Cleopatra spark the final split?',
    'On Alexandria’s stone quay in autumn 34 BC, Antony bowed to kiss Cleopatra’s hand. <short pause> After taking Armenia, he held his sacred triumph in Alexandria instead of Rome. Captive King Artavasdes marched past an Egyptian throne.',
    'At the Donations of Alexandria, Antony named Cleopatra Queen of Kings and Caesarion King of Kings. <short pause> Calling Caesarion Caesar’s true son hit hard. It directly challenged Octavian’s adopted right to Caesar’s name.',
    'In 32 BC, Antony’s silver coin stamped Armenia defeated beside Cleopatra as Queen of Kings. <short pause> Weeks later, he divorced loyal Octavia and drove her weeping from his Roman house.',
    'Three hundred senators fled Italy to join Antony, yet Cleopatra bribed Canidius to keep her in camp. <short pause> Angry nobles Plancus and Titius fled to Rome. Tipped off, Octavian seized Antony’s will from the Vestals.',
    'Romans gasped at Antony’s wish for Alexandria burial beside Cleopatra if he died in Rome. <short pause> Lies flew over Pergamum’s scrolls. Yet Plutarch notes Antony’s year-long delay let Octavian declare war on Cleopatra alone.',
    'Did Cleopatra cause the breach alone? Bitter rivalry between Octavian and Antony doomed shared power. <short pause> Still, her Donations, camp bribes, and tomb clause handed Octavian huge weapons.',
    'Three proofs seal 34 to 32 BC. From Rome’s Rostra, Octavian attacked Regina Regum coins and Caesarion’s royal claims. <short pause> Antony’s seized Vestal will then clinched Roman backing for war.',
    'At Alexandria’s court, two Roman warlords could never split one empire for long. <short pause> Even so, Cleopatra gave the pomp, silver, and titles that let Octavian call Antony a traitor.',
    'Late in 32 BC, Rome declared formal war on Queen Cleopatra rather than citizen Antony. <short pause> Five hundred warships and nineteen legions began moving toward western Greece.',
  ],
  lesson_4_1: [
    'Antony crossed into Greece with five hundred ships and nineteen legions. Why was his war unravelling before Actium began?',
    'A narrow sea channel cuts into western Greece to form the Ambracian Gulf. <short pause> Antony anchored his huge fleet inside that bay for winter. Meanwhile, Octavian united Italy by declaring war strictly on Cleopatra.',
    'Under the Oath of Italy, Octavian claimed Cleopatra’s potions had robbed Antony of his senses. <short pause> As the pair moved through Ephesus, Samos, and Athens, Plutarch notes swallows tore a nest on flagship Antonias.',
    'On paper, 500 warships, 100,000 soldiers, and Cleopatra’s 200 ships and 20,000 talents looked unstoppable. <short pause> Short of rowers, captains press-ganged travellers, reapers, and boys against Octavian’s 250 nimble Liburnians.',
    'Roman nobles begged Antony to send Cleopatra home lest generals cut a deal behind Egypt’s back. <short pause> Having funded the fleet, she bribed Canidius to stay and backed a sea battle over nineteen legions.',
    'In spring 31 BC, Admiral Marcus Agrippa wrecked Antony’s plans by storming Methone and taking Corinth. <short pause> Cut off from Egyptian grain ships while Octavian held high ground, Antony’s trapped army starved.',
    'By August, malaria and dysentery thinned trapped crews as Amyntas, Dellius, and dying Ahenobarbus defected. <short pause> Alarmed, Canidius urged marching overland into Thrace. Cleopatra insisted on a 2 September sea breakout instead.',
    'Three pressures doomed Antony inside the gulf. From Vesta’s Forum precinct, Octavian won Italy’s loyalty while hollow crews and Agrippa’s blockade turned Actium into a trap before fighting started.',
    'Along western Greece’s coastline, geography and Agrippa’s seamanship broke Antony before battle opened. <short pause> A huge yet undercrewed force sat bottled inside a malarial bay with dwindling grain.',
    'With rowers dying daily inside the narrows, Antony burned every spare hull he could not man. <short pause> On 2 September 31 BC, the survivors rowed out for the Battle of Actium.',
  ],
  lesson_4_2: [
    'On 2 September 31 BC, two huge fleets clashed off Actium. Was Cleopatra’s exit panic or a planned breakout?',
    'Ornate warships jammed Actium’s gulf mouth under late-summer sun. <short pause> Earlier, a scarred centurion begged Antony to fight on land. Yet Antony burned spare hulls and secretly loaded heavy ocean sails.',
    'Ancient warships always left bulky sails ashore before ramming. <short pause> Packing sails onto 170 Roman and sixty Egyptian ships carrying Egypt’s gold had one aim. It prepared an escape if Agrippa’s grip held.',
    'Outside the bay, Antony and Publicola held the right while Agrippa led Octavian’s sea wing. <short pause> Octavian rowed back into open sea. Soon three or four swift Liburnians swarmed each giant hull.',
    'As Agrippa swept around Publicola, a wide gap split Antony’s centre. <short pause> Catching the breeze, Cleopatra’s sixty ships hoisted purple sails south. Antony boarded a five-oared boat and sat three days silent.',
    'Plutarch quotes his ancestor Nicarchus: 5,000 died and 300 ships fell. Nineteen legions gave up seven days later. <short pause> At Nicopolis, Octavian fixed bronze warship rams onto his victory terrace.',
    'Later Roman writers spun Actium hard. Velleius Paterculus branded Antony a cowardly deserter. <short pause> Virgil’s Aeneid Book 8 showed Apollo fighting barking Anubis and Antony’s Egyptian wife, hiding a Roman civil war.',
    'Three clues settle Actium’s puzzle. Bronze rams explain Agrippa’s swarm tactics, while Nicopolis marks 300 lost hulls. <short pause> Egypt’s Nile Delta was always the planned goal for those loaded ocean sails.',
    'Beyond Actium’s smoke, Velleius and Virgil called the fight sudden panic and eastern magic. <short pause> Yet Plutarch’s loaded-sails clue proves Antony and Cleopatra planned a fallback escape.',
    'Cleopatra’s sixty ships brought Egypt’s gold safely back to Alexandria, though allies soon fled. <short pause> One final summer stayed before Octavian reached her palace gates.',
  ],
  lesson_4_3: [
    'After Actium, Antony and Cleopatra returned to Alexandria for one last summer. How did their suicides crown Octavian?',
    'Dressed in royal Egyptian robes, Cleopatra lay dead inside her stone tomb beside two loyal maids. <short pause> Plutarch writes that Roman guards found Charmion fixing her queen’s crown, fitting for a line of kings.',
    'Defeat brought quick betrayal. Herod switched sides, and Nabataeans burned Cleopatra’s Red Sea ships. <short pause> Forming the Companions in Death, she refused to drop Antony. She piled gold, pearls, and torchwood inside her tomb.',
    'On 1 August 30 BC, Antony’s warships saluted Octavian’s fleet and switched sides. <short pause> Fearing his anger, Cleopatra locked her tomb and sent false death news. Antony stabbed himself, dying in her arms.',
    'Proculeius climbed a window ladder to save Egypt’s gold. Yet Dolabella warned of Rome’s triumph in three days. <short pause> Plutarch gives two theories: an asp inside figs, or poison hidden in a hairpin.',
    'Areius warned that too many Caesars were unsafe, so Octavian killed seventeen-year-old Caesarion. Octavia raised Antony’s three younger children. <short pause> Annexing Egypt as his personal province ended three centuries of Ptolemaic rule.',
    'Those suicides helped Octavian immensely. Antony died without execution, and Egypt’s gold stayed intact. Crowds pitied no chained queen. <short pause> Horace starts his ode drinking—yet praises Cleopatra as no humble woman.',
    'Three acts closed 30 BC’s story. Cleopatra spurned chains inside her tomb, while Caesarion’s death ended a three-century line. <short pause> Octavian’s Aegypto Capta crocodile coins then spread Egypt’s capture across Rome.',
    'Inside that quiet stone tomb, Cleopatra saved her dignity by refusing Octavian’s triumph. <short pause> Even so, her death cleared Octavian’s last obstacle to becoming Emperor Augustus.',
    'Horace praised her brave end because a bold foe made Octavian’s victory grander. <short pause> Yet on coins, Dendera stone, and pages, Cleopatra outlives Augustan spin.',
  ],
};

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in ocr_cleopatra.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|focus\s+right|focus\s+on|spot\s+|freeze\s+on|stare\s+up|admire\s+the|examine\s+this|watch\s+|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+coin|this\s+vessel|this\s+relief|this\s+engraving|this\s+painting|this\s+tablet|set\s+all\s+three|put\s+all\s+three|put\s+those\s+three|compare\s+all\s+three|compare\s+these|weigh\s+those|hold\s+those\s+three|join\s+all\s+three)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }

    // Cast A (Olivia + Arthur): KT1 (lIdx 0..2) & KT3 (lIdx 6..8)
    // Cast B (Isla + Harry): KT2 (lIdx 3..5) & KT4 (lIdx 9..11)
    const useCastA = lIdx < 3 || (lIdx >= 6 && lIdx < 9);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyCleopatraPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        nextBeat.caption = fx.caption;
        nextBeat.sourceTag = fx.sourceTag;
        nextBeat.sourceMeta = fx.sourceMeta;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 OCR Cleopatra 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat OCR Cleopatra Cinema JSON (Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
