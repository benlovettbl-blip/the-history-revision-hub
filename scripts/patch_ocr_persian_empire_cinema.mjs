#!/usr/bin/env node
/**
 * scripts/patch_ocr_persian_empire_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/ocr_persian_empire.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels, zero jingles, zero banned brand/school tokens
 *   - All Grade 9 ancient names, dates, BC chronology, prescribed ancient authors & causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1 (0..2) & KT3 (6..8)
 *   - Rotating Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 (3..5) & KT4 (9..11)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations (and refines beat plates/captions)
 *     with Eyes-First inspected, commercially cleared archival assets registered in master_rights_database.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'ocr_persian_empire.json');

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
  if (y === 1000) return 'one thousand';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  const hiWord = hi < 20 ? ONES[hi] : under100(hi);
  if (lo === 0) return `${hiWord} hundred`;
  if (lo < 10) return `${hiWord} oh ${ONES[lo]}`;
  return `${hiWord} ${under100(lo)}`;
}

function applyPersiaPhonetics(raw) {
  let t = String(raw || '').trim();
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Expand British calendar dates first while years remain numeric (e.g. "29 October 539 BC")
  t = expandBritishDatesForSpeech(t);

  // Circa and royal Roman numerals / titles
  t = t
    .replace(/\bc\.\s*/g, 'around ')
    .replace(/\bCyrus\s+II(['’]s?)?\b/g, (_, s) => `Cyrus the Second${s || ''}`)
    .replace(/\bNebuchadnezzar\s+II(['’]s?)?\b/g, (_, s) => `Neb-yoo-kud-NEZ-er the Second${s || ''}`)
    .replace(/\bCambyses\s+II(['’]s?)?\b/g, (_, s) => `Kam-BYE-seez the Second${s || ''}`)
    .replace(/\bAmasis\s+II(['’]s?)?\b/g, (_, s) => `Ah-MAY-sis the Second${s || ''}`)
    .replace(/\bPsammetichus\s+III(['’]s?)?\b/g, (_, s) => `Sam-MET-ih-kus the Third${s || ''}`)
    .replace(/\bDarius\s+I(['’]s?)?\b/g, (_, s) => `Darius the First${s || ''}`)
    .replace(/\bXerxes\s+I(['’]s?)?\b/g, (_, s) => `Xerxes the First${s || ''}`)
    .replace(/\bArtaxerxes\s+I(['’]s?)?\b/g, (_, s) => `Ar-tuh-ZERK-seez the First${s || ''}`)
    .replace(/\bEzra\s+1\b/g, 'Ezra One')
    .replace(/\bYear\s+6\b/g, 'Year Six')
    .replace(/\bDay\s+3\b/g, 'Day Three');

  // Decimals & BC year spans / single BC years
  t = t
    .replace(/\b1\.2-mile\b/gi, 'one point two-mile')
    .replace(/\b(\d{3,4})\s*[–-]\s*(\d{3,4})\s+BC\b/g, (_, y1, y2) => `${bcYearToSpoken(y1)} to ${bcYearToSpoken(y2)} B C`)
    .replace(/\b(\d{3,4})\s+(to|and|or)\s+(\d{3,4})\s+BC\b/g, (_, y1, conj, y2) => `${bcYearToSpoken(y1)} ${conj} ${bcYearToSpoken(y2)} B C`)
    .replace(/\b(\d{3,4})\s+BC\b/g, (_, y1) => `${bcYearToSpoken(y1)} B C`);

  // Comma-formatted, hyphenated, and plain numbers
  t = t
    .replace(/\b100-Column\b/g, 'Hundred-Column')
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`)
    .replace(/\b(\d{1,4})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Ancient Persian, Greek, Babylonian & Egyptian proper nouns and terminology
  const pairs = [
    [/\bCroesus(['’]s?)?\b/g, (_, s) => `KREE-sus${s || ''}`],
    [/\bCroeseid\b/g, 'Kree-SEE-id'],
    [/\bAstyages(['’]s?)?\b/g, (_, s) => `Ass-TYE-uh-jeez${s || ''}`],
    [/\bNabonidus(['’]s?)?\b/g, (_, s) => `Nab-oh-NYE-dus${s || ''}`],
    [/\bAnshan\b/g, 'Ahn-shahn'],
    [/\bPteria\b/g, 'Tee-ree-uh'],
    [/\bThymbra\b/g, 'Thim-bruh'],
    [/\bHarpagus\b/g, 'HAR-puh-gus'],
    [/\bPasargadae(['’]s?)?\b/g, (_, s) => `Pah-sar-GAH-day${s || ''}`],
    [/\bpairidaeza\b/gi, 'pie-rih-DAY-zuh'],
    [/\bEsagila\b/g, 'Eh-SAG-ih-luh'],
    [/\bMarduk(['’]s?)?\b/g, (_, s) => `MAR-dook${s || ''}`],
    [/\bGubaru\b/g, 'Goo-BAH-roo'],
    [/\bNebuchadnezzar(['’]s?)?\b/g, (_, s) => `Neb-yoo-kud-NEZ-er${s || ''}`],
    [/\bTayma\b/g, 'TAY-muh'],
    [/\bCtesias\b/g, 'TEE-zhus'],
    [/\bXenophon\b/g, 'ZEN-uh-fon'],
    [/\bArrian\b/g, 'AR-ee-un'],
    [/\bTomyris(['’]s?)?\b/g, (_, s) => `TOM-ih-ris${s || ''}`],
    [/\bMassagetae\b/g, 'Mas-SAJ-ih-tee'],
    [/\bCambyses(['’]s?)?\b/g, (_, s) => `Kam-BYE-seez${s || ''}`],
    [/\bPsammetichus(['’]s?)?\b/g, (_, s) => `Sam-MET-ih-kus${s || ''}`],
    [/\bAmasis(['’]s?)?\b/g, (_, s) => `Ah-MAY-sis${s || ''}`],
    [/\bPelusium\b/g, 'Peh-LOO-zee-um'],
    [/\bPhanes(['’]s?)?\b/g, (_, s) => `FAY-neez${s || ''}`],
    [/\bMytilenean\b/g, 'Mit-ih-LEE-nee-un'],
    [/\bCyrene\b/g, 'Sye-REE-nee'],
    [/\bSiwa\b/g, 'SEE-wah'],
    [/\bApis(['’]s?)?\b/g, (_, s) => `AY-pis${s || ''}`],
    [/\bSaqqara(['’]s?)?\b/g, (_, s) => `Suh-KAR-uh${s || ''}`],
    [/\bSerapeum\b/g, 'Seh-ruh-PEE-um'],
    [/\bUdjahorresnet(['’]s?)?\b/g, (_, s) => `Ood-jah-HOR-res-net${s || ''}`],
    [/\bNeith\b/g, 'Nayth'],
    [/\bMesuti-Re\b/g, 'Meh-SOO-tee-Ray'],
    [/\bSais(['’]s?)?\b/g, (_, s) => `SAY-iss${s || ''}`],
    [/\bBardiya\b/g, 'Bar-DEE-yuh'],
    [/\bSmerdis\b/g, 'SMER-dis'],
    [/\bGaumata(['’]s?)?\b/g, (_, s) => `Gow-MAH-tah${s || ''}`],
    [/\bPhaedymia\b/g, 'Fee-DIM-ee-uh'],
    [/\bSikayauvati\b/g, 'Sih-kye-ow-VAH-tee'],
    [/\bBisitun(['’]s?)?\b/g, (_, s) => `Bee-see-TOON${s || ''}`],
    [/\bAhuramazda(['’]s?)?\b/g, (_, s) => `Ah-hoo-rah-MAZ-dah${s || ''}`],
    [/\bAtossa\b/g, 'Ah-TOSS-uh'],
    [/\bArtystone\b/g, 'Ar-tiss-TOH-nee'],
    [/\bApadana\b/g, 'Ah-pah-DAH-nuh'],
    [/\bNaqsh-e\s+Rustam\b/g, 'Naksh-eh ROOS-tam'],
    [/\bAristagoras(['’]s?)?\b/g, (_, s) => `Ar-iss-TAG-uh-rass${s || ''}`],
    [/\bArtaphernes(['’]s?)?\b/g, (_, s) => `Ar-tuh-FER-neez${s || ''}`],
    [/\bLade\b/g, 'LAH-dee'],
    [/\bMandrokles\b/g, 'Man-DROK-leez'],
    [/\bHippias(['’]s?)?\b/g, (_, s) => `HIP-ee-ass${s || ''}`],
    [/\bMardonius(['’]s?)?\b/g, (_, s) => `Mar-DOH-nee-us${s || ''}`],
    [/\bDatis(['’]s?)?\b/g, (_, s) => `DAY-tiss${s || ''}`],
    [/\bDelos\b/g, 'DEE-loss'],
    [/\bEretria\b/g, 'Eh-REE-tree-uh'],
    [/\bPheidippides\b/g, 'Fye-DIP-ih-deez'],
    [/\bPlataeans\b/g, 'Pluh-TEE-unz'],
    [/\bPlataea\b/g, 'Pluh-TEE-uh'],
    [/\bMiltiades(['’]s?)?\b/g, (_, s) => `Mil-TYE-uh-deez${s || ''}`],
    [/\bCallimachus\b/g, 'Kal-LIM-uh-kus'],
    [/\bSoros\b/g, 'SOR-oss'],
    [/\bSounion\b/g, 'SOO-nee-on'],
    [/\bArtobazanes\b/g, 'Ar-toh-buh-ZAY-neez'],
    [/\bAchaemenes\b/g, 'Ah-KEE-meh-neez'],
    [/\bAchaemenid\b/g, 'uh-KEE-muh-nid'],
    [/\bMegabyzus\b/g, 'Meg-uh-BYE-zus'],
    [/\bArtabanus(['’]s?)?\b/g, (_, s) => `Ar-tuh-BAY-nus${s || ''}`],
    [/\bspara\b/gi, 'SPAH-ruh'],
    [/\bHellespont\b/g, 'HEL-ess-pont'],
    [/\bThermopylae(['’]s?)?\b/g, (_, s) => `Ther-MOP-ih-lee${s || ''}`],
    [/\bLeonidas(['’]s?)?\b/g, (_, s) => `Lee-ON-ih-dass${s || ''}`],
    [/\bEphialtes(['’]s?)?\b/g, (_, s) => `Eff-ee-AL-teez${s || ''}`],
    [/\bAnopaea\b/g, 'An-oh-PEE-uh'],
    [/\bHydarnes(['’]s?)?\b/g, (_, s) => `Hye-DAR-neez${s || ''}`],
    [/\bPhocian\b/g, 'FOH-shun'],
    [/\bThespians\b/g, 'THES-pee-unz'],
    [/\bThemistocles(['’]s?)?\b/g, (_, s) => `Theh-MIS-tuh-kleez${s || ''}`],
    [/\btriremes\b/gi, 'TRY-reemz'],
    [/\btrireme\b/gi, 'TRY-reem'],
    [/\bArtemisia(['’]s?)?\b/g, (_, s) => `Ar-teh-MIZ-ee-uh${s || ''}`],
    [/\bSicinnus\b/g, 'Sih-KIN-us'],
    [/\bAegaleos\b/g, 'Ee-GAL-ee-oss'],
    [/\bAeschylus\b/g, 'EE-skuh-lus'],
    [/\bMycale\b/g, 'MIH-kuh-lee'],
    [/\bEurymedon\b/g, 'Yoo-RIM-eh-don'],
    [/\bCimon(['’]s?)?\b/g, (_, s) => `SYE-mon${s || ''}`],
    [/\bArtaxerxes\b/g, 'Ar-tuh-ZERK-seez'],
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
      'Press Play to explore Myson’s red-figure amphora of Croesus on his pyre and trace Cyrus’ rise from 559 to 546 BC.',
  },
  lesson_1_2: {
    hookSub:
      'Press Play to explore the baked clay Cyrus Cylinder and weigh Babylonian chronicles against royal propaganda.',
  },
  lesson_1_3: {
    hookSub:
      'Press Play to explore Cyrus’ six-stepped limestone tomb at Pasargadae and test Greek legends against Persian stone.',
  },
  lesson_2_1: {
    hookSub:
      'Press Play to explore a stone relief of a Phoenician warship and uncover the logistics behind Cambyses II’s 525 BC invasion.',
  },
  lesson_2_2: {
    hookSub:
      'Press Play to explore the Louvre limestone statue of the sacred Apis bull and test Greek gossip against Egyptian stone.',
  },
  lesson_2_3: {
    hookSub:
      'Press Play to explore Darius I’s cliffside Bisitun relief and cross-examine Persia’s greatest royal murder mystery.',
  },
  lesson_3_1: {
    hookSub:
      'Press Play to explore the Persepolis Apadana tribute relief and uncover the buildings, roads, and coins behind Darius’ order.',
  },
  lesson_3_2: {
    hookSub:
      'Press Play to explore a golden Scythian battle comb and trace the clash from the Danube to burning Sardis.',
  },
  lesson_3_3: {
    hookSub:
      'Press Play to explore a Greek bronze Corinthian helmet and follow the tactical gamble that stunned Persia at Marathon.',
  },
  lesson_4_1: {
    hookSub:
      'Press Play to explore a glazed-brick royal spearman from Susa and examine the army Xerxes built between 486 and 481 BC.',
  },
  lesson_4_2: {
    hookSub:
      'Press Play to explore bronze arrowheads from Thermopylae and follow Xerxes’ 480 BC march into burning Athens.',
  },
  lesson_4_3: {
    hookSub:
      'Press Play to explore Xerxes’ colossal Gate of All Nations at Persepolis and weigh Greek victory against Persian stone.',
  },
};

const GRAPHIC_FIXES = {
  lesson_1_2: {
    2: {
      type: 'pair',
      badge: '29 Oct 539 BC',
      date: '29 Oct 539 BC',
      top: {
        kicker: 'GREEN BRANCHES',
        title: 'Peaceful Royal Entry',
        sub: '**Gutian guards** kept looting soldiers outside Esagila',
        tone: 'green',
      },
      connector: '→',
      bottom: {
        kicker: 'TRADITIONAL TITLES',
        title: 'King of Sumer & Akkad',
        sub: 'Clasped **Marduk’s hand** as legitimate Babylonian monarch',
        tone: 'gold',
      },
    },
  },
};

const BEAT_IMAGE_OVERRIDES = {
  lesson_1_1: {
    1: { originX: 44, originY: 30 },
    4: {
      image: '/images/ocr_ancient/q09_persia_sardis_artemis_acropolis.jpg',
      caption: 'Marble Ionic columns of Artemis’ sanctuary rising beneath the steep cliff citadel of Sardis in Lydia.',
      sourceTag: 'c. 546 BC · SARDIS',
      sourceMeta: 'Sardis Citadel & Sanctuary',
      originX: 46,
      originY: 44,
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_achaemenid_gold_rhyton.jpg',
      caption: 'Fluted Achaemenid gold lion-rhyton and royal bowl, reflecting treasure won from Lydia to Pasargadae.',
      sourceTag: 'SYNTHESIS · 559–546 BC',
      sourceMeta: 'Achaemenid Royal Gold Vessel',
    },
  },
  lesson_1_2: {
    7: {
      image: '/images/ocr_ancient/q09_persia_nabonidus_sin_stele_bm.jpg',
      caption: 'Basalt Harran stele showing Nabonidus praying to the crescent moon of Sin, explaining priestly anger.',
      sourceTag: 'SYNTHESIS · 539–538 BC',
      sourceMeta: 'Nabonidus Sin Stele · British Museum',
    },
  },
  lesson_1_3: {
    7: {
      image: '/images/ocr_ancient/q09_persia_pasargadae_citadel_plain.jpg',
      caption: 'Stepped white limestone ashlar terrace of Tall-i Takht rising above Cyrus’ highland plain at Pasargadae.',
      sourceTag: 'SYNTHESIS · 546–530 BC',
      sourceMeta: 'Tall-i Takht Citadel · Pasargadae',
    },
  },
  lesson_2_1: {
    2: { originX: 44, originY: 44 },
    7: {
      image: '/images/ocr_ancient/q09_persia_sinai_desert_pass.jpg',
      caption: '1830 engraving of camel riders crossing Wadi Feiran in the barren Sinai mountains toward Egypt.',
      sourceTag: 'SYNTHESIS · 530–525 BC',
      sourceMeta: 'Sinai Desert Pass · Engraving',
    },
  },
  lesson_2_2: {
    1: { originX: 38, originY: 20 },
    7: {
      image: '/images/ocr_ancient/q09_persia_apis_bull_bronze_met.jpg',
      caption: 'Late Period Egyptian statuette of the sacred Apis bull crowned with solar disc and uraeus cobra (Met Museum).',
      sourceTag: 'SYNTHESIS · 525–522 BC',
      sourceMeta: 'Sacred Apis Bull · Met Museum',
    },
  },
  lesson_2_3: {
    1: { originX: 31, originY: 64 },
    4: {
      caption: 'Black stone double-bull column capital from Persepolis, symbolising Persian royal authority (Tehran).',
      sourceMeta: 'Persepolis Bull Capital',
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_mount_bisitun_cliff_panorama.jpg',
      caption: 'Sheer limestone cliff face of Mount Bisitun soaring above the Royal Road in western Iran.',
      sourceTag: 'SYNTHESIS · 522–520 BC',
      sourceMeta: 'Mount Bisitun Cliff Panorama',
    },
  },
  lesson_3_1: {
    1: { originX: 78, originY: 34 },
    3: {
      image: '/images/ocr_ancient/q09_persia_persepolis_grand_terrace_panorama.jpg',
      caption: 'Panoramic view along the carved Apadana tribute wall and stone terrace at Persepolis.',
      sourceTag: 'c. 518 BC · PARSA',
      sourceMeta: 'Persepolis Apadana & Terrace',
      originX: 50,
      originY: 48,
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_persepolis_fortification_tablet.jpg',
      caption: 'Baked clay Persepolis Fortification tablet stamped with Elamite cuneiform wage and ration records.',
      sourceTag: 'SYNTHESIS · 522–500 BC',
      sourceMeta: 'Persepolis Fortification Tablet',
    },
  },
  lesson_3_2: {
    2: {
      image: '/images/ocr_ancient/q09_persia_samos_silver_coin.jpg',
      caption: 'Archaic silver tetradrachm of Samos, whose engineer Mandrokles bridged the Bosporus for Darius I.',
      sourceTag: 'c. 513 BC · SAMOS & DANUBE',
      sourceMeta: 'Silver Tetradrachm of Samos',
      originX: 50,
      originY: 48,
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_didyma_apollo_ionia.jpg',
      caption: 'Fluted marble Ionic columns of Apollo’s sanctuary at Didyma near Miletus on the Ionian coast.',
      sourceTag: 'SYNTHESIS · 518–493 BC',
      sourceMeta: 'Temple of Apollo at Didyma',
    },
  },
  lesson_3_3: {
    4: {
      image: '/images/ocr_ancient/q09_persia_miltiades_helmet_olympia.jpg',
      caption: 'Bronze Corinthian helmet dedicated by Athenian commander Miltiades at Olympia, inscribed with his name.',
      sourceTag: 'SEP 490 BC · MILTIADES',
      sourceMeta: 'Helmet of Miltiades · Olympia',
      originX: 46,
      originY: 50,
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_bay_of_marathon_plain.jpg',
      caption: '1816 engraving of the coastal plain and Bay of Marathon where Greek hoplites defeated Datis in 490 BC.',
      sourceTag: 'SYNTHESIS · 492–486 BC',
      sourceMeta: 'Plain & Bay of Marathon',
    },
  },
  lesson_4_1: {
    7: {
      image: '/images/ocr_ancient/q09_persia_darius_audience_relief.jpg',
      caption: 'Persepolis Treasury audience relief showing Darius I enthroned with Crown Prince Xerxes behind him.',
      sourceTag: 'SYNTHESIS · 486–481 BC',
      sourceMeta: 'Darius & Xerxes Audience Relief',
    },
  },
  lesson_4_2: {
    1: { originX: 50, originY: 18 },
    7: {
      image: '/images/ocr_ancient/q09_persia_delphi_pythia_kylix.jpg',
      caption: 'Attic red-figure kylix showing Delphi’s Pythia, whose "wooden wall" oracle shaped Athens’ evacuation.',
      sourceTag: 'SYNTHESIS · 480 BC',
      sourceMeta: 'Pythia at Delphi · Red-Figure Kylix',
    },
  },
  lesson_4_3: {
    1: { originX: 68, originY: 48 },
    6: {
      caption: 'Black stone double-bull column capital from Persepolis, symbol of Persian imperial strength (Tehran).',
      sourceMeta: 'Persepolis Bull Capital',
    },
    7: {
      image: '/images/ocr_ancient/q09_persia_naqsh_e_rustam_tombs.jpg',
      caption: 'Cruciform rock-cut royal tombs of Darius I and his Achaemenid successors at Naqsh-e Rustam.',
      sourceTag: 'SYNTHESIS · 480–465 BC',
      sourceMeta: 'Royal Cliff Tombs · Naqsh-e Rustam',
    },
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'Between 559 and 546 BC, a minor king named Cyrus II toppled two mighty empires. How did he overthrow Media and conquer Lydia?',
    'A painted Athens amphora shows King Croesus seated calmly atop stacked logs, pouring a solemn offering. <short pause> Ten years earlier, Cyrus II was just a tribute-paying vassal in rugged Anshan. Croesus’ Lydian wealth seemed untouchable.',
    'Babylon’s Nabonidus Chronicle confirms Cyrus’ first shock victory in 550 BC. <short pause> When Median King Astyages marched south, his resentful troops mutinied and handed him over in chains. Cyrus spared Astyages and won Median nobles.',
    'Alarmed by Media’s fall, King Croesus minted pure gold Croeseid staters and asked Delphi’s oracle about war. <short pause> Promised he would destroy a great empire, he crossed the Halys. That doomed empire proved his own.',
    'After a drawn battle at Pteria, Croesus sent his hired soldiers home for winter. <short pause> Cyrus ignored custom, raced to Sardis, and put baggage camels ahead to panic Lydian horses. His men scaled Sardis in fourteen days.',
    'With Lydia beaten, Cyrus sent Median general Harpagus against Ionia’s Greek coastal cities. <short pause> Wealthy ports like Miletus submitted to Persian tribute. Now Iran’s new superpower reached straight to the Aegean Sea.',
    'Where Media’s power had cracked, Cyrus employed Lydian and Ionian masons to build Pasargadae. <short pause> In thirteen swift years, an Anshan vassal had forged an empire from highland Iran to Greece.',
    'Three forces explain Cyrus’ rise from 559 to 546 BC. Median mutiny opened his path, and Lydian gold misled Croesus at Delphi. <short pause> Then winter speed and Harpagus’ push carried Persia to the Aegean.',
    'Return to Croesus upon his wooden pyre. Greek vase-painters saw a sudden fall from fortune. <short pause> Yet Cyrus won through smart speed and clemency, turning beaten Median elites into loyal partners.',
    'With Media united and Lydia’s gold secured, only one Mesopotamian giant still blocked Cyrus II across western Asia. <short pause> Next, Persian armies marched south toward the towering blue walls of Babylon.',
  ],
  lesson_1_2: [
    'In October 539 BC, mighty Babylon fell to Cyrus II without a street battle. Was he a true liberator, or a master of propaganda?',
    'Nine inches of baked clay hold dense rows of Babylonian cuneiform. <short pause> For ten years King Nabonidus stayed away in Tayma, worshipping moon-god Sin. Marduk’s angry priests prayed for rescue.',
    'Herodotus told a Greek tale of Cyrus draining the Euphrates during a feast. <short pause> Yet the Nabonidus Chronicle shows harder truth. Cyrus smashed Nabonidus at Opis before Sippar and Babylon opened.',
    'Citizens laid green branches before Cyrus on 29 October 539 BC. <short pause> He barred looting at Esagila. Posting Gutian guards, he clasped Marduk’s hand as Babylon’s rightful king.',
    'Earlier Assyrian conquerors had smashed rival shrines. Cyrus sent stolen god-statues home on ox-carts to Ashur, Susa, and Der. <short pause> Under governor Gubaru, local scribes, bankers, and courts worked on.',
    'In 538 BC, Ezra 1 and Isaiah praise Cyrus’ bold decree for Jewish exiles. <short pause> He let families return to Jerusalem, rebuild their Temple, and take back Nebuchadnezzar II’s looted gold cups.',
    'Yet mercy was also shrewd statecraft. Buried in Babylon’s walls, the Cyrus Cylinder cast conquest as Marduk’s will. <short pause> Grateful towns near Egypt gave Persia cheap loyalty without big forts.',
    'Three clues explain Babylon’s fall. Opis broke Nabonidus’ army, while Esagila’s priests regained sacred Akitu rites. <short pause> Then the Cyrus Cylinder wrapped Persian power inside warm religious words.',
    'Return to that baked clay barrel. Cyrus II acted as both liberator and sharp propagandist. <short pause> Peoples kept their temples and homes because calculated mercy made his realm easier to rule.',
    'Crowned King of the Four Quarters, Cyrus now ruled from Greece to Central Asia. <short pause> Next, we visit Iran’s highlands to inspect Pasargadae and the mystery of his final battle.',
  ],
  lesson_1_3: [
    'On Iran’s grassy Murghab plain stands Cyrus’ plain limestone tomb. What do Pasargadae and his 530 BC death show about his rule?',
    'A simple gabled chamber sits on six bare limestone steps, free of pyramids or war boasts. <short pause> Channels watered royal orchards around it. Persians called them pairidaeza—our word paradise.',
    'Gate R greeted guests with a tall winged guardian instead of chained captives. <short pause> One relief mixed an Elamite robe, four Assyrian wings, and an Egyptian crown for a shared empire.',
    'Ionian and Lydian masons locked black and white stone with iron clamps across Palace P. <short pause> Craftsmen from every land helped Pasargadae show royal peace instead of Assyrian fear.',
    'In 530 BC, Cyrus rode northeast to guard Persia’s steppe border and died in battle. <short pause> Herodotus picked the grimmest tale: Massagetae Queen Tomyris dipping his head in blood.',
    'Yet Herodotus heard several versions. Ctesias and Xenophon wrote very different endings. <short pause> Later Greek writers like Arrian saw Cyrus’ body inside Pasargadae’s tomb, disproving total shame.',
    'Herodotus says Persians called Darius a shopkeeper and Cambyses a master, yet called Cyrus a father. <short pause> Even so, leaving Cambyses II beside popular Bardiya bred bitter rivalry.',
    'Three clues weigh Cyrus’ fame. Gate R and Palace P show peaceful craft across three worlds. <short pause> Meanwhile, Pasargadae’s recovered tomb tests Herodotus’ dark moral tale of Tomyris.',
    'Return to Cyrus’ six quiet stone steps. Both his paradise gardens and plain tomb show a founder who prized dignity. <short pause> Twenty-nine years of war built a proud Iranian homeland.',
    'Magi priests sealed Cyrus II’s gold coffin at Pasargadae in 530 BC. <short pause> Eldest son Cambyses II took the crown and aimed straight for ancient Egypt.',
  ],
  lesson_2_1: [
    'In 525 BC, Cambyses II conquered ancient Egypt—a prize even Cyrus had never attempted. How did highland Persians cross Sinai and topple the pharaohs?',
    'Carved stone shows a cedar warship with round shields stacked above twin rows of oars and a sharp bronze ram. <short pause> Herodotus blamed an eye-doctor’s marriage grudge. Yet Egypt was simply Persia’s last rich Mediterranean rival.',
    'Three waterless days of Sinai desert guarded Egypt’s border. <short pause> Greek defector Phanes of Halicarnassus exposed Egyptian weak spots. He urged Cambyses II to ally with Arabia, whose camel-trains filled desert water-skins.',
    'Mountain-born Persians rode horses rather than rowing fleets. <short pause> So Cambyses harnessed Phoenician ports like Tyre and Sidon, plus Cyprus and Samos, building Persia’s first Mediterranean navy to feed his marching army.',
    'Months before Persia struck Pelusium in 525 BC, veteran Pharaoh Amasis died, leaving untested Psammetichus III in charge. <short pause> Furious Greek mercenaries slaughtered Phanes’ sons before Persian troops smashed Egyptian lines.',
    'Defeated Egyptians fled south behind Memphis’ white walls, where an angry mob murdered Cambyses’ Mytilenean peace envoys. <short pause> After a fierce ten-day siege, Egypt’s ancient capital fell into Persian hands.',
    'Shockwaves raced west across North Africa as Libyan tribes and Greek Cyrene sent silver tribute. <short pause> Cambyses first spared captive Psammetichus III, executing him with bull’s blood only after a revolt plot.',
    'Three pillars explain Cambyses II’s 525 BC triumph. Arab water depots conquered three dry days across Sinai, and Phoenician ships supplied the delta. <short pause> Finally, Amasis’ sudden death left Memphis exposed.',
    'Return to the Phoenician warship. Luck with Egypt’s succession certainly aided Persia. <short pause> Yet Cambyses II won through careful logistics, pairing Arab desert guides with Levantine sea power.',
    'With Memphis captured in 525 BC, Cambyses II stood master of the Nile. <short pause> Next, we test Herodotus’ shocking mad-tyrant claims against stone records carved by Egyptians themselves.',
  ],
  lesson_2_2: [
    'Herodotus called Cambyses II a mad king who mocked Egyptian gods. Did he really stab the sacred Apis bull, or did priests slander him?',
    'A carved limestone Apis bull once bore a solar disc between its horns at Memphis. <short pause> Herodotus claimed Cambyses whipped Amasis’ mummy and stabbed the living bull while priests wept.',
    'Real setbacks tested Cambyses’ temper after Memphis fell. <short pause> Phoenician crews refused to fight Carthage. His Nubian march ran out of food, and troops vanished near Siwa.',
    'Yet underground vaults at Saqqara crush Herodotus’ tale. <short pause> In Year 6, 524 BC, Cambyses buried Apis in a huge granite tomb. A carved stele shows him kneeling in pharaoh’s robes.',
    'Admiral Udjahorresnet left a second witness text on a green basalt statue. <short pause> On his plea, Cambyses cleared troops from Sais’ Temple of Neith and ruled as Pharaoh Mesuti-Re.',
    'If Cambyses honoured Apis and Neith, why did priests hate him? <short pause> A Demotic papyrus solves the puzzle. Needing army pay, Cambyses cut state silver and grain gifts to temples.',
    'Herodotus toured Egypt seventy-five years later. Bitter priests fed him dark tales about the king who cut their pay. <short pause> Carved stone proves Cambyses copied Cyrus’ respectful rule.',
    'Three clues settle 525 to 522 BC. Desert losses toward Siwa were real. <short pause> Yet Saqqara’s Apis tomb and Udjahorresnet’s green basalt statue refute Herodotus’ mad-tyrant myth.',
    'Return to Memphis’ sacred Apis bull. Cambyses II never killed Egypt’s living god. <short pause> He ruled as a smart Persian pharaoh whose temple budget cuts sparked lasting priestly lies.',
    'Yet staying three years in Egypt left Persian nobles restless. <short pause> In March 522 BC, a herald reached Syria calling brother Bardiya king, starting Persia’s greatest murder mystery.',
  ],
  lesson_2_3: [
    'High on an Iranian cliff stands Darius I’s version of 522 BC. Did he overthrow a Magian impostor, or did he usurp Cyrus’ real son Bardiya?',
    'Carved deep into sheer stone, Darius’ boot crushes a fallen captive beneath winged Ahuramazda. <short pause> In March 522 BC, a herald proclaimed Bardiya king. Soon after, Cambyses died from a sudden thigh wound in Syria.',
    'Whoever ruled Persia for seven months in 522 BC gave provinces three years free of tribute and army drafts. <short pause> All Asia loved him. Yet twenty-eight-year-old lance-bearer Darius called him a fake Magian.',
    'Herodotus repeated a dramatic tale of noblewoman Phaedymia feeling for an earless priest in the dark. <short pause> On 29 September 522 BC, Darius and six Persian nobles stormed Sikayauvati fortress and killed him.',
    'A neighing-horse omen helped pick Darius as king, and he married Cyrus’ daughters Atossa and Artystone. <short pause> Still, nine rebel kings rose across Babylon, Media, and even Persis, mourning the slain ruler.',
    'After nineteen brutal battles in one year, Darius carved his story in three languages a hundred metres up Mount Bisitun. <short pause> Copies spread across the empire, branding every rival a servant of the Lie.',
    'Modern historians find huge holes in Darius’ official alibi. <short pause> Why would Cyrus’ own Persians rebel if Darius had rescued them from an impostor? Many suspect Darius murdered real Bardiya and invented Gaumata.',
    'Three clues expose the coup of 522 BC. A young royal spear-bearer struck with six nobles, claimed Ahuramazda’s blessing on his seal, and carved his story high across Bisitun’s sheer cliff.',
    'Return to those nine roped rebels on Mount Bisitun. Whether Gaumata was real or invented, Darius’ coup ended Cyrus’ male line. <short pause> It showed how fiercely victors rewrite political murder.',
    'With his crown secured in nineteen battles, Darius I faced an even bigger test: holding twenty provinces together. <short pause> Next, we trace how palaces, coins, and royal roads transformed Persia.',
  ],
  lesson_3_1: [
    'Nineteen battles won Darius I his crown in 521 BC. How did he turn nine revolts into a rich, tax-paying superpower?',
    'On Persepolis’ Apadana stairs, a bearded delegate guides a camel beneath carved rosettes. <short pause> Nobody wears chains. Once rebel blood dried, Darius showed willing unity across his realm.',
    'At Susa, Darius raised glazed-brick palaces with Lebanese cedar, Indian ivory, and Greek masons. <short pause> In Egypt, he dug a wide canal linking the Nile to the Red Sea for cargo ships.',
    'In Persis around 518 BC, Darius cut a giant stone terrace into Mount Rahmat for Persepolis. <short pause> Clay Fortification tablets prove mixed builders received paid food and silver, not slave whips.',
    'Faith drove every stone hall. Darius honoured Ahuramazda as creator of earth and peace. <short pause> Calling himself Truth’s guard, his tomb at Naqsh-e Rustam shows thirty nations lifting his throne.',
    'Cyrus had taken gifts. Darius split Persia into twenty satrapies paying fixed silver tax, earning the name shopkeeper. <short pause> Gold darics aided trade. Royal Road riders crossed 1,600 miles in seven days.',
    'To stop governors rebelling, Darius split local power cleanly. <short pause> Royal scribes, fort commanders, and spies called the King’s Eye checked satraps and reported straight back to Susa.',
    'Three pillars built Darius’ strong state. Susa mixed crafts from every land, and Persepolis’ clay tablets show paid crews. <short pause> Meanwhile, twenty satrapies, gold darics, and fast roads funded the realm.',
    'Return to Persepolis’ calm Apadana stairs. Darius I turned raw conquests into a steady empire. <short pause> Fair fixed taxes and swift roads stood side by side with peaceful royal art.',
    'With twenty satrapies paying steady silver tax, Darius I looked east to India and west to Europe. <short pause> Next, boat-bridges on the Danube and unrest in Ionia pull Persia toward Athens.',
  ],
  lesson_3_2: [
    'From 518 to 493 BC, Darius I pushed Persia from India into Europe. Why did he invade Scythia across the Danube, and why did Ionia revolt?',
    'A golden Scythian comb from Solokha shows a bearded steppe rider spearing down across foot soldiers. <short pause> After adding India’s gold-rich Indus valley and Samos, Darius crossed into Europe around 513 BC against northern raiders.',
    'Samian engineer Mandrokles bridged the Bosporus while Ionian tyrants held Darius’ boat-bridge across the wide Danube. <short pause> Scythian nomads burned pastures and avoided battle, forcing Darius home. Still, Persia kept Thrace and Macedon.',
    'Meanwhile in 507 BC, Athens feared Sparta and sent envoys to Sardis offering earth and water. <short pause> Once Sparta backed off, Athenians broke their oath and refused tyrant Hippias. Persia saw sheer treachery.',
    'Across Ionia, Greek cities hated tribute, naval drafts, and Persian-backed tyrants. <short pause> When Aristagoras of Miletus failed a 200-ship raid on Naxos in 499 BC, he sparked revolt. Twenty Athenian ships burned Sardis.',
    'After five years of fighting, Samian ships deserted at the sea Battle of Lade in 494 BC. <short pause> Persians stormed Miletus. Yet satrap Artaphernes wisely measured Ionian land fairly and ordered peaceful legal rulings.',
    'Herodotus said Darius shot an arrow skyward when Sardis burned, telling a servant to whisper Remember the Athenians three times at dinner. <short pause> With Thrace already held, Greece lay within reach.',
    'Three turning points connect 518 to 493 BC. Scythian mobility denied Darius steppe conquest yet left Persia in Thrace. <short pause> Aristagoras’ failed Naxos raid then devastated Ionia and marked Athens for revenge.',
    'Return to the golden Scythian battle comb. Even though steppe nomads slipped away, Darius planted Persian rule along Europe’s northern coast. <short pause> Athens’ raid on Sardis turned frontier tension into Greek war.',
    'By 493 BC, Ionia was rebuilt and peaceful, leaving only two Greek cities unpunished: Eretria and Athens. <short pause> Next, Darius’ fleets sail across the Aegean toward a coastal plain called Marathon.',
  ],
  lesson_3_3: [
    'In September 490 BC, Persia suffered a shock setback on a flat Attic beach. Why did citizen hoplites defeat Darius’ expedition at Marathon?',
    'A single hammered sheet of bronze formed the Greek Corinthian helmet, guarding cheeks and nose behind narrow eye-slits. <short pause> Earlier in 492 BC, Mardonius replaced Ionian tyrants with democracies before Athos gales wrecked 300 ships.',
    'In 491 BC, Athens threw Darius’ earth-and-water heralds into a pit, and Sparta dropped theirs down a well. <short pause> Commanders Datis and Artaphernes sailed west in 490 BC, sparing sacred Delos before burning Eretria.',
    'Ex-tyrant Hippias guided Datis ashore at Marathon, hoping to reclaim Athens. <short pause> Runner Pheidippides sprinted 140 miles to Sparta, yet religious law delayed Spartan aid. Nine thousand Athenians stood beside 1,000 Plataeans.',
    'Miltiades urged War Archon Callimachus to attack before traitors struck Athens. <short pause> Thinning his centre and packing deep wings, Miltiades led an eight-furlong charge through arrows, then folded inward to trap Persia’s best troops.',
    'Herodotus counted 6,400 Persian dead against just 192 Athenians buried beneath the Soros earthen mound. <short pause> Exhausted hoplites sprinted home to guard Athens’ walls before Datis’ fleet arrived, forcing Persia back to Asia.',
    'Marathon boosted Athenian pride, yet Darius still held the Aegean islands and had burned Eretria. <short pause> Furious at Athens, he ordered huge new levies until Egypt rebelled before his death in 486 BC.',
    'Three advantages won Marathon for Greece. Heavy bronze armour beat wicker shields in close combat, and Miltiades’ deepened wings turned defence into a trap. <short pause> Soon, Marathon’s plain became democratic legend.',
    'Return to that bronze Corinthian helmet. Citizen hoplites beat Darius’ expedition through Miltiades’ bold double-envelopment and heavier armour. <short pause> Yet to Susa, Marathon looked less like ruin than unfinished business.',
    'When Darius I died in 486 BC after thirty-six years on the throne, unfinished vengeance passed to his son. <short pause> Next, Xerxes I secures the crown and marshals Persia’s vast imperial army.',
  ],
  lesson_4_1: [
    'In 486 BC, Xerxes I faced revolts in Egypt and Babylon plus Greek war. How did he win the throne and build his invasion host?',
    'A Susa glazed-brick relief shows a royal Immortal gripping a spear, bow, and patterned quiver. <short pause> Picked over elder brother Artobazanes as son of Cyrus’ daughter Atossa, Xerxes inherited an empire in crisis.',
    'Ignoring nobles pushing instant war on Greece, Xerxes struck closer threats first. <short pause> In 485 BC he crushed Egypt under brother Achaemenes. In 484 BC, general Megabyzus swiftly ended Babylon’s revolt.',
    'Xerxes’ core army marched in clean Persian units of ten, one hundred, and one thousand. <short pause> Any fallen fighter in the 10,000 Immortals was replaced at once to keep full strength.',
    'Built for wide Asian plains, Persian tactics trusted speed and arrow storms. <short pause> Front ranks set wicker spara shields for archers while horsemen swept flanks. Narrow valleys stripped away that edge.',
    'At Susa, Herodotus stages Xerxes’ fateful war council. <short pause> Cousin Mardonius urged conquering Europe to avenge Marathon. Uncle Artabanus warned of Greek sea traps, storms, and stretched food.',
    'Backed by Mardonius, Xerxes called troops from all twenty satrapies alongside Phoenician, Egyptian, and Ionian ships. <short pause> Every province supplied a combined land-and-sea force unmatched in the ancient world.',
    'Three pillars formed Xerxes’ war machine from 486 to 481 BC. He crushed Egypt and Babylon fast, led 10,000 decimal Immortals, and trusted arrows and horse. <short pause> Yet Artabanus’ warning hung over Greece.',
    'Return to that Susa royal spearman. Far from a rash despot, Xerxes secured his throne and quelled two revolts first. <short pause> Now plains-trained troops marched toward steep Greek mountains.',
    'As twenty satrapies gathered at Sardis, Persian engineers spent four years reshaping land and sea. <short pause> Next, Xerxes’ host bridges the Hellespont, breaks Thermopylae, and storms Athens’ Acropolis.',
  ],
  lesson_4_2: [
    'In 480 BC, Xerxes I launched the biggest invasion Europe had seen. How did Persian work cross the sea, break Thermopylae, and burn Athens?',
    'Bronze arrowheads dug from Thermopylae recall Persia’s dense storm of missiles. <short pause> Earlier, four years of work cut a 1.2-mile Athos canal, stocked grain depots, and lashed 674 ships across the Hellespont.',
    'After sacrificing a thousand oxen at Troy, Xerxes watched his troops cross into Europe for seven days. <short pause> Herodotus claimed millions, yet modern scholars estimate 150,000 to 250,000 soldiers.',
    'At Thermopylae’s narrow pass, scouts saw Leonidas’ 300 Spartans calmly combing their hair. <short pause> For two days, long spears, bronze armour, and fake retreats threw back Medes and Immortals.',
    'Deadlock snapped on Day 3 when local guide Ephialtes showed Xerxes the Anopaea mountain path. <short pause> Hydarnes’ Immortals bypassed Phocian guards at dawn, killing surrounded Spartans and Thespians with arrows.',
    'With Greece open, Themistocles argued Delphi’s wooden wall meant Athens’ 200 new triremes, not fort planks. <short pause> Families fled safely while Xerxes stormed and burned the Acropolis, avenging Sardis.',
    'Taking Athens kept Darius’ vow, and riders rushed victory news back to Susa. <short pause> Yet Athens’ true strength stayed afloat. Around 370 Greek warships waited nearby at Salamis.',
    'Three steps drove 480 BC forward. Canals and bridges brought Persia to Thermopylae, where Ephialtes broke Greek bronze. <short pause> Athens burned, yet Delphi’s wooden walls survived on the sea.',
    'Return to Thermopylae’s bronze arrowheads. Patient Persian work conquered both sea and pass, handing central Greece and Athens to Xerxes I. <short pause> Still, Greece’s decisive fight waited on the water.',
    'As smoke drifted from the Acropolis over the gulf, Greek captains argued over retreating. <short pause> Next, a midnight note lures Xerxes into Salamis’ straits, testing if defeat broke Persia.',
  ],
  lesson_4_3: [
    'Greek writers claimed Salamis left Xerxes I a broken king. Did defeat at sea shatter Persia, or does Persepolis show an unbroken empire?',
    'Giant winged bulls still guard Xerxes’ Gate of All Nations at Persepolis, carved after 480 BC. <short pause> Before Salamis, Queen Artemisia urged caution. Yet Themistocles’ slave Sicinnus tricked Xerxes into tight straits.',
    'From Mount Aegaleos, Xerxes watched cramped waters turn his larger fleet to chaos. <short pause> Fighter and writer Aeschylus recalled Persian oars snapping as roughly 370 heavy Greek triremes rammed crowded hulls.',
    'Following Artemisia’s calm advice, Xerxes guarded his Hellespont bridges and left Mardonius behind. <short pause> In 479 BC, Greeks killed Mardonius at Plataea and burned Persia’s surviving fleet at Mycale.',
    'Greek tales showed Xerxes moping in court gloom, yet Persepolis proves the reverse. <short pause> Ruling nineteen of his twenty satrapies in peace, he finished the Apadana and began a 100-Column Hall.',
    'Around 469 BC, Athens’ Delian League under Cimon smashed Persia’s fleet and camp at Eurymedon. <short pause> That sparked Plutarch’s famous peace debate. Plotters killed Xerxes in 465 BC, yet Artaxerxes held an intact realm.',
    'Trace all ninety-four years since Cyrus left Anshan in 559 BC. <short pause> Losing a rocky Greek border stung pride, yet Persia ruled from Indus to Nile for 135 more years.',
    'Three sites capture 480 to 465 BC. Greek triremes halted Persian growth at Salamis and Eurymedon. <short pause> Meanwhile, Persepolis’ halls and Naqsh-e Rustam’s cliff tombs prove Persia stayed rich and calm.',
    'Return to Xerxes’ winged stone bulls. Salamis and Eurymedon ended Persian dreams in Greece. <short pause> Yet Persepolis proves four Achaemenid kings built a lasting superpower beyond 465 BC.',
    'From Cyrus’ 559 BC rise in Anshan to Xerxes’ bulls in 465 BC, four kings built history’s first world empire. <short pause> It stood firm for a century until Alexander marched east.',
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
    throw new Error(`Expected 12 lessons in ocr_persian_empire.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|focus\s+right|focus\s+on|spot\s+|freeze\s+on|stare\s+up|admire\s+the|examine\s+this|watch\s+|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+coin|this\s+vessel|this\s+relief|this\s+engraving|this\s+painting|this\s+tablet|this\s+altar|this\s+stone|this\s+fresco|this\s+manuscript|this\s+clay|this\s+barrel|this\s+bull|this\s+helmet|this\s+comb|this\s+statue|notice\s+how|see\s+how|compare\s+our\s+three|compare\s+these|like\s+this)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }

    if (GRAPHIC_FIXES[lid] && Array.isArray(lesson.graphics)) {
      for (const [gIdxStr, gFix] of Object.entries(GRAPHIC_FIXES[lid])) {
        lesson.graphics[Number(gIdxStr)] = gFix;
      }
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb): KT1 (lIdx 0..2) & KT3 (lIdx 6..8)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb): KT2 (lIdx 3..5) & KT4 (lIdx 9..11)
    const useCastA = lIdx < 3 || (lIdx >= 6 && lIdx < 9);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const imgOverrides = BEAT_IMAGE_OVERRIDES[lid] || {};

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyPersiaPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }
      if (/\d/.test(ttsText) || /\b(undefined|null|NaN)\b/.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: invalid/unexpanded token in ttsText -> "${ttsText}"`);
      }

      const ov = imgOverrides[bIdx] || {};
      const nextBeat = {
        ...b,
        ...ov,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label/digit violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 OCR Persian Empire 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(12)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
    if (ls.readingAge > 14.5) {
      badBeats.push(`${l.lessonId}: lesson RA=${ls.readingAge} (>14.5)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Readability/sentence violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 120-beat OCR Persian Empire Cinema JSON (Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
