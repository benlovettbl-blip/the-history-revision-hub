/**
 * HistoryStep Cinema v3 Spoken-Clarity + Rotating Cast A/B + Visual Integrity Patch
 * Unit: edexcel_medicine (Medicine in Britain, c.1250–present, 26 lessons / 260 beats)
 *
 * Usage:
 *   node scripts/patch_edexcel_medicine_cinema.mjs
 *
 * Enforces:
 *   - Per-lesson & unit-wide avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - 0 camera-only deictics (100% phone-in-pocket AND on-screen coherent)
 *   - 0 spoken "Source A-F" labels, 0 jingles, 0 banned meta/school terms
 *   - Strict headline figure sync (--strict-numbers)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1, KT3 & KT5 (lIdx 0..4, 10..14, 20..25)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 & KT4 (lIdx 5..9, 15..19)
 *   - Clean ttsText via expandBritishDatesForSpeech + Medicine phonetics & British number words
 *   - Fixes 16 --strict-visuals violations & historical/caption corruptions
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'edexcel_medicine.json');

// ---------------------------------------------------------------------------
// 1. Readability, Deictic & Text Helpers (matches audit_cinema_v3_clarity.cjs)
// ---------------------------------------------------------------------------
function stripTags(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
function sentenceWords(s) {
  return s.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w));
}
function countSyllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}
function measureReadability(text) {
  const clean = stripTags(text).replace(/[—–]/g, ' ');
  const sentences = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  let totalWords = 0;
  let totalSyllables = 0;
  let maxSentWords = 0;
  let longSentExample = '';
  for (const s of sentences) {
    const ws = sentenceWords(s);
    totalWords += ws.length;
    if (ws.length > maxSentWords) {
      maxSentWords = ws.length;
      longSentExample = s;
    }
    for (const w of ws) totalSyllables += countSyllables(w);
  }
  const numSents = Math.max(1, sentences.length);
  const avgWps = totalWords / numSents;
  const fkGrade = totalWords
    ? 0.39 * (totalWords / numSents) + 11.8 * (totalSyllables / totalWords) - 15.59
    : 0;
  return {
    totalWords,
    numSents,
    avgWps: Number(avgWps.toFixed(1)),
    maxSentWords,
    longSentExample,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

const STRICT_DEICTIC_RE =
  /\b(zoom\s+(?:in|onto|down|right|straight|into)|move\s+(?:in|close|closely|straight)|look\s+(?:at|closely|right|how|inside|along|back)|standing\s+here|pull\s+back|step\s+back|glance\s+(?:at|toward)|focus\s+(?:on|right)|notice\s+how|shown\s+here|seen\s+here|here\s+on|right\s+here|on\s+the\s+right|on\s+the\s+left|top\s+right|top\s+left|bottom\s+right|bottom\s+left|upper\s+corner|left\s+side|right\s+side|this\s+(?:poster|photo|photograph|picture|image|plate|folio|woodcut|engraving|print|scene|bottle|map|diagram|manuscript|chart|dish|flask|roll|sheet)|these\s+three\s+(?:images|panels|scenes|worlds)|those\s+three\s+(?:images|panels|scenes|worlds))\b/i;

const BANNED_RE =
  /\b(teacher|mark\s+scheme|gcse\s+pod|exam\s+board|syllabus|grade\s+[89]|examiner|revision\s+hub|hinge\s+question|section\s+a|\d+-mark)\b/i;

const SOURCE_SPOKEN_RE = /\bSource\s+[A-F]\b/i;

// ---------------------------------------------------------------------------
// 2. Spoken British English & Medicine Phonetics Normalizer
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
    const joiner = r < 100 ? ' and ' : ', ';
    return `${under1000(k)} thousand${joiner}${under1000(r)}`;
  }
  return under1000(num);
}

function yearToSpoken(yStr) {
  const y = Number(yStr);
  if (y === 1900) return 'nineteen hundred';
  if (y === 1800) return 'eighteen hundred';
  if (y === 1700) return 'seventeen hundred';
  if (y === 1600) return 'sixteen hundred';
  if (y === 1500) return 'fifteen hundred';
  if (y === 1400) return 'fourteen hundred';
  if (y === 1300) return 'thirteen hundred';
  if (y === 2000) return 'two thousand';
  if (y >= 2001 && y <= 2009) return `two thousand and ${ONES[y - 2000]}`;
  if (y >= 2010 && y <= 2099) return `twenty ${under1000(y - 2000)}`;
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

function applyMedicinePhonetics(raw) {
  let t = String(raw || '').trim();

  // Protect <short pause> during transforms
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals before digits
  t = t
    .replace(/\bKing Edward III\b|\bEdward III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bKing Charles II\b|\bCharles II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bKing Charles I\b|\bCharles I\b/g, (m) => m.replace(/\bI$/, 'the First'))
    .replace(/\bKing James I\b|\bJames I\b/g, (m) => m.replace(/\bI$/, 'the First'))
    .replace(/\bKing Henry VIII\b|\bHenry VIII\b/g, (m) => m.replace('VIII', 'the Eighth'))
    .replace(/\bEmperor Charles V\b|\bCharles V\b/g, (m) => m.replace('V', 'the Fifth'))
    .replace(/\bTable IX\b/g, 'Table Nine')
    .replace(/\bCase XVII\b/g, 'Case Seventeen')
    .replace(/\bFigura 2\b|\bFigura Two\b/gi, 'Figure Two')
    .replace(/\bFig\.?\s*23\b/gi, 'Figure twenty-three')
    .replace(/\bNo\.?\s*13\b/g, 'Number Thirteen');

  // Circa dates & ranges before expandBritishDatesForSpeech
  t = t
    .replace(/\bc\.?\s*(1[0-9]{3})[–-](1[0-9]{3})\b/gi, (_, y1, y2) => `circa ${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\bc\.?\s*(1[0-9]{3})[–-]present\b/gi, (_, y1) => `circa ${yearToSpoken(y1)} to the present`)
    .replace(/\bc\.?\s*(1[0-9]{3})\b/gi, (_, y1) => `circa ${yearToSpoken(y1)}`);

  // Dates like "1 July 1916", "14 May 1796", "5 July 1948", "29 October 1917"
  t = expandBritishDatesForSpeech(t);

  // Percentage arrows & standalone % (e.g. "42% to 2%", "58%", "13%")
  t = t
    .replace(/\b(\d+)%\s*(?:→|to)\s*(\d+)%/gi, (_, a, b) => `${numberToBritishWords(Number(a))} per cent to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Currencies (e.g. £30,000, £44,000, £3 million)
  t = t
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d+)m\b/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`);

  // Year ranges & numeric ranges (e.g. 1250–1500, 1847–1865, 500–900, 7–10, 4–6)
  t = t
    .replace(/\b(1[0-9]{3}|20[0-9]{2})[–-](1[0-9]{3}|20[0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-9]{3}|20[0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => {
      const cen = y1.slice(0, 2);
      return `${yearToSpoken(y1)} to ${yearToSpoken(cen + y2End)}`;
    })
    .replace(/\b(\d{1,3})[–-](\d{1,3})\b/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))}`);

  // Special technical compounds & units before generic integer expansion
  t = t
    .replace(/\bSalvarsan\s+606\b/gi, 'Salvarsan six oh six')
    .replace(/\bHill\s+60\b/gi, 'Hill Sixty')
    .replace(/\bPhotograph\s+51\b/gi, 'Photograph Fifty-One')
    .replace(/\bBRCA1\b/g, 'B R C A one')
    .replace(/\b3D\b/g, 'three-dimensional')
    .replace(/\b2D\b/g, 'two-dimensional')
    .replace(/\b(\d+)\s*c\.c\./gi, (_, n) => `${numberToBritishWords(Number(n))} cubic centimetres`)
    .replace(/\b(\d+)\s*km\b/gi, (_, n) => `${numberToBritishWords(Number(n))} kilometres`)
    .replace(/\b1,100\b/g, 'eleven hundred')
    .replace(/\bDr\.?\b/g, 'Doctor')
    .replace(/\bSt\.?\s+(?=[A-Z])/g, 'Saint ');

  // Medical / Historical / French / German / Latin pronunciation polish
  const pairs = [
    [/\bObservationes Medicae\b/gi, 'Ob-ser-va-tee-oh-nez Med-ee-chee'],
    [/\bDe Humani Corporis Fabrica\b/gi, 'Day Hoo-mah-nee Kor-por-is Fab-ree-kuh'],
    [/\bDe Motu Cordis\b/gi, 'Day Moh-too Kor-dis'],
    [/\bNullius in Verba\b/gi, 'Nul-ee-us in Ver-buh'],
    [/\bRegimen Sanitatis\b/gi, 'Rej-i-men San-i-tah-tis'],
    [/\bFasciculus Medicinae\b/gi, 'Fa-sik-yoo-lus Med-ee-chee-ny'],
    [/\bHôtel-Dieu\b/gi, 'Oh-tel Dyuh'],
    [/\btheriaca\b/gi, 'ther-eye-uh-kuh'],
    [/\bchirurgia\b/gi, 'kee-rur-jee-uh'],
    [/\bAndreas Vesalius(['’]s)?\b/gi, (_, p) => `An-dray-us Veh-say-lee-us${p ? "'s" : ''}`],
    [/\bVesalius(['’]s)?\b/gi, (_, p) => `Veh-say-lee-us${p ? "'s" : ''}`],
    [/\bGirolamo Fabricius\b/gi, 'Jee-ro-lah-mo Fa-brish-us'],
    [/\bFabricius\b/gi, 'Fa-brish-us'],
    [/\bMarcello Malpighi(['’]s)?\b/gi, (_, p) => `Mar-chell-o Mal-pee-gee${p ? "'s" : ''}`],
    [/\bMalpighi(['’]s)?\b/gi, (_, p) => `Mal-pee-gee${p ? "'s" : ''}`],
    [/\bJacobus Sylvius\b/gi, 'Yah-koh-bus Sil-vee-us'],
    [/\bSylvius\b/gi, 'Sil-vee-us'],
    [/\bGeminus\b/gi, 'Jem-i-nus'],
    [/\bAntonie van Leeuwenhoek(['’]s)?\b/gi, (_, p) => `An-toh-nee van Lay-ven-hook${p ? "'s" : ''}`],
    [/\bLeeuwenhoek(['’]s)?\b/gi, (_, p) => `Lay-ven-hook${p ? "'s" : ''}`],
    [/\bCinchona\b/gi, 'sin-koh-nuh'],
    [/\bPasteur(['’]s)?\b/gi, (_, p) => `Pas-ter${p ? "'s" : ''}`],
    [/\bKoch(['’]s)?\b/gi, (_, p) => `Kokh${p ? "'s" : ''}`],
    [/\bbacilli\b/gi, 'ba-sil-eye'],
    [/\bbacillus\b/gi, 'ba-sil-us'],
    [/\bScutari\b/gi, 'Skoo-tar-ee'],
    [/\bBazalgette(['’]s)?\b/gi, (_, p) => `Baz-ul-jet${p ? "'s" : ''}`],
    [/\blaissez-faire\b/gi, 'lay-say fair'],
    [/\bWürzburg\b/gi, 'Verts-burg'],
    [/\bWilhelm Röntgen(['’]s)?\b/gi, (_, p) => `Vil-helm Runt-gen${p ? "'s" : ''}`],
    [/\bRöntgen(['’]s)?\b/gi, (_, p) => `Runt-gen${p ? "'s" : ''}`],
    [/\bPaul Ehrlich(['’]s)?\b/gi, (_, p) => `Paul Air-likh${p ? "'s" : ''}`],
    [/\bEhrlich(['’]s)?\b/gi, (_, p) => `Air-likh${p ? "'s" : ''}`],
    [/\bSahachiro Hata\b/gi, 'Sa-ha-chee-ro Ha-ta'],
    [/\bGerhard Domagk\b/gi, 'Gair-hart Doh-mark'],
    [/\bProntosil\b/gi, 'Pron-to-sil'],
    [/\bsulphonamides?\b/gi, (m) => (m.toLowerCase().endsWith('s') ? 'sul-fon-a-mides' : 'sul-fon-a-mide')],
    [/\bAneurin Bevan(['’]s)?\b|\bBevan(['’]s)?\b/gi, (m) => {
      const hasFirst = /aneurin/i.test(m);
      const hasPoss = /['’]s$/i.test(m);
      return `${hasFirst ? 'A-nye-rin ' : ''}Bev-an${hasPoss ? "'s" : ''}`;
    }],
    [/\bGalen(['’]s)?\b/g, (_, p) => `Gay-len${p ? "'s" : ''}`],
    [/\bSomme\b/g, 'Sum'],
    [/\bPepys(['’]s)?\b/g, (_, p) => `Peeps${p ? "'s" : ''}`],
    [/\bTV\b/g, 'T V'],
    [/\bPenicillium\b/gi, 'Pen-i-sil-ee-um'],
    [/\bstaphylococcus\b/gi, 'staf-i-lo-kok-us'],
    [/\bYpres\b/gi, 'Eep-ra'],
    [/\bPasschendaele\b/gi, 'Pash-en-dale'],
    [/\bBoesinghe\b/gi, 'Boo-zing-uh'],
    [/\bArras\b/gi, 'A-rass'],
    [/\bCambrai\b/gi, 'Kam-bray'],
    [/\bBoulogne\b/gi, 'Boo-loyn'],
    [/\bRouen\b/gi, 'Roo-on'],
    [/\bChateau\b/gi, 'Sha-toh'],
    [/\bMelcombe\b/gi, 'Mel-kum'],
    [/\bCarrel-Dakin\b/gi, 'Ka-rel Day-kin'],
    [/\bdebridement\b/gi, 'deb-reed-mon'],
    [/\bLewisohn\b/gi, 'Lew-iss-on'],
    [/\bThames\b/g, 'Temz'],
    [/\bSouthwark\b/g, 'Suth-uck'],
    [/\bPhD\b/g, 'P H D'],
    [/\bGPs\b/g, 'G Ps'],
    [/\bGP\b/g, 'G P'],
    [/\bNHS\b/g, 'N H S'],
    [/\bCT\b/g, 'C T'],
    [/\bMRI\b/g, 'M R I'],
    [/\bPET\b/g, 'P E T'],
    [/\bEMI\b/g, 'E M I'],
    [/\bPH\b/g, 'P H'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMRSA\b/g, 'M R S A'],
    [/\bUK\b/g, 'U K'],
    [/\bUS\b/g, 'U S'],
    [/\bRAMC\b/g, 'R A M C'],
    [/\bRAPs\b/g, 'R A Ps'],
    [/\bRAP\b/g, 'R A P'],
    [/\bADS\b/g, 'A D S'],
    [/\bCCSs\b/g, 'C C Ses'],
    [/\bCCS\b/g, 'C C S'],
    [/\bQAIMNS\b/g, 'Q A I M N S'],
    [/\bVADs\b/g, 'V A Ds'],
    [/\bFANY\b/g, 'F A N Y'],
    [/\bWW1\b|\bWWI\b/g, 'First World War'],
    [/\bWW2\b|\bWWII\b/g, 'Second World War'],
  ];

  for (const [re, rep] of pairs) t = t.replace(re, rep);

  // Hyphenated number-word compounds like "62-hour", "24-hour", "eight-year-old", "seven-foot"
  t = t.replace(/\b(\d+)-(hour|year|day|week|bed|part|minute|second|month)\b/gi, (_, n, unit) => `${numberToBritishWords(Number(n))}-${unit}`);

  // Ordinals: 1st..99th
  const ordMap = {
    1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
    6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
    11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
    16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth',
    20: 'twentieth', 21: 'twenty-first', 28: 'twenty-eighth',
  };
  t = t.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (_, num) => ordMap[Number(num)] || `${numberToBritishWords(Number(num))}th`);

  // Decades: 1530s, 1890s, 1950s
  t = t.replace(/\b(1[0-9]|20)(\d0)s\b/g, (_, cen, dec) => {
    const decWords = {
      '00': 'hundreds', '10': 'tens', '20': 'twenties', '30': 'thirties', '40': 'forties',
      '50': 'fifties', '60': 'sixties', '70': 'seventies', '80': 'eighties', '90': 'nineties',
    };
    return `${numberToBritishWords(Number(cen))} ${decWords[dec] || `${dec}s`}`;
  });

  // Comma-formatted large numbers (200,000 -> two hundred thousand)
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))));

  // Years 1000..2099
  t = t.replace(/\b(1[0-9]{3}|20[0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining integers 1..999
  t = t.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  return t
    .replace(/\s*&amp;\s*|\s*&\s*/g, ' and ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// 3. Visual Integrity & Content Bug Fixes (zero duplicates, Eyes-First verified)
// ---------------------------------------------------------------------------
const BEAT_IMAGE_PATCHES = {
  lesson_1_2: {
    2: {
      image: '/images/edexcel_medicine/kt12/med_l1_2_banner_galen_illuminated_wellcome.jpg',
      caption: '15th-century woodcut of Claudius Galen teaching humoral medicine from classical texts.',
      sourceTag: 'Wellcome Collection',
      sourceMeta: 'Pre-1900 Woodcut (CC BY 4.0)',
    },
    7: {
      image: '/images/aqa_health_people/l01_s4_bleeding_bowl.jpg',
      caption: 'Graduated pewter bleeding bowl used to measure drained blood when balancing the Four Humours.',
      sourceTag: 'Science Museum / Wellcome',
      sourceMeta: 'Pewter Artefact (CC BY 4.0)',
      compareImages: [
        { src: '/images/edexcel_medicine/kt12/med_l1_2_banner_galen_illuminated_wellcome.jpg', label: 'Classical Humours' },
        { src: '/images/edexcel_medicine/kt12/med_l1_2_galen_opera_omnia_title_wellcome.jpg', label: 'Galen Texts' },
        { src: '/images/medieval_court_roll_manuscript.png', label: 'Miasma Fines' },
      ],
    },
  },
  lesson_1_4: {
    7: {
      image: '/images/edexcel_medicine/kt12/med_l1_4_banner_santa_maria_della_scala_siena.jpg',
      caption: '1440s fresco of Santa Maria della Scala hospital in Siena showing nursing brothers tending the sick.',
      sourceTag: 'Santa Maria della Scala',
      sourceMeta: '1440s Fresco (CC BY-SA 3.0)',
    },
  },
  lesson_1_5: {
    7: {
      image: '/images/edexcel_medicine/kt12/med_gr1_cover_lead_mortuary_crosses_england_wellcome.jpg',
      caption: 'Medieval English lead mortuary crosses buried with Black Death victims to plead for divine mercy.',
      sourceTag: 'Wellcome Collection',
      sourceMeta: 'Medieval Artefacts (CC BY 4.0)',
    },
  },
  lesson_2_4: {
    7: {
      image: '/images/edexcel_medicine/kt12/med_l2_4_b2_padua_anatomical_theatre_wellcome.jpg',
      caption: 'Woodcut of Padua University anatomical theatre where William Harvey studied under Fabricius.',
      sourceTag: 'Wellcome Collection',
      sourceMeta: '17th-Century Woodcut (CC BY 4.0)',
    },
  },
  lesson_2_5: {
    7: {
      image: '/images/edexcel_medicine/kt12/med_l2_5_banner_plague_street_1665_wellcome_v0010608.jpg',
      caption: 'Woodcut engraving of London streets during the 1665 Great Plague showing dead-carts and burials.',
      sourceTag: 'Wellcome Collection',
      sourceMeta: 'Historical Print (CC BY 4.0)',
    },
  },
  lesson_3_2: {
    7: {
      image: '/images/aqa_health_people/cinema/l08_smallpox_hospital_1771.jpg',
      caption: '1771 engraving of the Smallpox Hospital near St Pancras, London, isolating deadly cases before vaccination.',
      sourceTag: 'Wellcome Collection',
      sourceMeta: '1771 Engraving (CC BY 4.0)',
    },
  },
  lesson_3_3: {
    6: {
      midImage: '/images/crime_punishment/cinema/kt5_london_hospital_facade_wellcome.jpg',
      midCaption: 'Engraving of The London Hospital facade where trained matrons carried strict sanitation standards into civilian wards.',
      midSourceTag: 'Wellcome Collection',
      midSourceMeta: '19th-Century Engraving (CC BY 4.0)',
    },
  },
  lesson_3_4: {
    7: {
      image: '/images/aqa_health_people/cinema/l09_squire_ether_inhaler_1846.jpg',
      caption: 'Peter Squire’s 1846 glass ether inhaler, an early step toward painless surgery before Lister conquered wound sepsis.',
      sourceTag: 'Wellcome Collection / Science Museum',
      sourceMeta: '1846 Artefact (CC BY 4.0)',
    },
  },
  lesson_4_2: {
    7: {
      image: '/images/aqa_health_people/l16_b3_modern_mri_scanner.jpg',
      caption: 'Modern NHS magnetic resonance imaging (MRI) suite revealing soft tissue and brain detail without ionising radiation.',
      sourceTag: 'Wikimedia Commons',
      sourceMeta: 'Clinical Photograph (CC BY-SA 3.0)',
    },
  },
  lesson_4_3: {
    4: {
      image: '/images/aqa_health_people/l15_b5_beveridge_report_1942.jpg',
      caption: 'Original November 1942 HMSO cover of the Beveridge Report proposing social insurance and a National Health Service.',
      sourceTag: 'HM Stationery Office / Parliamentary Archive',
      sourceMeta: '1942 Cmd. 6404 (Crown Copyright Expired)',
    },
    7: {
      image: '/images/aqa_health_people/l16_b5_nhs_modern_hospital.jpg',
      caption: 'St Thomas’ Hospital in central London, delivering taxpayer-funded NHS inpatient and specialist care.',
      sourceTag: 'NHS / St Thomas’ London',
      sourceMeta: 'Architectural Photograph (CC BY 2.0)',
      compareImages: [
        { src: '/images/med_stage_prontosil_ampoules.jpg', label: '1932 Prontosil' },
        { src: '/images/aqa_health_people/l15_b5_beveridge_report_1942.jpg', label: '1942 Beveridge' },
        { src: '/images/aqa_health_people/l16_b5_nhs_modern_hospital.jpg', label: 'Modern NHS Care' },
      ],
    },
  },
  lesson_4_4: {
    7: {
      image: '/images/edexcel_medicine/museum/museum_05_british_standard_penicillin_phial.jpg',
      caption: 'Preserved 1946 Medical Research Council British Standard Penicillin glass phial after mass wartime scale-up.',
      sourceTag: 'Wellcome Collection / Science Museum',
      sourceMeta: '1946 Artefact (CC BY 4.0)',
    },
  },
  lesson_4_5: {
    6: {
      midImage: null,
      midCaption: null,
      midSourceTag: null,
      midSourceMeta: null,
    },
  },
  lesson_5_1: {
    7: {
      image: '/images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg',
      caption: 'British wounded waiting beside wrecked wartime transport along the shell-churned Menin Road near Ypres, 1917.',
      sourceTag: 'Imperial War Museums',
      sourceMeta: 'Official War Photograph (Public Domain)',
    },
  },
  lesson_5_2: {
    7: {
      image: '/images/aqa_conflict_ww1/l07_b4_flooded_trench_ypres_1917.jpg',
      caption: 'British sergeant crouching knee-deep in freezing water inside a sandbagged Ypres trench, highlighting trench foot risks.',
      sourceTag: 'Imperial War Museums',
      sourceMeta: '1917 Official Photograph (Public Domain)',
    },
  },
  lesson_5_4: {
    7: {
      image: '/images/edexcel_medicine/kt5/med_kt5_l54_cameo_fany_drivers_1917.jpg',
      caption: 'FANY volunteer ambulance drivers standing beside their motor ambulances on the Western Front, 1917.',
      sourceTag: 'Imperial War Museums',
      sourceMeta: '1917 Official Photograph (Crown Copyright Expired)',
    },
  },
  lesson_5_5: {
    7: {
      image: '/images/arras_underground_hospital_tonks_1918.jpg',
      caption: '1918 painting of an underground advanced dressing and operating chamber carved safely beneath the Western Front.',
      sourceTag: 'Imperial War Museums',
      sourceMeta: '1918 War Art (Crown Copyright Expired)',
    },
  },
};

function patchGraphicsAndQC(lesson) {
  if (lesson.lessonId === 'lesson_3_3') {
    const g5 = lesson.graphics[5];
    if (g5?.bullets?.[2]) {
      g5.bullets[2] = '**Trained matrons** spread hygiene to British hospitals';
    }
  }
  if (lesson.lessonId === 'lesson_4_3') {
    const g3 = lesson.graphics[3];
    if (g3) g3.pill = '1942–48 NHS';
    const g6 = lesson.graphics[6];
    if (g6?.rows?.[1]) {
      g6.rows[1].title = '1942 Beveridge & EMS';
    }
    if (lesson.quickCheck?.[1]) {
      lesson.quickCheck[1].q = '2. Why did the 1942 Beveridge Report pave the way for the 1948 NHS?';
      lesson.quickCheck[1].fb =
        'Beveridge’s 1942 report sold over 600,000 copies and demanded free healthcare for all citizens.';
    }
  }
  if (lesson.lessonId === 'lesson_5_2' && lesson.quickCheck?.[2]) {
    lesson.quickCheck[2].q =
      '3. Why should a historian be cautious when using the 1918 foot inspection photo alone?';
  }
  if (lesson.lessonId === 'lesson_5_4') {
    const g5 = lesson.graphics[5];
    if (g5?.bottom?.bullets?.[1]) {
      g5.bottom.bullets[1] = '**FANY volunteers** drove ambulances night & day';
    }
  }
}

// ---------------------------------------------------------------------------
// 4. All 260 v3 Spoken-Clarity Beats (audio-first, crisp, Grade 9 complete)
// ---------------------------------------------------------------------------
const BEATS_BY_LESSON = {
  lesson_1_1: [
    "St Thomas's Church in Salisbury. Above the stone arch, a medieval Doom painting fills the wall.",
    "High above the arch, Christ sits on a rainbow weighing souls. <short pause> Devils drag sinners toward Hell. Week after week, villagers absorbed one clear lesson: sickness came from God.",
    "The Catholic Church taught that God sent illness to test faith or punish sin. <short pause> Before mixing any herbs, sick people confessed to a priest, fasted, and prayed for mercy.",
    "That belief had a harsh social edge. Lepers rang handbells and begged outside town walls. <short pause> Priests treated leprosy as proof of moral sin, isolating victims in leper houses.",
    "University doctors also watched the stars. Zodiac Man charts linked star signs to organs before bleeding a vein. <short pause> Scholars blamed the Black Death on planets aligning in 1345.",
    "Pilgrims wore tiny lead badges from Canterbury after walking miles to touch Saint Thomas Becket's shrine. <short pause> Sufferers knelt at abbey tombs hoping for miracles, while wealthy families paid for Masses.",
    "Monks copied almost every book by hand. The Church praised Galen because his books celebrated one Creator. <short pause> When Friar Roger Bacon urged live experiments around 1277, Church leaders jailed him.",
    "Three medieval authorities locked medicine together. Parish preaching tied illness to sin, and astrology fixed bleeding days. <short pause> Even by 1500, physicians honoured Aristotle, Galen, and Pliny over practical tests.",
    "Across the medieval period from c1250 to c1500, continuity overwhelmed change. <short pause> Supernatural beliefs endured because the Church controlled literacy, monastic libraries, universities, and daily worship.",
    "Three factors reinforced one another: Church power, conservative attitudes, and reverence for old books. <short pause> Astrology grew slightly after 1348, yet medieval medicine stayed anchored in tradition until 1500.",
  ],
  lesson_1_2: [
    "Venice, the 1490s. Johannes de Ketham's printed folio preserves medieval diagnosis inside one circular urine wheel.",
    "Around the wheel sit twenty-one shaded urine flasks, ranging from pale water to pitch black. <short pause> Medieval physicians relied on charts like this, convinced illness came from four bodily liquids.",
    "That natural model grew from ancient Greek thought and Roman physician Claudius Galen. <short pause> Doctors looked past angry gods to record daily symptoms, keeping the Four Humours central for centuries.",
    "Health meant balancing four humours: blood, phlegm, yellow bile, and black bile. <short pause> Catch a winter cold, and your nose dripped phlegm. Symptoms seemed to match the seasons perfectly.",
    "Claudius Galen added his Theory of Opposites. He cooled hot fevers with cucumber and warmed chills with pepper. <short pause> Yet dissecting pigs and apes filled his revered books with three hundred human errors.",
    "Elite doctors rarely touched naked bodies. Instead, they held a glass flask to inspect urine colour, smell, and taste. <short pause> They matched the sample against Zodiac charts to judge which humour ruled.",
    "When whole streets sickened, doctors blamed miasma: foul air from marshes, corpses, and cesspits. <short pause> Medieval town courts kept parchment rolls fining butchers who dumped animal waste onto streets.",
    "Compare those three medieval beliefs side by side. Humoral logic fitted seasonal illnesses, and Church-backed Galen books blocked dissent. <short pause> Meanwhile, fear of miasma prompted modest town street-cleaning fines.",
    "Across medieval England, natural ideas sat peacefully beside religious faith. <short pause> Yet humoral theory brought deep continuity because every fever, cough, and rash was forced into the same framework.",
    "Three barriers froze diagnosis in place. Church approval shielded Galen's books, human dissection stayed rare, and no microscopes existed. <short pause> Humoral theory therefore dictated every medieval treatment.",
  ],
  lesson_1_3: [
    "Folio 264 of a German medical manual captures routine medieval bloodletting. Blood arcs into three bowls.",
    "A barber-surgeon ties a red cloth tightly above the elbow and nicks the vein. <short pause> To medieval physicians, draining blood was not reckless; it was careful humoral science.",
    "First came spiritual healing. Towns marched with holy shrines, fasting and begging God for mercy. <short pause> When plague struck in 1348 and 1349, flagellants whipped themselves publicly through the streets.",
    "Next, healers drained supposedly excess blood. <short pause> Barber-surgeons sliced arm veins with a lancet, dropped leeches onto skin, or pressed heated cups over scratches. Weak patients grew weaker still.",
    "If bleeding failed, doctors purged the stomach and bowels. <short pause> They gave bitter herbal emetics to force vomiting, or flushed warm soapy water with metal clysters. Patients suffered severe dehydration.",
    "Some herbal remedies genuinely helped. Apothecaries and village healers blended mint, camomile, aloe vera, and soothing honey. <short pause> Wealthy nobles bought theriaca, a costly paste mixed from seventy spices.",
    "Prevention mattered too. Wealthy families followed the Regimen Sanitatis: moderate food, fresh garden air, bathing, and rest. <short pause> Towns burned tar barrels and citizens carried sweet clove pomanders against miasma.",
    "Three responses shaped medieval treatment. Prayer answered spiritual terror, while the 1494 Vein Man mapped strict bleeding points. <short pause> Only healthy Regimen habits and soothing honey gently helped patients heal.",
    "Across the medieval period from 1250 to 1500, treatments changed remarkably little. <short pause> Bleeding, purging, and prayer stayed routine because doctors never questioned the Four Humours.",
    "That reveals the key historical link: ideas about cause controlled every cure. <short pause> Honey and clean habits gave mild relief, yet bloodletting drained strength until Galen's model cracked.",
  ],
  lesson_1_4: [
    "Fifteenth-century Paris. Inside the Hôtel-Dieu hospital, nuns tend sick patients two to a bed.",
    "Patients lie in wooden beds wearing white nightcaps while nuns carry warm broth and clean linen. <short pause> Yet not a single physician or surgeon stands inside the ward.",
    "University physicians were rare, numbering under a hundred across England around 1300. <short pause> After seven to ten years reading Latin Galen, they charged nobles steep fees for pulse and urine checks.",
    "Town families who could not afford a physician visited an apothecary counter instead. <short pause> Guild-trained apothecaries weighed herbs, syrups, and imported spices for a fraction of the fee.",
    "For pulled teeth, broken bones, or deep cuts, people turned to barber-surgeons. <short pause> Trained by apprenticeship and practical manuals like Frugardi's Chirurgia, they sealed wounds fast with boiling oil or hot irons.",
    "By 1500, England held over 1,100 monastic hospitals, including St Bartholomew's founded by Rahere. <short pause> Nuns and monks gave 'care not cure': broth, clean sheets, and chapel prayer, turning lepers away.",
    "Remember that nine out of ten people lived in rural villages. <short pause> Almost all childbirth and home nursing fell to mothers, midwives, and wise women passing down trusted herbal cures.",
    "Medieval care depended squarely on purse and parish. Rich nobles called physicians, while townsfolk paid apothecaries and barbers. <short pause> Meanwhile, rural villages and monks delivered most everyday nursing.",
    "Between 1250 and 1500, hospitals expanded past 1,100 houses across towns and pilgrim roads. <short pause> Even so, their core goal stayed unchanged: spiritual comfort and nursing rest, never medical cure.",
    "Notice the institution holding that system together: the Catholic Church funded and staffed almost every ward. <short pause> When Henry VIII closed the monasteries in the 1530s, towns faced a sudden hospital crisis.",
  ],
  lesson_1_5: [
    "Switzerland, 1411. A Toggenburg Bible miniature preserves medieval terror of the Black Death.",
    "Painful black sores cover the sufferer's arms while an angry sky figure scatters sickness. <short pause> That medieval belief left communities helpless: people thought plague fell straight from heaven.",
    "In truth, plague landed in June 1348 aboard merchant ships at Melcombe Regis in Dorset. <short pause> Black rats and infected fleas hid inside wool sacks, racing along trade roads to London.",
    "Flea bites raised walnut-sized dark buboes in groins and armpits. <short pause> Once bacteria entered the lungs, airborne pneumonic plague spread by coughs and killed healthy adults within three days.",
    "Without germs or microscopes, people tried every cure they knew. Flagellants whipped themselves for God's pardon. <short pause> Doctors held scented sponges against miasma, lanced sores, bled patients, or strapped live chickens to buboes.",
    "Councils tried practical steps too. Towns locked sick houses for forty days and burned fragrant smoke. <short pause> King Edward III ordered London's mayor to clear butcher offal, aiming at miasma yet cutting rat food.",
    "Nothing stopped the toll. Churchyards overflowed into mass burial trenches at East Smithfield in London. <short pause> Between a third and half of England died, letting surviving peasants demand much higher wages.",
    "Three medieval reactions battled the Black Death. Flagellants sought God's mercy, while doctors fought miasma and humours. <short pause> Meanwhile, royal offal bans and forty-day quarantines marked early attempts at public policing.",
    "The Black Death killed one and a half to two million Britons. <short pause> Yet ideas of cause stayed frozen because doctors lacked microscopes, keeping prayer, stars, bleeding, and miasma intact.",
    "Still, Edward III's street clean-ups and forty-day quarantines planted one tiny seed of state action. <short pause> Those early orders foreshadowed much stricter London Plague Orders in 1665.",
  ],
  lesson_2_1: [
    "A sixteenth-century European printing shop. Wooden screw presses changed how medical books spread across Europe.",
    "Beside the type bed, a printer pulls a wooden screw handle while damp pages dry overhead. <short pause> Monks took months to copy one book; a press printed hundreds in days.",
    "Gutenberg's metal type reached London under William Caxton in 1476, ending the Church's book grip. <short pause> Doctors could now share fresh claims and sharp anatomy plates fast.",
    "Meanwhile, Humanist scholars like Erasmus read ancient Greek texts in their original words. <short pause> Spotting old copying errors, they urged doctors to test nature rather than worship old books.",
    "In 1660, London thinkers founded the Royal Society, backed by Charles II in 1662. <short pause> Under 'Nullius in Verba', members like Robert Boyle proved every claim by live trial.",
    "In March 1665, Henry Oldenburg launched the world's first science journal, Philosophical Transactions. <short pause> Thinkers from London to Paris could now read, repeat, and test claims within weeks.",
    "New glass lenses showed tiny worlds. Robert Hooke drew cells and giant fleas in 1665. <short pause> Soon Antonie van Leeuwenhoek spotted swimming 'animalcules' inside rainwater.",
    "Three Renaissance breakthroughs ran side by side. Presses and journals sped debate, while lenses revealed microbes. <short pause> Yet because nobody linked microbes to illness, bloodletting stayed routine.",
    "From 1500 to 1700, printing, Humanism, and royal charters rebuilt medical science. <short pause> Scholars replaced blind trust with shared journals and open testing.",
    "Everyday sickroom cures lagged far behind. <short pause> Print and microscopes reshaped proof first, leaving Royal Society notes ready for later germ breakthroughs.",
  ],
  lesson_2_2: [
    "London in the 1670s. Thomas Sydenham's printed book set a bold new rule for English doctors.",
    "Sydenham stopped chasing each patient's four humours inside his textbook. <short pause> Instead, he tracked whole diseases carefully from their first fever to their final cure.",
    "He trusted sickbed facts far more than stale Latin books. <short pause> With philosopher John Locke, Sydenham sat beside beds daily, noting every pulse, rash, and chill.",
    "World trade gave Sydenham strong targeted drugs. Setting Galen aside, he used South American cinchona bark. <short pause> Packed with natural quinine, it cured malaria fevers alongside iron and laudanum.",
    "Old doctors locked fever patients inside hot rooms piled with thick blankets. <short pause> For smallpox, Sydenham did the reverse: fresh air, light sheets, and cool drinks.",
    "His main breakthrough arrived in 1676 in Observationes Medicae. <short pause> He argued diseases form clear types like plants, keeping measles cleanly separate from scarlet fever.",
    "Fellows at the Royal College of Physicians shut him out for breaking old rules. <short pause> Sydenham had limits too: without germs, he still blamed miasma and bled patients.",
    "Compare old and new sickrooms. Rich physicians clung to sweat rooms and urine flasks. <short pause> Yet Sydenham's disease maps and targeted drugs guided Europe's doctors for two hundred years.",
    "Sydenham changed how doctors named illness. <short pause> By sorting diseases from daily bedside notes, he broke away from Galen's guesswork.",
    "Grit and world trade sparked change, while proud colleges slowed reform down. <short pause> Old London shop ledgers show Sydenham's cures reached ordinary homes only bit by bit.",
  ],
  lesson_2_3: [
    "Padua, 1543. Andreas Vesalius launches his great anatomy book, De Humani Corporis Fabrica.",
    "At the wooden table, twenty-eight-year-old Vesalius opens a human body himself. <short pause> Old teachers read Latin from high seats while barbers cut; Vesalius stepped down to cut himself.",
    "Appointed at Padua in 1537, Vesalius asked a judge for executed criminals' bodies. <short pause> A monkey and dog stood by to prove Galen studied animals, not people.",
    "Renaissance art gave anatomy sharp eyes. Artists from Titian's workshop drew over two hundred lifelike muscle plates. <short pause> Printed in Basel, identical maps reached surgeons across Europe.",
    "Vesalius fixed over three hundred Galenic errors. The lower jaw holds one bone, and the breastbone three parts. <short pause> Best of all, the heart's centre wall is solid, with zero pores.",
    "Old Galenists fought back hard. Ex-tutor Sylvius mocked Vesalius and swore human bones had changed since Rome. <short pause> Exhausted, Vesalius burned his notes and served Emperor Charles V.",
    "Print carried his plates straight to London. <short pause> Soon after Henry VIII's 1540 Barber-Surgeons Charter, Thomas Geminus copied them in 1545 to train English surgeons.",
    "Three shifts map this break. Animal-based books gave way to woodcuts and real human checks. <short pause> Inscribed on his tomb, the motto summed up his nerve: 'Genius lives on.'",
    "In 1543, De Humani Corporis Fabrica remade how doctors knew human bones and nerves. <short pause> Proving Galen wrong gave scholars grit to test every ancient claim.",
    "Art, print, and nerve sparked the leap, though bone maps could not cure fevers. <short pause> Tudor Barber-Surgeons records show how his woodcuts sharpened English surgery.",
  ],
  lesson_2_4: [
    "London and Frankfurt, 1628. William Harvey's De Motu Cordis captures a simple arm test on blood flow.",
    "A finger presses a swollen forearm vein at valve H. Anyone could test it on themselves: <short pause> blood flows freely up toward the heart, yet stops dead if pushed down toward the wrist.",
    "At Padua, tutor Girolamo Fabricius showed Harvey tiny one-way valves inside veins. <short pause> As physician to King Charles I, Harvey watched slow-beating frog and snake hearts pump like water engines.",
    "Simple maths settled the debate. Galen insisted the liver endlessly turned food into fresh blood. <short pause> Measuring heart chambers, Harvey proved the heart pumped over five hundred pints hourly—far too much.",
    "In 1628, Harvey published De Motu Cordis. <short pause> Blood leaves through arteries, loops round the body in one closed circuit, and returns via veins.",
    "Resistance lasted fifty years. Galenists jeered at Harvey as a travelling quack called a 'circulator'. <short pause> Nervous London patients left his clinic, and universities resisted teaching circulation for decades.",
    "One puzzle outlived Harvey: his magnifying glass could not spot where arteries joined veins. <short pause> Four years after his death, Marcello Malpighi used a 1661 microscope to find tiny frog-lung capillaries.",
    "Compare those three steps across centuries. Harvey's pump model and Malpighi's 1661 capillaries overturned fourteen centuries of Galen. <short pause> Even so, bleeding continued while safe blood transfusions awaited 1901.",
    "Like Vesalius before him, Harvey rebuilt human physiology through repeatable experiment and measurement. <short pause> His closed-circuit proof turned the human body into a testable mechanical system.",
    "Water pumps, arithmetic, royal support, and 1661 lenses powered discovery while bedside cures lagged. <short pause> Royal College Annals from the 1630s to 1660s confirm how slowly doctors accepted circulation.",
  ],
  lesson_2_5: [
    "London, 1665. Paul Fürst's engraving preserves a plague doctor's protective suit against poisoned air.",
    "Doctors packed dried herbs and camphor inside a long beak behind glass spectacles and a waxed coat. <short pause> Built to filter miasma, the heavy suit could never stop rat fleas.",
    "When plague struck crowded St Giles slums in spring 1665, elite London fled rapidly. <short pause> King Charles II, wealthy merchants, and over thirty doctors left by coach, trapping poorer families behind.",
    "Inside sickrooms, 1665 closely echoed 1348. <short pause> Families blamed God's anger and miasma, strapped plucked pigeons to swellings, held pomanders, and bought useless quack elixirs.",
    "City government provided the sharpest change since 1348. <short pause> London's Lord Mayor enforced forty-day locks, red-crossed doors, watchmen, and pest houses while Samuel Pepys read weekly Bills of Mortality.",
    "Officials also made one tragic mistake. Blaming strays for plague, London killed around 200,000 cats and dogs. <short pause> Wiping out natural rat hunters let plague-bearing black rats multiply faster.",
    "Weekly burials passed 8,000 by September 1665 as pipe-smoking bearers filled giant Aldgate pits. <short pause> Nearly a hundred thousand Londoners died before freezing December weather killed off the fleas.",
    "Compare 1348 and 1665 clearly. Beliefs about causes and bedside remedies stayed rooted in God, miasma, pigeons, and quacks. <short pause> Sharp change came only through organised city quarantines and printed parish lists.",
    "Despite Vesalius and Harvey, infectious medicine had barely shifted by 1665. <short pause> Plague doctors still shielded themselves against bad air rather than fleas or bacteria.",
    "Stronger town policing—red crosses, watchmen, and weekly parish counts—marked real public change. <short pause> Matching weekly Bills of Mortality with the diary of Samuel Pepys shows how unevenly those harsh orders landed.",
  ],
  lesson_3_1: [
    "Paris, 1861. One curved glass flask from Louis Pasteur's laboratory changed medical science forever.",
    "Air drifts freely into the S-shaped glass neck, yet invisible dust and germs settle inside the bend. <short pause> Because nothing reaches the boiled broth below, the liquid stays spotless.",
    "Before 1861, doctors had disease causes backwards. Alongside miasma from crowded slums, <short pause> scientists backed spontaneous generation, claiming rotting meat or sour milk created microbes on its own.",
    "Hired by French brewers to save sour wine, chemist Louis Pasteur broke the old myth in 1861. <short pause> Snapping a flask neck let airborne germs drop in, proving invisible microbes caused decay.",
    "British doctors resisted at first, dismissing Pasteur as a French chemist. <short pause> Doctor Henry Bastian defended spontaneous generation into the 1870s until John Tyndall's dust-free light boxes backed Pasteur.",
    "German doctor Robert Koch turned Germ Theory into human medicine. <short pause> Growing pure colonies on solid agar jelly, staining transparent microbes with dyes, and photographing slides revealed clear germs.",
    "Breakthroughs followed rapidly. In 1876, Koch linked one bacterium to anthrax. <short pause> By 1882 he isolated the tuberculosis rod, and in 1883 found the cholera bacillus, proving Snow right.",
    "Compare those three moments clearly. Before 1861, doctors fought bad smells. <short pause> Pasteur proved germs existed and built animal vaccines, while Koch named the exact bacteria behind fatal killers.",
    "Between 1861 and 1885, medicine overturned over two millennia of humoral and miasma error. <short pause> For the first time, scientists proved specific invisible microbes trigger specific human diseases.",
    "Microscope lenses, industrial dyes, and Franco-German rivalry after the 1870 war powered research. <short pause> Lab records from the 1880s trace how rapidly clean surgery, vaccines, and drug cures followed.",
  ],
  lesson_3_2: [
    "London, June 1802. James Gillray's print mocks fierce public fear of Edward Jenner's cowpox jab.",
    "A frightened woman winces as Jenner cuts her arm while tiny cows sprout from faces around her. <short pause> Gillray mocked real fears that animal matter would change human bodies.",
    "Before 1796, smallpox killed around 40,000 Britons yearly. Doctors sold risky inoculation using live human pus. <short pause> Patients still died or spread plague, yet rich inoculators fought rivals hard.",
    "Country doctor Edward Jenner saw milkmaids catching mild cowpox stayed safe from deadly smallpox. <short pause> On 14 May 1796, he gave eight-year-old James Phipps Sarah Nelmes's cowpox pus, leaving him safe.",
    "Fierce doubts met Jenner's 1798 Inquiry. Without knowing germs existed, he could not explain how vaccination worked. <short pause> The Royal Society balked, priests objected, and inoculators guarded fees.",
    "Steady proof swayed Parliament. MPs voted Jenner £30,000 to open public clinics across Britain. <short pause> Then the 1840 Act gave free baby jabs and banned risky live smallpox inoculation.",
    "Free clinics still missed poor streets. In 1853, Parliament made infant jabs compulsory by law. <short pause> From 1871, paid officers fined refusers, pulling UK smallpox deaths sharply down.",
    "Trace three stages of prevention. Inoculation carried live risk, whereas Jenner proved cowpox safe through testing. <short pause> Compulsory laws cut deaths nationwide, even before doctors knew microbes existed.",
    "Smallpox jabs stand as Britain's biggest preventive triumph before Germ Theory. <short pause> They pushed Parliament away from laissez-faire toward strict national health rules.",
    "Because Jenner relied on sharp eyesight without germs, new vaccines waited eighty years for Pasteur. <short pause> Parish registers after 1871 show local officers finally overcame resistance.",
  ],
  lesson_3_3: [
    "Scutari Military Hospital, 1856. William Simpson's print shows Florence Nightingale inside a clean ward.",
    "Nightingale stands beside an officer on swept bricks as fresh air fills tall windows. <short pause> Just months earlier, blocked drains and filth had turned Scutari into a death trap.",
    "Before 1854, poor Britons dreaded filthy hospitals. <short pause> Surgeons wore blood-caked coats, sheets went unwashed, and untrained nurses faced drunken 'Mrs Gamp' mockery as infection raged.",
    "Shocking Times war reports sent Nightingale and thirty-eight nurses to Scutari in November 1854. <short pause> Three hundred scrubbing brushes, boiled bedding, unblocked drains, and warm meals cut deaths from 42% to 2%.",
    "Home again, Nightingale backed reform with clear data. Her 1858 Coxcomb chart showed huge blue disease wedges beside tiny battle triangles. <short pause> Her 1859 Notes on Nursing set national ward rules.",
    "Rebuilt across from Parliament, St Thomas's adopted her Pavilion Plan with separate blocks and washable tiled walls. <short pause> Fresh air between airy wings kept stale smells and ward fevers isolated.",
    "Public gifts of £44,000 opened St Thomas's Training School in 1860 under strict matrons. <short pause> Trained Nightingale matrons then carried disciplined hygiene into hospitals across London and Britain.",
    "Three eras trace hospital reform. Paradoxically, Nightingale blamed bad air rather than invisible germs. <short pause> Even so, clean linen, soap, and open Pavilion windows broke infection chains early.",
    "After 1854, hospital buildings, hygiene, and nursing training changed for good. <short pause> Disciplined work raised nursing from lowly domestic labour into a skilled, proud career.",
    "War, press outrage, and clear charts forced Whitehall to act together. <short pause> Probationer logs at St Thomas's record how trained nurses transformed wards years before Germ Theory.",
  ],
  lesson_3_4: [
    "An 1882 medical plate records Joseph Lister's team operating beneath fine antiseptic spray.",
    "A metal steam sprayer sits beside the table, coating air, tools, and wounds in carbolic mist. <short pause> Joseph Lister was applying Pasteur's Germ Theory directly to human operations.",
    "Before 1847, surgery meant terrible speed and agony. Using heavy bone saws, Robert Liston amputated legs in under thirty seconds. <short pause> Early ether irritated patients' lungs and risked dangerous lamp fires.",
    "In November 1847, Edinburgh professor James Young Simpson collapsed after sniffing chloroform, proving its fast deep sleep. <short pause> Religious doubts faded once Queen Victoria accepted chloroform during childbirth in 1853.",
    "Painless sleep sparked a deadly crisis: the Black Period between 1847 and 1865. <short pause> Surgeons cut deeper inside bodies while wearing unwashed coats, driving hospital sepsis deaths past fifty percent.",
    "Everything changed in 1865 when Glasgow surgeon Joseph Lister read Louis Pasteur's Germ Theory. <short pause> Washing hands, knives, and bandages in carbolic acid slashed his ward deaths from 46% to 15%.",
    "Harsh carbolic cracked surgeons' skin, so 1890s theatres replaced killing germs with keeping germs out. <short pause> Washable tiled walls, masks, rubber gloves, and steam sterilisers made aseptic theatres spotless.",
    "Compare surgery's journey from Peter Squire's 1846 ether inhaler to Lister and aseptic rooms. <short pause> By 1900, surgeons opened chests and abdomens safely, leaving blood loss waiting for 1901 blood groups.",
    "Between 1847 and 1900, surgery changed more than in any earlier century. <short pause> Progress stalled briefly during the Black Period because beating pain alone only worsened deep wound infection.",
    "Royal support overcame chloroform doubts, and Germ Theory gave Lister his scientific answer. <short pause> Steam autoclaves and rubber gloves then turned lab science into routine survival records.",
  ],
  lesson_3_5: [
    "Soho, London, August 1854. Doctor John Snow's spot map tracks a deadly ten-day cholera outbreak.",
    "Dark stacked bars cluster beside houses around one Soho street pump. <short pause> Almost every victim within days had drunk directly from the Broad Street water well.",
    "Rapid Victorian growth bred crowded slums and deadly cholera from 1831. <short pause> Clinging to laissez-faire, MPs avoided raising local taxes, leaving the 1848 Public Health Act optional and widely ignored.",
    "Snow tested every Broad Street exception. Workers at the nearby Lion Brewery drank free beer and lived. <short pause> One Hampstead widow drank bottled Soho water and died, prompting Snow to remove the pump handle.",
    "In Table IX, Snow compared two south London water suppliers. <short pause> Homes fed by sewage-polluted downstream Thames pipes suffered 315 deaths per ten thousand versus 37 upstream, yet miasma believers refused proof.",
    "Parliament acted only after the hot Great Stink of 1858 choked MPs beside the Thames. <short pause> Government granted engineer Joseph Bazalgette three million pounds for eighty-two miles of vast brick sewers.",
    "Compulsory reform waited until 1875 after two forces converged. <short pause> Germ Theory proved polluted water carried fatal microbes, while the 1867 Reform Act gave town working men votes, forcing clean-water laws.",
    "Trace public health across three laws. Voluntary 1848 rules failed, whereas Bazalgette's 1858 tunnels cleared London's sewage. <short pause> The compulsory 1875 Public Health Act forced every council to clean water and drains.",
    "John Snow delivered brilliant mapped proof linking cholera straight to sewage-tainted water. <short pause> Even so, his map alone could not end laissez-faire while doctors still could not see bacteria.",
    "Reform took four forces: Snow's map, Bazalgette's sewers after the Stink, Germ Theory, and working-class votes. <short pause> Sanitary reports after 1875 show compulsory clean water permanently ending British cholera.",
  ],
  lesson_4_1: [
    "King's College London, May 1952. Photograph 51 captures an X-ray pattern of damp DNA.",
    "A dark central X-shape marks a sixty-two-hour X-ray exposure of DNA fibres. <short pause> Chemist Rosalind Franklin measured those crisp bands and proved the molecule coiled in a spiral.",
    "Pasteur and Koch had solved infectious germs, yet could not explain inherited conditions like haemophilia or cystic fibrosis. <short pause> Rediscovering Gregor Mendel's pea trials in 1900 proved inheritance, without revealing DNA's code.",
    "At King's College, Franklin and PhD student Raymond Gosling fired narrow X-ray beams through DNA. <short pause> Their sharp Photograph 51 recorded exact helical angles before colleagues quietly shared it with Cambridge rivals.",
    "In April 1953, Francis Crick and James Watson fitted metal plates into a double helix model. <short pause> Matching base pairs showed how DNA copies instructions—and how one copying mistake causes inherited disease.",
    "Later genetics became global big science. From 1990 to 2003, teams across eighteen countries pooled funding and robotic sequencers. <short pause> Together they mapped all three billion base pairs in human DNA.",
    "Today genetic screening reads chromosomes to spot BRCA1 cancer risks or cystic fibrosis before symptoms begin. <short pause> Yet repairing faulty genes inside living patients stays hard, leaving detection ahead of routine cures.",
    "Three leaps connect modern genetics. Photograph 51 exposed the spiral, and Watson and Crick solved copying. <short pause> Global sequencers then mapped the full genome, guiding prevention and targeted screening.",
    "Unlocking DNA in 1953 and mapping the genome by 2003 completed medicine's map of disease cause. <short pause> Inherited genetics now stands clearly alongside microbes and lifestyle factors.",
    "History followed an old pattern too. Just as Harvey mapped blood before safe transfusions, global science solved DNA long before routine gene cures.",
  ],
  lesson_4_2: [
    "Würzburg, December 1895. Wilhelm Röntgen's first X-ray captures Anna Bertha's hand and ring.",
    "A dark wedding ring sits clearly round the finger bones inside Röntgen's shadowy glow. <short pause> Seeing her living skeleton frightened Anna, yet gave doctors sight inside bodies without knives.",
    "Hospitals swiftly installed X-ray tubes to spot fractures and swallowed objects. <short pause> During the First World War, Marie Curie's mobile X-ray vans helped frontline surgeons locate buried shrapnel fast.",
    "Hospitals looked deeper than bones. Blood tests tracked sugar and infection, monitors logged heartbeats, <short pause> and from the 1950s flexible endoscopes guided cameras cleanly into stomachs and airways.",
    "Flat X-rays still blurred soft organs. In 1971, Godfrey Hounsfield's EMI scanner joined X-rays with computers for 3D CT images. <short pause> By the 1980s, MRI magnets mapped brains cleanly without radiation.",
    "Conquering childhood fevers helped Britons live past seventy-five, bringing chronic killers forward. <short pause> Smoking, rich diets, and heavy drinking drove steep rises in heart disease, strokes, and cancer.",
    "Governments turned to prevention to protect hospital wards from overload. <short pause> From 1983 seatbelt laws and Change4Life diets to sugar taxes and the 2007 smoking ban, laws targeted risk.",
    "Three scanning jumps transformed diagnosis. Röntgen revealed bone shadows, while Hounsfield's 1971 CT scanner built 3D slices. <short pause> Modern MRI magnets clarify soft organs alongside laws preventing chronic illness.",
    "Across the twentieth century, painless diagnostic technology replaced uncertain bedside guesswork. <short pause> X-rays, laboratory blood tests, endoscopes, CT, and MRI gave doctors pinpoint internal vision.",
    "Physics and computing transformed how hospitals see inside patients, while chronic disease prompted strict state laws. <short pause> Today high-tech diagnosis and everyday lifestyle prevention work hand in hand.",
  ],
  lesson_4_3: [
    "Park Hospital, Manchester, 5 July 1948. Health Minister Aneurin Bevan opens the National Health Service.",
    "Bevan leans beside thirteen-year-old Sylvia Diggory, Britain's very first NHS hospital patient. <short pause> For the first time, hospital care brought zero crushing bills for her family.",
    "Chemistry first gave doctors internal germ cures. Paul Ehrlich hunted 'magic bullets' to kill microbes safely. <short pause> After 605 trials, Sahachiro Hata proved Salvarsan 606 cured syphilis in 1909, though arsenic stayed toxic.",
    "In 1932, German chemist Gerhard Domagk proved red Prontosil dye saved his dying daughter from blood sepsis. <short pause> French chemists then extracted sulphonamides, slashing deaths from pneumonia and childbirth fever.",
    "Poor families still could not pay GP fees. 1911 insurance left out wives, children, and pensioners. <short pause> Wartime Emergency Medical Service unity and the 1942 Beveridge Report paved the way for Bevan's NHS.",
    "A 1948 leaflet told homes: 'It is not a charity. You are all paying for it as taxpayers.' <short pause> Over eight million newly covered Britons—mostly women and children—won free doctors, glasses, and jabs.",
    "NHS wards adopted bold tools: 1950s kidney dialysis, John Charnley's 1962 artificial hips, transplants, and robotic cuts. <short pause> Longer lives and pricey kit kept stretching state budgets higher.",
    "Three steps reshaped care in Britain. Magic bullets cured infection, while 1942 Beveridge plans rallied wartime hope. <short pause> Launching the NHS in 1948 opened modern care to every family.",
    "From 1909 to 1948, healthcare broke both chemical limits and pay barriers. <short pause> Drugs like Salvarsan and Prontosil killed internal germs, while free care ended fee-based walls.",
    "World War Two sacrifice pushed Britain to fund health care from cradle to grave. <short pause> Today the NHS runs from dialysis to robotic wards while rising costs test its budget.",
  ],
  lesson_4_4: [
    "St Mary's Hospital, London, September 1928. An unwashed agar dish grows blue-green Penicillium mould.",
    "Around that fuzzy mould disc sits a clear ring where deadly staphylococcus dissolved away. <short pause> Alexander Fleming spotted that lucky clue instead of throwing the dish out.",
    "Fleming was a bacteriologist, not a chemist. He named penicillin in 1929 and dabbed broth onto cuts. <short pause> Without chemical skill or funding, he could not make a pure stable drug.",
    "In 1938, Oxford scientists Howard Florey and Ernst Chain reopened Fleming's paper. <short pause> Norman Heatley rigged milk churns, bath tubs, and bedpans until Chain freeze-dried pure brown powder.",
    "In May 1940, four treated mice lived while four died. <short pause> In 1941, policeman Albert Alexander rallied from sepsis—until Oxford's tiny supply ran out in five days.",
    "British works made munitions, so Florey flew to Peoria, Illinois in 1941. <short pause> US loans funded huge vats and twenty-one firms, shipping two point three million D-Day doses.",
    "Fleming, Florey, and Chain won the 1945 Nobel Prize as penicillin saved hundreds of millions. <short pause> Later overuse let germs adapt, breeding tough superbugs like hospital MRSA.",
    "Three leaps took penicillin to war. Chance dropped mould in 1928, and Oxford science made pure powder in 1940. <short pause> Then US war loans built D-Day vials, saved in 1946 British phials.",
    "From one dirty glass dish, penicillin opened the modern antibiotic age. <short pause> Simple cuts, wound sepsis, and lung fever stopped killing healthy people.",
    "No one scientist deserves all the credit. <short pause> Fleming's sharp eye sparked it, Oxford grit purified it, and Second World War funding scaled global survival.",
  ],
  lesson_4_5: [
    "An American magazine page from 1948 promotes Camel cigarettes alongside smiling doctors.",
    "An advert bold headline reads 'More Doctors Smoke Camels', trapping smokers inside its 'T-Zone' slogan. <short pause> Before Richard Doll and Austin Bradford Hill's 1950 study, cigarettes seemed completely harmless.",
    "Heavy smoking turned lung cancer into Britain's deadliest post-war cancer. <short pause> Doll and Hill proved the 1950 link, yet early tumours mimic ordinary coughs, leaving diagnosis dangerously late.",
    "Flat X-rays blurred tiny lung shadows. Now dyes power 3D CT and PET scans to highlight small masses. <short pause> Doctors then pass a thin bronchoscopy camera down the windpipe to take tiny biopsies.",
    "Hospital treatment also leapt ahead. Focused radiotherapy and chemotherapy shrink growths safely. <short pause> Keyhole and robotic surgery—plus rare lung transplants—remove early tumours through tiny chest incisions.",
    "Tumour genetics drives tailored therapy. Labs read cancer DNA mutations to match targeted pills. <short pause> Checkpoint immunotherapy removes brakes on the patient's own T-cells so natural immunity kills cancer cells.",
    "Prevention still saves the most lives. Britain banned TV tobacco adverts in 1965 and raised cigarette taxes. <short pause> England's 2007 indoor smoking ban pushed adult smoking rates steadily down.",
    "Three fronts work together against lung cancer. Sharp CT scans spot early lumps, and radiotherapy or T-cells treat them. <short pause> Strict laws like plain packets with bold warnings stop damage before it starts.",
    "Since Doll and Hill's 1950 breakthrough, scanners, radiotherapy, genetic drugs, and immunotherapy have reshaped care. <short pause> Hospitals now diagnose and target lung tumours with precision unthinkable before 1950.",
    "Because early lung symptoms stay silent, tough public laws proved just as vital as machines. <short pause> Taxes, 2007 workplace bans, and 2016 plain packs make prevention and technology equal partners.",
  ],
  lesson_5_1: [
    "Chateau Wood near Ypres, October 1917. Captain Frank Hurley captures flooded Passchendaele mud.",
    "Narrow wooden duckboards stretch over liquid crater mud between shattered tree stumps. <short pause> Four bearers struggled to balance one wounded man along wet boards under constant artillery shells.",
    "Geography turned the Ypres Salient into a deadly medical trap. <short pause> German batteries held higher ridges on three sides, shelling flooded Flanders clay into impassable swamps.",
    "Even dry trench architecture slowed rescue. Trenches were dug with sharp right-angled bends to block shell blasts. <short pause> Carrying a rigid seven-foot stretcher around tight narrow corners proved agonisingly slow.",
    "Behind the line, narrow communication trenches clogged rapidly. <short pause> Bearers squeezed past supply crates and marching troops, taking four to six hours while bleeding and gas gangrene spread.",
    "Southern chalk terrain opened safer answers. At Arras in 1917, New Zealanders linked chalk caves into twenty kilometres of tunnels. <short pause> Thompson's Cave sheltered 700 beds with electric light and water.",
    "Major offensives swamped every road. On 1 July 1916, the Somme brought 57,470 British casualties in one day. <short pause> The RAMC laid light railways and ran forward care along shattered sectors like Menin Road.",
    "Compare those three Western Front sectors. Passchendaele's deep clay swallowed carts, while Somme chalk turned dusty or muddy. <short pause> Beneath Arras, solid chalk protected deep electric-lit hospitals safely underground.",
    "Frank Hurley's October 1917 Chateau Wood photograph gives vivid eyewitness proof of Passchendaele conditions. <short pause> Shattered trees and flooded craters prove how terrain broke stretcher rescue.",
    "Yet one official photograph from watery Ypres hides dry chalk caves underground at Arras. <short pause> To test real rescue delays across the front, historians check RAMC Field Ambulance War Diaries.",
  ],
  lesson_5_2: [
    "Near Arras, March 1918. A medical officer inspects soldiers' bare feet inside a trench.",
    "Bare feet rest along a sandbagged bench as an officer checks every toe for swelling or rot. <short pause> Winter trench diseases knocked whole divisions out before enemy rifles even fired.",
    "During wet 1914 and 1915, tight boots in freezing mud cut blood flow. <short pause> Over 20,000 British soldiers were hospitalised with trench foot: numb swollen feet turning gangrenous and black.",
    "The army enforced strict daily routines. <short pause> Battalions issued whale oil, three pairs of dry spare socks, wooden duckboards, and strict buddy foot checks to keep soldiers fit.",
    "Warm woollen uniforms bred body lice inside every seam. <short pause> Lice spread trench fever, causing shin pain and relapses in 15% of troops until divisional steam baths baked seams clean.",
    "Flies and dirty latrines bred exhausting diarrhoea from dysentery. <short pause> RAMC teams covered deep latrine pits with quicklime daily and wheeled chlorination water carts to sterilise drinking tanks.",
    "Constant artillery shattered minds too. Over 80,000 British troops suffered shell shock: shaking, mutism, or nightmares. <short pause> While some faced cowardice charges, Edinburgh's Craiglockhart pioneered rest and talking cures.",
    "Non-battle illness drained army strength just like shellfire. <short pause> Daily foot checks, steam baths, chlorinated water, and trauma clinics kept troops fighting even through flooded Ypres winters.",
    "This March 1918 Arras War Office photograph gives clear contemporary proof of routine foot inspections. <short pause> It shows how strictly officers checked toes to catch trench foot early.",
    "Even so, an official 1918 dry-day photograph omits the winter 1914 crisis, body lice, and shell shock. <short pause> To verify real sickness rates across battalions, historians inspect Medical Officer sick logs.",
  ],
  lesson_5_3: [
    "The Somme sector, July 1916. British Vickers machine-gunners fight inside anti-gas hoods.",
    "Round glass goggles and a rubber exhale tube pierce a chemical-soaked canvas PH hood. <short pause> Troops sweated inside stifling cloth masks just to fire through deadly chlorine clouds.",
    "Poison gas was not the main killer; high-explosive artillery was. <short pause> Shells and shrapnel caused 58% of British wounds compared with 39% from bullets, smashing thighs and tearing arteries.",
    "Flanders farmland hid an invisible killer inside shell craters. <short pause> Manured soil held tetanus and gas gangrene bacteria, driven deep into oxygen-starved muscle where infection killed within forty-eight hours.",
    "In April 1915 at Ypres, green chlorine gas flooded lungs. <short pause> Soldiers held urine-soaked pads to faces before PH hoods arrived, soon facing invisible December 1915 phosgene.",
    "Soft 1914 cloth caps left soldiers' skulls exposed above parapets. <short pause> Issuing steel Brodie helmets from late 1915 deflected overhead bursts, slashing fatal head wounds by 80%.",
    "From July 1917, oily mustard gas burned skin and blinded eyes. <short pause> Yet Edward Harrison's 1916 charcoal-filtered Small Box Respirator kept gas deaths under three percent.",
    "Three industrial weapons reshaped frontline survival. <short pause> Brodie helmets blocked overhead shrapnel, early anti-tetanus jabs fought manure bacteria, and Harrison's Box Respirator protected lungs.",
    "The July 1916 Somme photograph confirms how gunners adapted to chemical warfare using PH hoods and goggles. <short pause> Official photographers recorded disciplined soldiers wearing practical anti-gas kit.",
    "Yet a staged 1916 Somme drill photograph omits 1917 mustard gas, Box Respirators, and 58% shell tolls. <short pause> Historians check RAMC Casualty Clearing Station logs to confirm real wound counts.",
  ],
  lesson_5_4: [
    "Boesinghe near Ypres, August 1917. Exhausted bearers wade knee-deep through Passchendaele mud.",
    "Thick sludge cakes six bearers' boots past the knees. <short pause> Four men bore a stretcher on dry roads, yet mud forced six bearers to lift one man.",
    "The Chain of Evacuation began with stretcher bearers under shellfire. <short pause> Carrying water, morphine, and dressings, six to eight men swapped every few hundred yards against sepsis.",
    "Two hundred yards back sat the Regimental Aid Post inside ruined walls or dugouts. <short pause> One doctor and orderlies stopped bleeding, strapped splints, and returned light cases back.",
    "Half a mile back, Field Ambulance units ran Advanced Dressing Stations with tetanus jabs. <short pause> Motor ambulances replaced slow 1914 horse wagons, though winter mud still trapped engines.",
    "Seven to twelve miles back stood Casualty Clearing Stations beside rail lines. <short pause> Staff sorted three triage groups and cut within twenty-four hours to halt gas gangrene.",
    "Trains and smooth canal barges bore patients toward Boulogne and Rouen Base Hospitals. <short pause> Barges spared brain and gut wounds jolts, while QAIMNS nurses, VADs, and FANY women drove nonstop.",
    "Follow those rescue stages back from battle. <short pause> First aid at RAPs fed Dressing Stations, ambulances, and CCS theatres, backed day and night by nurses and FANY drivers.",
    "Taken at Boesinghe in August 1917, the official photograph gives stark eyewitness proof of Passchendaele mud. <short pause> Knee-deep clay shows why Stage One rescue slowed badly.",
    "Yet one wet print leaves out Dressing Stations, CCS tents, canal barges, and dry roads. <short pause> Historians inspect RAMC Field Ambulance War Diaries to check real rescue timings.",
  ],
  lesson_5_5: [
    "Western Front, 1917. Inside a wooden Casualty Clearing Station operating theatre hut.",
    "A glass flask hangs above clean tables and bright lamps beside rubber drip tubes. <short pause> Forward huts brought skilled theatre care within ten miles of frontline guns.",
    "In 1914, peacetime wound stitching failed because shut cuts trapped mud and gangrene inside. <short pause> Doctors turned to debridement: cutting dead flesh away and leaving wounds wide open.",
    "Where deep knives risked main blood tubes, Alexis Carrel and Henry Dakin used gentle fluid. <short pause> Perforated tubes flushed cuts every two hours with buffered sodium hypochlorite, killing germs cleanly.",
    "Sir Robert Jones spread the Thomas splint from late 1915. <short pause> Pulling broken thighs tight stopped bone cutting arteries, lifting leg-fracture survival from 20% to 82%.",
    "Before mobile X-rays arrived, probing blindly with steel hooks tore flesh. <short pause> Marie Curie's vans and British lorries took angled plates beside huts to map deep metal.",
    "Field X-rays still hit strict limits. <short pause> Glass tubes ran hot fast, glass plates broke on bumpy lanes, and X-rays missed muddy khaki cloth.",
    "Surgical teamwork saved thousands of frontline troops. Splints steadied thighs, while debridement and Carrel-Dakin cleared rot. <short pause> Safe cave wards and X-rays brought modern theatres near battle.",
    "The 1917 hut photograph proves forward theatres held electric lamps, clean white linen, and glass flasks. <short pause> It shows how advanced railhead surgery grew.",
    "Because the theatre sits empty between battles, the shot hides rush chaos and hot X-ray tubes. <short pause> Historians check CCS ward books to test real wartime survival.",
  ],
  lesson_5_6: [
    "Western Front, 1917. A preserved portable wooden blood transfusion kit issued to field medics.",
    "A graduated bottle marked 500 to 900 cubic centimetres rests beside glass tubing and lid instructions. <short pause> This kit finally ended having to connect live blood donors straight beside dying soldiers.",
    "Karl Landsteiner mapped blood groups in 1901, yet 1914 blood clotted in tubes within minutes. <short pause> In 1915, Richard Lewisohn added sodium citrate to stop clotting inside stored bottles.",
    "Citrated blood still spoiled after two days, blocking large battle stockpiles. <short pause> In 1916, Peyton Rous and Turner added glucose sugar and ice cooling, storing blood up to four weeks.",
    "In November 1917 at Cambrai, Captain Oswald Robertson used chilled Type O units in ammunition boxes. <short pause> His world-first pre-battle blood bank saved eleven of twenty men dying from shock.",
    "Wartime wounds drove brain surgery leaps too. At Passchendaele in 1917, Harvey Cushing used local anaesthetic and magnets. <short pause> Stopping dangerous brain swelling cut head-wound deaths from 54% to 29%.",
    "At Queen's Hospital, Sidcup, New Zealander Harold Gillies rebuilt shattered faces, jaws, and noses. <short pause> Across over 11,000 operations, his living-skin tubed pedicle grafts launched modern plastic surgery.",
    "Three medical leaps emerged from industrial war. Pre-battle blood banks beat shock, while Cushing halved brain deaths. <short pause> Sidcup wards under Harold Gillies carried reconstructive plastic surgery into peacetime hospitals.",
    "Wellcome's preserved 1917 portable transfusion kit gives physical proof of graduated citrate bottles and glass tubes. <short pause> It demonstrates exactly how mobile hardware equipped forward teams.",
    "An empty kit alone cannot show Cambrai survival figures, brain surgery, or facial grafts. <short pause> Historians turn to Oswald Robertson's clinical papers and Cambrai CCS logs to weigh full results.",
  ],
};

// ---------------------------------------------------------------------------
// 5. Execute Patch, Validate & Write
// ---------------------------------------------------------------------------
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
if (!Array.isArray(data.lessons) || data.lessons.length !== 26) {
  throw new Error(`Expected 26 lessons, got ${data.lessons?.length}`);
}

let allErrors = [];
let totalWordsAll = 0;
let totalSentsAll = 0;
let totalSyllsAll = 0;
let worstMaxSent = 0;
let maxReadingAge = 0;

data.lessons.forEach((lesson, lIdx) => {
  const lid = lesson.lessonId;
  const isCastA = lIdx < 5 || (lIdx >= 10 && lIdx < 15) || lIdx >= 20;
  const fKey = isCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
  const mKey = isCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
  const fVoice = HISTORYSTEP_REVISION_VOICES[fKey];
  const mVoice = HISTORYSTEP_REVISION_VOICES[mKey];
  if (!fVoice || !mVoice) throw new Error(`Missing voice definition: ${fKey} / ${mKey}`);

  // Patch graphics, QC & visual fixes
  patchGraphicsAndQC(lesson);
  const imgFixes = BEAT_IMAGE_PATCHES[lid] || {};
  for (const [bIdxStr, patchObj] of Object.entries(imgFixes)) {
    const beat = lesson.beats[Number(bIdxStr)];
    if (!beat) throw new Error(`Missing beat ${lid}[${bIdxStr}]`);
    for (const [k, v] of Object.entries(patchObj)) {
      if (v === null) delete beat[k];
      else beat[k] = v;
    }
  }

  const newTexts = BEATS_BY_LESSON[lid];
  if (!newTexts || newTexts.length !== 10) {
    throw new Error(`Expected 10 rewritten beats for ${lid}, got ${newTexts?.length}`);
  }

  let lWords = 0;
  let lSents = 0;
  let lSylls = 0;
  let lMaxSent = 0;

  lesson.beats.forEach((beat, bIdx) => {
    const isFem = bIdx === 0 || bIdx % 2 === 1;
    beat.speaker = isFem ? 'Presenter A' : 'Presenter B';
    beat.voiceKey = isFem ? fKey : mKey;
    beat.voiceStyle = (isFem ? fVoice : mVoice).style;
    beat.text = newTexts[bIdx];
    beat.ttsText = applyMedicinePhonetics(beat.text);

    // Per-beat checks
    const deictic = beat.text.match(STRICT_DEICTIC_RE) || beat.ttsText.match(STRICT_DEICTIC_RE);
    if (deictic) allErrors.push(`${lid}/b${bIdx}: Deictic "${deictic[0]}"`);

    const banned = beat.text.match(BANNED_RE) || beat.ttsText.match(BANNED_RE);
    if (banned) allErrors.push(`${lid}/b${bIdx}: Banned term "${banned[0]}"`);

    const src = beat.text.match(SOURCE_SPOKEN_RE) || beat.ttsText.match(SOURCE_SPOKEN_RE);
    if (src) allErrors.push(`${lid}/b${bIdx}: Spoken source label "${src[0]}"`);

    const rawDigits = beat.ttsText.match(/\b\d+\b/g);
    if (rawDigits) {
      allErrors.push(`${lid}/b${bIdx}: Unexpanded digits in ttsText: ${JSON.stringify(rawDigits)} -> ${beat.ttsText}`);
    }

    const r = measureReadability(beat.text);
    lWords += r.totalWords;
    lSents += r.numSents;
    for (const w of sentenceWords(stripTags(beat.text).replace(/[—–]/g, ' '))) {
      lSylls += countSyllables(w);
    }
    if (r.maxSentWords > lMaxSent) lMaxSent = r.maxSentWords;
    if (r.maxSentWords > 24) {
      allErrors.push(`${lid}/b${bIdx}: Sentence ${r.maxSentWords}w > 24w: "${r.longSentExample}"`);
    }
  });

  // Strict-numbers check across lesson graphics vs assigned beat text
  lesson.graphics.forEach((g, gIdx) => {
    const gStr = [g.num, g.top?.num, ...(g.cards || []).map((c) => c.stat || '')].filter(Boolean).join(' ');
    const nums = gStr.match(/\b\d{1,3}(?:,\d{3})+\b/g) || [];
    if (!nums.length) return;
    const spokenJoined = lesson.beats
      .filter((b) => b.graphicIdx === gIdx)
      .map((b) => stripTags(b.text).toLowerCase())
      .join(' ');
    for (const n of nums) {
      if (!spokenJoined.includes(n.toLowerCase()) && !spokenJoined.includes(n.replace(/,/g, ''))) {
        allErrors.push(`${lid}/g${gIdx}: Missing headline figure "${n}" in beat text`);
      }
    }
  });

  const lAvgWps = Number((lWords / Math.max(1, lSents)).toFixed(1));
  const lFk = lWords ? 0.39 * (lWords / lSents) + 11.8 * (lSylls / lWords) - 15.59 : 0;
  const lRa = Number((lFk + 5).toFixed(1));

  if (lMaxSent > worstMaxSent) worstMaxSent = lMaxSent;
  if (lRa > maxReadingAge) maxReadingAge = lRa;

  if (lAvgWps > 14.5) allErrors.push(`${lid}: avgWps ${lAvgWps} > 14.5`);
  if (lRa > 14.5) allErrors.push(`${lid}: readingAge ${lRa} > 14.5`);

  totalWordsAll += lWords;
  totalSentsAll += lSents;
  totalSyllsAll += lSylls;

  console.log(
    `${lid.padEnd(11)} | ${isCastA ? 'Cast A' : 'Cast B'} | ${String(lWords).padStart(3)}w | avgWps=${lAvgWps
      .toFixed(1)
      .padStart(4)} | maxSent=${String(lMaxSent).padStart(2)} | RA=${lRa.toFixed(1)}`
  );
});

const unitAvgWps = Number((totalWordsAll / Math.max(1, totalSentsAll)).toFixed(1));
const unitFk = totalWordsAll
  ? 0.39 * (totalWordsAll / totalSentsAll) + 11.8 * (totalSyllsAll / totalWordsAll) - 15.59
  : 0;
const unitRa = Number((unitFk + 5).toFixed(1));

console.log('---------------------------------------------------------------------');
console.log(
  `UNIT TOTAL  | 26 lessons | ${totalWordsAll}w | avgWps=${unitAvgWps} | worstMaxSent=${worstMaxSent} | unitRA=${unitRa} (maxLessonRA=${maxReadingAge})`
);

if (allErrors.length) {
  console.error(`\nFAIL: ${allErrors.length} error(s):`);
  allErrors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

fs.writeFileSync(DATA_PATH, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
console.log(`\nSuccessfully patched ${DATA_PATH}`);
