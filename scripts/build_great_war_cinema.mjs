#!/usr/bin/env node
/**
 * scripts/build_great_war_cinema.mjs
 *
 * Authors `data/quick_story_cinema/great_war.json` (6 lessons / 60 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: Causes of the Great War (`great_war`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lesson_1..lesson_3)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l06 (lesson_4..lesson_6)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'great_war';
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
  if (y === 1800) return 'eighteen hundred';
  if (y === 1900) return 'nineteen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyGreatWarPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bEmperor\s+Napoleon\s+III(['’]s)?\b/g, (_, p) => `Emperor Napoleon the Third${p || ''}`)
    .replace(/\bNapoleon\s+III(['’]s)?\b/g, (_, p) => `Napoleon the Third${p || ''}`)
    .replace(/\bKaiser\s+Wilhelm\s+I(['’]s)?\b/g, (_, p) => `Kaiser Wilhelm the First${p || ''}`)
    .replace(/\bKing\s+Wilhelm\s+I(['’]s)?\b/g, (_, p) => `King Wilhelm the First${p || ''}`)
    .replace(/\bWilhelm\s+I(['’]s)?\b/g, (_, p) => `Wilhelm the First${p || ''}`)
    .replace(/\bKaiser\s+Wilhelm\s+II(['’]s)?\b/g, (_, p) => `Kaiser Wilhelm the Second${p || ''}`)
    .replace(/\bWilhelm\s+II(['’]s)?\b/g, (_, p) => `Wilhelm the Second${p || ''}`)
    .replace(/\bTsar\s+Nicholas\s+II(['’]s)?\b/g, (_, p) => `Tsar Nicholas the Second${p || ''}`)
    .replace(/\bNicholas\s+II(['’]s)?\b/g, (_, p) => `Nicholas the Second${p || ''}`)
    .replace(/\bKing\s+George\s+V(['’]s)?\b/g, (_, p) => `King George the Fifth${p || ''}`)
    .replace(/\bEmperor\s+Franz\s+Joseph\s+I(['’]s)?\b/g, (_, p) => `Emperor Frants Yoh-zef the First${p || ''}`)
    .replace(/\bFranz\s+Joseph(['’]s)?\b/g, (_, p) => `Frants Yoh-zef${p || ''}`)
    .replace(/\bAbdul\s+Hamid\s+II(['’]s)?\b/g, (_, p) => `Ab-dool Ha-meed the Second${p || ''}`);

  // Multi-day ranges & specific date spans BEFORE single-date expansion
  s = s
    .replace(/\b23[–-]28\s+July\s+1914\b/gi, 'the twenty-third to the twenty-eighth of July 1914')
    .replace(/\b29[–-]31\s+July\s+1914\b/gi, 'the twenty-ninth to the thirty-first of July 1914')
    .replace(/\b1[–-]4\s+August\s+1914\b/gi, 'the first to the fourth of August 1914');

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Ships, acronyms & hyphenated units
  s = s
    .replace(/\bHMS\s+Dreadnought(['’]s)?\b/g, (_, p) => `H M S Dreadnought${p || ''}`)
    .replace(/\bHMS\s+Majestic(['’]s)?\b/g, (_, p) => `H M S Majestic${p || ''}`)
    .replace(/\bHMS\s+Neptune(['’]s)?\b/g, (_, p) => `H M S Neptune${p || ''}`)
    .replace(/\bHMS\b/g, 'H M S')
    .replace(/\bSMS\s+Panther(['’]s)?\b/g, (_, p) => `S M S Panther${p || ''}`)
    .replace(/\bSMS\s+Nassau(['’]s)?\b/g, (_, p) => `S M S Nassau${p || ''}`)
    .replace(/\bSMS\b/g, 'S M S')
    .replace(/\bM\.A\.I\.N\.?\b/g, 'M A I N')
    .replace(/\bM-A-I-N\b/g, 'M A I N');

  // Percentages, dimensions & decimals
  s = s
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`)
    .replace(/\b(\d+)-inch\b/gi, (_, n) => `${numberToBritishWords(Number(n))}-inch`)
    .replace(/\b(\d+)-point\b/gi, (_, n) => `${numberToBritishWords(Number(n))}-point`)
    .replace(/\b(\d+)-hour\b/gi, (_, n) => `${numberToBritishWords(Number(n))}-hour`)
    .replace(/\b(\d+)-year-old\b/gi, (_, n) => `${numberToBritishWords(Number(n))}-year-old`)
    .replace(/\b(\d+)-mile\b/gi, (_, n) => `${numberToBritishWords(Number(n))}-mile`);

  // Year spans, decades & possessive years (1800–2099)
  s = s
    .replace(/\b(1[89][0-9]{2}|20[0-9]{2})[–-](1[89][0-9]{2}|20[0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[89][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1860s\b/g, 'eighteen sixties')
    .replace(/\b1870s\b/g, 'eighteen seventies')
    .replace(/\b1880s\b/g, 'eighteen eighties')
    .replace(/\b1890s\b/g, 'eighteen nineties')
    .replace(/\b1900s\b/g, 'nineteen hundreds')
    .replace(/\b1910s\b/g, 'nineteen tens')
    .replace(/\b(1[89][0-9]{2}|20[0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit years (1800–2099)
  s = s.replace(/\b(1[89][0-9]{2}|20[0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining small numerals (1–999)
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Replace em-dashes with commas for clean spoken phrasing
  s = s.replace(/\s*—\s*/g, ', ');

  // Consistent British pronunciation dictionary across ALL beats b0–b9
  const phonetics = [
    // Lesson 1: Unification, Bismarck & Alsace-Lorraine
    [/\bOtto\s+von\s+Bismarck(['’]s)?\b/g, (_, p) => `Otto fon Biz-mark${p || ''}`],
    [/\bBismarck(['’]s)?\b/g, (_, p) => `Biz-mark${p || ''}`],
    [/\bZollverein\b/g, 'Tsol-fer-ine'],
    [/\bRealpolitik\b/gi, 'Ray-ahl-pol-i-teek'],
    [/\bKrupp(['’]s)?\b/g, (_, p) => `Kroop${p || ''}`],
    [/\bEssen\b/g, 'Es-sen'],
    [/\bSedan\b/g, 'Seh-dahn'],
    [/\bVersailles\b/g, 'Vair-sigh'],
    [/\bKaiser\b/g, 'Ky-zer'],
    [/\bWilhelm\b/g, 'Vil-helm'],
    [/\bJules\s+Favre\b/g, 'Jhool Fahv-ruh'],
    [/\bAlsace-Lorraine\b/g, 'Al-sass Lo-rain'],
    [/\bAlsace\b/g, 'Al-sass'],
    [/\bLorraine\b/g, 'Lo-rain'],
    [/\bMetz\b/g, 'Mets'],
    [/\bRevanche\b/gi, 'reh-vonsh'],

    // Lesson 2: Imperialism, Africa & Moroccan Crises
    [/\bWeltpolitik\b/gi, 'Velt-pol-i-teek'],
    [/\bSamuel\s+Maharero(['’]s)?\b/g, (_, p) => `Sah-moo-el Mah-hah-ray-ro${p || ''}`],
    [/\bMaharero(['’]s)?\b/g, (_, p) => `Mah-hah-ray-ro${p || ''}`],
    [/\bHendrik\s+Witbooi(['’]s)?\b/g, (_, p) => `Hen-drik Vit-boy${p || ''}`],
    [/\bHerero\b/g, 'Heh-ray-ro'],
    [/\bNama\b/g, 'Nah-mah'],
    [/\bEntente\s+Cordiale\b/g, 'On-tont Kor-dyahl'],
    [/\bTriple\s+Entente\b/g, 'Triple On-tont'],
    [/\bEntente\b/g, 'On-tont'],
    [/\bTangier\b/g, 'Tan-jeer'],
    [/\bAlgeciras\b/g, 'Al-jeh-seer-as'],
    [/\bAgadir\b/g, 'Ah-gah-deer'],
    [/\bFez\b/g, 'Fez'],

    // Lesson 3: Naval Arms Race & Dreadnought
    [/\bAlfred\s+von\s+Tirpitz(['’]s)?\b/g, (_, p) => `Alfred fon Teer-pitz${p || ''}`],
    [/\bTirpitz(['’]s)?\b/g, (_, p) => `Teer-pitz${p || ''}`],
    [/\bKiel\b/g, 'Keel'],
    [/\bHaldane(['’]s)?\b/g, (_, p) => `Hol-dayn${p || ''}`],
    [/\bRosa\s+Luxemburg(['’]s)?\b/g, (_, p) => `Rosa Look-sem-berg${p || ''}`],

    // Lesson 4: Alliances & Balkan Powder Keg
    [/\bKronstadt\b/g, 'Kron-shtaht'],
    [/\bTsar\b/g, 'Zar'],
    [/\bPan-Slavism\b/g, 'Pan-Slah-viz-um'],
    [/\bSlavic\b/g, 'Slah-vik'],
    [/\bSlavs\b/g, 'Slahvz'],
    [/\bSlav\b/g, 'Slahv'],
    [/\bBosnia-Herzegovina\b/g, 'Boz-nee-a Hert-seh-go-vee-na'],
    [/\bBosnia\s+and\s+Herzegovina\b/g, 'Boz-nee-a and Hert-seh-go-vee-na'],
    [/\bHerzegovina\b/g, 'Hert-seh-go-vee-na'],
    [/\bBosnian\b/g, 'Boz-nee-an'],
    [/\bBosnia\b/g, 'Boz-nee-a'],
    [/\bAdriatic\b/g, 'Ay-dree-at-ik'],
    [/\bBelgrade\b/g, 'Bel-grayd'],

    // Lesson 5 & 6: July Crisis, Schlieffen, Belgium & Historiography
    [/\bSarajevo\b/g, 'Sah-rah-yay-vo'],
    [/\bAppel\s+Quay\b/g, 'Ap-el Key'],
    [/\bArchduke\s+Franz\s+Ferdinand(['’]s)?\b/g, (_, p) => `Archduke Frants Fer-di-nand${p || ''}`],
    [/\bFranz\s+Ferdinand(['’]s)?\b/g, (_, p) => `Frants Fer-di-nand${p || ''}`],
    [/\bGavrilo\s+Princip(['’]s)?\b/g, (_, p) => `Gav-ree-lo Print-sip${p || ''}`],
    [/\bPrincip(['’]s)?\b/g, (_, p) => `Print-sip${p || ''}`],
    [/\bFranz\s+Josef\b/g, 'Frants Yoh-zef'],
    [/\bSchiller(['’]s)?\b/g, (_, p) => `Shil-ler${p || ''}`],
    [/\bPotsdam\b/g, 'Pots-dam'],
    [/\bDanube\b/g, 'Dan-yoob'],
    [/\bJean\s+Jaurès\b/g, 'Zhon Zhor-ez'],
    [/\bJaurès\b/g, 'Zhor-ez'],
    [/\bSchlieffen\b/g, 'Shlee-fen'],
    [/\bHelmuth\s+von\s+Moltke(['’]s)?\b/g, (_, p) => `Hel-moot fon Molt-kuh${p || ''}`],
    [/\bMoltke(['’]s)?\b/g, (_, p) => `Molt-kuh${p || ''}`],
    [/\bBethmann-Hollweg(['’]s)?\b/g, (_, p) => `Bet-mahn Hol-vayg${p || ''}`],
    [/\bLiège\b/g, 'Lee-ezh'],
    [/\bLiege\b/g, 'Lee-ezh'],
    [/\bLouvain\b/g, 'Loo-van'],
    [/\bMons\b/g, 'Monz'],
    [/\bFritz\s+Fischer(['’]s)?\b/g, (_, p) => `Frits Fish-er${p || ''}`],
    [/\bBertha\s+von\s+Suttner(['’]s)?\b/g, (_, p) => `Ber-tah fon Zoot-ner${p || ''}`],
  ];

  for (const [re, rep] of phonetics) {
    s = s.replace(re, rep);
  }

  s = s.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // Rotating Cast A/B for KS3 6-lesson unit:
  //   Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lIdx 0..2)
  //   Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l06 (lIdx 3..5)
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
      ttsText: applyGreatWarPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Unification, Empire & Naval Rivalry
  // =========================================================================

  // LESSON 1: Enquiry 1: German Unification, Franco-Prussian War & Bismarck (1871–1890)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'German Unification & French Revanche',
    label: 'Enquiry 1: German Unification, Franco-Prussian War & Bismarck (1871–1890)',
    takeaway: 'Bismarck united 39 German states in 1871 by crushing France and seizing Alsace-Lorraine, sparking lasting French revenge and a fragile treaty web.',
    cover: {
      title: 'How Did German Unification Unsettle Europe in 1871?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Bismarck’s new German Empire overturn Europe’s balance of power and lock France into forty years of hatred?',
      hookSub: 'Krupp steel cannons, Sedan’s defeat, Versailles’s Hall of Mirrors, Alsace-Lorraine, and Bismarck’s secret Russian pact.',
      sourceLabel: 'Key Evidence',
      provenance: 'Édouard Detaille, The Defence of Champigny (December 1870): French troops fighting during the Siege of Paris · Metropolitan Museum of Art',
      image: '/images/upgraded/ks3-empire-gw/gw1_l1_banner_champigny_1870_detaille.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Balance Shattered',
        date: '1862–1866',
        top: {
          kicker: 'BEFORE 1871',
          title: '39 Divided German States',
          sub: 'Shared trade under the **1834 Zollverein**, yet stayed politically **weak**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'BLOOD AND IRON',
          title: 'Prussia Won by Steel & Rail',
          sub: '**Bismarck** crushed **Denmark (1864)** and **Austria (1866)** with Krupp guns',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Prussian Powerhouse',
        date: '1862–1871',
        kicker: 'INDUSTRIAL WARFARE',
        num: '39 States',
        sub: '**Railways** and **Krupp cast-steel guns** welded fragmented lands into one empire',
        actions: [
          {
            label: '1 · ZOLLVEREIN BASE',
            title: 'Shared Trade & Coal',
            sub: 'Prussia’s customs union built **industrial muscle** across **Essen**',
            tone: 'gold',
          },
          {
            label: '2 · SHORT WARS',
            title: '1864 & 1866 Triumphs',
            sub: 'Fast troop trains beat **Denmark** and **Austria** in weeks',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Sedan & Versailles',
        date: '1870–1871',
        kicker: 'FRENCH EMPIRE TOPPLED',
        num: '80,000',
        sub: 'French troops captured at **Sedan** before **Paris** starved through winter',
        tone: 'red',
        bullets: [
          '**Emperor Napoleon III** surrendered beside Bismarck outside Sedan',
          'German princes crowded Versailles’s **Hall of Mirrors** on **18 Jan 1871**',
          'Prussia’s King **Wilhelm I** was crowned first German **Kaiser** inside France',
        ],
      },
      {
        type: 'clash',
        badge: 'Treaty of Frankfurt',
        date: 'May 1871',
        top: {
          kicker: 'WAR FINE PAID',
          num: '5 Billion Francs',
          sub: 'French savers cleared the **gold indemnity** within three years',
          tone: 'gold',
        },
        pill: 'YET',
        bottom: {
          kicker: 'PERMANENT OPEN WOUND',
          title: 'Alsace-Lorraine Seized',
          sub: '**Metz forts**, coal, and iron passed to Berlin without a **local vote**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'French Revanche',
        date: '1871–1889',
        top: {
          kicker: 'CLASSROOM MEMORY',
          title: 'Maps Draped in Black Cloth',
          sub: 'Schools taught pupils to remember **revanche** and win back lost homes',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'ARMED REPUBLIC',
          title: 'Mass Conscription at Age 20',
          sub: 'Drilled **citizen reserves** so France would never stand unready again',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Bismarck’s Web',
        date: '1879–1887',
        top: {
          kicker: 'CENTRAL SHIELD',
          title: '1879 Dual Alliance',
          sub: 'Bound Germany and **Austria-Hungary** against any **Russian attack**',
          tone: 'gold',
        },
        connector: '+',
        bottom: {
          kicker: 'SECRET NEUTRALITY',
          title: '1887 Reinsurance Treaty',
          sub: 'Kept **Tsarist Russia** friendly so **France** stayed isolated',
          tone: 'indigo',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Post-1871 Shifts',
        date: '1871–1890',
        rows: [
          {
            kicker: '1 · NEW SUPERPOWER',
            title: '39 States Became One Giant',
            sub: '**Versailles (1871)** put Europe’s strongest army in **Central Europe**',
            tone: 'gold',
          },
          {
            kicker: '2 · BITTER HATRED',
            title: 'Alsace-Lorraine Fuelled Revanche',
            sub: '**Frankfurt Treaty** left France desperate for allies against Berlin',
            tone: 'red',
          },
          {
            kicker: '3 · FRAGILE PEACE',
            title: 'Bismarck Kept France Alone',
            sub: '**1887 Russian pact** prevented a two-front war until **1890**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1890',
        cards: [
          {
            kicker: 'POWER SHIFT',
            title: 'United Germany Dominated',
            sub: '**Krupp steel** and **Sedan** shattered Europe’s old balance',
            stat: '39 STATES',
            tone: 'gold',
          },
          {
            kicker: 'FRENCH WOUND',
            title: 'Forty Years of Revanche',
            sub: 'Lost **Alsace-Lorraine** turned schoolrooms and armies eastward',
            stat: 'LOST LAND',
            tone: 'red',
          },
          {
            kicker: 'KNIFE-EDGE PEACE',
            title: 'Tied to One Chancellor',
            sub: 'Once Bismarck fell in **1890**, his **Russian shield** collapsed',
            stat: 'TWO-FRONT FEAR',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Paris Under Siege',
        image: '/images/upgraded/ks3-empire-gw/gw1_l1_banner_champigny_1870_detaille.jpg',
        caption: 'French soldiers barricading a garden wall at Champigny near Paris during the Franco-Prussian War, December 1870.',
        sourceTag: 'CHAMPIGNY · DEC 1870',
        sourceMeta: 'Édouard Detaille · Metropolitan Museum of Art',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 54,
        text: 'Europe, 1871 to 1890. Prussia’s armies besieged Paris and forged a mighty German Empire. How did German unification unsettle peace across Europe?',
      },
      {
        label: '2. Barricades & Blood and Iron',
        image: '/images/upgraded/ks3-empire-gw/gw1_l1_banner_champigny_1870_detaille.jpg',
        caption: 'French infantry crouching behind garden glass and timber walls outside Paris while Prussian artillery closes in.',
        sourceTag: 'SIEGE OF PARIS · 1870',
        sourceMeta: 'French defenders behind garden wall',
        graphicIdx: 0,
        scale: 1.56,
        originX: 62,
        originY: 56,
        text: 'French defenders shivered behind shattered glass frames around Paris. <short pause> Earlier, thirty-nine German states shared trade through Prussia’s 1834 Zollverein, yet stayed weak. Then Otto von Bismarck took charge in 1862, promising "iron and blood" would unite Germany.',
      },
      {
        label: '3. Krupp Guns & Short Wars',
        image: '/images/great_war/gw1_l1_b0_krupp_steel_cannon_1870.jpg',
        midImage: '/images/german_empire_1871.png',
        midSourceTag: 'GERMAN EMPIRE · 1871',
        midSourceMeta: '39 German states united in Central Europe',
        midCaption: 'Administrative map of the unified German Reich bordering both France and Russia.',
        caption: 'Heavy cast-steel breech-loading cannon forged at Krupp’s Essen works alongside three pointed steel shells.',
        sourceTag: 'KRUPP ARTILLERY · 1870',
        sourceMeta: 'Scientific American steel engraving',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 42,
        text: 'Overruling parliament, Bismarck paired fast railway timetables with Krupp steel cannons from Essen. <short pause> Prussian soldiers beat Denmark in 1864 and rival Austria in 1866. One giant industrial kingdom now replaced 39 weak states at Europe’s heart.',
      },
      {
        label: '4. Defeat at Sedan, 1870',
        image: '/images/great_war/gw1_l1_b1_bismarck_napoleon_iii_sedan_1870.jpg',
        caption: 'Napoleon III seated beside Otto von Bismarck outside a weaver’s cottage after France’s defeat at Sedan, September 1870.',
        sourceTag: 'BATTLE OF SEDAN · SEPT 1870',
        sourceMeta: 'Wilhelm Camphausen · Deutsches Historisches Museum',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 54,
        originY: 42,
        text: 'In July 1870, Bismarck lured France into war. By September, Prussian troops trapped Emperor Napoleon III and 80,000 French soldiers at Sedan. <short pause> Slumped beside Bismarck outside a weaver’s cottage, France’s defeated emperor surrendered his sword.',
      },
      {
        label: '5. Crowning the Kaiser at Versailles',
        image: '/units/great_war/assets/werner_versailles_1871_highres.jpg',
        caption: 'Anton von Werner’s painting of German princes crowning Wilhelm I inside Versailles’s Hall of Mirrors on 18 January 1871.',
        sourceTag: 'VERSAILLES · 18 JAN 1871',
        sourceMeta: 'Anton von Werner · Hall of Mirrors',
        graphicIdx: 2,
        scale: 1.14,
        driftScale: 1.15,
        originX: 56,
        originY: 48,
        text: 'While starving Paris held out through winter, southern German kings agreed to join Prussia. <short pause> On 18 January 1871, princes packed the gilded Hall of Mirrors at France’s Palace of Versailles. Beneath crystal lamps, they crowned King Wilhelm I as German Kaiser.',
      },
      {
        label: '6. Frankfurt & Alsace-Lorraine',
        image: '/images/great_war/gw1_l1_b2_treaty_of_frankfurt_1871.jpg',
        midImage: '/units/great_war/assets/alsace_lorraine_1871_map.png',
        midSourceTag: 'ANNEXED BORDER · MAY 1871',
        midSourceMeta: 'Alsace-Lorraine shaded red on western frontier',
        midCaption: 'Map highlighting Alsace and eastern Lorraine transferred from France to Germany under the Treaty of Frankfurt.',
        caption: 'French Foreign Minister Jules Favre sealing the harsh Treaty of Frankfurt on 10 May 1871 under Bismarck’s gaze.',
        sourceTag: 'TREATY OF FRANKFURT · 1871',
        sourceMeta: 'Jules Favre & Otto von Bismarck',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'In May 1871, the Treaty of Frankfurt forced France to pay five billion gold francs. <short pause> Worse still, Germany seized coal-rich Alsace-Lorraine and Metz without a vote. Elected deputies walked out of parliament, and over fifty thousand locals fled west.',
      },
      {
        label: '7. French Revanche & Conscription',
        image: '/units/great_war/assets/la_tache_noire_1887.jpg',
        caption: 'Albert Bettannier’s La Tache Noire (1887): a French teacher pointing to blacked-out Alsace-Lorraine before uniformed schoolboys.',
        sourceTag: 'FRENCH REVANCHE · 1887',
        sourceMeta: 'Albert Bettannier · Musée de la Cour d’Or',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 38,
        originY: 44,
        text: 'Across France, primary schools draped Alsace-Lorraine in black cloth like a fresh grave. <short pause> Teachers preached revanche, meaning payback against Germany. Boys drilled with wooden rifles in playgrounds, while Paris passed army conscription for every twenty-year-old man.',
      },
      {
        label: '8. Three Shifts & Bismarck’s Web',
        image: '/images/great_war/maps/gw1_map_l1_german_unification_alsace_lorraine_1871.svg',
        caption: 'Reference map tracing German unification, the loss of Alsace-Lorraine, and Bismarck’s 1879–1887 defensive treaty web.',
        sourceTag: 'ALLIANCE WEB · 1871–90',
        sourceMeta: 'Dual Alliance & Reinsurance Treaty',
        compareImages: [
          {
            src: '/images/great_war/gw1_l1_b0_krupp_steel_cannon_1870.jpg',
            label: '1862–70 FORCE',
            sub: 'Krupp steel beat rivals',
            tone: 'gold',
          },
          {
            src: '/units/great_war/assets/la_tache_noire_1887.jpg',
            label: '1871–89 REVENGE',
            sub: 'Alsace-Lorraine bred hatred',
            tone: 'red',
          },
          {
            src: '/images/german_empire_1871.png',
            label: '1879–87 DEALS',
            sub: 'Two-front war feared',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Three forces reshaped Europe. Krupp steel created a central superpower. Seizing Alsace-Lorraine built French revenge. <short pause> Fearing a two-front war against France and Russia, Bismarck signed the 1879 Austrian Dual Alliance and secret 1887 Russian Reinsurance Treaty.',
      },
      {
        label: '9. Pull Back: A Knife-Edge Balance',
        image: '/images/upgraded/ks3-empire-gw/gw1_l1_banner_champigny_1870_detaille.jpg',
        caption: 'Victory outside Paris forged German unity yet guaranteed forty years of French hostility.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Post-1871 Balance of Power',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Uniting 39 states made Germany Europe’s strongest land power, yet trapped Berlin inside lasting suspicion. <short pause> France’s bitterness over lost land meant Paris hunted eagerly for strong foreign allies.',
      },
      {
        label: '10. Verdict: Peace Built on One Man',
        image: '/images/upgraded/ks3-empire-gw/gw1_l1_banner_champigny_1870_detaille.jpg',
        caption: 'Europe avoided war only while Bismarck kept Russia tied to Berlin and France isolated.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: '1890 Dismissal Looms',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Bismarck kept peace only by pairing his Austrian pact with a secret Russian shield so France stayed alone. <short pause> When a restless young Kaiser sacked him in 1890, imperial ambition soon tore that balance apart.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did seizing Alsace-Lorraine in May 1871 poison Franco-German relations far longer than the gold fine?',
        opts: [
          'France paid the five billion francs quickly, whereas losing iron-rich Alsace-Lorraine fuelled forty years of national revenge',
          'Bismarck refused to let any French troops leave Sedan until 1914',
          'Britain demanded half of Alsace-Lorraine’s coalfields under the Treaty of Frankfurt',
        ],
        ans: 0,
        fb: 'France cleared the war indemnity in three years, but losing Alsace-Lorraine without a local vote bred lasting French revanche in schools and army conscription.',
      },
      {
        q: 'What strategic nightmare led Bismarck to sign the 1879 Dual Alliance and 1887 Reinsurance Treaty?',
        opts: [
          'Fear of an Italian naval blockade along the Baltic coast',
          'Fear of fighting a two-front war against France in the west and Russia in the east',
          'Fear that Austria-Hungary would ally with Denmark against Prussia',
        ],
        ans: 1,
        fb: 'Knowing France sought allies for revenge, Bismarck bound Austria-Hungary in 1879 and kept Russia neutral in 1887 to prevent encirclement.',
      },
      {
        q: 'Where did German princes crown King Wilhelm I as the first German Kaiser on 18 January 1871?',
        opts: [
          'Inside the Reichstag building in Berlin',
          'Outside the weaver’s cottage at Sedan',
          'Inside the Hall of Mirrors at the Palace of Versailles',
        ],
        ans: 2,
        fb: 'Staging the coronation inside Louis XIV’s Palace of Versailles deliberately humiliated defeated France while Paris remained under siege.',
      },
    ],
  },

  // LESSON 2: Enquiry 2: Imperial Rivalry, the Scramble for Africa & the Moroccan Crises (1884–1911)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Weltpolitik & Moroccan Crises',
    label: 'Enquiry 2: Imperial Rivalry, the Scramble for Africa & the Moroccan Crises (1884–1911)',
    takeaway: 'After sacking Bismarck for aggressive Weltpolitik, Kaiser Wilhelm II’s Tangier and Agadir stunts backfired, locking Britain and France into joint war plans.',
    cover: {
      title: 'How Did Colonial Rivalry Drive Britain and France Together?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did Kaiser Wilhelm II’s gamble for colonies in Africa end up uniting Britain and France against Germany?',
      hookSub: 'The 1884 Berlin Conference, African resistance, Weltpolitik’s "place in the sun", Tangier, Algeciras, and SMS Panther at Agadir.',
      sourceLabel: 'Key Evidence',
      provenance: 'Moroccan delegates in white robes facing European envoys at the 1906 Algeciras Conference in Spain · Contemporary Press Photograph',
      image: '/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Backfired Gamble',
        date: '1904–1906',
        top: {
          kicker: 'BERLIN’S AIM',
          title: 'Split the 1904 Entente',
          sub: 'Wilhelm challenged **French Morocco** to prove **Britain** would walk away',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'ALGECIRAS RESULT',
          title: 'Outvoted 12 Nations to 2',
          sub: 'Only **Austria-Hungary** backed Germany while **London** backed Paris',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Berlin Conference',
        date: '1884–1885',
        kicker: 'SCRAMBLE FOR AFRICA',
        num: '90% Carved',
        sub: 'European powers split **Africa** with **zero** African rulers invited',
        actions: [
          {
            label: '1 · RAW RESOURCES',
            title: 'Rubber, Copper & Cotton',
            sub: 'Factories demanded **palm oil** and mines across **West and Central Africa**',
            tone: 'gold',
          },
          {
            label: '2 · EFFECTIVE OCCUPATION',
            title: 'Armies Pushed Inland',
            sub: 'Britain and France won the **richest lands**, leaving Germany envious',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'African Resistance',
        date: '1885–1904',
        top: {
          kicker: 'IMPERIAL GREED',
          num: 'Carved Like Pudding',
          sub: 'Britain resented **Bismarck** claiming **Angra Pequena** and **New Guinea**',
          tone: 'blue',
        },
        pill: 'YET',
        bottom: {
          kicker: '1904 NAMIBIA UPRISING',
          title: 'Maharero Rallied Unity',
          sub: 'Urged **Hendrik Witbooi** to resist daily German killings before brutal defeat',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Weltpolitik Era',
        date: '1890–1897',
        top: {
          kicker: 'BISMARCK SACKED (1890)',
          title: 'Young Kaiser Wanted Glory',
          sub: '29-year-old **Wilhelm II** dropped caution and let the **Russian pact** lapse',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'WORLD POLICY',
          title: 'Demanded "A Place in the Sun"',
          sub: 'Germany envied Britain’s **global empire** and planned ocean **battlefleets**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Tangier & Algeciras',
        date: '1905–1906',
        kicker: 'FIRST MOROCCAN CRISIS',
        num: '12 to 2',
        sub: 'Powers outvoted Germany at **Algeciras** after Wilhelm rode into **Tangier**',
        tone: 'blue',
        bullets: [
          'Wilhelm backed **Moroccan freedom** in March 1905 to test **Britain**',
          'Britain stood firmly with France across the **1904 Entente Cordiale**',
          'London and Paris opened **secret joint army talks** straight after',
        ],
      },
      {
        type: 'pair',
        badge: 'Agadir Showdown',
        date: 'July 1911',
        top: {
          kicker: 'GUNBOAT DIPLOMACY',
          title: 'SMS Panther Sent to Agadir',
          sub: 'London feared a German **Atlantic naval base** choking ocean trade',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'MANSION HOUSE WARNING',
          title: 'Lloyd George Vowed Action',
          sub: 'Warned Britain would **fight**; Berlin took Congo swamps and felt **encircled**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Imperial Turning Points',
        date: '1884–1911',
        rows: [
          {
            kicker: '1 · 1884–97 AMBITION',
            title: 'Africa Divided & Weltpolitik',
            sub: 'Sacking Bismarck launched **Germany’s** race for global clout',
            tone: 'gold',
          },
          {
            kicker: '2 · 1905–06 TANGIER',
            title: 'Isolation at Algeciras',
            sub: 'Outvoted **12 to 2**, Berlin drove London into **joint military talks**',
            tone: 'blue',
          },
          {
            kicker: '3 · 1911 AGADIR',
            title: 'Panther & Mansion House',
            sub: '**Lloyd George’s** warning left Germany convinced rivals ringed it in',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1911',
        cards: [
          {
            kicker: 'COLONIAL HUNGER',
            title: 'Late Arrival Bred Envy',
            sub: '**Weltpolitik** challenged British and French empires worldwide',
            stat: 'WELTPOLITIK',
            tone: 'gold',
          },
          {
            kicker: 'DIPLOMATIC DEFEAT',
            title: 'Entente Turned Military',
            sub: 'Bullying in **Morocco** forged Anglo-French **war planning**',
            stat: '12 TO 2 VOTE',
            tone: 'blue',
          },
          {
            kicker: 'PSYCHOLOGICAL SHIFT',
            title: 'Berlin Vowed No Retreat',
            sub: 'Twice humbled, **German generals** feared encirclement before **1914**',
            stat: 'WAR TALKS',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: The Algeciras Table',
        image: '/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg',
        caption: 'Moroccan delegates in white robes seated opposite European diplomats at the 1906 Algeciras Conference in Spain.',
        sourceTag: 'ALGECIRAS · 1906',
        sourceMeta: 'First Moroccan Crisis settlement',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 50,
        text: 'Morocco and Africa, 1884 to 1911. Empires fought over foreign lands. Why did African land grabs drive Britain and France closer together?',
      },
      {
        label: '2. Moroccan Envoys & Isolation',
        image: '/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg',
        caption: 'Moroccan envoys in hooded djellabas facing European diplomats who decided Morocco’s future around the conference table.',
        sourceTag: 'MOROCCAN DELEGATES · 1906',
        sourceMeta: 'Twelve nations outvote Germany',
        graphicIdx: 0,
        scale: 1.56,
        originX: 62,
        originY: 58,
        text: 'Moroccan envoys in white robes sat facing European diplomats across a green table. <short pause> Germany called this 1906 Algeciras summit hoping to split Britain and France. Instead, 12 nations backed France. Only Austria-Hungary stood with Berlin.',
      },
      {
        label: '3. The 1884 Berlin Carve-Up',
        image: '/images/great_war/gw1_l6_b2_berlin_conference_1884.jpg',
        midImage: '/units/great_war/assets/map_africa_1914.png',
        midSourceTag: 'PARTITION MAP · 1914',
        midSourceMeta: 'Colonial borders across Africa',
        midCaption: 'Map of Africa in 1914 showing British, French, Belgian, Portuguese, Italian, Spanish, and German colonies.',
        caption: 'Adalbert von Roessler’s engraving of Bismarck’s 1884 Berlin Conference beneath a giant map of Africa.',
        sourceTag: 'BERLIN CONFERENCE · 1884',
        sourceMeta: 'Adalbert von Roessler engraving',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 40,
        text: 'The African land grab began at Bismarck’s 1884 Berlin Conference. Not one African leader was asked. <short pause> European powers split 90% of Africa for rubber, copper, palm oil, and cotton. Britain and France won the richest lands.',
      },
      {
        label: '4. Imperial Envy & African Resistance',
        image: '/units/great_war/assets/was_greedy_boy.png',
        midImage: '/images/rhodes_colossus.png',
        midSourceTag: 'PUNCH CARTOON · 1892',
        midSourceMeta: 'Edward Linley Sambourne · Cape to Cairo',
        midCaption: 'Punch cartoon of Cecil Rhodes straddling Africa, symbolising aggressive European colonial ambitions.',
        caption: 'John Tenniel’s Punch cartoon (10 January 1885) depicting Britain resenting Germany’s late grab for overseas colonies.',
        sourceTag: 'PUNCH CARTOON · 1885',
        sourceMeta: 'John Tenniel · The Greedy Boy',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'London balked when Germany took coastal Africa and New Guinea under Berlin’s rules. <short pause> Yet local peoples fought back hard. In 1904, Herero chief Samuel Maharero wrote to Nama leader Hendrik Witbooi, urging unity against daily German shootings.',
      },
      {
        label: '5. Sacking Bismarck for Weltpolitik',
        image: '/units/great_war/assets/map_lesson2_b.png',
        caption: 'Walter Crane’s 1886 map showcasing Britain’s vast global empire that envious German ministers longed to match.',
        sourceTag: 'GLOBAL EMPIRES · 1890s',
        sourceMeta: 'Walter Crane · Imperial Federation Map',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'In March 1890, 29-year-old Kaiser Wilhelm II sacked Bismarck and dropped Russia. <short pause> Wilhelm launched Weltpolitik, or World Policy. He demanded Germany’s own "place in the sun", with far-off lands and a strong battlefleet.',
      },
      {
        label: '6. Tangier & the 1904 Entente',
        image: '/images/great_war/gw1_l2_b2_wilhelm_ii_tangier_1905.jpg',
        midImage: '/images/great_war/gw1_l2_b3_entente_cordiale_1904_punch.jpg',
        midSourceTag: 'ENTENTE CORDIALE · PUNCH',
        midSourceMeta: 'Bernard Partridge cartoon · Britain & France',
        midCaption: 'Punch cartoon showing John Bull strolling arm-in-arm with France past an angry German officer.',
        caption: 'Kaiser Wilhelm II riding a white horse through crowded Tangier on 31 March 1905 during the First Moroccan Crisis.',
        sourceTag: 'TANGIER · MARCH 1905',
        sourceMeta: 'Press photograph of Tangier landing',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 50,
        text: 'In March 1905, Wilhelm rode a white horse into Tangier. He backed Moroccan freedom to test the 1904 Entente Cordiale. <short pause> At Algeciras, powers voted 12 to 2 for France. Britain and France soon opened secret army talks.',
      },
      {
        label: '7. Gunboat Panther at Agadir',
        image: '/units/great_war/assets/sms_panther_agadir_1911.jpg',
        caption: 'Imperial German gunboat SMS Panther, sent to the Moroccan port of Agadir in July 1911.',
        sourceTag: 'AGADIR CRISIS · JULY 1911',
        sourceMeta: 'German gunboat SMS Panther',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'In spring 1911, French troops marched into Fez. That July, Germany sent the gunboat SMS Panther to Agadir. <short pause> Fearing a German Atlantic port, David Lloyd George spoke at Mansion House. He warned Britain would fight before bowing.',
      },
      {
        label: '8. Three Crises Across Africa',
        image: '/images/great_war/maps/gw1_map_l2_scramble_africa_morocco_crises_1884_1911.svg',
        caption: 'Reference map linking the 1884 Berlin partition of Africa with Tangier (1905), Algeciras (1906), and Agadir (1911).',
        sourceTag: 'SYNTHESIS · 1884–1911',
        sourceMeta: 'Imperial partition & Morocco crises',
        compareImages: [
          {
            src: '/images/great_war/gw1_l6_b2_berlin_conference_1884.jpg',
            label: '1884 BERLIN',
            sub: '90% of Africa carved up',
            tone: 'gold',
          },
          {
            src: '/images/great_war/gw1_l2_b2_wilhelm_ii_tangier_1905.jpg',
            label: '1905–06 TANGIER',
            sub: 'Outvoted 12 to 2 at Algeciras',
            tone: 'blue',
          },
          {
            src: '/units/great_war/assets/sms_panther_agadir_1911.jpg',
            label: '1911 AGADIR',
            sub: 'Britain warned Germany off',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Three clashes hardened Europe’s camps. First, Africa’s carve-up bred envy after 1884. <short pause> Next, Wilhelm’s Tangier stunt failed 12 to 2 at Algeciras. Finally, SMS Panther at Agadir in 1911 drew a fierce British warning.',
      },
      {
        label: '9. Pull Back: A Tighter Entente',
        image: '/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg',
        caption: 'Germany’s Moroccan interventions left Berlin isolated while London and Paris planned joint defence.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Imperial Rivalry Legacy · 1911',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 50,
        isPullBack: true,
        text: 'Gunboat threats never broke London and Paris apart. Instead, the 1904 Entente Cordiale grew into joint army and navy plans. <short pause> Britain now treated France’s northern coast as its own shield.',
      },
      {
        label: '10. Verdict: Fear of Encirclement',
        image: '/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg',
        caption: 'Twice humiliated in Morocco, German leaders became obsessed with breaking rival encirclement.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: '1911 Aftermath',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 50,
        isPullBack: true,
        text: 'Germany took thin Congo swamps in 1911 and stepped back again. Twice humbled over Morocco, Berlin feared rivals were closing a ring around it. <short pause> Across the North Sea, Tirpitz’s warships now raced Britain.',
      },
    ]),
    quickCheck: [
      {
        q: 'What did Kaiser Wilhelm II hope to achieve by riding into Tangier in March 1905?',
        opts: [
          'To build a shared German-British port beside Gibraltar',
          'To test and shatter the new 1904 Entente Cordiale between Britain and France',
          'To invite African kings to a second Berlin Conference',
        ],
        ans: 1,
        fb: 'Wilhelm claimed to back Moroccan independence only to bully France and expose Britain as an unreliable partner—yet at Algeciras, Britain backed France firmly.',
      },
      {
        q: 'Why was David Lloyd George’s July 1911 Mansion House speech such a sharp shock to Berlin?',
        opts: [
          'He warned Britain would fight rather than accept German intimidation during the Agadir Crisis',
          'He offered Germany all of French Congo in exchange for Morocco',
          'He announced Britain was pulling out of the 1904 Entente Cordiale',
        ],
        ans: 0,
        fb: 'Because Lloyd George was a leading Radical politician who normally opposed war, his public warning proved the whole British government stood ready to fight alongside France.',
      },
      {
        q: 'Who led the 1904 Herero anti-colonial dispatch rallying rival leader Hendrik Witbooi against German rule?',
        opts: [
          'Sultan Abdul Hamid II',
          'Cecil Rhodes',
          'Samuel Maharero',
        ],
        ans: 2,
        fb: 'Herero Paramount Chief Samuel Maharero wrote urgently to Nama leader Hendrik Witbooi in 1904 to unite African resistance against German colonial violence in Namibia.',
      },
    ],
  },

  // LESSON 3: Enquiry 3: The Anglo-German Naval Arms Race & HMS Dreadnought (1898–1914)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'The Dreadnought Naval Race',
    label: 'Enquiry 3: The Anglo-German Naval Arms Race & HMS Dreadnought (1898–1914)',
    takeaway: 'Tirpitz’s High Seas Fleet and the 1906 launch of HMS Dreadnought sparked a costly North Sea arms race that Britain won 29 to 17 while pulling ships home.',
    cover: {
      title: 'Why Did Battleships Poison Anglo-German Trust?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Admiral Tirpitz’s naval laws and Britain’s 1906 HMS Dreadnought turn the North Sea into a flashpoint?',
      hookSub: 'Britain’s Two-Power Standard, German Risk Theory, 366-day Dreadnought construction, the 1909 "We want eight!" panic, and failed 1912 talks.',
      sourceLabel: 'Key Evidence',
      provenance: 'Royal Navy Dreadnought battleships of the First Battle Squadron steaming in line ahead · Painting, 1910',
      image: '/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Island Survival',
        date: '1889–1900',
        top: {
          kicker: 'BRITAIN’S LIFELINE',
          title: '60% of Food Imported by Sea',
          sub: '**1889 Two-Power Standard** matched the next **two fleets** combined',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'GERMAN CHALLENGE',
          title: 'Tirpitz Built High Seas Fleet',
          sub: '**1898 & 1900 Naval Laws** aimed to scare **London** neutral via **Risk Theory**',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Naval Doctrine',
        date: '1889 vs 1900',
        top: {
          kicker: 'BRITISH DEFENCE',
          num: 'Two-Power Rule',
          sub: 'Royal Navy needed sea mastery to stop **island starvation**',
          tone: 'blue',
        },
        pill: 'VS',
        bottom: {
          kicker: 'TIRPITZ’S GAMBLE',
          title: 'North Sea "Risk Theory"',
          sub: 'Hoped heavy German losses would keep **Britain** out of a **land war**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Dreadnought Shock',
        date: 'Feb 1906',
        kicker: 'ALL-BIG-GUN DESIGN',
        num: '366 Days',
        sub: '**Admiral Jackie Fisher** built **HMS Dreadnought** in one year, resetting the race',
        actions: [
          {
            label: '1 · STEAM & FIREPOWER',
            title: 'Ten 12-Inch Guns',
            sub: 'Driven by fast **steam turbines** at **21.8 knots**',
            tone: 'gold',
          },
          {
            label: '2 · OBSOLETE FLEETS',
            title: 'Race Reset Near Zero',
            sub: 'Made older ships weak; Germany widened **Kiel Canal** to compete',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: '1909 Naval Panic',
        date: '1909',
        kicker: 'PUBLIC OUTCRY',
        num: '8 Ships',
        sub: 'Crowds chanted **"We want eight and we won’t wait!"** across Britain',
        tone: 'gold',
        bullets: [
          'Spy warnings sparked fears of **hidden German shipyards**',
          'Ministers had budgeted **4 dreadnoughts**, then doubled orders to **8**',
          'Portsmouth crowds cheered **HMS Neptune’s launch** in September 1909',
        ],
      },
      {
        type: 'pair',
        badge: 'Talks Collapse',
        date: '1912–1914',
        top: {
          kicker: 'HALDANE MISSION (1912)',
          title: 'Berlin Demanded Neutrality',
          sub: 'Kaiser and Tirpitz refused ship cuts unless London ditched **France**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'NORTH SEA STANDOFF',
          title: 'Royal Navy Pulled Home',
          sub: 'Britain guarded **North Sea**; **France** patrolled the **Mediterranean**',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: '1914 Tally',
        date: 'March 1914',
        top: {
          kicker: 'ROYAL NAVY WON RACE',
          num: '29 to 17',
          sub: 'Britain built **29 dreadnoughts** and **9 battlecruisers** against **17 German**',
          tone: 'blue',
        },
        pill: 'COST',
        bottom: {
          kicker: 'WAR READINESS',
          title: 'Taxes & Mutual Suspicion',
          sub: 'Socialist **Rosa Luxemburg** attacked arms spending while fleets **squared off**',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'How the Naval Race Escalated',
        date: '1898–1914',
        rows: [
          {
            kicker: '1 · 1898–1900 LAWS',
            title: 'Tirpitz’s North Sea Fleet',
            sub: '**Risk Theory** looked like a dagger aimed straight at **Britain**',
            tone: 'red',
          },
          {
            kicker: '2 · 1906–09 PANIC',
            title: 'Dreadnought & "We Want Eight!"',
            sub: 'New **all-big-gun ships** wiped out Britain’s old naval cushion',
            tone: 'gold',
          },
          {
            kicker: '3 · 1912–14 DEADLOCK',
            title: 'Haldane Talks Failed',
            sub: 'Royal Navy redeployed **home** while **France** guarded south',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1914',
        cards: [
          {
            kicker: 'GERMAN TRIGGER',
            title: 'Risk Theory Backfired',
            sub: 'Building a **North Sea fleet** forced Britain out of **isolation**',
            stat: '1898–1900 LAWS',
            tone: 'red',
          },
          {
            kicker: 'TECH RESET',
            title: 'Dreadnought Multiplied Fear',
            sub: '**Ten 12-inch guns** let Germany start racing from near scratch',
            stat: '1906 RESET',
            tone: 'gold',
          },
          {
            kicker: 'STRATEGIC RESULT',
            title: 'Anglo-French Naval Pact',
            sub: 'Britain won **29 to 17** and locked arms with **Paris**',
            stat: 'NORTH SEA',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Steel Lines at Sea',
        image: '/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg',
        caption: 'British First Battle Squadron dreadnoughts steaming in line ahead under golden clouds, 1910.',
        sourceTag: 'FIRST SQUADRON · 1910',
        sourceMeta: 'Royal Navy dreadnought line ahead',
        graphicIdx: 0,
        scale: 1,
        originX: 46,
        originY: 54,
        text: 'The North Sea, 1898 to 1914. Steel warships raced off British and German coasts. Why did the Dreadnought race poison trust between Britain and Germany?',
      },
      {
        label: '2. Island Britain’s Sea Lifelines',
        image: '/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg',
        caption: 'Lead dreadnought battleship cutting through North Sea swells with signal flags flying from its tripod mast.',
        sourceTag: 'NORTH SEA · SEA POWER',
        sourceMeta: 'Royal Navy battleships on patrol',
        graphicIdx: 0,
        scale: 1.56,
        originX: 28,
        originY: 52,
        text: 'Towering tripod masts cut across golden North Sea waves. <short pause> Island Britain imported over 60% of its food by ship, so a blockade meant starvation. Parliament’s 1889 Naval Defence Act ordered the Royal Navy to match two rivals combined.',
      },
      {
        label: '3. Tirpitz’s Naval Laws & Risk Theory',
        image: '/images/great_war/gw1_l3_b0_spithead_fleet_review_1897.jpg',
        midImage: '/images/hms_warrior.jpg',
        midSourceTag: 'OLDER IRONCLAD ERA',
        midSourceMeta: 'Pre-dreadnought warship design',
        midCaption: 'Victorian ironclad HMS Warrior beside Spithead’s 1897 naval review before turbine battleships.',
        caption: 'Charles Dixon’s watercolour of HMS Majestic at the 1897 Spithead Fleet Review celebrating British sea power.',
        sourceTag: 'SPITHEAD REVIEW · 1897',
        sourceMeta: 'Charles Dixon · HMS Majestic',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 54,
        text: 'For decades, British supremacy rested unchallenged at Spithead. <short pause> Then German naval chief Alfred von Tirpitz passed bold Naval Laws in 1898 and 1900. Under his Risk Theory, a fierce German fleet would scare London into staying neutral.',
      },
      {
        label: '4. Germany’s High Seas Fleet',
        image: '/images/great_war/gw1_l3_b1_sms_nassau_high_seas_fleet.jpg',
        caption: 'German dreadnought battleship SMS Nassau belching coal smoke during North Sea fleet trials.',
        sourceTag: 'HIGH SEAS FLEET · SMS NASSAU',
        sourceMeta: 'U.S. Naval History Command NH 46827',
        graphicIdx: 1,
        scale: 1.14,
        driftScale: 1.15,
        originX: 50,
        originY: 52,
        text: 'Dense coal smoke poured from German dreadnoughts like SMS Nassau. <short pause> Tirpitz set model cruisers inside German classrooms to rally taxpayers. Yet Admiral Jackie Fisher saw a German battlefleet hours from British ports as a direct knife at Britain’s throat.',
      },
      {
        label: '5. HMS Dreadnought Resets the Race',
        image: '/images/hms_dreadnought_1906.jpg',
        midImage: '/units/great_war/assets/was_dreadnought_blueprint.png',
        midSourceTag: 'TECHNICAL PLAN · 1906',
        midSourceMeta: 'Ten 12-inch guns & steam turbines',
        midCaption: 'Official elevation and turret layout of HMS Dreadnought: 490 feet long, 21.8 knots, ten 12-inch guns.',
        caption: 'HMS Dreadnought steaming at sea in 1906, rendering older battleships obsolete overnight.',
        sourceTag: 'HMS DREADNOUGHT · 1906',
        sourceMeta: 'Built at Portsmouth in 366 days',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 52,
        text: 'Portsmouth shipwrights worked under floodlights for 366 days to launch HMS Dreadnought in February 1906. <short pause> Steam turbines and ten 12-inch guns outclassed every warship afloat. Yet because older fleets became weak overnight, Germany widened the Kiel Canal and raced from zero.',
      },
      {
        label: '6. The 1909 "We Want Eight!" Panic',
        image: '/images/great_war/gw1_l3_b3_hms_neptune_launch_1909.jpg',
        caption: 'Crowds cheering the launch of dreadnought battleship HMS Neptune at Portsmouth on 30 September 1909.',
        sourceTag: '1909 PANIC · HMS NEPTUNE',
        sourceMeta: 'Portsmouth launch · 30 Sept 1909',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 40,
        text: 'Spy reports in 1909 warned German docks were assembling warship plates rapidly. <short pause> Navy League crowds chanted, "We want eight and we won’t wait!" Ministers had budgeted four new dreadnoughts, yet public fury forced Parliament to lay down eight in one year.',
      },
      {
        label: '7. Haldane Mission Fails & Redeployment',
        image: '/images/great_war/gw1_l6_b3_german_high_seas_fleet_line.jpg',
        caption: 'German High Seas Fleet battleships steaming in battle formation across the North Sea.',
        sourceTag: 'NORTH SEA · 1912–14',
        sourceMeta: 'German Second Squadron steaming out',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 54,
        text: 'In February 1912, British minister Lord Haldane visited Berlin offering colonial prizes for ship cuts. <short pause> Wilhelm II and Tirpitz demanded strict British neutrality first. Talks collapsed, so Britain pulled fleets into the North Sea while France patrolled the Mediterranean.',
      },
      {
        label: '8. Global Race & 29 to 17 Verdict',
        image: '/units/great_war/assets/Naval-race-1909.jpg',
        caption: 'L. M. Glackens’s 1909 Puck cartoon "No Limit", depicting great powers gambling battleships around a poker table.',
        sourceTag: 'PUCK CARTOON · SEPT 1909',
        sourceMeta: 'L. M. Glackens · Library of Congress',
        compareImages: [
          {
            src: '/images/great_war/gw1_l3_b1_sms_nassau_high_seas_fleet.jpg',
            label: '1898–1900 LAWS',
            sub: 'Tirpitz’s Risk Theory',
            tone: 'red',
          },
          {
            src: '/images/hms_dreadnought_1906.jpg',
            label: '1906 RESET',
            sub: 'Ten 12-inch guns',
            tone: 'gold',
          },
          {
            src: '/images/great_war/gw1_l3_b3_hms_neptune_launch_1909.jpg',
            label: '1909–14 RACE',
            sub: 'Britain led 29 to 17',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 48,
        originY: 56,
        text: 'By March 1914, Britain outspent Berlin and led 29 dreadnoughts to 17. <short pause> Anti-war socialist Rosa Luxemburg condemned massive arms budgets in 1913. Still, both navies kept building, and two rival fleets stared across grey North Sea waters.',
      },
      {
        label: '9. Pull Back: Strategic Consequences',
        image: '/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg',
        caption: 'Britain won the shipbuilding race yet shifted its home fleet to face Germany directly.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Naval Arms Race · 1914',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 54,
        isPullBack: true,
        text: 'Tirpitz hoped a North Sea battlefleet would frighten Britain into staying neutral. <short pause> Instead, threatening British food routes pushed London straight into a naval partnership with France.',
      },
      {
        label: '10. Verdict: Arms Race Bred War Plans',
        image: '/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg',
        caption: 'Anglo-German battleship rivalry turned quiet diplomacy into naval suspicion by 1914.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Britain & France Aligned',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 54,
        isPullBack: true,
        text: 'Britain won the tally 29 to 17, yet failed Haldane talks and the 1909 panic left voters ready to fight Germany. <short pause> Meanwhile, two rival alliance blocs were hardening around a boiling Balkan frontier.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Admiral Tirpitz believe Germany’s High Seas Fleet did not need to outnumber Britain’s Royal Navy?',
        opts: [
          'He planned to sell German battleships to Russia under the 1900 Naval Law',
          'His Risk Theory argued a fleet strong enough to inflict heavy losses would scare Britain into staying neutral',
          'German warships could outrun every British steam turbine vessel at forty knots',
        ],
        ans: 1,
        fb: 'Under Tirpitz’s "Risk Theory", Germany aimed to damage the Royal Navy badly enough in battle that Britain would avoid war to keep its global empire safe.',
      },
      {
        q: 'How did launching HMS Dreadnought in February 1906 backfire strategically for Britain?',
        opts: [
          'Making older battleships obsolete overnight wiped out Britain’s huge lead and let Germany race almost from zero',
          'Her ten 12-inch guns failed sea trials and forced Britain to buy French cruisers',
          'Portsmouth shipbuilders gave her steam turbine blueprints to the Kiel Canal yard',
        ],
        ans: 0,
        fb: 'Because pre-dreadnoughts could not match HMS Dreadnought’s speed and ten 12-inch guns, Britain’s vast lead in older vessels suddenly counted for very little.',
      },
      {
        q: 'What condition caused Lord Haldane’s 1912 naval talks in Berlin to collapse?',
        opts: [
          'Britain demanded Germany hand over SMS Nassau and three Kiel shipyards',
          'France threatened to cancel the Entente Cordiale if Britain reduced naval spending',
          'Germany refused to slow battleship building unless Britain promised strict neutrality in any European war',
        ],
        ans: 2,
        fb: 'Britain could not promise to stand by while Germany defeated France and Russia, so talks failed and Britain redeployed ships home to guard the North Sea.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..5) — Alliances, July Crisis & War Outbreak
  // =========================================================================

  // LESSON 4: Enquiry 4: The Alliance Systems & the Balkan Powder Keg (1879–1913)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Alliances & Balkan Powder Keg',
    label: 'Enquiry 4: The Alliance Systems & the Balkan Powder Keg (1879–1913)',
    takeaway: 'Europe split into the Triple Alliance and Triple Entente while Ottoman collapse, Austria’s 1908 Bosnian grab, and the 1912–13 Balkan Wars left Serbia one spark from war.',
    cover: {
      title: 'Did Rival Alliances Keep Peace or Build a Trap?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did rival alliance blocs and violent crises across the Balkans turn Europe into a powder keg by 1913?',
      hookSub: 'Triple Alliance vs Triple Entente, Pan-Slavism, Austria’s 1908 annexation of Bosnia, Russian shame, and Serbia’s 1912–13 victories.',
      sourceLabel: 'Key Evidence',
      provenance: 'Anton von Werner, The Congress of Berlin (1881): Bismarck shaking hands with Russian, Austro-Hungarian, and Ottoman diplomats · Berlin',
      image: '/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Two Armed Camps',
        date: '1882–1907',
        top: {
          kicker: 'CENTRAL POWERS',
          num: 'Triple Alliance',
          sub: '**Germany (1879)**, **Austria-Hungary**, and **Italy (1882)**',
          tone: 'gold',
        },
        pill: 'VS',
        bottom: {
          kicker: 'ENCIRCLING BLOC',
          title: 'Triple Entente',
          sub: '**France & Russia (1894)** joined **Britain (1904 & 1907)**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Central Bloc',
        date: '1879–1882',
        top: {
          kicker: '1879 DUAL ALLIANCE',
          title: 'Germany & Austria-Hungary',
          sub: 'Promised **full military aid** if Russia attacked either partner',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: '1882 TRIPLE ALLIANCE',
          title: 'Italy Joined—With Doubts',
          sub: 'Italy coveted **Austrian borderlands** and stayed **neutral in 1914**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Counter-Alliance',
        date: '1894–1907',
        kicker: 'SPLENDID ISOLATION ENDS',
        num: '3 Partners',
        sub: '**French loans** and **British colonial deals** welded the **Triple Entente**',
        actions: [
          {
            label: '1 · FRANCO-RUSSIAN (1894)',
            title: 'Two-Front Nightmare',
            sub: 'French cash built **Russian railways** after 1890 treaty lapse',
            tone: 'red',
          },
          {
            label: '2 · ENTENTES (1904 & 1907)',
            title: 'Britain Settled Quarrels',
            sub: 'Agreements with **France (1904)** and **Russia (1907)** ended isolation',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Balkan Powder Keg',
        date: '1900–1908',
        top: {
          kicker: 'OTTOMAN DECLINE',
          title: 'Empires Clashed Over Slavs',
          sub: 'Rotting **Turkish rule** freed Balkan nations hungry for borderland',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'PAN-SLAVISM',
          title: 'Serbia Threatened Austria',
          sub: 'Serb nationalism risked tearing **Austria-Hungary’s** mixed empire apart',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Bosnian Crisis',
        date: 'October 1908',
        kicker: 'HUMILIATION IN BELGRADE & MOSCOW',
        num: '1908 Grab',
        sub: '**Austria-Hungary** annexed **Bosnia and Herzegovina** without consent',
        tone: 'red',
        bullets: [
          'Blocked **Serbia** from uniting Slavs and reaching the **Adriatic Sea**',
          'Germany backed Vienna with blunt war threats while **Russia** was weak',
          '**Tsar Nicholas II** backed down in shame and swore never to yield again',
        ],
      },
      {
        type: 'pair',
        badge: 'Balkan Wars',
        date: '1912–1913',
        top: {
          kicker: '18-MONTH CAMPAIGNS',
          title: 'Serbia Doubled Its Territory',
          sub: 'Swept Ottoman troops nearly out of Europe amidst **civilian suffering**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'VIENNA’S HAWKS',
          title: 'Generals Urged Quick Strike',
          sub: 'Austrian leaders waited for **an excuse** to crush **Serbia** early',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Why Europe Was a Powder Keg',
        date: '1879–1913',
        rows: [
          {
            kicker: '1 · LOCKED BLOCS',
            title: 'Triple Alliance vs Triple Entente',
            sub: 'Two armed camps guaranteed **small quarrels** drew in **six powers**',
            tone: 'blue',
          },
          {
            kicker: '2 · 1908 BOSNIA',
            title: 'Russia Swore Never to Fold',
            sub: 'Austrian annexation shamed **Moscow** and enraged **Serbia**',
            tone: 'gold',
          },
          {
            kicker: '3 · 1912–13 WARS',
            title: 'Serbia Doubled; Vienna Alarmed',
            sub: 'Austrian generals waited to strike **Serbia** before Russia grew strong',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1913',
        cards: [
          {
            kicker: 'ALLIANCE TRAP',
            title: 'No Power Stayed Alone',
            sub: 'Pacts meant **Austria** expected German help and **Serbia** trusted Russia',
            stat: 'TWO BLOCS',
            tone: 'blue',
          },
          {
            kicker: 'EASTERN SPARK',
            title: 'Bosnia & Serbia Boils Over',
            sub: '**1908 annexation** and **1912–13 victories** left Vienna desperate to act',
            stat: 'POWDER KEG',
            tone: 'gold',
          },
          {
            kicker: 'FINAL DANGER',
            title: 'One Spark Away From War',
            sub: 'By late **1913**, Austria’s hawks needed only **a trigger in Bosnia**',
            stat: 'HAIR TRIGGER',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Congress of Berlin',
        image: '/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg',
        caption: 'Anton von Werner’s The Congress of Berlin (1881): Bismarck brokering Balkan borders between Russia, Austria-Hungary, and Ottoman envoys.',
        sourceTag: 'CONGRESS OF BERLIN · 1878',
        sourceMeta: 'Anton von Werner · Rathaus Berlin',
        graphicIdx: 0,
        scale: 1,
        originX: 56,
        originY: 48,
        text: 'Europe and the Balkans, 1879 to 1913. Two treaty camps split the continent. Did rival alliances guard peace or bring war closer?',
      },
      {
        label: '2. Great Powers Carving Borders',
        image: '/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg',
        caption: 'Bismarck clasping the Russian envoy’s hand beside Austro-Hungarian and Ottoman delegates dividing Balkan influence.',
        sourceTag: 'GREAT POWER DIPLOMACY',
        sourceMeta: 'Bismarck, Russia & Austria-Hungary',
        graphicIdx: 0,
        scale: 1.56,
        originX: 64,
        originY: 50,
        text: 'At Berlin’s Congress hall, Bismarck shook Russian hands while Austrian and Turkish envoys stood close by. <short pause> Old deals once balanced rivals. Yet after 1890, Europe broke into two armed blocs along a tense Balkan border.',
      },
      {
        label: '3. The Central Triple Alliance',
        image: '/units/great_war/assets/alliance_system.svg',
        midImage: '/units/great_war/assets/map_lesson4.png',
        midSourceTag: 'ALLIANCE MAP · 1914',
        midSourceMeta: 'Triple Alliance vs Triple Entente',
        midCaption: 'Map of Europe’s 1914 military alliances highlighting rival minority nationalities inside Austria-Hungary.',
        caption: 'Diagram mapping Europe’s interlocking alliance blocs between the Triple Alliance and Triple Entente.',
        sourceTag: 'TRIPLE ALLIANCE · 1882',
        sourceMeta: 'Germany, Austria-Hungary & Italy',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'In October 1879, Bismarck linked Germany and Austria-Hungary in the Dual Alliance against Russian attack. <short pause> Italy joined in May 1882 to form the Triple Alliance. Yet Italy still wanted Austrian land and stayed neutral in 1914.',
      },
      {
        label: '4. The Counter-Alliance: Triple Entente',
        image: '/images/great_war/gw1_l4_b1_triple_entente_allegory_1914.jpg',
        caption: '1914 Russian wartime poster depicting France, Russia, and Britain united as the Triple Entente.',
        sourceTag: 'TRIPLE ENTENTE · 1907',
        sourceMeta: 'Russian poster · Accord (1914)',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 42,
        text: 'When Wilhelm II dropped Russia, French loans built Russian war railways. Paris and Moscow sealed an 1894 pact. <short pause> Leaving Splendid Isolation, Britain made deals with France in 1904 and Russia in 1907 to form the Triple Entente.',
      },
      {
        label: '5. The Balkan Powder Keg',
        image: '/images/great_war/gw1_l4_s3_punch_boiling_point_1912.jpg',
        caption: 'Leonard Raven-Hill’s Punch cartoon "The Boiling Point" (2 October 1912): Great Powers sitting atop a seething Balkan cauldron.',
        sourceTag: 'PUNCH CARTOON · OCT 1912',
        sourceMeta: 'Leonard Raven-Hill · The Boiling Point',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'Ministers called south-east Europe a powder keg. <short pause> As Turkish Ottoman rule faded, Pan-Slavism stirred Balkan hills. Small Serbia aimed to unite Slavs with Russian help. Vienna feared Slav pride would tear Austria-Hungary apart.',
      },
      {
        label: '6. The 1908 Bosnian Crisis',
        image: '/images/great_war/gw1_l4_b3_bosnian_crisis_1908_petit_journal.jpg',
        caption: 'Le Petit Journal (18 October 1908): Emperor Franz Joseph tearing Bosnia and Herzegovina away while Bulgaria breaks free.',
        sourceTag: 'BOSNIAN CRISIS · OCT 1908',
        sourceMeta: 'Le Petit Journal · 18 October 1908',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 54,
        text: 'In October 1908, Austria seized Bosnia and Herzegovina. That blocked Serbia from reaching the Adriatic Sea. <short pause> Berlin backed Vienna with war threats. Still bruised from Japan, weak Tsar Nicholas II folded in shame and swore never again.',
      },
      {
        label: '7. The 1912–13 Balkan Wars',
        image: '/images/great_war/gw1_l4_b4_serbian_infantry_balkan_war_1912.jpg',
        caption: 'Serbian infantry firing in line during the First Balkan War of 1912, which doubled Serbian territory.',
        sourceTag: 'BALKAN WARS · 1912–13',
        sourceMeta: 'Serbian infantry in the field',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 50,
        text: 'In the 1912 and 1913 Balkan Wars, Serbia drove Turkish troops back and doubled in size in 18 months. <short pause> Aid worker Edith Durham saw whole towns cleared out. Austrian hawks now wanted a fast strike to crush Serbia early.',
      },
      {
        label: '8. Map of Two Armed Blocs',
        image: '/images/great_war/maps/gw1_map_l4_alliances_balkan_powder_keg_1914.svg',
        caption: 'Reference map linking the Triple Alliance, Triple Entente, Bosnia (1908), and Serbian expansion before Sarajevo.',
        sourceTag: 'SYNTHESIS · 1879–1913',
        sourceMeta: 'Alliances & Balkan Powder Keg',
        compareImages: [
          {
            src: '/images/great_war/gw1_l4_b1_triple_entente_allegory_1914.jpg',
            label: '1882–1907 BLOCS',
            sub: 'Alliance vs Entente',
            tone: 'blue',
          },
          {
            src: '/images/great_war/gw1_l4_b3_bosnian_crisis_1908_petit_journal.jpg',
            label: '1908 BOSNIA',
            sub: 'Russia swore no retreat',
            tone: 'gold',
          },
          {
            src: '/images/great_war/gw1_l4_b4_serbian_infantry_balkan_war_1912.jpg',
            label: '1912–13 WARS',
            sub: 'Serbia doubled; hawks armed',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Three shifts made the Balkans a powder keg. First, two rival blocs bound six powers into fixed sides. <short pause> Next, Austria’s 1908 Bosnia grab shamed Moscow. Finally, Serbia’s 1912 and 1913 wins pushed Vienna toward a quick war.',
      },
      {
        label: '9. Pull Back: Reckless Alliances',
        image: '/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg',
        caption: 'Old Great Power congresses gave way to rigid blocs that turned local disputes continental.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Balkan Powder Keg · 1913',
        graphicIdx: 7,
        scale: 1,
        originX: 56,
        originY: 48,
        isPullBack: true,
        text: 'Pacts were meant to hold peace, yet bred bold risks instead. <short pause> Vienna trusted Berlin’s army while Belgrade trusted Russia. Neither side felt forced to back down in a local clash.',
      },
      {
        label: '10. Verdict: One Spark Needed',
        image: '/images/upgraded/ks3-empire-gw/gw1_l4_banner_congress_of_berlin_1878_werner.jpg',
        caption: 'By late 1913, Austria-Hungary waited only for an excuse in Bosnia to attack Serbia.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Eve of Sarajevo · 1914',
        graphicIdx: 7,
        scale: 1,
        originX: 56,
        originY: 48,
        isPullBack: true,
        text: 'By late 1913, Europe sat atop a dry Balkan powder keg wired straight into rival treaties. <short pause> Just two pistol shots in Sarajevo would ignite the whole continent.',
      },
    ]),
    quickCheck: [
      {
        q: 'Which three empires joined the Triple Entente by 1907?',
        opts: [
          'France, Russia, and Great Britain',
          'Germany, Austria-Hungary, and Italy',
          'Serbia, Russia, and the Ottoman Empire',
        ],
        ans: 0,
        fb: 'France and Russia formed a military pact in 1894, and Britain joined them through the 1904 Entente Cordiale with France and the 1907 Anglo-Russian agreement.',
      },
      {
        q: 'Why did Austria-Hungary’s annexation of Bosnia-Herzegovina in October 1908 make future war far likelier?',
        opts: [
          'It handed Serbian railway lines directly to Ottoman armies',
          'It enraged Serbia and humiliated Russia into swearing never to back down to German threats again',
          'It forced Italy to declare war on Germany immediately',
        ],
        ans: 1,
        fb: 'Blocked from uniting Bosnia’s Slavs, Serbia turned fiercely hostile, while shamed Tsar Nicholas II resolved never to fold again in the next Balkan crisis.',
      },
      {
        q: 'How did the 1912–1913 Balkan Wars alarm generals in Vienna?',
        opts: [
          'Ottoman armies reconquered half of Bosnia in 1913',
          'Britain sent dreadnought battleships up the River Danube',
          'Victorious Serbia doubled its land and army, inspiring Slavs inside Austria-Hungary',
        ],
        ans: 2,
        fb: 'Serbia’s rapid victories over Turkey made Belgrade a confident regional power, pushing Austrian generals to seek a quick war before Serbia grew stronger.',
      },
    ],
  },

  // LESSON 5: Enquiry 5: The July Crisis: Sarajevo to the Outbreak of War (June–August 1914)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Sarajevo & The July Crisis',
    label: 'Enquiry 5: The July Crisis: Sarajevo to the Outbreak of War (June–August 1914)',
    takeaway: 'After Princip shot Franz Ferdinand on 28 June 1914, Germany’s blank cheque, Russian rail timetables, and invading Belgium dragged five powers to war in 37 days.',
    cover: {
      title: 'How Did Sarajevo Spark World War in 37 Days?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did one assassination on a Sarajevo street corner set off a chain reaction locking five empires into war by 4 August 1914?',
      hookSub: 'Wrong turn outside Schiller’s café, Germany’s Blank Cheque, the 10-point ultimatum, Russian troop trains, and the Schlieffen invasion of Belgium.',
      sourceLabel: 'Key Evidence',
      provenance: 'Austro-Hungarian gendarmes with drawn sabres arresting a suspect in Sarajevo moments after the shots · 28 June 1914',
      image: '/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Fatal Dominoes',
        date: '28 June – 4 Aug 1914',
        top: {
          kicker: 'SARAJEVO SPARK',
          title: 'Wrong Turn Outside Schiller’s',
          sub: '**Gavrilo Princip** shot **Archduke Franz Ferdinand** and **Sophie** on **28 June**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: '37 DAYS LATER',
          title: 'Five Great Powers at War',
          sub: 'Alliances and **railway timetables** carried armies across **Europe**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: '28 June 1914',
        date: '28 June 1914',
        kicker: 'BLACK HAND CONSPIRACY',
        num: '2 Shots',
        sub: '**19-year-old Gavrilo Princip** fired fatally on **Franz Josef Street**',
        actions: [
          {
            label: '1 · MORNING BOMB MISSED',
            title: 'Car Turned at Latin Bridge',
            sub: 'Driver stalled outside **Schiller’s café** paces from **Princip**',
            tone: 'gold',
          },
          {
            label: '2 · ROYAL HEIRS KILLED',
            title: 'Archduke & Duchess Died',
            sub: 'Vienna blamed **Serbia** and sought an excuse to invade',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Blank Cheque',
        date: '5 July 1914',
        top: {
          kicker: 'POTSDAM PROMISE',
          title: 'Kaiser Gave Full Backing',
          sub: 'Pledged Germany would stand by **Austria-Hungary** even against **Russia**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'VIENNA EMBOLDENED',
          title: 'Hawks Chose Force Over Peace',
          sub: 'Ministers drafted a **10-point ultimatum** meant to be **rejected**',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Ultimatum & Trains',
        date: '23–30 July 1914',
        top: {
          kicker: 'BELGRADE’S ANSWER',
          num: '9 of 10 Accepted',
          sub: 'Serbia refused **Clause Six** letting Austrian police hunt inside **Belgrade**',
          tone: 'gold',
        },
        pill: 'THEN',
        bottom: {
          kicker: '30 JULY CALL-UP',
          title: 'Troop Trains Could Not Halt',
          sub: '**Tsar Nicholas II** mobilised; generals trusted rigid **rail schedules**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Schlieffen Sweep',
        date: '1–4 Aug 1914',
        kicker: 'TWO-FRONT PLAN',
        num: 'Schlieffen Plan',
        sub: 'Germany struck **France through Belgium** before **Russia** massed east',
        tone: 'red',
        bullets: [
          'Berlin declared war on **Russia (1 Aug)** and **France (3 Aug)**',
          '**420mm howitzers** battered Belgian forts around **Liège**',
          'Ruined Belgian towns like **Louvain** shocked world newspapers',
        ],
      },
      {
        type: 'pair',
        badge: 'British Entry',
        date: '4 August 1914',
        top: {
          kicker: '1839 TREATY OF LONDON',
          title: 'Called a "Scrap of Paper"',
          sub: 'Chancellor **Bethmann-Hollweg** sneered at **Belgian neutrality**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'MIDNIGHT DEADLINE',
          title: 'Britain Declared War (4 Aug)',
          sub: 'Channel ports threatened, pulling **London** into continental war',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: '37 Days to World War',
        date: '28 June – 4 Aug 1914',
        rows: [
          {
            kicker: '1 · 28 JUNE – 5 JULY',
            title: 'Sarajevo & Blank Cheque',
            sub: '**Princip’s** shots and Berlin’s pledge armed Vienna’s **ultimatum**',
            tone: 'gold',
          },
          {
            kicker: '2 · 28–30 JULY',
            title: 'Belgrade Shelled & Trains Roll',
            sub: '**Austria** declared war; **Russian mobilisation** sped up clocks',
            tone: 'red',
          },
          {
            kicker: '3 · 1–4 AUGUST',
            title: 'Belgium Invaded; Britain Enters',
            sub: '**Schlieffen Plan** broke the **1839 treaty** and brought Britain in',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '4 August 1914',
        cards: [
          {
            kicker: 'THE TRIGGER',
            title: 'Assassination Lit Dry Fuel',
            sub: 'Shots in **Sarajevo** gave Austrian hawks their long-wanted chance',
            stat: '28 JUNE',
            tone: 'gold',
          },
          {
            kicker: 'FATAL CHOICES',
            title: 'Blank Cheque & Rigid Trains',
            sub: '**Berlin’s** backing and unstoppable **rail timetables** killed peace talks',
            stat: 'JULY CRISIS',
            tone: 'red',
          },
          {
            kicker: 'CONTINENTAL WAR',
            title: 'Belgium Sealed British Entry',
            sub: 'Breaking the **1839 treaty** locked **five powers** in war by **4 August**',
            stat: '37 DAYS',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Arrest on Sarajevo’s Street',
        image: '/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg',
        caption: 'Austro-Hungarian police with drawn sabres seizing a suspect in Sarajevo moments after the shots on 28 June 1914.',
        sourceTag: 'SARAJEVO · 28 JUNE 1914',
        sourceMeta: 'Contemporary street arrest photograph',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 44,
        text: 'Sarajevo to London, June to August 1914. Two fatal shots triggered Europe’s alliances. Why did one assassination spark world war within thirty-seven days?',
      },
      {
        label: '2. Chaos Outside Schiller’s Café',
        image: '/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg',
        caption: 'Sabres flash as Austrian gendarmes wrestle a suspect onto Sarajevo’s stone pavement amidst panicking onlookers.',
        sourceTag: 'CHAOS AT LATIN BRIDGE',
        sourceMeta: 'Sarajevo police response · 28 June',
        graphicIdx: 0,
        scale: 1.56,
        originX: 58,
        originY: 44,
        text: 'Steel sabres flashed across sunlit cobbles as police tackled a suspect in Sarajevo. <short pause> Earlier, Austrian leaders waited for an excuse to crush Serbia. On 28 June 1914, a driver’s wrong turn handed them that fatal spark.',
      },
      {
        label: '3. The Wrong Turn & Two Shots',
        image: '/images/great_war/gw1_l5_b0_franz_ferdinand_sarajevo_car_1914.jpg',
        midImage: '/units/great_war/assets/map_sarajevo_route.jpg',
        midSourceTag: 'POLICE ROUTE MAP · 1914',
        midSourceMeta: 'Appel Quay & Franz Josef Street',
        midCaption: 'Official Austro-Hungarian police map tracing the car’s wrong turn into Franz Josef Street beside Schiller’s café.',
        caption: 'Archduke Franz Ferdinand and Duchess Sophie leaving Sarajevo Town Hall minutes before Princip fired.',
        sourceTag: 'ROYAL MOTORCADE · 28 JUNE',
        sourceMeta: 'Walter Tausch photograph · Sarajevo',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 42,
        text: 'Secret Black Hand plotters lined Sarajevo’s Appel Quay for Archduke Franz Ferdinand and Duchess Sophie. <short pause> After dodging a morning bomb, their open car stalled on Franz Josef Street beside Schiller’s café. Nineteen-year-old Gavrilo Princip stepped forward and killed both.',
      },
      {
        label: '4. Germany’s Blank Cheque, 5 July',
        image: '/images/great_war/gw1_gr5_wilhelm_moltke_general_staff.jpg',
        midImage: '/units/great_war/assets/sarajevo_assassination_beltrame_1914.jpg',
        midSourceTag: 'ITALIAN PRESS · JULY 1914',
        midSourceMeta: 'Achille Beltrame · La Domenica del Corriere',
        midCaption: 'Dramatic press cover depicting Princip firing into the royal car as Sarajevo erupted across Europe’s newspapers.',
        caption: 'Kaiser Wilhelm II seated beside German Army Chief Helmuth von Moltke in a military staff car.',
        sourceTag: 'BLANK CHEQUE · 5 JULY 1914',
        sourceMeta: 'Kaiser Wilhelm II & General von Moltke',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 38,
        originY: 38,
        text: 'Vienna feared invading Serbia would pull Russia into battle. <short pause> On 5 July 1914 at Potsdam, Kaiser Wilhelm II gave Austria’s envoy Berlin’s "blank cheque", promising full German military support. Backed by Moltke’s generals, Vienna chose war.',
      },
      {
        label: '5. Ultimatum & Railway Timetables',
        image: '/images/great_war/gw1_l5_b3_mobilisation_trains_august_1914.jpg',
        caption: 'French reservists waving from troop trains departing Gare de l’Est under rigid August 1914 timetables.',
        sourceTag: 'MOBILISATION TRAINS · 1914',
        sourceMeta: 'Agence Rol · BnF Gallica',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 48,
        text: 'On 23 July 1914, Austria sent Serbia a harsh 10-point ultimatum with a 48-hour deadline. Serbia accepted nine points, refusing only Clause Six allowing Austrian police inside Belgrade. <short pause> Austria shelled Belgrade on 28 July. On 30 July, Tsar Nicholas II launched unstoppable troop trains.',
      },
      {
        label: '6. The Schlieffen Plan Through Belgium',
        image: '/images/great_war/gw1_l4_s4_schlieffen_plan_west_point_map.jpg',
        midImage: '/images/great_war/gw1_gr3_dicke_bertha_howitzer_august_1914.jpg',
        midSourceTag: 'SIEGE OF LIÈGE · AUG 1914',
        midSourceMeta: '420mm German siege howitzer',
        midCaption: 'Giant 420mm German howitzer deployed against Belgian fortresses at Liège during August 1914.',
        caption: 'West Point Atlas map of Germany’s Schlieffen Plan sweeping right wing through neutral Belgium towards Paris.',
        sourceTag: 'SCHLIEFFEN PLAN · WEST POINT',
        sourceMeta: 'United States Military Academy Atlas',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 48,
        text: 'Dreading a two-front trap, Germany declared war on Russia on 1 August and France on 3 August. <short pause> Berlin launched the Schlieffen Plan to knock France out within weeks before slow Russian forces massed. German siege howitzers soon pounded Belgium’s Liège forts.',
      },
      {
        label: '7. "A Scrap of Paper" & British Entry',
        image: '/images/great_war/gw1_l5_b4_punch_bravo_belgium_1914.jpg',
        midImage: '/images/aqa_conflict_ww1/l05_src_b_louvain_ruins_1914.jpg',
        midSourceTag: 'LOUVAIN RUINS · AUG 1914',
        midSourceMeta: 'Destroyed Belgian university library',
        midCaption: 'Ruined arches of Belgium’s Louvain library burned during the August 1914 German advance.',
        caption: 'F. H. Townsend’s Punch cartoon "Bravo, Belgium!" (12 August 1914), showing small Belgium blocking Germany at the gate.',
        sourceTag: 'PUNCH · 12 AUGUST 1914',
        sourceMeta: 'F. H. Townsend · Bravo, Belgium!',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 46,
        text: 'Invading Belgium broke the 1839 Treaty of London guarding Belgian neutrality. <short pause> German Chancellor Bethmann-Hollweg dismissed that pledge as a "scrap of paper". Ignoring London’s midnight warning, Germany marched on, and Britain declared war on 4 August 1914.',
      },
      {
        label: '8. The 37-Day Domino Chain',
        image: '/units/great_war/assets/july_crisis.svg',
        caption: 'Flowchart tracing the 1914 July Crisis dominoes from Sarajevo on 28 June to British entry on 4 August.',
        sourceTag: 'JULY CRISIS CHAIN · 1914',
        sourceMeta: 'Six-step diplomatic collapse',
        compareImages: [
          {
            src: '/images/great_war/gw1_l5_b0_franz_ferdinand_sarajevo_car_1914.jpg',
            label: '28 JUNE',
            sub: 'Sarajevo shots fired',
            tone: 'gold',
          },
          {
            src: '/images/great_war/gw1_l5_b3_mobilisation_trains_august_1914.jpg',
            label: '30 JULY',
            sub: 'Troop trains rolled east',
            tone: 'red',
          },
          {
            src: '/images/great_war/gw1_l5_b4_punch_bravo_belgium_1914.jpg',
            label: '4 AUGUST',
            sub: 'Belgium drew Britain in',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Trace the thirty-seven-day domino collapse. First, Sarajevo and Berlin’s Blank Cheque convinced Austria to strike Serbia. <short pause> Next, Russian railway call-ups rushed decisions out of diplomats’ hands. Finally, invading Belgium brought Britain into total European war.',
      },
      {
        label: '9. Pull Back: Diplomacy Outrun by Steel',
        image: '/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg',
        caption: 'Within five weeks of Princip’s arrest, Europe’s leaders traded telegrams for mobilisation orders.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'July Crisis · 1914',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 44,
        isPullBack: true,
        text: 'Even French socialist Jean Jaurès begged Europe’s workers on 25 July to stop the looming slaughter, six days before his murder. <short pause> Once railway schedules took command, rulers felt unable to pause.',
      },
      {
        label: '10. Verdict: Fuel Met Its Spark',
        image: '/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg',
        caption: 'Long-term rivalries and July choices collided on 4 August 1914.',
        sourceTag: 'VERDICT · OUTBREAK',
        sourceMeta: 'Five Great Powers at War',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 44,
        isPullBack: true,
        text: 'Sarajevo did not cause war alone—it lit decades of rivalry through reckless choices like the Blank Cheque and Schlieffen Plan. <short pause> Now step back and connect all four causes into one sharp explanation.',
      },
    ]),
    quickCheck: [
      {
        q: 'What did Kaiser Wilhelm II’s "Blank Cheque" of 5 July 1914 promise Austria-Hungary?',
        opts: [
          'That Britain would stay neutral if Austria invaded Belgium',
          'Unconditional German military support, even if attacking Serbia triggered war with Russia',
          'A forty-eight-hour ceasefire brokered by the Tsar in Belgrade',
        ],
        ans: 1,
        fb: 'Germany’s unconditional backing emboldened Vienna’s hawks to send Serbia an impossible ultimatum rather than seek a peaceful compromise.',
      },
      {
        q: 'Which single demand in Austria’s 23 July ultimatum did Serbia refuse to accept?',
        opts: [
          'Clause Six, which allowed Austrian police and officials to hunt suspects inside Serbia',
          'Paying five billion gold francs within three years',
          'Returning Bosnia-Herzegovina to the Ottoman Empire',
        ],
        ans: 0,
        fb: 'Serbia accepted nine of the ten demands to avoid war, refusing only Clause Six because foreign police inside Belgrade destroyed Serbian independence.',
      },
      {
        q: 'Why did Germany’s Schlieffen Plan directly bring Britain into the First World War on 4 August 1914?',
        opts: [
          'German warships bombarded Portsmouth Harbour at dawn',
          'Germany declared war on Italy across the Alps',
          'Invading neutral Belgium broke the 1839 Treaty of London and threatened Channel ports',
        ],
        ans: 2,
        fb: 'German armies swept through Belgium to encircle Paris; Britain declared war to honour the 1839 treaty and keep hostile armies off the Channel coast.',
      },
    ],
  },

  // LESSON 6: Summative Assessment Masterclass: Outbreak of War in 1914
  {
    lessonId: 'lesson_6',
    num: '06',
    shortTitle: 'Synthesis: Why Did War Break Out?',
    label: 'Summative Assessment Masterclass: Outbreak of War in 1914',
    takeaway: 'Strong causal explanations weigh four M-A-I-N rivalries—Alsace-Lorraine, Weltpolitik, Dreadnoughts, and Alliances—then show how July 1914 lit them.',
    cover: {
      title: 'How Do All Four Causes Explain War in 1914?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How do historians link forty years of European rivalry to the thirty-seven days that plunged the continent into war?',
      hookSub: 'Structured PEEL synthesis across Revanche, Imperial Crises, Dreadnoughts, Alliances, Sarajevo, and the Fritz Fischer vs Christopher Clark debate.',
      sourceLabel: 'Key Evidence',
      provenance: 'London crowds waving straw hats outside Buckingham Palace on the outbreak of war, August 1914 · Imperial War Museum Q81832',
      image: '/images/upgraded/ks3-empire-gw/gw1_l6_banner_outbreak_first_world_war_1914_q81832.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Essay Architecture',
        date: '1871–1914',
        top: {
          kicker: 'LONG-TERM FUEL',
          title: 'Four M-A-I-N Rivalries',
          sub: '**Militarism**, **Alliances**, **Imperialism**, and **Nationalism** loaded the gun',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'SHORT-TERM TRIGGER',
          title: 'Sarajevo & July 1914 Choices',
          sub: 'Three crisp **PEEL** paragraphs link fuel directly to **4 August 1914**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'PEEL Factor 1',
        date: '1871–1890',
        top: {
          kicker: 'GERMAN UNIFICATION',
          title: 'Versailles & Treaty of Frankfurt',
          sub: '**39 states** united; France fined **5 billion francs** and lost **Alsace-Lorraine**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'CAUSAL LINK TO 1914',
          title: '40 Years of French Revanche',
          sub: 'Drilled youth and pushed Paris to ally with **Russia (1894)** and **Britain**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'PEEL Factor 2',
        date: '1884–1911',
        kicker: 'IMPERIAL FRICTION',
        num: 'Morocco',
        sub: '**Weltpolitik** backfired twice, locking **Britain** and **France** into war talks',
        actions: [
          {
            label: '1 · 1905–06 TANGIER',
            title: 'Outvoted 12 to 2',
            sub: 'Algeciras defeat opened **secret Anglo-French army planning**',
            tone: 'blue',
          },
          {
            label: '2 · 1911 AGADIR',
            title: 'SMS Panther Warned Off',
            sub: '**Mansion House speech** convinced Berlin rivals ringed Germany',
            tone: 'red',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'PEEL Factor 3',
        date: '1898–1914',
        top: {
          kicker: 'ARMS RACE TALLY',
          num: '29 to 17',
          sub: 'Britain outbuilt **Tirpitz’s** fleet after **HMS Dreadnought (1906)** reset the race',
          tone: 'blue',
        },
        pill: 'RESULT',
        bottom: {
          kicker: 'NORTH SEA STANDOFF',
          title: 'Britain Pulled Fleets Home',
          sub: 'Failed **1912 Haldane talks** left voters and ships ready to fight **Germany**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'PEEL Factor 4',
        date: '1879–1914',
        kicker: 'ALLIANCES & SPARK',
        num: '5 Powers',
        sub: '**Triple Alliance** vs **Triple Entente** turned **28 June Sarajevo** continental',
        tone: 'gold',
        bullets: [
          '**1908 Bosnia** & **1912–13 Balkan Wars** primed Austria and Russia to stand firm',
          'Berlin’s **Blank Cheque (5 July)** emboldened Vienna’s ultimatum',
          'Russian trains (**30 July**) and **Schlieffen Plan (4 Aug)** locked Europe in war',
        ],
      },
      {
        type: 'clash',
        badge: 'Historians’ Debate',
        date: '1912–1914',
        top: {
          kicker: 'FRITZ FISCHER (1961)',
          num: 'Berlin Planned War',
          sub: 'Cited **Dec 1912 War Council** and **Blank Cheque** as deliberate strategy',
          tone: 'red',
        },
        pill: 'VS',
        bottom: {
          kicker: 'CHRISTOPHER CLARK (2012)',
          title: 'Europe’s "Sleepwalkers"',
          sub: 'Argued **every capital** misread rivals and slid blindly into **1914**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Three-Step PEEL Formula',
        date: 'Causal Synthesis',
        rows: [
          {
            kicker: '1 · POINT + EVIDENCE',
            title: 'Name One Cause & Exact Facts',
            sub: 'Pair **Alsace-Lorraine**, **Agadir**, **Dreadnoughts**, or **Alliances** with dates',
            tone: 'gold',
          },
          {
            kicker: '2 · EXPLAIN MECHANISM',
            title: 'Show How Fear Escalated',
            sub: 'Trace **why** each crisis hardened **military plans** and mutual distrust',
            tone: 'blue',
          },
          {
            kicker: '3 · LINK TO 1914',
            title: 'Tie Long-Term Fuel to July Spark',
            sub: 'Finish every paragraph linking straight back to **August 1914**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1871–1914',
        cards: [
          {
            kicker: 'LONG-TERM FUEL',
            title: 'M-A-I-N Built Two Camps',
            sub: '**Revanche**, **Weltpolitik**, and **Dreadnoughts** divided Europe by **1914**',
            stat: '40 YEARS',
            tone: 'gold',
          },
          {
            kicker: 'SHORT-TERM SPARK',
            title: 'July Choices Pulled Trigger',
            sub: '**Blank Cheque**, **rail timetables**, and **Belgium** killed peace talks',
            stat: 'JULY 1914',
            tone: 'red',
          },
          {
            kicker: 'TOP EXPLANATION',
            title: 'Link Fuel to the Spark',
            sub: 'Three crisp **PEEL** paragraphs weigh how both forces **collided**',
            stat: '3 PEEL UNITS',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(5, [
      {
        label: '1. Orient: August 1914 Crowds',
        image: '/images/upgraded/ks3-empire-gw/gw1_l6_banner_outbreak_first_world_war_1914_q81832.jpg',
        caption: 'Thousands of Londoners cheering outside Buckingham Palace gates upon Britain’s declaration of war in August 1914.',
        sourceTag: 'BUCKINGHAM PALACE · AUG 1914',
        sourceMeta: 'Imperial War Museum Q81832',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 54,
        text: 'London, August 1914. Crowds cheered outside Buckingham Palace as Europe marched to war. How do all four long-term causes and July triggers explain 1914?',
      },
      {
        label: '2. Hats Raised Into Darkness',
        image: '/images/upgraded/ks3-empire-gw/gw1_l6_banner_outbreak_first_world_war_1914_q81832.jpg',
        caption: 'Straw boater hats raised beneath palace lamps on the night of 4 August 1914 as five empires entered war.',
        sourceTag: '4 AUGUST 1914 · LONDON',
        sourceMeta: 'Crowds outside palace gates',
        graphicIdx: 0,
        scale: 1.56,
        originX: 48,
        originY: 74,
        text: 'Straw boater hats waved beneath blazing palace lamps as five empires declared war. <short pause> Explaining why war broke out means linking M-A-I-N causes—Militarism, Alliances, Imperialism, and Nationalism—across three crisp PEEL paragraphs without drifting off track.',
      },
      {
        label: '3. PEEL Factor 1: 1871 & Revanche',
        image: '/units/great_war/assets/la_tache_noire_1887.jpg',
        midImage: '/units/great_war/assets/werner_versailles_1871_highres.jpg',
        midSourceTag: 'VERSAILLES · JAN 1871',
        midSourceMeta: 'German Empire proclaimed in France',
        midCaption: 'Coronation at Versailles in 1871 that sparked forty years of Franco-German distrust.',
        caption: 'Bettannier’s La Tache Noire (1887) capturing French schoolroom mourning for Alsace-Lorraine.',
        sourceTag: 'FACTOR 1 · REVANCHE',
        sourceMeta: 'Alsace-Lorraine & Treaty of Frankfurt',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 38,
        originY: 42,
        text: 'First, start with German unification in 1871. <short pause> Crowning the Kaiser at Versailles and taking Alsace-Lorraine under the Treaty of Frankfurt sparked forty years of French revanche. That lasting hatred pushed Paris into alliance with Russia and Britain.',
      },
      {
        label: '4. PEEL Factor 2: Imperial Rivalry',
        image: '/images/berlin_conference_1884.jpg',
        midImage: '/images/great_war/gw1_l2_b3_entente_cordiale_1904_punch.jpg',
        midSourceTag: 'ENTENTE CORDIALE · PUNCH',
        midSourceMeta: 'Britain & France united by pressure',
        midCaption: 'Punch cartoon showing German pressure driving Britain and France closer together.',
        caption: 'Diplomats carving Africa at the 1884 Berlin Conference beneath a giant continental map.',
        sourceTag: 'FACTOR 2 · IMPERIALISM',
        sourceMeta: 'Berlin 1884 & Moroccan Crises',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 42,
        text: 'Second, weigh imperial rivalry between 1884 and 1911. <short pause> After Berlin’s Africa carve-up, Kaiser Wilhelm II launched Weltpolitik. Yet Tangier in 1905 and SMS Panther at Agadir in 1911 backfired, driving Britain and France into joint war plans.',
      },
      {
        label: '5. PEEL Factor 3: Dreadnought Race',
        image: '/images/great_war_cover.jpg',
        midImage: '/images/great_war/gw1_l6_b3_german_high_seas_fleet_line.jpg',
        midSourceTag: 'HIGH SEAS FLEET',
        midSourceMeta: 'German ships steaming into North Sea',
        midCaption: 'German battleships challenging Britain’s North Sea lifelines before 1914.',
        caption: 'HMS Dreadnought steaming at sea in 1906, resetting battleship competition between Britain and Germany.',
        sourceTag: 'FACTOR 3 · NAVAL RACE',
        sourceMeta: 'HMS Dreadnought · 1906',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'Third, explain the naval arms race. <short pause> Importing over 60% of its food by sea, Britain kept the Two-Power Standard. Launching HMS Dreadnought in 1906 let Tirpitz race Britain from scratch, and failed 1912 talks left Britain winning 29 to 17.',
      },
      {
        label: '6. PEEL Factor 4: Alliances & Sarajevo',
        image: '/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg',
        midImage: '/images/great_war/gw1_gr0_nine_sovereigns_windsor_1910.jpg',
        midSourceTag: 'WINDSOR · MAY 1910',
        midSourceMeta: 'Nine European monarchs four years before war',
        midCaption: 'Nine related European kings together at Windsor in 1910, including Wilhelm II and George V, shortly before alliances split them.',
        caption: 'Nelson Harding’s July 1914 cartoon "The Chain of Friendship", tracing Serbia, Austria, Russia, Germany, France, and Britain.',
        sourceTag: 'FACTOR 4 · CHAIN REACTION',
        sourceMeta: 'Brooklyn Daily Eagle · July 1914',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Fourth, link alliances to the 1914 trigger. <short pause> Divided between Triple Alliance and Triple Entente, Europe shook when Princip shot Franz Ferdinand on 28 June. Berlin’s Blank Cheque, Russian trains on 30 July, and invading Belgium dragged five powers in.',
      },
      {
        label: '7. Who Was Blamed? Fischer vs Clark',
        image: '/images/aqa_conflict_ww1/l05_src_d_recruits_1914.jpg',
        midImage: '/images/menin_road_nash_opt.jpg',
        midSourceTag: 'THE MENIN ROAD · PAUL NASH',
        midSourceMeta: 'Imperial War Museum · Shattered Western Front',
        midCaption: 'Paul Nash’s The Menin Road, depicting the devastated Western Front landscape unleashed by 1914.',
        caption: 'British volunteers queuing in civilian caps to enlist during the opening weeks of August 1914.',
        sourceTag: 'HISTORIANS’ DEBATE',
        sourceMeta: 'Fritz Fischer vs Christopher Clark',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 52,
        text: 'Historians still debate who bore blame. <short pause> In 1961, Fritz Fischer argued Germany’s December 1912 War Council and Blank Cheque deliberately sought war. In 2012, Christopher Clark replied Europe’s rulers acted like sleepwalkers, each sharing guilt.',
      },
      {
        label: '8. Writing Three Sharp PEEL Paragraphs',
        image: '/images/aqa_conflict_ww1/l05_b3_bef_mons_1914.jpg',
        caption: 'British Expeditionary Force soldiers resting beside railway tracks at Mons, Belgium, in August 1914.',
        sourceTag: 'PEEL SYNTHESIS · AUG 1914',
        sourceMeta: 'British Expeditionary Force at Mons',
        compareImages: [
          {
            src: '/units/great_war/assets/la_tache_noire_1887.jpg',
            label: '1871–1911 FUEL',
            sub: 'Revanche & Morocco',
            tone: 'gold',
          },
          {
            src: '/images/great_war_cover.jpg',
            label: '1898–1914 ARMS',
            sub: 'Dreadnought standoff',
            tone: 'blue',
          },
          {
            src: '/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg',
            label: '1914 SPARK',
            sub: 'Alliances & Sarajevo',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Build every explanation in three crisp steps. First, state one cause with exact 1871 to 1914 facts. <short pause> Next, explain how fear hardened military plans. Finally, link that pressure directly to the August 1914 outbreak without repeating points.',
      },
      {
        label: '9. Pull Back: Fuel and Spark Combined',
        image: '/images/upgraded/ks3-empire-gw/gw1_l6_banner_outbreak_first_world_war_1914_q81832.jpg',
        caption: 'Cheering Londoners had no idea four years of industrialised war lay ahead.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Causes of the Great War',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'Long-term M-A-I-N rivalries built Europe’s gunpowder barrel across forty years, yet July 1914 decisions pulled the trigger. <short pause> Neither fuel nor spark explains August 1914 alone.',
      },
      {
        label: '10. Verdict: Europe Marches to War',
        image: '/images/upgraded/ks3-empire-gw/gw1_l6_banner_outbreak_first_world_war_1914_q81832.jpg',
        caption: 'From Bismarck’s 1871 Empire to Belgium on 4 August 1914, decades of rivalry ended European peace.',
        sourceTag: 'FINAL VERDICT · 1914',
        sourceMeta: 'Complete Causes Synthesis',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'Show how Bismarck’s 1871 settlement, Moroccan crises, Dreadnoughts, and alliances collided with Sarajevo’s spark. <short pause> With Belgium invaded on 4 August 1914, millions marched into four years of global war.',
      },
    ]),
    quickCheck: [
      {
        q: 'In the M-A-I-N framework, how do long-term rivalries and the Sarajevo assassination work together?',
        opts: [
          'Long-term M-A-I-N rivalries built two hostile armed camps, while July 1914 decisions triggered them into war',
          'Sarajevo caused the 1871 Treaty of Frankfurt and the 1898 German Naval Laws',
          'The Dreadnought arms race stopped Austria-Hungary from sending Serbia an ultimatum',
        ],
        ans: 0,
        fb: 'Strong explanations link long-term "fuel" (Revanche, Weltpolitik, Dreadnoughts, Alliances) to the short-term "spark" (Sarajevo, Blank Cheque, rail timetables, Belgium).',
      },
      {
        q: 'How does Christopher Clark’s 2012 "sleepwalkers" view differ from Fritz Fischer’s 1961 argument?',
        opts: [
          'Clark blames Britain alone for launching HMS Dreadnought in 1906',
          'Fischer blamed Germany for planning war, whereas Clark argued every Great Power misread rivals and slid into 1914 together',
          'Both historians agree Serbia was solely responsible for the First World War',
        ],
        ans: 1,
        fb: 'Fritz Fischer pointed to Berlin’s 1912 War Council and 1914 Blank Cheque, while Christopher Clark argued multiple capitals shared responsibility through miscalculation.',
      },
      {
        q: 'What makes a strong PEEL causal paragraph explaining why war broke out in 1914?',
        opts: [
          'Listing dates from 1871 to 1914 without explaining how any event raised tension',
          'Writing a long introduction and conclusion with no specific names or treaties',
          'Opening with a clear factor, backing it with exact dates and facts, explaining how it raised danger, and linking to 1914',
        ],
        ans: 2,
        fb: 'Point, Evidence, Explain, and Link turns historical facts (like Algeciras or the Blank Cheque) into a sharp causal explanation of August 1914.',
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
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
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

function buildCinemaDoc() {
  const unitData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const byId = new Map((unitData.lessons || []).map((l) => [l.id, l]));
  const rightsDb = JSON.parse(fs.readFileSync(RIGHTS_PATH, 'utf8'));
  const rightsMap = new Map();
  for (const [k, v] of Object.entries(rightsDb)) {
    if (k.startsWith('/') && v && typeof v === 'object') rightsMap.set(k, v);
  }
  for (const u of Object.values(rightsDb.units || {})) {
    for (const s of u.sources || []) {
      const p = s.asset_path || s.image_path;
      if (p) rightsMap.set(p, s);
    }
  }

  const unitUsage = new Map();
  const allTexts = [];
  const raViolations = [];
  for (const l of LESSONS) {
    const src = byId.get(l.lessonId);
    if (!src) throw new Error(`Lesson ${l.lessonId} not found in data/${UNIT_ID}.json`);
    if (l.label !== src.title) {
      throw new Error(`Label mismatch for ${l.lessonId}: "${l.label}" !== "${src.title}"`);
    }
    const lessonImgs = new Set();
    const checkImg = (p, ctx) => {
      if (!p) return;
      const disk = path.join(ROOT, 'public', p.replace(/^\/+/, ''));
      if (!fs.existsSync(disk)) throw new Error(`Missing on disk (${ctx}): ${p}`);
      const r = rightsMap.get(p);
      if (!r) throw new Error(`Unregistered in master_rights_database.json (${ctx}): ${p}`);
      if (r.commercial_use_permitted === false || /fair dealing|s\.32|non-commercial/i.test(String(r.rights_status || ''))) {
        throw new Error(`Non-commercial rights (${ctx}): ${p} -> ${r.rights_status}`);
      }
      if (/portrait|headshot|cameo_.*bust|cameo_|gw_lloyd_george|elle_attend|ottoman_balkans_petit_journal|gavrilo_princip/i.test(p)) {
        throw new Error(`Portrait image banned in Cinema (${ctx}): ${p}`);
      }
      lessonImgs.add(p);
    };
    checkImg(l.cover.image, `${l.lessonId}/cover`);
    const lTexts = [];
    l.beats.forEach((b, i) => {
      lTexts.push(b.text);
      allTexts.push(b.text);
      checkImg(b.image, `${l.lessonId}/b${i}`);
      if (b.midImage) checkImg(b.midImage, `${l.lessonId}/b${i}.mid`);
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci, cIdx) => checkImg(ci.src, `${l.lessonId}/b${i}.compare[${cIdx}]`));
      }
    });
    const lr = measureReadability(lTexts.join(' '));
    console.log(`   ${l.lessonId}: words=${lr.words}, avgWps=${lr.avgWps}, maxSent=${lr.maxSentWords}, RA=${lr.readingAge}`);
    if (lr.readingAge > 13.5) {
      raViolations.push(`${l.lessonId} readingAge=${lr.readingAge} (>13.5 KS3 target)`);
    }
    for (const im of lessonImgs) {
      unitUsage.set(im, (unitUsage.get(im) || 0) + 1);
    }
  }

  for (const [im, count] of unitUsage.entries()) {
    if (count > 2) {
      throw new Error(`Unit-wide image reuse > 2 lessons (${count}x): ${im}`);
    }
  }

  const ur = measureReadability(allTexts.join(' '));
  console.log(`   UNIT OVERALL: words=${ur.words}, avgWps=${ur.avgWps}, maxSent=${ur.maxSentWords}, RA=${ur.readingAge}`);
  if (raViolations.length) {
    throw new Error(`Readability target exceeded:\n  - ${raViolations.join('\n  - ')}`);
  }

  const out = {
    unitId: UNIT_ID,
    version: 3,
    lessons: LESSONS,
  };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`✅ Built ${OUT_PATH} (${LESSONS.length} lessons, ${LESSONS.reduce((s, l) => s + l.beats.length, 0)} beats).`);
}

buildCinemaDoc();
