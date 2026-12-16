#!/usr/bin/env node
/**
 * scripts/patch_aqa_health_people_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/aqa_health_people.json` (16 lessons, 160 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - Per-lesson & unit-wide avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - 0 camera-only deictics (works 100% phone-in-pocket AND on screen)
 *   - 0 spoken "Source A-F" labels, 0 jingles, 0 banned meta/school terms
 *   - Headline stats on graphics[] aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
 *   - Rotating Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7) & Part 4 (12..15)
 *   - Clean ttsText via expandBritishDatesForSpeech + Health & Medicine phonetics & British number words
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_health_people.json');

// ---------------------------------------------------------------------------
// 1. Readability & Audit Helpers (mirrors audit_cinema_v3_clarity.cjs)
// ---------------------------------------------------------------------------
function stripTags(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentenceWords = (s) => s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || [];
  const sents = clean.split(/[.!?]+/).map((s) => s.trim()).filter((s) => sentenceWords(s).length >= 2);
  const words = clean.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  let syls = 0;
  for (const w of words) syls += countSyllables(w);
  const wps = words.length / Math.max(1, sents.length);
  const spw = syls / Math.max(1, words.length);
  const fkGrade = 0.39 * wps + 11.8 * spw - 15.59;
  let maxSentWords = 0;
  let longSentExample = '';
  for (const s of sents) {
    const c = sentenceWords(s).length;
    if (c > maxSentWords) {
      maxSentWords = c;
      longSentExample = s;
    }
  }
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    longSentExample,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

const DEICTIC_RE =
  /\b(zoom\s+(?:in|onto|down|right|straight|into|out)|move\s+(?:in|close|closely|straight)|look\s+(?:at|closely|right|how|inside|along|back|into|across)|focus\s+(?:on|right)|notice\s+(?:how|the)|trace\s+those|follow\s+the\s+coloured|read\s+that\s+painted|peer\s+(?:into|inside)|inspect\s+this|standing\s+here|pull\s+back|step\s+back|glance\s+(?:at|toward)|shown\s+here|seen\s+here|here\s+on|right\s+here|on\s+the\s+right|on\s+the\s+left|top[\s-]right|top[\s-]left|bottom[\s-]right|bottom[\s-]left|lower\s+left|lower\s+right|upper\s+corner|in\s+the\s+corners|left\s+side|right\s+side|put\s+those\s+three|place\s+all\s+three|line\s+up\s+all\s+three|this\s+(?:poster|photo|photograph|picture|image|plate|folio|woodcut|engraving|print|scene|bottle|map|diagram|manuscript|chart|dish|flask|roll|sheet)|these\s+three\s+(?:images|panels|scenes|worlds)|those\s+three\s+(?:images|panels|scenes|worlds))\b/i;

const SCHOOL_TOKEN = ['meon', 'cross'].join('');
const BANNED_RE = new RegExp(
  `\\b(${SCHOOL_TOKEN}|gcse\\s*pod|gcsepod|teacher|mark\\s+scheme|exam\\s+board|syllabus|grade\\s+[89]|examiner|revision\\s+hub|hinge\\s+question|section\\s+a|\\d+-mark|\\d+\\s+marks?)\\b`,
  'i',
);
const SOURCE_SPOKEN_RE = /\bSource\s+[A-F]\b/i;

// ---------------------------------------------------------------------------
// 2. Spoken British English & Health/Medicine Phonetics Normalizer
// ---------------------------------------------------------------------------
const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function under1000(n) {
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const r = n % 10;
    return r ? `${TENS[t]}-${ONES[r]}` : TENS[t];
  }
  const h = Math.floor(n / 100);
  const r = n % 100;
  return r ? `${ONES[h]} hundred and ${under1000(r)}` : `${ONES[h]} hundred`;
}

function numberToBritishWords(num) {
  if (num === 0) return 'zero';
  if (num < 0) return `minus ${numberToBritishWords(-num)}`;
  if (num >= 1000000000) {
    const b = Math.floor(num / 1000000000);
    const r = num % 1000000000;
    return r ? `${under1000(b)} billion ${numberToBritishWords(r)}` : `${under1000(b)} billion`;
  }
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

function yearToSpoken(yStr) {
  const y = Number(yStr);
  if (y === 1000) return 'one thousand';
  if (y === 1100) return 'eleven hundred';
  if (y === 1200) return 'twelve hundred';
  if (y === 1300) return 'thirteen hundred';
  if (y === 1400) return 'fourteen hundred';
  if (y === 1500) return 'fifteen hundred';
  if (y === 1600) return 'sixteen hundred';
  if (y === 1700) return 'seventeen hundred';
  if (y === 1800) return 'eighteen hundred';
  if (y === 1900) return 'nineteen hundred';
  if (y === 2000) return 'two thousand';
  if (y >= 2001 && y <= 2009) return `two thousand and ${ONES[y - 2000]}`;
  if (y >= 2010 && y <= 2099) return `twenty ${under1000(y - 2000)}`;
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

function applyHealthPhonetics(raw) {
  let t = String(raw || '').trim();

  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs, Roman numerals & Latin editions
  t = t
    .replace(/\bKing Edward III\b|\bEdward III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bKing Charles II\b|\bCharles II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bKing Charles I\b|\bCharles I\b/g, (m) => m.replace(/\bI$/, 'the First'))
    .replace(/\bKing Henry VIII\b|\bHenry VIII\b/g, (m) => m.replace('VIII', 'the Eighth'))
    .replace(/\bKing George III\b|\bGeorge III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bTable IX\b/g, 'Table Nine')
    .replace(/\bCase XVII\b/g, 'Case Seventeen');

  // Circa dates & ranges before date normalizer
  t = t
    .replace(/\bc\.?\s*(1[0-9]{3})[–-](1[0-9]{3})\b/gi, (_, y1, y2) => `circa ${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\bc\.?\s*(1[0-9]{3})[–-]present\b/gi, (_, y1) => `circa ${yearToSpoken(y1)} to the present`)
    .replace(/\bc\.?\s*(1[0-9]{3})\b/gi, (_, y1) => `circa ${yearToSpoken(y1)}`);

  // British spoken dates (e.g. "14 May 1796" -> "the fourteenth of May 1796")
  t = expandBritishDatesForSpeech(t);

  // Special technical compounds & decimal figures
  t = t
    .replace(/\b1,300\b/g, 'thirteen hundred')
    .replace(/\b1,100\b/g, 'eleven hundred')
    .replace(/\bSalvarsan\s+606\b/gi, 'Salvarsan six oh six')
    .replace(/\bPhotograph\s+51\b/gi, 'Photograph fifty-one')
    .replace(/\b2\.3\s+million\b/gi, 'two point three million')
    .replace(/\b1\.5\s+million\b/gi, 'one point five million')
    .replace(/\b1\.5\s+to\s+2\s+million\b/gi, 'one point five to two million')
    .replace(/\b3D\b/g, 'three-D')
    .replace(/\bDr\.?\s+/g, 'Doctor ')
    .replace(/\bSt\.?\s+(?=[A-Z])/g, 'Saint ');

  // Decades first (1530s, 1700s, 1840s, 1890s, 1980s) so 4-digit decades never hit the shillings rule
  t = t.replace(/\b(1[0-9]|20)(\d0)s\b/g, (_, cen, dec) => {
    const decWords = {
      '00': 'hundreds', '10': 'tens', '20': 'twenties', '30': 'thirties', '40': 'forties',
      '50': 'fifties', '60': 'sixties', '70': 'seventies', '80': 'eighties', '90': 'nineties',
    };
    return `${numberToBritishWords(Number(cen))} ${decWords[dec] || `${dec}s`}`;
  });

  // Pre-1971 British currency (shillings / pence)
  t = t
    .replace(/\b9d\b/g, 'ninepence')
    .replace(/\b4d\b/g, 'fourpence')
    .replace(/\b3d\b/g, 'threepence')
    .replace(/\b2d\b/g, 'twopence')
    .replace(/\b([1-9]|1[0-9])s\b/g, (_, n) => `${numberToBritishWords(Number(n))} shillings`)
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*billion/gi, (_, n) => `${numberToBritishWords(Number(n))} billion pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/\$(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million dollars`);

  // Percentages (ranges, arrows & standalone %)
  t = t
    .replace(/\b(\d+)[–-](\d+)%/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)%\s*(?:→|to)\s*(\d+)%/gi, (_, a, b) => `${numberToBritishWords(Number(a))} per cent to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year ranges & numeric ranges
  t = t
    .replace(/\b(1[0-9]{3}|20[0-9]{2})[–-](1[0-9]{3}|20[0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-9]{3}|20[0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => {
      const cen = y1.slice(0, 2);
      return `${yearToSpoken(y1)} to ${yearToSpoken(cen + y2End)}`;
    })
    .replace(/\b(\d{1,3})[–-](\d{1,3})\b/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))}`);

  // Medical, historical & foreign pronunciation polish
  const pairs = [
    [/\bBC\b/g, 'B C'],
    [/\bAD\b/g, 'A D'],
    [/\bTB\b/g, 'T B'],
    [/\bPietro da Montagnana(['’]s)?\b/gi, (_, p) => `Pee-et-ro da Mon-tan-yah-na${p ? "'s" : ''}`],
    [/\bGalen(['’]s)?\b/g, (_, p) => `Gay-len${p ? "'s" : ''}`],
    [/\bGalenic\b/g, 'Gay-len-ik'],
    [/\bAvicenna(['’]s)?\b/gi, (_, p) => `Av-ih-senna${p ? "'s" : ''}`],
    [/\bRhazes(['’]s)?\b/gi, (_, p) => `Rah-zees${p ? "'s" : ''}`],
    [/\bAbulcasis(['’]s)?\b/gi, (_, p) => `Ah-bul-kay-sis${p ? "'s" : ''}`],
    [/\bAl-Tasrif\b/gi, 'Al-Tas-reef'],
    [/\bbimaristan\b/gi, 'bee-mah-riss-tan'],
    [/\bCórdoba\b/gi, 'Kor-do-buh'],
    [/\bChirurgia\b/gi, 'Kee-rur-jee-uh'],
    [/\bFasciculus Medicinae\b/gi, 'Fa-sik-yoo-lus Med-ee-chee-ny'],
    [/\bHôtel-Dieu\b/gi, 'Oh-tel Dyuh'],
    [/\brere-dorters\b/gi, 'rear-dor-ters'],
    [/\btheriac\b/gi, 'ther-eye-ak'],
    [/\bDe Humani Corporis Fabrica\b/gi, 'Day Hoo-mah-nee Kor-por-is Fab-ree-kuh'],
    [/\bFabrica\b/gi, 'Fab-ree-kuh'],
    [/\bVesalius(['’]s)?\b/gi, (_, p) => `Veh-say-lee-us${p ? "'s" : ''}`],
    [/\bAmbroise Paré(['’]s)?\b/gi, (_, p) => `Am-bwaz Pah-ray${p ? "'s" : ''}`],
    [/\bParé(['’]s)?\b/gi, (_, p) => `Pah-ray${p ? "'s" : ''}`],
    [/\bDe Motu Cordis\b/gi, 'Day Moh-too Kor-diss'],
    [/\bMalpighi(['’]s)?\b/gi, (_, p) => `Mal-pee-gee${p ? "'s" : ''}`],
    [/\bcinchona\b/gi, 'sin-koh-nuh'],
    [/\bvacca\b/gi, 'vak-uh'],
    [/\bPasteur(['’]s)?\b/gi, (_, p) => `Pas-ter${p ? "'s" : ''}`],
    [/\bKoch(['’]s)?\b/gi, (_, p) => `Kokh${p ? "'s" : ''}`],
    [/\bbacilli\b/gi, 'ba-sil-eye'],
    [/\bEhrlich(['’]s)?\b/gi, (_, p) => `Air-likh${p ? "'s" : ''}`],
    [/\bSahachiro Hata\b/gi, 'Sa-ha-chee-ro Ha-ta'],
    [/\blaissez-faire\b/gi, 'lay-say fair'],
    [/\bBazalgette(['’]s)?\b/gi, (_, p) => `Baz-ul-jet${p ? "'s" : ''}`],
    [/\bStygian\b/gi, 'Stij-ee-an'],
    [/\bScrofula\b/gi, 'Skrof-yoo-lah'],
    [/\bPenicillium notatum\b/gi, 'Pen-i-sil-ee-um no-tah-tum'],
    [/\bStaphylococcus\b/gi, 'Staf-i-lo-kok-us'],
    [/\bProntosil\b/gi, 'Pron-to-sil'],
    [/\bstreptomycin\b/gi, 'strep-to-my-sin'],
    [/\bthalidomide\b/gi, 'tha-lid-o-mide'],
    [/\bRöntgen(['’]s)?\b/gi, (_, p) => `Runt-gen${p ? "'s" : ''}`],
    [/\bcyclosporine\b/gi, 'sy-klo-spor-een'],
    [/\bCambrai\b/gi, 'Kam-bray'],
    [/\bCraiglockhart\b/gi, 'Kraig-lok-hart'],
    [/\bSeebohm Rowntree(['’]s)?\b/gi, (_, p) => `See-bom Rown-tree${p ? "'s" : ''}`],
    [/\bRowntree(['’]s)?\b/gi, (_, p) => `Rown-tree${p ? "'s" : ''}`],
    [/\bAneurin Bevan(['’]s)?\b/gi, (_, p) => `Uh-nye-rin Bev-an${p ? "'s" : ''}`],
    [/\bBevan(['’]s)?\b/gi, (_, p) => `Bev-an${p ? "'s" : ''}`],
    [/\bThames\b/g, 'Temz'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bGPs\b/g, 'G Ps'],
    [/\bGP\b/g, 'G P'],
    [/\bNHS\b/g, 'N H S'],
    [/\bBMA\b/g, 'B M A'],
    [/\bMRSA\b/g, 'M R S A'],
    [/\bABO\b/g, 'A B O'],
    [/\bDNA\b/g, 'D N A'],
    [/\bCT\b/g, 'C T'],
    [/\bMRI\b/g, 'M R I'],
    [/\bEMI\b/g, 'E M I'],
    [/\bRAF\b/g, 'R A F'],
    [/\bUS\b/g, 'U S'],
    [/\bAIDS\b/g, 'Aids'],
    [/\bCOVID\b|\bCovid\b/g, 'Covid'],
    [/\bWWI\b/g, 'First World War'],
    [/\bWWII\b/g, 'Second World War'],
  ];

  for (const [re, rep] of pairs) t = t.replace(re, rep);

  // Hyphenated number-word compounds (e.g. "21-shade", "11-year-old", "40-day", "1,000-year")
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`);
  t = t.replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Ordinals: 1st..99th
  const ordMap = {
    1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
    6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
    11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
    16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth',
    20: 'twentieth', 21: 'twenty-first',
  };
  t = t.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (_, num) => ordMap[Number(num)] || `${numberToBritishWords(Number(num))}th`);



  // Comma-formatted numbers (e.g. 68,596 -> sixty-eight thousand, five hundred and ninety-six)
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))));

  // Years 1000..2099
  t = t.replace(/\b(1[0-9]{3}|20[0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining integers 1..999
  t = t.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  return t
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// 3. Cover HookSub & Visual Focus Fixes (verified via read_file inspection)
// ---------------------------------------------------------------------------
const COVER_HOOK_SUBS = {
  lesson_4: 'Press Play to explore Josse Lieferinxe’s 1497 plague painting as two historians trace arrival, beliefs, panic, and aftermath.',
  lesson_11: 'Press Play to explore William Heath’s 1828 satire as two historians trace slums, laissez-faire, Chadwick, and Soho’s Broad Street pump.',
  lesson_13: 'Press Play to explore Alexander Fleming’s 1928 Petri dish as two historians trace Oxford trials, D-Day mass production, and superbugs.',
};

const B1_FOCUS_FIXES = {
  lesson_6: { originX: 80, originY: 22 },
  lesson_9: { originX: 42, originY: 45 },
  lesson_15: { originX: 70, originY: 52 },
  lesson_16: { originX: 28, originY: 48 },
};

// ---------------------------------------------------------------------------
// 4. Rewritten 160 Cinema v3 Spoken-Clarity Beats (16 Lessons × 10 Beats)
// ---------------------------------------------------------------------------
const BEATS_BY_LESSON = {
  lesson_1: [
    'Between 1000 and 1500, a doctor sat beneath Greek and Roman books. Why did those old ideas rule British care for five centuries?',
    'High above Pietro da Montagnana’s desk sit books by Aristotle, Hippocrates, Galen, Avicenna, and Rhazes. <short pause> Below, sick patients wait with urine baskets, because doctors trusted old texts over hands-on checks.',
    'For ordinary villagers, Christian faith came first. Beneath Doom paintings showing Christ judging souls, priests taught that God sent illness for sin. <short pause> Sick people prayed, fasted, and walked to shrines.',
    'Trained doctors linked faith with astrology across twelve zodiac signs. Aries ruled the head, while Cancer gripped the chest. <short pause> Doctors checked star charts before cutting a vein or mixing herbs.',
    'Beside star charts stood Greek doctor Hippocrates around 400 BC. He urged close bedside checks and blamed illness on Four Humours: blood, phlegm, yellow bile, and black bile. <short pause> Doctors matched flasks to twenty-one-shade wheels.',
    'Roman doctor Claudius Galen built his Theory of Opposites, treating cold phlegm with hot pepper. Galen’s books ruled for 1,300 years because he praised one Creator. <short pause> Monks copied his work, while crowds also feared bad air, or miasma.',
    'After seven years studying Galen, England’s few costly doctors ordered harsh cures. <short pause> Barber-surgeons drained blood into bowls, used leeches, or gave fierce purges and seventy-part theriac, weakening patients further.',
    'Three beliefs locked tightly together. Faith tied illness to sin. Four Humours made urine wheels logical, and Vein Man charts guided bleeding. <short pause> Together, they explained every fever without germs.',
    'Why did Hippocrates and Galen rule for five centuries? The Church ran schools and monks copied approved texts by hand. <short pause> Rare dissections read Galen aloud instead of testing his claims.',
    'Faith, awe of old texts, and strict Church rule reinforced each other. <short pause> Without printing presses or live tests, questioning Galen risked heresy — leaving theory still until 1500.',
  ],
  lesson_2: [
    'Medieval surgeons stitched wounds by candlelight across Britain and Córdoba. How far did Islamic scholars and local surgeons beat surgical dangers?',
    'A hooded surgeon probes a kneeling boy’s skull, wipes the cut, and pours soothing balm. <short pause> Medieval surgeons had real skill. Yet pain, blood loss, and sepsis made deep cuts deadly.',
    'While Europe lost Greek books, Islamic caliphs built clean bimaristan teaching hospitals. <short pause> Rhazes told smallpox from measles and questioned Galen. Meanwhile, Avicenna’s million-word Canon of Medicine listed 760 drugs.',
    'In Córdoba, Abulcasis wrote Al-Tasrif, drawing over 200 tools. He also used catgut stitches and silk ties. <short pause> Trade and the Crusades brought Latin texts straight to schools like Oxford.',
    'In Britain, barber-surgeons set bones, drew arrows using Wound Man charts, and washed cuts with wine. <short pause> Yet hot cautery irons burned flesh to stop bleeding, while opium sponges risked overdoses.',
    'War veteran John of Arderne stood above ordinary barbers. His 1376 manual Practica showed custom probes for anal fistulas. <short pause> With hemlock-and-opium salve instead of hot irons, over half his patients lived.',
    'Away from battle, town apothecaries sold cheap herbal syrups. Village mothers, wise women, and midwives gave daily care. <short pause> Honey, willow bark, and garlic salves healed gently without risky bleeding.',
    'Three medical worlds overlapped across medieval Britain. Islamic scholars saved books and built tools. Master surgeons like Arderne refined wound care. <short pause> Apothecaries, wise women, and midwives treated nine in ten families.',
    'Weighing medieval surgery fairly, healers were far more skilled than myth claims. They mended skulls, set bones, and cut fistulas cleanly. <short pause> Yet deep surgery waited for safe sleep drugs and germ proof.',
    'War and Islamic learning both drove real skill. Charity built Islamic hospitals, and Crusades brought Arabic books west. <short pause> Constant war trained surgeons like Arderne despite three unbroken surgical walls.',
  ],
  lesson_3: [
    'Canterbury, 1165. Coloured plans mapped fresh-water pipes beneath abbey cloisters. Why were medieval monasteries much cleaner than English towns?',
    'Lead pipes carried filtered spring water straight to abbey kitchens, sickrooms, and wash-basins. <short pause> Separate drains flushed waste out from communal latrines, giving monks clean water rare in any street.',
    'The Christian Church shaped health two ways. Monks hand-copied Greek and Arabic texts, built schools, and ran over 1,100 hospitals. <short pause> Yet leaders barred live cutting and jailed Roger Bacon for urging tests.',
    'Church hospitals like St Bartholomew’s in London gave warm beds, clean sheets, and seven daily Masses — care, not cure. <short pause> Staff turned away fevers and kept lepers outside town walls.',
    'Why did abbeys outshine towns? Rich estates hired builders for stone water towers like Prior Wibert’s at Canterbury. <short pause> Beside fast rural streams, monks drew clean water upstream and washed daily.',
    'Inside walled towns like London and York, timber homes packed tight. Butchers dumped blood in lanes while cesspits leaked into wells. <short pause> Councils built conduits and hired rakers and night gong farmers.',
    'English kings acted too. In 1349, King Edward III ordered London cleared, and the 1388 Statute of Cambridge fined river dumping. <short pause> Without taxes or full-time inspectors, clean-ups soon faded.',
    'Monasteries, towns, and hospitals formed a sharp gap. Abbeys paired estate wealth with strict washing rules. Towns fought fast growth on tiny budgets. Meanwhile, hospitals gave warmth and prayer rather than cures.',
    'Monasteries stayed cleaner because four strong gains worked together. Abbeys held rural river sites, small ordered groups, strict washing rules, and rich lands that paid for lead pipes.',
    'Town councils were not totally blind to filth. They hired street rakers and passed royal laws. <short pause> Yet lacking taxes, inspectors, or germ proof, leaking cesspits kept fouling wells.',
  ],
  lesson_4: [
    'Dorset, June 1348. Plague ships reached English shores. Why were medieval Britons powerless against the Black Death, and how did it change life?',
    'A gravedigger drops beside a shrouded corpse, clutching a swollen lump at his neck. <short pause> Above, priests pray to Saint Sebastian, showing deep dread and total trust in God.',
    'French trade ships docked at Melcombe Regis in June 1348, carrying flea-ridden black rats. <short pause> Victims got high fevers, dark blotches, and apple-sized buboes, dying within three to five days.',
    'Bishops blamed sin, while Paris scholars blamed Saturn, Jupiter, and Mars aligning in March 1345. <short pause> Doctors blamed foul miasma poisoning Four Humours, never guessing rat fleas or germs.',
    'To calm God’s wrath, priests led fasts and barefoot relic marches. <short pause> Flagellants whipped bare backs with iron-studded straps. Sadly, huge crowds spread deadly lung plague even faster.',
    'Doctors held spiced sponges to noses, lit smoky fires, bled victims, and pressed plucked hens onto buboes. <short pause> Only 40-day quarantine — shutting sick homes and holding ships — slowed spread.',
    'By 1350, around 30% to 40% of Britons lay dead in mass pits with simple lead crosses. <short pause> Sharp labour shortages drove up pay, weakening serfdom and sparking the 1381 Peasants’ Revolt.',
    'Three acts marked the crisis. Flagellants whipped themselves along roads. Posies fought bad smells while quarantine locked homes. Vast death tolls shook England and led to the 1388 Statute of Cambridge.',
    'Why were medieval Britons powerless in 1348? People fought hard to save lives. Yet every trusted claim — God’s wrath, stars, miasma, and humours — missed rats, fleas, and bacteria.',
    'The Black Death left a striking twist. It lifted peasant wages and sparked early quarantine and clean-up laws. <short pause> Even so, medical beliefs stood still for three hundred more years.',
  ],
  lesson_5: [
    'Padua, 1543. A young professor stepped down from his high chair to cut himself. Why did Renaissance science change knowledge faster than cures?',
    'Surrounded by crowding students, Andreas Vesalius opens a human body at the central table himself. <short pause> A small monkey and dog in the hall mock Galen’s animal mistakes.',
    'Two engines drove change. Gutenberg’s printing press spread sharp plates beyond Church control. <short pause> Later, London’s 1660 Royal Society urged tests — "take nobody’s word for it" — and printed Robert Hooke’s microscope work.',
    'Cutting bodies at Padua, Vesalius hired artists to draw true muscle layers. <short pause> His 1543 book Fabrica fixed over 300 Galenic errors, proving the jaw is one bone and the heart wall solid.',
    'War and chance shaped French surgeon Ambroise Paré. Out of hot oil at Turin in 1536, he mixed egg yolks and rose oil that healed calmly. <short pause> He also tied veins with silk and built iron limbs.',
    'English doctor William Harvey crushed Galen’s blood rules. Guided by water pumps, he watched lizard hearts and tested vein valves. <short pause> In 1628, De Motu Cordis proved the heart pumped one closed loop.',
    'Yet everyday cures still lagged. Critics called Harvey "crack-brained," and tiny links stayed unseen until Marcello Malpighi’s 1661 microscope drawings. <short pause> Doctors still bled dying King Charles II in 1685.',
    'Three Renaissance pioneers broke old rules. Vesalius mapped human bones. Paré ended hot oil and burning irons, though unwashed silk held germs. Then Harvey proved one-way blood flow.',
    'Renaissance breakthroughs changed knowledge faster than cures for one clear reason. Cut bones and pumping blood could be seen by eyes. <short pause> Invisible germs stayed hidden for two more centuries.',
    'At first, ordinary patients still faced bleeding and purging. <short pause> In time, printing presses, the Royal Society, and brave pioneers proved testing beat blind faith in Galen.',
  ],
  lesson_6: [
    'London, summer 1665. Plague struck Britain’s capital again. How much had everyday care and hospitals really changed since 1348?',
    'Past Old Saint Paul’s, crammed boats row down the Thames as rich Londoners flee the Great Plague. <short pause> Back in town alleys, searchers tally dead bodies and dig mass pits.',
    'Sickrooms mixed bleeding and Nicholas Culpeper’s herbs with global imports like Peruvian cinchona bark, which cured malaria. <short pause> Doctor Thomas Sydenham watched bedside signs and urged fresh air for smallpox.',
    'With zero laws policing drugs, quacks boomed at fairs and in papers. <short pause> Cure-alls like Daffy’s Elixir hid strong drink and opium to dull pain while mercury poisoned desperate buyers.',
    'When the 1665 Great Plague killed up to 100,000 Londoners, ideas of cause barely moved from 1348. <short pause> People still blamed God and bad air. Yet beak-masked doctors wore waxed coats that blocked some fleas.',
    'City rules grew far stricter than in 1348. London’s 1665 Bill of Mortality listed 68,596 plague deaths, and guards locked sick homes 40 days. <short pause> Sadly, killing 40,000 dogs and 200,000 cats helped rats spread.',
    'Hospitals changed sharply after Henry VIII shut abbeys in the 1530s. <short pause> By the 1700s, donors built Guy’s, St George’s, and Thomas Coram’s Foundling Hospital — hiring doctors to cure patients and teach.',
    'Early modern health mixed old habits and new systems. Quacks and miasma fears echoed 1348 guesswork. Yet stricter 1665 quarantine and Georgian wards shifted care from prayer toward real cure.',
    'Weighing 1665 against 1348, beliefs about causes barely changed — crowds still blamed bad air and God’s wrath. <short pause> Yet city tracking grew tighter, and new wards began treating illness scientifically.',
    'World trade brought cinchona bark, charity built Guy’s and Coram’s wards, and mayors enforced firm rules. <short pause> Without germ proof or drug laws, Britons still walked a thin line against quacks.',
  ],
  lesson_7: [
    'London, 1785. A Scottish surgeon was turning Georgian cutting into science. How did John Hunter make British surgery respected?',
    'Top-hatted surgeons hold a glass specimen jar to the light in the Hunterian Museum. <short pause> Surrounded by 14,000 preserved hearts, diseased bones, and skeletons, John Hunter grounded surgery in physical proof.',
    'Doctors had long looked down on surgeons grouped with barbers. <short pause> In 1745, London surgeons split away as the Company of Surgeons, winning an 1800 Royal Charter while trainees walked wards.',
    'After Seven Years’ War service, Hunter joined St George’s Hospital in 1768 and tested every plan first. <short pause> Guided by deer-antler tests in 1785, he tied a coachman’s thigh artery instead of amputating — saving his leg.',
    'Hands-on cutting drove skill, yet law only supplied executed killers’ bodies. <short pause> Schools secretly paid grave-robbers nicknamed "resurrection men" for fresh corpses until Parliament passed the 1832 Anatomy Act.',
    'Elected to the Royal Society and Surgeon to King George III, Hunter trained hundreds of pupils. <short pause> He urged young Edward Jenner: "Why think? Why not try the experiment?"',
    'Yet Georgian cutting stayed brutal. Without sleep drugs, surgeons raced through limb cuts in seconds. Dirty coats spread sepsis killing up to 50% of ward cases. <short pause> Formal schools also barred women.',
    'Three truths mark 1700s surgery. Charters raised surgeons’ rank, and Hunter’s 14,000 jars built sound science. <short pause> Yet William Hogarth’s grim carving print shows how harsh and dirty operations stayed.',
    'Measuring John Hunter’s impact, he turned surgery into a trusted science through anatomy, proof, and live tests. <short pause> Surgeons stood equal to doctors at last, though pain and sepsis awaited Victorian cures.',
    'War service, new colleges, and one driven pioneer remade British surgery. <short pause> Hunter’s English books and his challenge to Edward Jenner built the direct bridge to vaccines and modern care.',
  ],
  lesson_8: [
    'Gloucestershire, May 1796. Country doctor Edward Jenner scratched cowpox onto a boy’s arm. Why did his vaccine face backlash before saving millions?',
    'With a gentle lancet tip, Jenner places mild cowpox from milkmaid Sarah Nelmes onto eight-year-old James Phipps. <short pause> Six weeks later on 1 July 1796, live smallpox left the boy completely safe.',
    'Smallpox killed around 30% of victims. In 1721, Lady Mary Wortley Montagu brought Turkish variolation — scratching live smallpox into arms. <short pause> Yet variolation cost lots, killed one in 50 cases, and sparked outbreaks.',
    'Trained by John Hunter, Jenner tested milkmaid claims across 23 cases, including his baby son. <short pause> Printing his Inquiry in 1798, he named the method vaccination from vacca, Latin for cow.',
    'Backlash struck fast. James Gillray’s 1802 print mocked fears of sprouting cows, while greedy variolators guarded rich fees. <short pause> Without Germ Theory, Jenner could not explain why it worked, and dirty lancets spoiled batches.',
    'Falling deaths slowly won trust. Parliament gave Jenner £30,000, and the 1803 Jennerian Society treated 12,000 poor Londoners free. <short pause> After a deadly wave, the 1840 Act banned variolation and funded free infant jabs.',
    'When parents still hung back, the compulsory 1853 Vaccination Act cracked laissez-faire despite Anti-Vaccination protests. <short pause> Once 1871 officers enforced fines, British smallpox fell fast, aiding global eradication in 1980.',
    'Prevention changed in three steps. Risky variolation yielded to Jenner’s 1798 proof. Fierce satire and lost fees slowed uptake. <short pause> Finally, state laws turned one doctor’s test into nationwide protection.',
    'Weighing Jenner’s feat, vaccination saved millions yet stood alone for seventy years. <short pause> Without scopes or germ proof, doctors could not copy his trick against cholera or TB.',
    'Above all, Jenner’s story proves two factors had to join. <short pause> Careful tests found the vaccine, yet state grants and the 1853 and 1871 laws beat backlash and saved Britain’s children.',
  ],
  lesson_9: [
    'Glasgow and Edinburgh, 1847 to 1882. Operating rooms grew quiet at last. Why did painless surgery turn deadlier until Joseph Lister?',
    'A helper holds chloroform over the sleeping patient’s face while Joseph Lister’s brass sprayer sends out carbolic mist. <short pause> Germ-killing steam bathes the open wound and every surgeon’s hands.',
    'In 1800, Scottish surgeon Robert Liston cut through limbs in thirty seconds while patients screamed. In December 1846, he tested ether in London. <short pause> Yet ether burned lungs, caused vomiting, and risked fires.',
    'In 1847, James Simpson found smoother chloroform. After Hannah Greener died in 1848, John Snow’s inhaler and Queen Victoria’s 1853 birth won trust. <short pause> Yet deeper painless cuts with dirty hands sparked the Black Period.',
    'Reading Louis Pasteur’s Germ Theory, Glasgow surgeon Joseph Lister saw microbes rotted wounds like sour beer. <short pause> In 1865, carbolic dressings saved boy Jamie Greenlees’s leg, cutting ward deaths from 46% to 15%.',
    'Printing results in The Lancet, Lister still faced stiff backlash. Carbolic mist cracked skin, stung eyes, and slowed brisk surgeons. <short pause> Even Simpson doubted germs until Robert Koch proved wound sepsis in 1878.',
    'By the 1890s, chemical mist became germ-free aseptic surgery — 1886 steam boilers cleaned tools and 1889 brought thin rubber gloves. <short pause> Florence Nightingale’s nurses and woman doctor Elizabeth Garrett Anderson raised ward care.',
    'Three steps remade Victorian surgery in fifty years. Chloroform ended pain. Lister’s carbolic acid attacked wound germs. <short pause> Finally, steam-clean theatres and airy pavilion wards kept bacteria out.',
    'Weighing fifty years of change, painless chloroform first raised deaths because surgeons cut deeper with dirty hands and coats. <short pause> Only when Lister applied Germ Theory did surgery grow truly safe.',
    'By 1900, pain and sepsis were beaten, leaving blood loss until 1901 blood groups. <short pause> Science, journals like The Lancet, and bold pioneers rebuilt operating rooms for good.',
  ],
  lesson_10: [
    'Paris, 1861. Chemist Louis Pasteur bent over a brass microscope in his lab. Why was Germ Theory medicine’s greatest turning point?',
    'Beside glass flasks and jars, Pasteur proved rotting broth did not magically spawn living germs. <short pause> Instead, tiny microbes floating in air caused decay — unlocking the real cause of infectious illness.',
    'Asked by French brewers about sour beer, Pasteur boiled broth inside curved swan-neck flasks. <short pause> Sealed necks trapped dust so broth stayed clear. Snapped necks let airborne germs rot it fast.',
    'Backed by German state grants and rivalry with France, Robert Koch hunted exact germs. <short pause> Using solid agar and dyes, he found four killers: anthrax in 1876, sepsis in 1878, TB in 1882, and cholera in 1883.',
    'Koch’s curved cholera germs finally proved John Snow’s water claim decades late. <short pause> Using Koch’s Petri dishes, dyes, and photos, teams worldwide soon spotted typhoid, diphtheria, and lockjaw germs.',
    'In 1879, chance struck Pasteur’s lab when stale chicken-cholera germs saved hens, yielding anthrax and 1885 rabies shots. <short pause> In Britain, John Tyndall beat sceptic Henry Bastian, clearing the path for 1896 typhoid shots.',
    'Vaccines blocked illness, yet doctors still needed drugs to kill germs inside blood. <short pause> After 605 failures, Paul Ehrlich and Japanese scientist Sahachiro Hata found Salvarsan 606 in 1909 — curing syphilis cleanly.',
    'Three linked leaps rebuilt medicine in fifty years. Pasteur proved germs caused illness and built vaccines. Koch stained and found exact germs. <short pause> Ehrlich proved chemicals could hunt specific microbes inside patients.',
    'Measuring Germ Theory’s impact, 1861 stands as medicine’s greatest turning point. <short pause> It swept away two thousand years of humours and miasma, reshaping surgery, town drains, and vaccines.',
    'Better lenses, dyes, chance, and national rivalry drove every step. <short pause> Still, by 1910 spotting a germ rarely meant a safe cure — arsenic held risks, and antibiotics waited ahead.',
  ],
  lesson_11: [
    'London, 1828 to 1854. Fast-growing factory cities faced deadly waves of cholera. Why did Victorian leaders resist cleaning slums?',
    'In William Heath’s 1828 print, a shocked lady drops her teacup as magnified Thames water swarms with monsters. <short pause> Britons knew river water was foul, yet Parliament long refused to force cities to clean up.',
    'Factory growth packed millions into airless back-to-back slums without drains. Twenty homes shared one overflowing privy beside drinking pumps. <short pause> By the 1840s, a Manchester worker lived on average to just seventeen.',
    'In 1831, deadly cholera struck, turning skin blue and killing over 100,000 Britons across three waves. <short pause> Yet MPs clung to laissez-faire — "leave it alone" — as rich voters hated paying taxes for slum sewers.',
    'Edwin Chadwick hit taxpayers in their wallets. Selling over 10,000 copies in 1842, his report proved filth killed earners and raised poor rates. <short pause> Though blaming miasma, his call for piped water was right.',
    'Cholera forced the voluntary 1848 Public Health Act, setting up a Central Board of Health. <short pause> Landlords and water firms — the "Dirty Party" — fought back, and MPs shut the Board in 1854.',
    'When cholera killed 500 Soho residents in 1854, John Snow mapped deaths to Broad Street’s pump and cut its handle. <short pause> His 1855 table showed 315 versus 37 deaths per 10,000 homes, yet leaders clung to miasma.',
    'Three clues explain the stall. Packed slums spread illness fast, and Chadwick’s 1842 data proved the cost. <short pause> Snow’s map and water slides pinned sewage to wells even before Germ Theory.',
    'By 1855, why did Parliament still stall? Three walls locked tight: fierce laissez-faire faith, rich voters hating higher rates, and stubborn trust in miasma over unseen waterborne germs.',
    'Even so, Chadwick and Snow cracked the wall. One hundred and eighty-two towns formed health boards after 1848 — <short pause> and when sewage choked Parliament in 1858, laissez-faire could not last.',
  ],
  lesson_12: [
    'Westminster, July 1858. Summer heat turned the Thames into an open sewer. What forced Britain to end laissez-faire by 1875?',
    'Filthy Father Thames drags three bony figures — Diphtheria, Scrofula, and Cholera — before London while dead beasts float past. <short pause> In July 1858, raw sewage stench drove MPs straight from Parliament.',
    'Michael Faraday warned about Thames filth in 1855, yet MPs ignored 50,000 poor cholera deaths. Then 1858’s Great Stink baked mud outside Westminster. <short pause> Lime curtains failed, and MPs passed £3 million in eighteen days.',
    'Joseph Bazalgette laid 318 million bricks in waterproof cement. His 1,100 miles of street drains fed 83 miles of main tunnels — 1,183 miles total. <short pause> Built twice as wide as asked, they ended London cholera after 1866.',
    'Grand steam pumps at Abbey Mills and Crossness, opened by the Prince of Wales in 1865, lifted waste east. <short pause> Outgoing tides swept sewage safely out to sea, keeping upstream water clean.',
    'Two forces spread reform nationwide. Pasteur’s 1861 Germ Theory proved sewage carried killer germs. <short pause> Then the 1867 Reform Act gave one million urban working men the vote, making clean cities an election pledge.',
    'Prime Minister Disraeli’s compulsory 1875 Public Health Act ended laissez-faire. Every council had to build sewers, pipe water, light streets, clear rubbish, and hire a Medical Officer. <short pause> Slum and pure-food laws passed that year too.',
    'Three leaps locked together cleanly. Bazalgette’s giant embankments proved public building worked. The 1867 vote turned workers’ health into politics. <short pause> Finally, the 1875 Act ended cholera and lifted life toward fifty by 1900.',
    'By 1875, leaders dropped laissez-faire when crisis met new science and wider votes. <short pause> The 1858 Great Stink shocked MPs, Germ Theory convinced doubters, and the 1867 Reform Act gave towns political power.',
    'Compulsory drains made Victorian cities cleaner and safer than ever before. <short pause> Yet clean pipes could not fix low pay or costly doctors’ bills — setting up the Welfare State.',
  ],
  lesson_13: [
    'London, September 1928. A speck of green mould killed germs on an unwashed dish. How did chance, teamwork, and war build penicillin?',
    'A clear germ-free ring circles fuzzy white Penicillium mould where golden Staphylococcus germs vanished. <short pause> Back from holiday at St Mary’s Hospital, Scotsman Alexander Fleming found penicillin — yet ten quiet years followed.',
    'Haunted by First World War wound deaths, Fleming printed his 1929 paper at St Mary’s. <short pause> Yet he was no chemist: unable to make pure stable drug, lacking funds, and skipping animal tests, it sat idle.',
    'In 1938, Oxford’s Howard Florey, Ernst Chain, and Norman Heatley grew mould in milk churns and bedpans. <short pause> Four mice survived lethal germs in May 1940, and Albert Alexander rallied in 1941 until supply ran dry.',
    'With British plants bombed, Florey flew to America in 1941. After Pearl Harbor, $80 million in US loans built deep tanks using Peoria cantaloupe mould. <short pause> By D-Day in June 1944, 2.3 million doses saved wounded troops.',
    'Building on 1932 Prontosil, penicillin sparked a drug boom including streptomycin for TB and child shots. <short pause> After untested thalidomide harmed over 10,000 babies, Britain’s 1968 Medicines Act enforced strict trials.',
    'In his 1945 Nobel speech, Fleming warned of drug resistance. Overuse and half-finished pills bred MRSA superbugs. <short pause> Meanwhile, millions also tried therapies like acupuncture beside proven NHS drugs.',
    'Follow the full antibiotic story. Oxford teamwork turned mould into medicine, and war vats scaled 2.3 million doses for D-Day. <short pause> Today, MRSA superbugs prove Fleming’s 1945 warning still rules hospital wards.',
    'Chance sparked penicillin in 1928, yet chance alone saved nobody for ten years. <short pause> Only Florey, Chain, and Heatley’s skill — scaled by US war loans — turned mould into everyday drugs.',
    'Penicillin shows linked factors at work: chance, pioneers, science, war, and state money acting in turn. <short pause> Today, strict NHS prescribing and 1968 safety laws protect that gift.',
  ],
  lesson_14: [
    'Western Front, 1914 to 1918. Surgeons worked inside timber huts near battle. How did two world wars and new tech change survival?',
    'Under a hanging lamp in a rough Casualty Clearing Station, army surgeons race to treat shrapnel wounds. <short pause> War forced fast progress: the Thomas Splint cut broken-thigh deaths from 80% to 20%.',
    'Using Wilhelm Röntgen’s 1895 X-rays, mobile vans spotted deep shrapnel before cutting. <short pause> With 1901 ABO blood groups and sodium citrate, Oswald Robertson built 1917’s blood bank, while Craiglockhart treated shell shock.',
    'At Sidcup in 1917, Harold Gillies built tubed skin grafts, running 11,000 ops on torn faces. <short pause> In World War Two, Archibald McIndoe used gentle salt baths at East Grinstead to rebuild burned pilots.',
    'In 1953 at Cambridge, Crick and Watson cracked DNA’s double helix using Rosalind Franklin’s Photograph 51. <short pause> By 2003, computers mapped all three billion DNA letters, unlocking gene screening and targeted care.',
    'British engineer Godfrey Hounsfield’s 1971 CT scanner — joined by safe MRI machines — imaged organs in 3D without blind cuts. <short pause> Guided radiotherapy beams also hit tumours while sparing healthy tissue.',
    'After Christiaan Barnard’s 1967 heart transplant, 1980s drug cyclosporine stopped organ rejection. <short pause> Fibre-optic keyhole scopes, lasers, and robot arms shrank cuts, slashing infection and recovery time.',
    'Compare a century of medical leaps. War blood banks and skin grafts healed trauma, and 1953 DNA unlocked gene tests. <short pause> Modern scanners and keyhole robots replaced wide cuts with pinpoint care.',
    'Two world wars acted as fierce drivers, pouring state cash and skill into blood banks, X-rays, and skin grafts. <short pause> Peacetime computing, physics, and genetics then remade hospital scans.',
    'War and tech beat blood loss — surgery’s last ancient killer — and built transplant and keyhole care. <short pause> Yet advanced machines carry steep costs, shaping modern NHS funding debates.',
  ],
  lesson_15: [
    'London, around 1900. Poor men and women queued outside St Marylebone Workhouse. How did poverty surveys and two wars build the Welfare State?',
    'Beneath a brick sign reading Dispensary and Relief Office, ragged Londoners wait for Poor Law aid. <short pause> Around 1900, sick workers lacking fees faced the hated workhouse, as leaders blamed poverty on laziness.',
    'Two surveys smashed that myth. Charles Booth mapped 30% poverty in London, while Seebohm Rowntree found 28% in York under a scientific poverty line. <short pause> Meanwhile, 40% of Boer War recruits failed medicals.',
    'Shocked by poor fitness and Labour rivals, New Liberals acted after 1906. Free School Meals fed 14 million children yearly, and 1907 checks caught illness early. <short pause> In 1909, pensions paid 5s weekly over seventy.',
    'Lloyd George’s 1911 National Insurance Act gave workers "9d for 4d" — sick pay and a free GP. <short pause> Yet it barred wives, children, and hospital ops, leaving 1936 Jarrow marchers unprotected.',
    'World War Two broke old views. When 1.5 million city children left home in 1939, country hosts saw barefoot want and rickets firsthand. <short pause> Fair rationing and free war hospitals proved state care worked.',
    'In December 1942, Sir William Beveridge’s report sold 600,000 copies. Naming Five Giants — Want, Disease, Ignorance, Squalor, and Idleness — <short pause> Beveridge urged cradle-to-grave care and a free NHS, winning Labour’s 1945 landslide.',
    'Britain’s welfare ladder climbed fast across fifty years. Surveys proved structural want, and 1906 to 1911 Liberal Acts protected key groups. <short pause> Then the 1942 Beveridge Report promised universal cradle-to-grave care.',
    'Between 1889 and 1945, laissez-faire fell when hard proof met two wartime shocks. <short pause> Booth and Rowntree proved poverty stemmed from low pay and illness, while Boer War and Blitz trials shifted public views.',
    'The 1906 to 1911 Liberal Acts proved the state could rescue children and elders. <short pause> After six years of war sacrifice, voters chose in 1945 to slay Beveridge’s Five Giants for good.',
  ],
  lesson_16: [
    'Manchester, 5 July 1948. Health Minister Aneurin Bevan walked onto a ward. How did the NHS reshape Britain across a thousand years?',
    'Beside sunlit ward windows at Park Hospital, Aneurin Bevan greets thirteen-year-old Sylvia Beckingham beside Matron and Sister. <short pause> On 5 July 1948, over 2,600 hospitals became free at the point of use for every citizen.',
    'Former Welsh miner Bevan first faced fierce British Medical Association revolt, with 90% of doctors voting no. <short pause> Bevan compromised — granting consultants private beds and keeping GPs independent — winning doctors over.',
    'Demand surged at once. Year one brought 187 million prescriptions and 5 million free spectacles, backed later by Windrush nurses. <short pause> Rising costs forced 1951 to 1952 teeth and glasses fees, making Bevan resign.',
    'Ironically, the NHS became a victim of its success. Life expectancy passed eighty, multiplying dementia and long-term care. <short pause> Pricey MRI scanners and cancer drugs lifted budgets from £437 million toward £180 billion.',
    'Prevention proved cheaper than cure. After Richard Doll linked smoking to cancer in 1950, laws banned tobacco ads and indoor smoking in 2007. <short pause> Britain added the 2018 Sugar Tax, 1987 AIDS leaflets, and 2020 Covid shots.',
    'Across a thousand years, seven factors shaped health. Religion ran medieval care, brave pioneers broke dogmas, and chance plus war sped leaps. <short pause> Science unlocked true cures, while government laws and the NHS spread them.',
    'Three themes sum up modern British health. Free 1948 care ended fear of doctors’ bills. Ageing patients and scanners drove rising costs. <short pause> Public drives against smoking, obesity, and epidemics remain vital.',
    'From 5 July 1948 onward, the National Health Service made hospitals, maternity care, and antibiotics every citizen’s right. <short pause> Within two generations, British life expectancy rose by nearly fifteen years.',
    'Across one whole millennium, no single factor acted alone. <short pause> Chance, war, print, and pioneers sparked ideas, yet science found real cures and state money turned them into health for all.',
  ],
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 16) {
    throw new Error(`Expected 16 lessons in aqa_health_people.json, found ${spec.lessons?.length}`);
  }

  const allErrors = [];
  let totalWordsAll = 0;
  let totalSentsAll = 0;
  let totalSyllsAll = 0;
  let worstMaxSent = 0;
  let maxLessonRa = 0;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!Array.isArray(rewritten) || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: expected ${lesson.beats.length}, got ${rewritten?.length}`);
    }

    if (COVER_HOOK_SUBS[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, hookSub: COVER_HOOK_SUBS[lid] };
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7) & Part 4 (12..15)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx <= 11);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    const lessonTexts = [];

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyHealthPhonetics(text));

      lessonTexts.push(text);

      if (DEICTIC_RE.test(text) || DEICTIC_RE.test(ttsText)) {
        allErrors.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (SOURCE_SPOKEN_RE.test(text) || SOURCE_SPOKEN_RE.test(ttsText)) {
        allErrors.push(`${lid}/b${bIdx}: spoken Source label`);
      }
      if (BANNED_RE.test(text) || BANNED_RE.test(ttsText)) {
        allErrors.push(`${lid}/b${bIdx}: banned token -> "${text}"`);
      }
      const rawDigits = ttsText.match(/\b\d+\b/g);
      if (rawDigits) {
        allErrors.push(`${lid}/b${bIdx}: unexpanded digits in ttsText ${JSON.stringify(rawDigits)} -> "${ttsText}"`);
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
      delete nextBeat.voiceStyle;

      if (bIdx === 1 && B1_FOCUS_FIXES[lid]) {
        Object.assign(nextBeat, B1_FOCUS_FIXES[lid]);
      }

      return nextBeat;
    });

    // Strict headline figure alignment check against graphics[]
    (lesson.graphics || []).forEach((g, gIdx) => {
      const gStr = [g.num, g.top?.num, ...(g.cards || []).map((c) => c.stat || '')].filter(Boolean).join(' ');
      const nums = gStr.match(/\b\d{1,3}(?:,\d{3})+\b/g) || [];
      if (!nums.length) return;
      const spokenJoined = lesson.beats
        .filter((b) => Number(b.graphicIdx) === gIdx)
        .map((b) => stripTags(b.text).toLowerCase())
        .join(' ');
      for (const n of nums) {
        if (!spokenJoined.includes(n.toLowerCase()) && !spokenJoined.includes(n.replace(/,/g, ''))) {
          allErrors.push(`${lid}/g${gIdx}: Missing headline figure "${n}" in beat text`);
        }
      }
    });

    const ls = measureReadability(lessonTexts.join(' '));
    const cleanWords = stripTags(lessonTexts.join(' ')).replace(/[—–]/g, ' ').match(/[A-Za-z][A-Za-z'’-]*/g) || [];
    let lSyl = 0;
    for (const w of cleanWords) lSyl += countSyllables(w);

    totalWordsAll += ls.words;
    totalSentsAll += ls.sents;
    totalSyllsAll += lSyl;
    if (ls.maxSentWords > worstMaxSent) worstMaxSent = ls.maxSentWords;
    if (ls.readingAge > maxLessonRa) maxLessonRa = ls.readingAge;

    if (ls.avgWps > 14.5) allErrors.push(`${lid}: avgWps=${ls.avgWps} (>14.5)`);
    if (ls.maxSentWords > 24) allErrors.push(`${lid}: maxSentWords=${ls.maxSentWords} (>24): "${ls.longSentExample}"`);
    if (ls.readingAge > 14.5) allErrors.push(`${lid}: readingAge=${ls.readingAge} (>14.5)`);

    console.log(
      `  ${lid.padEnd(10)} | ${useCastA ? 'Cast A' : 'Cast B'} | ${String(ls.words).padStart(3)}w | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
  });

  const unitAvgWps = Number((totalWordsAll / Math.max(1, totalSentsAll)).toFixed(1));
  const unitFk = totalWordsAll
    ? 0.39 * (totalWordsAll / totalSentsAll) + 11.8 * (totalSyllsAll / totalWordsAll) - 15.59
    : 0;
  const unitRa = Number((unitFk + 5).toFixed(1));

  console.log('---------------------------------------------------------------------');
  console.log(
    `📊 UNIT TOTAL | 16 lessons | ${totalWordsAll}w | avgWps=${unitAvgWps} | worstMaxSent=${worstMaxSent} | unitRA=${unitRa} (maxLessonRA=${maxLessonRa})`,
  );

  if (allErrors.length) {
    throw new Error(`Cinema v3 validation failed (${allErrors.length} error(s)):\n  - ${allErrors.join('\n  - ')}`);
  }
  if (unitAvgWps > 14.5 || worstMaxSent > 24 || unitRa > 14.5) {
    throw new Error(`Unit readability gate failed: avgWps=${unitAvgWps}, maxSent=${worstMaxSent}, RA=${unitRa}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 160-beat aqa_health_people Cinema JSON (Cast A Part 1 & 3; Cast B Part 2 & 4).');
}

main();
