#!/usr/bin/env node
/**
 * scripts/patch_aqa_conflict_asia_cinema.mjs
 *
 * Updates `data/quick_story_cinema/aqa_conflict_asia.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels or banned brand/school tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (Part 1: lesson_1..lesson_4; Part 3: lesson_9..lesson_12)
 *     and Cast B (Part 2: lesson_5..lesson_8)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations, eliminates portraits,
 *     fixes truncated graphics, and aligns every caption/focus with Eyes-First read_file inspection
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_conflict_asia.json');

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

function applyAsiaPhonetics(raw) {
  let t = String(raw || '');

  // Expand year spans and numeric ranges for natural British speech
  t = t
    .replace(/\b1945[–-]1950\b/g, 'nineteen forty-five to nineteen fifty')
    .replace(/\b1948[–-]1950\b/g, 'nineteen forty-eight to nineteen fifty')
    .replace(/\b1948[–-]50\b/g, 'nineteen forty-eight to fifty')
    .replace(/\b1949[–-]1950\b/g, 'nineteen forty-nine to nineteen fifty')
    .replace(/\b1950[–-]1951\b/g, 'nineteen fifty to nineteen fifty-one')
    .replace(/\b1950[–-]1953\b/g, 'nineteen fifty to nineteen fifty-three')
    .replace(/\b1951[–-]1953\b/g, 'nineteen fifty-one to nineteen fifty-three')
    .replace(/\b1954[–-]1960\b/g, 'nineteen fifty-four to nineteen sixty')
    .replace(/\b1954[–-]1975\b/g, 'nineteen fifty-four to nineteen seventy-five')
    .replace(/\b1961[–-]1965\b/g, 'nineteen sixty-one to nineteen sixty-five')
    .replace(/\b1965[–-]1968\b/g, 'nineteen sixty-five to nineteen sixty-eight')
    .replace(/\b1965[–-]1971\b/g, 'nineteen sixty-five to nineteen seventy-one')
    .replace(/\b1968[–-]1969\b/g, 'nineteen sixty-eight to nineteen sixty-nine')
    .replace(/\b1968[–-]70\b/g, 'nineteen sixty-eight to seventy')
    .replace(/\b1969[–-]1972\b/g, 'nineteen sixty-nine to nineteen seventy-two')
    .replace(/\b1973[–-]1975\b/g, 'nineteen seventy-three to nineteen seventy-five')
    .replace(/\b1960s\b/g, 'nineteen-sixties')
    .replace(/\b1970s\b/g, 'nineteen-seventies')
    .replace(/\b2[–-]3\s+million\b/gi, 'two to three million')
    .replace(/\$168\s+billion\b/gi, 'one hundred and sixty-eight billion dollars')
    .replace(/\$1\s+billion\b/gi, 'one billion dollars')
    .replace(/\b300,000\b/g, 'three hundred thousand')
    .replace(/\b600,000\b/g, 'six hundred thousand')
    .replace(/\b536,000\b/g, 'five hundred and thirty-six thousand')
    .replace(/\b206,000\b/g, 'two hundred and six thousand')
    .replace(/\b184,000\b/g, 'one hundred and eighty-four thousand')
    .replace(/\b110,000\b/g, 'one hundred and ten thousand')
    .replace(/\b100,000\b/g, 'one hundred thousand')
    .replace(/\b90,000\b/g, 'ninety thousand')
    .replace(/\b70,000\b/g, 'seventy thousand')
    .replace(/\b58,000\b/g, 'fifty-eight thousand')
    .replace(/\b50,000\b/g, 'fifty thousand')
    .replace(/\b40,000\b/g, 'forty thousand')
    .replace(/\b36,000\b/g, 'thirty-six thousand')
    .replace(/\b30,000\b/g, 'thirty thousand')
    .replace(/\b25,000\b/g, 'twenty-five thousand')
    .replace(/\b16,000\b/g, 'sixteen thousand')
    .replace(/\b7,000\b/g, 'seven thousand')
    .replace(/\b3,600\b/g, 'three thousand six hundred')
    .replace(/\b3,500\b/g, 'three thousand five hundred')
    .replace(/\b1,000\b/g, 'one thousand');

  const pairs = [
    // Titles, initials & acronyms
    [/\bU\.S\.\s*/g, 'U S '],
    [/\bUS\b/g, 'U S'],
    [/\bUSA\b/g, 'U S A'],
    [/\bUSSR\b/g, 'U S S R'],
    [/\bUN\b/g, 'U N'],
    [/\bPRC\b/g, 'P R C'],
    [/\bPVA\b/g, 'P V A'],
    [/\bPOWs\b/g, 'prisoners of war'],
    [/\bPOW\b/g, 'P O W'],
    [/\bDMZ\b/g, 'D M Z'],
    [/\bSEATO\b/g, 'See-toe'],
    [/\bNLF\b/g, 'N L F'],
    [/\bARVN\b/g, 'A R V N'],
    [/\bNVA\b/g, 'N V A'],
    [/\bLBJ\b/g, 'L B J'],
    [/\bJFK\b/g, 'J F K'],
    [/\bTV\b/g, 'T V'],
    [/\bCBS\b/g, 'C B S'],
    [/\bVVAW\b/g, 'V V A W'],
    [/\bROTC\b/g, 'R O T C'],
    [/\bUSS\b/g, 'U S S'],
    [/\bNSC-68\b/g, 'N S C sixty-eight'],
    [/\bT-34\b/g, 'T thirty-four'],
    [/\bMiG-15\b/g, 'Mig fifteen'],
    [/\bB-29s?\b/g, (m) => (m.endsWith('s') ? 'B twenty-nines' : 'B twenty-nine')],
    [/\bB-52s?\b/g, (m) => (m.endsWith('s') ? 'B fifty-twos' : 'B fifty-two')],
    [/\bUH-1\b/g, 'U H one'],
    [/\bResolution 83\b/g, 'Resolution eighty-three'],
    [/\bCable 243\b/g, 'Cable two-forty-three'],
    [/\bLam Son 719\b/g, 'Lahm Sun seven-nineteen'],
    [/\bTank 843\b/g, 'Tank eight-forty-three'],
    [/\bLinebacker II\b/g, 'Linebacker Two'],
    [/\bLinebacker I\b/g, 'Linebacker One'],
    [/\bDr\.?\s+/g, 'Doctor '],
    [/\bLt\.?\s+/g, 'Lieutenant '],
    [/\bJr\.?(?=[,\s.]|$)/g, 'Junior'],
    [/\bHarry S\. Truman\b/g, 'Harry S Truman'],
    [/\bJohn F\. Kennedy\b/g, 'John F Kennedy'],
    [/\bLyndon B\. Johnson\b/g, 'Lyndon B Johnson'],
    [/\bJ\. William Fulbright\b/g, 'J William Fulbright'],
    [/\bDwight D\. Eisenhower\b/g, 'Dwight D Eisenhower'],
    [/\bD\.C\b/g, 'D C'],

    // Ordinals & map lines
    [/\b38th parallel\b/gi, 'thirty-eighth parallel'],
    [/\b17th parallel\b/gi, 'seventeenth parallel'],
    [/\b88[–-]2\b/g, 'eighty-eight to two'],

    // Korean, Chinese, Russian & Vietnamese historical names/places
    [/\bKim Il Sung(['’]s)?\b/g, (_, s) => `Kim Il Soong${s || ''}`],
    [/\bSyngman Rhee(['’]s)?\b/g, (_, s) => `Sing-man Ree${s || ''}`],
    [/\bRhee(['’]s)?\b/g, (_, s) => `Ree${s || ''}`],
    [/\bPyongyang(['’]s)?\b/g, (_, s) => `Pyung-yang${s || ''}`],
    [/\bSeoul(['’]s)?\b/g, (_, s) => `Sohl${s || ''}`],
    [/\bPusan\b/g, 'Poo-sahn'],
    [/\bNaktong\b/g, 'Nak-tong'],
    [/\bInchon(['’]s)?\b/g, (_, s) => `In-chon${s || ''}`],
    [/\bYalu\b/g, 'Yah-loo'],
    [/\bMao Zedong(['’]s)?\b/g, (_, s) => `Mow Dzuh-dong${s || ''}`],
    [/\bMao(['’]s)?\b/g, (_, s) => `Mow${s || ''}`],
    [/\bZhou Enlai(['’]s)?\b/g, (_, s) => `Joe En-lie${s || ''}`],
    [/\bPeng Dehuai(['’]s)?\b/g, (_, s) => `Pung Duh-hwy${s || ''}`],
    [/\bChosin\b/g, 'Cho-sin'],
    [/\bPanmunjom\b/g, 'Pan-moon-jom'],
    [/\bDien Bien Phu\b/g, 'Dyen Byen Foo'],
    [/\bHo Chi Minh(['’]s)?\b/g, (_, s) => `Ho Chee Min${s || ''}`],
    [/\bVo Nguyen Giap(['’]s)?\b/g, (_, s) => `Vo Nwin Zyap${s || ''}`],
    [/\bGiap(['’]s)?\b/g, (_, s) => `Zyap${s || ''}`],
    [/\bViet Minh(['’]s)?\b/g, (_, s) => `Vee-et Min${s || ''}`],
    [/\bVietcong(['’]s)?\b/g, (_, s) => `Vee-et-kong${s || ''}`],
    [/\bNgo Dinh Diem(['’]s)?\b/g, (_, s) => `Ngo Din Dee-em${s || ''}`],
    [/\bDiem(['’]s)?\b/g, (_, s) => `Dee-em${s || ''}`],
    [/\bNgo Dinh Nhu(['’]s)?\b/g, (_, s) => `Ngo Din Nyoo${s || ''}`],
    [/\bNhu(['’]s)?\b/g, (_, s) => `Nyoo${s || ''}`],
    [/\bThich Quang Duc\b/g, 'Tik Kwahng Dook'],
    [/\bHue(['’]s)?\b/g, (_, s) => `Hway${s || ''}`],
    [/\bPleiku\b/g, 'Play-koo'],
    [/\bDa Nang(['’]s)?\b/g, (_, s) => `Dah Nang${s || ''}`],
    [/\bCu Chi(['’]s)?\b/g, (_, s) => `Koo Chee${s || ''}`],
    [/\bQuang Ngai\b/g, 'Kwahng Nye'],
    [/(^|[\s(>])Đặng Thùy Trâm(['’]s)?(?=$|[\s.,!?;:)<])/g, (_, pre, s) => `${pre}Dahng Twee Chuhm${s || ''}`],
    [/\bMy Lai(['’]s)?\b/g, (_, s) => `Mee Lie${s || ''}`],
    [/\bHuey\b/g, 'Hyoo-ee'],
    [/\bPhuoc Long\b/g, 'Fwuk Long'],
    [/\bNguyễn Thị Bình(['’]s)?\b/g, (_, s) => `Nwin Tee Bin${s || ''}`],
    [/\bNguyen Van Thieu(['’]s)?\b/g, (_, s) => `Nwin Van Tyoo${s || ''}`],
    [/\bThieu(['’]s)?\b/g, (_, s) => `Tyoo${s || ''}`],
    [/\bLe Duc Tho\b/g, 'Lay Dook Toe'],
    [/\bVan Tien Dung(['’]s)?\b/g, (_, s) => `Van Tyen Zoong${s || ''}`],
    [/\bKhmer Rouge\b/g, 'Kmare Roozh'],
    [/\bSaigon(['’]s)?\b/g, (_, s) => `Sigh-gon${s || ''}`],
    [/\bHanoi(['’]s)?\b/g, (_, s) => `Ha-noy${s || ''}`],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

const LESSON_PATCHES = {
  lesson_1: {
    cover: {
      hookSub:
        'Press Play to explore UN military observers along Korea’s 38th parallel as two historians trace partition, Mao’s victory, and the June 1950 invasion.',
      provenance:
        'United Nations military observer jeep patrolling a rural road near the 38th parallel in Korea prior to June 1950 (Australian War Memorial P00716.015).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Divided Peninsula',
        date: '1945–1950',
        top: {
          kicker: 'COLD WAR SPLIT',
          title: 'Partition at the 38th Parallel',
          sub: 'Japan’s **1945 defeat** split **30 million Koreans** in half',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'RIVAL REGIMES (1948)',
          title: 'Pyongyang Versus Seoul',
          sub: '**Kim Il Sung** & **Syngman Rhee** vowed forced unity',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Two Rival Leaders',
        date: '1948–1950',
        kicker: 'BORDER CLASHES',
        num: 'Kim vs Rhee',
        sub: 'Deadly border raids killed thousands before **June 1950**',
        actions: [
          {
            label: '1 · NORTH KOREA',
            title: 'Kim Il Sung',
            sub: 'Backed by **Soviet officers** & **T-34 tanks**',
            tone: 'red',
          },
          {
            label: '2 · SOUTH KOREA',
            title: 'Syngman Rhee',
            sub: 'US-backed ruler crushing **southern revolts**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Rival Capitals',
        date: '1948–1950',
        top: {
          kicker: 'SEOUL & PYONGYANG',
          title: 'Two Claims, One Country',
          sub: 'UN talks failed as **both governments** claimed the whole land',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'FRONTIER SKIRMISHES',
          title: 'Shellfire Before War',
          sub: 'Two years of **cross-border raids** heated tensions',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: '1949 Shockwaves',
        date: '1949–1950',
        top: {
          kicker: 'MOSCOW & BEIJING',
          num: 'PRC & Atom Bomb',
          sub: '**Mao’s October 1949 revolution** followed the **Soviet atom test**',
          tone: 'red',
        },
        pill: 'SHIFT',
        bottom: {
          title: 'Domino Theory & NSC-68',
          sub: 'Washington feared **Asian neighbours** would fall next',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Green Light for War',
        date: 'Early 1950',
        kicker: 'SINO-SOVIET BACKING',
        num: 'Stalin Backs Kim',
        sub: 'Why Moscow reversed its **1949 ban** on invading',
        tone: 'gold',
        bullets: [
          '1950 **Sino-Soviet pact** gave Stalin confidence in East Asia',
          '**Acheson’s speech** left Korea outside the US defence line',
          'Soviet **T-34 tanks** & **Mao’s blessing** armed Pyongyang',
        ],
      },
      {
        type: 'pair',
        badge: 'Dawn Attack',
        date: '25 June 1950',
        top: {
          kicker: 'SURPRISE INVASION',
          title: '90,000 Northern Troops',
          sub: 'Backed by **150 Soviet T-34 tanks** in heavy rain',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'RAPID ADVANCE',
          title: 'Seoul Fell in Three Days',
          sub: 'Outnumbered southern units retreated southwards',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Forces for War',
        date: '1945–1950',
        rows: [
          {
            kicker: '1 · PARTITION',
            title: '38th Parallel & Rival States',
            sub: '**Kim** and **Rhee** both sought rule by force',
            tone: 'gold',
          },
          {
            kicker: '2 · ALLIANCES',
            title: 'Mao’s Victory & Stalin’s Pact',
            sub: 'Gave Kim **tanks, guns** and Beijing’s approval',
            tone: 'red',
          },
          {
            kicker: '3 · CONTAINMENT',
            title: 'Truman Doctrine & Domino Theory',
            sub: 'Turned a border war into a **Cold War test**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'June 1950',
        cards: [
          {
            kicker: 'LOCAL ROOTS',
            title: 'Two Rival States',
            sub: 'Five years of partition & raids primed the explosion',
            stat: '1945–50',
            tone: 'gold',
          },
          {
            kicker: 'GREAT POWERS',
            title: 'Moscow, Beijing & US',
            sub: 'Stalin armed Kim while **NSC-68** pushed US containment',
            stat: 'SINO-SOVIET',
            tone: 'blue',
          },
          {
            kicker: 'BREAKING POINT',
            title: '90,000 Cross the Line',
            sub: 'June 1950 invasion turned civil clash into **hot Cold War**',
            stat: '25 JUNE',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. On the 38th Parallel',
        image: '/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg',
        caption: 'UN military observer jeep patrolling a rural road near Korea’s 38th parallel before June 1950.',
        sourceTag: '38TH PARALLEL · 1950',
        sourceMeta: 'Australian War Memorial P00716.015',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. 1945 Partition & 30 Million Divided',
        image: '/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg',
        caption: 'UN patrol heading past farm fields toward the northern hills along the 38th parallel dividing line.',
        sourceTag: 'PATROL · 38TH PARALLEL',
        sourceMeta: 'Australian War Memorial P00716.015',
        originX: 68,
        originY: 66,
        scale: 1.62,
      },
      b2: {
        label: '2. Maps & Rival Dictators',
        image: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
        caption: 'Reference Map showing Korea’s 1945 division along the 38th parallel between Pyongyang and Seoul.',
        sourceTag: 'REFERENCE MAP · 1945–1950',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 48,
        originY: 48,
        scale: 1.13,
      },
      b3: {
        label: '3. Syngman Rhee & Border Raids',
        image: '/images/aqa_conflict_asia/l01_s1_syngman_rhee_macarthur_1948.jpg',
        caption: 'South Korean leader Syngman Rhee speaking in Seoul beside US officers, 1948.',
        sourceTag: 'SEOUL · 1948',
        sourceMeta: 'Wikimedia Commons · CC BY 2.0',
        originX: 52,
        originY: 36,
        scale: 1.14,
      },
      b4: {
        label: '4. Mao’s PRC & Domino Theory',
        image: '/images/aqa_conflict_asia/l01_b2_mao_proclaims_prc_1949.jpg',
        caption: 'Mao Zedong proclaiming the People’s Republic of China in Beijing, 1 October 1949.',
        sourceTag: 'BEIJING · 1 OCT 1949',
        sourceMeta: 'Archival Collection · Public Domain',
        originX: 46,
        originY: 34,
        scale: 1.13,
      },
      b5: {
        label: '5. Stalin & Mao Back Kim',
        image: '/images/aqa_conflict_asia/l01_b4_mao_stalin_moscow_1950.jpg',
        caption: 'Mao Zedong and Joseph Stalin applauding in Moscow during winter 1949–1950 pact talks.',
        sourceTag: 'MOSCOW · WINTER 1949–50',
        sourceMeta: 'Archival Holding · Public Domain',
        originX: 48,
        originY: 44,
        scale: 1.14,
      },
      b6: {
        label: '6. Dawn Invasion of 25 June 1950',
        image: '/images/aqa_conflict_asia/l01_s4_kim_il_sung_1950.jpg',
        caption: 'North Korean leader Kim Il Sung speaking at a rally before ordering the June 1950 invasion.',
        sourceTag: 'PYONGYANG · 1950',
        sourceMeta: 'Archival Collection · Public Domain',
        originX: 48,
        originY: 42,
        scale: 1.13,
      },
      b7: {
        label: '7. Three Forces Collide',
        image: '/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg',
        caption: 'President Harry S. Truman addressing Congress on containment—the Truman Doctrine that shaped US policy in Asia.',
        sourceTag: 'SYNTHESIS · 1945–1950',
        sourceMeta: 'Truman Library / US Gov · Public Domain',
        originX: 50,
        originY: 40,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l01_s1_syngman_rhee_macarthur_1948.jpg',
            label: 'SEOUL & PYONGYANG',
            sub: 'Rival states arm',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l01_b4_mao_stalin_moscow_1950.jpg',
            label: 'SINO-SOVIET PACT',
            sub: 'Stalin & Mao back Kim',
            tone: 'red',
          },
          {
            src: '/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg',
            label: 'US CONTAINMENT',
            sub: 'Domino Theory & NSC-68',
            tone: 'blue',
          },
        ],
      },
      b8: {
        label: '8. From Local Split to Hot War',
        image: '/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg',
        caption: 'UN military observer jeep patrolling near Korea’s 38th parallel before war erupted in June 1950.',
        sourceTag: 'VERDICT · 1945–1950',
        sourceMeta: 'Australian War Memorial P00716.015',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Road to June 1950',
        image: '/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg',
        caption: 'UN military observer jeep patrolling near Korea’s 38th parallel before war erupted in June 1950.',
        sourceTag: 'EXAM TRANSFER · 1945–1950',
        sourceMeta: 'AQA Paper 1B · KT 1.1',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Korea, June 1950. A lone United Nations jeep patrols a quiet border road—so why did division at the 38th parallel erupt into war?',
      'After Japan fell in August 1945, Soviet forces entered northern Korea while US troops occupied the south. <short pause> US planners drew a hurried border along the 38th parallel, splitting thirty million Koreans in half.',
      'United Nations talks for free joint polls collapsed in Cold War mistrust. <short pause> By 1948, two rival states stood in Pyongyang and Seoul. In the North, Soviet officers armed rebel fighter Kim Il Sung.',
      'In Seoul, anti-communist Syngman Rhee jailed rivals and crushed local revolts. <short pause> Both leaders hated Korea’s partition and vowed unity by force. From 1948 to 1950, deadly border raids killed thousands.',
      'In October 1949, Mao Zedong won China’s civil war, weeks after Russia tested an atom bomb. <short pause> Fearing Domino Theory, US leaders wrote secret paper NSC-68. Yet Dean Acheson left Korea off Washington’s defence line.',
      'Through 1949, Joseph Stalin stopped Kim from attacking, fearing direct war with America. <short pause> After signing China’s 1950 pact, Stalin sent T-34 tanks and advisers. He told Kim to gain Mao’s blessing too.',
      'Before dawn on 25 June 1950, 90,000 North Korean soldiers and 150 Soviet T-34 tanks smashed across the 38th parallel. <short pause> Outnumbered southern units retreated fast, and Seoul fell within three days.',
      'Three forces pushed Korea into war. <short pause> Kim and Rhee fuelled five years of border raids. Mao’s Moscow pact won Kim Soviet tanks, while Domino Theory drew Washington toward containment.',
      'Across 1945 to 1950, rival Korean ambitions collided with Cold War superpower fears. A local border fight became the Cold War’s first hot battleground.',
      'With 90,000 northern troops storming through Seoul in June 1950, South Korea stood on the brink of collapse. Next, President Truman rushed to the United Nations to strike back.',
    ],
    quickCheckAns: [1, 0, 2],
  },

  lesson_2: {
    cover: {
      hookSub:
        'Press Play to explore US Marines storming the Inchon seawall in September 1950 as two historians trace UN intervention, Pusan, and the Yalu River.',
      provenance:
        'First Lieutenant Baldomero Lopez leading US Marines up a wooden ladder over the seawall on Red Beach at Inchon, 15 September 1950 (US Marine Corps / NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'From Defence to Counter-Attack',
        date: 'Jun–Oct 1950',
        top: {
          kicker: 'UN RESOLUTION 83',
          title: 'Soviet UN Boycott Opens Door',
          sub: 'Moscow boycotted over **China’s seat**, letting Truman pass **Resolution 83**',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: '16-NATION COALITION',
          title: 'Inchon Turns the Tide',
          sub: 'US Marines scaled **Inchon’s seawalls** on **15 September 1950**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Coalition Built',
        date: 'June 1950',
        kicker: 'SECURITY COUNCIL',
        num: '16 Nations Joined',
        sub: 'America supplied **90 per cent** of foreign troops, guns, and funds',
        actions: [
          {
            label: '1 · SOVIET MISTAKE',
            title: 'Absent Veto Power',
            sub: 'Envoy boycotted UN over **Taiwan vs Beijing**',
            tone: 'red',
          },
          {
            label: '2 · TRUMAN’S LESSON',
            title: 'No Appeasement',
            sub: 'Vowed South Korea would not fall like **1930s Europe**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Desperate Holdout',
        date: 'Summer 1950',
        top: {
          kicker: 'NAKTONG RIVER LINE',
          title: 'The Pusan Perimeter',
          sub: 'UN and southern troops clung to Korea’s **southeastern corner**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'SUPPLY LIFELINE',
          title: 'Air & Sea Dominance',
          sub: 'US ships unloaded **tanks and shells** into Pusan’s docks',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'MacArthur’s Gamble',
        date: '15 September 1950',
        top: {
          kicker: 'RISKY LANDINGS',
          num: '30-Foot Tides',
          sub: 'Naval planners warned Inchon had **deep mudflats** and high seawalls',
          tone: 'red',
        },
        pill: 'PINCER',
        bottom: {
          title: '260 Ships Free Seoul',
          sub: 'UN Marines trapped northern armies in a **two-front pincer**',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Cost & Overreach',
        date: 'Sept–Oct 1950',
        kicker: 'CONTAINMENT TO ROLLBACK',
        num: 'Crossing the 38th',
        sub: 'Victory at Seoul tempted **Truman** to unite Korea by force',
        tone: 'red',
        bullets: [
          'Massacres by retreating forces and **Rhee’s police** hit civilians',
          'Panicked US warplanes fired on **crowded refugee roads**',
          'UN forces captured **Pyongyang** in October as millions fled',
        ],
      },
      {
        type: 'pair',
        badge: 'Into China’s Shadow',
        date: 'October 1950',
        top: {
          kicker: 'SPLIT COLUMNS',
          title: 'Race to the Yalu River',
          sub: 'MacArthur promised troops would be **“home by Christmas”**',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'IGNORED WARNING',
          title: '300,000 Chinese Crossed',
          sub: 'Premier **Zhou Enlai’s midnight warning** was brushed aside',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Turns in 1950',
        date: 'Jun–Oct 1950',
        rows: [
          {
            kicker: '1 · UN COALITION',
            title: 'Resolution 83 & Pusan Defence',
            sub: 'Soviet boycott let **16 nations** hold the southeast pocket',
            tone: 'blue',
          },
          {
            kicker: '2 · AMPHIBIOUS GAMBLE',
            title: 'Inchon Landings (15 September)',
            sub: 'Cut northern supply lines and retook **Seoul in two weeks**',
            tone: 'gold',
          },
          {
            kicker: '3 · ROLLBACK TRAP',
            title: 'Push to the Yalu River',
            sub: 'Ignored **Zhou Enlai**, walking into **300,000 Chinese troops**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'October 1950',
        cards: [
          {
            kicker: 'SURVIVAL',
            title: 'Pusan & UN Backing',
            sub: 'Boycott and US sea power kept South Korea alive',
            stat: 'RES 83',
            tone: 'blue',
          },
          {
            kicker: 'TURNING POINT',
            title: 'Inchon Reversed the War',
            sub: '260 ships shattered northern lines behind Seoul',
            stat: '15 SEPT',
            tone: 'gold',
          },
          {
            kicker: 'OVERREACH',
            title: 'From Containment to Rollback',
            sub: 'Crossing to the **Yalu** triggered **Chinese entry**',
            stat: '300,000 PVA',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Over the Seawall at Inchon',
        image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
        caption: 'Lieutenant Baldomero Lopez leading US Marines over the Inchon seawall on 15 September 1950.',
        sourceTag: 'INCHON · 15 SEPT 1950',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Scaling Red Beach Under Fire',
        image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
        caption: 'US Marines climbing wooden scaling ladders onto Inchon’s rocky seawall under thick smoke.',
        sourceTag: 'RED BEACH · 15 SEPT 1950',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 58,
        originY: 42,
        scale: 1.62,
      },
      b2: {
        label: '2. UN Security Council & Boycott',
        image: '/images/aqa_conflict_asia/l02_b2_un_security_council_korea_1950.jpg',
        caption: 'US envoy Warren Austin holding a captured Soviet gun at the UN Security Council in 1950.',
        sourceTag: 'UN SECURITY COUNCIL · 1950',
        sourceMeta: 'UN / Archival Holding · Public Domain',
        originX: 50,
        originY: 42,
        scale: 1.13,
      },
      b3: {
        label: '3. Holding the Pusan Perimeter',
        image: '/images/aqa_conflict_asia/l02_s1_pusan_perimeter_nakdong_1950.jpg',
        caption: 'US 5th Regimental Combat Team crossing the Naktong River on assault boats near Pusan, August 1950.',
        sourceTag: 'NAKTONG RIVER · AUG 1950',
        sourceMeta: 'US Army NARA 349344 · Public Domain',
        originX: 48,
        originY: 56,
        scale: 1.14,
      },
      b4: {
        label: '4. Inchon’s 260-Ship Pincer',
        image: '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg',
        caption: 'US Marines approaching the Inchon seawall in landing craft armed with wooden scaling ladders, 15 September 1950.',
        sourceTag: 'LANDING CRAFT · 15 SEPT 1950',
        sourceMeta: 'US Dept. of Defense / NARA · Public Domain',
        originX: 48,
        originY: 58,
        scale: 1.13,
      },
      b5: {
        label: '5. Hardship & Rollback North',
        image: '/images/aqa_conflict_asia/l02_b4_korean_refugees_1951.jpg',
        caption: 'Korean civilian refugees trudging southwards through snow with bundled goods as front lines swept across Korea.',
        sourceTag: 'REFUGEE ROADS · 1950–51',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 58,
        scale: 1.14,
      },
      b6: {
        label: '6. Racing Toward the Yalu River',
        image: '/images/aqa_conflict_asia/l02_s3_macarthur_wonsan_korea_1950.jpg',
        caption: 'General Douglas MacArthur on board ship off Korea in autumn 1950 as UN forces pushed north toward the Yalu.',
        sourceTag: 'COMMAND DECK · AUTUMN 1950',
        sourceMeta: 'US Navy / NARA · Public Domain',
        originX: 48,
        originY: 42,
        scale: 1.13,
      },
      b7: {
        label: '7. Pusan to the Yalu River',
        image: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
        caption: 'Reference Map showing Pusan Perimeter defence, September 1950 Inchon landing, and October advance to the Yalu.',
        sourceTag: 'SYNTHESIS MAP · JUN–OCT 1950',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 50,
        originY: 48,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l02_b2_un_security_council_korea_1950.jpg',
            label: 'UN RESOLUTION 83',
            sub: 'Soviet boycott aids US',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l02_s1_pusan_perimeter_nakdong_1950.jpg',
            label: 'PUSAN TO INCHON',
            sub: 'Pincer frees Seoul',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
            label: 'YALU GAMBLE',
            sub: 'Rollback provokes China',
            tone: 'red',
          },
        ],
      },
      b8: {
        label: '8. Triumph Turns to Danger',
        image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
        caption: 'Lieutenant Baldomero Lopez leading US Marines over the Inchon seawall on 15 September 1950.',
        sourceTag: 'VERDICT · JUN–OCT 1950',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. On China’s Border',
        image: '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
        caption: 'Lieutenant Baldomero Lopez leading US Marines over the Inchon seawall on 15 September 1950.',
        sourceTag: 'EXAM TRANSFER · JUN–OCT 1950',
        sourceMeta: 'AQA Paper 1B · KT 1.2',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Inchon, September 1950. US Marines scale a high seawall under smoke—so how did the United Nations swing from near-defeat to the Chinese border?',
      'Within hours of June’s invasion, President Harry S. Truman vowed South Korea would not fall like 1930s Europe. <short pause> At the UN, envoy Warren Austin blamed Moscow for arming Pyongyang.',
      'Normally Russia would block UN action with its veto. <short pause> Yet Russia was boycotting the UN over seating Mao’s China. That mistake let Truman pass Resolution 83 and rally sixteen nations.',
      'Through summer 1950, northern divisions penned southern troops inside the Pusan Perimeter behind the Naktong River. <short pause> US ships rushed shells and tanks to Pusan, giving 90 per cent of coalition funds and troops.',
      'General Douglas MacArthur planned a bold counter-stroke behind enemy lines at Inchon. <short pause> Planners feared thirty-foot tides and deep mudflats. Yet 260 ships landed Marines on 15 September 1950 and freed Seoul.',
      'Back-and-forth battles inflicted horrific civilian suffering. Both northern units and Rhee’s police carried out executions, while US jets hit refugee roads. <short pause> Flushed with victory, Truman switched to rollback and captured Pyongyang.',
      'In October 1950, MacArthur split UN forces to race up both sides of Korea toward the Yalu River. <short pause> Troops heard promises they would be home by Christmas, even as Beijing prepared.',
      'Three turns reshaped 1950. <short pause> Moscow’s boycott unlocked UN backing at Pusan. Inchon’s pincer shattered North Korea, yet pushing north to the Yalu ignored Chinese Premier Zhou Enlai’s midnight warning.',
      'MacArthur brushed aside Beijing’s warning. Meanwhile, 300,000 Chinese soldiers were already marching secretly across the Yalu River into Korea’s frozen hills.',
      'Splitting columns across icy mountain valleys left UN forces exposed to ambush. Weeks later, bugles in the snow would shatter MacArthur’s dream and spark a bitter clash with President Truman.',
    ],
    quickCheckAns: [2, 0, 1],
  },

  lesson_3: {
    cover: {
      hookSub:
        'Press Play to explore US Marine aircraft on the frozen airstrip near Chosin Reservoir as two historians trace Chinese entry and Truman’s sacking of MacArthur.',
      provenance:
        'US Marine VMO-6 observation aircraft and transport planes beside fuel drums on the frozen makeshift airstrip at Hagaru-ri near Chosin Reservoir, December 1950 (USMC / NARA).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Beijing Enters Korea',
        date: 'Oct–Nov 1950',
        top: {
          kicker: 'MAO’S FEAR',
          title: 'Guard Manchuria’s Industry',
          sub: 'UN advance to the **Yalu** & US fleet near **Taiwan** alarmed Beijing',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'CHOSIN AMBUSH',
          title: '300,000 Chinese PVA Strike',
          sub: '**Peng Dehuai’s** night marches broke split UN columns',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Mao’s Intervention',
        date: 'October 1950',
        kicker: 'PEOPLE’S VOLUNTEER ARMY',
        num: 'Peng Dehuai’s PVA',
        sub: 'Shielded by **Soviet MiG-15 jets** to avoid formal world war',
        actions: [
          {
            label: '1 · BORDER THREAT',
            title: 'Manchurian Heartland',
            sub: 'Mao feared **US bases** on China’s northern border',
            tone: 'red',
          },
          {
            label: '2 · NIGHT TACTICS',
            title: '300,000 Troops',
            sub: 'Hid under **snow sheets** by day to dodge US bombers',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Winter Reversal',
        date: 'Nov 1950–Jan 1951',
        top: {
          kicker: 'MINUS THIRTY COLD',
          title: 'Retreat From Chosin',
          sub: 'Surrounded US Marines fought **sixty miles** south to the sea',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'CAPITAL LOST AGAIN',
          title: 'Seoul Retaken (Jan 1951)',
          sub: 'Chinese and northern armies pushed UN south of the **38th parallel**',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'White House vs Tokyo',
        date: 'March 1951',
        top: {
          kicker: 'TRUMAN’S LIMITED WAR',
          num: 'Hold the 38th Line',
          sub: 'General **Matthew Ridgway** rallied UN troops to retake Seoul safely',
          tone: 'blue',
        },
        pill: 'VS',
        bottom: {
          title: 'MacArthur Wants Total War',
          sub: 'Called for **naval blockades**, bombing China, and **30+ atom bombs**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Broken Chain of Command',
        date: 'Oct 1950–Mar 1951',
        kicker: 'WAKE ISLAND TO CONGRESS',
        num: 'Public Defiance',
        sub: 'MacArthur ignored **White House orders** against political statements',
        tone: 'gold',
        bullets: [
          'At **Wake Island** (Oct 1950) he swore China would stay out',
          'Threatened **Beijing directly**, sabotaging Truman’s March truce plan',
          'Wrote to Congress: **“There is no substitute for victory.”**',
        ],
      },
      {
        type: 'pair',
        badge: 'Civilian Authority',
        date: '11 April 1951',
        top: {
          kicker: 'JOINT CHIEFS AGREE',
          title: 'Truman Sacks MacArthur',
          sub: 'Dismissed on **11 April 1951** despite huge public anger',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'CONSTITUTIONAL RULE',
          title: 'Limited War Protected',
          sub: 'Prevented **nuclear war** with China and the USSR',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Reversal & Dismissal',
        date: 'Oct 1950–Apr 1951',
        rows: [
          {
            kicker: '1 · CHOSIN SHOCK',
            title: '300,000 PVA Troops Reverse War',
            sub: 'Night marches shattered UN hopes of ending war by Christmas',
            tone: 'red',
          },
          {
            kicker: '2 · STRATEGY CLASH',
            title: 'Limited War vs Atomic Escalation',
            sub: 'Truman feared **Soviet entry** if MacArthur bombed China',
            tone: 'gold',
          },
          {
            kicker: '3 · DISMISSAL',
            title: 'Civilian Control Upheld',
            sub: 'Firing a **five-star hero** protected presidential authority',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'April 1951',
        cards: [
          {
            kicker: 'BEIJING’S STEP',
            title: 'Guarding Manchuria',
            sub: 'UN advance near the Yalu forced **Mao’s entry**',
            stat: 'OCT 1950',
            tone: 'red',
          },
          {
            kicker: 'NUCLEAR RISK',
            title: 'Refusing World War Three',
            sub: 'Truman rejected **atomic attacks** across China',
            stat: 'LIMITED WAR',
            tone: 'gold',
          },
          {
            kicker: 'LEGACY',
            title: 'Civilian Supremacy',
            sub: 'Generals obey elected presidents, even in war',
            stat: '11 APRIL',
            tone: 'blue',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Frozen Airfield at Chosin',
        image: '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
        caption: 'US Marine VMO-6 aircraft and fuel drums on the frozen makeshift airstrip at Hagaru-ri near Chosin Reservoir, December 1950.',
        sourceTag: 'CHOSIN AIRSTRIP · DEC 1950',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Why Mao Entered Korea',
        image: '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
        caption: 'US Marine observation aircraft beside fuel barrels on the frozen Chosin plateau, December 1950.',
        sourceTag: 'VMO-6 · CHOSIN PLATEAU',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 48,
        originY: 52,
        scale: 1.62,
      },
      b2: {
        label: '2. People’s Volunteer Army Strikes',
        image: '/images/aqa_conflict_asia/l03_b2_chinese_pva_korea_1950.jpg',
        caption: 'Soldiers of China’s People’s Volunteer Army advancing in Korea, winter 1950–1951.',
        sourceTag: 'CHINESE PVA · WINTER 1950',
        sourceMeta: 'Archival Collection · Public Domain',
        originX: 54,
        originY: 56,
        scale: 1.14,
      },
      b3: {
        label: '3. Chosin Retreat & Loss of Seoul',
        image: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
        caption: 'Reference Map showing Chosin Reservoir, the Yalu River border, and the Chinese winter counter-offensive.',
        sourceTag: 'REFERENCE MAP · 1950–51',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 52,
        originY: 36,
        scale: 1.13,
      },
      b4: {
        label: '4. Ridgway vs MacArthur’s Atomic Plan',
        image: '/images/aqa_cold_war/l05_s1_macarthur_inchon_1950.jpg',
        caption: 'General Douglas MacArthur watching Korean operations through binoculars beside his command staff.',
        sourceTag: 'COMMAND CLASH · EARLY 1951',
        sourceMeta: 'US Dept. of Defense / NARA · Public Domain',
        originX: 44,
        originY: 46,
        scale: 1.14,
      },
      b5: {
        label: '5. Wake Island to Public Defiance',
        image: '/images/aqa_conflict_asia/l03_b4_truman_macarthur_wake_1950.jpg',
        caption: 'General MacArthur and President Truman meeting on Wake Island, 15 October 1950, before their public split.',
        sourceTag: 'WAKE ISLAND · 15 OCT 1950',
        sourceMeta: 'Harry S. Truman Library / NARA · Public Domain',
        originX: 50,
        originY: 38,
        scale: 1.13,
      },
      b6: {
        label: '6. Truman Sacks MacArthur',
        image: '/images/aqa_conflict_asia/l01_banner_korea_38th_parallel_1950.jpg',
        caption: 'UN patrol near Korea’s 38th parallel, where General Matthew Ridgway held a limited war front after April 1951.',
        sourceTag: '38TH PARALLEL · SPRING 1951',
        sourceMeta: 'Australian War Memorial P00716.015',
        originX: 54,
        originY: 54,
        scale: 1.14,
      },
      b7: {
        label: '7. Reversal, Civilians & Dismissal',
        image: '/images/aqa_conflict_asia/l02_b4_korean_refugees_1951.jpg',
        caption: 'Korean civilians fleeing through sub-zero January 1951 snow as Chinese forces pushed south past Seoul.',
        sourceTag: 'WINTER RETREAT · JAN 1951',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 58,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l03_b2_chinese_pva_korea_1950.jpg',
            label: 'CHINESE ENTRY',
            sub: '300,000 PVA strike',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l03_b4_truman_macarthur_wake_1950.jpg',
            label: 'WAKE ISLAND RIFT',
            sub: 'MacArthur defies Truman',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l02_b4_korean_refugees_1951.jpg',
            label: 'WINTER RETREAT',
            sub: 'Seoul lost; civilians flee',
            tone: 'blue',
          },
        ],
      },
      b8: {
        label: '8. Civilian Supremacy Held',
        image: '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
        caption: 'US Marine aircraft on the frozen airstrip near Chosin Reservoir, December 1950.',
        sourceTag: 'VERDICT · OCT 1950–APR 1951',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Toward Trench Stalemate',
        image: '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
        caption: 'US Marine aircraft on the frozen airstrip near Chosin Reservoir, December 1950.',
        sourceTag: 'EXAM TRANSFER · OCT 1950–APR 1951',
        sourceMeta: 'AQA Paper 1B · KT 1.3',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Chosin Plateau, December 1950. Marine planes evacuate frozen troops—so why did Chinese intervention reverse the war and cost MacArthur his job?',
      'As UN columns neared the Yalu River in October 1950, Mao Zedong feared US bases would threaten Manchuria’s factories. <short pause> Truman had also sent the US Seventh Fleet near Taiwan, deepening Beijing’s alarm.',
      'To avoid formal war with America, Mao named China’s force the People’s Volunteer Army under Marshal Peng Dehuai. <short pause> Marching by night under Soviet MiG-15 jets, 300,000 Chinese soldiers hid beneath snow sheets by day.',
      'Late in November 1950, bugles and mortars erupted in minus thirty cold. <short pause> At Chosin Reservoir, surrounded Marines battled sixty miles down frozen roads to the sea. By January 1951, Seoul fell again.',
      'In March 1951, General Matthew Ridgway rallied UN troops to retake Seoul near the 38th parallel. <short pause> Yet MacArthur demanded naval blockades, bombing China, Taiwanese soldiers, and thirty or more atomic bombs.',
      'At Wake Island in October 1950, MacArthur had promised Truman that China would stay out. <short pause> Now he broke orders, wrecked Truman’s March truce plan, and wrote that there was no substitute for victory.',
      'Backed by the Joint Chiefs of Staff, Truman sacked MacArthur on 11 April 1951. <short pause> Huge parades welcomed the general home as he told Congress: old soldiers never die, they just fade away.',
      'Three shocks turned Korea’s war around. <short pause> Fear for Manchuria drew 300,000 Chinese soldiers into Chosin. MacArthur’s push for atomic attacks clashed with Truman’s limited war, forcing his dismissal.',
      'Voters initially raged at Truman for firing a war hero. Yet dismissing MacArthur upheld civilian control over generals and stopped Korea from sparking a nuclear world war.',
      'With MacArthur gone and Ridgway holding near the 38th parallel, both armies dug deep into rocky ridges. Now began two agonising years of trench stalemate and stalled truce talks.',
    ],
    quickCheckAns: [0, 2, 1],
  },

  lesson_4: {
    cover: {
      hookSub:
        'Press Play to explore a US tank firing across Korea’s stalemate hills as two historians unpack Pyongyang bombing, Panmunjom POW rows, and the 1953 Armistice.',
      provenance:
        'US tank firing from a sandbagged ridge position stocked with spent shell casings along the 38th parallel stalemate front, c. 1952 (NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Stalemate & Air War',
        date: '1951–1953',
        top: {
          kicker: 'ROCKY HILLS',
          title: 'Trench Deadlock at the 38th',
          sub: 'Deep bunkers and minefields at **Pork Chop Hill** stalled breakthroughs',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'B-29 AIR CAMPAIGN',
          title: '600,000+ Tons of Bombs',
          sub: 'US raids flattened **Pyongyang** yet failed to break northern tunnels',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Aerial Devastation',
        date: '1951–1953',
        kicker: 'ATTRITION WARFARE',
        num: '600,000 Tons Dropped',
        sub: 'Heavy bombing levelled towns, dams, and rail lines across **North Korea**',
        actions: [
          {
            label: '1 · GROUND WAR',
            title: 'Sandbag Bunkers',
            sub: 'Two years of **costly hill fights** moved lines barely a mile',
            tone: 'gold',
          },
          {
            label: '2 · DEEP TUNNELS',
            title: 'Tunnels Held Out',
            sub: 'Northern forces dug factories and shelters **underground**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Truce Deadlock',
        date: 'July 1951–1953',
        top: {
          kicker: 'PANMUNJOM TENTS',
          title: 'POW Repatriation Row',
          sub: 'Nearly **half** of northern & Chinese captives refused return home',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'TWO YEARS LOST',
          title: 'Free Choice vs Forced Return',
          sub: '**Truman** backed voluntary choice while **Beijing** demanded all back',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: '1952–1953 Turning Points',
        date: 'Nov 1952–Mar 1953',
        top: {
          kicker: 'NOVEMBER 1952',
          num: 'Eisenhower Elected',
          sub: 'Flew to Korea and hinted at **widened strikes or atomic options**',
          tone: 'blue',
        },
        pill: 'UNLOCKED',
        bottom: {
          title: 'Stalin Dies (5 March 1953)',
          sub: 'New Soviet leaders told **Mao and Kim** to settle the POW row',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Ceasefire Signed',
        date: '27 July 1953',
        kicker: 'PANMUNJOM TRUCE',
        num: '4 km DMZ Buffer',
        sub: 'Signed by **UN, North Korea, and China**—without **Syngman Rhee**',
        tone: 'gold',
        bullets: [
          '**Operation Big Switch**: neutral inspectors checked prisoner choices',
          '**Four-kilometre DMZ** split Korea close to the 1950 line',
          'No formal **peace treaty** meant both Koreas stayed technically at war',
        ],
      },
      {
        type: 'pair',
        badge: 'Global Consequences',
        date: '1953 & Beyond',
        top: {
          kicker: 'HUMAN TOLL',
          title: 'Three Million Dead',
          sub: 'Mostly **Korean civilians**, **36,000 US** & **1,000+ British** troops',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'CONTAINMENT HARDENS',
          title: 'SEATO & Vietnam Aid',
          sub: 'US **quadrupled defence budgets** and funded **French forces**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Stalemate to Legacy',
        date: '1951–1953',
        rows: [
          {
            kicker: '1 · DEADLOCK',
            title: 'Hills & 600,000 Tons of Bombs',
            sub: 'Fierce attrition and **POW rows** dragged Panmunjom out for two years',
            tone: 'red',
          },
          {
            kicker: '2 · BREAKTHROUGH',
            title: 'Eisenhower & Stalin’s Death',
            sub: 'New leaders in Washington and Moscow sealed the **27 July 1953** truce',
            tone: 'gold',
          },
          {
            kicker: '3 · IMPACT',
            title: '3 Million Dead & Armed Asia',
            sub: 'Containment held the **38th parallel** and spread US cash into Vietnam',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'July 1953',
        cards: [
          {
            kicker: 'WHY IT DRAGGED',
            title: 'POW Repatriation',
            sub: 'Neither side yielded on captives until **Stalin died**',
            stat: '2 YEARS',
            tone: 'gold',
          },
          {
            kicker: 'HUMAN COST',
            title: 'Three Million Lives',
            sub: 'Cities flattened; **36,000 US** and **1,000+ UK** soldiers lost',
            stat: '3 MILLION',
            tone: 'red',
          },
          {
            kicker: 'COLD WAR SHIFT',
            title: 'SEATO & Indochina Aid',
            sub: 'Quadrupled US defence spending locked America into Asia',
            stat: 'DMZ SET',
            tone: 'blue',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Firing Across Stalemate Hills',
        image: '/images/aqa_conflict_asia/l04_b1_korean_war_trench_1952.jpg',
        caption: 'US tank firing from a sandbagged ridge stocked with spent shell casings along Korea’s stalemate front, 1952.',
        sourceTag: '38TH PARALLEL · 1952',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Trenches & Pork Chop Hill',
        image: '/images/aqa_conflict_asia/l04_b1_korean_war_trench_1952.jpg',
        caption: 'US tank firing over hillside bunkers along the dug-in Korean front line.',
        sourceTag: 'HILLTOP TRENCHES · 1951–53',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 54,
        originY: 48,
        scale: 1.62,
      },
      b2: {
        label: '2. 600,000 Tons Over Pyongyang',
        image: '/images/aqa_conflict_asia/l04_b3_pyongyang_bombing_damage_1951.jpg',
        caption: 'Shattered buildings and sandbags in Pyongyang (1951) after heavy US B-29 aerial bombing.',
        sourceTag: 'PYONGYANG RUINS · 1951',
        sourceMeta: 'Archival Repository · Public Domain',
        originX: 60,
        originY: 50,
        scale: 1.14,
      },
      b3: {
        label: '3. Panmunjom & the POW Deadlock',
        image: '/images/aqa_conflict_asia/l04_s2_korean_pow_exchange_1953.jpg',
        caption: 'Military Police and US Navy LST ships at Inchon harbour during Korean War operations and 1953 prisoner exchanges.',
        sourceTag: 'INCHON HARBOUR · 1953',
        sourceMeta: 'Australian War Memorial P04641.061',
        originX: 46,
        originY: 52,
        scale: 1.13,
      },
      b4: {
        label: '4. Eisenhower & Stalin’s Death',
        image: '/images/aqa_conflict_asia/l01_b4_mao_stalin_moscow_1950.jpg',
        caption: 'Joseph Stalin beside Mao Zedong: Stalin’s death on 5 March 1953 cleared Moscow’s roadblock to a truce.',
        sourceTag: 'MOSCOW SHIFT · MAR 1953',
        sourceMeta: 'Archival Holding · Public Domain',
        originX: 56,
        originY: 42,
        scale: 1.14,
      },
      b5: {
        label: '5. The 27 July 1953 Armistice',
        image: '/images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg',
        caption: 'Signature page of the Korean Armistice Agreement signed on 27 July 1953 by Kim Il Sung, Peng Dehuai, and Mark Clark.',
        sourceTag: 'PANMUNJOM · 27 JULY 1953',
        sourceMeta: 'UN / NARA Archival Copy · Public Domain',
        originX: 50,
        originY: 66,
        scale: 1.14,
      },
      b6: {
        label: '6. Human Cost & Global Impact',
        image: '/images/aqa_conflict_asia/l02_b4_korean_refugees_1951.jpg',
        caption: 'Korean civilians trudging across snowfields—part of a brutal three-year toll of three million dead.',
        sourceTag: 'HUMAN TOLL · 1950–1953',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 56,
        scale: 1.13,
      },
      b7: {
        label: '7. Stalemate, Truce & Legacy',
        image: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
        caption: 'Reference Map showing the 38th parallel DMZ and Panmunjom truce line after three years of war.',
        sourceTag: 'SYNTHESIS MAP · 1951–1953',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 50,
        originY: 52,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l04_b3_pyongyang_bombing_damage_1951.jpg',
            label: '600,000 TONS',
            sub: 'Bombs flattened cities',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg',
            label: '27 JULY ARMISTICE',
            sub: 'Stalin’s death unlocks deal',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l02_b4_korean_refugees_1951.jpg',
            label: '3 MILLION DEAD',
            sub: 'DMZ splits Korea',
            tone: 'blue',
          },
        ],
      },
      b8: {
        label: '8. Global Cold War Shifts',
        image: '/images/aqa_conflict_asia/l04_b1_korean_war_trench_1952.jpg',
        caption: 'US tank firing from a sandbagged ridge along the 38th parallel stalemate front, c. 1952.',
        sourceTag: 'VERDICT · 1951–1953',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Next Flashpoint: Indochina',
        image: '/images/aqa_conflict_asia/l04_b1_korean_war_trench_1952.jpg',
        caption: 'US tank firing from a sandbagged ridge along the 38th parallel stalemate front, c. 1952.',
        sourceTag: 'EXAM TRANSFER · 1951–1953',
        sourceMeta: 'AQA Paper 1B · KT 1.4',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'The 38th parallel, 1952. A tank fires across scarred Korean hills—so why did fighting drag on until 1953?',
      'From July 1951, neither army could break through without huge losses. <short pause> Both sides dug bunkers, trenches, and minefields on rocky ridges like Pork Chop Hill.',
      'Overhead, US B-29 bombers dropped over 600,000 tons of explosives across North Korea. <short pause> Raids flattened Pyongyang, dams, and rails, yet northern soldiers held out inside deep tunnels.',
      'Truce talks began at Panmunjom in July 1951. Envoys agreed on a front-line border, yet talks stalled for two years. <short pause> Nearly half of Communist POWs refused return, sparking a fierce row over voluntary repatriation.',
      'In November 1952, Dwight D. Eisenhower won the presidency and hinted at atomic options. <short pause> Then Joseph Stalin died on 5 March 1953. Moscow’s new leaders ordered Mao and Kim to settle.',
      'On 27 July 1953, UN, North Korean, and Chinese chiefs signed the Armistice at Panmunjom. Syngman Rhee refused to sign. <short pause> A four-kilometre DMZ split Korea, with no formal peace treaty.',
      'Three million people died, mostly civilians, alongside 36,000 US troops and over 1,000 British soldiers. <short pause> Washington quadrupled defence budgets, formed SEATO, and backed France in Vietnam while China stayed outside the UN.',
      'Follow the path from 1951 to 1953. <short pause> Two years of bombing and POW rows froze at Panmunjom until Stalin died, leaving three million dead and a permanent DMZ.',
      'Containment held South Korea and lifted UN prestige. Yet quadrupled US arms budgets and anti-communist alliances like SEATO quickly pulled Washington deeper into Asia.',
      'Just months after Korea’s guns fell silent, America was already paying most of France’s war bill in Indochina. Next, a jungle fortress called Dien Bien Phu dragged Washington into Vietnam.',
    ],
    quickCheckAns: [1, 2, 0],
  },

  lesson_5: {
    cover: {
      hookSub:
        'Press Play to explore delegates at the 1954 Geneva Conference as two historians unpack Dien Bien Phu, the 17th parallel split, Diem’s rule, and the birth of the Vietcong.',
      provenance:
        'International delegations seated at the Palais des Nations during the Geneva Conference on Indochina, 21 July 1954 (Palais des Nations Archive / Wikimedia Commons, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'End of French Rule',
        date: '1954–1960',
        top: {
          kicker: 'DIEN BIEN PHU (7 MAY 1954)',
          title: 'Giap Shatters French Empire',
          sub: 'Viet Minh porters hauled cannon up ridges despite **80% US funding**',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'GENEVA ACCORDS (JULY 1954)',
          title: '17th Parallel Split',
          sub: 'Temporary division promising **July 1956 unity elections**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Dien Bien Phu',
        date: '1946–1954',
        kicker: 'HO CHI MINH & GIAP',
        num: '80% US Funded',
        sub: 'Washington bankrolled **France’s colonial war** after Korea yet lost',
        actions: [
          {
            label: '1 · HAULED ARTILLERY',
            title: 'Jungle Ridges',
            sub: 'Porters carried heavy guns over peaks around **French bunkers**',
            tone: 'red',
          },
          {
            label: '2 · 7 MAY 1954',
            title: 'French Surrender',
            sub: 'Viet Minh raised their flag and ended **French rule**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Fragile Compromise',
        date: 'July 1954',
        top: {
          kicker: 'GENEVA CONFERENCE',
          title: 'Temporary Border Only',
          sub: 'Vietnam split at the **17th parallel**, banning **foreign army bases**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'PRESSURED COMPROMISE',
          title: '1956 Votes Promised',
          sub: '**China and the USSR** urged Ho Chi Minh to wait two years',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Cold War Fear vs Votes',
        date: '1954–1956',
        top: {
          kicker: 'EISENHOWER’S WARNING',
          num: 'Domino Theory',
          sub: 'Feared losing Vietnam would topple **Burma, Thailand, and India**',
          tone: 'blue',
        },
        pill: 'CANCELLED',
        bottom: {
          title: '1956 Elections Blocked',
          sub: '**80% of voters** would pick Ho Chi Minh, so Diem & US cancelled polls',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Saigon Police State',
        date: '1955–1959',
        kicker: 'US AID PROP',
        num: '$1 Billion & 900 Advisers',
        sub: 'Diem built a **corrupt dictatorship** reliant on Washington cash',
        tone: 'gold',
        bullets: [
          'Brother **Ngo Dinh Nhu’s secret police** jailed thousands of critics',
          'Rich **Catholics favoured** while **70% Buddhist majority** curbed',
          'Returned village **rice farms to landlords**, enraging peasants',
        ],
      },
      {
        type: 'pair',
        badge: 'Southern Revolt Born',
        date: '1959–1960',
        top: {
          kicker: 'SUPPLY TRAILS',
          title: 'Hanoi Opens Laos Routes',
          sub: 'In **1959**, weapons and trained southerners headed south',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'DECEMBER 1960',
          title: 'Birth of the Vietcong (NLF)',
          sub: 'Promised **land reform** and controlled rural nights',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Peace Lost (1954–1960)',
        date: '1954–1960',
        rows: [
          {
            kicker: '1 · VICTORY & SPLIT',
            title: 'Dien Bien Phu & Geneva',
            sub: 'Ended French rule yet drew a **17th parallel truce line**',
            tone: 'gold',
          },
          {
            kicker: '2 · VOTES CANCELLED',
            title: 'Domino Theory & Diem',
            sub: 'Backed a **corrupt Saigon regime** rather than risk a Ho Chi Minh win',
            tone: 'blue',
          },
          {
            kicker: '3 · INSURGENCY',
            title: 'NLF / Vietcong Founded (1960)',
            sub: 'Oppression and landlord rule pushed southern farmers into revolt',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'December 1960',
        cards: [
          {
            kicker: 'TRIGGER',
            title: 'Cancelled 1956 Polls',
            sub: 'Stopping national votes broke Geneva’s promise of unity',
            stat: '80% FOR HO',
            tone: 'blue',
          },
          {
            kicker: 'LOCAL ANGER',
            title: 'Diem Lost the Villages',
            sub: 'Police raids, **Catholic bias**, and landlord rents bred rebellion',
            stat: '70% BUDDHIST',
            tone: 'gold',
          },
          {
            kicker: 'CONSEQUENCE',
            title: 'Vietcong Controls Nights',
            sub: 'By 1960, southern insurgency pulled **US advisers** deeper in',
            stat: 'DEC 1960',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Inside the Geneva Conference',
        image: '/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg',
        caption: 'Delegations at the Palais des Nations during the Geneva Conference on Indochina, July 1954.',
        sourceTag: 'GENEVA · JULY 1954',
        sourceMeta: 'Palais des Nations Archive · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. France’s Collapse at Dien Bien Phu',
        image: '/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg',
        caption: 'British, Soviet, and Asian diplomats negotiating Vietnam’s future at Geneva in July 1954.',
        sourceTag: 'DIPLOMACY · GENEVA 1954',
        sourceMeta: 'Palais des Nations Archive · Public Domain',
        originX: 70,
        originY: 56,
        scale: 1.62,
      },
      b2: {
        label: '2. French Prisoners Leave Dien Bien Phu',
        image: '/images/aqa_conflict_asia/l05_b1_dien_bien_phu_1954.jpg',
        caption: 'Defeated French Union soldiers marching out of Dien Bien Phu under Viet Minh guard, May 1954.',
        sourceTag: 'DIEN BIEN PHU · MAY 1954',
        sourceMeta: 'Archival Holding · Public Domain',
        originX: 42,
        originY: 52,
        scale: 1.14,
      },
      b3: {
        label: '3. Victory Flag & the 17th Parallel',
        image: '/images/aqa_conflict_asia/l05_s1_ho_chi_minh_dien_bien_phu_1954.jpg',
        caption: 'Viet Minh soldiers raising their gold-star red flag atop General de Castries’ bunker at Dien Bien Phu, 7 May 1954.',
        sourceTag: 'COMMAND BUNKER · 7 MAY 1954',
        sourceMeta: 'Archival Collection · Public Domain',
        originX: 56,
        originY: 38,
        scale: 1.13,
      },
      b4: {
        label: '4. Domino Theory & Cancelled Elections',
        image: '/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg',
        caption: 'Reference Map showing Dien Bien Phu, the 17th parallel split, and early Ho Chi Minh Trail corridors.',
        sourceTag: 'REFERENCE MAP · 1954–1960',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 46,
        originY: 44,
        scale: 1.14,
      },
      b5: {
        label: '5. Diem’s Unpopular Saigon Regime',
        image: '/images/aqa_conflict_asia/l05_b3_diem_honor_guard_1957.jpg',
        caption: 'President Eisenhower greeting South Vietnam’s Ngo Dinh Diem at Washington airport, May 1957.',
        sourceTag: 'WASHINGTON · MAY 1957',
        sourceMeta: 'NARA RG 342 · Public Domain',
        originX: 42,
        originY: 48,
        scale: 1.13,
      },
      b6: {
        label: '6. Birth of the Vietcong (NLF)',
        image: '/images/aqa_conflict_asia/l05_b5_nlf_vietcong_guerrillas.jpg',
        caption: 'National Liberation Front (Vietcong) guerrillas gathered under jungle canopy after 1960.',
        sourceTag: 'NLF GUERRILLAS · 1960s',
        sourceMeta: 'US Army Center of Military History · Public Domain',
        originX: 50,
        originY: 46,
        scale: 1.14,
      },
      b7: {
        label: '7. Why Peace Failed (1954–1960)',
        image: '/images/aqa_cold_war/l06_b2_geneva_conference_1954.jpg',
        caption: 'Full view of the 1954 Geneva Conference hall where temporary partition hardened into long-term war.',
        sourceTag: 'SYNTHESIS · 1954–1960',
        sourceMeta: 'Geneva Plenary Archive · Public Domain',
        originX: 50,
        originY: 48,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l05_b1_dien_bien_phu_1954.jpg',
            label: 'DIEN BIEN PHU',
            sub: 'French empire falls',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l05_b3_diem_honor_guard_1957.jpg',
            label: 'US BACKS DIEM',
            sub: '1956 votes cancelled',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l05_b5_nlf_vietcong_guerrillas.jpg',
            label: 'VIETCONG BORN',
            sub: 'Dec 1960 insurgency',
            tone: 'red',
          },
        ],
      },
      b8: {
        label: '8. Countryside Under NLF Sway',
        image: '/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg',
        caption: 'International delegations at the 1954 Geneva Conference on Indochina.',
        sourceTag: 'VERDICT · 1954–1960',
        sourceMeta: 'Palais des Nations Archive · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. From French Colony to US War',
        image: '/images/aqa_conflict_asia/l05_banner_geneva_conference_1954.jpg',
        caption: 'International delegations at the 1954 Geneva Conference on Indochina.',
        sourceTag: 'EXAM TRANSFER · 1954–1960',
        sourceMeta: 'AQA Paper 1B · KT 2.1',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Geneva, July 1954. Diplomats gather to end French rule in Vietnam—so why did peace slip away so fast?',
      'Since 1946, Ho Chi Minh had fought French colonial armies. <short pause> America paid 80 per cent of France’s war bills after Korea, yet mobile Viet Minh fighters kept winning.',
      'At Dien Bien Phu in 1954, General Vo Nguyen Giap’s porters hauled heavy cannon up steep jungle ridges. <short pause> On 7 May 1954, France’s trapped fort fell, ending French rule across Indochina.',
      'In July 1954, Geneva diplomats split Vietnam temporarily along the 17th parallel. <short pause> China and Russia urged Ho Chi Minh to wait for free unity elections promised for July 1956, banning foreign bases.',
      'Guided by Domino Theory, President Dwight D. Eisenhower warned Burma, Thailand, and India could fall next. <short pause> Knowing 80 per cent of voters would pick Ho Chi Minh, Washington backed Ngo Dinh Diem in cancelling 1956 votes.',
      'One billion dollars in US aid and 900 advisers propped up Diem in Saigon. <short pause> Brother Nhu’s secret police jailed critics, Catholics took top posts over 70 per cent Buddhists, and landlords reclaimed peasant land.',
      'Pushback turned violent. In 1959, Hanoi reopened jungle paths through Laos to send guns south. <short pause> In December 1960, southern fighters launched the National Liberation Front—or Vietcong.',
      'Trace the break between 1954 and 1960. <short pause> Victory at Dien Bien Phu gave way to a temporary split, cancelled elections under Domino Theory, and Diem’s abuses creating the Vietcong.',
      'Promising land reform and fair rules, the Vietcong soon controlled wide parts of southern villages after dark. Diem’s regime survived only on American cash.',
      'As John F. Kennedy entered the White House in 1961, Saigon was losing the countryside. Soon Washington moved from quiet advice to combat troops and heavy bombers.',
    ],
    quickCheckAns: [0, 2, 1],
  },

  lesson_6: {
    cover: {
      hookSub:
        'Press Play to explore destroyer USS Maddox in the Gulf of Tonkin as two historians trace JFK’s advisers, Diem’s assassination, Tonkin, and Da Nang’s Marines.',
      provenance:
        'US Navy destroyer USS Maddox (DD-731) underway in the Gulf of Tonkin, August 1964 (Naval History and Heritage Command / NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'From Advice to War',
        date: '1961–1965',
        top: {
          kicker: 'KENNEDY’S SURGE',
          title: 'Advisers Jump 900 to 16,000',
          sub: '**Green Berets**, choppers & fenced **Strategic Hamlets** alienated peasants',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: 'AUGUST 1964',
          title: 'Tonkin Resolution Blank Cheque',
          sub: 'Gave **Lyndon B. Johnson** broad power for **Rolling Thunder** & Marines',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'JFK’s Escalation',
        date: '1961–1963',
        kicker: 'STRATEGIC HAMLETS',
        num: '16,000 US Advisers',
        sub: 'Raised from **900** after Berlin & Cuba setbacks scared Kennedy',
        actions: [
          {
            label: '1 · FENCED CAMPS',
            title: 'Strategic Hamlets',
            sub: 'Moved farmers from **ancestral graves** behind barbed wire',
            tone: 'gold',
          },
          {
            label: '2 · BACKFIRE',
            title: 'Recruits for NLF',
            sub: 'Uprooted villagers angrily joined **Vietcong patrols**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Saigon Collapse',
        date: 'May–Nov 1963',
        top: {
          kicker: 'BUDDHIST CRISIS',
          title: 'Monk Protest Shocked World',
          sub: '**Thich Quang Duc’s** Saigon sacrifice followed Hue pagoda shootings',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'CABLE 243',
          title: 'Diem Overthrown (2 Nov 1963)',
          sub: 'Saigon generals killed **Diem and Nhu** weeks before JFK died',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Gulf of Tonkin Incident',
        date: '2–4 August 1964',
        top: {
          kicker: 'FIRST CLASH',
          num: 'USS Maddox Fired On',
          sub: 'North Vietnamese boats hit **USS Maddox** on **2 August 1964**',
          tone: 'blue',
        },
        pill: 'DOUBT',
        bottom: {
          title: '4 August Attack Never Happened',
          sub: 'Stormy sonar **false alarm** still pushed **Johnson** to ask Congress',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'War Powers Without War',
        date: '7 August 1964',
        kicker: 'PUBLIC LAW 88-408',
        num: '88 to 2 Senate Vote',
        sub: 'House passed **unanimously** while Johnson faced hawk **Barry Goldwater**',
        tone: 'red',
        bullets: [
          'Let LBJ take **“all necessary measures”** against aggression',
          'Passed **without** a formal Congressional declaration of war',
          'Gave the White House an **open blank cheque** to escalate',
        ],
      },
      {
        type: 'pair',
        badge: 'Direct Combat Begins',
        date: 'Feb–Mar 1965',
        top: {
          kicker: 'PLEIKU & AIR RAIDS',
          title: 'Operation Rolling Thunder',
          sub: '**March 1965** launched three and a half years of **northern bombing**',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: '8 MARCH 1965',
          title: '3,500 Marines at Da Nang',
          sub: 'US troops reached **184,000** by year’s end & **536,000** in 1968',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Escalation Escalator',
        date: '1961–1965',
        rows: [
          {
            kicker: '1 · ADVISERS & COUP',
            title: '16,000 Troops & Cable 243',
            sub: 'Hamlets failed and **Diem’s murder** left Saigon in endless coups',
            tone: 'gold',
          },
          {
            kicker: '2 · GULF OF TONKIN',
            title: 'Blank-Cheque Resolution',
            sub: 'Unverified radar strike unlocked **88 to 2 Senate** war powers',
            tone: 'blue',
          },
          {
            kicker: '3 · GROUND WAR',
            title: 'Rolling Thunder & Da Nang',
            sub: 'March 1965 bombers and **3,500 Marines** launched full US combat',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1965',
        cards: [
          {
            kicker: 'WEAK ALLY',
            title: 'Diem’s Fall Left Chaos',
            sub: 'Backing the **November 1963 coup** trapped Washington',
            stat: 'CABLE 243',
            tone: 'gold',
          },
          {
            kicker: 'LEGAL KEY',
            title: 'Tonkin Blank Cheque',
            sub: 'Johnson bypassed formal war votes to escalate fast',
            stat: '88–2 VOTE',
            tone: 'blue',
          },
          {
            kicker: 'COMMITMENT',
            title: '184,000 Combat Troops',
            sub: 'Da Nang Marines turned an advisory mission into **America’s war**',
            stat: '536,000 PEAK',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. USS Maddox in the Tonkin Gulf',
        image: '/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg',
        caption: 'US Navy destroyer USS Maddox (DD-731) underway in the Gulf of Tonkin, August 1964.',
        sourceTag: 'USS MADDOX · AUG 1964',
        sourceMeta: 'Naval History & Heritage Command / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Advisers & Strategic Hamlets',
        image: '/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg',
        caption: 'Bow 731 of destroyer USS Maddox—catalyst for Congress’s August 1964 Gulf of Tonkin Resolution.',
        sourceTag: 'DD-731 · TONKIN GULF',
        sourceMeta: 'Naval History & Heritage Command / NARA · Public Domain',
        originX: 38,
        originY: 56,
        scale: 1.62,
      },
      b2: {
        label: '2. Helicopters & Barbed-Wire Villages',
        image: '/units/usa/assets/sources/vietnam_1963_us_army_helicopter_pd.jpg',
        caption: 'US Army H-21 Shawnee helicopter carrying South Vietnamese troops over flooded paddies, 1963.',
        sourceTag: 'ADVISORY BUILD-UP · 1963',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 44,
        originY: 36,
        scale: 1.14,
      },
      b3: {
        label: '3. Buddhist Crisis & Cable 243',
        image: '/images/aqa_conflict_asia/l06_b2_buddhist_protest_1963.jpg',
        caption: 'Armed troops and tear gas outside a Saigon pagoda during the 1963 Buddhist Crisis before Diem’s overthrow.',
        sourceTag: 'BUDDHIST CRISIS · 1963',
        sourceMeta: 'The National Archives, Kew · Public Domain',
        originX: 46,
        originY: 44,
        scale: 1.13,
      },
      b4: {
        label: '4. Confusion in the Gulf of Tonkin',
        image: '/images/aqa_conflict_asia/l06_s2_mcnamara_tonkin_briefing_1964.jpg',
        caption: 'Pentagon chief Robert McNamara and General Earle Wheeler at a Tonkin crisis briefing, August 1964.',
        sourceTag: 'PENTAGON BRIEFING · AUG 1964',
        sourceMeta: 'NARA · Public Domain',
        originX: 48,
        originY: 42,
        scale: 1.14,
      },
      b5: {
        label: '5. Johnson Signs the Tonkin Resolution',
        image: '/images/aqa_conflict_asia/l06_b4_lbj_tonkin_resolution_1964.jpg',
        caption: 'President Lyndon B. Johnson signing the Gulf of Tonkin Resolution at the White House, 10 August 1964.',
        sourceTag: 'TONKIN RESOLUTION · 10 AUG 1964',
        sourceMeta: 'LBJ Library / NARA · Public Domain',
        originX: 52,
        originY: 46,
        scale: 1.13,
      },
      b6: {
        label: '6. Da Nang Marines & Rolling Thunder',
        image: '/images/aqa_conflict_asia/l06_b5_marines_danang_1965.jpg',
        caption: 'US combat Marines wading ashore from landing craft onto Red Beach at Da Nang, 8 March 1965.',
        sourceTag: 'DA NANG · 8 MAR 1965',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 54,
        originY: 50,
        scale: 1.14,
      },
      b7: {
        label: '7. From Advisers to Full War',
        image: '/images/aqa_conflict_asia/l06_b3_f105_rolling_thunder_1965.jpg',
        caption: 'US Air Force F-105 Thunderchief jets dropping bombs over North Vietnam during Operation Rolling Thunder.',
        sourceTag: 'SYNTHESIS · 1961–1965',
        sourceMeta: 'USAF / NARA · Public Domain',
        originX: 52,
        originY: 46,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l06_b2_buddhist_protest_1963.jpg',
            label: '1963 COUP CHAOS',
            sub: 'Diem falls after Cable 243',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l06_b4_lbj_tonkin_resolution_1964.jpg',
            label: 'TONKIN BLANK CHEQUE',
            sub: 'Senate backs LBJ 88–2',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l06_b5_marines_danang_1965.jpg',
            label: 'DA NANG LANDING',
            sub: 'Ground war starts 1965',
            tone: 'red',
          },
        ],
      },
      b8: {
        label: '8. Troops Surge to 536,000',
        image: '/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg',
        caption: 'Destroyer USS Maddox (DD-731) underway in the Gulf of Tonkin, August 1964.',
        sourceTag: 'VERDICT · 1961–1965',
        sourceMeta: 'Naval History & Heritage Command / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Inside a Jungle Guerrilla War',
        image: '/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg',
        caption: 'Destroyer USS Maddox (DD-731) underway in the Gulf of Tonkin, August 1964.',
        sourceTag: 'EXAM TRANSFER · 1961–1965',
        sourceMeta: 'AQA Paper 1B · KT 2.2',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Gulf of Tonkin, August 1964. US destroyer Maddox sails into contested waters—so how did advisers become a massive American war?',
      'After Berlin and Cuba clashes, John F. Kennedy feared looking weak. <short pause> He raised US advisers in South Vietnam from 900 to 16,000, sending helicopters and Green Berets.',
      'Alongside 16,000 US advisers, Kennedy backed Strategic Hamlets in 1962, fencing villagers behind barbed wire. <short pause> Tearing families from ancestral graves angered farmers and sent fresh recruits straight to the Vietcong.',
      'In May 1963, Diem’s troops shot Buddhists in Hue. Weeks later, monk Thich Quang Duc burned himself to death in Saigon. <short pause> US Cable 243 backed plotters, and generals killed Diem on 2 November 1963.',
      'Weeks later Kennedy died, and Lyndon B. Johnson vowed never to lose Vietnam. <short pause> On 2 August 1964, North Vietnamese boats fired on USS Maddox. A second stormy attack on 4 August never happened.',
      'Running against hawk Barry Goldwater, Johnson asked Congress for broad war powers. <short pause> On 7 August 1964, the House backed the Tonkin Resolution unanimously and the Senate voted 88 to 2.',
      'After Vietcong sappers hit Pleiku, Johnson launched Operation Rolling Thunder bombers in March 1965. <short pause> On 8 March 1965, 3,500 combat Marines landed at Da Nang, turning advice into full ground war.',
      'Follow the three steps into war. <short pause> Strategic Hamlets and Diem’s overthrow bred Saigon chaos, Tonkin gave Johnson a legal blank cheque, and Da Nang Marines locked America into ground combat.',
      'By the end of 1965, 184,000 American troops were fighting across South Vietnam. That total peaked at 536,000 soldiers in 1968.',
      'Yet half a million troops armed with supersonic jets were about to collide with hidden tunnels and village guerrillas. Next, we ask why US firepower could not break the Vietcong.',
    ],
    quickCheckAns: [2, 1, 0],
  },

  lesson_7: {
    cover: {
      hookSub:
        'Press Play to explore Operation Crimp near Bien Hoa in January 1966 as two historians compare Vietcong guerrilla tunnels against Search and Destroy, napalm, and Agent Orange.',
      provenance:
        'Sergeant Richard McConchie watching a suspected Vietcong hut and rice cache burn near Bien Hoa during Operation Crimp, 14 January 1966 (NARA RG 111, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Asymmetric War',
        date: '1965–1968',
        top: {
          kicker: 'VIETCONG TACTICS',
          title: 'Tunnels, Traps & Peasant Dress',
          sub: '**Cu Chi tunnels** & bamboo **punji stakes** blunted US sweeps',
          tone: 'gold',
        },
        connector: 'VS',
        bottom: {
          kicker: 'US HIGH-TECH WAR',
          title: 'Hueys, Body Counts & Chemicals',
          sub: '**Search and Destroy**, **napalm** & **Agent Orange** lost rural trust',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Invisible Fighters',
        date: '1965–1968',
        kicker: 'GUERRILLA METHODS',
        num: 'No Front Line',
        sub: 'Vietcong struck fast at night and vanished into **villages**',
        actions: [
          {
            label: '1 · CU CHI TUNNELS',
            title: 'Underground Cities',
            sub: 'Hid **bunk rooms, workshops, and clinics** safe beneath US patrols',
            tone: 'gold',
          },
          {
            label: '2 · BOOBY TRAPS',
            title: 'Punji Stakes & Mines',
            sub: 'Smeared **bamboo spikes** crippled patrols and sapped nerve',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Lifelines Under Canopy',
        date: '1965–1968',
        top: {
          kicker: 'PEASANT SUPPORT',
          title: 'Fish in the Village Sea',
          sub: 'Helped harvest **rice** while targeting **Saigon tax officials**',
          tone: 'green',
        },
        connector: '→',
        bottom: {
          kicker: 'HO CHI MINH TRAIL',
          title: 'Laos & Cambodia Routes',
          sub: 'Bicycles hauled **Soviet guns and rice** repaired nightly under trees',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Search & Destroy',
        date: '1965–1968',
        top: {
          kicker: 'GENERAL WESTMORELAND',
          num: 'Body-Count Attrition',
          sub: '**UH-1 Huey choppers** dropped troops onto suspected hamlets',
          tone: 'blue',
        },
        pill: 'BACKFIRED',
        bottom: {
          title: 'Zippo Raids & 25,000 Dead/Yr',
          sub: 'Burning thatched huts pushed grieving farmers to **the Vietcong**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Bombs & Defoliants',
        date: '1965–1968',
        kicker: 'ROLLING THUNDER & CHEMICALS',
        num: '20M Gallons Sprayed',
        sub: 'Dropped more bombs than **Allies in WWII** yet failed to break Hanoi',
        tone: 'red',
        bullets: [
          'Rural North Vietnam lacked **big industrial targets** to smash',
          '**Napalm** burning jelly seared flesh and shocked global television',
          '**Agent Orange** stripped forest leaves, ruined crops, and caused cancers',
        ],
      },
      {
        type: 'pair',
        badge: 'Voices Along the Trail',
        date: '1968–1970',
        top: {
          kicker: 'DR ĐẶNG THÙY TRÂM',
          title: 'Torchlight Jungle Clinic',
          sub: 'Hanoi surgeon treated wounded fighters in **Quang Ngai (1968–70)**',
          tone: 'green',
        },
        connector: '↓',
        bottom: {
          kicker: 'WARTIME DIARY',
          title: 'Courage Bombs Could Not Break',
          sub: 'Notebooks preserved by a **US translator** showed deep resolve',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Why Firepower Stalled',
        date: '1965–1968',
        rows: [
          {
            kicker: '1 · GUERRILLAS',
            title: 'Tunnels, Traps & Trail Bikes',
            sub: 'Hid beneath US bombers while **peasant networks** fed fighters',
            tone: 'gold',
          },
          {
            kicker: '2 · ALIENATED VILLAGES',
            title: 'Zippo Raids & Body Counts',
            sub: '25,000 civilian deaths a year wrecked **hearts and minds**',
            tone: 'red',
          },
          {
            kicker: '3 · CHEMICALS & GRIT',
            title: 'Rolling Thunder vs Endurance',
            sub: '20 million gallons of **Agent Orange** could not break trail morale',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1965–1968',
        cards: [
          {
            kicker: 'VIETCONG EDGE',
            title: 'Patience & Village Roots',
            sub: 'Cu Chi tunnels & the **Ho Chi Minh Trail** kept war moving',
            stat: 'CU CHI',
            tone: 'gold',
          },
          {
            kicker: 'US FLAW',
            title: 'Firepower Over Trust',
            sub: 'Napalm, **Zippo raids**, and **Agent Orange** turned villagers hostile',
            stat: '25,000/YR',
            tone: 'red',
          },
          {
            kicker: 'ENDURANCE',
            title: 'Human Resolve Held',
            sub: 'Witnesses like **Dr Đặng Thùy Trâm** proved bombs failed',
            stat: '1968–70',
            tone: 'green',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Operation Crimp Burning Hut',
        image: '/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg',
        caption: 'Sergeant Richard McConchie watching a suspected Vietcong hut burn near Bien Hoa, 14 January 1966.',
        sourceTag: 'OPERATION CRIMP · JAN 1966',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Guerrilla Dress & Cu Chi Tunnels',
        image: '/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg',
        caption: 'Flames engulfing a thatched roof as US infantry swept suspected Vietcong villages in 1966.',
        sourceTag: 'VILLAGE SWEEP · JAN 1966',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 44,
        originY: 48,
        scale: 1.62,
      },
      b2: {
        label: '2. Inside the Cu Chi Tunnels',
        image: '/images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg',
        caption: 'An American tunnel rat peering into a narrow Vietcong Cu Chi shaft with torch and pistol, January 1967.',
        sourceTag: 'CU CHI TUNNELS · JAN 1967',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 46,
        scale: 1.14,
      },
      b3: {
        label: '3. Bicycles on the Ho Chi Minh Trail',
        image: '/images/aqa_conflict_asia/l07_b2_ho_chi_minh_trail_bicycles.jpg',
        caption: 'Porters pushing loaded supply bicycles along the Ho Chi Minh Trail under tree cover, 1966.',
        sourceTag: 'HO CHI MINH TRAIL · 1966',
        sourceMeta: 'NARA / Library of Congress · Public Domain',
        originX: 54,
        originY: 46,
        scale: 1.13,
      },
      b4: {
        label: '4. Huey Choppers & Zippo Raids',
        image: '/images/aqa_conflict_asia/l07_b3_huey_air_cavalry_1966.jpg',
        caption: 'US troops jumping from a UH-1 Huey helicopter onto a jungle ridge during 1966 Search and Destroy sweeps.',
        sourceTag: 'SEARCH & DESTROY · 1966',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 50,
        originY: 46,
        scale: 1.14,
      },
      b5: {
        label: '5. Napalm & Agent Orange Spraying',
        image: '/images/aqa_conflict_asia/l07_b4_agent_orange_c123.jpg',
        caption: 'Four US C-123 Ranch Hand aircraft spraying Agent Orange defoliant across South Vietnamese forests.',
        sourceTag: 'AGENT ORANGE · c. 1966',
        sourceMeta: 'USAF Historical Research Agency · Public Domain',
        originX: 52,
        originY: 50,
        scale: 1.13,
      },
      b6: {
        label: '6. Field Medicine & Endurance',
        image: '/images/aqa_conflict_asia/l07_s4_vietnam_field_medic.jpg',
        caption: 'A combat medic bandaging a wounded comrade’s knee in dense undergrowth in South Vietnam, 1966.',
        sourceTag: 'FIELD MEDICINE · 1966',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 52,
        originY: 44,
        scale: 1.14,
      },
      b7: {
        label: '7. B-52 Power vs Jungle Patience',
        image: '/images/aqa_conflict_asia/l07_s1_b52_rolling_thunder.jpg',
        caption: 'US Air Force B-52 Stratofortress dropping bombs during Operation Rolling Thunder.',
        sourceTag: 'SYNTHESIS · 1965–1968',
        sourceMeta: 'USAF / NARA · Public Domain',
        originX: 54,
        originY: 46,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l07_b1_cu_chi_tunnel_1967.jpg',
            label: 'CU CHI TUNNELS',
            sub: 'Guerrillas dodge jets',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l07_b3_huey_air_cavalry_1966.jpg',
            label: 'SEARCH & DESTROY',
            sub: 'Zippo raids lose villages',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l07_s1_b52_rolling_thunder.jpg',
            label: 'ROLLING THUNDER',
            sub: 'Bombs fail to break will',
            tone: 'blue',
          },
        ],
      },
      b8: {
        label: '8. Notebooks Outlast Bombs',
        image: '/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg',
        caption: 'Sergeant Richard McConchie beside a burning village hut near Bien Hoa, 14 January 1966.',
        sourceTag: 'VERDICT · 1965–1968',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Shock of 1968 Ahead',
        image: '/images/aqa_conflict_asia/l07_banner_search_and_destroy_1966.jpg',
        caption: 'Sergeant Richard McConchie beside a burning village hut near Bien Hoa, 14 January 1966.',
        sourceTag: 'EXAM TRANSFER · 1965–1968',
        sourceMeta: 'AQA Paper 1B · KT 2.3',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Bien Hoa, January 1966. Fire engulfs a thatched village hut—so why did huge US firepower fail to beat the Vietcong?',
      'Outgunned by jets and choppers, the Vietcong fought a patient guerrilla war. <short pause> Wearing black peasant clothes, fighters hit patrols at night and melted back into fields.',
      'Hidden bamboo punji stakes maimed patrols and bred constant fear. <short pause> Outside Saigon, deep Cu Chi tunnels hid workshops and clinics safe under trapdoors.',
      'Vietcong fighters helped plant rice while targeting Saigon tax men, acting as fish in the peasant sea. <short pause> Down the Ho Chi Minh Trail in Laos and Cambodia, bicycles hauled guns past nightly bombs.',
      'US commander General William Westmoreland chased enemy body counts. <short pause> Huey choppers dropped troops in Search and Destroy sweeps. Burning huts with Zippo lighters killed 25,000 civilians a year and angered villagers.',
      'In Operation Rolling Thunder, US jets dropped more explosives than Allies dropped in World War Two. <short pause> Napalm burned villages, while planes sprayed twenty million gallons of toxic Agent Orange.',
      'Hanoi surgeon Dr Đặng Thùy Trâm ran a hidden clinic in Quang Ngai from 1968 to 1970. <short pause> Operating by torchlight as bombs shook the earth, her diary showed deep Vietnamese grit.',
      'Compare both sides from 1965 to 1968. <short pause> Tunnels and trail bicycles shielded guerrillas, while Search and Destroy, napalm, and Agent Orange turned southern villages against America.',
      'Zippo raids killed 25,000 civilians a year, yet Dr Đặng Thùy Trâm’s preserved notebooks revealed courage bombs could never crush.',
      'In late 1967, General Westmoreland promised Americans light at the end of the tunnel. Weeks later, the shock 1968 Tet Offensive shattered that claim on evening news.',
    ],
    quickCheckAns: [1, 0, 2],
  },

  lesson_8: {
    cover: {
      hookSub:
        'Press Play to explore US Marines fighting through ruined Hue in February 1968 as two historians examine the Tet Offensive, Walter Cronkite, and the My Lai Massacre.',
      provenance:
        'US Marines advancing beside an M48 tank along a shattered brick wall in Hue during the Tet Offensive, February 1968 (USMC / NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Year of Shock',
        date: '1968–1969',
        top: {
          kicker: '31 JANUARY 1968',
          title: 'Tet Offensive Across 100+ Towns',
          sub: '**70,000 fighters** stormed **Saigon’s US Embassy** and ancient **Hue**',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: '16 MARCH 1968',
          title: 'My Lai & Credibility Gap',
          sub: 'Nightly TV shocks & **500 murdered villagers** broke US belief',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Truce Shattered',
        date: 'Jan–Feb 1968',
        kicker: 'TET OFFENSIVE',
        num: '40,000 NLF Lost',
        sub: 'Military defeat for **Vietcong**—yet a huge **TV propaganda shock**',
        actions: [
          {
            label: '1 · SAIGON EMBASSY',
            title: '19 Sappers on TV',
            sub: 'Fighting inside the **embassy yard** mocked upbeat US boasts',
            tone: 'red',
          },
          {
            label: '2 · ANCIENT HUE',
            title: '25 Days of Siege',
            sub: 'Brutal house-to-house battle left **thousands dead**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Credibility Gap Opens',
        date: 'February 1968',
        top: {
          kicker: 'WALTER CRONKITE (27 FEB)',
          title: '“Mired in Stalemate”',
          sub: 'LBJ sighed: **“If I’ve lost Cronkite, I’ve lost Middle America”**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'HOME FRONT FRACTURES',
          title: 'Eugene McCarthy Gains Support',
          sub: 'Upbeat **victory boasts** collapsed across evening living-room screens',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Johnson Steps Back',
        date: '31 March 1968',
        top: {
          kicker: 'WESTMORELAND’S REQUEST',
          num: '206,000 More Troops',
          sub: 'Commanders begged for **massive new call-ups** after Tet losses',
          tone: 'red',
        },
        pill: 'SHIFT',
        bottom: {
          title: 'LBJ Quits Race & Opens Talks',
          sub: 'Halted **most bombing** and withdrew from 1968 election',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Atrocity at My Lai',
        date: '16 March 1968',
        kicker: 'CHARLIE COMPANY',
        num: '500 Villagers Killed',
        sub: 'Swept unarmed **My Lai hamlet** in Quang Ngai province under Lt. Calley',
        tone: 'red',
        bullets: [
          'Soldiers forced **women, elders & children** into irrigation ditches',
          'Ordered by **Lt. William Calley**, troops opened fire at close range',
          'Roughly **500 unarmed civilians** were murdered with almost zero Vietcong fire',
        ],
      },
      {
        type: 'pair',
        badge: 'Rescue & Cover-Up',
        date: '1968–1969',
        top: {
          kicker: 'HUGH THOMPSON (16 MAR 1968)',
          title: 'Chopper Pilot Halted Killing',
          sub: 'Landed between troops and **ten survivors** while ordering gunners to cover them',
          tone: 'green',
        },
        connector: '↓',
        bottom: {
          kicker: 'RIDENHOUR & HERSH',
          title: '20-Month Cover-Up Exposed',
          sub: 'Army hid **My Lai** until **November 1969** photos broke US moral claims',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Turning Points of 1968',
        date: '1968–1969',
        rows: [
          {
            kicker: '1 · TET OFFENSIVE',
            title: '70,000 Hit 100+ Cities (Jan 1968)',
            sub: 'Military loss of **40,000 NLF** yet ruined US public confidence',
            tone: 'red',
          },
          {
            kicker: '2 · CRONKITE & LBJ',
            title: 'Stalemate & Withdrawal (Mar 1968)',
            sub: 'Johnson offered **peace talks** and dropped out of 1968 election',
            tone: 'blue',
          },
          {
            kicker: '3 · MY LAI & COVER-UP',
            title: '500 Dead & 1969 Exposure',
            sub: '**Hugh Thompson’s rescue** and Seymour Hersh stripped away US moral claims',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1968–1969',
        cards: [
          {
            kicker: 'MILITARY PARADOX',
            title: 'Won the Battle, Lost the Home Front',
            sub: 'Embassy combat broke Westmoreland’s promise of looming victory',
            stat: '70,000 TET',
            tone: 'red',
          },
          {
            kicker: 'POLITICAL SHOCK',
            title: 'Johnson Exited & Talks Opened',
            sub: 'Cronkite’s broadcast sealed the shift from escalation to exit',
            stat: '31 MARCH',
            tone: 'blue',
          },
          {
            kicker: 'MORAL COLLAPSE',
            title: 'My Lai Shattered Claims',
            sub: '500 deaths & twenty-month cover-up fuelled outrage',
            stat: 'NOV 1969',
            tone: 'gold',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Tank & Marines in Hue',
        image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
        caption: 'US Marines beside an M48 tank along a shattered wall in Hue during the Tet Offensive, February 1968.',
        sourceTag: 'BATTLE OF HUE · FEB 1968',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Tet Strikes Across 100+ Towns',
        image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
        caption: 'Marines crouching behind armour in Hue during twenty-five days of fierce Tet street fighting.',
        sourceTag: 'HUE CITADEL · FEB 1968',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 48,
        originY: 48,
        scale: 1.62,
      },
      b2: {
        label: '2. Saigon Embassy Raid & Credibility Gap',
        image: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg',
        caption: 'US guards and press photographers outside the Saigon US Embassy after the 31 January 1968 Tet raid.',
        sourceTag: 'SAIGON EMBASSY · 31 JAN 1968',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 50,
        originY: 54,
        scale: 1.14,
      },
      b3: {
        label: '3. Walter Cronkite Calls Stalemate',
        image: '/images/aqa_conflict_asia/l08_b3_walter_cronkite_hue_1968.jpg',
        caption: 'CBS anchor Walter Cronkite interviewing in Hue with a TV crew, February 1968, before calling the war a stalemate.',
        sourceTag: 'CBS NEWS IN HUE · FEB 1968',
        sourceMeta: 'NARA · Public Domain',
        originX: 50,
        originY: 40,
        scale: 1.13,
      },
      b4: {
        label: '4. Johnson Quits the 1968 Race',
        image: '/images/aqa_conflict_asia/l08_b4_lbj_withdrawal_1968.jpg',
        caption: 'President Lyndon B. Johnson addressing television viewers on 31 March 1968 to open talks and quit re-election.',
        sourceTag: 'WHITE HOUSE · 31 MAR 1968',
        sourceMeta: 'LBJ Library / NARA · Public Domain',
        originX: 44,
        originY: 38,
        scale: 1.14,
      },
      b5: {
        label: '5. Tragedy at My Lai',
        image: '/images/aqa_conflict_asia/l08_s3_my_lai_burning_1968.jpg',
        caption: 'US Army photographer Ronald Haeberle’s picture of a soldier setting fire to a home at My Lai, 16 March 1968.',
        sourceTag: 'MY LAI · 16 MAR 1968',
        sourceMeta: 'Peers Inquiry Exhibit P-14 / NARA · Public Domain',
        originX: 42,
        originY: 42,
        scale: 1.13,
      },
      b6: {
        label: '6. Hugh Thompson’s Rescue & Exposure',
        image: '/images/aqa_conflict_asia/l08_b5_peers_inquiry_my_lai_1970.jpg',
        caption: 'Aerial view from a US helicopter overlooking smoke rising over My Lai paddy fields on 16 March 1968.',
        sourceTag: 'CHOPPER VIEW · MY LAI 1968',
        sourceMeta: 'Peers Inquiry / NARA · Public Domain',
        originX: 52,
        originY: 46,
        scale: 1.14,
      },
      b7: {
        label: '7. Hue, Saigon & My Lai Mapped',
        image: '/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg',
        caption: 'Reference Map showing 1968 Tet strikes in Saigon and Hue alongside My Lai in Quang Ngai province.',
        sourceTag: 'SYNTHESIS MAP · 1968',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 54,
        originY: 56,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg',
            label: 'TET CREDIBILITY GAP',
            sub: 'Embassy raid on TV',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l08_b4_lbj_withdrawal_1968.jpg',
            label: 'LBJ STEPS DOWN',
            sub: '31 March speech',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l08_b5_peers_inquiry_my_lai_1970.jpg',
            label: 'MY LAI EXPOSURE',
            sub: 'Thompson & Hersh 1969',
            tone: 'gold',
          },
        ],
      },
      b8: {
        label: '8. Moral Claims Shattered',
        image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
        caption: 'US Marines advancing beside an M48 tank in ruined Hue during the Tet Offensive, February 1968.',
        sourceTag: 'VERDICT · 1968–1969',
        sourceMeta: 'US Marine Corps / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Nixon’s Exit Dilemma',
        image: '/images/aqa_conflict_asia/l08_banner_tet_hue_marines_1968.jpg',
        caption: 'US Marines advancing beside an M48 tank in ruined Hue during the Tet Offensive, February 1968.',
        sourceTag: 'EXAM TRANSFER · 1968–1969',
        sourceMeta: 'AQA Paper 1B · KT 2.4',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Hue, February 1968. US Marines push past shattered city walls—so why did Tet and My Lai shatter American belief in victory?',
      'Before dawn on 31 January 1968, 70,000 communist fighters broke a truce to launch the Tet Offensive. <short pause> Nineteen sappers stormed Saigon’s US Embassy, while Hue endured twenty-five bloody days.',
      'On the battlefield, Tet failed: no southern uprising came, and US and ARVN troops killed 40,000 NLF fighters. <short pause> Yet live TV embassy combat blew open a huge credibility gap at home.',
      'Visiting Hue, trusted CBS anchor Walter Cronkite warned on 27 February 1968 that war was stuck in stalemate. <short pause> Johnson sighed he had lost Middle America, while rival Eugene McCarthy gained.',
      'General Westmoreland requested 206,000 more soldiers. Instead, President Johnson spoke on television on 31 March 1968. <short pause> He opened peace talks, trimmed bombing, and stunned America by quitting re-election.',
      'Days earlier, on 16 March 1968, US Charlie Company swept My Lai hamlet under Lieutenant William Calley. <short pause> Soldiers drove unarmed women, elders, and small children into ditches and murdered roughly five hundred.',
      'Overhead, chopper pilot Warrant Officer Hugh Thompson landed between troops and villagers, rescuing ten survivors. <short pause> Officers hid the crime until soldier Ronald Ridenhour alerted Congress.',
      'Put 1968’s two shocks side by side. <short pause> Tet destroyed faith in official victory boasts and drove Johnson out, while My Lai stripped away moral support once exposed in 1969.',
      'After 70,000 Tet fighters struck in 1968, Seymour Hersh exposed My Lai in November 1969. Only Calley faced conviction, leaving US moral claims in ruins.',
      'In November 1968, voters turned to Richard Nixon promising peace with honour. Yet his plan to pull troops out while bombing neighbours was about to widen the war.',
    ],
    quickCheckAns: [1, 2, 0],
  },

  lesson_9: {
    cover: {
      hookSub:
        'Press Play to explore South Vietnamese armoured columns rolling into Cambodia in 1970 as two historians trace Vietnamisation, Operation Menu, Laos, and China diplomacy.',
      provenance:
        'Column of South Vietnamese ARVN M113 armoured carriers advancing into Cambodia during the Spring 1970 incursion (Department of Defense / NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Drawdown & Escalation',
        date: '1969–1972',
        top: {
          kicker: 'VIETNAMISATION',
          title: 'US Troops Drop 536,000 to 30,000',
          sub: 'Trained **ARVN** to fight alone under **Nixon’s Peace with Honour**',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: 'SECRET EXPANSION',
          title: 'Cambodia & Laos Raids Backfire',
          sub: '**Operation Menu** & **1970 incursion** sparked college strikes & Khmer Rouge',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Nixon & Kissinger',
        date: '1968–1972',
        kicker: 'NIXON DOCTRINE',
        num: 'Peace With Honour',
        sub: '**Henry Kissinger** met Hanoi’s **Le Duc Tho** secretly in Paris',
        actions: [
          {
            label: '1 · NO SUDDEN EXIT',
            title: 'Guard US Standing',
            sub: 'Nixon refused rapid retreat that could shake **Cold War allies**',
            tone: 'blue',
          },
          {
            label: '2 · CASH & AIR COVER',
            title: 'Local Foot Soldiers',
            sub: 'Asian allies fought on land while America sent **jets and funds**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Vietnamisation Tested',
        date: '1969–1972',
        top: {
          kicker: 'TROOP CUTS',
          title: 'From 536,000 Under 30,000',
          sub: 'Remaining US draftees hated risking life as **“last to die”**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'SAIGON FLAWS',
          title: 'Corrupt & Fragile ARVN',
          sub: 'Modern tanks could not cure **low pay** and **high desertions**',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Hidden Bombing',
        date: 'March 1969–1970',
        top: {
          kicker: 'OPERATION MENU',
          num: '110,000 Tons Dropped',
          sub: '**3,600 secret B-52 raids** hit neutral Cambodia with faked logs',
          tone: 'red',
        },
        pill: 'FALLOUT',
        bottom: {
          title: 'Drove Peasants to Khmer Rouge',
          sub: 'Bombing wrecked villages and boosted **Pol Pot’s brutal rebels**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Borders Crossed',
        date: '1970–1971',
        kicker: 'CAMBODIA & LAOS',
        num: 'Lam Son 719 Fails',
        sub: 'Wider ground raids brought **chaos** at home and along the Trail',
        tone: 'red',
        bullets: [
          '**April 1970 Cambodia raid** set off strikes across US colleges',
          'At **Kent State**, campus anger ended in deadly Guard gunfire',
          '**1971 Laos attack** saw unsupported ARVN divisions flee in panic',
        ],
      },
      {
        type: 'pair',
        badge: 'Diplomacy & Christmas Bombs',
        date: '1972',
        top: {
          kicker: 'MADMAN THEORY & SUMMITS',
          title: 'Beijing & Moscow Card',
          sub: 'Nixon used the **China–USSR split** to press both to urge a deal',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'DEC 1972 LINEBACKER II',
          title: '11 Days Forced Return',
          sub: 'B-52 raids over **Hanoi** brought diplomats back to Paris',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Two-Track Strategy',
        date: '1969–1972',
        rows: [
          {
            kicker: '1 · WITHDRAWAL',
            title: 'Vietnamisation Cuts US Troops',
            sub: 'Dropped to under **30,000**, leaving corrupt **ARVN** strained',
            tone: 'blue',
          },
          {
            kicker: '2 · WIDENED WAR',
            title: 'Cambodia & Laos Incursions',
            sub: '110,000 tons of bombs and **Lam Son 719** backfired badly',
            tone: 'red',
          },
          {
            kicker: '3 · PRESSURE',
            title: 'China, USSR & Linebacker II',
            sub: 'Summits and December raids pushed Hanoi toward **1973 talks**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: 'December 1972',
        cards: [
          {
            kicker: 'TROOP CUTS',
            title: 'Vietnamisation Bought Time',
            sub: 'Trimmed US deaths yet exposed ARVN weakness in Laos',
            stat: 'UNDER 30K',
            tone: 'blue',
          },
          {
            kicker: 'REGIONAL COST',
            title: 'Cambodia Torn Apart',
            sub: 'Secret bombing and 1970 raids helped **Pol Pot** rise',
            stat: '110,000 TONS',
            tone: 'red',
          },
          {
            kicker: 'DIPLOMACY',
            title: 'Summits + Linebacker II',
            sub: 'Triangular talks & Christmas raids opened the 1973 exit',
            stat: 'DEC 1972',
            tone: 'gold',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. ARVN Armour Entering Cambodia',
        image: '/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg',
        caption: 'South Vietnamese ARVN M113 armoured vehicles rolling into Cambodia during the Spring 1970 incursion.',
        sourceTag: 'CAMBODIA · SPRING 1970',
        sourceMeta: 'Dept. of Defense / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Peace With Honour',
        image: '/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg',
        caption: 'Lead South Vietnamese armoured carrier pushing down a Cambodian dirt track, May 1970.',
        sourceTag: 'INCURSION · MAY 1970',
        sourceMeta: 'Dept. of Defense / NARA · Public Domain',
        originX: 36,
        originY: 50,
        scale: 1.62,
      },
      b2: {
        label: '2. Nixon, Kissinger & Paris Talks',
        image: '/images/aqa_conflict_asia/l09_b1_nixon_kissinger_strategy.jpg',
        caption: 'President Richard Nixon conferring with adviser Henry Kissinger at Camp David on Vietnam diplomacy.',
        sourceTag: 'CAMP DAVID · NIXON & KISSINGER',
        sourceMeta: 'NARA · Public Domain',
        originX: 52,
        originY: 46,
        scale: 1.14,
      },
      b3: {
        label: '3. Vietnamisation & ARVN Struggles',
        image: '/images/aqa_conflict_asia/l09_b2_arvn_troops_vietnamisation.jpg',
        caption: 'Joint US and South Vietnamese ARVN patrol returning across flooded delta fields during Operation Fairfax.',
        sourceTag: 'ARVN PATROL · VIETNAMISATION',
        sourceMeta: 'US Army / NARA · Public Domain',
        originX: 54,
        originY: 42,
        scale: 1.13,
      },
      b4: {
        label: '4. Secret Operation Menu Bombing',
        image: '/images/aqa_conflict_asia/l09_b4_b52_linebacker_1972.jpg',
        caption: 'US Air Force B-52 Stratofortress bombers lifting off for Operation Menu and Linebacker strikes.',
        sourceTag: 'B-52 BOMBERS · 1969–72',
        sourceMeta: 'NMUSAF / NARA · Public Domain',
        originX: 46,
        originY: 48,
        scale: 1.14,
      },
      b5: {
        label: '5. Cambodia & Laos Incursions',
        image: '/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg',
        caption: 'Reference Map showing 1969–1970 Cambodia zones and the 1971 Operation Lam Son 719 thrust into Laos.',
        sourceTag: 'REFERENCE MAP · 1969–1975',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 48,
        originY: 48,
        scale: 1.13,
      },
      b6: {
        label: '6. Beijing Summit & Linebacker II',
        image: '/images/aqa_conflict_asia/l09_s2_nixon_beijing_1972.jpg',
        caption: 'President Richard Nixon shaking hands with Chairman Mao Zedong in Beijing, 21 February 1972.',
        sourceTag: 'BEIJING SUMMIT · 21 FEB 1972',
        sourceMeta: 'White House / NARA · Public Domain',
        originX: 50,
        originY: 38,
        scale: 1.14,
      },
      b7: {
        label: '7. Drawdown Alongside Bombing',
        image: '/units/usa/assets/sources/nixon-visiting-troops.jpg',
        caption: 'President Richard Nixon surrounded by US combat troops in Vietnam, 1969, as withdrawals began.',
        sourceTag: 'SYNTHESIS · 1969–1972',
        sourceMeta: 'NARA · Public Domain',
        originX: 46,
        originY: 48,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l09_b2_arvn_troops_vietnamisation.jpg',
            label: 'VIETNAMISATION',
            sub: 'ARVN desertions rise',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l09_b4_b52_linebacker_1972.jpg',
            label: 'OPERATION MENU',
            sub: '110,000 tons in Cambodia',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l09_s2_nixon_beijing_1972.jpg',
            label: 'CHINA DIPLOMACY',
            sub: '1972 Beijing summit',
            tone: 'gold',
          },
        ],
      },
      b8: {
        label: '8. Christmas Raids Force Paris Return',
        image: '/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg',
        caption: 'ARVN armoured carriers advancing along a road into Cambodia, spring 1970.',
        sourceTag: 'VERDICT · 1969–1972',
        sourceMeta: 'Dept. of Defense / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Home-Front Fury Explodes',
        image: '/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg',
        caption: 'ARVN armoured carriers advancing along a road into Cambodia, spring 1970.',
        sourceTag: 'EXAM TRANSFER · 1969–1972',
        sourceMeta: 'AQA Paper 1B · KT 3.1',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Cambodia, May 1970. South Vietnamese armoured vehicles roll across the border—so why did Nixon widen the war while pulling US troops out?',
      'Winning office in November 1968, Richard Nixon promised Peace with Honour. <short pause> He cut US troops through Vietnamisation while widening secret bombing to force a settlement.',
      'Under the Nixon Doctrine, Asian allies would fight on land while America supplied jets and cash. <short pause> Meanwhile, Henry Kissinger held secret Paris peace talks with Le Duc Tho.',
      'Under Vietnamisation, Nixon cut US forces from 536,000 in 1968 to under 30,000 by late 1972. <short pause> Yet modern tanks could not fix ARVN corruption, low pay, or heavy desertions.',
      'Even as troops left, Nixon launched secret Operation Menu raids in March 1969 with faked logs. <short pause> B-52 bombers dropped 110,000 tons on neutral Cambodia, driving peasants toward Pol Pot’s Khmer Rouge.',
      'In April 1970, Nixon ordered US and ARVN troops into Cambodia, sparking college strikes and Kent State shootings. <short pause> Next year, unsupported ARVN units fled Laos in Operation Lam Son 719.',
      'Practising Madman Theory, Nixon visited Beijing and Moscow in 1972 to press Hanoi’s backers for peace. <short pause> When Hanoi launched its Easter Offensive, US jets struck back in Linebacker I.',
      'Put Nixon’s two tracks together. <short pause> Vietnamisation cut American soldiers, yet Cambodia’s 110,000-ton bombing and Laos raids widened suffering without saving Saigon.',
      'Alongside troop cuts, 110,000 tons of Cambodian bombs tore border villages apart. At last, eleven days of December 1972 Linebacker II raids forced envoys back to Paris.',
      'Yet widening the war into Cambodia had already torn America’s home front apart. Next, we trace how TV news, draft anger, and Kent State turned millions against the war.',
    ],
    quickCheckAns: [0, 1, 2],
  },

  lesson_10: {
    cover: {
      hookSub:
        'Press Play to explore the October 1967 March on the Pentagon as two historians examine living-room TV news, draft inequality, Kent State, and the Silent Majority.',
      provenance:
        'Young demonstrator offering a flower to armed Military Police at the March on the Pentagon, 21 October 1967 (NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Divided Home Front',
        date: '1965–1971',
        top: {
          kicker: 'LIVING-ROOM WAR',
          title: 'Uncensored TV & Draft Anger',
          sub: 'Nightly **combat clips**, **Fulbright Hearings** & **Muhammad Ali** stirred protests',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: '1970–1971 SHOCKS',
          title: 'Kent State & Pentagon Papers',
          sub: '**Four students shot** & leaked **47-volume lies** split America deeply',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Media & Veterans',
        date: '1965–1971',
        kicker: 'TRUST ERODES',
        num: 'No Press Censors',
        sub: 'Journalists rode choppers to film **burning huts and wounded troops**',
        actions: [
          {
            label: '1 · SENATE CRITICS',
            title: 'Fulbright Hearings',
            sub: 'Televised Senate sessions grilled **White House optimism**',
            tone: 'blue',
          },
          {
            label: '2 · CAPITOL STEPS',
            title: 'VVAW Medals',
            sub: 'Returning veterans threw **combat medals** back in protest',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Unfair Call-Up',
        date: '1965–1970',
        top: {
          kicker: 'DRAFT INEQUALITY',
          title: 'College Rules Spared Richer Youth',
          sub: 'Working-class & **Black soldiers** died in disproportionately high numbers',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'VOICE OF CONSCIENCE',
          title: 'Ali, King & 50,000 Exiles',
          sub: '**Muhammad Ali** & **Martin Luther King Jr** condemned war; **50,000** fled north',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Campus Tragedy',
        date: '4 May 1970',
        top: {
          kicker: 'CAMBODIA STRIKES',
          num: '400 Colleges Shut',
          sub: 'Protesters burned the **ROTC building** at Ohio’s Kent State University',
          tone: 'gold',
        },
        pill: 'SHOTS',
        bottom: {
          title: '4 Dead, 9 Wounded at Kent State',
          sub: 'Ohio National Guard fired **67 rifle rounds in 13 seconds**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Top-Secret Leak',
        date: 'June 1971',
        kicker: 'DANIEL ELLSBERG',
        num: 'Pentagon Papers',
        sub: 'Secret **47-volume Defense study** proved four presidents misled voters',
        tone: 'blue',
        bullets: [
          'Exposed hidden escalation plans behind **public peace pledges**',
          '**Supreme Court** backed newspapers when Nixon tried to block print',
          'Outraged Congress **scrapped the Tonkin Resolution** in 1971',
        ],
      },
      {
        type: 'pair',
        badge: 'Backlash & Split',
        date: '1969–1972',
        top: {
          kicker: 'BLUE-COLLAR ANGER',
          title: 'Hard Hats & Silent Majority',
          sub: 'Workers clashed with students waving **Vietcong flags**',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'NOVEMBER 1972',
          title: 'Nixon’s Landslide Win',
          sub: 'Won re-election despite **deep anti-war outrage**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Home-Front Battle',
        date: '1965–1971',
        rows: [
          {
            kicker: '1 · TV & DRAFT',
            title: 'Uncensored News & Call-Up Bias',
            sub: 'Nightly shock plus **50,000** fleeing draft fuelled national marches',
            tone: 'blue',
          },
          {
            kicker: '2 · KENT STATE & LEAK',
            title: 'May 1970 Deaths & Pentagon Papers',
            sub: 'Shot students and **47 leaked volumes** turned Congress against war',
            tone: 'red',
          },
          {
            kicker: '3 · BACKLASH',
            title: 'Silent Majority Held Firm',
            sub: 'Nixon’s **1972 landslide** proved protest alone did not end fighting fast',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1972',
        cards: [
          {
            kicker: 'HOW PROTEST WORKED',
            title: 'Broke White House Trust',
            sub: 'TV, **VVAW veterans**, & leaks drove Congress to end Tonkin',
            stat: 'PENTAGON PAPERS',
            tone: 'blue',
          },
          {
            kicker: 'TURNING SHOCK',
            title: 'Kent State Polarised USA',
            sub: '400 campuses struck while **Hard Hat workers** backed Nixon',
            stat: '4 MAY 1970',
            tone: 'red',
          },
          {
            kicker: 'LIMITATION',
            title: 'Silent Majority Re-Elected Nixon',
            sub: 'Opposition split the public without forcing instant retreat',
            stat: '1972 WIN',
            tone: 'gold',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Flower Power at the Pentagon',
        image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg',
        caption: 'Demonstrator offering a flower to Military Police at the March on the Pentagon, 21 October 1967.',
        sourceTag: 'PENTAGON MARCH · 21 OCT 1967',
        sourceMeta: 'NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Uncensored Living-Room War',
        image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg',
        caption: 'Anti-war demonstrator facing Military Police lines outside the Pentagon, October 1967.',
        sourceTag: 'PROTEST LINE · OCT 1967',
        sourceMeta: 'NARA · Public Domain',
        originX: 46,
        originY: 42,
        scale: 1.62,
      },
      b2: {
        label: '2. Fulbright Hearings & VVAW Veterans',
        image: '/images/aqa_conflict_asia/l10_b1_vvaw_veterans_protest_1971.jpg',
        caption: 'Vietnam veteran tossing medals at the Capitol during Vietnam Veterans Against the War rallies, April 1971.',
        sourceTag: 'VVAW PROTEST · APR 1971',
        sourceMeta: 'NARA · Public Domain',
        originX: 54,
        originY: 46,
        scale: 1.14,
      },
      b3: {
        label: '3. Draft Bias, Ali & Civil Rights',
        image: '/images/aqa_conflict_asia/l10_b2_draft_lottery_protest_1967.jpg',
        caption: 'Young campaigners working inside an anti-draft counselling centre in 1967.',
        sourceTag: 'ANTI-DRAFT CENTRE · 1967',
        sourceMeta: 'Wikimedia Commons · CC BY-SA 3.0',
        originX: 50,
        originY: 48,
        scale: 1.13,
      },
      b4: {
        label: '4. Shootings at Kent State',
        image: '/units/usa/assets/sources/kent-state-protests-1970.jpg',
        caption: 'Students fleeing drifting tear gas near armed Ohio National Guardsmen at Kent State, 4 May 1970.',
        sourceTag: 'KENT STATE · 4 MAY 1970',
        sourceMeta: 'Pre-1978 Press Record · Public Domain',
        originX: 52,
        originY: 50,
        scale: 1.14,
      },
      b5: {
        label: '5. Ellsberg Leaks the Pentagon Papers',
        image: '/images/aqa_conflict_asia/l10_b5_pentagon_papers_1971.jpg',
        caption: 'Cover sheet of the top-secret US Defense study known as the Pentagon Papers, leaked in June 1971.',
        sourceTag: 'PENTAGON PAPERS · JUNE 1971',
        sourceMeta: 'NARA NND 63316 · Public Domain',
        originX: 50,
        originY: 42,
        scale: 1.13,
      },
      b6: {
        label: '6. Hard Hats & the Silent Majority',
        image: '/images/aqa_conflict_asia/l10_s2_nixon_hardhat_1970.jpg',
        caption: 'Construction workers shaking hands with President Nixon after New York “Hard Hat” rallies, 1970.',
        sourceTag: 'HARD HAT RALLY · 1970',
        sourceMeta: 'Nixon Presidential Library / NARA · Public Domain',
        originX: 50,
        originY: 48,
        scale: 1.14,
      },
      b7: {
        label: '7. Protests vs the Silent Majority',
        image: '/images/aqa_conflict_asia/l10_s4_nixon_silent_majority_1969.jpg',
        caption: 'President Nixon seated behind stacks of “Silent Majority” telegrams supporting his policy, November 1969.',
        sourceTag: 'SYNTHESIS · 1965–1971',
        sourceMeta: 'USNWR / Library of Congress · Public Domain',
        originX: 54,
        originY: 42,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l10_b1_vvaw_veterans_protest_1971.jpg',
            label: 'VVAW PROTESTS',
            sub: 'Veterans reject war',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l10_b5_pentagon_papers_1971.jpg',
            label: 'PENTAGON PAPERS',
            sub: 'Exposes official lies',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l10_s2_nixon_hardhat_1970.jpg',
            label: 'SILENT MAJORITY',
            sub: 'Hard Hats back Nixon',
            tone: 'gold',
          },
        ],
      },
      b8: {
        label: '8. Deeply Split Democracy',
        image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg',
        caption: 'Demonstrator offering a flower to Military Police at the March on the Pentagon, 21 October 1967.',
        sourceTag: 'VERDICT · 1965–1971',
        sourceMeta: 'NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Congress Holds the Purse',
        image: '/images/aqa_conflict_asia/l10_banner_pentagon_protest_1967.jpg',
        caption: 'Demonstrator offering a flower to Military Police at the March on the Pentagon, 21 October 1967.',
        sourceTag: 'EXAM TRANSFER · 1965–1971',
        sourceMeta: 'AQA Paper 1B · KT 3.2',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Washington, October 1967. A demonstrator places a flower toward armed guards—so how deeply did media and protests weaken America’s war effort?',
      'Unlike World War Two, Vietnam reporters worked uncensored and filmed burning huts from helicopters. <short pause> Nightly TV brought a brutal living-room war into family homes.',
      'Senator J. William Fulbright ran televised hearings slamming war policy. <short pause> Soon, scarred members of Vietnam Veterans Against the War threw combat medals back onto Capitol steps.',
      'Draft inequality stirred fierce anger as college rules spared wealthier students while working-class and Black youth died most. <short pause> Muhammad Ali and Martin Luther King Jr protested, while 50,000 fled to Canada.',
      'Outrage peaked after Nixon’s 1970 Cambodia raid shut four hundred colleges. <short pause> On 4 May 1970 at Kent State, National Guardsmen fired sixty-seven rounds, killing four unarmed students and wounding nine.',
      'In June 1971, analyst Daniel Ellsberg leaked the forty-seven-volume Pentagon Papers. <short pause> These secret files exposed four presidents deceiving voters, pushing Congress to scrap the Tonkin Resolution.',
      'Still, millions hated seeing small radical groups wave Vietcong flags. <short pause> Nixon rallied his Silent Majority and Hard Hat builders to sweep the 1972 presidential election.',
      'Weigh both sides of the home front. <short pause> Uncensored TV, Kent State, and the Pentagon Papers broke White House trust, yet Nixon’s Silent Majority prevented sudden surrender.',
      'Protests alone never ended fighting overnight. Instead, media shocks and leaked deceit robbed future presidents of Congress support to keep paying Saigon’s bills.',
      'With public trust shattered and Congress blocking fresh funds, Nixon’s negotiators raced to seal a peace deal in Paris. Soon South Vietnam would stand completely alone.',
    ],
    quickCheckAns: [0, 2, 1],
  },

  lesson_11: {
    cover: {
      hookSub:
        'Press Play to explore Operation Frequent Wind in April 1975 as two historians trace the Paris Peace Accords, Watergate, the War Powers Act, and the Fall of Saigon.',
      provenance:
        'US aircrewman cradling an infant alongside South Vietnamese evacuees boarding a helicopter for USS Midway during Operation Frequent Wind, April 1975 (NARA, Public Domain).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Exit to Collapse',
        date: '1973–1975',
        top: {
          kicker: 'PARIS ACCORDS (27 JAN 1973)',
          title: 'US Troops Out, 100,000+ NVA Stay',
          sub: 'Secret **Nixon bombing pledge** backed **Thieu** until Watergate struck',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: '55-DAY COLLAPSE (APRIL 1975)',
          title: 'War Powers Act & Fall of Saigon',
          sub: 'Congress **cut aid** before **Operation Frequent Wind** airlifted **7,000+**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Four-Party Treaty',
        date: '27 January 1973',
        kicker: 'PARIS PEACE ACCORDS',
        num: '60-Day Exit',
        sub: 'Signed by **Kissinger**, **Le Duc Tho**, and PRG envoy **Nguyễn Thị Bình**',
        actions: [
          {
            label: '1 · US GAINS',
            title: 'Combat Ended & POWs',
            sub: 'Freed **US prisoners** and pulled ground forces home',
            tone: 'blue',
          },
          {
            label: '2 · FATAL FLAW',
            title: '100,000+ NVA Stayed',
            sub: 'Northern divisions remained inside **South Vietnam**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Homecoming',
        date: 'Feb–Mar 1973',
        top: {
          kicker: '29 MARCH 1973',
          title: 'Last Combat Units Fly Out',
          sub: 'Only a tiny **Marine guard** stayed at the Saigon embassy',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'OPERATION HOMECOMING',
          title: '591 US POWs Freed',
          sub: 'To Americans the war looked **over**—leaving ARVN alone',
          tone: 'green',
        },
      },
      {
        type: 'clash',
        badge: 'Washington Paralysed',
        date: '1973–1974',
        top: {
          kicker: 'WATERGATE SCANDAL',
          num: 'Nixon Resigns (Aug 1974)',
          sub: 'White House cover-ups forced **Nixon out** under **Gerald Ford**',
          tone: 'gold',
        },
        pill: 'BLOCKED',
        bottom: {
          title: '1973 War Powers Act & Aid Cuts',
          sub: 'Passed over **Nixon’s veto**, starving Saigon of **fuel, shells & parts**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Final Northern Drive',
        date: 'Jan–Mar 1975',
        kicker: 'VAN TIEN DUNG’S OFFENSIVE',
        num: '55 Days to Saigon',
        sub: 'Capturing **Phuoc Long** drew zero US bombs, proving Washington stayed out',
        tone: 'red',
        bullets: [
          'March **1975 Spring Offensive** shattered fuel-starved ARVN units',
          'President **Thieu** ordered chaotic retreats down coastal roads',
          '**Hue and Da Nang** fell rapidly as families fled south in panic',
        ],
      },
      {
        type: 'pair',
        badge: 'Final Hours in Saigon',
        date: '29–30 April 1975',
        top: {
          kicker: '29 APRIL 1975',
          title: 'Operation Frequent Wind',
          sub: 'In **18 hours**, choppers lifted **7,000+** out to **USS Midway**',
          tone: 'blue',
        },
        connector: '↓',
        bottom: {
          kicker: '30 APRIL 1975',
          title: 'Tank 843 Enters Palace',
          sub: 'Vietnam united; Saigon became **Ho Chi Minh City**',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Why Saigon Collapsed Fast',
        date: '1973–1975',
        rows: [
          {
            kicker: '1 · FLAWED TREATY',
            title: '100,000+ NVA Left Inside South',
            sub: 'Paris freed **591 POWs** yet left northern armies poised to strike',
            tone: 'gold',
          },
          {
            kicker: '2 · US AID CUTS',
            title: 'Watergate & 1973 War Powers Act',
            sub: 'Stripped Nixon’s secret pledge and left **ARVN** short of fuel and shells',
            tone: 'blue',
          },
          {
            kicker: '3 · SPRING OFFENSIVE',
            title: 'Frequent Wind & 30 April 1975',
            sub: 'Van Tien Dung’s **55-day campaign** ended 30 years of division',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '30 April 1975',
        cards: [
          {
            kicker: 'ACCORDS LOOPHOLE',
            title: 'Northern Armies Stayed',
            sub: 'US exit left **ARVN** facing 100,000+ NVA inside its own land',
            stat: 'JAN 1973',
            tone: 'gold',
          },
          {
            kicker: 'US PARALYSIS',
            title: 'Watergate Killed Air Shield',
            sub: 'War Powers Act & aid cuts ended Nixon’s secret promises',
            stat: 'NO BOMBS',
            tone: 'blue',
          },
          {
            kicker: 'FINAL FALL',
            title: 'Vietnam Reunited by Force',
            sub: '55-day sweep ended in **Frequent Wind** and Saigon’s capture',
            stat: '30 APRIL',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Operation Frequent Wind Airlift',
        image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
        caption: 'US crewman carrying a baby beside South Vietnamese evacuees boarding a helicopter for USS Midway, April 1975.',
        sourceTag: 'FREQUENT WIND · APR 1975',
        sourceMeta: 'US Navy / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Four-Party Peace in Paris',
        image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
        caption: 'Evacuees clutching belongings at the helicopter doorway during Saigon’s final hours, April 1975.',
        sourceTag: 'EVACUATION · 29 APR 1975',
        sourceMeta: 'US Navy / NARA · Public Domain',
        originX: 44,
        originY: 42,
        scale: 1.62,
      },
      b2: {
        label: '2. Signing the Paris Accords',
        image: '/images/aqa_conflict_asia/l11_s1_paris_peace_accords_signing_1973.jpg',
        caption: 'Diplomats signing the Paris Peace Accords ending direct US military involvement, 27 January 1973.',
        sourceTag: 'PARIS SIGNING · 27 JAN 1973',
        sourceMeta: 'NARA · Public Domain',
        originX: 48,
        originY: 44,
        scale: 1.14,
      },
      b3: {
        label: '3. Final Exit & 591 POWs',
        image: '/images/aqa_conflict_asia/l11_b3_us_troops_leaving_1973.jpg',
        caption: 'Last US soldiers boarding an Air Viet Nam jet at Saigon airbase during final withdrawal, March 1973.',
        sourceTag: 'SAIGON EXIT · MAR 1973',
        sourceMeta: 'US Army NARA RG 111 · Public Domain',
        originX: 48,
        originY: 44,
        scale: 1.13,
      },
      b4: {
        label: '4. Watergate & the War Powers Act',
        image: '/images/aqa_conflict_asia/l11_s3_war_powers_act_1973.jpg',
        caption: 'Public Law 93-148, the 1973 War Powers Resolution passed over Nixon’s veto to curb presidential wars.',
        sourceTag: 'WAR POWERS ACT · NOV 1973',
        sourceMeta: 'US Congress / NARA · Public Domain',
        originX: 50,
        originY: 42,
        scale: 1.14,
      },
      b5: {
        label: '5. The 1975 Spring Offensive',
        image: '/images/aqa_conflict_asia/l11_b5_vc_plaf_fighters_1973.jpg',
        caption: 'Southern Provisional Revolutionary Government (NLF) fighters assembled under their banner during 1973 exchanges.',
        sourceTag: 'NLF FORCES · 1973',
        sourceMeta: 'NARA RG 330 · Public Domain',
        originX: 52,
        originY: 56,
        scale: 1.13,
      },
      b6: {
        label: '6. Frequent Wind & Fall of Saigon',
        image: '/images/aqa_conflict_asia/l12_b4_saigon_evacuation_1975.jpg',
        caption: 'South Vietnamese evacuees and US Marines boarding a CH-53 Sea Stallion helicopter during Operation Frequent Wind, April 1975.',
        sourceTag: 'FLIGHT DECK · APR 1975',
        sourceMeta: 'NARA RG 428 · Public Domain',
        originX: 48,
        originY: 54,
        scale: 1.14,
      },
      b7: {
        label: '7. Exit, Aid Cuts & Collapse',
        image: '/images/aqa_conflict_asia/l11_s2_operation_homecoming_1973.jpg',
        caption: 'Freed US prisoners of war cheering aboard an Operation Homecoming transport plane, February 1973.',
        sourceTag: 'SYNTHESIS · 1973–1975',
        sourceMeta: 'NARA / Library of Congress · Public Domain',
        originX: 48,
        originY: 56,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/aqa_conflict_asia/l11_s1_paris_peace_accords_signing_1973.jpg',
            label: 'PARIS ACCORDS',
            sub: '100,000+ NVA stay south',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l11_s3_war_powers_act_1973.jpg',
            label: 'WAR POWERS ACT',
            sub: 'Congress cuts war aid',
            tone: 'blue',
          },
          {
            src: '/images/aqa_conflict_asia/l12_b4_saigon_evacuation_1975.jpg',
            label: 'FALL OF SAIGON',
            sub: 'Frequent Wind evacuates 7,000+',
            tone: 'red',
          },
        ],
      },
      b8: {
        label: '8. Vietnam United Under Hanoi',
        image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
        caption: 'US aircrewman cradling a baby beside evacuees during Operation Frequent Wind, April 1975.',
        sourceTag: 'VERDICT · 1973–1975',
        sourceMeta: 'US Navy / NARA · Public Domain',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Counting the Full Cost',
        image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
        caption: 'US aircrewman cradling a baby beside evacuees during Operation Frequent Wind, April 1975.',
        sourceTag: 'EXAM TRANSFER · 1973–1975',
        sourceMeta: 'AQA Paper 1B · KT 3.3',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Saigon, April 1975. Helicopter crews lift families out to sea—so why did South Vietnam collapse so rapidly after Paris?',
      'After Christmas raids, Henry Kissinger, Le Duc Tho, and southern envoy Nguyễn Thị Bình signed the Paris Accords on 27 January 1973. <short pause> President Thieu signed only after Nixon secretly promised renewed bombing.',
      'The deal left over 100,000 northern troops inside South Vietnam. <short pause> Last combat forces left by 29 March 1973, while Operation Homecoming freed 591 US prisoners of war.',
      'Nixon’s secret air pledge died in the Watergate scandal, forcing him out by August 1974 under Gerald Ford. <short pause> Congress passed the 1973 War Powers Act and cut aid, starving ARVN of fuel and shells.',
      'Testing Washington, North Vietnamese general Van Tien Dung seized Phuoc Long in January 1975 with zero US bombs back. <short pause> Hanoi’s March Spring Offensive swept through Hue and Da Nang as Thieu’s troops fled.',
      'With shells hitting Saigon’s airport, US aircrews launched Operation Frequent Wind on 29 April 1975. <short pause> Over eighteen frantic hours, choppers lifted over 7,000 people out to USS Midway.',
      'On 30 April 1975, North Vietnamese Tank 843 smashed through Saigon’s palace gates. <short pause> Renamed Ho Chi Minh City, Vietnam united under communist rule after thirty years of fighting.',
      'Connect those three steps after 1973. <short pause> Paris left 100,000 northern troops in the South, while Watergate and the War Powers Act cut off US air cover. Left alone, ARVN buckled in fifty-five days.',
      'For American families, Homecoming POWs had closed the chapter in 1973. Without US bombers or spare parts, Saigon never stood a chance alone.',
      'Thirty years of struggle ended in communist victory and painful US defeat. In our final lesson, we weigh why the world’s mightiest superpower failed in Vietnam.',
    ],
    quickCheckAns: [1, 0, 2],
  },

  lesson_12: {
    cover: {
      hookSub:
        'Press Play to explore the Vietnam Veterans Memorial Wall as two historians weigh guerrilla endurance, US tactical flaws, home-front collapse, and Vietnam’s lasting legacy.',
      provenance:
        'Names of over 58,000 fallen Americans carved into the black granite Vietnam Veterans Memorial Wall in Washington, D.C. (Wikimedia Commons, CC BY-SA 4.0).',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Superpower Defeat',
        date: '1954–1975',
        top: {
          kicker: 'VIETNAMESE ENDURANCE',
          title: '30-Year Nationalist Fight',
          sub: 'Outlasted **12-month US tours** with **Soviet & Chinese supplies**',
          tone: 'gold',
        },
        connector: '↓',
        bottom: {
          kicker: 'US BREAKDOWN',
          title: 'Flawed War & $168B Strain',
          sub: 'Corrupt **Saigon allies**, **My Lai**, and **TV outrage** ended funding',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Factor 1: Willpower & Aid',
        date: '1954–1975',
        kicker: 'PATIENT STRATEGY',
        num: '12-Month US Tours',
        sub: '**Ho Chi Minh, Giap & Trail teams** fought decades for independence',
        actions: [
          {
            label: '1 · COMMITMENT',
            title: '30 Years vs 12 Months',
            sub: 'Vietnamese fought for **home soil**; US draftees counted days',
            tone: 'gold',
          },
          {
            label: '2 · ALLIED ARMS',
            title: 'USSR & China Backed',
            sub: 'Sent **missiles, radar, rifles, and rice** to keep Hanoi fighting',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Factor 2: Tactics & Allies',
        date: '1954–1975',
        top: {
          kicker: 'FIREPOWER OVER TRUST',
          title: 'Attritional War Alienated Villages',
          sub: '**Zippo raids, napalm, Agent Orange** & **My Lai** ruined rural goodwill',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'CORRUPT SAIGON',
          title: 'Diem to Thieu Struggled',
          sub: 'Nepotism & **ARVN desertions** meant Saigon could not stand alone',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'Factor 3: Home Front',
        date: '1965–1973',
        top: {
          kicker: 'ECONOMIC & MEDIA STRAIN',
          num: '$168 Billion Spent',
          sub: 'Fuelled inflation while **draft anger, Ali & students** split America',
          tone: 'blue',
        },
        pill: 'SNAP',
        bottom: {
          title: 'TV, Kent State & Pentagon Papers',
          sub: 'Uncensored shocks pushed **Congress** to cut off war funding',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Weighing the Causes',
        date: '1954–1975',
        kicker: 'MCNAMARA’S VERDICT',
        num: 'Interlocking Causes',
        sub: 'Protests grew because **battlefield tactics failed** inside Vietnam',
        tone: 'gold',
        bullets: [
          'US misread a **nationalist revolution** purely as Domino spread',
          '**Guerrilla endurance** mattered because Congress needed voter support',
          'Backing **corrupt Saigon regimes** with bombs handed victory to Hanoi',
        ],
      },
      {
        type: 'pair',
        badge: 'Human & Global Legacy',
        date: '1975 & Beyond',
        top: {
          kicker: 'INDOCHINA’S TOLL',
          title: '2–3 Million Dead & Refugees',
          sub: '**Boat people**, ruined farms & **Agent Orange** scarred generations',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'US LEGACY',
          title: '58,000 Names & Vietnam Syndrome',
          sub: 'Decades of US caution against **complex foreign ground wars**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Why the USA Failed',
        date: '1954–1975',
        rows: [
          {
            kicker: '1 · VIETCONG GRIT',
            title: 'Nationalist Resolve & Allied Aid',
            sub: '30-year commitment and **Chinese/Soviet weapons** outlasted US patience',
            tone: 'gold',
          },
          {
            kicker: '2 · FLAWED STRATEGY',
            title: 'Firepower & Corrupt Allies',
            sub: '**Agent Orange** and weak Saigon rulers lost peasant hearts and minds',
            tone: 'red',
          },
          {
            kicker: '3 · HOME FRONT',
            title: '$168B Cost & Lost Trust',
            sub: 'TV news, **Pentagon Papers**, and Congress cuts forced US withdrawal',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1954–1975',
        cards: [
          {
            kicker: 'ROOT ERROR',
            title: 'Misread Nationalism',
            sub: 'Fought a **colonial independence war** as simple Cold War Dominoes',
            stat: '30 YEARS',
            tone: 'gold',
          },
          {
            kicker: 'SYSTEM FAILURE',
            title: 'Tactics Fed Protests',
            sub: 'Failing sweeps + **$168B strain** broke home-front consent',
            stat: '$168 BILLION',
            tone: 'blue',
          },
          {
            kicker: 'LASTING SCAR',
            title: 'Millions Lost & Syndrome',
            sub: '**2–3 million** Indochinese & **58,000 US** dead left Vietnam Syndrome',
            stat: '58,000 US',
            tone: 'red',
          },
        ],
      },
    ],
    beatVisuals: {
      b0: {
        label: '0. Names on the Memorial Wall',
        image: '/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg',
        caption: 'Names of fallen Americans carved into the black granite Vietnam Veterans Memorial Wall in Washington, D.C.',
        sourceTag: 'VIETNAM MEMORIAL · D.C.',
        sourceMeta: 'Wikimedia Commons · CC BY-SA 4.0',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b1: {
        label: '1. Engraved Names & Deep Roots',
        image: '/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg',
        caption: 'Close view of engraved names along the Vietnam Veterans Memorial Wall in Washington, D.C.',
        sourceTag: '58,000+ NAMES · D.C.',
        sourceMeta: 'Wikimedia Commons · CC BY-SA 4.0',
        originX: 34,
        originY: 48,
        scale: 1.62,
      },
      b2: {
        label: '2. Sandals That Outlasted Jets',
        image: '/images/cold_war/museum/museum_03_ho_chi_minh_sandals.jpg',
        caption: 'Tyre-rubber sandals worn by Vietnamese fighters, symbolising thirty years of resilience along the Trail.',
        sourceTag: 'MUSEUM ARTEFACT · RUBBER SANDALS',
        sourceMeta: 'Wikimedia Commons · CC0 1.0',
        originX: 50,
        originY: 48,
        scale: 1.14,
      },
      b3: {
        label: '3. Flawed Tactics & Fragile Allies',
        image: '/images/aqa_conflict_asia/l12_b2_us_troops_monsoon_swamp.jpg',
        caption: 'US Army combat art depicting infantry wading through flooded Mekong waterways during attrition sweeps.',
        sourceTag: 'MEKONG SWAMPS · US ARMY ART',
        sourceMeta: 'NARA / Library of Congress · Public Domain',
        originX: 50,
        originY: 46,
        scale: 1.13,
      },
      b4: {
        label: '4. Home-Front Strain & Draft Anger',
        image: '/images/aqa_conflict_asia/l10_s1_draft_lottery_1969.jpg',
        caption: 'Selective Service drawing birth-date capsules in the December 1969 Vietnam draft lottery.',
        sourceTag: 'DRAFT LOTTERY · DEC 1969',
        sourceMeta: 'NARA · Public Domain',
        originX: 44,
        originY: 48,
        scale: 1.14,
      },
      b5: {
        label: '5. Weighing Interlocking Causes',
        image: '/images/aqa_conflict_asia/l06_b3_f105_rolling_thunder_1965.jpg',
        caption: 'USAF F-105 Thunderchief bombers over North Vietnam—firepower that could not defeat political legitimacy.',
        sourceTag: 'F-105 BOMBERS · ROLLING THUNDER',
        sourceMeta: 'USAF / NARA · Public Domain',
        originX: 56,
        originY: 46,
        scale: 1.13,
      },
      b6: {
        label: '6. Human & Environmental Devastation',
        image: '/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg',
        caption: 'Reference Map across Vietnam, Cambodia, and Laos showing the regional scale of war and human devastation.',
        sourceTag: 'REFERENCE MAP · INDOCHINA',
        sourceMeta: 'AQA 8145/1B/D Cartography',
        originX: 52,
        originY: 54,
        scale: 1.14,
      },
      b7: {
        label: '7. Three Reasons the USA Failed',
        image: '/units/usa/assets/sources/ch53_frequent_wind_saigon_1975.jpg',
        caption: 'US Marine guarding a descending evacuation helicopter in Saigon, April 1975—seal of American withdrawal.',
        sourceTag: 'SYNTHESIS · 1954–1975',
        sourceMeta: 'US Gov / NARA · Public Domain',
        originX: 52,
        originY: 44,
        scale: 1.12,
        compareImages: [
          {
            src: '/images/cold_war/museum/museum_03_ho_chi_minh_sandals.jpg',
            label: 'VIETNAMESE GRIT',
            sub: '30 years & Trail aid',
            tone: 'gold',
          },
          {
            src: '/images/aqa_conflict_asia/l12_b2_us_troops_monsoon_swamp.jpg',
            label: 'FLAWED TACTICS',
            sub: 'Attrition & weak allies',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_asia/l10_s1_draft_lottery_1969.jpg',
            label: 'HOME FRONT',
            sub: '$168B strain & draft fury',
            tone: 'blue',
          },
        ],
      },
      b8: {
        label: '8. Vietnam Syndrome Born',
        image: '/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg',
        caption: 'Vietnam Veterans Memorial Wall in Washington, D.C., bearing over 58,000 American names.',
        sourceTag: 'VERDICT · 1954–1975',
        sourceMeta: 'Wikimedia Commons · CC BY-SA 4.0',
        originX: 50,
        originY: 50,
        scale: 1,
      },
      b9: {
        label: '9. Complete Paper 1B Synthesis',
        image: '/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg',
        caption: 'Vietnam Veterans Memorial Wall in Washington, D.C., bearing over 58,000 American names.',
        sourceTag: 'EXAM TRANSFER · 1954–1975',
        sourceMeta: 'AQA Paper 1B · KT 3.4',
        originX: 50,
        originY: 50,
        scale: 1,
      },
    },
    beats: [
      'Washington, D.C. Fifty-eight thousand names cover a black granite wall—so why was America unable to win in Vietnam?',
      'For Washington, Vietnam was a limited Cold War test. <short pause> For Ho Chi Minh and Giap, it was a thirty-year nationalist fight for unity. US troops served 12-month tours, while Soviet and Chinese arms sustained Hanoi.',
      'American tactics tried to fix a political struggle with raw firepower. <short pause> Body counts, Zippo raids, napalm, Agent Orange, and My Lai shocked villages. Corrupt Saigon regimes from Diem to Thieu suffered constant ARVN desertions.',
      'Fighting Vietnam drained $168 billion, driving inflation and starving home reforms. <short pause> Unfair draft rules angered Muhammad Ali and civil rights voices. Meanwhile, TV shocks, Kent State, and Pentagon Papers turned Congress.',
      'All these causes locked tightly together. <short pause> Home protests grew only because battlefield tactics stalled, while guerrilla resolve mattered because Washington needed public backing. As Robert McNamara admitted, US leaders misread nationalism.',
      'Indochina suffered a grim toll: 2–3 million people died across Vietnam, Cambodia, and Laos. <short pause> Millions fled as boat people refugees, while Agent Orange scarred farms and newborn health for generations.',
      'America lost 58,000 dead alongside deeply scarred veterans. <short pause> Above all, defeat created the Vietnam Syndrome—decades of caution against entering complex foreign ground wars.',
      'Balance the three pillars of failure. <short pause> Vietnamese grit and allied aid outlasted 12-month tours. Harsh US sweeps lost villages while propping up weak allies, and $168 billion plus TV shocks broke home support.',
      'From 1950 Korea to 1975 Saigon, containment held at the 38th parallel yet collapsed in Vietnam at a cost of 58,000 American lives.',
      'Linking local nationalism, military tactics, corrupt allies, and home-front pressure unlocks every essay on Conflict and Tension in Asia from 1950 to 1975.',
    ],
    quickCheckAns: [2, 1, 0],
  },
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in aqa_conflict_asia.json, found ${spec.lessons?.length}`);
  }

  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|focus\s+on|look\s+closely|look\s+at|look\s+up|look\s+how|look\s+right|look\s+back|look\s+inside|look\s+across|notice\s+the|notice\s+its|notice\s+how|scan\s+across|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+here|standing\s+here|here\s+at|built\s+here|sat\s+here|this\s+photo|this\s+poster|this\s+cartoon|this\s+document|this\s+printed|this\s+record|step\s+inside|step\s+onto)\b/i;

  const badBeats = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const patch = LESSON_PATCHES[lid];
    if (!patch) throw new Error(`Missing LESSON_PATCHES entry for ${lid}`);
    if (!Array.isArray(patch.beats) || patch.beats.length !== 10) {
      throw new Error(`Expected 10 rewritten beats for ${lid}`);
    }

    if (lesson.cover && patch.cover) {
      lesson.cover = { ...lesson.cover, ...patch.cover };
    }
    if (Array.isArray(patch.graphics)) {
      lesson.graphics = patch.graphics;
    }

    // Vary quickCheck ans indices cleanly while keeping valid 0..2 bounds
    if (Array.isArray(lesson.quickCheck) && Array.isArray(patch.quickCheckAns)) {
      lesson.quickCheck = lesson.quickCheck.map((qc, qIdx) => {
        const targetAns = patch.quickCheckAns[qIdx];
        if (!Number.isInteger(targetAns) || targetAns < 0 || targetAns >= qc.opts.length || qc.ans === targetAns) {
          return qc;
        }
        const opts = [...qc.opts];
        const tmp = opts[qc.ans];
        opts[qc.ans] = opts[targetAns];
        opts[targetAns] = tmp;
        return { ...qc, opts, ans: targetAns };
      });
    }

    // Cast A on Part 1 (0..3) & Part 3 (8..11)
    // Cast B on Part 2 (4..7)
    const useCastA = lIdx < 4 || lIdx >= 8;
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';
    const gMap = [0, 0, 1, 2, 3, 4, 5, 6, 7, 7];

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const bid = `b${bIdx}`;
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = patch.beats[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyAsiaPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/${bid}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/${bid}: spoken Source X label`);
      }

      const vis = patch.beatVisuals[bid] || {};
      const nextBeat = {
        ...b,
        id: bid,
        label: vis.label || b.label,
        speaker,
        voiceKey,
        style,
        image: vis.image || b.image,
        caption: vis.caption || b.caption,
        sourceTag: vis.sourceTag || b.sourceTag,
        sourceMeta: vis.sourceMeta || b.sourceMeta,
        graphicIdx: gMap[bIdx],
        scale: typeof vis.scale === 'number' ? vis.scale : b.scale,
        originX: typeof vis.originX === 'number' ? vis.originX : b.originX,
        originY: typeof vis.originY === 'number' ? vis.originY : b.originY,
        isPullBack: bIdx >= 8,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      delete nextBeat.midImage;
      delete nextBeat.midAtFrac;
      delete nextBeat.midCaption;
      delete nextBeat.midSourceTag;
      delete nextBeat.midSourceMeta;

      if (bIdx === 7 && Array.isArray(vis.compareImages)) {
        nextBeat.compareImages = vis.compareImages;
      } else if (bIdx !== 7) {
        delete nextBeat.compareImages;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 AQA Conflict in Asia 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l, idx) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    const cast = idx < 4 || idx >= 8 ? 'Cast A' : 'Cast B';
    console.log(
      `  ${l.lessonId.padEnd(10)} (${cast}) | words: ${String(ls.words).padEnd(3)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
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
  console.log('\n✅ Saved updated 120-beat AQA Conflict in Asia Cinema JSON (Cast A Part 1/3 & Cast B Part 2).');
}

main();
