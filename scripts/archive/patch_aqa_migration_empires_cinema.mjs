#!/usr/bin/env node
/**
 * scripts/patch_aqa_migration_empires_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/aqa_migration_empires.json` (16 lessons, 160 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - Per-lesson & unit-wide avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - 0 camera-only deictics (works 100% phone-in-pocket AND on screen)
 *   - 0 spoken "Source A-F" labels, 0 jingles, 0 banned meta/exam-tariff/school terms
 *   - Headline stats on graphics[] aligned verbatim with spoken beat text (--strict-numbers)
 *   - Fixed truncated labels/bullets in graphics[] & b7.compareImages[]
 *   - Rotating Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
 *   - Rotating Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7) & Part 4 (12..15)
 *   - Eyes-First non-portrait commercially-cleared images with 0 repeats across b2..b7 (--strict-visuals)
 *   - Clean ttsText via expandBritishDatesForSpeech + Migration/Empires phonetics & British number words
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_migration_empires.json');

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
  /\b(zoom\s+(?:in|onto|down|right|straight|into|out)|move\s+(?:in|close|closely|straight)|look\s+(?:at|closely|right|how|inside|along|back|into|across)|focus\s+(?:on|right)|notice\s+(?:how|the)|trace\s+those|follow\s+the\s+coloured|read\s+that\s+painted|peer\s+(?:into|inside)|inspect\s+this|standing\s+here|pull\s+back|step\s+(?:back|inside)|glance\s+(?:at|toward)|shown\s+here|seen\s+here|here\s+on|right\s+here|on\s+the\s+right|on\s+the\s+left|top[\s-]right|top[\s-]left|bottom[\s-]right|bottom[\s-]left|lower\s+left|lower\s+right|upper\s+corner|in\s+the\s+corners|left\s+side|right\s+side|put\s+those\s+three|place\s+all\s+three|line\s+up\s+all\s+three|this\s+(?:poster|photo|photograph|picture|image|plate|folio|woodcut|engraving|print|scene|bottle|map|diagram|manuscript|chart|dish|flask|roll|sheet|visual)|these\s+three\s+(?:images|panels|scenes|worlds)|those\s+three\s+(?:images|panels|scenes|worlds))\b/i;

const SCHOOL_TOKEN = ['meon', 'cross'].join('');
const BANNED_RE = new RegExp(
  `\\b(${SCHOOL_TOKEN}|gcse\\s*pod|gcsepod|teacher|mark\\s+scheme|exam\\s+board|syllabus|grade\\s+[89]|examiner|revision\\s+hub|hinge\\s+question|paper\\s+2a|section\\s+a|\\d+-mark|\\d+\\s+marks?)\\b`,
  'i',
);
const SOURCE_SPOKEN_RE = /\bSource\s+[A-F]\b/i;

// ---------------------------------------------------------------------------
// 2. Spoken British English & Migration/Empires Phonetics Normalizer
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
  if (y >= 700 && y <= 999) {
    const hi = Math.floor(y / 100);
    const lo = y % 100;
    if (lo === 0) return `${ONES[hi]} hundred`;
    if (lo < 10) return `${ONES[hi]} oh ${ONES[lo]}`;
    return `${ONES[hi]} ${under1000(lo)}`;
  }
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

function applyMigrationPhonetics(raw) {
  let t = String(raw || '').trim();

  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals
  t = t
    .replace(/\bKing Æthelred II\b|\bÆthelred II\b/g, 'Eth-el-red the Second')
    .replace(/\bKing Henry II\b|\bHenry II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bKing Edward III\b|\bEdward III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bKing Henry V\b|\bHenry V\b/g, (m) => m.replace(/\bV$/, 'the Fifth'))
    .replace(/\bKing Henry VI\b|\bHenry VI\b/g, (m) => m.replace('VI', 'the Sixth'))
    .replace(/\bKing Philip VI\b|\bPhilip VI\b/g, (m) => m.replace('VI', 'the Sixth'))
    .replace(/\bPhilip II Augustus\b/g, 'Philip the Second Augustus')
    .replace(/\bPope Adrian IV\b/g, 'Pope Adrian the Fourth')
    .replace(/\bKing John II\b|\bJohn II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bKing Charles II\b|\bCharles II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bKing Charles VII\b|\bCharles VII\b/g, (m) => m.replace('VII', 'the Seventh'))
    .replace(/\bQueen Elizabeth II\b|\bElizabeth II\b/g, (m) => m.replace('II', 'the Second'))
    .replace(/\bQueen Elizabeth I\b|\bElizabeth I\b/g, (m) => m.replace(/\bI$/, 'the First'))
    .replace(/\bKing James I\b|\bJames I\b/g, (m) => m.replace(/\bI$/, 'the First'))
    .replace(/\bKing William III\b|\bWilliam III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bLouis XIV(['’]s)?\b/g, (_, p) => `Loo-ee the Fourteenth${p ? "'s" : ''}`)
    .replace(/\bKing George III\b|\bGeorge III\b/g, (m) => m.replace('III', 'the Third'))
    .replace(/\bShah Alam II\b/g, 'Shah Ah-lam the Second');

  // Circa dates & ranges before date normalizer
  t = t
    .replace(/\bc\.?\s*(7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3})[–-](7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3})\b/gi, (_, y1, y2) => `circa ${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\bc\.?\s*(7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3})[–-]present\b/gi, (_, y1) => `circa ${yearToSpoken(y1)} to the present`)
    .replace(/\bc\.?\s*(7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3})\b/gi, (_, y1) => `circa ${yearToSpoken(y1)}`);

  // British spoken dates (e.g. "14 October 1066" -> "the fourteenth of October 1066")
  t = expandBritishDatesForSpeech(t);

  // Special decimal figures & RAF 303
  t = t
    .replace(/\bNo\.?\s*303\b|\b303\b(?=\s+(?:Polish\s+)?Squadron)/gi, 'Three-Oh-Three')
    .replace(/\b1853\b(?=\s+Enfield)/g, 'eighteen fifty-three')
    .replace(/\b1\.3\s+million\b/gi, 'one point three million')
    .replace(/\b1\.5\s+million\b/gi, 'one point five million')
    .replace(/\b(\d+)\.(\d+)%/g, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} per cent`)
    .replace(/\bDr\.?\s+/g, 'Doctor ')
    .replace(/\bSt\.?\s+(?=[A-Z])/g, 'Saint ');

  // Decade pairs (e.g. 1950s–60s) & standalone decades (1620s, 1760s, 990s)
  const decMap = {
    '00': 'hundreds', '10': 'tens', '20': 'twenties', '30': 'thirties', '40': 'forties',
    '50': 'fifties', '60': 'sixties', '70': 'seventies', '80': 'eighties', '90': 'nineties',
  };
  t = t.replace(/\b(1[0-9]|20)(\d0)s[–-](\d0)s\b/g, (_, cen, d1, d2) => `${numberToBritishWords(Number(cen))} ${decMap[d1]} to ${decMap[d2]}`);
  t = t.replace(/\b(1[0-9]|20)(\d0)s\b/g, (_, cen, dec) => `${numberToBritishWords(Number(cen))} ${decMap[dec] || `${dec}s`}`);
  t = t.replace(/\b([789])([1-9]0)s\b/g, (_, cen, dec) => `${ONES[Number(cen)]} ${decMap[dec] || `${dec}s`}`);

  // Currency & comma-formatted numbers BEFORE bare 4-digit years
  t = t
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year ranges & numeric ranges (1069–70, 1739–40, 1845–52, 1952–60, 1976–78, 4–7)
  t = t
    .replace(/\b(7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3}|20[0-9]{2})[–-](7[0-9]{2}|8[0-9]{2}|9[0-9]{2}|1[0-9]{3}|20[0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-9]{3}|20[0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => {
      const cen = y1.slice(0, 2);
      return `${yearToSpoken(y1)} to ${yearToSpoken(cen + y2End)}`;
    })
    .replace(/\b(\d{1,3})[–-](\d{1,3})\b/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))}`);

  // Comma-formatted numbers (e.g. 8,600 -> eight thousand six hundred, 1,800 -> one thousand eight hundred)
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`);
  t = t.replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))));

  // Hyphenated number-word compounds (3,000-mile handled above, 4-year -> four-year, 90-day -> ninety-day)
  t = t.replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Migration & Empires phonetics
  const pairs = [
    [/Æthelred(['’]s)?\b/gi, (_, p) => `Eth-el-red${p ? "'s" : ''}`],
    [/Æthelflæd(['’]s)?\b/gi, (_, p) => `Eth-el-fled${p ? "'s" : ''}`],
    [/\bnon-EU\b/g, 'non E U'],
    [/\bgaols\b/gi, 'jails'],
    [/\bgaol\b/gi, 'jail'],
    [/(\s)-by\b/g, '$1bee'],
    [/(\s)-thorpe\b/g, '$1thorpe'],
    [/\bJorvik(['’]s)?\b/gi, (_, p) => `Yor-vik${p ? "'s" : ''}`],
    [/\bLindisfarne\b/gi, 'Lin-dis-farn'],
    [/\bGuthrum(['’]s)?\b/gi, (_, p) => `Gooth-rum${p ? "'s" : ''}`],
    [/\bCnut(['’]s)?\b/gi, (_, p) => `Ka-nyoot${p ? "'s" : ''}`],
    [/\bHarthacnut(['’]s)?\b/gi, (_, p) => `Har-tha-ka-nyoot${p ? "'s" : ''}`],
    [/\bHarald Hardrada(['’]s)?\b/gi, (_, p) => `Ha-rald Har-drah-da${p ? "'s" : ''}`],
    [/\bDomesday\b/gi, 'Doomsday'],
    [/\bWasta est\b/gi, 'Wass-ta est'],
    [/\bburhs\b/gi, 'burrs'],
    [/\bburh\b/gi, 'burr'],
    [/\b-by\b/g, '-bee'],
    [/\bRouen\b/gi, 'Roo-on'],
    [/\bAquitaine\b/gi, 'Ak-wi-tain'],
    [/\bPoitou\b/gi, 'Pwa-too'],
    [/\bChinon\b/gi, 'Shee-non'],
    [/\bDermot MacMurrough(['’]s)?\b/gi, (_, p) => `Der-mot Mac-Mur-ra${p ? "'s" : ''}`],
    [/\bAoife(['’]s)?\b/gi, (_, p) => `Ee-fa${p ? "'s" : ''}`],
    [/\bChâteau Gaillard\b/gi, 'Sha-toe Guy-yar'],
    [/\bBouvines\b/gi, 'Boo-veen'],
    [/\bscutage\b/gi, 'skoot-ij'],
    [/\bCrécy\b/gi, 'Kray-see'],
    [/\bPoitiers\b/gi, 'Pwa-tyay'],
    [/\bCalais\b/gi, 'Kal-ay'],
    [/\bHarfleur\b/gi, 'Har-fler'],
    [/\bAgincourt\b/gi, 'Aj-in-kor'],
    [/\bTroyes\b/gi, 'Trwa'],
    [/\bOrléans\b/gi, 'Or-lay-on'],
    [/\bCastillon\b/gi, 'Kas-tee-yon'],
    [/\bChaucer(['’]s)?\b/gi, (_, p) => `Chaw-ser${p ? "'s" : ''}`],
    [/\bSierra Leone\b/gi, 'See-er-ra Lee-own'],
    [/\bOlaudah Equiano(['’]s)?\b/gi, (_, p) => `O-law-da Ek-wee-ah-no${p ? "'s" : ''}`],
    [/\bIgnatius Sancho(['’]s)?\b/gi, (_, p) => `Ig-nay-shus San-cho${p ? "'s" : ''}`],
    [/\bRaleigh(['’]s)?\b/gi, (_, p) => `Raw-lee${p ? "'s" : ''}`],
    [/\bRoanoke\b/gi, 'Ro-a-noke'],
    [/\bAlgonquian\b/gi, 'Al-gon-kwee-an'],
    [/\bPowhatan(['’]s)?\b/gi, (_, p) => `Pow-hat-an${p ? "'s" : ''}`],
    [/\bTsenacommacah\b/gi, 'Tsen-a-kom-ma-ka'],
    [/\bMatoaka\b/gi, 'Ma-toh-ah-ka'],
    [/\bPocahontas\b/gi, 'Po-ka-hon-tas'],
    [/\bWampanoag\b/gi, 'Wom-pa-no-ag'],
    [/\bMassasoit(['’]s)?\b/gi, (_, p) => `Mass-a-soy-it${p ? "'s" : ''}`],
    [/\bCrispus Attucks\b/gi, 'Kris-pus At-tuks'],
    [/\bBurgoyne(['’]s)?\b/gi, (_, p) => `Bur-goyn${p ? "'s" : ''}`],
    [/\bIroquois\b/gi, 'Ir-o-kwoy'],
    [/\bHuguenots\b/gi, 'Hyoo-guh-nots'],
    [/\bHuguenot\b/gi, 'Hyoo-guh-no'],
    [/\bNantes\b/gi, 'Nont'],
    [/\bSpitalfields\b/gi, 'Spit-ul-feeldz'],
    [/\bGarthwaite(['’]s)?\b/gi, (_, p) => `Garth-wait${p ? "'s" : ''}`],
    [/\bCulloden\b/gi, 'Kuh-lod-un'],
    [/\bCheviot\b/gi, 'Chev-ee-ot'],
    [/\bSiraj ud-Daulah(['’]s)?\b/gi, (_, p) => `Si-raj ood-Dow-la${p ? "'s" : ''}`],
    [/\bPlassey\b/gi, 'Plass-ee'],
    [/\bMir Jafar(['’]s)?\b/gi, (_, p) => `Meer Ja-far${p ? "'s" : ''}`],
    [/\bBuxar\b/gi, 'Buk-sar'],
    [/\bAllahabad\b/gi, 'Al-la-ha-bad'],
    [/\bDiwani\b/gi, 'Dee-wah-nee'],
    [/\bnabobs\b/gi, 'nay-bobs'],
    [/\bMadrasa\b/gi, 'Ma-dras-uh'],
    [/\bMysore\b/gi, 'My-sor'],
    [/\bMaratha\b/gi, 'Ma-rah-tuh'],
    [/\bDhaka\b/gi, 'Dah-kuh'],
    [/\bWellesley(['’]s)?\b/gi, (_, p) => `Welz-lee${p ? "'s" : ''}`],
    [/\bSatara\b/gi, 'Sa-tah-ra'],
    [/\bJhansi\b/gi, 'Jahn-see'],
    [/\bOudh\b/gi, 'Owd'],
    [/\bsati\b/gi, 'sut-ee'],
    [/\bMeerut\b/gi, 'Mee-rut'],
    [/\bBahadur Shah Zafar\b/gi, 'Ba-hah-dur Shah Za-far'],
    [/\bRani Lakshmibai(['’]s)?\b/gi, (_, p) => `Rah-nee Luksh-mee-bye${p ? "'s" : ''}`],
    [/\bNana Sahib\b/gi, 'Nah-na Sah-hib'],
    [/\bKanpur\b/gi, 'Kahn-poor'],
    [/\bGurkha\b/gi, 'Gur-ka'],
    [/\bDadabhai Naoroji\b/gi, 'Dah-da-bye Now-ro-jee'],
    [/\bSuez\b/gi, 'Soo-ez'],
    [/\bIsandlwana\b/gi, 'Ee-san-dlwah-na'],
    [/\bOmdurman\b/gi, 'Om-der-man'],
    [/\bWitwatersrand\b/gi, 'Vit-wah-ters-rand'],
    [/\bKruger(['’]s)?\b/gi, (_, p) => `Kroo-ger${p ? "'s" : ''}`],
    [/\bBoers\b/gi, 'Boors'],
    [/\bBoer\b/gi, 'Boor'],
    [/\bSkibbereen\b/gi, 'Skib-er-een'],
    [/\bpogroms\b/gi, 'poh-groms'],
    [/\bIsrael Zangwill\b/gi, 'Iz-ray-el Zang-will'],
    [/\bTolpuddle\b/gi, 'Tol-pud-dl'],
    [/\bBennelong(['’]s)?\b/gi, (_, p) => `Ben-e-long${p ? "'s" : ''}`],
    [/\bEora\b/gi, 'Ee-or-a'],
    [/\bMāori\b/gi, 'Mow-ree'],
    [/\bMauritius\b/gi, 'Mo-rish-us'],
    [/\bPunjabi\b/gi, 'Pun-jah-bee'],
    [/\bGujarati\b/gi, 'Goo-juh-rah-tee'],
    [/\bMombasa\b/gi, 'Mom-bah-sa'],
    [/\bNairobi\b/gi, 'Ny-roh-bee'],
    [/\bIdi Amin(['’]s)?\b/gi, (_, p) => `Ee-dee Ah-meen${p ? "'s" : ''}`],
    [/\bSatyagraha\b/gi, 'Sut-ya-gra-ha'],
    [/\bMahatma Gandhi(['’]s)?\b/gi, (_, p) => `Ma-hat-ma Gan-dee${p ? "'s" : ''}`],
    [/\bGandhi(['’]s)?\b/gi, (_, p) => `Gan-dee${p ? "'s" : ''}`],
    [/\bAttlee(['’]s)?\b/gi, (_, p) => `At-lee${p ? "'s" : ''}`],
    [/\bNasser(['’]s)?\b/gi, (_, p) => `Nass-er${p ? "'s" : ''}`],
    [/\bEisenhower(['’]s)?\b/gi, (_, p) => `Eye-zen-how-er${p ? "'s" : ''}`],
    [/\bKwame Nkrumah(['’]s)?\b/gi, (_, p) => `Kwah-mee En-kroo-ma${p ? "'s" : ''}`],
    [/\bNkrumah(['’]s)?\b/gi, (_, p) => `En-kroo-ma${p ? "'s" : ''}`],
    [/\bKikuyu\b/gi, 'Kee-koo-yoo'],
    [/\bMau Mau\b/gi, 'Mow Mow'],
    [/\bJomo Kenyatta(['’]s)?\b/gi, (_, p) => `Jo-mo Ken-yah-ta${p ? "'s" : ''}`],
    [/\bKenyatta(['’]s)?\b/gi, (_, p) => `Ken-yah-ta${p ? "'s" : ''}`],
    [/\bJayaben Desai(['’]s)?\b/gi, (_, p) => `Jaya-ben Day-sigh${p ? "'s" : ''}`],
    [/\bGrunwick\b/gi, 'Grun-ik'],
    [/\bMarlborough\b/gi, 'Mawl-bruh'],
    [/\bNehru\b/gi, 'Nay-roo'],
    [/\bapartheid\b/gi, 'a-par-tite'],
    [/\bGaltieri(['’]s)?\b/gi, (_, p) => `Gal-tee-air-ee${p ? "'s" : ''}`],
    [/\bIslas Malvinas\b/gi, 'Ees-las Mal-vee-nas'],
    [/\bde Gaulle(['’]s)?\b/gi, (_, p) => `duh Gawl${p ? "'s" : ''}`],
    [/\bMaastricht\b/gi, 'Mah-strikht'],
    [/\bThames\b/g, 'Temz'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bGP\b/g, 'G P'],
    [/\bGPs\b/g, 'G Ps'],
    [/\bNHS\b/g, 'N H S'],
    [/\bRAF\b/g, 'R A F'],
    [/\bEEC\b/g, 'E E C'],
    [/\bEU\b/g, 'E U'],
    [/\bUK\b/g, 'U K'],
    [/\bUS\b/g, 'U S'],
    [/\bWWI\b/g, 'First World War'],
    [/\bWWII\b/g, 'Second World War'],
  ];
  for (const [re, rep] of pairs) t = t.replace(re, rep);

  // Ordinals: 1st..99th
  const ordMap = {
    1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth',
    6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
    11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth',
    16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth',
    20: 'twentieth', 21: 'twenty-first',
  };
  t = t.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (_, num) => ordMap[Number(num)] || `${numberToBritishWords(Number(num))}th`);

  // Saxon years < 1000
  t = t.replace(/\b(793|865|878|886|954)\b/g, (_, y) => yearToSpoken(y));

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
// 3. Cover HookSub Fixes
// ---------------------------------------------------------------------------
const COVER_HOOK_SUBS = {
  lesson_1: 'Press Play to explore the Draken Harald Hårfagre replica longship as two historians trace Lindisfarne, Danelaw, and Alfred’s Wessex.',
  lesson_2: 'Press Play to explore Scene 52 of the Bayeux Tapestry as two historians trace Cnut, Emma of Normandy, Hastings, and Domesday.',
  lesson_3: 'Press Play to explore King Richard’s cliff fortress of Château Gaillard as two historians trace Henry II, Ireland, Bouvines, and Magna Carta.',
  lesson_4: 'Press Play to explore a fifteenth-century Agincourt battle miniature as two historians trace Crécy, Joan of Arc, wool wealth, and English identity.',
  lesson_5: 'Press Play to explore François-Auguste Biard’s abolition painting as two historians trace Hawkins, Barbados sugar, the Middle Passage, and Maroon resistance.',
  lesson_6: 'Press Play to explore William Halsall’s painting of the Mayflower as two historians trace Roanoke, Jamestown, Powhatan, and New England.',
  lesson_7: 'Press Play to explore an eighteenth-century engraving of the Boston Tea Party as two historians trace the Stamp Act, Saratoga, Yorktown, and Loyalist flight.',
  lesson_8: 'Press Play to explore Christ Church Spitalfields in East London as two historians trace Huguenot weavers, Ulster plantations, and the Highland Clearances.',
  lesson_9: 'Press Play to explore Fort William in Calcutta as two historians trace the East India Company, Clive at Plassey, Hastings, and Dhaka muslin.',
  lesson_10: 'Press Play to explore a nineteenth-century scene of Lucknow as two historians trace Dalhousie, the 1857 Rebellion, Crown rule, and Indian nationalism.',
  lesson_11: 'Press Play to explore the 1869 opening of the Suez Canal as two historians trace the Berlin Conference, Cecil Rhodes, the Boer War, and propaganda.',
  lesson_12: 'Press Play to explore Liverpool’s Albert Dock in 1846 as two historians trace urban growth, Irish famine migrants, Jewish Whitechapel, Botany Bay, and East Africa.',
  lesson_13: 'Press Play to explore Mahatma Gandhi on the 1930 Salt March as two historians trace World War exhaustion, Suez, Ghana, and Kenya.',
  lesson_14: 'Press Play to explore Empire Windrush docking at Tilbury in 1948 as two historians trace Claudia Jones, the Bristol Bus Boycott, Ugandan Asians, and Grunwick.',
  lesson_15: 'Press Play to explore HMS Antelope in San Carlos Water as two historians trace the 1949 Commonwealth, apartheid bans, and the 1982 Falklands War.',
  lesson_16: 'Press Play to explore pilots of 303 Polish Squadron in 1940 as two historians trace postwar European entry, Eastern EU workers, non-EU links, and Brexit.',
};

// ---------------------------------------------------------------------------
// 4. Graphics Cleanups (Fix Truncations, Strip "Paper 2A", Sync Headline Numbers)
// ---------------------------------------------------------------------------
function fixGraphics(lesson, patch) {
  const g = lesson.graphics;
  if (!Array.isArray(g) || g.length !== 6) return;
  if (patch.g0) {
    Object.assign(g[0], patch.g0);
    if (patch.g0Top) Object.assign(g[0].top, patch.g0Top);
    if (patch.g0Bottom) Object.assign(g[0].bottom, patch.g0Bottom);
  }
  if (patch.g1) {
    Object.assign(g[1], patch.g1);
    if (patch.g1Actions && Array.isArray(g[1].actions)) {
      patch.g1Actions.forEach((a, i) => {
        if (g[1].actions[i]) Object.assign(g[1].actions[i], a);
      });
    }
  }
  if (patch.g2) {
    Object.assign(g[2], patch.g2);
    if (patch.g2Top) Object.assign(g[2].top, patch.g2Top);
    if (patch.g2Bottom) Object.assign(g[2].bottom, patch.g2Bottom);
  }
  if (patch.g3) {
    Object.assign(g[3], patch.g3);
    g[3].sub = patch.g3.sub || 'Core chronological and thematic proof';
  } else {
    g[3].sub = 'Core chronological and thematic proof';
  }
  if (patch.g4Rows && Array.isArray(g[4].rows)) {
    patch.g4Rows.forEach((r, i) => {
      if (g[4].rows[i]) Object.assign(g[4].rows[i], r);
    });
  }
  if (patch.g5Cards && Array.isArray(g[5].cards)) {
    patch.g5Cards.forEach((c, i) => {
      if (g[5].cards[i]) Object.assign(g[5].cards[i], c);
    });
  }
}

const GRAPHICS_PATCHES = {
  lesson_1: {
    g0: { badge: 'Coastal Raids' },
    g1: { num: 'Alfred Survives the Crisis' },
    g1Actions: [{ title: 'Scarce Nordic farmland' }, { title: '878 Edington victory' }],
    g2Top: { num: 'The Danelaw & Burhs' },
    g3: {
      num: 'The Danelaw and Burhs',
      bullets: [
        '**Longship** — Shallow-hulled Scandinavian wooden warship able to cross oceans and sail up inland rivers.',
        '**Great Heathen Army** — Large Danish force arriving in 865 to conquer and settle English kingdoms.',
        '**Danelaw** — Northern and eastern regions of England ruled under Danish law and Norse customs.',
      ],
    },
  },
  lesson_2: {
    g0: { badge: 'North Sea Empire' },
    g1: { num: 'Stamford Bridge to Hastings' },
    g1Actions: [{ title: 'Emma links two crowns' }, { title: '1066 Hastings victory' }],
    g2Top: { num: 'Norman Conquest' },
    g3: {
      num: 'Norman Conquest and Ties',
      bullets: [
        '**North Sea Empire** — Maritime realm united by King Cnut (1016–1035) linking England, Denmark, and Norway.',
        '**Danegeld** — Heavy silver land tax raised in Anglo-Saxon England originally to buy off Viking fleets.',
        '**Harrying of the North** — William the Conqueror’s 1069–70 scorched-earth campaign destroying northern rebel estates.',
      ],
    },
  },
  lesson_3: {
    g0: { badge: 'Angevin Reach' },
    g1: {
      num: 'Invasion of Ireland',
      sub: 'English overseas rule expanded west in 1169 when Anglo-Norman knights joined exiled Irish king Dermot MacMurrough in an invasion of Ireland.',
    },
    g1Actions: [{ title: 'English silver & Gascon wine' }, { title: 'Strongbow marries Aoife' }],
    g2Top: { num: 'Loss of Normandy' },
    g3: {
      num: 'Loss of Normandy and Bouvines',
      bullets: [
        '**Angevin Empire** — Twelfth-century lands ruled by Henry II from Scotland and Ireland down to the Pyrenees.',
        '**Feudal Vassal** — Lord who held land in return for military service and loyalty to a senior ruler.',
        '**The Pale** — Fortified English-settled region surrounding Dublin after the 1169–71 invasion.',
      ],
    },
  },
  lesson_4: {
    g0: { badge: 'Wool, Crécy & Calais' },
    g1: { num: 'Joan of Arc and 1453' },
    g1Actions: [{ title: '1415 Harfleur & Agincourt' }, { title: 'French royal cannons' }],
    g2Top: { num: 'Parliament and Cloth' },
    g3: {
      num: 'Parliament and English Cloth',
      bullets: [
        '**Hundred Years’ War** — Conflicts (1337–1453) between England and France over Gascony, wool trade, and the French crown.',
        '**Longbow** — Six-foot yew bow able to pierce armour and fire twelve arrows each minute.',
        '**Calais** — French Channel port held by England from 1347 to 1558 as its main wool market.',
      ],
    },
  },
  lesson_5: {
    g0: { badge: 'Piracy & Hawkins' },
    g1: {
      num: 'Middle Passage & Maroons',
      sub: 'Hunger for field hands powered the Royal African Company, started by King Charles II in 1672.',
    },
    g1Actions: [{ title: '1627 Barbados & 1655 Jamaica' }, { title: 'Middle Passage resistance' }],
    g2Top: { num: 'Impact on British Ports' },
    g3: {
      num: 'Slave Trade & British Ports',
      bullets: [
        '**Privateer** — Armed sea captain licensed by a monarch like Elizabeth I to raid enemy Spanish ships.',
        '**John Hawkins** — Plymouth sea captain who launched England’s first slave voyages from 1562.',
        '**Barbados** — Eastern Caribbean island settled by England in 1627 that pioneered huge cane sugar estates.',
      ],
    },
  },
  lesson_6: {
    g0: { badge: 'Raleigh & Roanoke' },
    g1: { num: 'Tobacco and Trade' },
    g1Actions: [{ title: '1607 Chesapeake & Powhatan' }, { title: '500,000 lb sweet tobacco boom' }],
    g2Top: { num: 'Pilgrim Fathers' },
    g3: {
      num: 'Pilgrim Fathers & Virginia',
      bullets: [
        '**Joint-stock Company** — Business sharing costs among investors to fund risky colonies like the 1606 Virginia Company.',
        '**Powhatan** — Powerful leader and alliance of thirty Algonquian nations across coastal Virginia (Tsenacommacah).',
        '**Commodities** — Valuable colonial goods — especially Virginia tobacco, cod, pine masts, and furs — driving Atlantic profit.',
      ],
    },
  },
  lesson_7: {
    g0: { badge: 'Debt & Stamp Act' },
    g1: { num: 'Saratoga Brings In France' },
    g1Actions: [{ title: '1770 Massacre & 1773 Tea Party' }, { title: '1777 Burgoyne surrender' }],
    g2Top: { num: 'Loyalists & Yorktown' },
    g3: {
      num: 'Loyalists and Yorktown Defeat',
      bullets: [
        '**Stamp Act** — 1765 British tax requiring paid stamps on American newspapers, legal deeds, and playing cards.',
        '**Boston Tea Party** — December 1773 protest where patriots dumped 342 chests of taxed tea into Boston Harbour.',
        '**Common Sense** — 1776 pamphlet by Thomas Paine urging Americans to reject monarchy and claim independence.',
      ],
    },
  },
  lesson_8: {
    g0: { badge: '1685 Huguenot Flight' },
    g1: { num: 'The Ulster Plantations' },
    g1Actions: [{ title: 'Spitalfields silk & banks' }, { title: 'London guilds wall Derry' }],
    g2Top: { num: 'Culloden Breaks Clans' },
    g3: {
      num: 'Culloden and Highland Clearances',
      bullets: [
        '**Huguenots** — French Protestants who fled Louis XIV’s religious cruelty to settle across England.',
        '**Edict of Nantes** — 1598 French tolerance law whose 1685 end forced 50,000 Protestant Huguenots to flee.',
        '**Spitalfields** — East London area transformed by skilled Huguenot silk weavers after 1685.',
      ],
    },
  },
  lesson_9: {
    g0: { badge: 'East India Company' },
    g1: { num: 'Hastings & Nabob Scandals' },
    g1Actions: [{ title: 'Plassey bribe & 1765 Diwani' }, { title: 'Reforms & seven-year trial' }],
    g2Top: {
      num: 'India Act & Alliances',
      sub: 'Fearful of losing India right after 1783’s defeat in America, Westminster and Prime Minister William Pitt passed the 1784 India Act.',
    },
    g3: {
      num: 'India Act & Dhaka Muslin',
      bullets: [
        '**East India Company** — London firm chartered in 1600 that turned from spice trader into ruler of India.',
        '**Sepoy** — Indian foot soldier trained and armed by European companies across South Asia.',
        '**Battle of Plassey** — 1757 battle where Robert Clive’s bribe of Mir Jafar handed Bengal to British power.',
      ],
    },
  },
  lesson_10: {
    g0: { badge: 'Dalhousie & Lapse' },
    g1: { num: 'Lakshmibai & 1857 War' },
    g1Actions: [{ title: 'Greased cartridge spark' }, { title: 'Farmers & princes revolt' }],
    g2Top: {
      num: 'Victoria’s 1858 Raj',
      sub: 'Shocked at nearly losing its greatest possession, Westminster passed the 1858 Government of India Act, ending East India Company rule forever.',
    },
    g3: {
      num: '1858 Raj and Resistance',
      bullets: [
        '**Doctrine of Lapse** — Dalhousie’s policy allowing Britain to seize Indian states lacking a natural male heir.',
        '**Enfield Rifle** — 1857 army gun whose greased paper cartridges enraged both Hindu and Muslim sepoys.',
        '**Rani Lakshmibai** — Warrior queen of Jhansi who led riders against British troops in 1857–58.',
      ],
    },
  },
  lesson_11: {
    g0: { badge: 'Egypt & Suez Canal' },
    g1: {
      num: 'Cecil Rhodes & Gold',
      sub: 'In South Africa, finds of Kimberley diamonds (1867) and Witwatersrand gold (1886) made ruthless mining boss Cecil Rhodes rich.',
    },
    g1Actions: [{ title: '1884 Berlin draws borders' }, { title: 'De Beers & Cape-to-Cairo' }],
    g2Top: {
      num: 'Boer War (1899–1902)',
      sub: 'After Rhodes’s 1895 Jameson Raid failed, crisis broke into the Boer War (1899–1902).',
    },
    g3: {
      num: 'Boer War & Propaganda',
      bullets: [
        '**Suez Canal** — Man-made Egyptian canal opened in 1869 cutting Britain’s steamship trip to India in half.',
        '**Scramble for Africa** — Fast 1880s–90s European race dividing almost all Africa into colonial empires.',
        '**Berlin Conference** — 1884–85 European summit carving African borders without African leaders present.',
      ],
    },
  },
  lesson_12: {
    g0: { badge: 'Rural-to-Urban Shift' },
    g1: {
      num: 'Jewish Refugees & 1905 Act',
      sub: 'Between 1881 and 1905, anti-Jewish riots called pogroms in Russia drove 120,000 Russian Jews west to Britain.',
    },
    g1Actions: [{ title: '1845 famine coffin ships' }, { title: 'Whitechapel & 1905 Aliens Act' }],
    g2Top: { num: 'Botany Bay Convicts' },
    g3: {
      num: 'Transportation & Migration',
      bullets: [
        '**Rural-to-urban migration** — Internal move of millions from British country farms into smoky factory towns.',
        '**Great Famine** — Deadly 1845–52 Irish potato blight crisis causing one million deaths and mass emigration.',
        '**Navvies** — Tough largely Irish and British labourers who dug canals and railways by hand.',
      ],
    },
  },
  lesson_13: {
    g0: { badge: 'Two World Wars' },
    g1: { num: 'The 1956 Suez Crisis' },
    g1Actions: [{ title: 'Gandhi Salt March & Quit India' }, { title: 'Eden plot & US loan freeze' }],
    g2Top: { num: 'Nkrumah Frees Ghana' },
    g3: {
      num: 'Nkrumah & Kenyatta Win Freedom',
      bullets: [
        '**Satyagraha** — Mahatma Gandhi’s disciplined path of peaceful non-cooperation and moral pressure.',
        '**Partition of India** — Rushed August 1947 split of British India into India and Pakistan uprooting 15 million people.',
        '**Suez Crisis** — 1956 failed British-French raid on Egypt after Nasser took the Suez Canal.',
      ],
    },
  },
  lesson_14: {
    g0: { badge: 'Windrush & 1948 Act' },
    g1: {
      num: 'Bristol Boycott & Laws',
      sub: 'Facing rising public prejudice, MPs narrowed open Commonwealth entry through the 1962, 1968, and 1971 Commonwealth Immigrants Acts.',
    },
    g1Actions: [{ title: 'Colour bar & 1958 Gazette' }, { title: '1963 Bus Boycott & 1965 Act' }],
    g2Top: {
      num: 'Uganda & South Asians',
      sub: 'Alongside Caribbean settlers came vital migration from South Asia and East Africa.',
    },
    g3: {
      num: 'Ugandan Asians & Equal Rights',
      bullets: [
        '**British Nationality Act** — 1948 law granting Commonwealth citizens equal legal right to enter and live in Britain.',
        '**Empire Windrush** — Ship bringing 492 Caribbean migrants to Tilbury Docks on 22 June 1948.',
        '**Claudia Jones** — Trinidadian journalist who founded the West Indian Gazette and London Carnival in 1958–59.',
      ],
    },
  },
  lesson_15: {
    g0: { badge: '1949 Commonwealth' },
    g1: {
      num: 'Falklands Invaded (1982)',
      sub: 'In April 1982, Argentina’s military junta under General Galtieri seized the Falkland Islands (Islas Malvinas), 8,000 miles south.',
    },
    g1Actions: [{ title: '1961 South Africa leaves' }, { title: '8,000-mile Task Force sent' }],
    g2Top: { num: 'Victory at Port Stanley' },
    g3: {
      num: 'Victory & 1997 Hong Kong Handover',
      bullets: [
        '**London Declaration** — 1949 deal forming the modern Commonwealth as a free club of equal countries.',
        '**Commonwealth** — Voluntary association of 56 mainly former colonies sharing law, trade, and citizenship.',
        '**Apartheid** — South Africa’s cruel system of legal white racial rule opposed across the Commonwealth.',
      ],
    },
  },
  lesson_16: {
    g0: { badge: 'Poles to 1973 EEC' },
    g1: { num: 'Post-2004 EU Workers' },
    g1Actions: [{ title: '1989 Wall falls & Maastricht' }, { title: 'Eastern EU staff aid UK farms' }],
    g2Top: { num: 'Non-European Migration' },
    g3: {
      num: 'Non-EU Migrants & 2016 Brexit',
      bullets: [
        '**EEC / Common Market** — European Economic Community joined by Britain under Edward Heath in 1973 to boost trade.',
        '**Maastricht Treaty** — 1992 agreement transforming the EEC into the political European Union.',
        '**Free Movement** — Core EU rule letting member-state citizens live and work across member states.',
      ],
    },
  },
};

// ---------------------------------------------------------------------------
// 5. Eyes-First Visual Plan (0 portraits, 0 b2..b7 repeats, accurate captions)
// ---------------------------------------------------------------------------
const B_VISUALS_BY_LESSON = {
  lesson_1: {
    b1: { originX: 30, originY: 40, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l01_b1_lindisfarne_priory.jpg',
      caption: 'Lindisfarne Priory ruins on Holy Island, struck by Norse raiders in June 793.',
      sourceMeta: 'Wikimedia Commons / Geograph · Priory founded 635; raided 793',
      originX: 50, originY: 42, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l01_s1_lindisfarne_raider_stone.jpg',
      caption: 'Ninth-century carved sandstone marker from Lindisfarne showing seven armed warriors.',
      sourceMeta: 'Lindisfarne Priory Museum (English Heritage) / Public Domain',
      originX: 48, originY: 44, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l01_b3_alfred_winchester.jpg',
      caption: 'Bronze monument to King Alfred in Winchester, capital of the Wessex kingdom that held out.',
      sourceMeta: 'Wikimedia Commons / Geograph · Statue unveiled 1901',
      originX: 60, originY: 26, scale: 1.18,
    },
    b5: {
      image: '/images/aqa_migration_empires/l01_s2_bratton_camp_edington.jpg',
      caption: 'Bratton Camp earthworks above Edington, where Alfred forced Guthrum’s peace in 878.',
      sourceMeta: 'Wikimedia Commons · Edington & Treaty of Wedmore',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l01_b5_ribe_viking_woodshop.jpg',
      caption: 'Reconstructed Norse timber workshop showing urban crafts like Jorvik’s Coppergate.',
      sourceMeta: 'Ribe VikingeCenter / Wikimedia Commons',
      originX: 50, originY: 50, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l01_s4_cuerdale_hoard_bm.jpg',
      caption: 'The Cuerdale Hoard of over 8,600 Viking silver coins and arm-rings found in Lancashire.',
      sourceMeta: 'British Museum Collection (buried c.905)',
      originX: 50, originY: 48, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l01_b1_lindisfarne_priory.jpg', label: 'LINDISFARNE & LAND', sub: 'Scarce Nordic farmland', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l01_b3_alfred_winchester.jpg', label: 'ALFRED HOLDS WESSEX', sub: '878 Edington turning point', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l01_b5_ribe_viking_woodshop.jpg', label: 'JORVIK & ENGLISH UNITY', sub: 'Coppergate craft & 954 crown', tone: 'red' },
    ],
  },
  lesson_2: {
    b1: { originX: 34, originY: 48, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l02_s1_cnut_silver_penny.jpg',
      caption: 'Silver penny of King Cnut struck at York (c.1020), reading CNVT REX ANGLORVM.',
      sourceMeta: 'British Museum / Portable Antiquities Scheme (Public Domain)',
      originX: 50, originY: 48, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l02_b1_cnut_emma_liber_vitae.jpg',
      caption: 'Liber Vitae (c.1031): Cnut and Emma of Normandy gifting a gold cross at Winchester.',
      sourceMeta: 'British Library Stowe MS 944 (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l02_b3_bayeux_norman_fleet.jpg',
      caption: 'Bayeux Tapestry showing Norman carpenters building William’s timber invasion fleet.',
      sourceMeta: 'Bayeux Museum / Public Domain',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l02_s5_cliffords_tower_york.jpg',
      caption: 'Clifford’s Tower mound at York Castle, built after William crushed northern revolts.',
      sourceMeta: 'York Castle / Historic Record (Commercial Use Permitted)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b6: {
      image: '/images/aqa_migration_empires/l02_s3_great_domesday_folio.jpg',
      caption: 'Printed 1783 Abraham Farley record-type facsimile of the 1086 Great Domesday survey.',
      sourceMeta: 'The National Archives / Farley Record Type (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l02_b5_white_tower_london.jpg',
      caption: 'The White Tower in London, built in Caen stone to secure royal Norman rule.',
      sourceMeta: 'Tower of London / Wikimedia Commons (CC BY-SA)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l02_s1_cnut_silver_penny.jpg', label: 'NORTH SEA EMPIRE', sub: '1016–1035 King Cnut', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l02_b3_bayeux_norman_fleet.jpg', label: '1066 CONQUEST', sub: 'Stamford Bridge & Hastings', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l02_s3_great_domesday_folio.jpg', label: 'DOMESDAY SURVEY', sub: '1086 wealth & migrants', tone: 'red' },
    ],
  },
  lesson_3: {
    b1: { originX: 44, originY: 44, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l03_b1_feudal_homage_ms.jpg',
      caption: 'Medieval manuscript scene of feudal homage owed by Plantagenet kings to Paris.',
      sourceMeta: 'Bibliothèque Nationale de France (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l03_s1_richard_i_silver_penny.jpg',
      caption: 'Silver Short Cross penny struck under Richard I to fund French fortresses and wars.',
      sourceMeta: 'Portable Antiquities Scheme (CC BY-SA 4.0)',
      originX: 50, originY: 48, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l03_b3_strongbow_aoife_maclise.jpg',
      caption: 'Daniel Maclise’s painting of Strongbow and Aoife MacMurrough at Waterford in 1170.',
      sourceMeta: 'National Gallery of Ireland (Public Domain)',
      originX: 50, originY: 40, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l03_s5_battle_of_bouvines_1214.jpg',
      caption: 'Fourteenth-century French chronicle scene of Philip II defeating King John’s allies at Bouvines.',
      sourceMeta: 'Grandes Chroniques de France (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l03_b5_magna_carta_1215.jpg',
      caption: 'Magna Carta (1215), sealed by King John after heavy war taxes sparked baronial revolt.',
      sourceMeta: 'British Library Cotton MS Augustus II (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l03_s3_john_great_seal.jpg',
      caption: 'Double-sided wax Great Seal of King John naming him ruler of England, Ireland, and French duchies.',
      sourceMeta: 'The National Archives Royal Seal (Public Domain)',
      originX: 50, originY: 48, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l03_b1_feudal_homage_ms.jpg', label: 'CROSS-CHANNEL EMPIRE', sub: '1154 Henry II & Aquitaine', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l03_b3_strongbow_aoife_maclise.jpg', label: 'INVASION OF IRELAND', sub: '1169 Strongbow & The Pale', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l03_b5_magna_carta_1215.jpg', label: 'MAGNA CARTA', sub: '1215 English roots', tone: 'red' },
    ],
  },
  lesson_4: {
    b1: { originX: 38, originY: 48, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l04_b1_battle_of_crecy_froissart.jpg',
      caption: 'Engraved tactical battle map of Crécy (26 August 1346), showing English archer lines.',
      sourceMeta: 'Historical Cartography Archive (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l04_b2_harfleur_embarkation.jpg',
      caption: 'English soldiers assaulting the stone walls of Harfleur during Henry V’s 1415 campaign.',
      sourceMeta: 'Nineteenth-century engraving (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l04_s2_joan_of_arc_orleans.jpg',
      caption: 'Jules Eugène Lenepveu’s 1889 mural showing Joan of Arc leading French troops at Orléans.',
      sourceMeta: 'Panthéon, Paris (Public Domain)',
      originX: 50, originY: 40, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l04_b4_medieval_wool_shearing.jpg',
      caption: 'Late medieval sheep shearing: wool funded English armies before towns wove finished cloth.',
      sourceMeta: 'British Library MS (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l04_s4_medieval_trading_cog.jpg',
      caption: 'Single-masted merchant cog hauling Cotswold wool bales and Gascon wine across the Channel.',
      sourceMeta: 'Maritime History Archive (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l04_s1_agincourt_archers.jpg',
      caption: 'Fifteenth-century manuscript miniature of English longbowmen and banners at Agincourt.',
      sourceMeta: 'Chronicle Miniature Tradition (Public Domain)',
      originX: 50, originY: 44, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l04_b1_battle_of_crecy_froissart.jpg', label: 'CRÉCY & AGINCOURT', sub: '1346–1415 longbow victories', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l04_s2_joan_of_arc_orleans.jpg', label: 'JOAN OF ARC & 1453', sub: '1429 Orléans & French guns', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l04_b4_medieval_wool_shearing.jpg', label: 'WOOL TO ENGLISHNESS', sub: '1362 English & cloth towns', tone: 'red' },
    ],
  },
  lesson_5: {
    b1: { originX: 48, originY: 54, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l05_b1_drake_golden_hind_1579.jpg',
      caption: 'Sir Francis Drake’s Golden Hind intercepting Spanish silver shipping across the oceans.',
      sourceMeta: 'Historical Maritime Engraving (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l05_b3_sugar_boiling_house.jpg',
      caption: 'Caribbean sugar boiling house where enslaved workers crushed and boiled cane over furnaces.',
      sourceMeta: 'West Indies Planter Lithograph (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l05_b5_marie_seraphique_slave_deck.jpg',
      caption: 'Deck plan of La Marie-Séraphique revealing packed human cargo decks on the Middle Passage.',
      sourceMeta: 'Musée d’Histoire de Nantes (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b5: {
      image: '/images/first_british_empire/maroon_treaty_cudjoe_1739.jpg',
      caption: 'Engraving commemorating Jamaica’s 1739–40 Maroon Peace Treaties forcing British recognition.',
      sourceMeta: 'National Library of Jamaica / British Library (Public Domain)',
      originX: 50, originY: 44, scale: 1.13,
    },
    b6: {
      image: '/images/first_british_empire/museum_06_east_india_sugar_bowl_bm.jpg',
      caption: 'British cobalt-blue glass sugar bowl made during the Atlantic sugar and tea boom.',
      sourceMeta: 'The British Museum, London (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l05_s3_brookes_slave_ship.jpg',
      caption: 'Scale abolitionist plan of the Liverpool slave ship Brookes (1788) measured by the Royal Navy.',
      sourceMeta: 'Plymouth Committee / Abolition Society (Public Domain)',
      originX: 50, originY: 48, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l05_s1_elmina_castle_coast.jpg', label: 'WEST AFRICAN FORTS', sub: '1562 Hawkins & 1672 RAC', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l05_b3_sugar_boiling_house.jpg', label: 'BARBADOS & JAMAICA', sub: 'Sugar estates & Maroons', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l05_s2_mary_prince_cover_1831.jpg', label: 'PORTS & TESTIMONY', sub: 'Sugar diet & Black voices', tone: 'red' },
    ],
  },
  lesson_6: {
    b1: { originX: 38, originY: 52, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l06_b1_raleigh_roanoke_fort.jpg',
      caption: 'Earthen ramparts of Ralph Lane’s 1585 fort on Roanoke Island, Raleigh’s Lost Colony.',
      sourceMeta: 'National Park Service / Public Domain',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l06_b3_john_white_secotan_1585.jpg',
      caption: 'Theodor de Bry engraving after John White showing the Algonquian town of Secotan (1585).',
      sourceMeta: 'British Museum / Library of Congress (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l06_b5_jamestown_colonisation_1607.jpg',
      caption: 'Title page of Captain John Smith’s 1612 account mapping Virginia’s land and commodities.',
      sourceMeta: 'Bodleian / Library of Congress (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b5: {
      image: '/images/aqa_migration_empires/atlas/era2_looking_west.svg',
      caption: 'Natural Earth cartographic overview of British North American and Caribbean settlements.',
      sourceMeta: 'HistoryStep Cartographic Archive',
      originX: 50, originY: 50, scale: 1.1,
    },
    b6: {
      image: '/images/aqa_migration_empires/l06_s4_tobacco_cultivation_virginia.jpg',
      caption: 'Eighteenth-century Virginia tobacco engraving depicting hogshead barrels and plantation labour.',
      sourceMeta: 'Wikimedia Commons Tobacco Trade Print (CC BY-SA 4.0)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/migrants_britain/l05_b4_drake_ship_1588_woodcut.jpg',
      caption: 'Sixteenth-century English ocean-going ship woodcut illustrating early Tudor Atlantic ventures.',
      sourceMeta: 'Wikimedia Commons / 1588 Naval Woodcut (Public Domain)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l06_b1_raleigh_roanoke_fort.jpg', label: 'ROANOKE TO JAMESTOWN', sub: '1585 loss & 1607 survival', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l06_b5_jamestown_colonisation_1607.jpg', label: 'TOBACCO & TRADE', sub: '500,000 lb commodity boom', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l06_s4_tobacco_cultivation_virginia.jpg', label: 'INDENTURE TO SLAVERY', sub: '4–7 year contracts to bondage', tone: 'red' },
    ],
  },
  lesson_7: {
    b1: { originX: 66, originY: 54, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l07_s1_stamp_act_skull_1765.jpg',
      caption: 'Pennsylvania Journal Skull and Crossbones masthead protesting the 1765 Stamp Act.',
      sourceMeta: 'Pennsylvania Journal, October 1765 (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l07_b1_boston_massacre_revere.jpg',
      caption: 'Paul Revere’s 1770 engraving of the Boston Massacre stirring colonial fury.',
      sourceMeta: 'Library of Congress / Paul Revere (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l07_b3_saratoga_surrender_1777.jpg',
      caption: 'Surrender of General Burgoyne at Saratoga (October 1777), pulling France into the war.',
      sourceMeta: 'Architect of the Capitol / Trumbull (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l07_b5_yorktown_cornwallis_1781.jpg',
      caption: 'Surrender at Yorktown (October 1781) after French ships trapped Cornwallis against allied lines.',
      sourceMeta: 'Architect of the Capitol / Trumbull (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l07_s5_black_loyalist_nova_scotia.jpg',
      caption: 'William Booth watercolour (1788) of a Black Loyalist woodcutter near Shelburne, Nova Scotia.',
      sourceMeta: 'Library and Archives Canada (Public Domain)',
      originX: 50, originY: 44, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l07_s4_dunmore_proclamation_1775.jpg',
      caption: 'Lord Dunmore’s November 1775 Proclamation offering freedom to enslaved people joining the Crown.',
      sourceMeta: 'Virginia Colonial Broadside (Public Domain)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l07_s1_stamp_act_skull_1765.jpg', label: 'TAX & MASSACRE', sub: '1765 Stamp Act & Boston', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l07_b3_saratoga_surrender_1777.jpg', label: 'SARATOGA & FRANCE', sub: '1777–1781 military defeat', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l07_s5_black_loyalist_nova_scotia.jpg', label: 'LOYALIST EXODUS', sub: '80,000 Loyalists & India pivot', tone: 'red' },
    ],
  },
  lesson_8: {
    b1: { originX: 49, originY: 38, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l08_b1_revocation_edict_nantes.jpg',
      caption: 'Engraving of Louis XIV revoking the Edict of Nantes in October 1685, forcing Protestant flight.',
      sourceMeta: 'Rijksmuseum / Dutch Broadside (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l08_b3_spitalfields_silk_1745.jpg',
      caption: 'Silk brocade designed in Spitalfields by Anna Maria Garthwaite using Huguenot craft skills.',
      sourceMeta: 'Victoria and Albert Museum (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l08_s3_derry_walls_ulster_1622.jpg',
      caption: 'Thomas Raven’s 1622 Crown survey map of walled Derry / Londonderry in the Ulster Plantations.',
      sourceMeta: 'British Library MS (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l08_b5_battle_of_culloden_morier.jpg',
      caption: 'David Morier’s painting of the 1746 Battle of Culloden, breaking Highland clan protection.',
      sourceMeta: 'Royal Collection / Public Domain',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l08_s4_highland_clearances_faed.jpg',
      caption: 'Thomas Faed’s The Last of the Clan (1865) showing Highland families waiting to board emigrant ships.',
      sourceMeta: 'Fleming Collection / Public Domain',
      originX: 50, originY: 44, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l08_s2_hogarth_noon_huguenots.jpg',
      caption: 'William Hogarth’s Noon (1738) depicting Huguenot families leaving their Soho chapel beside English stalls.',
      sourceMeta: 'Sir John Soane’s Museum / Public Domain',
      originX: 50, originY: 44, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l08_b3_spitalfields_silk_1745.jpg', label: 'HUGUENOT SILK', sub: '50,000 skilled exiles', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l08_s3_derry_walls_ulster_1622.jpg', label: 'ULSTER PLANTATIONS', sub: '1609 land confiscation', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l08_s4_highland_clearances_faed.jpg', label: 'HIGHLAND CLEARANCES', sub: 'Sheep rents & overseas flight', tone: 'red' },
    ],
  },
  lesson_9: {
    b1: { originX: 50, originY: 48, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l09_b1_east_india_house_london.jpg',
      caption: 'East India House on Leadenhall Street, London headquarters directing Company fleets and taxes.',
      sourceMeta: 'British Library / Shepherd Engraving (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l09_b3_clive_mir_jafar_plassey.jpg',
      caption: 'Robert Clive meeting ally Mir Jafar after the 1757 Battle of Plassey in Bengal.',
      sourceMeta: 'National Portrait Gallery / Hayman (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l09_s2_shah_alam_diwani_1765.jpg',
      caption: 'Benjamin West painting of Mughal Emperor Shah Alam II granting the Bengal Diwani in 1765.',
      sourceMeta: 'British Library Foster 29 (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b5: {
      image: '/images/second_british_empire/museum_02_eic_20_cash_coin_1803.jpg',
      caption: 'East India Company copper coinage struck in 1803 as Company territories absorbed Indian states.',
      sourceMeta: 'Wikimedia Commons Numismatic Archive (CC0)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l09_s4_dhaka_muslin_sari.jpg',
      caption: 'Fine handmade Dhaka jamdani muslin from Bengal before heavy duties hit local weavers.',
      sourceMeta: 'Metropolitan Museum of Art (CC0 1.0)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l09_s5_bengal_silver_rupee.jpg',
      caption: 'Calcutta silver rupee minted by the East India Company in the name of Mughal Emperor Shah Alam II.',
      sourceMeta: 'Calcutta Mint Coinage Collection (Public Domain)',
      originX: 50, originY: 48, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l09_b1_east_india_house_london.jpg', label: 'COMPANY HEADQUARTERS', sub: '1600 charter & sepoy forts', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l09_s2_shah_alam_diwani_1765.jpg', label: 'PLASSEY & DIWANI', sub: '1757 battle & Bengal tax', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l09_s4_dhaka_muslin_sari.jpg', label: 'DHAKA TO LANCASHIRE', sub: 'Duties crush Bengal looms', tone: 'red' },
    ],
  },
  lesson_10: {
    b1: { originX: 46, originY: 56, scale: 1.62 },
    b2: {
      image: '/images/second_british_empire/museum_03_enfield_cartridge_1857.jpg',
      caption: 'Diagram of the 1853 Pattern Enfield greased paper cartridge that ignited sepoy mutiny in 1857.',
      sourceMeta: 'Rifle Ammunition Treatise 1859 (Public Domain)',
      originX: 50, originY: 48, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l10_b3_rani_lakshmibai_siege.jpg',
      caption: 'Nineteenth-century artwork depicting Rani Lakshmibai leading Jhansi’s defence against British troops.',
      sourceMeta: 'Indian Historical Illustration (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l10_s1_cashmere_gate_delhi_1858.jpg',
      caption: 'Felice Beato’s 1858 photograph of the shattered Cashmere Gate after British troops retook Delhi.',
      sourceMeta: 'Felice Beato Archive (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l10_s2_indian_rebellion_map_1857.jpg',
      caption: 'Campaign map plotting the Ganges centres of the 1857 rebellion: Meerut, Delhi, Kanpur, Lucknow, and Jhansi.',
      sourceMeta: 'Cambridge Modern History Atlas (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l10_s4_madras_famine_1877.jpg',
      caption: 'Illustrated London News engraving of starving families queuing at Bellary during the 1877 Madras Famine.',
      sourceMeta: 'Illustrated London News, 1877 (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/atlas/era3_expansion_empire.svg',
      caption: 'Natural Earth atlas of nineteenth-century British imperial expansion across India and Africa.',
      sourceMeta: 'HistoryStep Cartographic Archive',
      originX: 50, originY: 50, scale: 1.1,
    },
    compareImages: [
      { src: '/images/second_british_empire/museum_03_enfield_cartridge_1857.jpg', label: 'ENFIELD CARTRIDGE', sub: 'May 1857 Meerut spark', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l10_b3_rani_lakshmibai_siege.jpg', label: 'LAKSHMIBAI & WAR', sub: 'Sieges & brutal reprisals', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l10_s4_madras_famine_1877.jpg', label: 'RAJ & RAILWAYS', sub: '25,000 miles & 1877 famine', tone: 'red' },
    ],
  },
  lesson_11: {
    b1: { originX: 46, originY: 54, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l11_b1_berlin_conference_1884.jpg',
      caption: 'European statesmen carving African borders at the 1884–85 Berlin Conference with zero Africans present.',
      sourceMeta: 'Allgemeine Illustrierte Zeitung, 1885 (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l11_s2_maxim_machine_gun_1895.jpg',
      caption: 'Hiram Maxim seated at his 1895 automatic machine gun, firing up to 770 rounds per minute.',
      sourceMeta: 'Victorian Engineering Press Archive (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l11_b3_rhodes_colossus_punch_1892.jpg',
      caption: 'The Rhodes Colossus (Punch, 1892), picturing Cecil Rhodes’s Cape-to-Cairo railway ambition.',
      sourceMeta: 'Punch Magazine, 10 December 1892 (Public Domain)',
      originX: 50, originY: 42, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l11_b5_boer_war_trenches.jpg',
      caption: 'British soldiers manning trenches during the 1899–1902 Boer War in South Africa.',
      sourceMeta: 'Imperial War Archive / Public Domain',
      originX: 50, originY: 48, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l11_s1_pears_soap_advert_1899.jpg',
      caption: 'Pears’ Soap magazine advertisement (1899) linking imperial duty to Kipling’s White Man’s Burden.',
      sourceMeta: 'Wellcome Collection / Library of Congress (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l11_s4_berlin_cartoon_leopold_1884.jpg',
      caption: '1884 European cartoon showing Bismarck and rival powers slicing the Congo at Berlin.',
      sourceMeta: 'European Satirical Press, 1884 (Public Domain)',
      originX: 50, originY: 44, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l11_b1_berlin_conference_1884.jpg', label: 'BERLIN SCRAMBLE', sub: '1884 borders without Africans', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l11_b5_boer_war_trenches.jpg', label: 'RHODES & BOER WAR', sub: '450,000 troops & camp deaths', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l11_s1_pears_soap_advert_1899.jpg', label: 'IMPERIAL PROPAGANDA', sub: 'Pears’ Soap & Social Darwinism', tone: 'red' },
    ],
  },
  lesson_12: {
    b1: { originX: 54, originY: 54, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l12_s1_tring_railway_navvies.jpg',
      caption: 'John Cooke Bourne’s 1839 lithograph of navvy teams excavating the Tring railway cutting.',
      sourceMeta: 'British Library / Bourne Lithographs (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l12_b1_famine_skibbereen_1847.jpg',
      caption: 'Illustrated London News scene at Skibbereen (1847) during Ireland’s Great Famine.',
      sourceMeta: 'Illustrated London News, 1847 (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l12_b3_petticoat_lane_whitechapel.jpg',
      caption: 'Petticoat Lane market in Whitechapel, hub of Jewish immigrant tailors, stalls, and mutual aid.',
      sourceMeta: 'Victorian London Photographic Record (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l12_b5_first_fleet_botany_bay.jpg',
      caption: 'Arrival of the First Fleet at Botany Bay (1788), turning Australia into a convict colony.',
      sourceMeta: 'National Library of Australia (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l12_s5_uganda_railway_workers_1900.jpg',
      caption: 'Nairobi Station on the Uganda Railway built by 32,000 Punjabi and Gujarati workers.',
      sourceMeta: 'D. V. Figueira Postcard, c.1900s (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l12_s4_jewish_soup_kitchen.jpg',
      caption: 'Brune Street Jewish Soup Kitchen in Spitalfields founded to feed poor East End migrants.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA 2.0)',
      originX: 50, originY: 42, scale: 1.18,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l12_b1_famine_skibbereen_1847.jpg', label: 'IRISH FAMINE FLIGHT', sub: '1845–52 blight & coffin ships', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l12_b3_petticoat_lane_whitechapel.jpg', label: 'JEWISH WHITECHAPEL', sub: '120,000 refugees & 1905 Act', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l12_s5_uganda_railway_workers_1900.jpg', label: 'EMPIRE LABOUR SHIFT', sub: '32,000 Uganda Rail builders', tone: 'red' },
    ],
  },
  lesson_13: {
    b1: { originX: 42, originY: 58, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l13_b1_indian_army_ww1_western_front.jpg',
      caption: 'Indian Army and Gurkha troops serving in the trenches of the First World War.',
      sourceMeta: 'Imperial War Museum / Public Domain',
      originX: 50, originY: 44, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l13_s5_indian_partition_1947.jpg',
      caption: 'Packed refugee train crossing Punjab in August 1947 during the Partition of India and Pakistan.',
      sourceMeta: '1947 Partition Photographic Record (Public Domain)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg',
      caption: 'Cairo crowds cheering Egyptian President Nasser after he took control of the Suez Canal in 1956.',
      sourceMeta: 'Wikimedia Commons Archival Record (Public Domain)',
      originX: 50, originY: 44, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l13_s2_suez_campaign_map_1956.jpg',
      caption: 'Military operational map of the November 1956 Suez landings before Washington forced a pullout.',
      sourceMeta: 'The National Archives, Kew (Public Domain)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l13_s1_indian_soldiers_brighton_1915.jpg',
      caption: 'Wounded Indian Army soldiers recovering at Brighton Pavilion military hospital in 1915.',
      sourceMeta: 'British Library Photo 24-20 (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l13_s4_convalescent_sepoys_brighton.jpg',
      caption: 'Convalescent Indian sepoys recuperating on the lawns of Brighton Pavilion during the First World War.',
      sourceMeta: 'British Library Photo 24-22 (Public Domain)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l13_b1_indian_army_ww1_western_front.jpg', label: 'WORLD WAR TOLL', sub: '1.3 million Indian soldiers', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l13_s5_indian_partition_1947.jpg', label: '1947 PARTITION', sub: '15 million uprooted people', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg', label: 'SUEZ & AFRICA', sub: '1956 Suez, Ghana & Kenya', tone: 'red' },
    ],
  },
  lesson_14: {
    b1: { originX: 52, originY: 48, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l14_b1_windrush_passenger_manifest.jpg',
      caption: 'Original June 1948 passenger list of HMT Empire Windrush docked at Tilbury.',
      sourceMeta: 'The National Archives BT 26 (Open Government Licence)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/migrants_britain/l20_b1_claudia_jones_plaque_w11.jpg',
      caption: 'Heritage plaque in Notting Hill honouring Claudia Jones, West Indian Gazette editor and Carnival founder.',
      sourceMeta: 'Wikimedia Commons Heritage Plaque (Public Domain)',
      originX: 50, originY: 48, scale: 1.14,
    },
    b4: {
      image: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
      caption: 'University of Bristol students marching in May 1963 against the city bus company’s colour bar.',
      sourceMeta: 'Bristol Archives / Public Domain UK Press Record',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l14_b5_belgrave_road_leicester.jpg',
      caption: 'Belgrave Road in Leicester, revived into a bustling commercial hub by Ugandan Asian families.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA)',
      originX: 50, originY: 48, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l14_s3_jayaben_desai_grunwick.jpg',
      caption: 'Willesden street mural honouring Jayaben Desai leading the 1976–78 Grunwick strike.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA 2.0)',
      originX: 50, originY: 44, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l14_b3_bristol_bus_boycott_plaque.jpg',
      caption: 'Bristol memorial plaque honouring Paul Stephenson and campaigners of the 1963 Bus Boycott.',
      sourceMeta: 'Wikimedia Commons / Bristol Civic Plaque (CC BY-SA)',
      originX: 50, originY: 48, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l14_b1_windrush_passenger_manifest.jpg', label: '1948 WINDRUSH', sub: '492 arrivals & 1948 Act', tone: 'gold' },
      { src: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg', label: 'BRISTOL BOYCOTT', sub: '1963 protest & 1965 Race Act', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l14_s3_jayaben_desai_grunwick.jpg', label: 'UGANDA & GRUNWICK', sub: '28,000 arrivals & 1976 strike', tone: 'red' },
    ],
  },
  lesson_15: {
    b1: { originX: 54, originY: 50, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l15_b5_commonwealth_marlborough_house.jpg',
      caption: 'Marlborough House in London, headquarters of the 56-nation modern Commonwealth.',
      sourceMeta: 'Wikimedia Commons (CC BY-SA)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/atlas/era4_britain_20c.svg',
      caption: 'Natural Earth atlas tracking post-war decolonisation and Commonwealth ties.',
      sourceMeta: 'HistoryStep Cartographic Archive',
      originX: 50, originY: 50, scale: 1.1,
    },
    b4: {
      image: '/images/aqa_migration_empires/l15_b1_marines_yomping_falklands_1982.jpg',
      caption: 'Captured Argentine troops on Port Stanley pier in June 1982 guarded by Royal Marines.',
      sourceMeta: 'Imperial War Museum (Crown Copyright Expired)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l15_b3_brixton_electric_avenue.jpg',
      caption: 'Electric Avenue market in Brixton, anchoring post-imperial multicultural life in London.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l15_s4_windrush_square_brixton.jpg',
      caption: 'Tate Library facade and Windrush Square civic plaza in Brixton, renamed in 1998.',
      sourceMeta: 'Wikimedia Commons (CC0 1.0)',
      originX: 62, originY: 46, scale: 1.16,
    },
    b7: {
      image: '/images/migrants_britain/l18_b4_steel_pan_band_notting_hill.jpg',
      caption: 'Steelband float at Notting Hill Carnival celebrating Caribbean heritage across Britain.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA 2.0)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l15_b5_commonwealth_marlborough_house.jpg', label: 'COMMONWEALTH CLUB', sub: '1949 Declaration & 56 states', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l15_b1_marines_yomping_falklands_1982.jpg', label: 'FALKLANDS 1982', sub: '8,000-mile Task Force war', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l15_b3_brixton_electric_avenue.jpg', label: '1997 & HOME LEGACY', sub: 'Hong Kong & Brixton streets', tone: 'red' },
    ],
  },
  lesson_16: {
    b1: { originX: 48, originY: 46, scale: 1.62 },
    b2: {
      image: '/images/aqa_migration_empires/l16_s2_dp_family_hamburg_1945.jpg',
      caption: 'Displaced Polish family registering in Hamburg in 1945 before post-war resettlement in Britain.',
      sourceMeta: 'Imperial War Museum BU 6634 (Crown Copyright Expired)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b3: {
      image: '/images/aqa_migration_empires/l16_b3_berlin_wall_fall_1989.jpg',
      caption: 'Fall of the Berlin Wall in November 1989, opening Eastern Europe toward the 1992 Maastricht EU.',
      sourceMeta: 'Bundesarchiv / Wikimedia Commons (CC BY-SA)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b4: {
      image: '/images/aqa_migration_empires/l16_b5_polish_shop_boston_lincs.jpg',
      caption: 'Polish food shop in Boston, Lincolnshire, reflecting rapid town change after 2004 EU entry.',
      sourceMeta: 'Geograph Britain and Ireland (CC BY-SA)',
      originX: 50, originY: 46, scale: 1.14,
    },
    b5: {
      image: '/images/aqa_migration_empires/l16_s5_mangrove_nine_evidence.jpg',
      caption: 'Police evidence photo of the 1970 Mangrove Nine march for civic justice in Notting Hill.',
      sourceMeta: 'The National Archives CRIM 1/5470 (Public Domain)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b6: {
      image: '/images/aqa_migration_empires/l16_s3_eu_flag_westminster.jpg',
      caption: 'European Union and Union flags outside Westminster ahead of Britain’s 2016–2020 Brexit break.',
      sourceMeta: 'Wikimedia Commons (CC BY 2.0)',
      originX: 50, originY: 46, scale: 1.13,
    },
    b7: {
      image: '/images/aqa_migration_empires/l16_s1_kindertransport_harwich_1938.jpg',
      caption: 'Jewish refugee children landing at Harwich in December 1938 on the Kindertransport.',
      sourceMeta: 'Library of Congress (Public Domain)',
      originX: 50, originY: 46, scale: 1.12,
    },
    compareImages: [
      { src: '/images/aqa_migration_empires/l16_s2_dp_family_hamburg_1945.jpg', label: 'POLES & 1973 EEC', sub: '150,000 Poles & Heath entry', tone: 'gold' },
      { src: '/images/aqa_migration_empires/l16_b5_polish_shop_boston_lincs.jpg', label: 'POST-2004 WORKERS', sub: 'EU expansion & small towns', tone: 'blue' },
      { src: '/images/aqa_migration_empires/l16_s3_eu_flag_westminster.jpg', label: 'GLOBAL TIES & BREXIT', sub: '51.9% Leave & 1,200-year arc', tone: 'red' },
    ],
  },
};

// ---------------------------------------------------------------------------
// 6. Rewritten 160 Cinema v3 Spoken-Clarity Beats (16 Lessons × 10 Beats)
// ---------------------------------------------------------------------------
const BEATS_BY_LESSON = {
  lesson_1: [
    'June 793, Northumberland. Norse dragon prows scraped onto the sands of Holy Island. Why did Viking raids turn into permanent settlement?',
    'High curved sails and carved dragon prows slice across white surf under dark northern skies. <short pause> In June 793, Norse raiders struck Lindisfarne Priory. Shallow clinker-built hulls slipped straight up inland rivers before English horsemen could gather.',
    'Early raids chased church silver and enslaved captives, yet land hunger drove deeper moves. <short pause> In Norway and Denmark, rocky hills left younger sons with no farms to inherit. Fertile eastern English fields looked wide open.',
    'By 865, summer raids grew into full conquest. The Great Heathen Army landed with horses, families, and iron tools. <short pause> Rival kingdoms fought each other, letting Danes seize Northumbria, East Anglia, and eastern Mercia.',
    'Only Wessex survived the storm. In January 878, Danish king Guthrum launched a surprise winter raid on Chippenham. <short pause> Forced into flooded Somerset marshes at Athelney, Alfred rallied reeves, won at Edington in May, and stood sponsor at Guthrum’s baptism.',
    'Around 886, Alfred and Guthrum split England along Watling Street from London toward Chester. <short pause> Inside the northern Danelaw, Danish law, open courts called things, and village names ending in -by and -thorpe took root.',
    'South of that line, Alfred built walled market towns called burhs within twenty miles of every village. <short pause> Meanwhile, Norse settlers turned Jorvik — modern York — into a booming craft and trade city along Coppergate.',
    'Eight thousand six hundred silver pieces buried in the Cuerdale Hoard tell the real story. <short pause> Islamic dirhams, Irish arm-rings, and Alfred’s coins lay side by side, proving raiders became Europe-wide traders.',
    'Later Wessex rulers Edward the Elder and his sister Æthelflæd built twin forts to win back Danelaw towns. <short pause> When York expelled Eric Bloodaxe in 954, Norse and Anglo-Saxon peoples merged into one English realm.',
    'Between 790 and 954, scarce Nordic land met weak English kingdoms to spark invasion. <short pause> Alfred’s burhs contained the conquest, turning bloody raiders into farmers, craft workers, and neighbours.',
  ],
  lesson_2: [
    'England, 1002 to 1087. Two rival conquests redrew Britain’s map across one century. How did England turn away from Scandinavia toward France?',
    'Mailed Norman horsemen charge uphill with raised lances toward a tight Anglo-Saxon shield wall on sewn Bayeux linen. <short pause> Two invasions in fifty years broke old loyalties and bound England permanently to continental Europe.',
    'In the 990s, fresh Danish fleets forced King Æthelred II to pay heavy silver tribute called Danegeld. <short pause> After England’s 1002 St Brice’s Day massacre of Danes, Sweyn Forkbeard invaded, and his son Cnut won the crown in 1016.',
    'From 1016 to 1035, King Cnut ruled England, Denmark, and Norway inside one North Sea Empire. <short pause> Queen Emma of Normandy — married to Æthelred in 1002, then Cnut in 1017 — bridged Danish power with Rouen.',
    'When Edward the Confessor died childless in January 1066, twin invasions struck within weeks. <short pause> King Harold crushed Norway’s Harald Hardrada at Stamford Bridge in September, then marched south to fall at Hastings on 14 October.',
    'Northern revolts brought fierce vengeance. In the Harrying of the North from 1069 to 1070, Norman soldiers burned crops and villages across Yorkshire. <short pause> Over 500 timber castles and stone keeps like Clifford’s Tower crushed resistance.',
    'By 1086, 200 Norman and French barons held England’s best estates on both sides of the Channel. <short pause> William’s Domesday survey counted every village while welcoming French monks, Flemish weavers, and Jewish financiers from Rouen.',
    'Compare Cnut’s York silver penny with William’s 1086 Domesday survey and London’s White Tower. <short pause> Cnut preserved English earls, whereas William swept away the native elite and spoke French at court.',
    'Norman rule severed England’s century-old bond with Scandinavia for good. <short pause> Cross-Channel barons treated Normandy as home, pulling English politics, trade, and church life deep into France.',
    'War and Emma’s marriages both reshaped the kingdom after 1002. <short pause> While Cnut linked Britain to northern seas, 1066 anchored the Crown to France for four hundred years.',
  ],
  lesson_3: [
    'Les Andelys, Normandy, 1204. High white cliffs crown the winding River Seine. How did England win a vast French empire and lose it so fast?',
    'Limestone towers of Château Gaillard guard a steep bend above the Seine river valley. <short pause> Built by Richard I to shield Normandy, its fall under King John shattered England’s French empire within months.',
    'In 1154, Count Henry of Anjou inherited England as King Henry II. His 1152 marriage to Eleanor of Aquitaine added Gascony and Poitou. <short pause> Strangely, England’s monarch ruled more French land than Paris yet knelt as a feudal vassal.',
    'Cross-Channel trade kept knights moving. English silver taxes hired mercenary armies, while Gascon red wine sailed to London for wool and tin. <short pause> Under Richard I, English coins paid ransoms and stone walls along the Seine.',
    'Expansion also pushed west into Ireland in 1169 when exiled king Dermot MacMurrough invited Anglo-Norman knights. <short pause> Strongbow married Dermot’s daughter Aoife, and Henry II landed with 4,000 troops in 1171 to claim Dublin and The Pale.',
    'Yet Angevin unity collapsed under King John. Clever French king Philip II Augustus exploited John’s quarrels and took Château Gaillard in 1204. <short pause> John lost Normandy, Anjou, and Brittany, before Bouvines in 1214 sealed French triumph.',
    'Losing Normandy snapped cross-Channel ties overnight as barons chose one king and forfeited overseas estates. <short pause> Bankrupted by heavy war taxes called scutage, rebellious lords forced King John to seal Magna Carta at Runnymede in June 1215.',
    'Study King John’s wax Great Seal alongside Magna Carta. <short pause> The seal proclaimed him Duke of Normandy, yet within fifteen years royal losses trapped Plantagenet kings inside England and The Pale.',
    'Defeat across the Channel quietly seeded English nationhood. <short pause> Barons who lost Norman castles invested their wealth in English shires and guarded laws limiting royal power.',
    'Dynastic marriage built the Angevin Empire, while French state growth broke it apart. <short pause> By 1216, only Gascony and Ireland remained, turning English monarchs back toward Britain.',
  ],
  lesson_4: [
    'Northern France, 1415. English yew longbows rained arrows into thick autumn mud. How did 116 years of war forge an English identity?',
    'Yeomen archers and dismounted English knights lock shields against French cavalry banners under cold skies. <short pause> Between 1337 and 1453, five generations fought for the French crown — and accidentally invented a distinct English nation.',
    'In 1337, French King Philip VI seized Aquitaine and threatened England’s vital wool trade with Flanders. <short pause> Edward III claimed France’s throne, and massed longbows broke French knights at Crécy in 1346 and Poitiers in 1356, winning Calais.',
    'After truces failed, Henry V stormed Harfleur in 1415 and marched hungry troops toward Calais. <short pause> On 25 October 1415 at Agincourt, wooden stakes trapped French cavalry in mud while longbows ruined their charge, making Henry France’s heir.',
    'French fortunes turned in 1429 when teenage peasant Joan of Arc inspired soldiers to relieve Orléans. <short pause> Even her 1431 burning could not stop French gunpowder cannons, which swept Normandy and won Gascony at Castillon in 1453.',
    'Long wars forced deep shifts inside England. Kings relied on Parliament to vote war taxes, lifting the Commons’ power. <short pause> Meanwhile, skilled Flemish weavers settled in towns like Lavenham, turning raw English fleece into fine cloth.',
    'At sea, trading cogs shifted from feudal war transport toward English merchant fleets. <short pause> More deeply, the 1362 Statute of Pleading ordered spoken English inside law courts, matching Chaucer’s poetry and Henry V’s English war letters.',
    'Three strands link Crécy, Joan of Arc, and Cotswold wool. <short pause> Longbows won early fame, French cannons ended English dreams in 1453, and home-woven cloth plus spoken English outlasted every battlefield.',
    'After 1453, England held only Calais across the Channel, sparking the Wars of the Roses at home. <short pause> Yet losing continental lands pushed Britain to look outward across oceans rather than French fields.',
    'War and wool wealth worked tightly together from 1337 to 1453. <short pause> Defeat in France stripped away French court habits and crowned England as a proud English-speaking island.',
  ],
  lesson_5: [
    'West African coast, early modern Atlantic. Captives stood chained by surf as captains bargained. How did sea raids turn into the slave trade?',
    'Armed guards watch shackled captives beside wooden longboats under bright skies. <short pause> Tudor gold piracy soon grew into a vast Atlantic slave economy linking Africa, the Caribbean, and Britain.',
    'Shut out of Spanish silver mines, Francis Drake raided Spanish fleets with royal blessing. <short pause> In 1562, Devon captain John Hawkins seized 300 Africans in Sierra Leone. Queen Elizabeth lent him Crown ships.',
    'From the 1620s, raiding gave way to settlements in Barbados and Jamaica, won in 1655. <short pause> Small tobacco farms vanished into huge cane sugar estates. Harsh Slave Codes made captives lifelong property.',
    'Demand for workers drove King Charles II’s Royal African Company from 1672. <short pause> British ships forced over three million Africans across the Middle Passage. Tight wooden decks bred fever, thirst, and death.',
    'Yet enslaved people fought back constantly. Workers smashed mills, struck on ships, and built free hill towns. <short pause> In Jamaica, Queen Nanny’s Windward Maroons forced Britain to sign peace treaties in 1739 and 1740.',
    'Slave wealth changed British cities fast. Liverpool, Bristol, and London built stone docks, banks like Barclays, and sugar houses. <short pause> Cheap sweet tea filled workers’ mugs, while Black writers like Olaudah Equiano spoke out.',
    'Elmina Castle forts, cane furnaces, and Mary Prince’s 1831 book reveal the full truth. <short pause> Britain’s booming ports and sweet daily tea rested directly on brutal Caribbean bondage.',
    'By 1750, Atlantic slavery funded British shipping, insurance firms, and early canals. <short pause> Yet brave Black writers and Maroon fighters were already shaking public pride.',
    'Crown greed and profit started English slaving under Hawkins. <short pause> Once sugar wired Liverpool and Bristol into slave ships, only fierce struggle and abolition broke it.',
  ],
  lesson_6: [
    'Cape Cod, late 1620. A timber ship rode cold winter surf off New England. Why did early American settlements fail before tobacco saved Virginia?',
    'A tall three-masted ship waits beyond frosty sandbars under pale Atlantic skies. <short pause> After Raleigh’s Roanoke vanished, merchants and Puritan exiles planted tough new English towns across North America.',
    'In 1585 and 1587, Sir Walter Raleigh backed settlements on Roanoke Island, naming the coast Virginia. <short pause> Poor supply ships, drought, and local clashes doomed the camp. Over 115 settlers vanished by 1590.',
    'In 1607, the Virginia Company built Jamestown inside Chesapeake Bay on Chief Powhatan’s homelands, Tsenacommacah. <short pause> Two-thirds starved in 1609. Matoaka — known as Pocahontas — brought maize gifts before land theft sparked deadly Powhatan wars.',
    'With no gold found, tobacco saved Virginia. Around 1612, John Rolfe grew smooth sweet leaf. <short pause> Exports jumped from 2,000 pounds to 500,000 pounds in ten years, matching Newfoundland cod and Hudson’s Bay furs.',
    'Faith soon joined trade. In 1620, 102 Puritans on the Mayflower signed the Mayflower Compact at Cape Cod. <short pause> Wampanoag leader Massasoit fed newcomers first. Later, 20,000 settlers’ cattle sparked King Philip’s War in 1675.',
    'Early tobacco fields used young English, Scottish, and Irish servants signed to four-to-seven-year unpaid fares. <short pause> Half died young. Fears after Bacon’s 1676 revolt soon pushed planters toward lifelong African slavery.',
    'Compare Roanoke’s earth banks, John Smith’s Virginia survey, and tobacco hogsheads. <short pause> Lone courtiers starved quickly, whereas pooled cash, sweet crops, and forced hands built lasting towns.',
    'By 1750, thirteen British colonies lined the Atlantic coast with busy docks and local assemblies. <short pause> Disease and land loss shrank Native nations while slave plantations spread rapidly.',
    'Valuable trade goods turned weak outposts into lasting wealth after 1607. <short pause> Merchant funds, Puritan towns, and unfree labour forged colonies strong enough to challenge London itself.',
  ],
  lesson_7: [
    'Boston Harbour, December 1773. Angry townsfolk boarded moored tea ships under lantern light. Why did Britain lose thirteen rich colonies within twenty years?',
    'Crowds cheer on a dark wharf as East India Company tea crates splash into harbour tide. <short pause> Barely ten years after beating France, British tax rows sparked the American War of Independence.',
    'Victory in 1763 left London deep in debt, while King George III barred settlers west of the hills. <short pause> When the 1765 Stamp Act taxed paper deeds and news sheets, colonists cried no tax without MPs.',
    'Protests turned bloody in Boston. In March 1770, panicked redcoats shot five protesters, including Crispus Attucks. <short pause> After 342 tea chests sank in 1773 and Britain shut Boston’s port, Thomas Paine wrote Common Sense.',
    'War opened at Lexington in April 1775, and Congress declared freedom in July 1776. <short pause> Orders crossed 3,000 miles of sea slowly. When General Burgoyne yielded at Saratoga in 1777, France joined America.',
    'War split every group across the continent. Iroquois nations backed George III to guard homelands. <short pause> Up to 20,000 enslaved people fled to Crown lines under Lord Dunmore’s 1775 offer. French ships then trapped Cornwallis’s 8,000 troops at Yorktown in 1781.',
    'After the 1783 Treaty of Paris, 80,000 white Loyalists and 3,000 freed Black Loyalists sailed to Nova Scotia and Sierra Leone. <short pause> Losing America pushed Britain east toward Australia, Canada, and India while US trade still boomed.',
    'Stamp Act skull prints, Saratoga’s battleground, and Shelburne’s woodcutters tell the whole reversal. <short pause> Broken trust sparked war, 3,000 miles of ocean drained redcoats, and Loyalists scattered far.',
    'Defeat ended Britain’s first Atlantic empire without breaking Royal Navy power. <short pause> Ministers soon turned their gaze toward Botany Bay, Quebec, and rich provinces in India.',
    'Winning in 1763 bred tax debt and removed France as a colonial check. <short pause> Rebel resolve, French ships, and 3,000 miles of sea ended British rule cleanly.',
  ],
  lesson_8: [
    'Spitalfields, East London, early 1700s. Attic silk looms clacked high above quiet lanes. Why did people both enter and leave Britain between 1600 and 1815?',
    'Tall white stone spires of Christ Church Spitalfields rise cleanly over red weavers’ houses. <short pause> Religious wars and greedy landlords drew French craftsmen into London while driving Scots and Irish families overseas.',
    'In October 1685, King Louis XIV tore up the Edict of Nantes and sent dragoons into Protestant homes. <short pause> Over 50,000 French Huguenots fled to England, giving our tongue the word refugee and gaining help from William III.',
    'Huguenots turned Spitalfields into a silk hub led by weavers and designer Anna Maria Garthwaite. <short pause> Others boosted watches and banks. Seven early bosses of the 1694 Bank of England came from Huguenot stock.',
    'In Ireland, Crown policy caused forced loss. After Gaelic earls fled in 1607, King James I took six Ulster counties from 1609. <short pause> London guilds walled Derry and settled Protestant Scots, leaving deep local strife.',
    'Scotland’s Highlands faced similar upheaval. After Crown troops crushed Bonnie Prince Charlie at Culloden in 1746, laws banned clan arms and tartans. <short pause> Chiefs stopped guarding crofters and chased rich London rents instead.',
    'From the 1760s to 1850s, landlords burned hundreds of Strathnaver homes for Cheviot sheep in the Highland Clearances. <short pause> Families sailed weeping to Nova Scotia, North Carolina, and bustling mills in Glasgow.',
    'Silk patterns, Derry’s stone walls, and emigrant ships expose a harsh contrast. <short pause> Britain welcomed skilled French Protestants into London while British rule and wool rents cleared Scots and Irish off the land.',
    'Migration never flowed in one simple direction across Britain’s borders. <short pause> Faith shielded weavers in London and Soho, while armies and wool prices remade Ireland and the Scottish glens.',
    'Belief and cash shaped both inward and outward movement after 1600. <short pause> Exiles lifted English crafts, even as Crown force and sheep pastures drove Highlanders across the sea.',
  ],
  lesson_9: [
    'Calcutta, Bengal, late 1700s. Brick gun walls rose beside crowded Mughal riverboats. How did London spice merchants become rulers of Bengal?',
    'White walls and cannons of Fort William guard Company ships along the wide Hooghly River. <short pause> Set up in 1600 just to buy pepper and silk, the East India Company soon seized vast Asian lands.',
    'For a hundred years, British traders held small forts at Bombay, Madras, and Calcutta by Mughal consent. <short pause> As Mughal rule faded in the 1740s, British and French firms armed Indian foot soldiers called sepoys.',
    'In 1756, young Nawab Siraj ud-Daulah took Calcutta. Robert Clive hit back, bribing Mir Jafar before winning Plassey in 1757. <short pause> Clive pocketed £200,000 personally, and the 1765 treaty handed Bengal’s rich tax rights, the Diwani, to London.',
    'Greedy Company nabobs taxed villagers hard, worsening the deadly 1770 Bengal Famine. <short pause> Parliament sent Governor Warren Hastings under the 1773 Act. Yet Edmund Burke dragged him through a seven-year London trial before clearing him in 1795.',
    'Shocked after losing America in 1783, Prime Minister William Pitt passed the 1784 India Act. <short pause> Lord Wellesley then used Subsidiary Alliances to force Indian princes to pay British troops, gripping nearly all India by 1850.',
    'Trade flipped upside down. Before 1757, Bengal looms made fine Dhaka muslin sold worldwide. <short pause> High British import duties broke Indian weavers, flooding Bengal with Lancashire mill cloth while Indian taxes bought Chinese tea.',
    'London’s boardroom, the Diwani grant, and Dhaka silk show two halves of Company rule. <short pause> Britain gained dazzling cash and grand estates, while millions of Indian cloth workers fell back onto poor farms.',
    'By 1856, one London merchant firm ran judges, taxes, and massive armies across South Asia. <short pause> Yet harsh land grabs and damaged pride were priming northern India for fierce revolt.',
    'Opportunity and greed drove events from Plassey to the 1850s. <short pause> Armed force turned spice traders into Bengal tax lords, remaking both English cotton towns and Indian villages.',
  ],
  lesson_10: [
    'Lucknow, northern India, 1857. Gunsmoke drifted above scarred courtyard arches. Why did India rise against the Company in 1857, and how did Crown rule change?',
    'Highland troops charge across shattered stone courtyards as trapped defenders wave from high balconies. <short pause> In 1857, fury over stolen kingdoms, low pay, and threatened faiths exploded across northern India.',
    'Lord Dalhousie’s Doctrine of Lapse seized kingdoms lacking a natural male heir, taking Satara, Jhansi, and Muslim Oudh — home to many Bengal sepoys. <short pause> Christian schools, banned Hindu customs like sati, and English court rules bred deep fear.',
    'Tension snapped in May 1857 over the new 1853 Enfield rifle. Rumours said bitten paper cartridges used cow and pig fat. <short pause> When 85 Meerut sepoys were chained for refusing, mates freed them and crowned Bahadur Shah Zafar in Delhi.',
    'Revolt grew into bitter war. Farmers, weavers, Nana Sahib at Kanpur, and Jhansi’s warrior queen Rani Lakshmibai fought hard. <short pause> Both sides showed awful cruelty before British columns burned villages, shot captives from cannons, and won in 1858.',
    'Parliament ended Company rule with the 1858 Government of India Act. <short pause> Queen Victoria’s Proclamation banned more land grabs and pledged respect for Indian faiths. Still, Britain kept white troops on cannons and favoured Sikh and Gurkha regiments.',
    'Under the Crown Raj, Britain laid 25,000 miles of railways, telegraphs, and tea estates. <short pause> Yet lines exported grain during the 1877 Madras Famine that killed over five million. Barred from top jobs, lawyers founded the Indian National Congress in 1885.',
    'Cartridge drawings, Rani Lakshmibai’s fight, and Bellary famine camps expose the Raj’s deep split. <short pause> Steel tracks tied ports together, yet hungry peasants and blocked Indian leaders forged an anti-colonial movement.',
    'Between 1848 and 1900, India became Britain’s prized Crown jewel — and the cradle of organised home-rule politics. <short pause> The 1885 Congress slowly turned angry rebellions into unified national protest.',
    'Greased cartridges lit the match in 1857, yet stolen lands and racial scorn stacked the firewood. <short pause> Crown rule saved British power for ninety years while training the lawyers who would challenge it.',
  ],
  lesson_11: [
    'Port Said, Egypt, November 1869. Royal steamships entered new desert waters bound for India. Why did European empires seize almost all Africa in twenty years?',
    'Flags snap cleanly from tall masts as steamships cheer beside crowded Mediterranean piers. <short pause> Opening the Suez Canal halved sea trips to India and turned Africa into Europe’s fiercest imperial scramble.',
    'Before 1870, Britain mostly guarded West African ports and Cape Colony, while David Livingstone urged Christianity and trade. <short pause> After Egypt opened Suez in 1869 and revolted in 1882, Royal Navy shells took Alexandria and Egypt.',
    'Rivalry with France, Belgium, and Germany sparked the 1884 Berlin Conference, splitting Africa without one African voice. <short pause> Though Zulus beat redcoats at Isandlwana in 1879, Maxim guns killed 11,000 Sudanese at Omdurman in 1898.',
    'In South Africa, 1867 diamonds and 1886 gold made Cecil Rhodes vastly rich. <short pause> Backed by De Beers mines, Rhodes seized Shona and Ndebele land. He chased a Cape-to-Cairo rail dream and clashed with Boer chief Paul Kruger.',
    'After Rhodes’s 1895 raid failed, war flared from 1899 to 1902. <short pause> Britain sent 450,000 troops, and Lord Kitchener built camps where 28,000 Boers and 20,000 Black captives died, exposed by Emily Hobhouse.',
    'At home, Pears’ Soap ads, Jubilee parades, and Kipling’s White Man’s Burden sold rule as moral duty. <short pause> Twisted Social Darwinism ranked races — a Western gaze scholar Edward Said later called Orientalism.',
    'Berlin’s map room, Boer trenches, and Pears’ Soap ads capture empire’s two faces. <short pause> Maxim guns won huge lands abroad while biscuit tins and adverts convinced Victorian crowds conquest meant progress.',
    'Yet the Boer War cracked blind confidence for good. <short pause> Shock over child camp deaths and sickly urban British recruits pushed Parliament toward welfare reforms at home.',
    'Suez shipping lanes and Transvaal gold drove Africa’s fast partition. <short pause> Industrial guns brought victory on battlefields, while brutal camps tarnished Victorian imperial pride.',
  ],
  lesson_12: [
    'Liverpool docks, 1846. Brick warehouses towered over crowded ships bound across every sea. What drove Victorian movement inside Britain, to Australia, and across Africa?',
    'Tall cargo ships fill Albert Dock beside stone sheds along Liverpool’s tidal Mersey river. <short pause> From 1800 to 1905, enclosures, hunger, hatred, and colonial rail jobs uprooted millions across four continents.',
    'Inside Britain, farm machines pushed families off fields into smoky factories in Manchester, Birmingham, and Glasgow. <short pause> By 1851, over half of Britain lived in towns, linked by navvy gangs cutting rail tunnels by hand.',
    'In 1845, potato blight brought Ireland’s Great Famine, killing one million while ships still exported Irish grain. <short pause> Desperate families packed coffin ships to Liverpool and Glasgow, digging tracks despite typhus and street scorn.',
    'From 1881 to 1905, violent Russian pogroms pushed 120,000 Jewish migrants into Whitechapel, Leeds, and Manchester. <short pause> Self-help halls like Brune Street Soup Kitchen fed families, yet press scares brought the tight 1905 Aliens Act.',
    'Force also drove sea journeys. Between 1788 and 1868, Britain shipped 162,000 convicts — petty thieves, unionists, and rebels — to Botany Bay. <short pause> Soon free sheep farmers pushed Eora people and Māori clans off ancestral homelands.',
    'After slavery ended in 1833, planters hired 1.5 million Indian contract hands across Natal and Mauritius. <short pause> In the 1890s, 32,000 Punjabi and Gujarati builders laid Britain’s Uganda Railway from Mombasa to Nairobi.',
    'Famine ships, East End markets, and Nairobi rail sheds link three human stories. <short pause> Hunger and pogroms forced departure, while Victorian factories and colonial tracks pulled fresh labour around the world.',
    'By 1905, new communities anchored London’s East End, northern British mills, Australian sheep runs, and Kenyan towns. <short pause> Yet the 1905 Aliens Act showed open British borders could slam shut under panic.',
    'Survival, hate, and imperial jobs moved millions after 1800. <short pause> Irish navvies, Jewish tailors, and Indian builders wove Britain and its empire into one linked labour world.',
  ],
  lesson_13: [
    'Dandi coast, western India, April 1930. Mahatma Gandhi lifted sea salt in calm defiance. Why did Britain’s vast empire fall within twenty years of 1945?',
    'White-clad marchers stand quietly beside Gandhi on sandy tide pools under bright Indian skies. <short pause> Two world wars drained British wealth, leaving London too broke to resist bold freedom movements.',
    'Over 1.3 million Indian troops plus African and Caribbean units fought in World War One, and millions followed in World War Two. <short pause> Japan’s 1942 capture of Singapore broke British prestige, while debts soared to America.',
    'Mahatma Gandhi’s peaceful Satyagraha — cloth boycotts, the 1930 Salt March, and 1942 Quit India strikes — filled colonial gaols. <short pause> Out of cash in August 1947, Clement Attlee withdrew fast, sparking bloody Partition for 15 million people.',
    'Humbled prestige cracked further in July 1956 when Egyptian president Nasser seized the Suez Canal. <short pause> Anthony Eden invaded with France and Israel, until US President Eisenhower blocked vital loans and forced retreat.',
    'Prime Minister Harold Macmillan soon bowed to Africa’s Wind of Change. <short pause> In the Gold Coast, Kwame Nkrumah led strikes, won a landslide from prison, and took Ghana to peaceful freedom in March 1957.',
    'Kenya’s White Highlands land theft proved far bloodier during the 1952 to 1960 Mau Mau war. <short pause> Shocked by camp abuses after Suez, London freed Jomo Kenyatta to lead free Kenya in December 1963.',
    'Flanders trenches, 1947 Punjab trains, and Cairo’s cheering streets prove empire ended from outside and inside. <short pause> War emptied London’s vault, while relentless freedom campaigns made rule impossible.',
    'Between 1947 and 1965, hundreds of millions replaced the Union Flag with their own nations. <short pause> Britain stepped swiftly back from world ruler to mid-sized European state.',
    'World wars broke Britain’s budget, while Gandhi, Nkrumah, and Kenyatta broke imperial consent. <short pause> Once Suez proved Washington held power, London dismantled its formal colonies.',
  ],
  lesson_14: [
    'Tilbury Docks, Essex, 22 June 1948. Nearly five hundred Caribbean citizens stepped ashore in rain. How did post-war Commonwealth settlers reshape modern Britain?',
    'Proud men and women line ship decks holding cardboard cases above grey Thames water. <short pause> Holding full citizenship under the 1948 British Nationality Act, Commonwealth migrants came to rebuild bombed British towns.',
    'The 1948 Act confirmed 800 million Commonwealth people could live and work in Britain. <short pause> Empire Windrush docked with 492 arrivals, including Black RAF veterans like Sam King ready for NHS wards and London buses.',
    'Warm job calls soon met harsh street signs reading No Blacks, No Irish, No Dogs. <short pause> After white mob violence in 1958 Notting Hill, writer Claudia Jones launched the West Indian Gazette and London’s first Carnival.',
    'Rising bias pushed MPs to curb entry under the 1962, 1968, and 1971 Immigrants Acts. <short pause> Meanwhile, Paul Stephenson led 1963’s Bristol Bus Boycott, ending job bans there and shaping the 1965 Race Relations Act.',
    'Asian communities also grew across Yorkshire wool mills, Coventry car works, and Heathrow kitchens. <short pause> In August 1972, Uganda’s Idi Amin expelled 80,000 Asians, sending 28,000 refugees who revived empty shops in Leicester.',
    'Even after Enoch Powell’s bitter 1968 speech, workers stood firm for respect. <short pause> From 1976 to 1978, Jayaben Desai led South Asian women on the Grunwick picket line, winning proud support from miners and postmen.',
    'Windrush lists, Bristol’s street march, and Willesden’s Grunwick mural reveal one determined story. <short pause> Commonwealth settlers staffed key public services and fought bravely for equal legal rights.',
    'By 1979, stronger 1968 and 1976 Race Relations laws barred racial bias in homes and workplaces. <short pause> British food, music, NHS wards, and civic fairness changed permanently from within.',
    'Worker shortages opened Britain’s door in 1948, and brave citizens fought to keep fairness alive at home. <short pause> Claudia Jones, Paul Stephenson, and Jayaben Desai showed empire’s truest legacy lived on British streets.',
  ],
  lesson_15: [
    'San Carlos Water, May 1982. Smoke rose above cold South Atlantic hills 8,000 miles from home. How did Britain move from Commonwealth club to the Falklands War?',
    'A burning Royal Navy frigate lists beside dark cliffs under bleak southern clouds. <short pause> Years after turning empire into a free Commonwealth, Britain fought a distant war to guard 1,800 islanders.',
    'After India stayed free without Crown oaths under the 1949 London Declaration, the new Commonwealth grew to 56 states. <short pause> Based at Marlborough House, equal members shared trade ties, grants, and four-yearly Games.',
    'Former colonies shaped Commonwealth rules boldly. India and Ghana pushed racist South Africa out in 1961 and backed black rule in Zimbabwe in 1980. <short pause> Games boycott threats challenged Margaret Thatcher over sanctions.',
    'Then in April 1982, Argentina’s military ruler General Galtieri seized the Falkland Islands, 8,000 miles south. <short pause> Unloved amid three million jobless, Thatcher rejected weak deals and sent a 28,000-strong naval Task Force.',
    'Ten hard weeks of fighting raged across sea and peat bogs. After HMS Conqueror sank the Belgrano, Exocet hits sank Sheffield and Coventry. <short pause> Marines marched fifty miles before troops surrendered on 14 June 1982.',
    'Victory swept Margaret Thatcher to a 1983 vote win, hailed as curing 1956 Suez shame despite costly forts. <short pause> Returning Hong Kong in July 1997 ended major colonies, while Windrush Square honoured Black Britain.',
    'Marlborough House, Stanley pier, and Brixton’s market sum up Britain’s split story. <short pause> Naval pride surged in 1982, yet Commonwealth ties and diverse British streets ran far deeper.',
    'By 1999, formal colonies had shrunk to small islands and free links across 56 nations. <short pause> Still, distant outposts and lively home streets kept empire alive inside daily politics.',
    'War and talks both shaped Britain’s late twentieth-century path. <short pause> Fighting 8,000 miles away lifted brief pride, while Commonwealth partners and diverse cities remade Britain for good.',
  ],
  lesson_16: [
    'Southern England, 1940. Polish fighter pilots stood beside Royal Air Force planes guarding British skies. How did European war, union, and Brexit close twelve centuries of movement?',
    'Five smiling pilots of Three-Oh-Three Polish Squadron stand firmly beside an RAF Hurricane wing. <short pause> From wartime refugees to 1973 European entry and 2016 Brexit, Europe reshaped modern Britain as deeply as empire.',
    'World wars pushed continental families to safety: 250,000 WWI Belgians, 10,000 Jewish children in 1938, and 150,000 Poles in 1947. <short pause> After French vetoes fell, Edward Heath joined the EEC in 1973, backed by 67% in 1975.',
    'When the Berlin Wall fell in 1989 and Soviet power ended, the 1992 Maastricht Treaty forged the European Union. <short pause> Keen for new markets, Tony Blair added zero entry curbs when eight Eastern states joined in May 2004.',
    'Over one million Polish, Lithuanian, and Romanian workers harvested farms, built homes, and staffed NHS wards. <short pause> Fast arrivals in towns like Boston strained schools and GP clinics, sparking fierce rows over free movement.',
    'Meanwhile, non-EU arrivals stayed strong too. Indian engineers, Filipino nurses, and Nigerian doctors filled jobs alongside war refugees from Syria and Sudan. <short pause> From 1970 Mangrove Nine marchers to Baroness Lawrence, citizens demanded equal law.',
    'Rows over Brussels courts, Westminster sovereignty, and border rules peaked in June 2016. <short pause> By 51.9% to 48.1%, Britain voted for Brexit, leaving the EU in January 2020 amid sharp trade debates.',
    'Compare 1945 Polish camp lists, Boston’s European shops, and Westminster’s flags. <short pause> Wartime shelter gave way to shared trade markets before border and law fights redrew Britain’s place in Europe.',
    'From 793 to 2020, Britain never lived cut off behind calm white cliffs. <short pause> Vikings, Normans, Atlantic sugar, Victoria’s Raj, Windrush, and Brexit kept people and trade crossing every frontier.',
    'War, trade, faith, and shifting borders drove twelve centuries of movement and rule. <short pause> Today’s Britain stands shaped by every migrant boat, imperial clash, and European treaty since Lindisfarne.',
  ],
};

// ---------------------------------------------------------------------------
// 7. Execute Patch & Run Built-in Strict Audit Gates
// ---------------------------------------------------------------------------
function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 16) {
    throw new Error(`Expected 16 lessons in aqa_migration_empires.json, found ${spec.lessons?.length}`);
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

    if (GRAPHICS_PATCHES[lid]) {
      fixGraphics(lesson, GRAPHICS_PATCHES[lid]);
    }

    const vis = B_VISUALS_BY_LESSON[lid] || {};
    const heroImg = lesson.beats[0]?.image;
    const heroCap = lesson.beats[0]?.caption;
    const heroMeta = lesson.beats[0]?.sourceMeta;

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
      const ttsText = expandBritishDatesForSpeech(applyMigrationPhonetics(text));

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

      if (bIdx === 1 && vis.b1) {
        Object.assign(nextBeat, vis.b1);
      }
      if (bIdx >= 2 && bIdx <= 7 && vis[`b${bIdx}`]) {
        Object.assign(nextBeat, vis[`b${bIdx}`], { isPullBack: false });
      }
      if (bIdx === 7 && Array.isArray(vis.compareImages)) {
        nextBeat.compareImages = vis.compareImages;
      }
      if (bIdx >= 8) {
        nextBeat.image = heroImg;
        nextBeat.caption = heroCap;
        nextBeat.sourceMeta = heroMeta;
        nextBeat.isPullBack = true;
        nextBeat.scale = 1;
        nextBeat.originX = 50;
        nextBeat.originY = 50;
      }
      if (bIdx === 9) {
        nextBeat.label = '10. Historical Factor Verdict';
      }

      return nextBeat;
    });

    // Ensure no banned exam-paper chatter remains anywhere inside serialized lesson JSON
    const serializedLesson = JSON.stringify(lesson);
    if (BANNED_RE.test(serializedLesson)) {
      const m = serializedLesson.match(BANNED_RE);
      allErrors.push(`${lid}: banned token in lesson metadata ("${m?.[0]}")`);
    }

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
  console.log('\n✅ Saved updated 160-beat aqa_migration_empires Cinema JSON (Cast A Part 1 & 3; Cast B Part 2 & 4).');
}

main();
