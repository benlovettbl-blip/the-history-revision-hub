#!/usr/bin/env node
/**
 * scripts/build_post_war_britain_cinema.mjs
 *
 * Authors `data/quick_story_cinema/post_war_britain.json` (6 lessons / 60 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: Rights, Protest, and Post-War Britain (1900–Present) (`post_war_britain`)
 *   - Exact Lesson IDs matching `data/post_war_britain.json`:
 *       lesson_1 .. lesson_6
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01–l03 (lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04–l06 (lIdx 3..5)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (hard gate <= 14.5)
 *   - Multi-perspective grassroots focus: suffragettes, Duleep Singh, NHS & Vernesta Cyril,
 *     Windrush pioneers, Claudia Jones, Bristol Bus Boycott, Pacific & Greenham witnesses,
 *     Dagenham machinists, Grunwick Strikers in Saris, LGBTQ+ LGSM/Stonewall, and DAN.
 *   - Zero static portraits, zero intra-lesson b2-b7 repeats, 100% commercial-cleared visuals,
 *     Eyes-First targeted (originX, originY).
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'post_war_britain';
const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, 'data', 'quick_story_cinema', `${UNIT_ID}.json`);
const DATA_PATH = path.join(ROOT, 'data', `${UNIT_ID}.json`);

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
    const joiner = r < 100 ? ' and ' : ', ';
    return `${under1000(k)} thousand${joiner}${under1000(r)}`;
  }
  return under1000(num);
}

function yearToSpoken(yStr) {
  const y = Number(yStr);
  if (y === 1900) return 'nineteen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyPostWarBritainPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Regnal names & abbreviations BEFORE date/number expansion
  s = s
    .replace(/\bKing\s+George\s+V['’]s\b/g, 'King George the Fifth’s')
    .replace(/\bKing\s+George\s+V\b/g, 'King George the Fifth')
    .replace(/\bVE\s+Day\b/g, 'V E Day');

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Decimals & percentages
  s = s
    .replace(/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million`)
    .replace(/\b(\d+)\s*%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans, decades & possessive years (1800–1999)
  s = s
    .replace(/\b(1[89][0-9]{2})[–-](1[89][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[89][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1900s\b/g, 'nineteen hundreds')
    .replace(/\b1910s\b/g, 'nineteen tens')
    .replace(/\b1920s\b/g, 'nineteen twenties')
    .replace(/\b1930s\b/g, 'nineteen thirties')
    .replace(/\b1940s\b/g, 'nineteen forties')
    .replace(/\b1950s\b/g, 'nineteen fifties')
    .replace(/\b1960s\b/g, 'nineteen sixties')
    .replace(/\b1970s\b/g, 'nineteen seventies')
    .replace(/\b1980s\b/g, 'nineteen eighties')
    .replace(/\b1990s\b/g, 'nineteen nineties')
    .replace(/\b(1[89][0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit years (1800–1999)
  s = s.replace(/\b(1[89][0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining small numerals (1–999)
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Replace em-dashes with commas for smooth spoken phrasing
  s = s.replace(/\s*—\s*/g, ', ');

  // Consistent British pronunciation dictionary across ALL beats b0–b9
  const phonetics = [
    [/\bLGBTQ\+/g, 'L G B T Q plus'],
    [/\bNUWSS\b/g, 'N U W S S'],
    [/\bWSPU\b/g, 'W S P U'],
    [/\bNHS\b/g, 'N H S'],
    [/\bBMA\b/g, 'B M A'],
    [/\bCUKC\b/g, 'C U K C'],
    [/\bTGWU\b/g, 'T G W U'],
    [/\bCND\b/g, 'C N D'],
    [/\bROC\b/g, 'R O C'],
    [/\bRAF\b/g, 'R A F'],
    [/\bHMT\b/g, 'H M T'],
    [/\bLGSM\b/g, 'L G S M'],
    [/\bUSSR\b/g, 'U S S R'],
    [/\bUSA\b/g, 'U S A'],
    [/\bUK\b/g, 'U K'],
    [/\bDAN\b/g, 'Dan'],
    [/\bMPs\b/g, 'M P s'],
    [/\bMP\b/g, 'M P'],
    [/\bE\.\s*P\.\s*Thompson\b/g, 'E P Thompson'],

    // Proper names, places & specialist terms
    [/\bEmmeline\s+Pankhurst(['’]s)?\b/g, (_, p) => `Emmeline Pank-hurst${p || ''}`],
    [/\bPankhurst(['’]s)?\b/g, (_, p) => `Pank-hurst${p || ''}`],
    [/\bEdith\s+Garrud(['’]s)?\b/g, (_, p) => `Edith Gar-ud${p || ''}`],
    [/\bSophia\s+Duleep\s+Singh\b/g, 'Sophia Doo-leep Sing'],
    [/\bChilwell\b/g, 'Chil-well'],

    [/\bAneurin\s+Bevan(['’]s)?\b/g, (_, p) => `Ah-nye-rin Beh-van${p || ''}`],
    [/\bBevan(['’]s)?\b/g, (_, p) => `Beh-van${p || ''}`],
    [/\bBeveridge(['’]s)?\b/g, (_, p) => `Beh-ver-idge${p || ''}`],
    [/\bClement\s+Attlee(['’]s)?\b/g, (_, p) => `Clement At-lee${p || ''}`],
    [/\bAttlee(['’]s)?\b/g, (_, p) => `At-lee${p || ''}`],
    [/\bSylvia\s+Diggory\b/g, 'Sylvia Dig-or-ee'],

    [/\bEmpire\s+Windrush(['’]s)?\b/g, (_, p) => `Empire Wind-rush${p || ''}`],
    [/\bWindrush(['’]s)?\b/g, (_, p) => `Wind-rush${p || ''}`],
    [/\bVernesta\s+Camilla\s+Cyril\b/g, 'Ver-nes-ta Camilla Si-ril'],
    [/\bTilbury\b/g, 'Til-bury'],
    [/\bpardner\b/gi, 'pard-ner'],
    [/\bSt\s+Pancras\b/g, 'Saint Pank-ras'],
    [/\bNotting\s+Hill\b/g, 'Notting Hill'],
    [/\bBrixton\b/g, 'Brixton'],

    [/\bPaul\s+Stephenson(['’]s)?\b/g, (_, p) => `Paul Stee-ven-son${p || ''}`],
    [/\bStephenson(['’]s)?\b/g, (_, p) => `Stee-ven-son${p || ''}`],
    [/\bLearie\s+Constantine\b/g, 'Lee-ree Constantine'],
    [/\bRaghbir\s+Singh\b/g, 'Rag-beer Sing'],

    [/\bSui\s+Kiritome(['’]s)?\b/g, (_, p) => `Soo-ee Kir-ee-toh-may${p || ''}`],
    [/\bAldermaston\b/g, 'Al-der-mas-ton'],
    [/\bGerald\s+Holtom\b/g, 'Gerald Hole-tom'],
    [/\bGreenham\s+Common\b/g, 'Green-um Common'],
    [/\bGreenham\b/g, 'Green-um'],

    [/\bDagenham\b/g, 'Dag-en-um'],
    [/\bRose\s+Boland\b/g, 'Rose Bo-land'],
    [/\bLil\s+O['’]Callaghan\b/g, 'Lil O’Cal-a-han'],
    [/\bJayaben\s+Desai(['’]s)?\b/g, (_, p) => `Jye-ah-ben Deh-sye${p || ''}`],
    [/\bDesai(['’]s)?\b/g, (_, p) => `Deh-sye${p || ''}`],
    [/\bGrunwick(['’]s)?\b/g, (_, p) => `Grun-wick${p || ''}`],
    [/\bWillesden\b/g, 'Wills-den'],
    [/\bOrgreave\b/g, 'Or-greev'],
    [/\bScarman\b/g, 'Skar-man'],
    [/\bMacpherson\b/g, 'Mak-fer-son'],
  ];

  for (const [re, rep] of phonetics) {
    s = s.replace(re, rep);
  }

  s = s.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // Rotating Cast A/B for KS3 6-lesson unit:
  //   Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01–l03 (lIdx 0..2)
  //   Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04–l06 (lIdx 3..5)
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
            ...(b.midOriginX !== undefined ? { midOriginX: b.midOriginX, midOriginY: b.midOriginY } : {}),
            ...(b.midSourceTag ? { midSourceTag: b.midSourceTag } : {}),
            ...(b.midSourceMeta ? { midSourceMeta: b.midSourceMeta } : {}),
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
      ttsText: applyPostWarBritainPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Votes, Welfare & Windrush Britain
  // =========================================================================

  // LESSON 1: Votes for Women: Suffragists, Suffragettes & 1918
  {
    lessonId: 'lesson_1',
    num: '01',
    label: 'Votes for Women: Suffragists, Suffragettes & 1918',
    shortTitle: 'VOTES FOR WOMEN',
    cover: {
      eyebrow: 'ENQUIRY 01 • VOTES FOR WOMEN',
      title: 'Votes for Women: Suffragists, Suffragettes & 1918',
      image: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
      meta: 'Forty thousand marchers cross central London in June 1911 demanding the vote for women.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1897–1928',
        top: {
          kicker: 'THE BARRIER',
          title: 'Locked Out of Westminster',
          sub: 'All British women barred from voting for MPs',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'THE BREAKTHROUGH',
          title: 'Petitions, Protest & War Work',
          sub: 'Three forces broke the parliamentary block by 1928',
          tone: 'green',
        },
      },
      {
        type: 'clash',
        badge: 'TWO CAMPAIGNS',
        date: '1897–1903',
        top: {
          kicker: 'NUWSS • SUFFRAGISTS (1897)',
          title: 'Millicent Fawcett: Lawful',
          sub: '50,000 members used petitions, leaflets and talks',
          tone: 'blue',
        },
        pill: 'VS',
        bottom: {
          kicker: 'WSPU • SUFFRAGETTES (1903)',
          title: 'Emmeline Pankhurst: Militant',
          sub: 'Motto "Deeds, not words" led to bold disruption',
          tone: 'indigo',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'PRISON & RESISTANCE',
        date: '1905–1913',
        kicker: 'SUFFRAGETTES JAILED',
        num: '1,000',
        sub: 'Over 1,000 women entered Holloway Prison and launched hunger strikes',
        tone: 'red',
        cardTitle: 'Expanding the Fight',
        bullets: [
          'Protesters smashed windows and burned empty buildings',
          'Princess Sophia Duleep Singh joined tax boycotts',
          'WSPU awarded silver Hunger Strike Medals',
        ],
      },
      {
        type: 'pair',
        badge: 'STATE REPRESSION',
        date: '1909–1913',
        top: {
          kicker: 'IN HOLLOWAY PRISON',
          title: 'Brutal Force-Feeding',
          sub: 'Warders pushed rubber tubes into strikers’ throats',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'THE 1913 LAW',
          title: 'Cat and Mouse Act',
          sub: 'Released sick women, then re-arrested them once well',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'MILITANT PEAK',
        date: '1913',
        kicker: 'THE WSPU BODYGUARD',
        num: '30',
        sub: 'Trained women shielded wanted leaders from police raids',
        tone: 'indigo',
        actions: [
          {
            label: 'SELF-DEFENCE',
            title: 'Edith Garrud’s Jujitsu Unit',
            sub: 'Hid clubs under skirts to stop arrests at rallies',
            tone: 'blue',
          },
          {
            label: 'EPSOM DERBY',
            title: 'Emily Wilding Davison',
            sub: 'Stepped before King George V’s horse in June 1913',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'WAR & FRANCHISE',
        date: '1914–1928',
        kicker: 'WOMEN VOTED IN 1918',
        num: '8.4 Million',
        sub: 'Women aged over 30 with property won national votes in 1918',
        tone: 'green',
        cardTitle: 'Breaking Westminster’s Wall',
        bullets: [
          'Over 1.5 million women worked wartime farms and mills',
          'Chilwell "Canary Girls" packed shells despite toxic dye',
          'Equal Franchise Act 1928 gave equal votes at age 21',
        ],
      },
      {
        type: 'strip3',
        badge: 'THREE DRIVERS',
        date: '1897–1928',
        rows: [
          { kicker: 'PERSUASION', title: 'NUWSS Petitions', sub: 'Built wide backing among MPs and townspeople', tone: 'blue' },
          { kicker: 'PRESSURE', title: 'WSPU Militancy', sub: 'Kept women’s votes on daily front pages', tone: 'indigo' },
          { kicker: 'WAR WORK', title: '1914–1918 Sacrifice', sub: 'Crushed old claims women stayed out of public duty', tone: 'green' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1903–1928',
        cards: [
          { kicker: 'FOUNDED', title: 'WSPU Launched', sub: 'Pankhurst’s "Deeds, not words"', stat: '1903', tone: 'indigo' },
          { kicker: 'FIRST BREAK', title: 'Votes Over 30', sub: '8.4 million women won the vote', stat: '1918', tone: 'blue' },
          { kicker: 'EQUALITY', title: 'Equal Franchise', sub: 'Full equal vote at age 21', stat: '1928', tone: 'green' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'How did Millicent Fawcett’s NUWSS campaign differently from Emmeline Pankhurst’s WSPU?',
        opts: [
          'The NUWSS used peaceful petitions and lobbying, while the WSPU turned to militant protest',
          'The NUWSS burned railways, while the WSPU only wrote private letters',
          'Both groups refused to let women speak at public meetings',
        ],
        ans: 0,
        fb: 'Fawcett’s Suffragists trusted lawful petitions and lobbying, whereas Pankhurst’s Suffragettes used direct disruption.',
      },
      {
        q: 'Why did Parliament pass the Cat and Mouse Act in 1913?',
        opts: [
          'To grant immediate votes to all women in prison',
          'To let hunger strikers recover outside jail, then re-arrest them without deaths inside',
          'To ban women from working inside munitions factories',
        ],
        ans: 1,
        fb: 'Force-feeding shocked the public, so ministers released weak strikers temporarily and re-arrested them once stronger.',
      },
      {
        q: 'Which two laws finally granted women national votes in 1918 and equal voting age in 1928?',
        opts: [
          'The Poor Law Act 1918 and National Insurance Act 1928',
          'The Equal Pay Act 1918 and Race Relations Act 1928',
          'The Representation of the People Act 1918 and Equal Franchise Act 1928',
        ],
        ans: 2,
        fb: 'The 1918 Act gave votes to propertied women over 30, and the 1928 Equal Franchise Act lowered the age to 21.',
      },
    ],
    beats: makeBeats(0, [
      {
        label: 'Forty Thousand in London',
        image: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
        caption: 'Women’s Coronation Procession marching through central London, 17 June 1911 — Public Domain',
        sourceTag: 'LONDON • JUNE 1911',
        sourceMeta: 'Procession Archive • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 60,
        originY: 26,
        text: 'Forty thousand women marched down Whitehall in June 1911 with banners high. No British woman could vote for an MP yet.',
      },
      {
        label: 'Breaking Parliament’s Block',
        image: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
        caption: 'Peaceful marches, militant resistance and wartime service together forced MPs to yield',
        sourceTag: 'SUFFRAGE • 1897–1928',
        sourceMeta: 'Whitehall March • Public Domain',
        graphicIdx: 0,
        scale: 1.52,
        originX: 54,
        originY: 38,
        text: 'Male politicians ignored petitions for decades. How did campaigners and wartime workers finally break Westminster’s lock on the vote?',
      },
      {
        label: 'Two Rival Campaigns',
        image: '/images/age_of_revolutions/l05_banner_womens_sunday_1908.jpg',
        caption: 'Women’s Sunday demonstration arriving in Hyde Park, 21 June 1908 — London Museum / Public Domain',
        sourceTag: 'HYDE PARK • 1908',
        sourceMeta: 'London Museum • Public Domain',
        midImage: '/images/aqa_power_people/l13_banner_wspu_banners_1910.jpg',
        midCaption: 'WSPU campaigners carrying purple, white and green suffrage banners, 1910',
        midOriginX: 50,
        midOriginY: 36,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.3,
        originX: 52,
        originY: 42,
        text: 'In 1897, Millicent Fawcett’s Suffragists formed the NUWSS, trusting calm rallies and petitions. In 1903, Emmeline Pankhurst launched the militant WSPU.',
      },
      {
        label: 'Jail & Resistance',
        image: '/images/post_war_britain/pankhurst_arrest_1914.jpg',
        caption: 'Emmeline Pankhurst carried away by police outside Buckingham Palace, May 1914 — Library of Congress',
        sourceTag: 'DIRECT ACTION • 1905–14',
        sourceMeta: 'Library of Congress • Public Domain',
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.3,
        originX: 62,
        originY: 34,
        text: 'Soon over 1,000 Suffragettes entered Holloway Prison for breaking windows or burning empty huts. Meanwhile, Princess Sophia Duleep Singh backed tax boycotts.',
      },
      {
        label: 'The Cat and Mouse Act',
        image: '/images/post_war_britain/pwb_l1_b2_cat_and_mouse_poster_1913.jpg',
        caption: 'WSPU poster condemning the Cat and Mouse Act and force-feeding, 1913 — LSE Library',
        sourceTag: 'PRISON PROTEST • 1913',
        sourceMeta: 'LSE Library • Public Domain',
        midImage: '/images/post_war_britain/wspu_hunger_strike_medal.jpg',
        midCaption: 'WSPU silver Hunger Strike Medal awarded to imprisoned Suffragettes',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.28,
        originX: 48,
        originY: 44,
        text: 'Guards force-fed hunger strikers through rubber throat tubes. Public anger led to the 1913 Cat and Mouse Act, freeing then re-arresting weak prisoners.',
      },
      {
        label: 'Bodyguards & Epsom Derby',
        image: '/images/post_war_britain/suffragette_jiujitsu_punch_1910.jpg',
        caption: 'Punch cartoon showing suffragettes using jujitsu defence against police, July 1910 — Punch Archive',
        sourceTag: 'JUIJITSU & SACRIFICE',
        sourceMeta: 'Punch 1910 • Public Domain',
        midImage: '/images/post_war_britain/pwb_l1_b3_emily_davison_funeral_1913_q81834.jpg',
        midCaption: 'Emily Wilding Davison’s funeral procession through London, June 1913',
        midOriginX: 48,
        midOriginY: 42,
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.28,
        originX: 74,
        originY: 44,
        text: 'Trained in jujitsu, 30 women led by Edith Garrud guarded Emmeline Pankhurst. At the 1913 Derby, Emily Wilding Davison died under the King’s horse.',
      },
      {
        label: 'War Work & 1918 Victory',
        image: '/images/post_war_britain/canary_girls_chilwell_1917.jpg',
        caption: 'Women munitions workers painting shell cases at Chilwell factory, 1917 — Imperial War Museum',
        sourceTag: 'CHILWELL • 1917–28',
        sourceMeta: 'IWM Q 30012 • Public Domain',
        midImage: '/images/age_of_revolutions/l07_b5_equal_franchise_postcard_1928.jpg',
        midCaption: 'Postcard celebrating the Equal Franchise Act granting equal votes in 1928',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 34,
        originY: 36,
        text: 'In wartime, over 1.5 million women worked farms and Chilwell shell mills. The 1918 law gave votes to 8.4 million women aged over 30.',
      },
      {
        label: 'Three Combined Forces',
        image: '/images/post_war_britain/museum/pwb_museum_01_wspu_rosette_1913.jpg',
        caption: 'Original WSPU rosette in purple, white and green — Museum Heritage Collection',
        sourceTag: 'ARTEFACT • 1913',
        sourceMeta: 'WSPU Rosette • Public Domain',
        compareImages: [
          { src: '/images/age_of_revolutions/l05_banner_womens_sunday_1908.jpg', label: '1908 RALLY', sub: 'Peaceful mass support', tone: 'blue' },
          { src: '/images/post_war_britain/pankhurst_arrest_1914.jpg', label: '1914 MILITANCY', sub: 'Relentless headlines', tone: 'indigo' },
          { src: '/images/post_war_britain/canary_girls_chilwell_1917.jpg', label: '1917 WAR WORK', sub: 'Canary Girls at Chilwell', tone: 'green' },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'No single tactic won alone. Peaceful lobbying, militant sacrifice, and wartime factory labour together made refusal impossible. Equal votes arrived in 1928.',
      },
      {
        label: 'Wait for Full Equality',
        image: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
        caption: 'Young munition workers waited another decade until the 1928 Equal Franchise Act',
        sourceTag: 'SYNTHESIS • 1918–28',
        sourceMeta: 'Procession Archive • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 44,
        isPullBack: true,
        text: 'Even in 1918, younger working-class women stayed shut out of polling booths. Ten more years of campaigning finally won equality at 21.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
        caption: '1903 WSPU founded • 1918 Votes Over 30 • 1928 Equal Franchise Act',
        sourceTag: 'TAKEAWAY • LESSON 01',
        sourceMeta: 'Next: Welfare State & NHS',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 44,
        isPullBack: true,
        text: 'Keep these dates clear: 1903 launched the WSPU. Then 1918 brought votes over 30, and 1928 won equal votes at 21.',
      },
    ]),
  },

  // LESSON 2: 1945: Building the Welfare State & The NHS
  {
    lessonId: 'lesson_2',
    num: '02',
    label: '1945: Building the Welfare State & The NHS',
    shortTitle: 'WELFARE STATE & NHS',
    cover: {
      eyebrow: 'ENQUIRY 02 • THE WELFARE STATE',
      title: '1945: Building the Welfare State & The NHS',
      image: '/images/bevan_first_day_nhs_1948.jpg',
      meta: 'Health Minister Aneurin Bevan meets 13-year-old patient Sylvia Diggory as the NHS opens on 5 July 1948.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'WAR TO WELFARE',
        date: '1939–1948',
        top: {
          kicker: 'BEFORE 1948',
          title: 'Fees & Poor Law Fear',
          sub: 'Families paid doctor bills or faced old workhouses',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: '5 JULY 1948',
          title: 'Free Care for Everyone',
          sub: 'National Health Service free at the point of use',
          tone: 'green',
        },
      },
      {
        type: 'pair',
        badge: 'WARTIME SHOCK',
        date: '1939–1945',
        top: {
          kicker: 'OPERATION PIED PIPER',
          title: '1.5 Million Evacuated',
          sub: 'Rural hosts saw city poverty, lice and rickets up close',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'SHARED SACRIFICE',
          title: 'Blitz & Ration Solidarity',
          sub: 'Cross-class unity grew in air-raid shelters',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'THE BLUEPRINT',
        date: 'DECEMBER 1942',
        kicker: 'COPIES SOLD IN WEEKS',
        num: '630,000',
        sub: 'Sir William Beveridge’s plan to slay 5 Giant Evils',
        tone: 'blue',
        cardTitle: 'Beveridge’s Five Giants',
        bullets: [
          'Slay Want, Disease, Ignorance, Squalor and Idleness',
          'Weekly shared insurance funded cradle-to-grave aid',
          'Promised pensions, sick pay and family support',
        ],
      },
      {
        type: 'pair',
        badge: '1945 LANDSLIDE',
        date: 'JULY 1945',
        top: {
          kicker: '1930S MEMORY',
          title: 'Dole Queues & Jarrow',
          sub: 'Voters feared slipping back into slump and hunger',
          tone: 'slate',
        },
        connector: '→',
        bottom: {
          kicker: 'CLEMENT ATTLEE',
          title: 'Labour’s 146-Seat Win',
          sub: '"Let Us Face the Future" pledged a Welfare State',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'NATIONAL HEALTH SERVICE',
        date: '5 JULY 1948',
        kicker: 'BEVAN WINS DOCTORS ROUND',
        num: '1948',
        sub: 'Aneurin Bevan opened the NHS at Park Hospital, Manchester',
        tone: 'green',
        actions: [
          {
            label: 'BMA DOUBTS',
            title: 'Doctors Threatened Strike',
            sub: 'Consultants feared losing private patient fees',
            tone: 'red',
          },
          {
            label: 'BEVAN’S DEAL',
            title: 'Allowed Paid Private Beds',
            sub: 'Said he "stuffed their mouths with gold" to launch free care',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'CRADLE TO GRAVE',
        date: '1946–1948',
        kicker: 'SAFETY NET ACTS PASSED',
        num: '1948',
        sub: 'Workhouses shut while Caribbean staff joined struggling NHS wards',
        tone: 'indigo',
        cardTitle: 'Care & Staff Shortages',
        bullets: [
          '1946 & 1948 Acts ended Poor Law workhouses for good',
          'Free glasses, teeth and hospitals saw huge demand',
          'Midwives like Vernesta Camilla Cyril answered recruitment calls',
        ],
      },
      {
        type: 'strip3',
        badge: 'BUILDING THE SAFETY NET',
        date: '1942–1948',
        rows: [
          { kicker: 'EXPOSURE', title: 'Wartime Unity', sub: 'Evacuation and Blitz made poverty impossible to ignore', tone: 'gold' },
          { kicker: 'PLAN', title: '1942 Beveridge Report', sub: 'Mapped shared social security from cradle to grave', tone: 'blue' },
          { kicker: 'ACTION', title: 'Attlee & Bevan (1945–48)', sub: 'Replaced Victorian charity with legal rights for all', tone: 'green' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1942–1948',
        cards: [
          { kicker: 'THE PLAN', title: 'Beveridge Report', sub: 'Sold 630,000 copies against 5 Giants', stat: '1942', tone: 'blue' },
          { kicker: 'MANDATE', title: 'Labour Landslide', sub: 'Attlee beat Churchill by 146 seats', stat: '1945', tone: 'red' },
          { kicker: 'NHS OPENS', title: 'Free Healthcare', sub: '5 July 1948 ended doctor-fee fear', stat: '1948', tone: 'green' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'Which five "Giant Evils" did William Beveridge’s 1942 report urge Britain to defeat?',
        opts: [
          'Debt, Taxation, Tariffs, Crowding and Strikes',
          'Want, Disease, Ignorance, Squalor and Idleness',
          'Coal, Rail, Gas, Steel and Farming shortages',
        ],
        ans: 1,
        fb: 'Beveridge targeted Want, Disease, Ignorance, Squalor and Idleness using weekly shared national insurance.',
      },
      {
        q: 'Why did voters give Clement Attlee’s Labour Party a 146-seat landslide in July 1945?',
        opts: [
          'Voters feared returning to 1930s unemployment and backed Labour’s Welfare State plan',
          'Britain had already created the NHS during the First World War',
          'Winston Churchill refused to stand as an MP in 1945',
        ],
        ans: 0,
        fb: 'People admired Churchill in wartime, yet remembered 1930s dole queues and voted for Labour’s fairer post-war pledge.',
      },
      {
        q: 'How did Health Minister Aneurin Bevan overcome opposition from hospital doctors to launch the NHS in 1948?',
        opts: [
          'He closed every hospital outside London',
          'He allowed senior consultants to keep paid private beds alongside free NHS care',
          'He required every patient to buy private health stamps first',
        ],
        ans: 1,
        fb: 'Allowing consultants paid private beds inside hospitals persuaded hesitant doctors to join the new free service.',
      },
    ],
    beats: makeBeats(1, [
      {
        label: 'Park Hospital, 5 July 1948',
        image: '/images/bevan_first_day_nhs_1948.jpg',
        caption: 'Aneurin Bevan visits 13-year-old Sylvia Diggory on the first day of the NHS, 5 July 1948 — UK Parliament / Public Domain',
        sourceTag: 'MANCHESTER • 5 JULY 1948',
        sourceMeta: 'NHS Opening • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 24,
        originY: 52,
        text: 'On 5 July 1948, 13-year-old Sylvia Diggory shook hands with Health Minister Aneurin Bevan in Manchester. Hospital beds finally cost nothing.',
      },
      {
        label: 'From Fees to Rights',
        image: '/images/bevan_first_day_nhs_1948.jpg',
        caption: 'Before 1948, ordinary families feared medical bills or losing wages through sickness',
        sourceTag: 'WELFARE • 1939–1948',
        sourceMeta: 'Park Hospital • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 44,
        originY: 44,
        text: 'Before the war, families paid fees out of meagre wages whenever children fell sick. How did Britain replace private bills with free care?',
      },
      {
        label: 'Evacuation & Rationing',
        image: '/images/post_war_britain/pwb_l2_b0_evacuees_devon_1941_d3106.jpg',
        caption: 'City evacuees sharing lunch in Devon countryside, 1941 — Imperial War Museum',
        sourceTag: 'WARTIME UNITY • 1939–45',
        sourceMeta: 'IWM D 3106 • Crown Copyright Pre-1976',
        midImage: '/images/post_war_britain/museum/pwb_museum_02_ration_clothing_books_1942.jpg',
        midCaption: 'Wartime ration books used across Britain to divide scarce food and clothes fairly',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.28,
        originX: 52,
        originY: 42,
        text: 'Sending 1.5 million evacuees to country villages exposed harsh city poverty and rickets. Meanwhile, shared Blitz shelters and rations built wartime solidarity.',
      },
      {
        label: 'The 1942 Beveridge Report',
        image: '/images/aqa_health_people/l15_b5_beveridge_report_1942.jpg',
        caption: 'Cover of Social Insurance and Allied Services by William Beveridge, December 1942 — Crown Copyright Pre-1976',
        sourceTag: 'BEVERIDGE • DEC 1942',
        sourceMeta: 'HMSO 1942 • Public Domain',
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.3,
        originX: 48,
        originY: 40,
        text: 'In December 1942, Sir William Beveridge’s Welfare plan sold 630,000 copies. He urged Britain to slay 5 giants: Want, Disease, Ignorance, Squalor, Idleness.',
      },
      {
        label: 'Attlee’s 1945 Landslide',
        image: '/images/post_war_britain/pwb_l2_b2_jarrow_marchers_1936.jpg',
        caption: 'Unemployed Jarrow shipbuilders marching to London against 1930s poverty, 1936 — Public Domain',
        sourceTag: '1936 TO 1945 ELECTION',
        sourceMeta: 'Jarrow & Whitehall • Public Domain',
        midImage: '/images/upgraded/ks3-modern/pwb_l2_banner_ve_day_whitehall_1945.jpg',
        midCaption: 'Crowds pack Whitehall on VE Day in May 1945 before Britain’s general election',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.28,
        originX: 50,
        originY: 44,
        text: 'Voters thanked Churchill for victory, yet feared returning to 1930s dole queues. In July 1945, Clement Attlee’s Labour Party won a 146-seat landslide.',
      },
      {
        label: 'Shuttling Out Workhouses',
        image: '/images/post_war_britain/pwb_l2_b3_marylebone_workhouse_queue_wellcome.jpg',
        caption: 'Queue of destitute families outside Marylebone workhouse before the Welfare State — Public Domain',
        sourceTag: 'END OF WORKHOUSES • 1948',
        sourceMeta: 'Archive Illustration • Public Domain',
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.3,
        originX: 52,
        originY: 56,
        text: 'Attlee passed the 1946 and 1948 Welfare laws to shut grim Poor Law workhouses. Still, British Medical Association doctors fought Bevan’s 1948 health plan.',
      },
      {
        label: 'Free Spectacles & New Staff',
        image: '/images/aqa_health_people/l16_s1_bevan_speaking_1949.jpg',
        caption: 'Health Minister Aneurin Bevan addressing crowds on the Welfare State, 1949 — Public Domain',
        sourceTag: 'NHS LAUNCH • 1948–49',
        sourceMeta: 'Archival Photograph • Public Domain',
        midImage: '/images/post_war_britain/nhs_spectacles_wellcome.jpg',
        midCaption: 'NHS round wire-frame spectacles issued free of charge to working families',
        midOriginX: 50,
        midOriginY: 50,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 38,
        originY: 42,
        text: 'Bevan kept peace by letting doctors retain paid private beds. Soon patients queued for free glasses. Midwives like Vernesta Camilla Cyril answered hospital calls.',
      },
      {
        label: 'Leaflets to Every Door',
        image: '/images/aqa_health_people/l16_b2_nhs_household_leaflet_1948.jpg',
        caption: 'Official 1948 Ministry of Health leaflet posted to every British household explaining the NHS — OGL',
        sourceTag: 'PUBLIC RIGHT • 1948',
        sourceMeta: 'Ministry of Health • Crown Copyright',
        compareImages: [
          { src: '/images/post_war_britain/pwb_l2_b0_evacuees_devon_1941_d3106.jpg', label: '1941 EVACUEES', sub: 'Exposed urban poverty', tone: 'gold' },
          { src: '/images/aqa_health_people/l15_b5_beveridge_report_1942.jpg', label: '1942 REPORT', sub: 'Beveridge’s 5 Giants', tone: 'blue' },
          { src: '/images/post_war_britain/nhs_spectacles_wellcome.jpg', label: '1948 GLASSES', sub: 'Free at point of use', tone: 'green' },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 46,
        text: 'Leaflets dropped through every letterbox promising doctors and hospitals without charge. Legal security replaced charity across Britain.',
      },
      {
        label: 'A Commonwealth Lifeline',
        image: '/images/bevan_first_day_nhs_1948.jpg',
        caption: 'Rising patient numbers pushed the young NHS to recruit nurses across the Caribbean and Commonwealth',
        sourceTag: 'SYNTHESIS • 1948',
        sourceMeta: 'NHS Opening • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 30,
        originY: 48,
        isPullBack: true,
        text: 'Demand for free care grew faster than British training colleges could match. Hospitals and buses soon looked across the Commonwealth for help.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/bevan_first_day_nhs_1948.jpg',
        caption: '1942 Beveridge Report • 1945 Labour Win • 5 July 1948 NHS Opens',
        sourceTag: 'TAKEAWAY • LESSON 02',
        sourceMeta: 'Next: Empire Windrush',
        graphicIdx: 7,
        scale: 1,
        originX: 30,
        originY: 48,
        isPullBack: true,
        text: 'Hold these three anchors: 1942 brought the Beveridge Report. Then 1945 gave Attlee power, and 5 July 1948 opened the NHS.',
      },
    ]),
  },

  // LESSON 3: The Empire Windrush & Caribbean Pioneers (1948–1959)
  {
    lessonId: 'lesson_3',
    num: '03',
    label: 'The Empire Windrush & Caribbean Pioneers (1948–1959)',
    shortTitle: 'EMPIRE WINDRUSH',
    cover: {
      eyebrow: 'ENQUIRY 03 • CARIBBEAN PIONEERS',
      title: 'The Empire Windrush & Caribbean Pioneers (1948–1959)',
      image: '/images/empire_windrush_1948.jpg',
      meta: 'HMT Empire Windrush sails up the Thames toward Tilbury Docks on 22 June 1948.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1948–1959',
        top: {
          kicker: 'THE ARRIVAL',
          title: 'Invited Citizens Arrive',
          sub: 'Caribbean workers stepped forward to rebuild Britain',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: 'THE CHALLENGE',
          title: 'Racism Met With Resilience',
          sub: 'Fought housing bars and riots with mutual aid and Carnival',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'POST-WAR REBUILD',
        date: '1945–1955',
        top: {
          kicker: 'LABOUR SHORTAGE',
          title: 'Gaps in Buses & Wards',
          sub: 'Blitz destruction left hospitals and rail short of workers',
          tone: 'slate',
        },
        connector: '→',
        bottom: {
          kicker: 'COMMONWEALTH RECRUITMENT',
          title: 'Workers Answered the Call',
          sub: 'Caribbean nurses and mechanics sailed to help Britain',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'BRITISH CITIZENSHIP',
        date: 'JULY 1948',
        kicker: 'SHARED PASSPORT RIGHTS',
        num: '800 Million',
        sub: 'Empire and Commonwealth citizens held CUKC rights to live and work in Britain',
        tone: 'blue',
        cardTitle: 'British Nationality Act 1948',
        bullets: [
          'Caribbean school pupils learned British history and held British passports',
          'CUKC law allowed arrivals to work and vote at once',
          'Passengers stepped ashore as equal British citizens',
        ],
      },
      {
        type: 'pair',
        badge: 'THE 1948 VOYAGE',
        date: 'MAY – JUNE 1948',
        top: {
          kicker: '8,000-MILE CROSSING',
          title: '1,027 Aboard Windrush',
          sub: 'Called at Kingston, Mexico, Havana and Bermuda',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'HOUSING BARS',
          title: 'Pardner Savings Clubs',
          sub: 'Pooled weekly wages when banks refused Black loans',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: '1958 VIOLENCE',
        date: 'AUGUST 1958',
        top: {
          kicker: 'NOTTING HILL RIOTS',
          title: 'White Mobs Attacked Homes',
          sub: 'Teddy Boys hurled petrol bombs across West London streets',
          tone: 'red',
        },
        pill: 'VS',
        bottom: {
          kicker: 'UNFAIR POLICING',
          title: 'Resisting Families Arrested',
          sub: 'Britain still lacked laws banning racial attacks or bars',
          tone: 'slate',
        },
      },
      {
        type: 'hero_actions',
        badge: 'PRIDE OVER FEAR',
        date: '1958–1959',
        kicker: 'INDOOR CARNIVAL BORN',
        num: '1959',
        sub: 'Claudia Jones turned Notting Hill fear into Caribbean pride',
        tone: 'indigo',
        actions: [
          {
            label: 'VOICE OF PROTEST',
            title: 'West Indian Gazette',
            sub: 'Brixton newspaper founded by Claudia Jones in 1958',
            tone: 'blue',
          },
          {
            label: 'ST PANCRAS HALL',
            title: '1959 Caribbean Carnival',
            sub: 'Planted the seed for Notting Hill Carnival’s street joy',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'CARIBBEAN PIONEERS',
        date: '1948–1959',
        rows: [
          { kicker: 'RECONSTRUCTION', title: 'Kept Services Running', sub: 'Nurses, drivers and builders rebuilt bombed cities', tone: 'green' },
          { kicker: 'MUTUAL AID', title: 'Pardner Savings', sub: 'Shared community pots bought family homes in cash', tone: 'gold' },
          { kicker: 'CULTURE', title: 'Steel Pan & Carnival', sub: 'Transformed British music, food and street life', tone: 'indigo' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1948–1959',
        cards: [
          { kicker: 'TILBURY DOCKS', title: 'HMT Empire Windrush', sub: '1,027 passengers sailed to Tilbury', stat: '1,027', tone: 'blue' },
          { kicker: 'EQUAL STATUS', title: 'Nationality Act', sub: 'Citizens of the UK and Colonies', stat: '1948', tone: 'green' },
          { kicker: 'CARNIVAL', title: 'Claudia Jones', sub: 'First Caribbean Carnival in London', stat: '1959', tone: 'gold' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'What legal status did the British Nationality Act 1948 give people from Jamaica, Trinidad and Barbados?',
        opts: [
          'Temporary foreign guest permits valid for six months',
          'Equal Citizen of the UK and Colonies rights to enter, live, work and vote in Britain',
          'Permission to work on ships only without living ashore',
        ],
        ans: 1,
        fb: 'The 1948 Nationality Act created one CUKC status, giving 800 million Commonwealth people legal rights as British citizens.',
      },
      {
        q: 'How did Caribbean newcomers overcome high-street banks refusing them mortgages in the 1950s?',
        opts: [
          'They formed community pardner savings clubs, pooling weekly wages to buy homes in cash',
          'Landlords gave empty houses away without rent',
          'Local councils immediately banned window-card colour bars in 1949',
        ],
        ans: 0,
        fb: 'Trusted pardner clubs let neighbours pool weekly earnings so each household could buy a home step by step.',
      },
      {
        q: 'How did activist Claudia Jones respond after the August 1958 Notting Hill race riots?',
        opts: [
          'She ordered Caribbean residents to stop working on London buses',
          'She launched the West Indian Gazette and staged a joyful indoor Caribbean Carnival in 1959',
          'She wrote Britain’s first Race Relations Act in 1958',
        ],
        ans: 1,
        fb: 'Claudia Jones answered fear with pride through her Brixton newspaper and the 1959 St Pancras Town Hall carnival.',
      },
    ],
    beats: makeBeats(2, [
      {
        label: 'Docking at Tilbury',
        image: '/images/empire_windrush_1948.jpg',
        caption: 'HMT Empire Windrush arriving at Tilbury Docks, Essex, 22 June 1948 — Imperial War Museum',
        sourceTag: 'TILBURY • 22 JUNE 1948',
        sourceMeta: 'IWM Archive • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 66,
        originY: 62,
        text: 'On 22 June 1948, HMT Empire Windrush docked at Tilbury in Essex. Returning airman Sam King and calypso star Lord Kitchener led Caribbean newcomers ashore.',
      },
      {
        label: 'Citizens Answering a Call',
        image: '/images/empire_windrush_1948.jpg',
        caption: 'Caribbean British citizens crossed the Atlantic to rebuild Britain after World War Two',
        sourceTag: 'PIONEERS • 1948–59',
        sourceMeta: 'Tilbury Docks • Public Domain',
        graphicIdx: 0,
        scale: 1.52,
        originX: 52,
        originY: 48,
        text: 'Caribbean families arrived with British passports and high hopes. How did they help rebuild post-war Britain while facing sudden racism?',
      },
      {
        label: 'Rebuilding Bombed Britain',
        image: '/images/post_war_britain/pwb_l3_b0_london_blitz_damage_hu36188.jpg',
        caption: 'Blitz bomb devastation across central London streets awaiting post-war repair — IWM',
        sourceTag: 'LABOUR CALL • 1948–56',
        sourceMeta: 'IWM HU 36188 • Public Domain',
        midImage: '/images/migrants_britain/l14_b1_london_transport_putney_garage_1966.jpg',
        midCaption: 'London Transport bus crews including Caribbean staff at Putney Garage',
        midOriginX: 46,
        midOriginY: 42,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.3,
        originX: 44,
        originY: 52,
        text: 'Bombed cities desperately needed builders, railway staff, bus crews, and NHS nurses. Recruitment offices advertised jobs across Barbados and Jamaica.',
      },
      {
        label: 'Passports & Equal Rights',
        image: '/images/post_war_britain/museum/pwb_museum_03_british_passport_1945.jpg',
        caption: 'British Empire passport carried by citizens across the Commonwealth — Archive Object',
        sourceTag: 'NATIONALITY ACT • 1948',
        sourceMeta: 'Archive Passport • Public Domain',
        midImage: '/images/post_war_britain/windrush_passenger_manifest_1948.jpg',
        midCaption: 'Official 1948 passenger list from Tilbury recording Windrush arrivals',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.28,
        originX: 50,
        originY: 48,
        text: 'The 1948 Nationality Act made 800 million people Citizens of the UK and Colonies. Arrivals could live, work, and vote immediately as British citizens.',
      },
      {
        label: 'Eight Thousand Miles & Pardner Clubs',
        image: '/images/post_war_britain/maps/ks3_pwb_map_l3_empire_windrush_voyage_1948.svg',
        caption: 'Route map of HMT Empire Windrush from Trinidad and Kingston to Tilbury Docks, 1948 — Hub Cartography',
        sourceTag: 'ATLANTIC VOYAGE • 1948',
        sourceMeta: 'Hub Natural Earth Cartography',
        graphicIdx: 3,
        scale: 1.12,
        driftScale: 1.24,
        originX: 48,
        originY: 48,
        text: 'HMT Empire Windrush carried 1,027 passengers across the Atlantic, including 492 from the Caribbean. Facing hostile landlords and banks, neighbours built pardner savings clubs.',
      },
      {
        label: 'The 1958 Notting Hill Riots',
        image: '/images/migrants_britain/l17_b1_colville_terrace_notting_hill.jpg',
        caption: 'Colville Terrace in Notting Hill, West London, heart of early Caribbean community life — Archive',
        sourceTag: 'NOTTING HILL • AUG 1958',
        sourceMeta: 'West London Archive • Public Domain',
        midImage: '/images/upgraded/ks3-modern/pwb_l3_banner_windrush_square_brixton.jpg',
        midCaption: 'Windrush Square in Brixton, named in honour of Caribbean pioneers',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.3,
        originX: 50,
        originY: 50,
        text: 'Door signs snarled: "No Blacks, No Dogs, No Irish". In August 1958, Teddy Boy mobs attacked homes in Notting Hill while police failed victims.',
      },
      {
        label: 'Claudia Jones & Carnival',
        image: '/images/migrants_britain/l20_b1_claudia_jones_plaque_w11.jpg',
        caption: 'Memorial plaque in Notting Hill honouring Claudia Jones, mother of Caribbean Carnival — Archive',
        sourceTag: 'CLAUDE JONES • 1959',
        sourceMeta: 'W11 Heritage Plaque • CC BY-SA',
        midImage: '/images/migrants_britain/l20_banner_notting_hill_carnival_1989.jpg',
        midCaption: 'Vibrant Notting Hill Carnival masqueraders celebrating Caribbean culture in West London',
        midOriginX: 48,
        midOriginY: 44,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 38,
        originY: 54,
        text: 'Trinidad-born journalist Claudia Jones hit back with her Brixton paper, the West Indian Gazette. In January 1959, she staged an indoor Caribbean Carnival.',
      },
      {
        label: 'Steel Pan & Community Pride',
        image: '/images/migrants_britain/l18_b4_steel_pan_band_notting_hill.jpg',
        caption: 'Steel pan musicians playing down the street at Notting Hill Carnival — Wikimedia Commons',
        sourceTag: 'CULTURAL SHIFT • 1959',
        sourceMeta: 'London Street Archive • CC BY-SA',
        compareImages: [
          { src: '/images/post_war_britain/windrush_passenger_manifest_1948.jpg', label: '1948 LIST', sub: '1,027 passengers sailed', tone: 'blue' },
          { src: '/images/migrants_britain/l17_b1_colville_terrace_notting_hill.jpg', label: 'PARDNER HOMES', sub: 'Community savings clubs', tone: 'gold' },
          { src: '/images/migrants_britain/l20_banner_notting_hill_carnival_1989.jpg', label: '1959 CARNIVAL', sub: 'Pride beat street fear', tone: 'indigo' },
        ],
        graphicIdx: 6,
        scale: 1.14,
        originX: 48,
        originY: 46,
        text: 'Steel bands, shared savings, and hard hospital shifts transformed everyday British life. Yet by 1959, British law still allowed open racial bans.',
      },
      {
        label: 'A Law Yet Unwritten',
        image: '/images/empire_windrush_1948.jpg',
        caption: 'Without anti-racism laws, shopkeepers and employers could still turn away Black citizens',
        sourceTag: 'SYNTHESIS • 1948–59',
        sourceMeta: 'Tilbury Archive • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Legal citizenship on paper could not stop racist signs in windows or depots. Soon civil rights activists in Bristol forced Westminster to change the law.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/empire_windrush_1948.jpg',
        caption: '1,027 Windrush Passengers • 1948 Nationality Act • 1959 Carnival Born',
        sourceTag: 'TAKEAWAY • LESSON 03',
        sourceMeta: 'Next: Bristol Bus Boycott',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Keep these facts clear: Windrush carried 1,027 passengers in 1948. The 1948 Act gave passports, and Claudia Jones launched Carnival in 1959.',
      },
    ]),
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..5) — Civil Rights, Nuclear Fear & Modern Equality
  // =========================================================================

  // LESSON 4: The 1963 Bristol Bus Boycott & Race Relations Laws
  {
    lessonId: 'lesson_4',
    num: '04',
    label: 'The 1963 Bristol Bus Boycott & Race Relations Laws',
    shortTitle: 'BRISTOL BUS BOYCOTT',
    cover: {
      eyebrow: 'ENQUIRY 04 • CIVIL RIGHTS IN BRITAIN',
      title: 'The 1963 Bristol Bus Boycott & Race Relations Laws',
      image: '/images/upgraded/ks3-modern/pwb_l4_banner_bristol_omnibus_1960s.jpg',
      meta: 'Bristol Omnibus Company buses run through the city in the 1960s when a colour bar blocked Black and Asian crews.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1963–1968',
        top: {
          kicker: 'APRIL 1963 BAR',
          title: 'Bus Crews Shut Out',
          sub: 'Managers refused to employ Black or Asian conductors',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'THE BREAKTHROUGH',
          title: 'Boycott Changed British Law',
          sub: 'Four-month protest drove the 1965 Race Relations Act',
          tone: 'green',
        },
      },
      {
        type: 'pair',
        badge: 'THE COLOUR BAR',
        date: 'EARLY 1963',
        top: {
          kicker: '200 STAFF SHORT',
          title: 'Late Buses in the Rain',
          sub: 'State-owned company needed drivers and conductors',
          tone: 'slate',
        },
        connector: '→',
        bottom: {
          kicker: 'PATEY & TGWU',
          title: 'Refused Non-White Crews',
          sub: 'Allowed floor cleaning only while white crews threatened strikes',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'EXPOSING THE BAN',
        date: 'APRIL 1963',
        kicker: 'BRISTOL BOYCOTT LAUNCHED',
        num: '1963',
        sub: 'Paul Stephenson and Guy Bailey proved the colour bar in print',
        tone: 'blue',
        actions: [
          {
            label: 'THE INTERVIEW TEST',
            title: 'Guy Bailey Rejected',
            sub: 'Interview cancelled once boss heard Bailey was West Indian',
            tone: 'gold',
          },
          {
            label: '30 APRIL CALL',
            title: 'West Indian Development Council',
            sub: 'Paul Stephenson, Roy Hackett, Owen Henry and Audley Evans led the strike',
            tone: 'indigo',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'UNITED SOLIDARITY',
        date: 'MAY – AUG 1963',
        top: {
          kicker: 'EMPTY BUSES',
          title: '3,000 Boycotters Walked',
          sub: 'Bristol’s Caribbean community and white allies stayed off',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'NATIONAL BACKING',
          title: 'Students & Leaders Marched',
          sub: 'Learie Constantine, Tony Benn and Harold Wilson backed protesters',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'DAY OF VICTORY',
        date: '28 AUGUST 1963',
        kicker: 'BOYCOTT ENDED THE BAN',
        num: '4 Months',
        sub: 'Bus crews voted to scrap the colour bar as empty routes bit hard',
        tone: 'green',
        cardTitle: 'New Conductors Step Aboard',
        bullets: [
          'Victory fell the same day as Martin Luther King’s Washington speech',
          'Sikh graduate Raghbir Singh became first non-white conductor',
          'Jamaican-born Norman Samuels soon followed on Bristol routes',
        ],
      },
      {
        type: 'strip3',
        badge: 'FROM BUS STOPS TO STATUTES',
        date: '1965–1968',
        rows: [
          { kicker: 'GAP EXPOSED', title: 'Bias Was Still Legal', sub: 'Pubs, landlords and bosses could still ban Black Britons', tone: 'gold' },
          { kicker: '1965 ACT', title: 'Race Relations Act 1965', sub: 'Outlawed racial discrimination in British public places', tone: 'blue' },
          { kicker: '1968 EXPANSION', title: 'Jobs & Housing Protected', sub: 'Extended legal protection to employment and homes', tone: 'green' },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'FIRST STATUTE',
        date: 'NOVEMBER 1965',
        kicker: 'RACE RELATIONS ACT PASSED',
        num: '1965',
        sub: 'Wilson’s government made public-place racism unlawful across Britain',
        tone: 'indigo',
        cardTitle: 'How Local Protest Worked',
        bullets: [
          'Clear test evidence proved discrimination beyond doubt',
          'Lost fares hit company profits within weeks',
          'Broad coalitions drew parliamentarians onto the campaign side',
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1963–1968',
        cards: [
          { kicker: 'THE BOYCOTT', title: 'Test & Protest', sub: '30 April boycott exposed bus bar', stat: '1963', tone: 'blue' },
          { kicker: 'SOLIDARITY', title: 'Walkers United', sub: '3,000 Black Britons & allies walked', stat: '3,000', tone: 'gold' },
          { kicker: 'NEW LAW', title: 'Race Relations Act', sub: 'Banned racism in public venues', stat: '1965', tone: 'green' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'How did youth worker Paul Stephenson prove the Bristol Omnibus Company’s colour bar in April 1963?',
        opts: [
          'By sending 18-year-old Guy Bailey for an interview that was cancelled once his West Indian background was mentioned',
          'By stopping all trains between London and Bristol',
          'By stealing private payroll lists from the Town Hall',
        ],
        ans: 0,
        fb: 'Guy Bailey won an interview by letter, then saw it cancelled immediately after Stephenson told managers Bailey was West Indian.',
      },
      {
        q: 'Who became Bristol’s first non-white bus conductor right after the colour bar ended on 28 August 1963?',
        opts: [
          'Aldwyn Roberts',
          'Raghbir Singh',
          'Clement Attlee',
        ],
        ans: 1,
        fb: 'Sikh graduate Raghbir Singh became Bristol’s first non-white conductor days later, joined soon by Norman Samuels.',
      },
      {
        q: 'Why was the Bristol Bus Boycott a national turning point as well as a local win?',
        opts: [
          'It ended all British trade unions permanently',
          'It created Britain’s first National Health Service',
          'It built political backing for the Race Relations Acts of 1965 and 1968',
        ],
        ans: 2,
        fb: 'National publicity persuaded Harold Wilson’s Labour government to pass Britain’s first laws against racial discrimination.',
      },
    ],
    beats: makeBeats(3, [
      {
        label: 'A Cancelled Interview',
        image: '/images/upgraded/ks3-modern/pwb_l4_banner_bristol_omnibus_1960s.jpg',
        caption: 'Bristol Omnibus Company double-decker buses running through central Bristol, 1960s — Archive',
        sourceTag: 'BRISTOL • APRIL 1963',
        sourceMeta: 'Transport Archive • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 32,
        originY: 34,
        text: 'One phone call in April 1963 cancelled 18-year-old Guy Bailey’s job interview for a bus conductor post. Bristol buses barred Black and Asian crews.',
      },
      {
        label: 'How Bus Riders Changed the Law',
        image: '/images/upgraded/ks3-modern/pwb_l4_banner_bristol_omnibus_1960s.jpg',
        caption: 'Peaceful action in one city soon reached Parliament in Westminster',
        sourceTag: 'CIVIL RIGHTS • 1963–68',
        sourceMeta: 'Bristol Street • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 48,
        originY: 42,
        text: 'No British law stopped employers refusing workers because of their skin colour. How did one city’s bus boycott force Parliament to act?',
      },
      {
        label: 'Two Hundred Empty Seats',
        image: '/images/post_war_britain/museum/pwb_museum_04_bristol_omnibus_ticket_1960.jpg',
        caption: 'Original Bristol Omnibus Company paper fare ticket from the early 1960s — Heritage Object',
        sourceTag: 'COLOUR BAR • 1963',
        sourceMeta: 'Bristol Fare Ticket • Public Domain',
        midImage: '/images/migrants_britain/l15_b1_grosvenor_road_st_pauls_bristol.jpg',
        midCaption: 'Grosvenor Road in St Pauls, Bristol, home to the city’s Caribbean community',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.28,
        originX: 50,
        originY: 48,
        text: 'Bristol’s bus company stood short of 200 staff, yet manager Ian Patey backed a colour bar. White union crews warned of strikes over overtime pay.',
      },
      {
        label: 'Paul Stephenson’s Test',
        image: '/images/post_war_britain/pwb_l4_b1_bristol_omnibus_bus_1257.jpg',
        caption: 'Preserved Bristol Omnibus Company double-decker bus No. 1257 — Transport Heritage Collection',
        sourceTag: 'APRIL 1963 TEST',
        sourceMeta: 'Bristol Archive • CC BY-SA',
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.3,
        originX: 56,
        originY: 44,
        text: 'Youth worker Paul Stephenson exposed the lie using Guy Bailey’s rejected interview. On 30 April 1963, Stephenson, Roy Hackett, Owen Henry and Audley Evans called a boycott.',
      },
      {
        label: 'Three Thousand Walkers',
        image: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
        caption: 'Bristol University students marching through the city in support of the bus boycott, May 1963 — Archive',
        sourceTag: 'SOLIDARITY • MAY 1963',
        sourceMeta: 'Student March • Wikimedia Commons',
        midImage: '/images/post_war_britain/pwb_l4_b3_bristol_buses_wills_memorial.jpg',
        midCaption: 'Bristol buses passing Wills Memorial Building where students launched their support march',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.28,
        originX: 46,
        originY: 42,
        text: 'Inspired by Rosa Parks, Bristol’s 3,000 Caribbean residents and white allies stopped riding red buses. University students marched while Learie Constantine, Tony Benn, and Harold Wilson backed them.',
      },
      {
        label: 'Four Months Breaks the Ban',
        image: '/images/post_war_britain/bristol_bus_boycott_plaque.jpg',
        caption: 'Memorial plaque in Bristol bus station honouring the 1963 campaigners — Archive',
        sourceTag: 'VICTORY • 28 AUG 1963',
        sourceMeta: 'Bristol Plaque • CC BY-SA',
        midImage: '/images/migrants_britain/l15_src_b_bristol_boycott_inscription.jpg',
        midCaption: 'Detailed inscription recording the leaders who ended the Bristol colour bar',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.28,
        originX: 52,
        originY: 48,
        text: 'Empty seats drained company takings for 4 months. On 28 August 1963, crews scrapped the ban. Sikh graduate Raghbir Singh and Norman Samuels soon became conductors.',
      },
      {
        label: 'Race Relations Acts 1965–68',
        image: '/images/bristol_bus_boycott_mural.jpg',
        caption: 'Community mural in Bristol celebrating the civil rights leaders who broke the 1963 colour bar — Commons',
        sourceTag: 'WESTMINSTER LAW • 1965–68',
        sourceMeta: 'Bristol Mural • CC BY-SA',
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 68,
        originY: 56,
        text: 'Even after Bristol won, pubs and landlords across Britain still practised racial bans. Parliament passed the Race Relations Acts of 1965 and 1968 to outlaw bias.',
      },
      {
        label: 'From Depot to Statute Book',
        image: '/images/migrants_britain/l15_b2_bristol_omnibus_lodekka_mshed.jpg',
        caption: 'Bristol Lodekka double-decker bus preserved at M Shed Museum — Museum Heritage Archive',
        sourceTag: 'M SHED ARCHIVE',
        sourceMeta: 'Bristol Lodekka • CC BY-SA',
        compareImages: [
          { src: '/images/post_war_britain/pwb_l4_b1_bristol_omnibus_bus_1257.jpg', label: 'COLOUR BAR', sub: 'Staff kept off crews', tone: 'red' },
          { src: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg', label: '1963 MARCH', sub: 'Students & public backed strike', tone: 'blue' },
          { src: '/images/bristol_bus_boycott_mural.jpg', label: '1965 LAW', sub: 'National statute followed', tone: 'green' },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 48,
        text: 'In 1965, public discrimination became illegal across Britain for the first time. Peaceful boycotts and tough evidence had rewritten national law.',
      },
      {
        label: 'Unfinished Equality',
        image: '/images/upgraded/ks3-modern/pwb_l4_banner_bristol_omnibus_1960s.jpg',
        caption: 'Laws opened doors, yet Black and Asian Britons kept campaigning against everyday racism',
        sourceTag: 'SYNTHESIS • 1963–68',
        sourceMeta: 'Transport Archive • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 42,
        isPullBack: true,
        text: 'Statutes alone did not erase workplace or policing prejudice overnight. Yet Bristol proved united communities could force reluctant institutions to reform.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/upgraded/ks3-modern/pwb_l4_banner_bristol_omnibus_1960s.jpg',
        caption: '1963 Bristol Boycott • 3,000 Boycotters & Allies • 1965 Race Relations Act',
        sourceTag: 'TAKEAWAY • LESSON 04',
        sourceMeta: 'Next: Nuclear Fear & CND',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 42,
        isPullBack: true,
        text: 'Hold these 3 numbers: 1963 sparked Bristol’s protest, and 3,000 boycotters walked. Then 1965 brought Britain’s first Race Relations Act.',
      },
    ]),
  },

  // LESSON 5: Nuclear Fear, CND & Cold War Culture in Britain (1952–1983)
  {
    lessonId: 'lesson_5',
    num: '05',
    label: 'Nuclear Fear, CND & Cold War Culture in Britain (1952–1983)',
    shortTitle: 'NUCLEAR FEAR & CND',
    cover: {
      eyebrow: 'ENQUIRY 05 • NUCLEAR BRITAIN',
      title: 'Nuclear Fear, CND & Cold War Culture in Britain (1952–1983)',
      image: '/images/post_war_britain/aldermaston_cnd_demo.jpg',
      meta: 'Ban the Bomb protesters march with peace-symbol placards along the Aldermaston road.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1952–1983',
        top: {
          kicker: 'STATE DETERRENT',
          title: 'British A-Bombs & Bunkers',
          sub: 'Ministers built nuclear weapons despite tight budgets',
          tone: 'slate',
        },
        connector: '↓',
        bottom: {
          kicker: 'CITIZEN RESISTANCE',
          title: 'CND & Greenham Common',
          sub: 'Ordinary Britons refused to stay silent on fallout risk',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'BRITAIN’S NUCLEAR TESTS',
        date: '1952–1958',
        top: {
          kicker: 'OCTOBER 1952',
          title: 'Operation Hurricane',
          sub: 'First British A-bomb off Western Australia made UK 3rd power',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'MAY 1957 – 1958',
          title: 'Operation Grapple in Pacific',
          sub: 'H-bomb tests exposed islanders like Sui Kiritome to fallout',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'BIRTH OF CND',
        date: 'FEBRUARY 1958',
        kicker: 'SEMAPHORE PEACE SYMBOL',
        num: '1958',
        sub: 'Gerald Holtom merged flags N and D copyright-free for CND',
        tone: 'blue',
        cardTitle: 'Aldermaston & Youth Protest',
        bullets: [
          'Bertrand Russell and Canon John Collins led CND launch',
          'Walkers marched 52 miles from London to Aldermaston',
          'Jazz bands and families marched every Easter weekend',
        ],
      },
      {
        type: 'pair',
        badge: 'MAP & ROUTES',
        date: '1958–1983',
        top: {
          kicker: '52-MILE MARCH',
          title: 'Trafalgar Square to Aldermaston',
          sub: 'Targetted the Berkshire factory making British warheads',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'NUCLEAR TARGETS',
          title: 'Secret Bunkers & Cruise Bases',
          sub: 'Hidden monitoring network stretched across the UK',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'UNDERGROUND SECRECY',
        date: '1961 ONWARDS',
        kicker: 'HIDDEN ROC COMMAND POSTS',
        num: '29',
        sub: 'Concrete bunkers like York Cold War Bunker shielded fallout crews',
        tone: 'slate',
        cardTitle: 'Inside the York Bunker',
        bullets: [
          'Ordinary neighbourhoods lacked public bomb shelters',
          '60 Royal Observer Corps volunteers could seal in for 30 days',
          'Tracked blasts and lethal fallout on clear plotting boards',
        ],
      },
      {
        type: 'clash',
        badge: '1980S NUCLEAR CRISIS',
        date: '1980–1982',
        top: {
          kicker: 'THATCHER LEAFLET (1980)',
          title: 'Protect and Survive',
          sub: '32-page guide told families to prop doors against H-bombs',
          tone: 'slate',
        },
        pill: 'VS',
        bottom: {
          kicker: 'GREENHAM COMMON (DEC 1982)',
          title: '30,000 Women Linked Hands',
          sub: 'Surrounded the 9-mile fence against US cruise missiles',
          tone: 'indigo',
        },
      },
      {
        type: 'strip3',
        badge: 'THREE ATOMIC FACES',
        date: '1952–1983',
        rows: [
          { kicker: 'PACIFIC TESTING', title: 'Hidden Human Cost', sub: 'Malden and Kiritimati witnesses faced blast light and dust', tone: 'gold' },
          { kicker: 'CIVIL DEFENCE', title: 'Bunkers & Leaflets', sub: 'York ROC crews vs bleak advice in Protect and Survive', tone: 'slate' },
          { kicker: 'MASS PROTEST', title: 'CND & Peace Camps', sub: 'Holtom’s symbol and women at Greenham challenged secrecy', tone: 'blue' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1952–1983',
        cards: [
          { kicker: 'FIRST BLAST', title: 'Operation Hurricane', sub: 'UK became 3rd nuclear power', stat: '1952', tone: 'red' },
          { kicker: 'PEACE BADGE', title: 'CND & Aldermaston', sub: '52-mile march and Holtom sign', stat: '1958', tone: 'blue' },
          { kicker: 'PEACE CAMP', title: 'Greenham Common', sub: 'Women ringed 9-mile fence in 1982', stat: '30,000', tone: 'indigo' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'Why did Prime Ministers Clement Attlee and Winston Churchill build British nuclear bombs in the 1950s?',
        opts: [
          'They wanted to keep an independent deterrent and Britain’s great-power status if the USA held back',
          'They hoped to end all civilian electricity stations across England',
          'Pacific islands asked London to test weapons nearby',
        ],
        ans: 0,
        fb: 'Both Labour and Conservative leaders argued an independent bomb kept Britain safe and influential in the Cold War.',
      },
      {
        q: 'What inspired Gerald Holtom’s 1958 black-and-white CND peace symbol?',
        opts: [
          'A medieval royal coat of arms',
          'Naval semaphore flag signals for the letters N and D, standing for Nuclear Disarmament',
          'The plan of London’s Aldermaston railway station',
        ],
        ans: 1,
        fb: 'Holtom combined semaphore shapes for N and D inside a circle and left it copyright-free for every marcher.',
      },
      {
        q: 'How did 30,000 women protest American cruise missiles at RAF Greenham Common in December 1982?',
        opts: [
          'They locked themselves inside the York Cold War Bunker for 30 days',
          'They printed the government’s Protect and Survive leaflet',
          'They linked hands around the base’s 9-mile wire fence in peaceful protest',
        ],
        ans: 2,
        fb: 'Women at Greenham Common surrounded the 9-mile perimeter fence and hung family photos and ribbons on the wire.',
      },
    ],
    beats: makeBeats(4, [
      {
        label: 'Ban the Bomb on the Road',
        image: '/images/post_war_britain/aldermaston_cnd_demo.jpg',
        caption: 'CND demonstrators marching with peace placards along the Aldermaston route — Archive Photograph',
        sourceTag: 'ALDERMASTON • 1958',
        sourceMeta: 'CND March • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 68,
        originY: 52,
        text: 'Students, parents, and jazz musicians packed country roads every Easter wearing black-and-white peace badges. Cold War fear had reached British family life.',
      },
      {
        label: 'Deterrent vs Protest',
        image: '/images/post_war_britain/aldermaston_cnd_demo.jpg',
        caption: 'Citizens challenged government secrecy from 1950s Pacific blasts to 1980s peace camps',
        sourceTag: 'NUCLEAR BRITAIN • 1952–83',
        sourceMeta: 'March Archive • Public Domain',
        graphicIdx: 0,
        scale: 1.5,
        originX: 50,
        originY: 46,
        text: 'Ministers insisted Britain needed atomic bombs to deter Moscow. Yet citizens asked who stood safely in bunkers and who suffered deadly fallout.',
      },
      {
        label: 'Operation Hurricane & Grapple',
        image: '/images/post_war_britain/pwb_l5_b0_operation_grapple_hbomb_1957.jpg',
        caption: 'Operation Grapple hydrogen bomb test cloud over the Pacific, 1957 — UK Ministry of Supply',
        sourceTag: 'PACIFIC TESTS • 1952–58',
        sourceMeta: 'UK Official Photo • Public Domain',
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.3,
        originX: 50,
        originY: 36,
        text: 'In October 1952, Operation Hurricane made Britain the third nuclear power off Australia. In 1957, Operation Grapple tested hydrogen bombs near islanders like Sui Kiritome.',
      },
      {
        label: 'Holtom’s Peace Sign & Aldermaston',
        image: '/images/post_war_britain/cnd_symbol_design.png',
        caption: 'Gerald Holtom’s original 1958 Nuclear Disarmament symbol merging N and D semaphore — Public Domain',
        sourceTag: 'CND LAUNCH • FEB 1958',
        sourceMeta: 'Aldermaston Map & Sign • PD',
        midImage: '/images/post_war_britain/maps/ks3_pwb_map_l5_protest_rights_nuclear_britain_1958_83.svg',
        midCaption: 'Key Cold War protest and weapons sites across Britain from Aldermaston to York and Greenham',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 2,
        scale: 1.14,
        driftScale: 1.26,
        originX: 46,
        originY: 48,
        text: 'In February 1958, Bertrand Russell helped launch CND. Gerald Holtom drew the copyright-free peace symbol, and walkers hiked 52 miles from London to Aldermaston.',
      },
      {
        label: 'Bunkers Beneath Suburbs',
        image: '/images/upgraded/ks3-modern/pwb_l5_banner_raf_vulcan_nuclear_bomber.jpg',
        caption: 'RAF Avro Vulcan nuclear bomber designed to carry British atomic warheads — RAF Archive',
        sourceTag: 'DETERRENT & BUNKERS • 1961',
        sourceMeta: 'RAF & ROC Archive • Public Domain',
        midImage: '/images/york_cold_war_bunker.jpg',
        midCaption: 'Operations room inside the York Cold War Bunker opened in 1961 for ROC crews',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.28,
        originX: 48,
        originY: 52,
        text: 'Bombers stood on four-minute standby while ordinary towns had zero public shelters. Opened in 1961, 29 hidden Royal Observer Corps bunkers tracked nuclear fallout.',
      },
      {
        label: 'Protect and Survive',
        image: '/images/upgraded/ks3-modern/pwb_l5_src_d_protect_and_survive_cover_1980.jpg',
        caption: 'Cover of HM Government booklet Protect and Survive, May 1980 — Crown Copyright / OGL',
        sourceTag: 'PROTECT & SURVIVE • 1980',
        sourceMeta: 'HMSO Booklet • OGL',
        midImage: '/images/upgraded/ks3-modern/cw_l7_src_b_protect_and_survive_inner_refuge_1980.jpg',
        midCaption: 'Instruction diagram telling householders to prop inner doors and mattresses in a corner',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 50,
        originY: 48,
        text: 'In 1980, Margaret Thatcher’s Protect and Survive leaflet told families to stack inner doors under stairs. Writer E. P. Thompson mocked it in Protest and Survive.',
      },
      {
        label: 'Greenham Common Peace Camp',
        image: '/images/post_war_britain/greenham_common_embracing_base_1982.jpg',
        caption: 'Women tying personal photos and ribbons to the fence at RAF Greenham Common, December 1982 — Commons',
        sourceTag: 'GREENHAM COMMON • DEC 1982',
        sourceMeta: 'Berkshire Fence • CC BY-SA',
        midImage: '/images/post_war_britain/pwb_l5_b4_greenham_common_badge.jpg',
        midCaption: 'Women’s Peace Camp badge worn by campaigners protesting US cruise missiles at Greenham',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 56,
        originY: 48,
        text: 'Protesting American cruise missiles in December 1982, 30,000 women linked hands around the 9-mile fence at Greenham Common. Families hung baby clothes on barbed wire.',
      },
      {
        label: 'Testing & Tracking Fallout',
        image: '/images/post_war_britain/museum/pwb_museum_05_roc_ground_zero_indicator.jpg',
        caption: 'Royal Observer Corps pinhole fallout gauge used inside UK monitoring bunkers — Heritage Collection',
        sourceTag: 'COLD WAR ARTEFACT • 1960S',
        sourceMeta: 'ROC Fallout Gauge • CC BY',
        compareImages: [
          { src: '/images/post_war_britain/pwb_l5_b0_operation_grapple_hbomb_1957.jpg', label: '1957 GRAPPLE', sub: 'Pacific H-bomb fallout', tone: 'gold' },
          { src: '/images/york_cold_war_bunker.jpg', label: '1961 YORK ROC', sub: '29 secret bunkers', tone: 'slate' },
          { src: '/images/post_war_britain/greenham_common_embracing_base_1982.jpg', label: '1982 GREENHAM', sub: '30,000 linked hands', tone: 'indigo' },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'Ministers kept Britain’s nuclear missiles despite decades of marches and camps. Yet CND and Greenham proved ordinary people questioned state secrecy publicly.',
      },
      {
        label: 'A Changed Protest Culture',
        image: '/images/post_war_britain/aldermaston_cnd_demo.jpg',
        caption: 'Cold War marches taught new generations how to organise visible, non-violent public dissent',
        sourceTag: 'SYNTHESIS • 1952–83',
        sourceMeta: 'March Archive • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 48,
        isPullBack: true,
        text: 'From Pacific beaches to Berkshire roads, atomic fear changed post-war citizenship. Protest marches and women-led camps reshaped how Britons challenged government decisions.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/post_war_britain/aldermaston_cnd_demo.jpg',
        caption: '1952 First UK A-Bomb • 1958 CND & Aldermaston • 30,000 Women at Greenham',
        sourceTag: 'TAKEAWAY • LESSON 05',
        sourceMeta: 'Next: Equality Since 1967',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 48,
        isPullBack: true,
        text: 'Remember these 3 anchors: 1952 tested Britain’s first A-bomb, and 1958 launched CND’s march. In 1982, 30,000 women circled Greenham Common.',
      },
    ]),
  },

  // LESSON 6: Equal Pay, LGBTQ+, Unions & Disability (1967–1995)
  {
    lessonId: 'lesson_6',
    num: '06',
    label: 'Equal Pay, LGBTQ+, Unions & Disability (1967–1995)',
    shortTitle: 'EQUAL RIGHTS STRUGGLES',
    cover: {
      eyebrow: 'ENQUIRY 06 • EXPANDING RIGHTS',
      title: 'Equal Pay, LGBTQ+, Unions & Disability (1967–1995)',
      image: '/images/aqa_power_people/l14_s1_ford_works_1973.jpg',
      meta: 'The Ford Motor Works factory beside the Thames at Dagenham, where 187 sewing machinists struck in June 1968.',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1967–1995',
        top: {
          kicker: 'UNFINISHED DEMOCRACY',
          title: 'Work, Love & Access Denied',
          sub: 'Unequal pay, prison laws and steep steps shut groups out',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'SOLIDARITY & DIRECT ACTION',
          title: 'Workers & Activists Won Laws',
          sub: 'Strikes, Pride and blockades forced new rights into law',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'FORD DAGENHAM',
        date: 'JUNE 1968 – 1970',
        kicker: 'FEMALE MACHINISTS STRUCK',
        num: '187',
        sub: 'Rose Boland and Lil O’Callaghan led the walkout over 15% lower pay',
        tone: 'blue',
        cardTitle: 'Path to Equal Pay',
        bullets: [
          'Women stitched car seats for 15% less than unskilled men',
          'Halt at Dagenham stopped British car output in days',
          'Barbara Castle backed the 1970 Equal Pay Act',
        ],
      },
      {
        type: 'pair',
        badge: 'LGBTQ+ RIGHTS',
        date: '1967–1989',
        top: {
          kicker: '1967 TO PRIDE 1972',
          title: '2,000 Marched at First Pride',
          sub: '1967 Act lifted England & Wales ban; GLF marched in 1972',
          tone: 'indigo',
        },
        connector: '→',
        bottom: {
          kicker: 'SECTION 28 (1988)',
          title: 'Protests Launched Stonewall',
          sub: '1988 school ban sparked Stonewall in 1989',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'GRUNWICK STRIKE',
        date: '1976–1978',
        kicker: 'SOLIDARITY PICKETS AT WILLESDEN',
        num: '20,000',
        sub: 'Jayaben Desai and Asian women workers stood firm for two years',
        tone: 'gold',
        actions: [
          {
            label: 'STRIKERS IN SARIS',
            title: 'Challenged Sweatshop Bullying',
            sub: 'East African Asian women walked out over low pay and forced hours',
            tone: 'red',
          },
          {
            label: 'POSTAL & UNION SUPPORT',
            title: 'Reshaped Union Solidarity',
            sub: 'Mass pickets proved British unions must back women and Asian staff',
            tone: 'green',
          },
        ],
      },
      {
        type: 'clash',
        badge: '1984 MINERS’ STRIKE & LGSM',
        date: '1984–1985',
        top: {
          kicker: 'BITTER PIT DISPUTE',
          title: '140,000 Miners & Orgreave',
          sub: 'Year-long battle against 20 pit closures ended in defeat',
          tone: 'slate',
        },
        pill: 'AND',
        bottom: {
          kicker: 'MARK ASHTON & LGSM',
          title: 'Queer & Mining Solidarity',
          sub: 'Raised cash for Wales; miners led 1985 London Pride',
          tone: 'indigo',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'DISABILITY RIGHTS',
        date: '1993–1995',
        kicker: 'DISABILITY DISCRIMINATION ACT',
        num: '1995',
        sub: 'DAN’s bus blockades turned physical access into a legal right',
        tone: 'green',
        cardTitle: 'Social Model in Action',
        bullets: [
          'Steep steps and locked venues disabled people, not their bodies',
          'From 1993, DAN chained wheelchairs to buses chanting "Rights not charity"',
          'Front-page images forced Westminster to pass the 1995 Act',
        ],
      },
      {
        type: 'strip3',
        badge: 'CHANGING BRITAIN TOGETHER',
        date: '1967–1995',
        rows: [
          { kicker: 'WORKPLACE', title: 'Dagenham & Grunwick', sub: 'Women workers pushed pay equality and union change', tone: 'blue' },
          { kicker: 'ALLIANCES', title: 'Pride & LGSM Bonds', sub: 'Crossed divides between queer campaigners and pit villages', tone: 'indigo' },
          { kicker: 'ACCESS', title: 'DAN Bus Blockades', sub: 'Won the 1995 Disability Discrimination Act', tone: 'green' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1967–1995',
        cards: [
          { kicker: 'EQUAL PAY', title: 'Dagenham Strike', sub: 'Machinists sparked 1970 Equal Pay Act', stat: '187', tone: 'blue' },
          { kicker: 'GRUNWICK', title: 'Strikers in Saris', sub: 'Mass pickets backed Asian women staff', stat: '20,000', tone: 'gold' },
          { kicker: 'ACCESS LAW', title: '1995 Disability Act', sub: 'Won after DAN’s bus blockades', stat: '1995', tone: 'green' },
        ],
      },
    ],
    quickCheck: [
      {
        q: 'What landmark law followed the 1968 strike by 187 female sewing machinists at Ford Dagenham?',
        opts: [
          'The Equal Pay Act 1970, backed by Employment Secretary Barbara Castle',
          'The National Assistance Act 1970',
          'The Disability Discrimination Act 1970',
        ],
        ans: 0,
        fb: 'Rose Boland, Lil O’Callaghan and fellow Dagenham strikers pushed Parliament to pass the Equal Pay Act 1970.',
      },
      {
        q: 'How did Mark Ashton’s Lesbians and Gays Support the Miners (LGSM) change British politics in 1984–1985?',
        opts: [
          'They asked unions to stop supporting coal villages',
          'They raised cash for Welsh pit families, and Welsh miners led London Pride in 1985 and backed gay rights',
          'They repealed the 1967 Sexual Offences Act',
        ],
        ans: 1,
        fb: 'LGSM built lasting solidarity with Welsh mining communities, winning trade union support for LGBTQ+ equality.',
      },
      {
        q: 'What did the Disabled People’s Direct Action Network (DAN) argue during its 1990s bus blockades?',
        opts: [
          'Charities alone should collect donations to replace ramps',
          'Only private cars should be licensed for wheelchair users',
          'Society’s inaccessible steps and barriers disabled people, making legal access rights essential',
        ],
        ans: 2,
        fb: 'Guided by the social model of disability, DAN demanded "Rights not charity", helping win the 1995 Disability Discrimination Act.',
      },
    ],
    beats: makeBeats(5, [
      {
        label: 'Sewing Room Walkout, 1968',
        image: '/images/aqa_power_people/l14_s1_ford_works_1973.jpg',
        caption: 'The Ford Motor Works complex beside the Thames at Dagenham, 1973 — Archive',
        sourceTag: 'DAGENHAM • JUNE 1968',
        sourceMeta: 'Ford Works Archive • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 38,
        originY: 48,
        text: 'Inside Ford’s Dagenham sewing room in June 1968, women earned 15% less than unskilled men. Led by Rose Boland and Lil O’Callaghan, machinists walked out.',
      },
      {
        label: 'Equal Pay & Expanding Rights',
        image: '/images/aqa_power_people/l14_s1_ford_works_1973.jpg',
        caption: 'From Dagenham to 1990s Whitehall, new campaigns widened what equal British citizenship meant',
        sourceTag: 'EQUALITY • 1967–95',
        sourceMeta: 'Dagenham Works • Public Domain',
        graphicIdx: 0,
        scale: 1.5,
        originX: 46,
        originY: 44,
        text: 'Unequal pay, prison laws on love, and bus steps still shut millions out. How did grassroots campaigns win wider rights?',
      },
      {
        label: 'Victory at Ford Dagenham',
        image: '/images/aqa_power_people/l14_banner_ford_dagenham_works.jpg',
        caption: 'Ford Motor Works complex in Dagenham, Essex, brought to a standstill in 1968 — Public Domain',
        sourceTag: 'EQUAL PAY ACT • 1970',
        sourceMeta: 'Ford Dagenham • Public Domain',
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.28,
        originX: 46,
        originY: 48,
        text: 'All 187 Dagenham machinists halted car output until Barbara Castle raised pay to 92%. Soon Parliament passed the Equal Pay Act 1970.',
      },
      {
        label: 'From 1967 to Stonewall',
        image: '/images/post_war_britain/pwb_l6_glf_trafalgar_1971.jpg',
        caption: 'Gay Liberation Front activists rallying with banner in London, 1971 — LSE Library',
        sourceTag: 'PRIDE & SECTION 28 • 1967–89',
        sourceMeta: 'LSE Library • No Known Restrictions',
        midImage: '/images/post_war_britain/pwb_l6_stop_the_clause_1988.jpg',
        midCaption: 'Marchers rallying in London against Section 28 on 30 April 1988 — LSE Library',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.28,
        originX: 46,
        originY: 46,
        text: 'The Sexual Offences Act 1967 partly ended prison bans, yet police raids continued. In 1972, 2,000 joined Britain’s first Pride, before 1988 Section 28 protests launched Stonewall.',
      },
      {
        label: 'Strikers in Saris at Grunwick',
        image: '/images/aqa_power_people/l15_b3_jayaben_desai_grunwick.jpg',
        caption: 'Jayaben Desai speaking through a megaphone outside the Grunwick plant in Willesden, 1977 — Archive',
        sourceTag: 'GRUNWICK • 1976–78',
        sourceMeta: 'Willesden Picket • Public Domain',
        graphicIdx: 3,
        scale: 1.18,
        driftScale: 1.3,
        originX: 34,
        originY: 42,
        text: 'In August 1976, Jayaben Desai led East African Asian women out of Willesden’s Grunwick plant. Postal staff backed them alongside 20,000 pickets, changing union solidarity.',
      },
      {
        label: 'Miners, Orgreave & LGSM',
        image: '/images/aqa_power_people/l15_b4_miners_strike_1984.jpg',
        caption: 'Striking coal miners and police during clashes in the 1984–85 dispute — Archive',
        sourceTag: 'MINERS & LGSM • 1984–85',
        sourceMeta: '1984 Strike & Camden Plaque • CC BY-SA',
        midImage: '/images/post_war_britain/pwb_l6_mark_ashton_lgsm_plaque.jpg',
        midCaption: 'Memorial plaque to Mark Ashton and LGSM at 66 Marchmont Street, London',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.28,
        originX: 48,
        originY: 44,
        text: 'In 1984, over 140,000 miners fought pit closures across Orgreave and coal towns. In London, Mark Ashton’s LGSM raised money for Welsh villages, uniting Pride and unions.',
      },
      {
        label: 'Rights Not Charity: DAN',
        image: '/images/post_war_britain/pwb_l6_disabled_bus_blockade_1991.jpg',
        caption: 'Disabled protesters blocking inaccessible double-decker buses in Manchester, 8 September 1991 — Commons',
        sourceTag: 'DISABILITY RIGHTS • 1991–95',
        sourceMeta: 'Manchester Protest • CC BY-SA 4.0',
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.28,
        originX: 42,
        originY: 56,
        text: 'Steep bus steps barred wheelchair users from work and travel. From 1993, DAN handcuffed wheelchairs to buses chanting "Rights not charity", winning the 1995 Disability Act.',
      },
      {
        label: 'Rights Were Won, Never Gifted',
        image: '/images/crime_punishment/cinema/cp_westminster_palace_modern.jpg',
        caption: 'Palace of Westminster in London, where grassroots protest forced lasting changes to British law — Commons',
        sourceTag: 'WESTMINSTER • 1900–1995',
        sourceMeta: 'Westminster View • CC BY-SA',
        compareImages: [
          { src: '/images/post_war_britain/pwb_l6_glf_trafalgar_1971.jpg', label: 'LGBTQ+ PRIDE', sub: '1971 GLF to 1989 Stonewall', tone: 'indigo' },
          { src: '/images/aqa_power_people/l15_b3_jayaben_desai_grunwick.jpg', label: '1976 GRUNWICK', sub: 'Jayaben Desai’s solidarity', tone: 'gold' },
          { src: '/images/post_war_britain/pwb_l6_disabled_bus_blockade_1991.jpg', label: '1991–95 DAN', sub: 'Buses blocked for access', tone: 'green' },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 58,
        originY: 44,
        text: 'Parliament rarely surrendered equality without pressure outside its gates. Machinists, pickets, LGBTQ+ marchers, and disabled campaigners turned protests into British statutes.',
      },
      {
        label: 'A Century of Protest',
        image: '/images/aqa_power_people/l14_s1_ford_works_1973.jpg',
        caption: 'From 1903 banners to 1995 disability access, ordinary people reshaped rights across Britain',
        sourceTag: 'SYNTHESIS • 1900–1995',
        sourceMeta: 'Dagenham Works • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 46,
        isPullBack: true,
        text: 'From 1900 right through to 1995, ordinary Britons expanded fairness at work, in hospitals, on buses, and under law.',
      },
      {
        label: 'Key Takeaway',
        image: '/images/aqa_power_people/l14_s1_ford_works_1973.jpg',
        caption: '187 Dagenham Strikers • 20,000 Grunwick Pickets • 1995 Disability Discrimination Act',
        sourceTag: 'TAKEAWAY • LESSON 06',
        sourceMeta: 'Unit Complete: 1900–1995',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 46,
        isPullBack: true,
        text: 'Hold these final anchors: 187 Dagenham workers sparked equal pay law. Next, 20,000 pickets backed Grunwick, and 1995 won the Disability Act.',
      },
    ]),
  },
];

function main() {
  const unitRaw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const canonicalIds = (unitRaw.lessons || []).map(l => l.id);
  const builtIds = LESSONS.map(l => l.lessonId);
  if (JSON.stringify(canonicalIds) !== JSON.stringify(builtIds)) {
    throw new Error(`lessonId mismatch!\nCanonical: ${JSON.stringify(canonicalIds)}\nBuilt: ${JSON.stringify(builtIds)}`);
  }

  for (let i = 0; i < unitRaw.lessons.length; i++) {
    const canonTitle = unitRaw.lessons[i].title;
    if (LESSONS[i].label !== canonTitle) {
      throw new Error(`lesson label mismatch at index ${i}:\nCanonical: ${canonTitle}\nBuilt: ${LESSONS[i].label}`);
    }
  }

  const out = {
    unitId: UNIT_ID,
    version: 3,
    lessons: LESSONS,
  };
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Built data/quick_story_cinema/${UNIT_ID}.json (${LESSONS.length} lessons / ${LESSONS.reduce((n, l) => n + l.beats.length, 0)} beats).`);
}

main();
