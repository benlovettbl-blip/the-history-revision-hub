#!/usr/bin/env node
/**
 * scripts/patch_ocr_alexander_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/ocr_alexander.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels, zero jingles, zero banned brand/school tokens
 *   - All Grade 9 names, dates, BC chronology, prescribed ancient authors & causal detail retained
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
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'ocr_alexander.json');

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

function bcYearToSpoken(yStr) {
  const y = Number(yStr);
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${ONES[hi]} hundred`;
  if (lo < 10) return `${ONES[hi]} oh ${ONES[lo]}`;
  return `${ONES[hi]} ${under100(lo)}`;
}

function applyAlexanderPhonetics(raw) {
  let t = String(raw || '').trim();
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Expand British calendar dates first while years remain numeric (e.g. "11 June 323 BC" -> "the eleventh of June 323 BC")
  t = expandBritishDatesForSpeech(t);

  // Roman numerals & titles
  t = t
    .replace(/\bPhilip\s+II(['’]s)?\b/g, (_, s) => `Philip the Second${s || ''}`)
    .replace(/\bDarius\s+III(['’]s)?\b/g, (_, s) => `Darius the Third${s || ''}`)
    .replace(/\bArtaxerxes\s+V\b/g, 'Artaxerxes the Fifth')
    .replace(/\bPtolemy\s+I(['’]s)?\b/g, (_, s) => `Ptolemy the First${s || ''}`)
    .replace(/\bAlexander\s+IV\b/g, 'Alexander the Fourth')
    .replace(/\bBook\s+([1-9])\b/g, (_, n) => `Book ${ONES[Number(n)] || n}`)
    .replace(/\bfourth-century\b/gi, 'fourth-century');

  // BC year pairs and single BC years -> crisp spoken hundreds ("three fifty-six B C")
  t = t
    .replace(/\b([34]\d{2})\s+(to|and)\s+([34]\d{2})\s+BC\b/g, (_, y1, conj, y2) => `${bcYearToSpoken(y1)} ${conj} ${bcYearToSpoken(y2)} B C`)
    .replace(/\b([34]\d{2})\s+BC\b/g, (_, y1) => `${bcYearToSpoken(y1)} B C`);

  // Comma-formatted & hyphenated numbers
  t = t
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`)
    .replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Ancient Greek, Macedonian, Persian & Indian proper nouns & terminology
  const pairs = [
    [/\bMieza\b/g, 'Mee-eh-zuh'],
    [/\bChaeronea\b/g, 'Care-oh-nee-uh'],
    [/\bGaugamela(['’]s)?\b/g, (_, s) => `Gow-guh-mee-luh${s || ''}`],
    [/\bEpirus\b/g, 'Ep-eye-rus'],
    [/\bPausanias(['’]s)?\b/g, (_, s) => `Por-say-nee-us${s ? "'s" : ''}`],
    [/\bAegae(['’]s)?\b/g, (_, s) => `Eye-guy${s || ''}`],
    [/\bLysimachus(['’]s)?\b/g, (_, s) => `Lye-sim-uh-kus${s ? "'s" : ''}`],
    [/\bHephaestion(['’]s)?\b/g, (_, s) => `Hef-eye-stee-un${s || ''}`],
    [/\bhypaspists\b/gi, 'high-pass-pists'],
    [/\bxyston\b/gi, 'zis-ton'],
    [/\bAgrianes\b/g, 'Ag-ree-ah-neez'],
    [/\bDiades(['’]s)?\b/g, (_, s) => `Dye-uh-deez${s ? "'s" : ''}`],
    [/\bpothos\b/gi, 'poth-oss'],
    [/\bGranicus(['’]s)?\b/g, (_, s) => `Gruh-nye-kus${s ? "'s" : ''}`],
    [/\bRhoesaces\b/g, 'Ree-say-seez'],
    [/\bAmyntas(['’]s)?\b/g, (_, s) => `Uh-min-tas${s ? "'s" : ''}`],
    [/\bCleitus(['’]s)?\b/g, (_, s) => `Cly-tus${s ? "'s" : ''}`],
    [/\bSpithridates(['’]s)?\b/g, (_, s) => `Spith-rih-day-teez${s ? "'s" : ''}`],
    [/\bAbdalonymus\b/g, 'Ab-dal-on-ih-mus'],
    [/\bAzemilcus\b/g, 'Az-eh-mil-kus'],
    [/\bAdmetus\b/g, 'Ad-mee-tus'],
    [/\bSiwah\b/g, 'See-wa'],
    [/\bAriobarzanes(['’]s)?\b/g, (_, s) => `Ar-ee-oh-bar-zay-neez${s ? "'s" : ''}`],
    [/\bThermopylae\b/g, 'Ther-mop-ill-ee'],
    [/\bThais\b/g, 'Thay-is'],
    [/\bPhilotas\b/g, 'Filloh-tas'],
    [/\bEcbatana\b/g, 'Ek-bat-uh-nuh'],
    [/\bSpitamenes\b/g, 'Spit-am-uh-neez'],
    [/\bDioscuri\b/g, 'Dye-oh-skyoor-eye'],
    [/\bEuripides\b/g, 'Yoo-rip-ih-deez'],
    [/\bAnaxarchus\b/g, 'An-aks-ar-kus'],
    [/\bMaracanda\b/g, 'Ma-ruh-kan-duh'],
    [/\bproskynesis\b/gi, 'pross-kih-nee-sis'],
    [/\bMazaeus\b/g, 'Muh-zee-us'],
    [/\bepigoni\b/gi, 'eh-pig-oh-nye'],
    [/\bCallisthenes(['’]s)?\b/g, (_, s) => `Ka-liss-thuh-neez${s ? "'s" : ''}`],
    [/\bHermolaus\b/g, 'Her-moh-lay-us'],
    [/\bHydaspes\b/g, 'High-dass-peez'],
    [/\bTaxiles\b/g, 'Tak-sih-leez'],
    [/\bHyphasis\b/g, 'High-fuh-sis'],
    [/\bCoenus\b/g, 'See-nus'],
    [/\bMalli\b/g, 'Mal-eye'],
    [/\bPeucestas\b/g, 'Pyoo-sess-tas'],
    [/\bGedrosian\b/g, 'Jeh-droh-zhun'],
    [/\bGedrosia(['’]s)?\b/g, (_, s) => `Jeh-droh-zhuh${s || ''}`],
    [/\bNearchus(['’]s)?\b/g, (_, s) => `Nee-ar-kus${s ? "'s" : ''}`],
    [/\bPasargadae\b/g, 'Pass-ar-guh-die'],
    [/\bAbulites\b/g, 'Ab-yoo-ly-teez'],
    [/\bStateira\b/g, 'Stuh-tye-ruh'],
    [/\bParysatis\b/g, 'Pa-rih-say-tis'],
    [/\bDrypetis\b/g, 'Drih-pee-tis'],
    [/\bSisygambis\b/g, 'Siss-ih-gam-bis'],
    [/\bChiliarch\b/g, 'Kil-ee-ark'],
    [/\bGlaucias\b/g, 'Glaw-shus'],
    [/\bAsclepius(['’]s)?\b/g, (_, s) => `Ass-klee-pee-us${s ? "'s" : ''}`],
    [/\bCossaean\b/g, 'Koss-ee-un'],
    [/\bPerdiccas\b/g, 'Per-dik-ass'],
    [/\bEumenes\b/g, 'Yoo-muh-neez'],
    [/\bkratisto\b/gi, 'krah-tis-toh'],
    [/\bChaldean\b/g, 'Kal-dee-un'],
    [/\bMedius\b/g, 'Mee-dee-us'],
    [/\bIolaus\b/g, 'Eye-oh-lay-us'],
    [/\bSerapis\b/g, 'Seh-ray-pis'],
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
      'Press Play to explore a 4th-century BC Macedonian bronze krater as two historians weigh Olympias, Philip II, and court rivalry.',
  },
  lesson_1_2: {
    hookSub:
      'Press Play to explore Aegae’s ancient theatre as two historians unpack Pausanias’ dagger, Thebes’ ruin, and Persia.',
  },
  lesson_1_3: {
    hookSub:
      'Press Play to explore Achilles’ Homeric world alongside Macedon’s eighteen-foot sarissa phalanx and Companion cavalry.',
  },
  lesson_2_1: {
    hookSub:
      'Press Play to explore the River Granicus and Gordium as two historians trace combined arms and Midas’ wagon knot.',
  },
  lesson_2_2: {
    hookSub:
      'Press Play to explore the seven-month siege of Tyre alongside Issus’ famous artefacts, Siwah Oasis, and Alexandria.',
  },
  lesson_2_3: {
    hookSub:
      'Press Play to explore Gaugamela’s plain alongside Babylonian clay tablets, the Persian Gates, and Persepolis’ flames.',
  },
  lesson_3_1: {
    hookSub:
      'Press Play to explore Maracanda’s fatal banquet and trace three bloody ruptures from Iran to Sogdiana.',
  },
  lesson_3_2: {
    hookSub:
      'Press Play to explore Persepolis court ritual and witness the explosive 327 BC clash at Bactra over proskynesis.',
  },
  lesson_3_3: {
    hookSub:
      'Press Play to explore Aornus Rock, King Porus’ war elephants at the Hydaspes, and mutiny at the River Hyphasis.',
  },
  lesson_4_1: {
    hookSub:
      'Press Play to explore the 324 BC Opis mutiny and trace the brutal march from Gedrosia through Susa’s weddings.',
  },
  lesson_4_2: {
    hookSub:
      'Press Play to explore Darius’ tent at Issus and uncover why Hephaestion’s death at Ecbatana shattered Alexander.',
  },
  lesson_4_3: {
    hookSub:
      'Press Play to explore Babylon’s deathbed and weigh Royal Journals, Chaldean omens, and later poison rumours.',
  },
};

const B7_IMAGE_FIXES = {
  lesson_1_1: {
    image: '/images/ocr_ancient/alex_pella_lion_hunt.jpg',
    caption:
      'Pella pebble mosaic depicting Macedonian noble companions hunting a lion in Macedon’s royal capital.',
    sourceTag: 'CHILDHOOD FORCES · 356–336 BC',
    sourceMeta: 'Pella Lion Hunt Mosaic',
  },
  lesson_1_2: {
    image: '/images/ocr_ancient/persia_athens_acropolis_rock.jpg',
    caption:
      'Athens’ Acropolis citadel, symbol of Greece’s pan-Hellenic League secured after Thebes’ ruin and Antipater’s regency.',
    sourceTag: 'SUCCESSION TO INVASION · 336–334 BC',
    sourceMeta: 'Acropolis of Athens',
  },
  lesson_1_3: {
    image: '/images/ocr_ancient/alexander_bucephalus_mosaic_or_statue.jpg',
    caption:
      'Pompeii mosaic detail of bare-headed Alexander charging astride Bucephalas ahead of Macedonian spears.',
    sourceTag: 'ARMY SYNOPSIS · J198/01',
    sourceMeta: 'Alexander Charging on Bucephalas',
  },
  lesson_2_1: {
    image: '/images/ocr_ancient/persia_miletus_ruins_ionia.jpg',
    caption:
      'Coastal ruins of Ionian Miletus, unlocked alongside Sardis after Macedon broke Persian satraps at Granicus.',
    sourceTag: 'ASIA MINOR · 334–333 BC',
    sourceMeta: 'Ionian Ruins of Miletus',
  },
  lesson_2_2: {
    image: '/images/ocr_alexander/cinema/c05_alexander_sarcophagus_battle.jpg',
    caption:
      'Marble battle relief on King Abdalonymus’ Sidon sarcophagus commemorating Alexander’s Levantine victory.',
    sourceTag: 'EASTERN CONQUEST · 333–331 BC',
    sourceMeta: 'Sidon Alexander Sarcophagus Frieze',
  },
  lesson_2_3: {
    image: '/images/ocr_ancient/persia_persepolis_hundred_columns.jpg',
    caption:
      'Ruined doorways and column bases of Persepolis’ Hall of a Hundred Columns burned in spring 330 BC.',
    sourceTag: '331–330 BC · SOURCE CHECK',
    sourceMeta: 'Persepolis Hall of a Hundred Columns',
  },
  lesson_3_1: {
    image: '/images/ocr_ancient/alex_afrasiab_samarkand.jpg',
    caption:
      'Ancient Sogdian mural from Afrasiab (Maracanda), capital of the central Asian frontier where Cleitus died.',
    sourceTag: '330–328 BC · RUPTURE POINTS',
    sourceMeta: 'Afrasiab Mural (Maracanda)',
  },
  lesson_3_2: {
    image: '/images/ocr_ancient/persia_xerxes_gate_all_nations.jpg',
    caption:
      'Monumental Gate of All Nations at Persepolis reflecting the imperial Persian rule Alexander fused with Macedon.',
    sourceTag: '330–327 BC · INTEGRATION',
    sourceMeta: 'Gate of All Nations at Persepolis',
  },
  lesson_3_3: {
    image: '/images/ocr_alexander/cinema/c09_aornus_siege_plan.jpg',
    caption:
      'Topographical siege diagram of Aornus Rock tracing Ptolemy’s mountain path and Macedon’s timber ravine mound.',
    sourceTag: 'INDIA CAMPAIGN · 327–325 BC',
    sourceMeta: 'Siege Diagram of Aornus Rock',
  },
  lesson_4_1: {
    image: '/images/ocr_ancient/persia_pasargadae_palace_p.jpg',
    caption:
      'Limestone colonnade of Cyrus’ Palace P at Pasargadae, visited in 324 BC during Alexander’s satrap purges.',
    sourceTag: '325–324 BC · RETURN STRESS',
    sourceMeta: 'Palace P Columns at Pasargadae',
  },
  lesson_4_2: {
    image: '/images/ocr_ancient/alexander_lysimachus_tetradrachm.jpg',
    caption:
      'Silver tetradrachm of Lysimachus showing Alexander with Zeus Ammon’s horn, the oracle that approved Hephaestion’s Hero cult.',
    sourceTag: '324–323 BC · LOSS & CULT',
    sourceMeta: 'Zeus Ammon Silver Tetradrachm',
  },
  lesson_4_3: {
    image: '/images/ocr_ancient/alex_ptolemy_elephant_rev.jpg',
    caption:
      'Reverse of Ptolemy I’s tetradrachm showing fighting Athena and Zeus’ eagle as Successors fought over the dead king’s empire.',
    sourceTag: 'JUNE 323 BC · CAUSES TESTED',
    sourceMeta: 'Ptolemy I Tetradrachm Reverse',
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'In fourth-century Macedonia, the bronze Derveni Krater gleamed inside elite tombs. Behind court wealth raged a bitter family clash. Who shaped Alexander more: Olympias or Philip II?',
    'Twisting bronze reliefs show wild Dionysian dancers and snakes. <short pause> Olympias led fierce snake rites from Epirus. Whispers around Pella claimed Zeus Ammon had fathered her boy.',
    'Later writer Plutarch tells of wild omens in July 356 BC. <short pause> Olympias dreamed of a thunderbolt. Philip sealed a lion crest, while Artemis’ Ephesus temple burned.',
    'Philip II shaped Alexander’s drive just as hard. Philonicus offered the wild horse Bucephalas for 13 talents. <short pause> Seeing it feared its shadow, Alexander turned it sunward. Philip wept that Macedon was too small.',
    'At Mieza in 343 BC, Aristotle taught Alexander Homer’s Iliad. He slept with the scroll beside his dagger. <short pause> At sixteen he ruled as regent. At eighteen he broke the Theban Sacred Band at Chaeronea.',
    'Philip’s seven wives bred fierce rivalry in 337 BC. <short pause> General Attalus toasted a pure heir. Alexander threw his cup, mocked Philip’s fall, and fled to Epirus.',
    'In October 336 BC, bodyguard Pausanias stabbed Philip at Aegae. Antipater backed twenty-year-old Alexander, and Attalus died. <short pause> Later, Lysimachus struck silver coins linking royal diadems to Zeus Ammon’s horn.',
    'Three forces forged Alexander from 356 to 336 BC. <short pause> Olympias’ rites and Ephesus omens fed giant pride. Philip’s schooling and Chaeronea honed his sword, before Lysimachus’ coins spread divine fame.',
    'Return to Pella’s bronze krater and court. Neither parent shaped Alexander alone. <short pause> Olympias lit Achilles’ fire inside him. Philip built the sharp army to win Asia.',
    'At age twenty, Alexander led hardened troops yet bore deep scars. <short pause> With Homer under his pillow and Ammon’s myth in mind, he turned east toward Persia.',
  ],
  lesson_1_2: [
    'Cheers rang through Aegae’s stone theatre in October 336 BC. Philip II waved his bodyguards back. Moments later, a blade ended his reign. Who wanted him dead?',
    'Wearing white, Philip walked unarmed behind a thirteenth god-statue of himself. <short pause> Bodyguard Pausanias struck with a Celtic dagger and ran toward waiting horses.',
    'Guards speared Pausanias dead at once, killing any trial. <short pause> Diodorus blames a private grudge over General Attalus’ abuse. Plutarch notes dark whispers around Olympias, Alexander, and Persian gold.',
    'Antipater backed twenty-year-old Alexander as king. He killed Attalus and took over the League of Corinth. <short pause> When Thebes rebelled in 335 BC, he marched south fast and enslaved 30,000 citizens.',
    'Four forces pushed Alexander east in 334 BC. <short pause> Parmenio already held ground in Asia, and Greeks sought payback for Xerxes burning Athens. Empty chests needed Persian gold, while Alexander craved Homeric fame.',
    'Generals urged him to wait and sire an heir first. Alexander refused while Darius III built Persia’s strength. <short pause> He left old Antipater holding Greece with 13,500 home troops.',
    'In spring 334 BC, 35,000 troops crossed the narrow Hellespont strait. <short pause> With barely 70 talents in his chest, Alexander cast his spear into Asian soil and staked all on war.',
    'Eighteen fierce months took Macedon from murder to invasion. <short pause> Aegae’s dagger crowned a youth. Thebes’ ruin cowed Greece, and 35,000 soldiers sailed east behind Antipater’s shield.',
    'Return to Aegae’s silent stone theatre. Whether Olympias backed the plot or Pausanias acted alone, court fear and army grit crowned a swift king. <short pause> Razing Thebes locked Greece down.',
    'With Antipater holding Europe, Alexander stood on Asian soil bearing heavy debts and fierce pride. <short pause> Neither he nor most veterans would ever walk home again.',
  ],
  lesson_1_3: [
    'Greek vase painters showed armoured Achilles binding wounded Patroclus. From 334 to 323 BC, Alexander carried Homer’s ideal east. How did faith and drill forge his winning army?',
    'At Troy in May 334 BC, Alexander sacrificed to Protesilaus and left his armour. <short pause> He crowned Achilles’ tomb while friend Hephaestion honoured Patroclus. Deep longing called pothos drove him on.',
    'Daily rites with seer Aristander convinced troops the gods walked beside them. Alexander shared wounds, nursed the sick, and cut taxes. <short pause> Yet Arrian warns wine, praise, and rage caused deep grief.',
    'Old Greek hoplites fought with round shields and short spears. Philip built sixteen-deep Foot Companions holding 18-foot wood sarissas. <short pause> Five rows of iron points faced front, while rear pikes blocked arrows.',
    'On the left, Parmenio held Thessalian riders in tight diamonds. <short pause> On the right, Alexander led 1,800 noble Companions in sharp wedges. Open Boeotian helmets aided ears as xyston lances struck faces.',
    'Between pikes and horse marched 3,000 fast hypaspists in light linen linothorax armour. <short pause> Agrianes javelin-men, Cretan archers, curved kopis swords, and Diades’ catapults handled hills and city walls.',
    'Every unit worked as one combined weapon. <short pause> Light troops cleared enemy chariots. Foot Companions pinned the foe’s centre, hypaspists guarded the flank, and Alexander aimed Companions straight at rival kings.',
    'Three strengths powered Macedon’s army from Troy onwards. <short pause> Daily faith and courage won hearts. Eighteen-foot sarissas held the line like iron, and Companion wedges broke every gap.',
    'Return to Achilles and Patroclus in bronze scales. Centuries later, Roman general Arrian praised Alexander’s combined-arms skill. <short pause> He admired a king who trusted omens and led every fierce charge.',
    'Still, Arrian’s Book 7 judgement flags deep flaws. Heavy wine, flattery, and quick rage stained Alexander’s rule. <short pause> First, though, his army marched straight toward the River Granicus.',
  ],
  lesson_2_1: [
    'In May 334 BC, horses climbed the slick mud of the River Granicus. On the ridge stood 20,000 Greek mercenaries. How did Granicus and Gordium unlock Asia Minor?',
    'Wearing twin white plumes and a crimson cloak, Alexander rode straight into the swift current. <short pause> Spurning safety, he made his bright armour a target for every Persian lord above.',
    'Mercenary chief Memnon urged burning crops to starve the Greeks. Proud satrap Arsites chose to fight at the bank. <short pause> Ignoring Parmenio’s call to wait for dawn, Alexander sent Amyntas across first.',
    'Riding at a slant with the stream kept Companions tight under flying spears. <short pause> When Alexander’s lance snapped and Rhoesaces sliced his helmet, Cleitus the Black cut off Spithridates’ raised sword-arm.',
    'Stopping reckless pursuit, Alexander trapped 20,000 Greek mercenaries between his pikes and horsemen. <short pause> He chained 2,000 survivors as traitors and sent 300 Persian shields to Athens, mocking Sparta.',
    'Western Persia folded fast once its satraps broke. <short pause> Great Sardis gave up its hill fort and gold without blood. Ionian cities turned democratic, before Halicarnassus fell despite Memnon.',
    'At Gordium in spring 333 BC, legend promised Asia to whoever undid King Midas’ wagon knot. <short pause> Myths cheered a sword cut, yet witness Aristobulus wrote Alexander simply pulled out the wooden pole-pin.',
    'Three strokes opened Asia Minor in 334 and 333 BC. <short pause> Cleitus’ save and combined arms broke Persian lords, Sardis paid the war chest, and Gordium’s thunder omen cheered troops.',
    'Return to that churning riverbed at Granicus. Victory forged Alexander’s lasting battle plan. <short pause> Decoy horsemen fixed defenders in place while his angled wedge smashed enemy horse and trapped infantry.',
    'Solved by blade or pin, Gordium fired Greek morale as Darius III raised a huge army. <short pause> With western Asia won, king and Great King marched toward Issus.',
  ],
  lesson_2_2: [
    'Sheer stone sea walls guarded the island city of Tyre in 332 BC. Barred from Melqart’s shrine, Alexander laid a seven-month siege. What did this campaign show?',
    'Tall ashlar walls stood half a mile out in deep water. <short pause> Tyre looked safe without a fleet, yet leaving it whole risked Greece after Issus.',
    'At Issus in 333 BC, Alexander’s charge drove Darius III to flee, leaving his family. <short pause> Pompeii’s floor mosaic celebrates that clash, while Sidon’s Alexander Sarcophagus actually buried client king Abdalonymus.',
    'At Tyre, engineers built a half-mile stone mole carrying 50-metre wooden towers. <short pause> When a fire-ship burned them, Alexander widened the causeway and put rams on defecting Phoenician warships.',
    'Rams cracked southern stone in July 332 BC as Admetus led hypaspists up first. <short pause> Angered by slain captives, troops killed 8,000 and enslaved 30,000, while sparing King Azemilcus.',
    'Hailed in Egypt as Pharaoh, Alexander won priests by honouring Memphis’ Apis bull. <short pause> Crossing desert sands to Siwah Oasis in 331 BC, its priest hailed him Zeus Ammon’s son.',
    'On Egypt’s coast in 331 BC, Alexander traced Alexandria’s streets with barley flour. <short pause> Replacing ruined Tyre, roughly 20 genuine cities across Asia boosted trade, housed veterans, and held frontiers.',
    'Three outcomes stood out from 333 to 331 BC. <short pause> Issus artworks spread hero fame, Tyre’s seven-month ruin scared foes, and Siwah’s blessing crowned lasting Greek trade ports.',
    'Return to island Tyre amid crashing surf. From Gaza to the Nile, Alexander proved doubly sharp. <short pause> He crushed holdouts behind walls yet rewarded cities and priests that yielded fast.',
    'Stripping Persia of Tyre, winning Siwah’s blessing, and founding Alexandria left zero enemy fleets behind. <short pause> Now Darius III waited on a flat Mesopotamian plain.',
  ],
  lesson_2_3: [
    'On 1 October 331 BC, dust clouds rose over Gaugamela’s flat plain. Scythed chariots and elephants faced Macedon’s pikes. How did Persia fall—and why did Persepolis burn?',
    'Darius III smoothed the desert for 200 scythed chariots and 15 elephants. <short pause> Outnumbering Alexander’s 47,000 men, the Great King watched anxiously from his gilded chariot.',
    'Persians stood armed all night, while Alexander spurned Parmenio’s call for a night raid. <short pause> After Aristander’s rite, Alexander slept deeply and set a backward-facing reserve line.',
    'Drifting right stretched Bessus’ wing as Agrianes shot drivers and pikes opened lanes. <short pause> Alexander pierced Darius’ gap before saving Parmenio. Babylon’s clay diary notes Darius’ troops fled first.',
    'Babylon opened cleanly and Susa gave 50,000 talents, before winter ambush struck the Persian Gates. <short pause> As Ariobarzanes dropped boulders, Alexander left Craterus by decoy fires and flanked snowy trails.',
    'At Persepolis, mules hauled away 120,000 royal talents. <short pause> Resting four months, Parmenio warned burning Xerxes’ palace meant wrecking Alexander’s own property like a passing raider.',
    'Even after taking 170,000 talents across Susa and Persepolis, Xerxes’ cedar roof burned. <short pause> Arrian calls it cold policy ending the Greek crusade. Plutarch blames wine and Athenian courtesan Thais.',
    'Three sources clarify 331 and 330 BC. <short pause> Babylon’s clay tablet questions Greek tales of royal panic. Winter snows broke Ariobarzanes, while Arrian and Plutarch split on Persepolis’ flames.',
    'Return to Gaugamela’s sharp cavalry wedge. Within eight months of battle, Persia’s rich capitals fell. <short pause> Babylon yielded, Ariobarzanes’ pass stood clear, and Persepolis lay in cedar ash.',
    'In summer 330 BC, Alexander paid off Greek allies, closing the old League crusade. <short pause> Riding north after Darius III, he fought as Asia’s king, not Greece’s champion.',
  ],
  lesson_3_1: [
    'Inside a Sogdian banquet hall in autumn 328 BC, drunken praise turned deadly. Seconds later, a spear slew a trusted veteran. Why did eastern hunts break Alexander’s oldest bonds?',
    'Dying beside the hall curtains lay Cleitus the Black. <short pause> Brother of Alexander’s nurse, this officer had sliced off Spithridates’ arm to save his king at Granicus.',
    'The shift began in summer 330 BC past the Caspian Gates. <short pause> Finding Darius III stabbed by satrap Bessus, Alexander laid his own cloak on the body as Persia’s rightful avenger.',
    'Fear soon bred purges in autumn 330 BC after Dimnus’ minor plot. <short pause> Horse chief Philotas stayed quiet, bringing torture and death. Fast camel riders then killed aged Parmenio uncondemned at Ecbatana.',
    'Bessus claimed the crown as Artaxerxes V in Bactria. Crossing snowy Hindu Kush peaks, troops floated the Oxus on stuffed tent skins. <short pause> Bessus was caught, yet Spitamenes sparked fierce border war.',
    'Nerves snapped at Maracanda in 328 BC when rites skipped Dionysus for the Dioscuri. <short pause> Drunk flatterers mocked beaten captains and Philip II until Cleitus waved his Granicus-saving arm.',
    'Plutarch cites mocking songs, whereas Arrian cites Aristobulus saying Cleitus came back quoting Euripides. <short pause> After spearing Cleitus and fasting three days, Alexander heard Anaxarchus call every royal act lawful.',
    'Three shocks changed Macedon’s king from 330 to 328 BC. <short pause> Avenging Darius made him Great King, killing Philotas and Parmenio broke trust, and long Oxus raids burst at Maracanda.',
    'Return to that bloody hall at Maracanda. Speaking up for Philip II cost Cleitus his life. <short pause> That spear showed free Macedonian comrades could no longer check an eastern autocrat.',
    'Both Plutarch and Arrian fault the heavy wine and rage despite royal tears. <short pause> With Parmenio dead and Cleitus buried, nobody felt safe—least of all Aristotle’s nephew, Callisthenes.',
  ],
  lesson_3_2: [
    'Carved in Persepolis stone, a Persian noble salutes his Great King with one raised hand. To Greeks, that act meant slavery. Why did Persian robes and proskynesis spark revolt?',
    'At Persian courts, proskynesis meant blowing a kiss or bowing low. <short pause> Persians used it as polite manners for rank. Free Greeks knelt solely before immortal Olympian gods.',
    'At the Hellespont, Alexander echoed Aristotle’s scorn for eastern peoples. <short pause> Ruling Asia forced shifts: 40,000 Greeks could not govern millions alone. So he kept satrap Mazaeus and trained 30,000 Asian epigoni.',
    'Skipping Persian trousers and tall caps, he wore Greek diadems with white Persian tunics and used Darius’ seal. <short pause> Scaling the Sogdian Rock, marrying noble Roxane sealed Bactrian peace.',
    'Anger burst at Bactra in 327 BC when Alexander tested proskynesis on Greeks and Macedonians. <short pause> Arrian notes Persians knew kings were mortal, hinting Alexander sought proof of Zeus Ammon’s sonship.',
    'Flatterer Anaxarchus urged bowing, yet writer Callisthenes argued mortals deserved human praise, winning quiet cheers. <short pause> Passing a golden kiss-cup, Alexander snubbed unbowed Callisthenes, who joked he left poorer by a kiss.',
    'Soon after, whipped youth Hermolaus led Royal Pages plotting murder, foiled only by all-night drinking. <short pause> Stoned pages cursed proskynesis. Callisthenes died too—hanged per Ptolemy or chained per Aristobulus—angering Aristotle.',
    'Three cultural shifts clashed between 330 and 327 BC. <short pause> Drilling 30,000 Asian epigoni alarmed veterans, Persian robes and Roxane looked foreign, and Callisthenes’ stand united Greek anger.',
    'Return to Persepolis’ stone salute. Holding Asia forced Alexander to share power with Persians and wed Roxane. <short pause> Yet eastern robes and court bowing clashed squarely against proud Macedonian free speech.',
    'Arrian praises Callisthenes’ courage yet blames his pride, while Ptolemy and Aristobulus still clash on his fate. <short pause> With court critics crushed, Alexander turned his mixed host toward India.',
  ],
  lesson_3_3: [
    'In May 326 BC, tall King Porus yielded beside a war elephant. Months of rain and wounds broke army obedience. Why did Macedon’s veterans mutiny at the Hyphasis?',
    'War elephants terrified riders crossing the swollen Hydaspes. <short pause> Beating 200 tuskers was bloody work. Worse still, rumours of huge Ganges herds ahead finally snapped the army’s will to march east.',
    'In spring 326 BC, Alexander reached sheer Aornus Rock, said to defeat Heracles—a boast Arrian doubts. <short pause> Ptolemy climbed a ridge, troops built a 200-yard wood ramp daily, and 700 hypaspists won it.',
    'Allied with Taxiles, Alexander faced Porus across the flooded Hydaspes. Craterus staged a decoy while riders crossed 17 miles upstream in storm. <short pause> Javelins turned elephants back. Bucephalas died, yet Porus ruled on.',
    'Later, Ptolemy I struck a prescribed silver coin marking India. <short pause> It shows Alexander wearing an elephant-scalp cap over Zeus Ammon’s horn. On the back, Athena stands beside Ptolemy’s eagle.',
    'After 70 days of monsoon rain rotted gear, tales of vast Ganges hosts broke morale. <short pause> At the Hyphasis, weeping veterans stayed silent. Coenus begged return, leaving 12 altars after three sulking days.',
    'Sailing south down the Indus in 325 BC, ladders snapped atop the Mallian fort. <short pause> Jumping inside alone, Alexander took a three-foot lung arrow before Peucestas shielded him with Troy’s buckler.',
    'Three moments defined India from 327 to 325 BC. <short pause> Timber ramps stormed Aornus, Ptolemy’s coin turned elephant war into fame, and Hyphasis tears plus Malli blades fixed Asia’s border.',
    'Return to King Porus surrendering in royal honour. India pushed Macedon’s war machine past triumph into burnout. <short pause> Only after beating cliffs and war elephants did veteran tears force an unbeaten king west.',
    'Surviving brutal arrow surgery, Alexander sailed onto the Indian Ocean thinking he touched Earth’s rim. <short pause> Dividing troops by sea and coast, he marched directly into Gedrosia’s furnace.',
  ],
  lesson_4_1: [
    'At Opis on the Tigris in summer 324 BC, furious soldiers shouted down their king. Months earlier, Alexander had shared desert thirst beside them. Why did army trust snap?',
    'Lunging into his shouting ranks, Alexander had thirteen leaders seized for death. <short pause> Told to retire home, proud veterans felt cast off and mocked him to fight alongside his father Ammon.',
    'Trouble began in autumn 325 BC across 60 scorching Gedrosian days digging wells for Nearchus’ fleet. <short pause> Alexander poured a helmet of water into sand, yet thirst and flash floods took heavy tolls.',
    'Back in Persia in 324 BC, Arrian says governors had looted shrines thinking the king dead. <short pause> Restoring Cyrus’ tomb at Pasargadae, he killed abusive satraps, including Susa’s Abulites for bringing cash instead of grain.',
    'Inside Susa’s 90-couch hall, Alexander wed Stateira and Parysatis while Hephaestion wed Drypetis with 80 friends. <short pause> Gifting 10,000 married troops, he laid out 20,000 talents to clear every debt quietly.',
    'Gratitude died days later when 30,000 young Asian epigoni paraded with sarissas beside Bactrian horse. <short pause> Old veterans feared foreign recruits and an eastern court at Babylon were replacing them.',
    'When Alexander locked his gates and named Persian Foot Companions, weeping soldiers begged outside for two days. <short pause> Calling all his kinsmen, he hosted 9,000 guests and sent 10,000 veterans home with Craterus.',
    'Three shocks reshaped army bonds in 325 and 324 BC. <short pause> Gedrosia proved shared grit at steep cost, Susa weddings and 20,000 talents bought brief calm, and Opis showed iron power.',
    'Return to that roaring camp at Opis. Nine thousand cups clinked at the peace feast. <short pause> Yet killing thirteen veterans and arming Persian squads proved who truly owned this army.',
    'Most officers divorced their Susa brides after 323 BC, proving fusion stayed skin-deep. <short pause> As Craterus led 10,000 veterans west, Alexander marched toward Ecbatana with his one steadfast friend, Hephaestion.',
  ],
  lesson_4_2: [
    'Inside Darius’ tent in 333 BC, Queen Sisygambis knelt before tall Hephaestion by mistake. Smiling, Alexander said he too was Alexander. Why did Hephaestion’s death shatter him?',
    'Boyhood friends from Pella and Mieza moved as equals before Persian queens. <short pause> While Parmenio, Cleitus, and Callisthenes fought eastern changes and died, Hephaestion backed Alexander’s Asian rule completely.',
    'Honouring Patroclus at Troy and wounded at Gaugamela, Hephaestion rose to Chiliarch, or grand vizier. <short pause> Clashing with Craterus, Alexander called Craterus lover of the king, yet Hephaestion lover of Alexander.',
    'At Ecbatana in autumn 324 BC, Alexander held games for 3,000 artists amid heavy wine. <short pause> During a seven-day fever while doctor Glaucias left, Hephaestion ate fowl with cold wine and died.',
    'Running from the stadium too late, Alexander fasted three days, cut his hair, clipped horse manes, and put out Persia’s sacred fire. <short pause> He hanged Glaucias, though Arrian doubts tales he burned Asclepius’ shrine.',
    'Only a harsh winter raid on Cossaean hill tribes broke his grief, called a funeral offering by Plutarch. <short pause> Leaving the Chiliarch post empty, he let Perdiccas bear the corpse toward Babylon.',
    'Envoys asked Zeus Ammon at Siwah if Hephaestion could be worshipped as a god. <short pause> Ammon refused godhood yet allowed Hero rites across the empire, launching a 10,000-talent pyre plan at Babylon.',
    'Three shocks turned private grief into state crisis. <short pause> Unquestioned loyalty made Hephaestion unique, one careless meal killed him during games, and Siwah’s Hero cult still left Alexander wholly alone.',
    'Return to those two friends before Sisygambis. Unlike Parmenio, Cleitus, or Callisthenes, Hephaestion loved Alexander himself. <short pause> Losing that single trusted friend left the king isolated and deeply suspicious.',
    'Eumenes gave gold for the pyre while dark letters from Olympias turned Alexander against Antipater. <short pause> Stripped of his closest confidant, Asia’s conqueror had barely eight months left to live.',
  ],
  lesson_4_3: [
    'In June 323 BC, weeping soldiers filed through a dim Babylon room. Aged just thirty-two, Asia’s conqueror lay mute. Why did Alexander die—and how should we judge him?',
    'Troops forced the garden doors, fearing guards hid his death. <short pause> Mute on his twelfth fever day, Alexander greeted men with his eyes. Asked for his heir, he whispered kratisto: to the strongest.',
    'Grim omens met his spring return. Chaldean priests warned against facing west, and ravens fought overhead. <short pause> Wind blew his diadem onto tombs, a stranger took his throne, and he struck Cassander against stone.',
    'Planning fleets for Arabia, Alexander drank late with Nearchus and Medius before fever hit. <short pause> Clay lines on Babylon’s Astronomical Diary fix his exact death date: 11 June 323 BC.',
    'Quoting daily Royal Journals, Plutarch and Arrian track a twelve-day fever, likely malaria or typhoid hitting a worn body. <short pause> Bathing daily, he briefed captains until Serapis priests barred moving him.',
    'Tall tales claimed shrieks over a cup of Heracles. Later, Olympias blamed Antipater, Aristotle, and Iolaus for sending Styx poison in a mule’s hoof. <short pause> Both Plutarch and Arrian reject that late slander.',
    'Generals fought wars that killed Alexander IV while Ptolemy stole the body to Alexandria. <short pause> Summing up a twelve-year, eight-month reign at age 32, Arrian weighs fiery anger against bold new cities.',
    'Three records settle Babylon’s end. <short pause> Chaldean omens showed sharp fear at court, Babylon’s clay diary fixes his June date, and twelve-day Royal Journals defeat Olympias’ late poison claim.',
    'Return to those silent veterans in Babylon. Across eleven unbroken years from the Granicus to the Hyphasis, no enemy beat Alexander. <short pause> Neither scythed chariots, icy peaks, nor elephants stopped him.',
    'Only fever felled him before thirty-three, leaving Greek coins, new cities, and warring heirs behind. <short pause> Hero or tyrant, Alexander changed the ancient world—now weigh the evidence yourself.',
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
    throw new Error(`Expected 12 lessons in ocr_alexander.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|focus\s+right|focus\s+on|spot\s+|freeze\s+on|stare\s+up|admire\s+the|examine\s+this|watch\s+|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+coin|this\s+vessel|this\s+cup|this\s+relief|this\s+engraving|this\s+painting|this\s+tablet|set\s+all\s+three|put\s+all\s+three|put\s+those\s+three|compare\s+all\s+three|compare\s+these|weigh\s+those|hold\s+those\s+three|join\s+all\s+three)\b/i;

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
      const ttsText = applyAlexanderPhonetics(text);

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
  console.log('📊 OCR Alexander 12-Lesson Cinema Readability Stats:', stats);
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
  console.log('\n✅ Saved updated 120-beat OCR Alexander Cinema JSON (Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
