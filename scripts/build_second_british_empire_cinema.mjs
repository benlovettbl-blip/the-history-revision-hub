#!/usr/bin/env node
/**
 * scripts/build_second_british_empire_cinema.mjs
 *
 * Authors `data/quick_story_cinema/second_british_empire.json` (6 lessons / 60 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: The Second British Empire & Decolonisation, 1783–1965 (`second_british_empire`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1: lesson_1..lesson_3 (lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2: lesson_4..lesson_6 (lIdx 3..5)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Multi-perspective grounding centring Indian, African, Caribbean, and working-class voices
 *   - Hand-targeted (originX, originY) from Eyes-First visual inspection
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'second_british_empire';
const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', `${UNIT_ID}.json`);
const DATA_PATH = path.join(ROOT, 'data', `${UNIT_ID}.json`);
const RIGHTS_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');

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
  if (y === 1600) return 'sixteen hundred';
  if (y === 1700) return 'seventeen hundred';
  if (y === 1800) return 'eighteen hundred';
  if (y === 1900) return 'nineteen hundred';
  if (y === 2000) return 'two thousand';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applySecondBritishEmpirePhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals
  s = s
    .replace(/\bEmperor\s+Shah\s+Alam\s+II(['’]s)?\b/g, (_, p) => `Emperor Shah Ah-lam the Second${p || ''}`)
    .replace(/\bShah\s+Alam\s+II(['’]s)?\b/g, (_, p) => `Shah Ah-lam the Second${p || ''}`)
    .replace(/\bEmperor\s+Bahadur\s+Shah\s+II(['’]s)?\b/g, (_, p) => `Emperor Ba-hah-door Shah the Second${p || ''}`)
    .replace(/\bBahadur\s+Shah\s+II(['’]s)?\b/g, (_, p) => `Ba-hah-door Shah the Second${p || ''}`)
    .replace(/\bKing\s+Leopold\s+II(['’]s)?\b/g, (_, p) => `King Lay-oh-pold the Second${p || ''}`)
    .replace(/\bLeopold\s+II(['’]s)?\b/g, (_, p) => `Lay-oh-pold the Second${p || ''}`)
    .replace(/\bKing\s+George\s+V(['’]s)?\b/g, (_, p) => `King George the Fifth${p || ''}`)
    .replace(/\bGeorge\s+V(['’]s)?\b/g, (_, p) => `George the Fifth${p || ''}`);

  // British spoken ordinal dates BEFORE number/year expansion
  s = expandBritishDatesForSpeech(s);

  // Currency, decimals & percentages
  s = s
    .replace(/£(\d+)\.(\d+)\s*million/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million pounds`)
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)\.(\d+)-inch\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b}-inch`)
    .replace(/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans & decades (e.g. 1783–1965, 1876–78, 1880s)
  s = s
    .replace(/\b(1[6-9][0-9]{2})[–-](1[6-9][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[6-9][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1880s\b/g, 'eighteen eighties')
    .replace(/\b1857['’]s\b/g, 'eighteen fifty-seven’s')
    .replace(/\b1919['’]s\b/g, 'nineteen nineteen’s')
    .replace(/\b1945['’]s\b/g, 'nineteen forty-five’s')
    .replace(/\b1956['’]s\b/g, 'nineteen fifty-six’s');

  // Comma-formatted numbers & hyphenated numbers
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // British pronunciation dictionary (full multi-word names BEFORE single tokens)
  const phonetics = [
    // Naval & Dockyard
    [/\bTrafalgar\b/g, 'Tra-fal-gar'],
    [/\bMarc\s+Brunel(['’]s)?\b/g, (_, p) => `Mark Broo-nel${p || ''}`],
    [/\bPax\s+Britannica\b/g, 'Paks Bri-tan-i-ka'],

    // India, De-industrialisation & 1857 Rebellion
    [/\bRani\s+Lakshmibai(['’]s)?\b/g, (_, p) => `Rah-nee Luksh-mee-bye${p || ''}`],
    [/\bLakshmibai(['’]s)?\b/g, (_, p) => `Luksh-mee-bye${p || ''}`],
    [/\bBegum\s+Hazrat\s+Mahal(['’]s)?\b/g, (_, p) => `Bay-gum Huz-rat Ma-hal${p || ''}`],
    [/\bBahadur\s+Shah\s+Zafar\b/g, 'Ba-hah-door Shah Za-far'],
    [/\bLord\s+Dalhousie(['’]s)?\b/g, (_, p) => `Lord Dal-how-zee${p || ''}`],
    [/\bDalhousie(['’]s)?\b/g, (_, p) => `Dal-how-zee${p || ''}`],
    [/\bJhansi(['’]s)?\b/g, (_, p) => `Jahn-see${p || ''}`],
    [/\bMeerut\b/g, 'Mee-rut'],
    [/\bGwalior\b/g, 'Gwah-lee-or'],
    [/\bLucknow(['’]s)?\b/g, (_, p) => `Luk-now${p || ''}`],
    [/\bKashmere\s+Gate\b/g, 'Kash-meer Gate'],
    [/\bAzamgarh\b/g, 'Ah-zam-gar'],
    [/\bAwadh(['’]s)?\b/g, (_, p) => `Ah-wahd${p || ''}`],
    [/\bSatara\b/g, 'Sa-tah-ra'],
    [/\bNagpur\b/g, 'Nahg-poor'],
    [/\bSepoys\b/g, 'See-poys'],
    [/\bSepoy\b/g, 'See-poy'],
    [/\bsepoys\b/g, 'see-poys'],
    [/\bsepoy\b/g, 'see-poy'],
    [/\bDiwani\b/gi, 'Dee-wah-nee'],
    [/\bAllahabad\b/g, 'Al-la-ha-bad'],
    [/\bHooghly\b/g, 'Hoog-lee'],
    [/\bCalcutta(['’]s)?\b/g, (_, p) => `Kal-kut-tuh${p || ''}`],
    [/\bDhaka(['’]s)?\b/g, (_, p) => `Dah-ka${p || ''}`],
    [/\bSantipore\b/g, 'San-tee-por'],
    [/\bBengalis\b/g, 'Ben-gawl-eez'],
    [/\bBengali\b/g, 'Ben-gawl-ee'],
    [/\bBengal(['’]s)?\b/g, (_, p) => `Ben-gawl${p || ''}`],
    [/\bDuleep\s+Singh\b/g, 'Doo-leep Sing'],
    [/\bPunjabi\b/g, 'Pun-jah-bee'],
    [/\bPunjab\b/g, 'Pun-jahb'],
    [/\bKoh-i-Noor\b/g, 'Ko-hee-noor'],
    [/\bDadabhai\s+Naoroji(['’]s)?\b/g, (_, p) => `Dah-da-bye Now-ro-jee${p || ''}`],
    [/\bNaoroji(['’]s)?\b/g, (_, p) => `Now-ro-jee${p || ''}`],
    [/\bShashi\s+Tharoor\b/g, 'Shah-shee Tha-roor'],
    [/\bViceroy\s+Lord\s+Lytton(['’]s)?\b/g, (_, p) => `Vye-sroy Lord Lit-ton${p || ''}`],
    [/\bLytton(['’]s)?\b/g, (_, p) => `Lit-ton${p || ''}`],
    [/\bViceroy\b/gi, 'vye-sroy'],
    [/\blaissez-faire\b/gi, 'lay-say fair'],
    [/\bSwadeshi\b/gi, 'Swa-day-shee'],
    [/\bSwaraj\b/gi, 'Swa-rahj'],
    [/\bkhadi\b/gi, 'kah-dee'],
    [/\bDelhi\s+Durbar\b/g, 'Del-ee Dur-bar'],
    [/\bAmritsar(['’]s)?\b/g, (_, p) => `Am-rit-sar${p || ''}`],
    [/\bJallianwala\s+Bagh\b/g, 'Jal-ee-an-wah-la Bahg'],

    // Scramble for Africa & Ideology
    [/\bKing\s+Cetshwayo(['’]s)?\b/g, (_, p) => `King Ketsh-way-oh${p || ''}`],
    [/\bCetshwayo(['’]s)?\b/g, (_, p) => `Ketsh-way-oh${p || ''}`],
    [/\bIsandlwana\b/g, 'Ee-sand-lwah-na'],
    [/\bRorke['’]s\s+Drift\b/g, 'Rorks Drift'],
    [/\bZululand\b/g, 'Zoo-loo-land'],
    [/\bZulu\b/g, 'Zoo-loo'],
    [/\bLobengula(['’]s)?\b/g, (_, p) => `Lo-ben-goo-la${p || ''}`],
    [/\bMatabeleland\b/g, 'Ma-ta-bee-lee-land'],
    [/\bMatabele\b/g, 'Ma-ta-bee-lee'],
    [/\bOtto\s+von\s+Bismarck\b/g, 'Ot-to fon Biz-mark'],
    [/\bquinine\b/gi, 'kwin-een'],
    [/\bHiram\s+Maxim(['’]s)?\b/g, (_, p) => `High-ram Mak-sim${p || ''}`],
    [/\bOmdurman\b/g, 'Om-dur-man'],
    [/\bKitchener(['’]s)?\b/g, (_, p) => `Kitch-en-er${p || ''}`],
    [/\bMahdists\b/g, 'Mah-dists'],
    [/\bMahdist\b/g, 'Mah-dist'],
    [/\bSudanese\b/g, 'Soo-da-neez'],
    [/\bCecil\s+Rhodes(['’]s)?\b/g, (_, p) => `Sess-il Roads${p || ''}`],
    [/\bRudyard\s+Kipling(['’]s)?\b/g, (_, p) => `Rud-yard Kip-ling${p || ''}`],
    [/\bEdward\s+Said\b/g, 'Edward Sah-eed'],
    [/\bOrientalism\b/g, 'Or-ee-en-tal-ism'],
    [/\bCongolese\b/g, 'Kon-go-leez'],
    [/\bEpondo\b/g, 'Eh-pon-do'],
    [/\bE\.\s*D\.\s*Morel\b/g, 'E D Mor-el'],

    // Decolonisation: India 1947, Suez 1956, Ghana & Kenya
    [/\bMahatma\s+Gandhi(['’]s)?\b/g, (_, p) => `Ma-haht-ma Gahn-dee${p || ''}`],
    [/\bGandhi(['’]s)?\b/g, (_, p) => `Gahn-dee${p || ''}`],
    [/\bDandi\b/g, 'Dahn-dee'],
    [/\bClement\s+Attlee(['’]s)?\b/g, (_, p) => `Klem-ent At-lee${p || ''}`],
    [/\bLord\s+Mountbatten(['’]s)?\b/g, (_, p) => `Lord Mownt-bat-ten${p || ''}`],
    [/\bCyril\s+Radcliffe(['’]s)?\b/g, (_, p) => `Sir-il Rad-klif${p || ''}`],
    [/\bJawaharlal\s+Nehru(['’]s)?\b/g, (_, p) => `Ja-wah-har-lal Nay-roo${p || ''}`],
    [/\bNehru(['’]s)?\b/g, (_, p) => `Nay-roo${p || ''}`],
    [/\bMuhammad\s+Ali\s+Jinnah(['’]s)?\b/g, (_, p) => `Moo-ham-mad A-lee Jin-nah${p || ''}`],
    [/\bJinnah(['’]s)?\b/g, (_, p) => `Jin-nah${p || ''}`],
    [/\bGamal\s+Abdel\s+Nasser(['’]s)?\b/g, (_, p) => `Ga-mal Ab-del Nass-er${p || ''}`],
    [/\bNasser(['’]s)?\b/g, (_, p) => `Nass-er${p || ''}`],
    [/\bSuez(['’]s)?\b/g, (_, p) => `Soo-ez${p || ''}`],
    [/\bAswan\b/g, 'Ass-wahn'],
    [/\bPort\s+Said\b/g, 'Port Sah-eed'],
    [/\bDwight\s+Eisenhower\b/g, 'Dwight Eye-zen-how-er'],
    [/\bKwame\s+Nkrumah(['’]s)?\b/g, (_, p) => `Kwah-may En-kroo-ma${p || ''}`],
    [/\bNkrumah(['’]s)?\b/g, (_, p) => `En-kroo-ma${p || ''}`],
    [/\bAccra\b/g, 'Ak-rah'],
    [/\bJomo\s+Kenyatta(['’]s)?\b/g, (_, p) => `Jo-mo Ken-yat-ta${p || ''}`],
    [/\bKenyatta(['’]s)?\b/g, (_, p) => `Ken-yat-ta${p || ''}`],
    [/\bMau\s+Mau\b/g, 'Mow Mow'],
    [/\bHarold\s+Macmillan(['’]s)?\b/g, (_, p) => `Harold Mac-mil-lan${p || ''}`],
    [/\bMacmillan(['’]s)?\b/g, (_, p) => `Mac-mil-lan${p || ''}`],
    [/\bNairobi\b/g, 'Nye-roh-bee'],

    // Acronyms
    [/\bHMS\b/g, 'H M S'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bUS\b/g, 'U S'],
  ];
  for (const [re, rep] of phonetics) {
    s = s.replace(re, rep);
  }

  s = s.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // Rotating Cast A/B for KS3 6-lesson unit (aligned with medieval_world_connected & interwar_ww2):
  //   Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1: lesson_1..lesson_3 (lIdx 0..2)
  //   Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2: lesson_4..lesson_6 (lIdx 3..5)
  const useCastA = lIdx <= 2;
  const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
  const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

  return rawBeats.map((b, bIdx) => {
    const isFemale = bIdx === 0 || bIdx % 2 === 1;
    const voiceKey = isFemale ? femaleKey : maleKey;
    const speaker = isFemale ? 'Presenter A' : 'Presenter B';
    const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;

    return {
      id: `b${bIdx}`,
      label: b.label,
      speaker,
      voiceKey,
      style,
      image: b.image,
      ...(b.midImage
        ? {
            midAtFrac: b.midAtFrac ?? 0.56,
            midImage: b.midImage,
            midSourceTag: b.midSourceTag,
            midSourceMeta: b.midSourceMeta,
            midCaption: b.midCaption,
          }
        : {}),
      caption: b.caption,
      sourceTag: b.sourceTag,
      sourceMeta: b.sourceMeta,
      ...(Array.isArray(b.compareImages) ? { compareImages: b.compareImages } : {}),
      graphicIdx: b.graphicIdx,
      scale: b.scale,
      ...(b.driftScale ? { driftScale: b.driftScale } : {}),
      originX: b.originX,
      originY: b.originY,
      isPullBack: Boolean(b.isPullBack),
      pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
      pauseAfterSec: bIdx === rawBeats.length - 1 ? 1.5 : 0.16,
      text: b.text,
      ttsText: applySecondBritishEmpirePhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Maritime Power, India's Textiles & 1857
  // =========================================================================

  // LESSON 1: Engines of Empire: Mercantilism, Naval Supremacy & Portsmouth Dockyard
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'Naval Supremacy & Portsmouth',
    label: 'Engines of Empire: Mercantilism, Naval Supremacy & Portsmouth Dockyard',
    takeaway: 'Closed mercantilist Navigation Acts, Nelson’s 1805 Trafalgar victory, Portsmouth’s automated dockyard, and ironclads like HMS Warrior secured a century of British sea control.',
    cover: {
      title: 'How Did Naval Power and Portsmouth Sustain Empire?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did mercantilism, sea battles, and Portsmouth Royal Dockyard build and hold the Second British Empire?',
      hookSub: 'Navigation Acts, Trafalgar 1805, Marc Brunel’s 1803 block mills, HMS Warrior, and the 1889 Two-Power Standard.',
      sourceLabel: 'Key Evidence',
      provenance: 'Royal Navy warships anchored at Portsmouth Harbour, 18th-century oil painting',
      image: '/images/upgraded/ks3-empire-gw/sbe_l1_banner_british_fleet_portsmouth.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Mercantilism & Trade',
        date: '1783–1815',
        top: {
          kicker: 'PIVOT AFTER 1783 LOSS',
          title: 'Strict Navigation Acts',
          sub: 'Forced colonies to ship **sugar and cotton** only on **British ships**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'CLOSED EMPIRE PROFITS',
          title: 'Locked Out Foreign Rivals',
          sub: 'Royal Navy patrols seized **French and Dutch** vessels trading directly',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Trafalgar Turning Point',
        date: '21 Oct 1805',
        kicker: 'ADMIRAL LORD NELSON',
        num: '27 vs 33 Ships',
        sub: '**HMS Victory** pierced the allied line to win a century of **Pax Britannica**',
        tone: 'blue',
        actions: [
          {
            label: '1 · BOLD TWO-COLUMN ATTACK',
            title: '19 Enemy Ships Captured',
            sub: 'Britain lost **zero vessels** off Cape Trafalgar',
            tone: 'blue',
          },
          {
            label: '2 · NELSON KILLED ON DECK',
            title: 'Unchallenged Sea Lanes',
            sub: 'Ended **French and Spanish** ocean rivalry for 100 years',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Portsmouth Industrial Engine',
        date: '1800–1850',
        kicker: 'DOCKYARD MASS OUTPUT',
        num: '10,000+ Workers',
        sub: '**Marc Brunel’s 1803 steam block mills** forged **130,000** rigging pulleys yearly',
        tone: 'gold',
        bullets: [
          '**Ten operators** matched the output of **100 hand carvers**',
          'Copper sheathing and **iron forges** protected hulls in **tropical seas**',
          'Sailor **William Robinson** exposed **flogging and press-gangs** in 1836',
        ],
      },
      {
        type: 'clash',
        badge: 'Ironclad Revolution',
        date: '1860',
        top: {
          kicker: 'FRENCH CHALLENGE (1859)',
          num: '4.5-Inch Armour',
          sub: '**HMS Warrior** bolted wrought iron over **18 inches of teak**',
          tone: 'blue',
        },
        pill: 'SO',
        bottom: {
          kicker: 'NEW NAVAL ERA',
          title: 'Wooden Warships Obsolete',
          sub: 'Twin **steam engines** and iron plates outran and outfought oak fleets',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Victorian Deterrence',
        date: '1889',
        top: {
          kicker: 'GERMAN, FRENCH & RUSSIAN FLEETS',
          title: '£21.5m Naval Defence Act',
          sub: 'Westminster ordered **dozens of steel battleships** to guard sea lanes',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'TWO-POWER STANDARD',
          title: 'Match Next Two Navies Combined',
          sub: 'Turned maritime dominance into **British law** and sparked an **arms race**',
          tone: 'indigo',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Engines of Sea Rule',
        date: '1783–1889',
        rows: [
          {
            kicker: '1 · CLOSED TRADE & TRAFALGAR',
            title: 'Navigation Laws & 1805 Victory',
            sub: 'Protected **colonial markets** and smashed rival European fleets',
            tone: 'gold',
          },
          {
            kicker: '2 · PORTSMOUTH BLOCK MILLS',
            title: '10,000+ Workers Built Fleets',
            sub: '**Marc Brunel’s assembly line** kept distant warships supplied',
            tone: 'blue',
          },
          {
            kicker: '3 · IRONCLADS & 1889 LAW',
            title: 'HMS Warrior & Two-Power Act',
            sub: 'Iron armour and **£21.5m** budgets held oceans into the 1900s',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1783–1889',
        cards: [
          {
            kicker: 'FORCE NOT FREE TRADE',
            title: 'Laws & Gunboats Ruled Trade',
            sub: '**Navigation Acts** and naval patrols forced profits toward **London**',
            stat: 'PAX BRITANNICA',
            tone: 'gold',
          },
          {
            kicker: 'INDUSTRIAL LAND BASE',
            title: 'Portsmouth Kept Ships Sailed',
            sub: '**10,000+ dockyard staff** built the world’s first assembly lines',
            stat: '130,000 BLOCKS',
            tone: 'blue',
          },
          {
            kicker: 'HIDDEN HUMAN COST',
            title: 'Lower-Deck Sailors & Colonies',
            sub: 'Naval glory masked **harsh naval discipline** and **colonial toil**',
            stat: 'GLOBAL REACH',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Britain Pivots East',
        image: '/images/upgraded/ks3-empire-gw/sbe_l1_banner_british_fleet_portsmouth.jpg',
        caption: 'Royal Navy warships under sail and anchor off Portsmouth Harbour.',
        sourceTag: 'PORTSMOUTH · 1783–1889',
        sourceMeta: 'Royal Navy Maritime Base',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 62,
        text: 'Britain and global seas, 1783 to 1889. After losing the Thirteen American Colonies in 1783, ministers turned east. How did naval power and Portsmouth sustain the Second British Empire?',
      },
      {
        label: '2. Mercantilism & Navigation Acts',
        image: '/images/upgraded/ks3-empire-gw/sbe_l1_banner_british_fleet_portsmouth.jpg',
        caption: 'Strict Navigation Acts locked colonial trade to British vessels sailing from bases like Portsmouth.',
        sourceTag: 'CLOSED TRADE · 1783–1815',
        sourceMeta: 'Mercantilism & Navigation Acts',
        graphicIdx: 0,
        scale: 1.54,
        originX: 48,
        originY: 62,
        text: 'Strict Navigation Acts enforced a closed system called mercantilism. Colonies had to ship sugar, cotton, and timber only to British ports on British ships. <short pause> Royal Navy patrols seized French or Dutch vessels, pouring gold into London.',
      },
      {
        label: '3. Nelson Wins at Trafalgar (1805)',
        image: '/images/first_fleet_portsmouth_1787.jpg',
        caption: 'William Bradley’s 1787 watercolour of an imperial convoy departing past the Needles off Portsmouth.',
        sourceTag: 'GLOBAL CONVOYS · 1787–1805',
        sourceMeta: 'William Bradley · State Library NSW',
        midImage: '/images/east_india_house.jpg',
        midSourceTag: 'LEADENHALL STREET · 1802',
        midSourceMeta: 'East India House in London',
        midCaption: 'East India House in London, hub of corporate monopolies guarded by British fleets.',
        graphicIdx: 1,
        scale: 1.2,
        driftScale: 1.13,
        originX: 48,
        originY: 60,
        text: 'Imperial trade routes depended on control at sea. On 21 October 1805 off Cape Trafalgar, Admiral Lord Nelson faced thirty-three French and Spanish ships with twenty-seven. <short pause> He charged straight through enemy lines, taking nineteen ships without losing one.',
      },
      {
        label: '4. Trafalgar & Pax Britannica',
        image: '/images/battle_of_trafalgar_turner.jpg',
        caption: 'J. M. W. Turner’s painting of HMS Victory breaking the allied line off Cape Trafalgar.',
        sourceTag: 'TRAFALGAR · 21 OCT 1805',
        sourceMeta: 'National Maritime Museum · Greenwich',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 54,
        text: 'A musket ball killed Nelson on Victory’s deck, yet European sea rivalry ended for a century. <short pause> That dominance launched Pax Britannica. Yet Britain’s ships stayed afloat only because massive factories on land kept them built and supplied.',
      },
      {
        label: '5. Portsmouth Block Mills & Sailors',
        image: '/images/portsmouth_map.jpg',
        caption: 'Admiralty survey plan showing the Great Basin, dry docks, and rope house at Portsmouth Royal Dockyard.',
        sourceTag: 'PORTSMOUTH DOCKYARD · 1803',
        sourceMeta: 'British Library Admiralty Plan',
        midImage: '/images/second_british_empire/museum_01_portsmouth_pulley_blocks.jpg',
        midSourceTag: 'BRUNEL BLOCKS · 1803',
        midSourceMeta: 'Mass-produced pulley rigging blocks',
        midCaption: 'Wooden naval pulley blocks mass-produced by Marc Brunel’s steam mills at Portsmouth.',
        graphicIdx: 2,
        scale: 1.22,
        driftScale: 1.14,
        originX: 46,
        originY: 62,
        text: 'Over 10,000 workers laboured inside Portsmouth Royal Dockyard. In 1803, Marc Brunel’s steam mills forged 130,000 pulley blocks yearly, letting ten workers match a hundred carvers. <short pause> Yet sailor William Robinson exposed harsh floggings and press-gangs in 1836.',
      },
      {
        label: '6. HMS Warrior & Iron Armour (1860)',
        image: '/images/ks3_sbe/sbe_l1_b3_hms_warrior_ironclad_1860.jpg',
        caption: 'Archival 1860s broadside photograph of the wrought-iron steam warship HMS Warrior at anchor.',
        sourceTag: 'HMS WARRIOR · 1860',
        sourceMeta: 'Victorian Ironclad Revolution',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 58,
        text: 'Iron changed sea warfare when France built an armoured vessel in 1859. Britain launched HMS Warrior in 1860. <short pause> Combining sails, twin steam engines, and 4.5-inch iron armour over eighteen inches of teak, she made wooden ships obsolete.',
      },
      {
        label: '7. 1889 Two-Power Standard',
        image: '/images/ks3_sbe/sbe_l1_b4_royal_navy_spithead_fleet.jpg',
        caption: 'Charles de Lacy’s 1897 print of armoured British battleships HMS Thunderer, Warspite, and Galatea.',
        sourceTag: 'NAVAL ACT · 1889',
        sourceMeta: 'Illustrated London News · 1897',
        midImage: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        midSourceTag: 'WESTMINSTER · 1889',
        midSourceMeta: 'Parliament passes Naval Defence Act',
        midCaption: 'The House of Commons chamber at Westminster, where MPs voted £21.5 million for battleships in 1889.',
        graphicIdx: 4,
        scale: 1.2,
        driftScale: 1.13,
        originX: 52,
        originY: 48,
        text: 'As Germany, France, and Russia laid down modern steel fleets, MPs passed the 1889 Naval Defence Act worth £21.5 million. <short pause> Its Two-Power Standard mandated matching the next two navies combined, locking Europe into a fierce arms race.',
      },
      {
        label: '8. Global Reach & Three Engines',
        image: '/images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg',
        caption: 'Walter Crane’s 1886 Imperial Federation Map placing Britain at the centre of global steam routes.',
        sourceTag: 'IMPERIAL MAP · 1886',
        sourceMeta: 'Walter Crane · Boston Public Library',
        compareImages: [
          {
            src: '/images/battle_of_trafalgar_turner.jpg',
            label: '1805 TRAFALGAR',
            sub: 'Nelson won sea mastery',
            tone: 'blue',
          },
          {
            src: '/images/second_british_empire/museum_01_portsmouth_pulley_blocks.jpg',
            label: '1803 BLOCK MILLS',
            sub: 'Portsmouth mass output',
            tone: 'gold',
          },
          {
            src: '/images/ks3_sbe/sbe_l1_b3_hms_warrior_ironclad_1860.jpg',
            label: '1860 IRONCLAD',
            sub: 'Armour & steam engines',
            tone: 'red',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 54,
        text: 'Weigh three pillars of British sea control. <short pause> Navigation laws and Nelson’s victory guarded colonial trade lanes. Portsmouth’s 10,000 dockyard staff mass-produced parts. Then HMS Warrior and the 1889 Act held back European rivals.',
      },
      {
        label: '9. Pull Back: Force & Sail',
        image: '/images/upgraded/ks3-empire-gw/sbe_l1_banner_british_fleet_portsmouth.jpg',
        caption: 'Armed warships and industrial dockyards underpinned Britain’s nineteenth-century maritime reach.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Naval Supremacy & Trade',
        graphicIdx: 6,
        scale: 1,
        originX: 48,
        originY: 62,
        isPullBack: true,
        text: 'Britain’s Victorian empire never grew through peaceful free-market enterprise alone. <short pause> Closed Navigation Acts, pressed sailors, and 130,000 Portsmouth blocks yearly kept gunboats ready across five oceans.',
      },
      {
        label: '10. Verdict: To Bengal’s Looms',
        image: '/images/upgraded/ks3-empire-gw/sbe_l1_banner_british_fleet_portsmouth.jpg',
        caption: 'Portsmouth’s fleet-building power connected Britain’s docks straight to colonial extraction in India.',
        sourceTag: 'VERDICT · NEXT STOP INDIA',
        sourceMeta: 'Global Maritime Engine',
        graphicIdx: 6,
        scale: 1,
        originX: 48,
        originY: 62,
        isPullBack: true,
        text: 'Portsmouth dockyards and ironclad ships let a small island command trade across a quarter of the Earth. <short pause> Next, we sail east to Bengal to see how armed trade devastated India’s weavers.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Marc Brunel’s 1803 steam block mills at Portsmouth Royal Dockyard transform naval power?',
        opts: [
          'They mass-produced 130,000 interchangeable wooden pulley blocks a year, letting ten workers match a hundred hand carvers',
          'They constructed wooden sailing hulls exclusively for French and Spanish ports',
          'They abolished press-gang recruitment across all British merchant harbours',
        ],
        ans: 0,
        fb: 'Brunel’s steam block mills formed the world’s first industrial assembly line, keeping Royal Navy fleets rigged and repaired worldwide.',
      },
      {
        q: '2. How did HMS Warrior (1860) make earlier wooden battleships obsolete overnight?',
        opts: [
          'It carried wooden oarsmen rather than canvas sails or coal boilers',
          'It combined twin steam engines with 4.5-inch wrought-iron armour bolted over solid teak that deflected cannon shells',
          'It relied solely on merchant cargo tariffs rather than naval gunfire',
        ],
        ans: 1,
        fb: 'Warrior’s iron armour belt repelled heavy cannon fire while steam screw propulsion let her outrun wooden fleets.',
      },
      {
        q: '3. What did the 1889 Naval Defence Act’s Two-Power Standard require in law?',
        opts: [
          'Ending all colonial tariffs under the Navigation Acts',
          'Cutting British ship numbers below German and Russian fleets',
          'Keeping the Royal Navy battleship fleet at least equal to the next two largest foreign navies combined',
        ],
        ans: 2,
        fb: 'Backed by £21.5 million, the 1889 Act turned maritime supremacy into statute law against German, French, and Russian expansion.',
      },
    ],
  },

  // LESSON 2: The De-industrialisation of India: The Company & Handloom Crisis
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'India’s Handloom Crisis',
    label: 'The De-industrialisation of India: The Company & Handloom Crisis',
    takeaway: 'Parliament’s Calico Acts, the 1765 Bengal Diwani tax seizure, and 70% tariffs vs duty-free Lancashire mill imports crushed India’s world-leading textile industry by 1850.',
    cover: {
      title: 'How Did Company Rule Ruin India’s Textile Industry?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Britain turn the world’s greatest textile workshop into a captive buyer of Lancashire mill cloth?',
      hookSub: 'Mughal muslin looms, the 1721 Calico Act, 1765 Bengal Diwani, weavers’ petitions, 70% border tariffs, and Dhaka’s collapse.',
      sourceLabel: 'Key Evidence',
      provenance: 'Garden Reach on the Hooghly River at Calcutta, Thomas Daniell · c. 1792',
      image: '/images/upgraded/ks3-empire-gw/sbe_l2_banner_calcutta_garden_reach_daniell.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'World Cloth Giant',
        date: '1650–1750',
        kicker: 'MUGHAL INDIA TEXTILE SHARE',
        num: 'Over 25%',
        sub: 'Bengal and Gujarat artisans wove **silk, calico, and muslin** like “woven air”',
        tone: 'gold',
        actions: [
          {
            label: '1 · SKILLED HANDLOOMS',
            title: 'Unmatched Village Craft',
            sub: 'A whole **Dhaka muslin sari** could slip through one **finger ring**',
            tone: 'gold',
          },
          {
            label: '2 · SILVER INFLOW',
            title: 'Europe Paid in Bullion',
            sub: 'Indian buyers shunned rough wool, drawing **gold and silver** east',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Protectionism at Home',
        date: '1700–1721',
        top: {
          kicker: '1719 LONDON WEAVER RIOTS',
          title: 'English Wool Makers Panicked',
          sub: 'Protesters marched on Westminster as **printed cottons** swept shops',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'CALICO ACTS (1700 & 1721)',
          title: 'MPs Banned Indian Prints',
          sub: 'Shielded **British wool** while English inventors copied Indian spinning',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'Tax Reversal & Protest',
        date: '1765–1775',
        top: {
          kicker: '1765 DIWANI TAX GRANT',
          num: '20m Bengalis Taxed',
          sub: 'Company agents bought Indian cloth using **Bengal’s own taxes**',
          tone: 'red',
        },
        pill: 'RESISTED',
        bottom: {
          kicker: '1775 WEAVERS’ PETITION',
          title: 'Dhaka & Santipore Spoke Out',
          sub: 'Artisans condemned **forced low prices** and armed Company guards',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'Unfair Tariff Wall',
        date: '1800–1835',
        top: {
          kicker: 'ENTRY INTO BRITAIN',
          title: '70% Tariff on Indian Cloth',
          sub: 'Priced skilled **Bengal and Gujarat** weavers straight out of Europe',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'ENTRY INTO INDIA',
          title: 'Duty-Free Lancashire Mills',
          sub: 'Steam-spun **Manchester cotton** flooded village bazaars tariff-free',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'De-industrialisation',
        date: '1834–1850',
        kicker: 'DHAKA POPULATION COLLAPSE',
        num: '150,000 → 30,000',
        sub: 'Ruined weavers sold looms to farm **raw cotton** for Lancashire factories',
        tone: 'red',
        bullets: [
          '**Bentinck (1834)**: “The **bones of cotton weavers** bleach Indian plains”',
          'Former cloth exporters forced into **landless poverty** in one lifetime',
        ],
      },
      {
        type: 'strip3',
        badge: 'How India’s Cloth Trade Fell',
        date: '1700–1850',
        rows: [
          {
            kicker: '1 · BAN (1700–1721)',
            title: 'Calico Acts Barred Prints',
            sub: 'Westminster protected home wool against **popular Indian cotton**',
            tone: 'gold',
          },
          {
            kicker: '2 · TAX DRAIN (1765)',
            title: 'Diwani Ended London Silver',
            sub: '**Shah Alam II’s** grant funded Company trade via peasant taxes',
            tone: 'red',
          },
          {
            kicker: '3 · TARIFF TRAP (1800–1835)',
            title: '70% Duties vs Steam Mills',
            sub: 'Emptied **Dhaka (150,000 to 30,000)** into raw-cotton farming',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1650–1850',
        cards: [
          {
            kicker: 'BEFORE COLONIAL TARIFFS',
            title: 'World’s Cloth Superpower',
            sub: 'Mughal artisans wove **25%+ of global cloth** and drew Europe’s silver',
            stat: '25% WORLD SHARE',
            tone: 'gold',
          },
          {
            kicker: 'POLITICAL POWER SHIFT',
            title: 'Rigged Rules Beat Handlooms',
            sub: '**Calico bans, Diwani taxes, and 70% tariffs** dismantled local guilds',
            stat: '70% BORDER TAX',
            tone: 'red',
          },
          {
            kicker: 'ECONOMIC REVERSAL',
            title: 'Captive Buyer of Lancashire',
            sub: 'De-industrialised India exported **raw fibre** to buy British cloth',
            stat: 'BY 1850',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Calcutta’s River Trade',
        image: '/images/upgraded/ks3-empire-gw/sbe_l2_banner_calcutta_garden_reach_daniell.jpg',
        caption: 'Thomas Daniell’s c. 1792 view of Calcutta’s Garden Reach along the Hooghly River.',
        sourceTag: 'CALCUTTA · 1650–1850',
        sourceMeta: 'British Library · Daniell Aquatint',
        graphicIdx: 0,
        scale: 1,
        originX: 40,
        originY: 56,
        text: 'India and Lancashire, 1650 to 1850. Bengali looms once dressed kings across continents. How did East India Company rule shatter India’s world-leading textile industry?',
      },
      {
        label: '2. Woven Air: Mughal Craft',
        image: '/images/upgraded/ks3-empire-gw/sbe_l2_banner_calcutta_garden_reach_daniell.jpg',
        caption: 'Merchant vessels anchored at Calcutta waiting to load Bengal silk and hand-spun muslin.',
        sourceTag: 'MUGHAL WORKSHOP · 1650–1750',
        sourceMeta: 'Over 25% of world cloth',
        graphicIdx: 0,
        scale: 1.54,
        originX: 30,
        originY: 56,
        text: 'Poets called Bengal muslin woven air because a whole sari slipped through a finger ring. <short pause> Before 1750, Mughal India wove over 25% of world cloth. European buyers paid in silver and gold coins.',
      },
      {
        label: '3. Village Artisans & Chintz',
        image: '/images/bengal_weaver.jpg',
        caption: 'Indian Company School gouache painting depicting a Bengali weaver working at his wooden handloom.',
        sourceTag: 'HANDLOOM ARTISAN · WELLCOME',
        sourceMeta: 'Village textile craftsmanship',
        midImage: '/images/first_british_empire/museum_01_indian_palampore_chintz_met.jpg',
        midSourceTag: 'INDIAN CHINTZ · MET MUSEUM',
        midSourceMeta: 'Hand-painted Tree of Life cotton',
        midCaption: 'Coromandel Coast hand-painted cotton chintz palampore exported to European homes.',
        graphicIdx: 0,
        scale: 1.2,
        driftScale: 1.13,
        originX: 38,
        originY: 44,
        text: 'Family workshops across Bengal and Gujarat dyed bright calicoes and silk on wooden looms. <short pause> Indian shoppers wanted little rough European wool. Silver kept flowing east into busy Indian river ports.',
      },
      {
        label: '4. 1700–1721 Calico Acts',
        image: '/images/ks3_sbe/sbe_l2_s1_dhaka_muslin_jamdani_sari_met.jpg',
        caption: 'Fine Dhaka muslin jamdani sari woven by hand in Bengal (Metropolitan Museum of Art).',
        sourceTag: 'DHAKA MUSLIN · MET CC0',
        sourceMeta: 'Banned by Calico Acts',
        midImage: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        midSourceTag: 'WESTMINSTER · 1721',
        midSourceMeta: 'Parliament shields British wool',
        midCaption: 'The House of Commons chamber where MPs passed protectionist trade laws shielding domestic wool.',
        graphicIdx: 1,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 52,
        text: 'Washable Indian cottons undercut English wool in London shops. After 1719 weaver riots, MPs abandoned free trade. <short pause> Parliament’s 1700 and 1721 Calico Acts banned printed Indian cloth while English engineers copied Indian spinning.',
      },
      {
        label: '5. 1765 Diwani & Weavers’ Protest',
        image: '/images/ks3_sbe/sbe_l2_s0_shah_alam_clive_diwani_1765.jpg',
        caption: 'Benjamin West’s painting of Emperor Shah Alam II granting Bengal’s Diwani tax scroll to Robert Clive.',
        sourceTag: 'ALLAHABAD · 1765',
        sourceMeta: 'Diwani Tax Seizure · British Library',
        midImage: '/images/first_british_empire/bengal_presidency_silver_rupee.jpg',
        midSourceTag: 'BENGAL RUPEE · BRITISH MUSEUM',
        midSourceMeta: 'Tax coin under Company rule',
        midCaption: 'Company silver rupee struck in Bengal bearing Shah Alam II’s Persian inscription.',
        graphicIdx: 2,
        scale: 1.22,
        driftScale: 1.14,
        originX: 54,
        originY: 48,
        text: 'In 1765, Robert Clive forced Mughal Emperor Shah Alam II to yield Bengal’s Diwani taxes. Agents taxed twenty million Bengalis to buy Indian cloth without silver. <short pause> In 1775, Dhaka and Santipore weavers petitioned against forced low prices and armed guards.',
      },
      {
        label: '6. Lancashire Steam & 70% Tariffs',
        image: '/images/ks3_sbe/sbe_l2_b3_lancashire_power_loom_mill_1835.jpg',
        caption: 'Thomas Allom’s 1835 engraving of power-loom weaving inside a steam-driven Lancashire cotton mill.',
        sourceTag: 'LANCASHIRE MILL · 1835',
        sourceMeta: 'Edward Baines Cotton History',
        midImage: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
        midSourceTag: 'COTTONOPOLIS · 1852',
        midSourceMeta: 'William Wyld view of Manchester',
        midCaption: 'Manchester’s smoking mill skyline in 1852, fed by unequal imperial tariff walls.',
        graphicIdx: 3,
        scale: 1.22,
        driftScale: 1.14,
        originX: 52,
        originY: 52,
        text: 'After 1800, Lancashire steam mills turned out millions of yards of cheap cotton. <short pause> Westminster slapped a 70% tariff on Indian cloth entering Britain. Yet British factory cloth entered Indian bazaars almost duty-free by 1835.',
      },
      {
        label: '7. Dhaka Empties & Bentinck’s Minute',
        image: '/images/ks3_sbe/sbe_l2_b4_dacca_muslin_manufacture.jpg',
        caption: 'John Forbes Watson’s 1866 plate recording the eight delicate stages of Dhaka muslin weaving.',
        sourceTag: 'DHAKA LOOMS · 1834–66',
        sourceMeta: 'Forbes Watson · Textile Survey',
        midImage: '/images/ks3_sbe/sbe_l2_b2_east_offering_riches_britannia_1778.jpg',
        midSourceTag: 'EAST INDIA HOUSE · 1778',
        midSourceMeta: 'Spiridione Roma ceiling painting',
        midCaption: 'Spiridione Roma’s 1778 London ceiling painting celebrating Asian wealth delivered to Britannia.',
        graphicIdx: 4,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'One-sided duties caused harsh de-industrialisation. Bustling Dhaka fell from 150,000 people to under 30,000 as starving families sold looms. <short pause> Even Governor-General William Bentinck admitted in 1834 that cotton weavers’ bones bleached Indian plains.',
      },
      {
        label: '8. Three Steps Reversing Trade',
        image: '/images/second_british_empire/museum_02_eic_20_cash_coin_1803.jpg',
        caption: '1803 East India Company copper coin bearing English arms and Urdu inscription.',
        sourceTag: 'COMPANY COIN · 1803',
        sourceMeta: 'Museum Material Culture · CC0',
        compareImages: [
          {
            src: '/images/bengal_weaver.jpg',
            label: '1650–1750 CRAFT',
            sub: '25%+ of world cloth',
            tone: 'gold',
          },
          {
            src: '/images/ks3_sbe/sbe_l2_s0_shah_alam_clive_diwani_1765.jpg',
            label: '1765 DIWANI',
            sub: 'Taxes replaced London silver',
            tone: 'red',
          },
          {
            src: '/images/ks3_sbe/sbe_l2_b3_lancashire_power_loom_mill_1835.jpg',
            label: '1800–35 MILLS',
            sub: '70% tax vs steam looms',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Follow three steps behind Bengal’s crisis. <short pause> First, the 1721 Calico Act barred Indian prints from London. Next, 1765 Diwani taxes bought cloth without silver. Then 70% tariffs and steam mills hollowed out Dhaka from 150,000 to 30,000.',
      },
      {
        label: '9. Pull Back: Captive Supplier',
        image: '/images/upgraded/ks3-empire-gw/sbe_l2_banner_calcutta_garden_reach_daniell.jpg',
        caption: 'Once the world’s cloth exporter, Bengal was pushed into growing raw crops for British factories.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Bengal De-industrialisation',
        graphicIdx: 6,
        scale: 1,
        originX: 40,
        originY: 56,
        isPullBack: true,
        text: 'Indian artisans lost out not because their cloth lacked skill, but because Company soldiers and London tariffs rigged the rules. <short pause> Ruined spinners turned to farming raw cotton for the Lancashire mills that broke them.',
      },
      {
        label: '10. Verdict: Anger Before 1857',
        image: '/images/upgraded/ks3-empire-gw/sbe_l2_banner_calcutta_garden_reach_daniell.jpg',
        caption: 'Economic ruin and tax pressure deepened Indian resentment across northern provinces before 1857.',
        sourceTag: 'VERDICT · RISING ANGER',
        sourceMeta: 'Path to 1857 Rebellion',
        graphicIdx: 6,
        scale: 1,
        originX: 40,
        originY: 56,
        isPullBack: true,
        text: 'In one lifetime, corporate taxes and 70% border rules forced India’s proud textile heartland into poverty. <short pause> Next, we see how princely annexations and greased rifle cartridges ignited the 1857 Indian Rebellion.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did European merchants have to pay Mughal India in silver and gold before 1750?',
        opts: [
          'Parliament ordered British traders to hand over bullion under the 1721 Calico Act',
          'Mughal weavers made over 25% of world cloth and Indian buyers wanted few rough European woollens',
          'Lancashire cotton mills had not yet opened ports along the Hooghly River',
        ],
        ans: 1,
        fb: 'High-demand Bengal muslin and Gujarat calico left Europeans with little to trade except silver and gold coins.',
      },
      {
        q: '2. How did the 1765 Diwani of Bengal reverse the flow of silver?',
        opts: [
          'The East India Company taxed 20 million Bengalis and used Indian peasant taxes to buy Indian silk and cotton for London',
          'Emperor Shah Alam II banned Company officers from entering Calcutta markets',
          'Dhaka weavers won a 70% tariff against Lancashire steam looms',
        ],
        ans: 0,
        fb: 'Controlling Bengal’s land taxes meant London stopped sending silver east, funding Company exports using Bengali revenue instead.',
      },
      {
        q: '3. What happened to the great weaving city of Dhaka by 1834 under unequal tariffs?',
        opts: [
          'Its population tripled thanks to duty-free British silk imports',
          'British judges banned all cotton farming across Bengal',
          'Its population collapsed from 150,000 to under 30,000 as ruined weavers turned to farm labour',
        ],
        ans: 2,
        fb: 'Facing 70% tariffs in Britain and duty-free Lancashire imports at home, Dhaka emptied and Bentinck mourned weavers’ ruin.',
      },
    ],
  },

  // LESSON 3: The 1857 Indian Rebellion: Sepoy Grievance, Rani Lakshmibai & The Raj
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: '1857 Rebellion & The Raj',
    label: 'The 1857 Indian Rebellion: Sepoy Grievance, Rani Lakshmibai & The Raj',
    takeaway: 'Dalhousie’s Doctrine of Lapse, the Awadh annexation, and greased Enfield cartridges sparked a Hindu-Muslim uprising led by Rani Lakshmibai, ending Company rule for the 1858 British Raj.',
    cover: {
      title: 'Why Did 1857 Spark Rebellion and Create the British Raj?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did Indian sepoys and dispossessed rulers rise in 1857, and how did Britain reshape India in 1858?',
      hookSub: 'Doctrine of Lapse, Awadh’s 75,000 sepoys, Enfield cartridges, Meerut and Delhi, Rani Lakshmibai, and the 1858 Act.',
      sourceLabel: 'Key Evidence',
      provenance: 'Northern Indian battleground of the 1857–58 Uprising, Lucknow · Thomas Jones Barker',
      image: '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Land Seizures',
        date: '1848–1856',
        top: {
          kicker: 'DALHOUSIE’S DOCTRINE OF LAPSE',
          title: 'Refused Adopted Indian Heirs',
          sub: 'Seized **Jhansi, Satara, and Nagpur** against Indian royal custom',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'AWADH ANNEXED (1856)',
          title: 'Angered 75,000 Sepoys',
          sub: 'Soldiers feared losing **village family land** and pay under Company rule',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Enfield Cartridge Spark',
        date: 'Early 1857',
        top: {
          kicker: 'PATTERN 1853 ENFIELD RIFLE',
          num: 'Cow & Pig Fat',
          sub: 'Greased paper tubes had to be **bitten open** before loading gunpowder',
          tone: 'red',
        },
        pill: 'OUTRAGE',
        bottom: {
          kicker: 'HINDU & MUSLIM LAW',
          title: 'Feared Forced Conversion',
          sub: '**Barrackpore sepoys** saw greased cartridges as a plot against faith',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Uprising Erupts',
        date: '10 May 1857',
        kicker: 'MEERUT PRISON TO DELHI RED FORT',
        num: '85 Shackled Men',
        sub: 'Comrades freed jailed **Meerut sepoys** and united behind **Bahadur Shah II**',
        tone: 'red',
        actions: [
          {
            label: '1 · 40-MILE MARCH TO DELHI',
            title: 'Hailed Mughal Emperor',
            sub: 'Restored **Bahadur Shah Zafar** as India’s rightful leader',
            tone: 'gold',
          },
          {
            label: '2 · AZAMGARH PROCLAMATION',
            title: 'Hindu-Muslim Unity',
            sub: 'Rallied **princes, weavers, and clerks** against British rule',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Rani Lakshmibai of Jhansi',
        date: '1857–1858',
        kicker: 'WARRIOR QUEEN AT 22',
        num: 'Jhansi & Gwalior',
        sub: '**Rani Lakshmibai** defended her fort and died fighting in **June 1858**',
        tone: 'gold',
        bullets: [
          'Commanded **cannon crews** from Jhansi’s walls against British siege',
          'Escaped at midnight with her **adopted son** strapped to her back',
          'General **Sir Hugh Rose** praised her as rebels’ finest commander',
        ],
      },
      {
        type: 'pair',
        badge: 'Reprisals & Crown Takeover',
        date: '1858',
        top: {
          kicker: 'BRUTAL REPRESSION',
          title: 'Delhi Gate Breached & Punished',
          sub: 'Mass executions across northern towns left **lasting bitter distrust**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'GOVERNMENT OF INDIA ACT 1858',
          title: 'Company Dissolved for the Raj',
          sub: 'Britain’s Crown ruled via a **Viceroy**; **Begum Hazrat Mahal** defied terms',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Why 1857 Changed India',
        date: '1848–1858',
        rows: [
          {
            kicker: '1 · POLITICAL & RELIGIOUS GRIEVANCES',
            title: 'Lapse, Awadh & Enfield Rifles',
            sub: '**Dalhousie’s seizures** and greased tubes united Hindu and Muslim men',
            tone: 'gold',
          },
          {
            kicker: '2 · HEROIC ARMED RESISTANCE',
            title: 'Meerut, Delhi & Rani Lakshmibai',
            sub: '**Bahadur Shah II** and Jhansi’s queen shook Company rule to its core',
            tone: 'red',
          },
          {
            kicker: '3 · THE 1858 BRITISH RAJ',
            title: 'Direct Crown Rule Under Viceroy',
            sub: 'Ended **corporate rule**, yet guarded compounds kept **armed control**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1858',
        cards: [
          {
            kicker: 'DEEP-ROOTED CAUSES',
            title: 'Land Theft Met Faith Alarm',
            sub: '**Enfield cartridges** sparked anger already primed by **Awadh & Jhansi**',
            stat: '75,000 SEPOYS',
            tone: 'gold',
          },
          {
            kicker: 'INDIAN AGENCY',
            title: 'Lakshmibai & Hazrat Mahal',
            sub: 'Indian queens and soldiers forged a **shared national uprising**',
            stat: '10 MAY 1857',
            tone: 'red',
          },
          {
            kicker: 'IMPERIAL OUTCOME',
            title: '90 Years of the British Raj',
            sub: 'Crown rule ended Company power yet relied on **nervous armed force**',
            stat: '1858 ACT',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: The 1857 Uprising',
        image: '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg',
        caption: 'Thomas Jones Barker’s painting showing the 1857 siege and conflict at Lucknow.',
        sourceTag: 'NORTHERN INDIA · 1848–1858',
        sourceMeta: '1857 Indian Rebellion',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 54,
        text: 'Northern India, 1848 to 1858. Company rule bred deep anger across kingdoms and barracks. Why did the 1857 Indian Rebellion break out, and how did it form the British Raj?',
      },
      {
        label: '2. Dalhousie’s Doctrine of Lapse',
        image: '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg',
        caption: 'British and Indian forces amid smoke-filled streets during the 1857 struggle.',
        sourceTag: 'ANNEXATIONS · 1848–1856',
        sourceMeta: 'Lord Dalhousie’s Land Seizures',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 54,
        text: 'Indian custom let Hindu kings without sons adopt heirs. Lord Dalhousie broke that rule after 1848. <short pause> His Doctrine of Lapse took states like Jhansi, Satara, and Nagpur, angering royal courts.',
      },
      {
        label: '3. Awadh Annexed: 75,000 Sepoys',
        image: '/images/second_british_empire/maps/sbe_map_l3_india_deindustrialisation_rebellion_1857.svg',
        caption: 'Atlas map tracing Dalhousie’s annexations of Jhansi and Awadh alongside 1857 rebellion centres.',
        sourceTag: 'ATLAS MAP · 1765–1858',
        sourceMeta: 'Jhansi, Awadh & Gangetic Heartland',
        graphicIdx: 0,
        scale: 1.12,
        originX: 50,
        originY: 44,
        text: 'In 1856, Dalhousie seized rich Awadh, claiming bad rule. That grab angered local courts and 75,000 Company soldiers, known as sepoys, drawn from Awadh’s farms. <short pause> Troops feared higher taxes and lost family land.',
      },
      {
        label: '4. Greased Enfield Cartridges',
        image: '/images/second_british_empire/museum_03_enfield_cartridge_1857.jpg',
        caption: 'Diagram of the 1857 Pattern 1853 Enfield greased paper rifle cartridge.',
        sourceTag: 'ENFIELD CARTRIDGE · 1857',
        sourceMeta: 'Hindu & Muslim Religious Alarm',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'Fury boiled over in early 1857 with new Enfield rifles. Troops had to bite greased paper tubes open to load powder. <short pause> Talk spread that grease mixed cow and pig fat, breaking sacred Hindu and Muslim law.',
      },
      {
        label: '5. Meerut Mutiny & Delhi Red Fort',
        image: '/images/sepoy_mutiny_1857.png',
        caption: 'Contemporary depiction of Indian sepoys rising in revolt against British officers in May 1857.',
        sourceTag: 'MEERUT & DELHI · 10 MAY 1857',
        sourceMeta: 'Hindu-Muslim Rebel Unity',
        midImage: '/images/ks3_sbe/sbe_l3_s3_indian_rebellion_1857_map.jpg',
        midSourceTag: 'CAMPAIGN MAP · 1857–58',
        midSourceMeta: 'Grand Trunk Road & Rebel Cities',
        midCaption: '1857–58 campaign map highlighting Meerut, Delhi, Agra, Lucknow, Cawnpore, and Jhansi.',
        graphicIdx: 2,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'When officers chained 85 refusers at Meerut, comrades smashed open the jail on 10 May 1857. Rebels rode forty miles to Delhi. <short pause> Inside the Red Fort, they hailed Emperor Bahadur Shah II and issued the Azamgarh Proclamation.',
      },
      {
        label: '6. Rani Lakshmibai of Jhansi',
        image: '/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg',
        caption: 'Indian gouache showing Rani Lakshmibai riding into combat with her adopted son and curved talwar sword.',
        sourceTag: 'JHANSI & GWALIOR · 1857–58',
        sourceMeta: 'Wellcome Collection · Public Domain',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 60,
        originY: 38,
        text: 'Young Queen Rani Lakshmibai fought hard after Dalhousie took Jhansi. She aimed fort cannons, then escaped at midnight with her adopted child. <short pause> She died fighting on horseback at Gwalior in June 1858, praised even by British foes.',
      },
      {
        label: '7. Brutal Reprisals & Delhi Ruins',
        image: '/images/ks3_sbe/sbe_l3_card_cashmere_gate_delhi_1858.jpg',
        caption: 'Felice Beato’s 1858 photograph of Delhi’s battered Kashmere Gate after British assault.',
        sourceTag: 'KASHMERE GATE · DELHI 1858',
        sourceMeta: 'Felice Beato Photograph',
        graphicIdx: 4,
        scale: 1.2,
        driftScale: 1.13,
        originX: 48,
        originY: 48,
        text: 'British troops crushed the revolt with fierce reprisals, blasting Delhi’s Kashmere Gate and hanging captives in northern towns. <short pause> Yet Begum Hazrat Mahal mocked London’s terms in a bold reply, proving rebels rejected foreign control.',
      },
      {
        label: '8. From Company to Crown Raj',
        image: '/units/ks2_victorian_britain/assets/queen_victoria_coronation_1838_hayter.jpg',
        caption: 'George Hayter’s Westminster Abbey coronation scene symbolising British Crown sovereignty over the 1858 Raj.',
        sourceTag: 'BRITISH RAJ · 1858 ACT',
        sourceMeta: 'End of East India Company Rule',
        compareImages: [
          {
            src: '/images/second_british_empire/museum_03_enfield_cartridge_1857.jpg',
            label: 'SPARK · 1857',
            sub: 'Greased Enfield cartridges',
            tone: 'gold',
          },
          {
            src: '/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg',
            label: 'JHANSI · 1857–58',
            sub: 'Rani Lakshmibai’s stand',
            tone: 'red',
          },
          {
            src: '/images/ks3_sbe/sbe_l3_card_cashmere_gate_delhi_1858.jpg',
            label: 'CROWN RAJ · 1858',
            sub: 'Company ended; Raj imposed',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 60,
        originY: 48,
        text: 'Trace three turning points from 1856 to 1858. <short pause> Land grabs and Enfield cartridges sparked revolt at Meerut and Delhi. Rani Lakshmibai led fierce defence at Jhansi. Then the 1858 Act ended Company rule for the British Raj.',
      },
      {
        label: '9. Pull Back: Armed Distrust',
        image: '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg',
        caption: 'After 1858, British Viceroys promised religious non-interference while guarding power with armed force.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Legacy of the 1857 Uprising',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Queen Victoria’s 1858 pledge promised princes no more land grabs. <short pause> After 75,000 Awadh sepoys rose up, deep distrust outlived the war. British rulers governed India behind armed gates.',
      },
      {
        label: '10. Verdict: To Africa’s Partition',
        image: '/images/upgraded/ks3-empire-gw/sbe_l3_banner_relief_of_lucknow_1857.jpg',
        caption: 'Crown sovereignty locked India into the Raj until 1947 while industrial empires looked toward Africa.',
        sourceTag: 'VERDICT · NEXT STOP AFRICA',
        sourceMeta: '1858 Act to Scramble',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'The 1857 revolt broke a 250-year firm and built ninety years of direct Crown rule. <short pause> Next, we move west to see how quinine, Maxim guns, and colonial myths carved up Africa.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Lord Dalhousie’s Doctrine of Lapse and 1856 annexation of Awadh fuel the 1857 Rebellion?',
        opts: [
          'They dissolved the East India Company and handed power to Queen Victoria immediately',
          'Seizing states lacking biological heirs outraged royal rulers like Jhansi and alarmed 75,000 sepoys recruited in Awadh',
          'They gave every Bengali weaver a duty-free pass into London markets',
        ],
        ans: 1,
        fb: 'Refusing adopted heirs took states like Jhansi, while taking Awadh threatened the land and status of tens of thousands of Bengal Army sepoys.',
      },
      {
        q: '2. Why did the new 1857 Enfield rifle cartridges outrage both Hindu and Muslim sepoys?',
        opts: [
          'Soldiers had to bite paper tubes rumoured to be greased with cow and pig fat, violating both religions’ laws',
          'The rifles could only fire wooden blocks rather than gunpowder',
          'British officers handed Enfield rifles exclusively to Rani Lakshmibai’s cavalry',
        ],
        ans: 0,
        fb: 'Cow fat offended sacred Hindu law and pig fat broke Muslim law, feeding fears of forced conversion.',
      },
      {
        q: '3. What major change did Parliament pass in the Government of India Act 1858?',
        opts: [
          'It granted immediate independence to Delhi under Emperor Bahadur Shah II',
          'It handed Calcutta back to French and Dutch merchant patrols',
          'It abolished East India Company rule and placed India under direct British Crown authority through a Viceroy',
        ],
        ans: 2,
        fb: 'Shocked by the 1857–58 crisis, Britain ended corporate rule and established the Crown’s British Raj.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..5) — Scramble for Africa, Debate & Decolonisation
  // =========================================================================

  // LESSON 4: The Scramble for Africa & Imperial Ideology: Maxim Guns & Plunder
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Scramble for Africa',
    label: 'The Scramble for Africa & Imperial Ideology: Maxim Guns & Plunder',
    takeaway: 'After the 1884 Berlin Conference excluded Africans, quinine, Maxim machine guns, and racist “civilising” myths let European powers seize over 90% of Africa by 1914.',
    cover: {
      title: 'How Did Europe Partition Africa and Justify Conquest?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did European empires conquer over 90% of Africa after 1884, and how did Africans resist?',
      hookSub: 'King Cetshwayo at Isandlwana, 1884 Berlin Conference, quinine, Maxim guns at Omdurman, Kipling vs Said, and Congo terror.',
      sourceLabel: 'Key Evidence',
      provenance: 'Anglo-Zulu War combat at Rorke’s Drift, January 1879 · Alphonse de Neuville',
      image: '/images/upgraded/ks3-empire-gw/sbe_l4_banner_rorkes_drift_1879.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'African Military Resistance',
        date: '1879–1888',
        top: {
          kicker: 'ZULU & MATABELE DEFIANCE',
          num: 'Isandlwana (1879)',
          sub: '**King Cetshwayo’s** disciplined **impi** routed an invading British column',
          tone: 'gold',
        },
        pill: 'YET',
        bottom: {
          kicker: 'COLONIAL PRESSURE',
          title: 'Lobengula’s 1888 Protest',
          sub: 'Matabele king warned **Queen Victoria** against **Rhodes’s** false mining claims',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Berlin Conference',
        date: '1884–1885',
        top: {
          kicker: 'BISMARCK HOSTED 14 WESTERN POWERS',
          title: 'Zero Africans Invited',
          sub: 'Diplomats drew **straight borders** across African kingdoms and languages',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'EFFECTIVE OCCUPATION',
          title: 'Race to Plant Flags Inland',
          sub: 'Coastal posts no longer counted; rivals marched **troops and forts** inland',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Tools of Conquest',
        date: '1885–1898',
        kicker: 'MEDICINE & MACHINE GUNS',
        num: '600 Rounds / Min',
        sub: '**Quinine** broke malaria’s shield while **Hiram Maxim’s gun** overwhelmed spears',
        tone: 'red',
        actions: [
          {
            label: '1 · QUININE MEDICINE',
            title: 'Broke Malaria Barrier',
            sub: 'Daily doses kept **European columns** alive deep inland',
            tone: 'gold',
          },
          {
            label: '2 · WATER-COOLED MAXIM',
            title: 'Industrial Firepower',
            sub: 'Belt-fed gun fired **600 bullets a minute** from one trigger',
            tone: 'red',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Omdurman & Rhodes',
        date: '1892–1898',
        top: {
          kicker: 'BATTLE OF OMDURMAN (SEPT 1898)',
          num: '10,000+ Dead',
          sub: 'Maxim guns slaughtered **Sudanese Mahdists** for **48 British** deaths',
          tone: 'red',
        },
        pill: 'FOR',
        bottom: {
          kicker: 'DIAMONDS, GOLD & TELEGRAPH',
          title: 'Rhodes’s Cape-to-Cairo Axis',
          sub: '**De Beers** mining wealth drove British expansion across southern Africa',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Myth vs Congo Terror',
        date: '1899–1908',
        kicker: 'LEOPOLD II’S CONGO FREE STATE',
        num: '10 Million Killed',
        sub: '**Kipling’s racist verse** masked forced rubber terror exposed by **E. D. Morel**',
        tone: 'red',
        bullets: [
          '**Kipling (1899)**: framed violent conquest as a noble **“Burden”**',
          '**Edward Said** exposed this **Orientalism** masking theft as charity',
          '**Morel & Epondo (1904)**: proved **severed hands** and burned villages',
        ],
      },
      {
        type: 'strip3',
        badge: 'How Africa Was Partitioned',
        date: '1879–1914',
        rows: [
          {
            kicker: '1 · RESISTANCE & BERLIN (1879–85)',
            title: 'Cetshwayo Won Before Berlin',
            sub: 'Fourteen states drew **Effective Occupation** rules with zero Africans',
            tone: 'gold',
          },
          {
            kicker: '2 · MEDICINE & MAXIM GUNS (1885–98)',
            title: '600 Rounds/Min at Omdurman',
            sub: '**Quinine** and automatic guns smashed **10,000+ Mahdist** warriors',
            tone: 'red',
          },
          {
            kicker: '3 · BY 1914: 90%+ SEIZED',
            title: 'Only Ethiopia & Liberia Free',
            sub: 'Racist **“Burden”** myths hid forced rubber and **diamond plunder**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1879–1914',
        cards: [
          {
            kicker: 'AFRICAN SOVEREIGNTY',
            title: 'Strong Kingdoms Resisted Hard',
            sub: '**Isandlwana** and **Lobengula’s letters** prove Africa never yielded quietly',
            stat: '1879 VICTORY',
            tone: 'gold',
          },
          {
            kicker: 'ASYMMETRIC FORCE',
            title: 'Quinine & Maxim Gun',
            sub: 'Medicine and industrial firepower decided **Omdurman** and inland grabs',
            stat: '600 RPM',
            tone: 'red',
          },
          {
            kicker: 'RACIST COVER STORY',
            title: 'Plunder Behind Moral Words',
            sub: '**90% of Africa** lost freedom to rubber, gold, and **Congo terror**',
            stat: '90%+ COLONISED',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: The Scramble for Africa',
        image: '/images/upgraded/ks3-empire-gw/sbe_l4_banner_rorkes_drift_1879.jpg',
        caption: 'Alphonse de Neuville’s 1880 painting of Anglo-Zulu fighting at Rorke’s Drift in January 1879.',
        sourceTag: 'AFRICA · 1879–1914',
        sourceMeta: 'Anglo-Zulu War & Partition',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 54,
        text: 'Africa, 1879 to 1914. Rival empires raced to carve up a whole continent. How did Europe seize Africa, and how did rulers try to excuse it?',
      },
      {
        label: '2. Zulu & Matabele Resistance',
        image: '/images/upgraded/ks3-empire-gw/sbe_l4_banner_rorkes_drift_1879.jpg',
        caption: 'Fighting around the burning mission at Rorke’s Drift after the Zulu triumph at Isandlwana.',
        sourceTag: 'ZULU RESISTANCE · JAN 1879',
        sourceMeta: 'King Cetshwayo’s Impi Armies',
        graphicIdx: 0,
        scale: 1.54,
        originX: 52,
        originY: 56,
        text: 'African states fought back hard from the start, as British troops saw at Rorke’s Drift in 1879. <short pause> Though redcoats held that small post, Zulu armies proved African troops could smash invaders.',
      },
      {
        label: '3. Isandlwana & Lobengula’s Letter',
        image: '/images/ks3_sbe/sbe_l4_card_battle_of_isandlwana_fripp.jpg',
        caption: 'Charles Edwin Fripp’s painting of King Cetshwayo’s Zulu regiments victorious at Isandlwana, January 1879.',
        sourceTag: 'ISANDLWANA · 1879',
        sourceMeta: 'National Army Museum · London',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.14,
        originX: 58,
        originY: 50,
        text: 'At Isandlwana in January 1879, King Cetshwayo’s men routed a British force with shields and spears. <short pause> Later in 1888, Matabele King Lobengula wrote to Queen Victoria to fight Rhodes’s false mining claims.',
      },
      {
        label: '4. 1884–85 Berlin Conference',
        image: '/images/ks3_sbe/sbe_l4_s0_berlin_conference_roessler_1884.jpg',
        caption: 'Adalbert von Rößler’s 1884 engraving showing fourteen Western powers dividing Africa beneath a wall map.',
        sourceTag: 'BERLIN SUMMIT · 1884–85',
        sourceMeta: 'Otto von Bismarck · Zero Africans',
        midImage: '/images/ks3_sbe/sbe_l4_b0_berlin_conference_cartoon_1884.jpg',
        midSourceTag: 'SATIRICAL CARTOON · DEC 1884',
        midSourceMeta: 'Leopold II carving Congo cake',
        midCaption: 'François Maréchal’s 1884 cartoon mocking King Leopold II slicing a cake marked Congo over Africa.',
        graphicIdx: 1,
        scale: 1.2,
        driftScale: 1.13,
        originX: 52,
        originY: 42,
        text: 'In November 1884, Otto von Bismarck hosted fourteen Western states at the Berlin Conference. Envoys drew straight lines across Africa with zero African leaders invited. <short pause> Their Effective Occupation rule forced rivals to march troops inland.',
      },
      {
        label: '5. Quinine & The Maxim Gun',
        image: '/images/second_british_empire/museum_04_quinine_bottle_wellcome.jpg',
        caption: 'Victorian glass bottle of Sulphate of Quinine prepared in London to protect troops against malaria.',
        sourceTag: 'QUININE · WELLCOME CC BY 4.0',
        sourceMeta: 'Malaria Medicine Shield',
        midImage: '/images/ks3_sbe/sbe_l4_s1_maxim_machine_gun_1895.jpg',
        midSourceTag: 'MAXIM GUN · 1895',
        midSourceMeta: 'Hiram Maxim at 600+ shots/min',
        midCaption: '1895 photograph of inventor Hiram Maxim seated beside his water-cooled automatic machine gun.',
        graphicIdx: 2,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'Two tools broke Africa’s defences. Daily quinine pills kept deadly fever off white troops. <short pause> At the same time, Hiram Maxim’s machine gun fired 600 rounds a minute, giving small bands vast killing force.',
      },
      {
        label: '6. Omdurman & Rhodes’s Axis',
        image: '/images/ks3_sbe/sbe_l4_b2_battle_of_omdurman_1898.jpg',
        caption: '1898 print of the Battle of Omdurman marking General Kitchener’s Maxim gun batteries facing Sudanese charges.',
        sourceTag: 'OMDURMAN · 2 SEPT 1898',
        sourceMeta: 'Wellcome Collection · CC BY 4.0',
        midImage: '/images/rhodes_colossus.png',
        midSourceTag: 'PUNCH · 1892',
        midSourceMeta: 'The Rhodes Colossus cartoon',
        midCaption: '1892 Punch cartoon depicting diamond magnate Cecil Rhodes straddling Africa from Cape Town to Cairo.',
        graphicIdx: 3,
        scale: 1.22,
        driftScale: 1.14,
        originX: 54,
        originY: 52,
        text: 'At Omdurman in September 1898, Kitchener’s Maxim guns killed over 10,000 Mahdist fighters for just 48 British dead. <short pause> Mining boss Cecil Rhodes pushed British power north from Cape Town to seize gold and diamonds.',
      },
      {
        label: '7. Kipling’s Myth & Congo Terror',
        image: '/images/pears_soap_white_mans_burden.jpg',
        caption: '1899 Pears’ Soap advertisement quoting Rudyard Kipling’s racist slogan "The White Man’s Burden".',
        sourceTag: 'PROPAGANDA · 1899',
        sourceMeta: 'White Man’s Burden & Orientalism',
        midImage: '/images/aqa_migration_empires/l11_b5_boer_war_trenches.jpg',
        midSourceTag: 'SOUTH AFRICA · 1899',
        midSourceMeta: 'Imperial mineral wars',
        midCaption: 'British colonial troops digging trenches during South Africa’s fierce gold and diamond conflicts.',
        graphicIdx: 4,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 44,
        text: 'Empires hid bloodshed behind soft slogans. In 1899, Rudyard Kipling urged rulers to bear the White Man’s Burden. <short pause> Scholar Edward Said called this Orientalism, while E. D. Morel proved rubber terror killed 10 million in Leopold II’s Congo.',
      },
      {
        label: '8. Map of 1914 Partition',
        image: '/images/second_british_empire/maps/sbe_map_l4_scramble_for_africa_resistance_1879_1914.svg',
        caption: 'KS3 atlas map of European partition alongside Zulu and Matabele resistance and independent Ethiopia and Liberia.',
        sourceTag: 'ATLAS · 1879–1914',
        sourceMeta: '90%+ Colonised by 1914',
        compareImages: [
          {
            src: '/images/ks3_sbe/sbe_l4_card_battle_of_isandlwana_fripp.jpg',
            label: '1879 ZULU VICTORY',
            sub: 'Cetshwayo routed invaders',
            tone: 'gold',
          },
          {
            src: '/images/ks3_sbe/sbe_l4_b0_berlin_conference_cartoon_1884.jpg',
            label: '1884 BERLIN',
            sub: 'Zero Africans invited',
            tone: 'red',
          },
          {
            src: '/images/map_africa_1914.png',
            label: 'BY 1914 · 90%+',
            sub: 'Only Ethiopia & Liberia free',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh how 90% of Africa fell in thirty years. <short pause> First, King Cetshwayo fought hard before the 1884 Berlin Summit. Next, quinine and Maxim guns broke resistance. By 1914, only Ethiopia and Liberia stayed free.',
      },
      {
        label: '9. Pull Back: Voices Behind Borders',
        image: '/images/upgraded/ks3-empire-gw/sbe_l4_banner_rorkes_drift_1879.jpg',
        caption: 'Artificial colonial borders ignored African kingdoms, languages, and trade networks across the continent.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Epondo & Lobengula Testimony',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Behind talk of duty lay cut hands in Congo villages, told by young Epondo in 1904. <short pause> Straight ruler lines split old kingdoms apart while rubber, copper, and diamonds sailed north to Europe.',
      },
      {
        label: '10. Verdict: Progress or Plunder?',
        image: '/images/upgraded/ks3-empire-gw/sbe_l4_banner_rorkes_drift_1879.jpg',
        caption: 'The Scramble for Africa sharpened the core historical debate over empire’s true impact.',
        sourceTag: 'VERDICT · THE BIG DEBATE',
        sourceMeta: 'Scramble to 1914 Legacy',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Quinine, Maxim guns, and racist myths put 90% of Africa under foreign flags by 1914. <short pause> Next, we weigh the whole Victorian empire: global workshop or harsh wealth drain?',
      },
    ]),
    quickCheck: [
      {
        q: '1. What made the 1884–1885 Berlin Conference and its “Effective Occupation” rule so unfair to Africa?',
        opts: [
          'Fourteen Western powers partitioned Africa on a wall map with zero African leaders invited, forcing rivals to send troops inland',
          'Otto von Bismarck gave King Cetshwayo veto power over all European trade forts',
          'European powers agreed to keep 90% of Africa independent under Ethiopia and Liberia',
        ],
        ans: 0,
        fb: 'Diplomats carved straight lines across languages and kingdoms without consulting Africans, sparking a military scramble inland.',
      },
      {
        q: '2. Why were quinine medicine and Hiram Maxim’s machine gun decisive in battles like Omdurman (1898)?',
        opts: [
          'Quinine powered railway locomotives while Maxim guns built undersea telegraph lines',
          'Quinine shielded troops from malaria while the Maxim gun fired 600 rounds a minute, killing over 10,000 Mahdists for 48 British dead',
          'They persuaded Cecil Rhodes to return Kimberley diamond mines to local rulers',
        ],
        ans: 1,
        fb: 'Medical protection against malaria and belt-fed automatic firepower gave small European-led forces lethal military asymmetry.',
      },
      {
        q: '3. What did E. D. Morel discover at Antwerp docks around 1900 about King Leopold II’s Congo Free State?',
        opts: [
          'Belgian ships were carrying free hospitals and schools to Congolese rubber farmers',
          'Steamers imported Lancashire cotton in return for Ethiopian gold coins',
          'Ships returned loaded with rubber and ivory while sailing out carrying only rifles, bullets, and chains',
        ],
        ans: 2,
        fb: 'Cargo records proved wealth flowed out under armed terror, launching Morel and Roger Casement’s Congo Reform crusade.',
      },
    ],
  },

  // LESSON 5: Workshop of the World or Age of Extraction (1851–1914)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Progress or Extraction?',
    label: 'Workshop of the World or Age of Extraction (1851–1914)',
    takeaway: 'While 25,000 miles of railways and telegraphs connected continents, Britain’s 1876–78 grain exports during mass famine, Naoroji’s Drain Theory, and 1905 Swadeshi boycotts split historians.',
    cover: {
      title: 'Was the Victorian Empire Progress or Colonial Extraction?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How do historians weigh British railways and global trade against famines, Naoroji’s Drain of Wealth, and Swadeshi protest?',
      hookSub: '1851 Crystal Palace & Koh-i-Noor, 25,000 Indian rail miles, 1876–78 Great Famine, Naoroji’s 1892 MP win, and 1911 Durbar.',
      sourceLabel: 'Key Evidence',
      provenance: 'The Crystal Palace in Hyde Park for the Grand International Exhibition · 1851',
      image: '/images/great_exhibition_1851.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Crystal Palace Contrast',
        date: 'May 1851',
        top: {
          kicker: '6 MILLION VISITORS IN HYDE PARK',
          num: '100,000 Exhibits',
          sub: 'Hailed Britain as **“Workshop of the World”** with gleaming steam looms',
          tone: 'blue',
        },
        pill: 'BESIDE',
        bottom: {
          kicker: 'LOOTED EMPIRE TREASURE',
          title: 'Koh-i-Noor & Home Slums',
          sub: 'Seized from **Duleep Singh (age 12)** while **matchgirls** struck at home',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Global Networks',
        date: '1853–1900',
        kicker: 'RAILWAYS, CANALS & CABLES',
        num: '25,000 Rail Miles',
        sub: '**Suez Canal (1869)** and undersea cables linked London to Bombay in **minutes**',
        tone: 'blue',
        actions: [
          {
            label: '1 · EXPORT TRACKS',
            title: 'Farms Wired to Sea Ports',
            sub: 'Rail lines carried **raw cotton and wheat** straight to British ships',
            tone: 'gold',
          },
          {
            label: '2 · FAST TROOP MOVES',
            title: 'Crushed Unrest After 1857',
            sub: 'Same trains rushed **British troops** across India and Kenya',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Laissez-Faire Famine',
        date: '1876–1878',
        top: {
          kicker: 'VICEROY LYTTON REFUSED GRAIN BAN',
          title: 'Wheat Trains Rolled Past Villages',
          sub: 'Kept **shipping Indian grain** to Britain during failed monsoons',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'HARD LABOUR RELIEF CAMPS',
          title: '10 Million Indians Starved',
          sub: 'Families broke stones for **tiny rations** while London stored Indian wheat',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Drain of Wealth & Swadeshi',
        date: '1867–1914',
        kicker: 'DADABHAI NAOROJI (MP 1892)',
        num: 'Drain Theory',
        sub: 'Britain’s **first Indian MP** proved Indian taxes paid **British wars and pensions**',
        tone: 'gold',
        bullets: [
          '**1905 Bengal partition** sparked **Swadeshi** bonfires of Lancashire cloth',
          'Indians wore homespun **khadi**; Congress demanded **Swaraj** (self-rule)',
          '**1911 Delhi Durbar** pomp could not silence rising **freedom protests**',
        ],
      },
      {
        type: 'strip3',
        badge: 'Two Faces of Victorian Rule',
        date: '1851–1914',
        rows: [
          {
            kicker: '1 · NETWORKS BUILT',
            title: '25,000 Miles of Rail & Cables',
            sub: 'Connected continents, yet prioritised **export ports and troops**',
            tone: 'blue',
          },
          {
            kicker: '2 · HUMAN COST (1876–78)',
            title: '10 Million Lost in Famines',
            sub: '**Lytton’s free-market rules** exported grain past hungry towns',
            tone: 'red',
          },
          {
            kicker: '3 · RESISTANCE & REFORM',
            title: 'Matchgirls, Naoroji & Swadeshi',
            sub: 'Exposed **tax drain** and boycotted British cotton by 1914',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Debate',
        date: '1851–Present',
        cards: [
          {
            kicker: 'NIALL FERGUSON VIEW',
            title: 'Railways, Laws & Global Trade',
            sub: 'Credits Britain with **25,000 rail miles**, cables, and modern links',
            stat: 'PROGRESS VIEW',
            tone: 'blue',
          },
          {
            kicker: 'NAOROJI & THAROOR VIEW',
            title: 'Systematic Drain & Famine',
            sub: 'Proves **tax extraction**, ruined looms, and **10m famine deaths**',
            stat: 'EXTRACTION VIEW',
            tone: 'red',
          },
          {
            kicker: 'HISTORICAL VERDICT',
            title: 'Modernity Paid By Subjects',
            sub: 'Global infrastructure existed primarily to serve **British wealth and rule**',
            stat: '1851–1914',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Workshop or Extraction?',
        image: '/images/great_exhibition_1851.jpg',
        caption: '1851 lithograph of Hyde Park’s glass Crystal Palace built for the Great Exhibition.',
        sourceTag: 'HYDE PARK · 1851–1914',
        sourceMeta: 'The Great Exhibition',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 52,
        text: 'London and India, 1851 to 1914. Britain built vast factories and rail lines, yet faced harsh critics. Did the empire bring progress or drain wealth?',
      },
      {
        label: '2. Crystal Palace & Koh-i-Noor',
        image: '/images/great_exhibition_1851.jpg',
        caption: 'Six million visitors toured 100,000 exhibits inside Joseph Paxton’s iron-and-glass hall.',
        sourceTag: 'CRYSTAL PALACE · MAY 1851',
        sourceMeta: 'Workshop of the World',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 52,
        text: 'Six million visitors toured Hyde Park’s Crystal Palace in May 1851 to view 100,000 exhibits of British industry. <short pause> Yet beside steam looms shone the Koh-i-Noor diamond, taken from twelve-year-old Punjabi prince Duleep Singh.',
      },
      {
        label: '3. Empire Wealth vs Home Workers',
        image: '/images/second_british_empire/museum_06_great_exhibition_handkerchief_1851.jpg',
        caption: '1851 cotton handkerchief celebrating the Great Industrial Palace surrounded by global trade emblems.',
        sourceTag: '1851 SOUVENIR · SMITHSONIAN CC0',
        sourceMeta: 'Global Empire Trade',
        midImage: '/images/ks3_sbe/sbe_l5_s2_punch_capital_and_labour_1843.jpg',
        midSourceTag: 'PUNCH CARTOON · 1843',
        midSourceMeta: 'Capital and Labour divide',
        midCaption: '1843 Punch cartoon contrasting wealthy owners above with exhausted mine workers and children below.',
        graphicIdx: 0,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'Empire trade did not rescue Britain’s own poor workers. An 1843 Punch cartoon pitted rich owners dining above against ragged coal miners below. <short pause> In 1888, London matchgirls at Bryant and May struck over low pay and toxic work.',
      },
      {
        label: '4. Railways, Suez & Telegraphs',
        image: '/images/upgraded/ks3-empire-gw/sbe_l5_banner_suez_canal_opening_1869.jpg',
        caption: 'Édouard Riou’s painting of ships opening the Suez Canal in 1869, halving sea voyages to India.',
        sourceTag: 'SUEZ & CABLES · 1853–1900',
        sourceMeta: 'Global Steam & Wire Network',
        midImage: '/images/great_eastern_telegraph_cable.jpg',
        midSourceTag: 'SS GREAT EASTERN · 1866',
        midSourceMeta: 'Submarine telegraph cable tank',
        midCaption: 'Robert Charles Dudley’s 1866 painting of crews laying undersea telegraph cables aboard SS Great Eastern.',
        graphicIdx: 1,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 56,
        text: 'Supporters praised empire transport links. After 1853, crews laid 25,000 miles of Indian rail, dug canals, and strung sea cables. <short pause> With 1869’s Suez Canal, steamships and wires cut London-to-Bombay post from months to minutes.',
      },
      {
        label: '5. Whose Needs Did Railways Serve?',
        image: '/images/aqa_migration_empires/l12_s5_uganda_railway_workers_1900.jpg',
        caption: 'Nairobi Station on the East African Uganda Railway built largely by 32,000 recruited Punjabi and Gujarati labourers.',
        sourceTag: 'COLONIAL RAILWAYS · c. 1900',
        sourceMeta: 'Nairobi Station · Export Routes',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 52,
        text: 'Yet rail maps showed whose needs came first. Lines ran straight from inland cotton farms to seaports for British mills. <short pause> In East Africa, 32,000 Indian hands built the Uganda track, while rails sped troops to stop unrest.',
      },
      {
        label: '6. The 1876–78 Great Famine',
        image: '/images/madras_famine_1877.jpg',
        caption: '1877 illustration of starving villagers seeking relief rations at Bellary in the Madras Presidency.',
        sourceTag: 'MADRAS FAMINE · 1876–78',
        sourceMeta: '10 Million Starved Under Raj Policy',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 46,
        originY: 48,
        text: 'When rains failed in 1876, Viceroy Lord Lytton stuck to strict laissez-faire market rules. He refused to cap food prices or stop wheat exports. <short pause> Around 10 million starved, dropping at stone-breaking camps while grain trains sped past.',
      },
      {
        label: '7. Naoroji, Durbar & Swadeshi',
        image: '/images/second_british_empire/museum_05_bryant_may_matchbox_wellcome.jpg',
        caption: 'Vintage Bryant & May matchboxes linked to the 1888 London strike challenging Victorian industrial greed.',
        sourceTag: 'WORKER & DRAIN CRITIQUE',
        sourceMeta: 'Wellcome Collection · CC BY 4.0',
        midImage: '/units/ks2_victorian_britain/assets/queen_victoria_diamond_jubilee_1897_st_pauls.jpg',
        midSourceTag: 'IMPERIAL POMP · 1897–1911',
        midSourceMeta: 'St Paul’s royal spectacle',
        midCaption: 'Victorian imperial pageantry outside St Paul’s, echoed at King George V’s grand 1911 Delhi Durbar.',
        graphicIdx: 3,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'Dadabhai Naoroji proved his Drain of Wealth case, showing Indian tax paid British wars and pensions before he became MP in 1892. <short pause> After Bengal’s 1905 split, Swadeshi crowds burned British cloth and wore khadi, defying 1911’s Delhi Durbar.',
      },
      {
        label: '8. Weighing Two Sides of Empire',
        image: '/images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg',
        caption: '1886 Imperial Federation Map framing global maritime routes alongside colonised labour.',
        sourceTag: 'GLOBAL DEBATE · 1851–1914',
        sourceMeta: 'Progress vs Extraction',
        compareImages: [
          {
            src: '/images/great_eastern_telegraph_cable.jpg',
            label: 'INFRASTRUCTURE',
            sub: '25,000 rail miles & cables',
            tone: 'blue',
          },
          {
            src: '/images/madras_famine_1877.jpg',
            label: '1876–78 FAMINE',
            sub: '10 million died; wheat shipped',
            tone: 'red',
          },
          {
            src: '/images/ks3_sbe/sbe_l5_s2_punch_capital_and_labour_1843.jpg',
            label: 'DRAIN & TOIL',
            sub: 'Profits vs workers & peasants',
            tone: 'gold',
          },
        ],
        graphicIdx: 4,
        scale: 1,
        originX: 50,
        originY: 54,
        text: 'Weigh the facts between 1851 and 1914. <short pause> Engineers laid 25,000 miles of Indian track and sea cables. Yet Lord Lytton shipped wheat out while 10 million starved. Meanwhile, Naoroji and matchgirls proved workers paid the cost.',
      },
      {
        label: '9. Pull Back: Historians Divided',
        image: '/images/great_exhibition_1851.jpg',
        caption: 'From Crystal Palace pride to Swadeshi bonfires, historians still argue over empire’s balance sheet.',
        sourceTag: 'HISTORICAL DEBATE',
        sourceMeta: 'Ferguson vs Naoroji & Tharoor',
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 52,
        isPullBack: true,
        text: 'Scholars still clash hard on this legacy. Niall Ferguson points to 25,000 rail miles, law courts, and world trade. <short pause> Dadabhai Naoroji and Shashi Tharoor counter with drained taxes, crushed Bengal looms, and 10 million famine deaths.',
      },
      {
        label: '10. Verdict: Swaraj Ahead',
        image: '/images/great_exhibition_1851.jpg',
        caption: 'By 1914, Bal Gangadhar Tilak and Congress demanded Swaraj as imperial pride faced mass boycotts.',
        sourceTag: 'VERDICT · TO DECOLONISATION',
        sourceMeta: 'End of the Victorian Peak',
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 52,
        isPullBack: true,
        text: 'Modern rails and cables served British ports and troops first while colonies paid the bills. <short pause> Next, we see how mass protests and two world wars broke the empire within twenty years of 1945.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why do historians point to Indian railways as mixed rather than purely generous British gifts?',
        opts: [
          'Tracks mainly connected inland raw-crop farms to export ports and sped British troops to crush unrest, rather than local needs',
          'All 25,000 miles of rail were destroyed during the 1851 Great Exhibition',
          'Viceroy Lytton banned British cotton exports from riding steam locomotives',
        ],
        ans: 0,
        fb: 'Indian taxpayers funded railways built primarily to move raw cotton and grain to seaports and deploy colonial soldiers rapidly.',
      },
      {
        q: '2. Why did roughly 10 million Indians starve during the 1876–1878 Great Famine under Viceroy Lytton?',
        opts: [
          'Dadabhai Naoroji ordered ports closed to emergency wheat ships',
          'Lytton followed strict laissez-faire dogma, refusing to cap prices or halt grain exports to Britain while forcing starving families into harsh work camps',
          'Matchgirls in London boycotted Indian agricultural exports',
        ],
        ans: 1,
        fb: 'Market dogma kept wheat flowing to British ships even as starving villagers broke stones for bare survival rations.',
      },
      {
        q: '3. What did Dadabhai Naoroji prove through his “Drain of Wealth” thesis before becoming Britain’s first Indian MP in 1892?',
        opts: [
          'That the Koh-i-Noor diamond funded all 1911 Delhi Durbar ceremonies',
          'That Manchester factories paid double wages to Dhaka handloom weavers',
          'That Indian peasant taxes drained millions of pounds yearly to pay British salaries, pensions, and imperial wars without fair return',
        ],
        ans: 2,
        fb: 'Using Britain’s own official accounts, Naoroji demonstrated one-way economic extraction starved India of local capital.',
      },
    ],
  },

  // LESSON 6: Decolonisation: India 1947 & Africa’s ‘Wind of Change’ (1930–1965)
  {
    lessonId: 'lesson_6',
    num: '06',
    shortTitle: 'Decolonisation & Wind of Change',
    label: 'Decolonisation: India 1947 & Africa’s ‘Wind of Change’ (1930–1965)',
    takeaway: 'Gandhi’s Salt March, wartime bankruptcy, 1947 Partition, the 1956 Suez Crisis, and African nationalism led by Nkrumah and Kenyatta turned empire into the Commonwealth and modern Britain.',
    cover: {
      title: 'Why Did the British Empire Collapse So Fast After 1945?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did mass resistance, wartime debt, and the 1956 Suez Crisis end three centuries of British rule in two decades?',
      hookSub: 'Amritsar & Gandhi’s 1930 Salt March, 1947 Partition, Nasser at Suez 1956, Ghana 1957, Kenya 1963, and Windrush Britain.',
      sourceLabel: 'Key Evidence',
      provenance: 'Mahatma Gandhi picking sea salt at Dandi beach on 6 April 1930',
      image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'Resistance & Exhaustion',
        date: '1919–1946',
        kicker: 'GANDHI & SECOND WORLD WAR DEBT',
        num: '2.5m Indian Troops',
        sub: '**Salt March** broke consent while wartime **bankruptcy** broke Attlee’s grip',
        tone: 'gold',
        actions: [
          {
            label: '1 · AMRITSAR TO DANDI (1930)',
            title: '240-Mile Salt March',
            sub: 'After **Jallianwala Bagh (1919)**, Gandhi defied British **salt tax**',
            tone: 'gold',
          },
          {
            label: '2 · 1945 LABOUR VICTORY',
            title: 'No Funds to Rule by Force',
            sub: '**Clement Attlee** lacked cash to hold unwilling Asian and African lands',
            tone: 'red',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'India & Pakistan Born',
        date: 'Aug 1947',
        top: {
          kicker: 'NEHRU & JINNAH AT MIDNIGHT',
          num: '14m Refugees',
          sub: '**Mountbatten** moved exit 10 months early; **Radcliffe** drew borders in **5 weeks**',
          tone: 'gold',
        },
        pill: 'COST',
        bottom: {
          kicker: 'PARTITION TRAGEDY',
          title: 'Roughly 1 Million Killed',
          sub: 'Rushed borders tore **Punjab and Bengal** villages apart overnight',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Suez Crisis Humiliation',
        date: 'July–Nov 1956',
        top: {
          kicker: 'NASSER NATIONALISED SUEZ CANAL',
          title: 'Eden Plotted Port Said Raid',
          sub: 'Secret **British, French, and Israeli** strike hit Egypt in November 1956',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'EISENHOWER’S FINANCIAL VETO',
          title: 'US Threatened Pound Crash',
          sub: 'Forced Britain’s **humiliating retreat**; ended illusion of solo force',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Africa’s Wind of Change',
        date: '1957–1963',
        kicker: 'NKRUMAH, MACMILLAN & KENYATTA',
        num: 'Ghana & Kenya Free',
        sub: '**1957 Ghana** sparked African freedom; **Macmillan (1960)** bowed to change',
        tone: 'green',
        actions: [
          {
            label: '1 · GHANA (6 MARCH 1957)',
            title: 'Kwame Nkrumah Led Freedom',
            sub: 'First Black sub-Saharan colony free; rallied **African liberation**',
            tone: 'green',
          },
          {
            label: '2 · KENYA (DEC 1963)',
            title: 'Mau Mau & Jomo Kenyatta',
            sub: 'Brutal **1952–60 Emergency** ended with Kenyatta leading free Kenya',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Commonwealth & Windrush',
        date: '1948–1965',
        top: {
          kicker: 'EQUAL VOLUNTARY PARTNERS',
          title: 'Empire Became Commonwealth',
          sub: '**Nigeria (1960)** and **Jamaica (1962)** raised flags at Marlborough House',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: '1948 NATIONALITY ACT',
          title: 'Empire Came Home to Britain',
          sub: '**Windrush passengers** at Tilbury rebuilt British **hospitals and transport**',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Why Empire Fell So Fast',
        date: '1930–1965',
        rows: [
          {
            kicker: '1 · MASS RESISTANCE',
            title: 'Gandhi, Nkrumah & Kenyatta',
            sub: 'Boycotts, strikes, and **anti-colonial struggles** broke colonial consent',
            tone: 'gold',
          },
          {
            kicker: '2 · WAR DEBT & SUEZ (1956)',
            title: 'Bankruptcy & US Pound Threat',
            sub: '**1945 debt** and **Port Said retreat** proved gunboat rule was over',
            tone: 'red',
          },
          {
            kicker: '3 · NEW WORLD (1947–65)',
            title: '14m Partition & Windrush',
            sub: 'New **Asian and African republics** shaped both continents and **Britain**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1930–1965',
        cards: [
          {
            kicker: 'WON FROM BELOW',
            title: 'People Broke Colonial Rule',
            sub: '**Salt March**, **Accra rallies**, and **Mau Mau** defied foreign governance',
            stat: 'MASS AGENCY',
            tone: 'gold',
          },
          {
            kicker: 'GLOBAL POWER SHIFT',
            title: 'WWII Debt & Suez Veto',
            sub: 'Without cash or **US backing**, Britain bowed to the **Wind of Change**',
            stat: '1956 TURNING POINT',
            tone: 'red',
          },
          {
            kicker: 'ENDURING LEGACY',
            title: 'Commonwealth & Modern UK',
            sub: 'Freedom abroad and **Windrush migration** forged twenty-first-century Britain',
            stat: '1783–1965',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(5, [
      {
        label: '1. Orient: Collapse After 1945',
        image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
        caption: 'Mahatma Gandhi picking sea salt at Dandi beach on 6 April 1930 beside Sarojini Naidu.',
        sourceTag: 'DANDI BEACH · 1930–1965',
        sourceMeta: 'Mass Protest & Decolonisation',
        graphicIdx: 0,
        scale: 1,
        originX: 46,
        originY: 44,
        text: 'India, Suez, and Africa, 1930 to 1965. A vast empire fell within twenty years of 1945. Why did British rule end so fast?',
      },
      {
        label: '2. Amritsar & Gandhi’s Salt March',
        image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
        caption: 'Gandhi’s 240-mile Salt March mobilised millions to defy British salt monopolies non-violently.',
        sourceTag: 'SALT MARCH · 6 APRIL 1930',
        sourceMeta: 'Amritsar Aftermath to Dandi',
        graphicIdx: 0,
        scale: 1.54,
        originX: 40,
        originY: 48,
        text: 'Anger over 1919’s Amritsar killings at Jallianwala Bagh fed Mahatma Gandhi’s mass protests. <short pause> In April 1930, he walked 240 miles to Dandi beach and scooped sea salt, breaking Britain’s salt tax law.',
      },
      {
        label: '3. War Service & 1945 Bankruptcy',
        image: '/images/interwar_ww2/l05_banner_indian_army_burma_1944.jpg',
        caption: 'Smiling Indian Army soldiers serving with Bren guns and rifles in Burma, 1944.',
        sourceTag: 'INDIAN ARMY · BURMA 1944',
        sourceMeta: '2.5 Million Indian Troops',
        midImage: '/images/interwar_ww2/l05_b2_west_african_troops_burma_1944.jpg',
        midSourceTag: 'WEST AFRICAN TROOPS · 1944',
        midSourceMeta: 'Colonial veterans sought freedom',
        midCaption: 'West African Frontier Force soldiers boarding a transport plane during the 1944 Burma campaign.',
        graphicIdx: 0,
        scale: 1.2,
        driftScale: 1.13,
        originX: 46,
        originY: 44,
        text: 'Over 2.5 million Indian troops and thousands of African soldiers fought for Britain in the Second World War. <short pause> Veterans came home asking for self-rule. By 1945, Clement Attlee’s government was broke and short of troops.',
      },
      {
        label: '4. August 1947 Partition Tragedy',
        image: '/images/aqa_migration_empires/l13_s5_indian_partition_1947.jpg',
        caption: 'Refugees crowded inside and atop a North Western Railway train during the 1947 Partition of Punjab.',
        sourceTag: 'PARTITION · AUG 1947',
        sourceMeta: '14 Million Uprooted Across Borders',
        midImage: '/images/cme_nasser_nehru_bandung_1955.jpg',
        midSourceTag: 'BANDUNG · 1955',
        midSourceMeta: 'Nasser & Nehru lead non-aligned Asia-Africa',
        midCaption: 'Gamal Abdel Nasser and Indian Prime Minister Jawaharlal Nehru together at the 1955 Bandung summit.',
        graphicIdx: 1,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'Lord Mountbatten rushed India’s exit to August 1947. Cyril Radcliffe drew borders in five weeks, splitting Jawaharlal Nehru’s India from Muhammad Ali Jinnah’s Pakistan. <short pause> Around 14 million people fled while riots killed roughly one million.',
      },
      {
        label: '5. Nasser & The 1956 Suez Crisis',
        image: '/images/aqa_migration_empires/l13_b3_suez_crisis_cairo_nasser_1956.jpg',
        caption: 'Egyptian President Gamal Abdel Nasser greeted by cheering Cairo crowds after nationalising the Suez Canal.',
        sourceTag: 'CAIRO · JULY 1956',
        sourceMeta: 'Suez Canal Nationalised',
        midImage: '/images/gcse_cold_war/kt1/cw_l4_b4_suez_port_said_nov_1956.jpg',
        midSourceTag: 'PORT SAID · NOV 1956',
        midSourceMeta: 'RAF aerial view of burning oil tanks',
        midCaption: 'Aerial reconnaissance photograph of burning Port Said oil depots during the November 1956 invasion.',
        graphicIdx: 2,
        scale: 1.22,
        driftScale: 1.13,
        originX: 58,
        originY: 44,
        text: 'In July 1956, Gamal Abdel Nasser seized the British-run Suez Canal to fund his Aswan Dam. <short pause> Prime Minister Anthony Eden struck a secret deal with France and Israel, bombing Port Said oil tanks in November.',
      },
      {
        label: '6. Suez Retreat, Ghana & Kenya',
        image: '/images/cme_suez_1956_campaign_map.jpg',
        caption: '1956 military campaign map tracking the Anglo-French landings at Port Said and Sinai advance.',
        sourceTag: 'SUEZ RETREAT · NOV 1956',
        sourceMeta: 'US Financial Veto & Africa Freedom',
        midImage: '/images/aqa_migration_empires/l15_b5_commonwealth_marlborough_house.jpg',
        midSourceTag: 'COMMONWEALTH · MARLBOROUGH HOUSE',
        midSourceMeta: 'Voluntary partnership of equal states',
        midCaption: 'Marlborough House in London, headquarters of the modern Commonwealth of Nations.',
        graphicIdx: 3,
        scale: 1.22,
        driftScale: 1.14,
        originX: 34,
        originY: 36,
        text: 'US President Dwight Eisenhower threatened to crash the pound, forcing Eden’s swift Suez retreat. <short pause> In March 1957, Kwame Nkrumah freed Ghana. After Kenya’s harsh Mau Mau war, Jomo Kenyatta led Kenya to freedom in 1963.',
      },
      {
        label: '7. Wind of Change & Windrush',
        image: '/images/aqa_migration_empires/l14_banner_windrush_arrival_1948.jpg',
        caption: 'Troopship HMT Empire Windrush bringing Caribbean citizens to Tilbury Docks in June 1948.',
        sourceTag: 'WINDRUSH · JUNE 1948',
        sourceMeta: '1948 British Nationality Act',
        midImage: '/images/post_war_britain/windrush_passenger_manifest_1948.jpg',
        midSourceTag: 'TILBURY · 22 JUNE 1948',
        midSourceMeta: 'Board of Trade passenger manifest',
        midCaption: 'Original Board of Trade manifest stamped 22 June 1948 recording Empire Windrush arrivals at Tilbury.',
        graphicIdx: 4,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 54,
        text: 'In February 1960, Harold Macmillan warned in Cape Town of a wind of change across Africa. Free nations joined the Commonwealth. <short pause> At home, the 1948 Nationality Act brought Windrush pioneers to rebuild British towns and hospitals.',
      },
      {
        label: '8. Windrush Map & Three Forces',
        image: '/images/post_war_britain/maps/ks3_pwb_map_l3_empire_windrush_voyage_1948.svg',
        caption: 'KS3 transatlantic atlas mapping Windrush’s 1948 voyage from Jamaica and Trinidad to London.',
        sourceTag: 'ATLAS · 1948–1965',
        sourceMeta: 'Commonwealth & Modern Britain',
        compareImages: [
          {
            src: '/images/aqa_migration_empires/l13_s5_indian_partition_1947.jpg',
            label: 'AUGUST 1947',
            sub: 'India & Pakistan; 14m uprooted',
            tone: 'gold',
          },
          {
            src: '/images/gcse_cold_war/kt1/cw_l4_b4_suez_port_said_nov_1956.jpg',
            label: 'NOV 1956 SUEZ',
            sub: 'US veto ended gunboat rule',
            tone: 'red',
          },
          {
            src: '/images/aqa_migration_empires/l14_banner_windrush_arrival_1948.jpg',
            label: '1948–65 BRITAIN',
            sub: 'Commonwealth & Windrush',
            tone: 'green',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh three forces that broke the empire. <short pause> Gandhi, Nkrumah, and Kenyatta made foreign rule fail without consent. Rushed 1947 borders tore millions from home. Then 1945 war debt and the 1956 Suez retreat broke gunboat power.',
      },
      {
        label: '9. Pull Back: Won From Below',
        image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
        caption: 'Anti-colonial protests across Asia and Africa transformed a global empire into independent states.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Empire to Commonwealth',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 44,
        isPullBack: true,
        text: 'Britain did not give freedom away out of quiet kindness. <short pause> Mass strikes from Jallianwala Bagh and Dandi to Accra and Nairobi met war debt and US pressure at Suez.',
      },
      {
        label: '10. Verdict: 1783 to 1965 Complete',
        image: '/images/aqa_migration_empires/l13_banner_gandhi_salt_march_1930.jpg',
        caption: 'Independent nations across Asia and Africa and Windrush families reshaped modern Britain by 1965.',
        sourceTag: 'COURSE COMPLETE · 1783–1965',
        sourceMeta: 'Second British Empire complete',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 44,
        isPullBack: true,
        text: 'By 1965, free states in Asia and Africa plus Windrush families had reshaped modern Britain too. <short pause> You now hold the whole story of the Second British Empire and Decolonisation.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Britain withdraw rapidly from Port Said during the November 1956 Suez Crisis?',
        opts: [
          'US President Dwight Eisenhower opposed the secret invasion and threatened to crash the British pound',
          'Nasser surrendered control of the Aswan Dam to Clement Attlee',
          'Kwame Nkrumah sent Ghanaian warships into Port Said harbour',
        ],
        ans: 0,
        fb: 'American financial pressure proved Britain could no longer pursue solo imperial gunboat diplomacy after 1945.',
      },
      {
        q: '2. Why did the August 1947 Partition of India uproot around 14 million people?',
        opts: [
          'Gandhi called on every citizen to migrate to Tilbury Docks',
          'Mountbatten rushed exit 10 months early and Cyril Radcliffe drew new borders in just five weeks without visiting the land',
          'Harold Macmillan refused to allow independent republics inside the Commonwealth',
        ],
        ans: 1,
        fb: 'Rushed boundary drawing split villages, railways, and communities across Punjab and Bengal overnight, costing roughly one million lives.',
      },
      {
        q: '3. What landmark change did Ghana’s independence under Kwame Nkrumah in March 1957 trigger?',
        opts: [
          'It ended the 1948 British Nationality Act in London',
          'It created the 1889 Two-Power Standard across African coastlines',
          'It made Ghana the first Black sub-Saharan African colony to win freedom, accelerating Macmillan’s 1960 “Wind of Change” exits across Africa',
        ],
        ans: 2,
        fb: 'Nkrumah’s 1957 triumph inspired liberation movements across the continent, followed by Nigeria (1960) and Kenyatta’s Kenya (1963).',
      },
    ],
  },
];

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
  const maxSentWords = sents.reduce((mx, s) => Math.max(mx, sentenceWords(s).length), 0);
  return {
    words: words.length,
    sents: sents.length,
    avgWps: Number(wps.toFixed(1)),
    maxSentWords,
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function buildRightsMap() {
  const raw = JSON.parse(fs.readFileSync(RIGHTS_PATH, 'utf8'));
  const map = new Map();
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith('/') && v && typeof v === 'object') map.set(k, v);
  }
  for (const u of Object.values(raw.units || {})) {
    for (const s of u.sources || []) {
      const p = s.asset_path || s.image_path;
      if (p) map.set(p, s);
    }
  }
  return map;
}

const STRICT_DEICTIC_RE =
  /\b(zoom\s+(?:in|onto|down|right|straight|into|out)|move\s+(?:in|close|closely|straight)|look\s+(?:at|closely|right|how|inside|along|back|into|across)|focus\s+(?:on|right)|notice\s+(?:how|the)|inspect\s+this|standing\s+here|pull\s+back|step\s+(?:back|inside)|shown\s+here|seen\s+here|here\s+on|right\s+here|on\s+the\s+right|on\s+the\s+left|this\s+(?:photo|photograph|picture|image|plate|poster|print|engraving|painting|map|diagram))\b/i;

function runVerification(lessons) {
  const errors = [];
  const curriculum = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const rightsMap = buildRightsMap();
  const imgLessonCount = new Map();
  const allowedTypes = new Set(['pair', 'clash', 'hero_actions', 'hero_bullets', 'strip3', 'verdict3']);

  if (lessons.length !== 6) errors.push(`Expected 6 lessons, got ${lessons.length}`);

  lessons.forEach((l, lIdx) => {
    const currL = curriculum.lessons[lIdx];
    if (!currL || currL.id !== l.lessonId) errors.push(`${l.lessonId}: missing/mismatched curriculum lesson`);
    else if (currL.title !== l.label) errors.push(`${l.lessonId}: label "${l.label}" !== curriculum "${currL.title}"`);

    if (!Array.isArray(l.beats) || l.beats.length !== 10) errors.push(`${l.lessonId}: must have 10 beats`);
    if (!Array.isArray(l.quickCheck) || l.quickCheck.length !== 3) errors.push(`${l.lessonId}: must have 3 quickCheck MCQs`);

    for (const g of l.graphics || []) {
      if (!allowedTypes.has(g.type)) errors.push(`${l.lessonId}: unsupported graphic type "${g.type}"`);
      if (g.type === 'pair' && !['↓', '→', '+'].includes(g.connector)) {
        errors.push(`${l.lessonId}: invalid pair connector "${g.connector}"`);
      }
      if (g.type === 'strip3' && (!Array.isArray(g.rows) || g.rows.length !== 3)) {
        errors.push(`${l.lessonId}: strip3 must have 3 rows`);
      }
      if (g.type === 'verdict3' && (!Array.isArray(g.cards) || g.cards.length !== 3)) {
        errors.push(`${l.lessonId}: verdict3 must have 3 cards`);
      }
    }

    const allSpoken = l.beats.map((b) => b.text).join(' ');
    const metrics = measureReadability(allSpoken);
    if (metrics.avgWps > 14.5) errors.push(`${l.lessonId}: avgWps ${metrics.avgWps} > 14.5`);
    if (metrics.maxSentWords > 24) errors.push(`${l.lessonId}: maxSentWords ${metrics.maxSentWords} > 24`);
    if (metrics.readingAge > 14.5) errors.push(`${l.lessonId}: readingAge ${metrics.readingAge} > 14.5`);

    const useCastA = lIdx <= 2;
    const expF = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const expM = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
    const midSeen = new Set();
    const heroImg = l.cover?.image;
    const lessonImgs = new Set();

    l.beats.forEach((b, bIdx) => {
      const expV = bIdx === 0 || bIdx % 2 === 1 ? expF : expM;
      if (b.voiceKey !== expV) errors.push(`${l.lessonId} b${bIdx}: expected voiceKey ${expV}, got ${b.voiceKey}`);
      if (b.graphicIdx < 0 || b.graphicIdx >= l.graphics.length) errors.push(`${l.lessonId} b${bIdx}: invalid graphicIdx ${b.graphicIdx}`);
      if (STRICT_DEICTIC_RE.test(b.text)) errors.push(`${l.lessonId} b${bIdx}: deictic detected -> "${b.text}"`);
      if (/\bSource\s+[A-F]\b/i.test(b.text) || /\bSource\s+[A-F]\b/i.test(b.ttsText)) {
        errors.push(`${l.lessonId} b${bIdx}: spoken Source label`);
      }
      const bannedTermRe = new RegExp(`(?:${['meon', 'cross'].join('')}|gcse\\s*pod|teacher|mark\\s+scheme|syllabus)`, 'i');
      if (bannedTermRe.test(b.text)) {
        errors.push(`${l.lessonId} b${bIdx}: banned term in text`);
      }

      for (const field of ['image', 'midImage']) {
        const p = b[field];
        if (!p) continue;
        lessonImgs.add(p);
        if (/\/ki_|_portrait\.jpg$/i.test(p)) errors.push(`${l.lessonId} b${bIdx}.${field} uses portrait: ${p}`);
        if (!fs.existsSync(path.join(ROOT, 'public', p))) errors.push(`${l.lessonId} b${bIdx}.${field} missing on disk: ${p}`);
        const r = rightsMap.get(p);
        if (!r || !(r.commercial_use_permitted === true || r.commercial_ok === true)) {
          errors.push(`${l.lessonId} b${bIdx}.${field} not commercial-cleared: ${p}`);
        }
        if (bIdx >= 2 && bIdx <= 8 && !b.isPullBack) {
          if (p === heroImg) errors.push(`${l.lessonId} b${bIdx}.${field} reuses hero image ${p}`);
          if (midSeen.has(p)) errors.push(`${l.lessonId} b${bIdx}.${field} duplicate mid-beat image ${p}`);
          midSeen.add(p);
        }
      }
      if (Array.isArray(b.compareImages)) {
        for (const ci of b.compareImages) {
          const r = rightsMap.get(ci.src);
          if (!r || !(r.commercial_use_permitted === true || r.commercial_ok === true)) {
            errors.push(`${l.lessonId} b${bIdx} compareImage not commercial-cleared: ${ci.src}`);
          }
          if (!fs.existsSync(path.join(ROOT, 'public', ci.src))) {
            errors.push(`${l.lessonId} b${bIdx} compareImage missing on disk: ${ci.src}`);
          }
        }
      }
    });

    if (lessonImgs.size < 7) errors.push(`${l.lessonId}: only ${lessonImgs.size} unique beat images (< 7)`);
    for (const p of lessonImgs) imgLessonCount.set(p, (imgLessonCount.get(p) || 0) + 1);

    console.log(
      `  ${l.lessonId} (${useCastA ? 'Cast A' : 'Cast B'}): words=${metrics.words} sents=${metrics.sents} avgWps=${metrics.avgWps} maxSent=${metrics.maxSentWords} RA=${metrics.readingAge} imgs=${lessonImgs.size}`
    );
  });

  for (const [p, count] of imgLessonCount.entries()) {
    if (count > 2) errors.push(`Unit-wide cap exceeded: ${p} used in ${count} lessons (> 2)`);
  }

  const unitMetrics = measureReadability(lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' '));
  console.log('\n📊 Unit Readability Summary:', unitMetrics);
  if (unitMetrics.avgWps > 14.5 || unitMetrics.maxSentWords > 24 || unitMetrics.readingAge > 14.5) {
    errors.push(`Unit readability ceiling exceeded: ${JSON.stringify(unitMetrics)}`);
  }

  if (errors.length) {
    console.error('\nVerification FAILED:\n  - ' + errors.join('\n  - '));
    process.exit(1);
  }
}

function main() {
  console.log(`\nBuilding ${UNIT_ID} Cinema v3 script (${LESSONS.length} lessons)...`);
  runVerification(LESSONS);
  const payload = { unitId: UNIT_ID, version: 2, lessons: LESSONS };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`\n✅ Wrote ${OUT_PATH} (${LESSONS.length} lessons / ${LESSONS.reduce((s, l) => s + l.beats.length, 0)} beats).`);
}

main();
