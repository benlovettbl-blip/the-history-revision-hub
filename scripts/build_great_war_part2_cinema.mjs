#!/usr/bin/env node
/**
 * scripts/build_great_war_part2_cinema.mjs
 *
 * Authors `data/quick_story_cinema/great_war_part2.json` (5 lessons / 50 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: The Great War — Apocalypse & Aftermath (1914–1919) (`great_war_part2`)
 *   - Exact custom lesson IDs:
 *       lesson_1_enlistment, lesson_2_trenches_haig, lesson_3_empire_troops,
 *       lesson_4_home_front_dora, lesson_5_versailles
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l05 (lIdx 3..4)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Multi-perspective: foregrounds Empire troops (Indian Army, ANZAC, African & Caribbean) & Home-Front women
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'great_war_part2';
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

export function applyGreatWarPart2Phonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bKaiser\s+Wilhelm\s+II(['’]s)?\b/g, (_, p) => `Kaiser Wilhelm the Second${p || ''}`)
    .replace(/\bWilhelm\s+II(['’]s)?\b/g, (_, p) => `Wilhelm the Second${p || ''}`)
    .replace(/\bKing\s+George\s+V(['’]s)?\b/g, (_, p) => `King George the Fifth${p || ''}`)
    .replace(/\bMark\s+I\b/g, 'Mark One');

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Times, currency, decimals & percentages
  s = s
    .replace(/\b5:10\s*a\.m\./gi, 'five ten in the morning')
    .replace(/\b7:30\s*a\.m\./gi, 'seven thirty in the morning')
    .replace(/£(\d+)\.(\d+)\s*billion\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} billion pounds`)
    .replace(/£(\d+)\s*billion\b/gi, (_, n) => `${numberToBritishWords(Number(n))} billion pounds`)
    .replace(/\b1s\s*2d\b/gi, 'one shilling and two pence')
    .replace(/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million`)
    .replace(/\b9\.2-inch\b/gi, 'nine point two-inch')
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans, decades & possessive years (1800–1999)
  s = s
    .replace(/\b(1[89][0-9]{2})[–-](1[89][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[89][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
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
    // Acronyms & units
    [/\bDORA(['’]s)?\b/g, (_, p) => `Dora${p || ''}`],
    [/\bANZACs\b/gi, 'An-zacks'],
    [/\bANZAC\b/gi, 'An-zack'],
    [/\bBEF\b/g, 'B E F'],
    [/\bBWIR\b/g, 'B W I R'],
    [/\bTNT\b/g, 'T N T'],
    [/\bVC\b/g, 'V C'],
    [/\bUS\b/g, 'U S'],
    [/\bU-boats\b/gi, 'U boats'],
    [/\bU-boat(['’]s)?\b/gi, (_, p) => `U boat${p || ''}`],
    [/\bSS\s+Mendi\b/g, 'S S Mendi'],

    // Lesson 1–5 Key Non-English / French / Specialist Proper Nouns & Terms
    [/\bLouvain(['’]s)?\b/g, (_, p) => `Loo-van${p || ''}`],

    [/\bFirst\s+Ypres\b/g, 'First Ee-pruh'],
    [/\bYpres\b/g, 'Ee-pruh'],
    [/\bPasschendaele\b/g, 'Pash-en-dale'],
    [/\bVerdun\b/g, 'Vair-dun'],
    [/\bFlers-Courcelette\b/g, 'Flair Koor-suh-let'],
    [/\bAmiens\b/g, 'Am-yahn'],
    [/\bThiepval\b/g, 'Teep-val'],

    [/\bKhudadad\s+Khan(['’]s)?\b/g, (_, p) => `Koo-dah-dahd Kahn${p || ''}`],
    [/\bHollebeke\b/g, 'Hol-eh-beh-keh'],
    [/\bBaluchis\b/g, 'Ba-loo-chees'],
    [/\bSepoy\b/g, 'See-poy'],
    [/\bsepoy\b/g, 'see-poy'],
    [/\bGallipoli(['’]s)?\b/g, (_, p) => `Ga-lip-oh-lee${p || ''}`],
    [/\bBoulogne\b/g, 'Boo-loyn'],
    [/\bDyobha\b/g, 'Jyo-bah'],

    [/\bmunitionettes\b/gi, 'myoo-nish-un-ets'],

    [/\bCompiègne(['’]s)?\b/g, (_, p) => `Com-pyen${p || ''}`],
    [/\bKiel\b/g, 'Keel'],
    [/\bMarshal\s+Ferdinand\s+Foch(['’]s)?\b/g, (_, p) => `Marshal Fer-di-nand Fosh${p || ''}`],
    [/\bFerdinand\s+Foch(['’]s)?\b/g, (_, p) => `Fer-di-nand Fosh${p || ''}`],
    [/\bMarshal\s+Foch(['’]s)?\b/g, (_, p) => `Marshal Fosh${p || ''}`],
    [/\bFoch(['’]s)?\b/g, (_, p) => `Fosh${p || ''}`],
    [/\bLudendorff(['’]s)?\b/g, (_, p) => `Loo-den-dorf${p || ''}`],
    [/\bGeorges\s+Clemenceau(['’]s)?\b/g, (_, p) => `George Klem-on-so${p || ''}`],
    [/\bClemenceau(['’]s)?\b/g, (_, p) => `Klem-on-so${p || ''}`],
    [/\bVersailles(['’]s)?\b/g, (_, p) => `Vair-sigh${p || ''}`],
    [/\bWeimar\b/g, 'Vy-mar'],
    [/\bDiktat\b/g, 'Dik-taht'],
    [/\bKeynes(['’]s)?\b/g, (_, p) => `Kaynes${p || ''}`],
    [/\bReichstag\b/g, 'Rykes-tahg'],
    [/\bHo\s+Chi\s+Minh(['’]s)?\b/g, (_, p) => `Ho Chee Min${p || ''}`],
    [/\bNguyen\s+Ai\s+Quoc\b/g, 'Nwin Eye Kwok'],
    [/\bmorale\b/g, 'mo-rahl'],
  ];

  for (const [re, rep] of phonetics) {
    s = s.replace(re, rep);
  }

  s = s.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // Rotating Cast A/B for KS3 5-lesson unit:
  //   Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lIdx 0..2)
  //   Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l05 (lIdx 3..4)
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
      ttsText: applyGreatWarPart2Phonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Enlistment, Trenches & Global Empire
  // =========================================================================

  // LESSON 1: 1914 & The Rush to the Colours
  {
    lessonId: 'lesson_1_enlistment',
    num: '01',
    shortTitle: '1914 & The Rush to the Colours',
    label: '1914 & The Rush to the Colours',
    takeaway: 'Outrage over Belgium, local Pals camaraderie, steady pay, and White Feather shaming led over two million British men to volunteer before 1916.',
    cover: {
      title: 'Why Did Young British Men Rush to Enlist in 1914?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did over two million British men join the army voluntarily between 1914 and 1915?',
      hookSub: 'Kitchener’s appeal, Belgian neutrality, Pals Battalions, steady wages, and White Feather shaming.',
      sourceLabel: 'Key Evidence',
      provenance: 'Newly enlisted Lincolnshire Regiment volunteers at Lincoln Racecourse in flat caps with kitbags · September 1914',
      image: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Volunteer Crisis',
        date: 'Aug 1914',
        top: {
          kicker: 'SMALL REGULAR ARMY',
          num: '120,000 Men',
          sub: 'Britain held **no conscription** when war broke out',
          tone: 'blue',
        },
        pill: 'NEEDED',
        bottom: {
          kicker: 'KITCHENER’S WARNING',
          title: '500,000 Volunteers Called',
          sub: 'Warned war would last **three years**, not until Christmas',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Kitchener’s Drive',
        date: 'Aug–Sept 1914',
        kicker: 'CALL TO ARMS',
        num: '500,000',
        sub: '**Lord Kitchener** sought half a million men for a vast New Army',
        actions: [
          {
            label: '1 · NO COMPULSION',
            title: 'Volunteer Tradition',
            sub: 'Britain relied on the **Royal Navy**, not forced armies',
            tone: 'blue',
          },
          {
            label: '2 · BOLD POSTERS',
            title: '“Wants YOU” Drive',
            sub: 'Urged citizens to serve for **three years** or the war',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Moral Outrage',
        date: '4 Aug 1914',
        top: {
          kicker: 'BROKEN TREATY',
          title: 'Neutral Belgium Invaded',
          sub: 'Germany mocked the **1839 Treaty** as a scrap of paper',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'LOUVAIN & ANGER',
          title: 'War Seen as a Duty',
          sub: 'Burned books and killed civilians stirred **fury** in Britain',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Pals Battalions',
        date: 'Sept 1914',
        top: {
          kicker: 'LOCAL PRIDE',
          title: 'Friends Joined Together',
          sub: '**Accrington** and **Salford Pals** kept workmates in one unit',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'HIDDEN DANGER',
          title: 'Whole Towns at Risk',
          sub: 'One bad morning could wipe out **one street** at once',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Pay vs Protest',
        date: 'Autumn 1914',
        top: {
          kicker: 'KING’S SHILLING',
          num: '1s 2d a Day',
          sub: 'Gave poor youths **hot meals**, wool coats, and sturdy boots',
          tone: 'gold',
        },
        pill: 'YET',
        bottom: {
          kicker: 'DISSENT AT HOME',
          title: 'Sylvia Pankhurst Spoke Out',
          sub: 'Warned working men gained **little** from rich empires’ wars',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Social Shame',
        date: '1914–1915',
        kicker: 'PRESSURE ON STREETS',
        num: 'White Feathers',
        sub: 'Campaigners handed **white feathers** to men in civilian suits',
        tone: 'red',
        bullets: [
          '**Jessie Pope’s poems** mocked hesitant youths as weak cowards',
          'Posters asked why **women and children** waited for men to go',
          'Wounded veterans later wore **Silver War Badges** to stop insults',
        ],
      },
      {
        type: 'strip3',
        badge: 'Why Men Joined',
        date: '1914–1915',
        rows: [
          {
            kicker: '1 · DUTY & BELGIUM',
            title: 'Anger Over Broken Law',
            sub: '**Louvain** and the **1839 Treaty** made enlistment feel right',
            tone: 'gold',
          },
          {
            kicker: '2 · MATES & WAGES',
            title: 'Pals & Steady Food',
            sub: '**Pals units** and **boots** drew tired factory youths',
            tone: 'blue',
          },
          {
            kicker: '3 · SOCIAL SHAME',
            title: 'Posters & White Feathers',
            sub: 'Public mockery made staying in town **hard to bear**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1914–1915',
        cards: [
          {
            kicker: 'MORAL CAUSE',
            title: 'Belgium & Duty',
            sub: 'Broken **neutrality** pulled loyal volunteers into queues',
            stat: 'MORAL CALL',
            tone: 'gold',
          },
          {
            kicker: 'CAMARADERIE & PAY',
            title: 'Pals & King’s Shilling',
            sub: 'Local **mates** and **regular wages** beat bleak factory shifts',
            stat: 'PALS & PAY',
            tone: 'blue',
          },
          {
            kicker: 'PRESSURE & OUTCOME',
            title: 'Shame Built a Mass Army',
            sub: '**White feathers** and **Kitchener** raised over two million men',
            stat: '2M+ JOINED',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Britain’s 1914 Rush',
        image: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
        caption: 'Lincolnshire Regiment volunteers in civilian caps holding kitbags at Lincoln Racecourse, September 1914.',
        sourceTag: 'LINCOLN · SEPT 1914',
        sourceMeta: 'Imperial War Museums Q 53285',
        graphicIdx: 0,
        scale: 1,
        originX: 55,
        originY: 54,
        text: 'Britain, 1914 to 1915. When war began, Britain had no conscription and just 120,000 regular soldiers. Why did over two million men volunteer so fast?',
      },
      {
        label: '2. Ordinary Men in Flat Caps',
        image: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
        caption: 'Hundreds of newly enlisted men still wearing everyday flat caps and suits before uniforms arrived.',
        sourceTag: 'NEW RECRUITS · 1914',
        sourceMeta: 'Lincolnshire Regiment Volunteers',
        graphicIdx: 0,
        scale: 1.56,
        originX: 54,
        originY: 56,
        text: 'Young volunteers stood in tweed coats and flat caps holding white kitbags. <short pause> Britain held only 120,000 trained soldiers. War Secretary Lord Kitchener warned fighting would last three years, so he urgently called for 500,000 volunteers.',
      },
      {
        label: '3. Kitchener’s Call & The BEF',
        image: '/images/aqa_conflict_ww1/l05_b3_bef_mons_1914.jpg',
        midImage: '/images/great_war_part2/gw2_l1_b0_kitchener_wants_you_leete_1914.jpg',
        midSourceTag: 'ALFRED LEETE · SEPT 1914',
        midSourceMeta: 'Kitchener Wants You Poster',
        midCaption: 'Alfred Leete’s September 1914 recruitment poster urging British men to join the army.',
        caption: 'Regular British Expeditionary Force soldiers on a street in Mons during August 1914.',
        sourceTag: 'MONS · AUG 1914',
        sourceMeta: 'British Expeditionary Force',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 50,
        text: 'France and Germany raised millions by law, yet Britain relied on volunteers. <short pause> As the small BEF fought at Mons, posters showed Lord Kitchener pointing straight out. Crowds packed town halls to answer his 500,000-man call.',
      },
      {
        label: '4. Belgium & Louvain’s Ruins',
        image: '/images/great_war_part2/gw2_l1_b1_louvain_library_ruins_1914.jpg',
        midImage: '/images/gw_scrap_of_paper.jpg',
        midSourceTag: 'RECRUITING POSTER · 1914',
        midSourceMeta: 'The 1839 Treaty of London',
        midCaption: 'Parliamentary Recruiting Committee poster displaying the 1839 Treaty of London wax seals.',
        caption: 'Burned stone arches inside the Catholic University Library of Louvain, Belgium, August 1914.',
        sourceTag: 'LOUVAIN · AUG 1914',
        sourceMeta: 'Library of Congress',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 50,
        text: 'Germany invaded neutral Belgium on 4 August 1914, mocking the 1839 Treaty of London as a scrap of paper. <short pause> News of burned Louvain libraries and dead civilians outraged Britain. Men felt duty-bound to defend small nations.',
      },
      {
        label: '5. Pals Battalions at Town Halls',
        image: '/images/gw_recruitment_queue_1914.jpg',
        caption: 'Long queue of civilian volunteers waiting outside London’s Whitehall recruiting depot, August 1914.',
        sourceTag: 'WHITEHALL · AUG 1914',
        sourceMeta: 'Imperial War Museums',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 52,
        text: 'Long queues filled city streets in September 1914 as Pals Battalions began. <short pause> Friends from Salford mills, Accrington clubs, and dockyards signed up together. Fighting alongside mates lifted morale, yet left whole streets exposed later.',
      },
      {
        label: '6. Wages, Boots & Anti-War Voices',
        image: '/images/upgraded/ks3-empire-gw/gw2_l1_blk3_uniform_boots_fitting_q30069.jpg',
        caption: 'British recruits being fitted with warm woollen coats and nailed leather boots (IWM Q 30069).',
        sourceTag: 'ARMY KIT · 1914',
        sourceMeta: 'Imperial War Museums Q 30069',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 46,
        text: 'Poverty mattered too. Taking the King’s shilling paid 1s 2d daily plus hot food and sturdy boots. <short pause> Teenagers escaped twelve-hour factory shifts, thinking war would end by Christmas. Still, Sylvia Pankhurst urged workers not to fight.',
      },
      {
        label: '7. White Feathers & Street Shame',
        image: '/images/great_war_part2/gw2_l1_b4_women_of_britain_say_go_1915.jpg',
        midImage: '/images/great_war_part2/museum/gw2_museum_06_silver_war_badge.jpg',
        midSourceTag: 'WAR BADGE · 1916',
        midSourceMeta: 'Auckland War Memorial Museum',
        midCaption: 'Silver War Badge worn by wounded soldiers so civilians knew they had served.',
        caption: 'British recruiting poster showing women watching soldiers march past, May 1915.',
        sourceTag: 'SOCIAL PRESSURE · 1915',
        sourceMeta: 'Imperial War Museums PST 2763',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 42,
        text: 'Men who waited faced harsh shaming. Jessie Pope wrote cheerful poems mocking stay-at-home youths. <short pause> Posters pressed families to tell men to go, while women handed white feathers on trams. Wounded veterans wore silver badges for protection.',
      },
      {
        label: '8. Comparing Three Recruitment Drivers',
        image: '/images/great_war/gw1_l5_b4_punch_bravo_belgium_1914.jpg',
        caption: 'August 1914 Punch cartoon praising Belgium for standing against a bigger invader.',
        sourceTag: 'THREE DRIVERS · 1914',
        sourceMeta: 'Punch Magazine Archive',
        compareImages: [
          {
            src: '/images/great_war_part2/gw2_l1_b1_louvain_library_ruins_1914.jpg',
            label: 'MORAL DUTY',
            sub: 'Louvain & 1839 Treaty',
            tone: 'gold',
          },
          {
            src: '/images/gw_recruitment_queue_1914.jpg',
            label: 'PALS & PAY',
            sub: 'Mates, food & boots',
            tone: 'blue',
          },
          {
            src: '/images/great_war_part2/gw2_l1_b4_women_of_britain_say_go_1915.jpg',
            label: 'SHAME',
            sub: 'Posters & white feathers',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 45,
        text: 'Three forces filled Britain’s volunteer queues. <short pause> First, German attacks on Belgium felt like a clear moral crime. Second, Pals units and army wages drew workers. Third, white feathers made civilian streets uncomfortable.',
      },
      {
        label: '9. Pull Back: Not Simple Tricks',
        image: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
        caption: 'New volunteers standing together at Lincoln Racecourse before facing trench war.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Voluntary Enlistment · 1914–15',
        graphicIdx: 7,
        scale: 1,
        originX: 55,
        originY: 54,
        isPullBack: true,
        text: 'Volunteers in 1914 were not foolish victims of one poster. <short pause> Many acted from real anger over Belgium, pride in defending home, and loyalty to workmates.',
      },
      {
        label: '10. Verdict: Marching Into Deadlock',
        image: '/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg',
        caption: 'Over two million British volunteers formed Kitchener’s New Armies for the Western Front.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Into the Trenches',
        graphicIdx: 7,
        scale: 1,
        originX: 55,
        originY: 54,
        isPullBack: true,
        text: 'Together, moral duty, Pals mates, regular pay, and street shame raised over two million men before 1916. <short pause> Next, those hopeful volunteers meet machine guns and mud on the Western Front.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Lord Kitchener appeal urgently for 500,000 volunteers in August 1914?',
        opts: [
          'Britain had no conscription law and only around 120,000 regular soldiers in the BEF',
          'The Royal Navy refused to guard English Channel ports during autumn 1914',
          'Germany had already captured London and forced Parliament to leave Whitehall',
        ],
        ans: 0,
        fb: 'Unlike France and Germany, Britain entered the war with a tiny professional army and expected a long three-year conflict.',
      },
      {
        q: 'What was both the big appeal and hidden danger of Pals Battalions?',
        opts: [
          'Recruits received double pay, yet could not wear standard army boots',
          'Friends and neighbours could serve together, yet one battle could devastate a whole street or town',
          'Only university students were allowed to join northern Pals regiments',
        ],
        ans: 1,
        fb: 'Local comradeship boosted recruitment in 1914, but heavy losses in one morning hit whole towns like Accrington and Salford at once.',
      },
      {
        q: 'Which practical material benefit pulled many poor young workers to take the King’s shilling?',
        opts: [
          'Free train passes to travel home every Sunday night',
          'Immediate right to vote in general elections at age sixteen',
          'Steady daily wages, three hot meals, warm wool uniforms, and sturdy boots',
        ],
        ans: 2,
        fb: 'For youths enduring long factory shifts and poverty, steady army pay, warm coats, food, and boots offered real daily security.',
      },
    ],
  },

  // LESSON 2: Trench Warfare, the Somme & Combined Arms (1914–1918)
  {
    lessonId: 'lesson_2_trenches_haig',
    num: '02',
    shortTitle: 'Trenches, the Somme & Combined Arms',
    label: 'Trench Warfare, the Somme & Combined Arms (1914–1918)',
    takeaway: 'Machine guns and deep dugouts caused 57,470 British casualties on the Somme’s first day, before tanks, creeping barrages, and aircraft broke German lines in 1918.',
    cover: {
      title: 'Why Was the Somme So Costly—and Did Haig Learn?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did trench warfare stay deadlocked until 1918, and does General Haig deserve all the blame?',
      hookSub: 'Three-tier trenches, mud and shell shock, 1 July 1916 on the Somme, and combined arms.',
      sourceLabel: 'Key Evidence',
      provenance: 'Ernest Brooks photograph of British soldiers advancing under shellfire near Ginchy on the Somme · 9 September 1916',
      image: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Trench Deadlock',
        date: 'Autumn 1914',
        top: {
          kicker: 'FIREPOWER SHOCK',
          title: 'Maxim Guns & Shrapnel',
          sub: 'Rapid bullets and shells made crossing **open fields** deadly',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'RACE TO THE SEA',
          title: '440 Miles of Trenches',
          sub: 'Armies dug in from **Belgium’s coast** to **Switzerland**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Trench Design',
        date: '1914–1917',
        kicker: 'THREE-TIER DEFENCES',
        num: '440 Miles',
        sub: 'Zig-zag lines, **barbed wire**, and deep shelters stopped easy attacks',
        actions: [
          {
            label: '1 · ZIG-ZAG BAYS',
            title: 'Blocked Straight Fire',
            sub: 'Three linked **front, support, and reserve** lines held blasts in',
            tone: 'gold',
          },
          {
            label: '2 · DEEP SHELTERS',
            title: '30-Foot Concrete Dugouts',
            sub: 'Kept defenders safe beneath **heavy shells** and thick wire',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Trench Engineering',
        date: '1914–1917',
        top: {
          kicker: 'AERIAL MAZE',
          title: 'Front, Support & Reserve',
          sub: 'Angled bays stopped **one shell** sweeping down a whole line',
          tone: 'gold',
        },
        connector: '+',
        bottom: {
          kicker: 'WAR OFFICE DESIGN',
          title: 'Parapet & Fire-Step',
          sub: 'Duckboards, **sandbags**, and slopes shielded standing riflemen',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Daily Hell',
        date: '1915–1918',
        top: {
          kicker: 'FLOODED CLAY',
          title: 'Rats & Trench Foot',
          sub: 'Freezing water rotted toes and forced **painful amputations**',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: 'SHELLS & GAS',
          title: 'Shell Shock & Mustard Gas',
          sub: 'Non-stop **howitzers** shattered nerves and gas blinded troops',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Somme Opening',
        date: '1 July 1916',
        kicker: 'WORST BRITISH DAY',
        num: '57,470',
        sub: 'British casualties on **1 July 1916**, with **19,240** killed',
        tone: 'red',
        bullets: [
          'General **Douglas Haig** attacked to ease French strain at **Verdun**',
          'A seven-day **1.5 million shell** barrage failed to cut thick wire',
          'German gunners climbed from **30-foot dugouts** as whistles blew',
        ],
      },
      {
        type: 'clash',
        badge: '1918 Breakthrough',
        date: '1916–1918',
        top: {
          kicker: 'TANKS & BARRAGES',
          num: 'Combined Arms',
          sub: '**Mark I tanks**, sound-ranging, and **creeping barrages** broke the Hindenburg Line',
          tone: 'green',
        },
        pill: 'DEBATE',
        bottom: {
          kicker: 'HAIG JUDGED',
          title: 'Taylor vs John Keegan',
          sub: 'Critics blame **stubborn leadership**; defenders point to **1918 skill**',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Trench Phases',
        date: '1914–1918',
        rows: [
          {
            kicker: '1 · 1914–15 STALEMATE',
            title: 'Machine Guns Froze the Front',
            sub: 'Three-tier **zig-zag trenches** made walking rushes deadly',
            tone: 'blue',
          },
          {
            kicker: '2 · JULY 1916 SOMME',
            title: '72,000+ Missing Remembered',
            sub: 'Failed barrage led to **57,470** casualties in one morning',
            tone: 'red',
          },
          {
            kicker: '3 · 1918 BREAKTHROUGH',
            title: 'Tanks, Planes & Barrages',
            sub: '**Combined arms** finally smashed the **Hindenburg Line**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By Nov 1918',
        cards: [
          {
            kicker: 'DEFENSIVE EDGE',
            title: 'Firepower Beat Early Plans',
            sub: 'Wire, **machine guns**, and deep dugouts broke old infantry waves',
            stat: '440-MILE LINE',
            tone: 'blue',
          },
          {
            kicker: 'SOMME COST',
            title: 'Blindness & Tragedy',
            sub: 'Haig’s **1 July 1916** gamble left **Thiepval’s** 72,000 missing names',
            stat: '57,470 LOSSES',
            tone: 'red',
          },
          {
            kicker: 'ALL-ARMS VICTORY',
            title: 'Adapting Under Fire',
            sub: '**Tanks**, sound-ranging, and **creeping barrages** won in 1918',
            stat: '1918 BREAK',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: The Western Front',
        image: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
        caption: 'British soldiers advancing across shell-torn ground under bursting artillery at Ginchy on the Somme, 9 September 1916.',
        sourceTag: 'SOMME · SEPT 1916',
        sourceMeta: 'Imperial War Museums Q 1302',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 54,
        text: 'The Western Front, 1914 to 1918. Armies locked into mud from Belgium to Switzerland. Why was the Somme so costly, and did generals learn?',
      },
      {
        label: '2. Race to the Sea',
        image: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
        caption: 'Infantry moving across blasted earth beneath smoke plumes on the Somme ridge.',
        sourceTag: 'GINCHY ADVANCE · 1916',
        sourceMeta: 'Shell-torn No Man’s Land',
        graphicIdx: 0,
        scale: 1.56,
        originX: 48,
        originY: 64,
        text: 'Soldiers crept across blasted craters as shells burst ahead. <short pause> In autumn 1914, rapid machine guns pinned cavalry down. Both sides raced north to the sea, digging a 440-mile trench line from Belgium to Switzerland.',
      },
      {
        label: '3. Three-Tier Trench Systems',
        image: '/images/great_war_part2/maps/gw2_map_l2_western_front_stalemate_somme_1914_18.svg',
        midImage: '/images/aqa_conflict_ww1/l06_src_c_vickers_machine_gun_1916.jpg',
        midSourceTag: 'VICKERS CREW · 1916',
        midSourceMeta: 'Gas Hoods at the Somme',
        midCaption: 'British machine-gunners wearing anti-gas hoods during the Battle of the Somme, July 1916.',
        caption: 'Map tracing the 440-mile Western Front from Flanders past Ypres and the Somme to Switzerland.',
        sourceTag: 'WESTERN FRONT · 1914–18',
        sourceMeta: 'HistoryStep Cartography',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Along all 440 miles, deadlock deepened. Engineers dug zig-zag bays across three linked lines: front, support, and reserve. <short pause> Thick barbed wire guarded No Man’s Land, while German defenders sheltered thirty feet underground in concrete dugouts.',
      },
      {
        label: '4. Aerial View & Trench Design',
        image: '/images/great_war_part2/gw2_l2_b1_aerial_trench_system_loos_1917.jpg',
        midImage: '/images/great_war_part2/gw2_l2_s0_war_office_fire_trench_diagram_1914.jpg',
        midSourceTag: 'WAR OFFICE · 1914',
        midSourceMeta: 'Standard Fire Trench Design',
        midCaption: 'Official British manual cross-section showing parapet, fire-step, and drainage slope.',
        caption: 'Aerial reconnaissance photograph of British and German zig-zag trenches near Loos, July 1917.',
        sourceTag: 'LOOS TRENCHES · 1917',
        sourceMeta: 'Imperial War Museums',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 54,
        originY: 50,
        text: 'From the air, chalk trenches formed a vast maze. <short pause> Inside, men stood on wooden duckboards under constant sniper fire. As the War Office manual noted, angled bays stopped one shell blast sweeping an entire trench.',
      },
      {
        label: '5. Trench Foot, Gas & Shell Shock',
        image: '/images/great_war_part2/gw2_l2_b2_flooded_trench_western_front_q4665.jpg',
        midImage: '/images/sargent_gassed_1919.jpg',
        midSourceTag: 'JOHN SINGER SARGENT · 1919',
        midSourceMeta: 'Imperial War Museums',
        midCaption: 'John Singer Sargent’s painting Gassed showing blinded British soldiers guiding one another.',
        caption: 'Soldier crouching in a waterlogged Western Front trench behind sandbags, January 1917 (IWM Q 4665).',
        sourceTag: 'FLOODED LINE · JAN 1917',
        sourceMeta: 'Imperial War Museums Q 4665',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 42,
        originY: 48,
        text: 'Cold Flanders mud brought daily misery. Standing in flooded clay rotted feet until doctors had to amputate toes. <short pause> Non-stop shells gave soldiers trembling shell shock, while mustard gas blinded lines of wounded men.',
      },
      {
        label: '6. 1 July 1916: The Somme',
        image: '/images/aqa_conflict_ww1/l07_b2_somme_hawthorn_ridge_1916.jpg',
        midImage: '/images/great_war_part2/museum/gw2_museum_02_acme_trench_whistle.jpg',
        midSourceTag: 'TRENCH WHISTLE · 1916',
        midSourceMeta: 'Auckland War Memorial Museum',
        midCaption: 'Brass trench whistle used by officers to signal infantry over the top.',
        caption: 'Hawthorn Ridge mine exploding beneath German trenches on the Somme at 7:20 a.m., 1 July 1916.',
        sourceTag: 'HAWTHORN RIDGE · 1 JULY 1916',
        sourceMeta: 'Opening Morning of the Somme',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 48,
        text: 'On 1 July 1916, General Douglas Haig attacked on the Somme to relieve France at Verdun. <short pause> Seven days of 1.5 million shells failed to cut German wire. When whistles blew at 7:30 a.m., 57,470 Britons fell, with 19,240 killed.',
      },
      {
        label: '7. Tanks, Creeping Barrages & Debate',
        image: '/images/aqa_conflict_ww1/l06_b5_tank_western_front_1916.jpg',
        midImage: '/images/aqa_conflict_ww1/l11_banner_battle_of_amiens_1918.jpg',
        midSourceTag: 'AMIENS · AUG 1918',
        midSourceMeta: 'Tank Crew Releasing Carrier Pigeon',
        midCaption: 'British tank crew releasing a carrier pigeon through an armoured loophole at Amiens, 1918.',
        caption: 'British Mark I tank supported by infantry crossing Western Front ground, September 1916.',
        sourceTag: 'MARK I TANK · 1916',
        sourceMeta: 'Flers-Courcelette Offensive',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 52,
        text: 'Yet Britain’s army slowly learned. Mark I tanks flattened wire at Flers-Courcelette, and combined arms broke the Hindenburg Line in 1918. <short pause> Even so, historians like Taylor and John Keegan still split sharply over Haig.',
      },
      {
        label: '8. Comparing Three Trench Stages',
        image: '/images/great_war_part2/gw2_l2_b3_thiepval_memorial_somme.jpg',
        caption: 'Sir Edwin Lutyens’s Thiepval Memorial honouring over 72,000 missing soldiers of the Somme.',
        sourceTag: 'THIEPVAL · 72,000 MISSING',
        sourceMeta: 'Commonwealth War Graves Site',
        compareImages: [
          {
            src: '/images/great_war_part2/gw2_l2_b1_aerial_trench_system_loos_1917.jpg',
            label: '1914–15 LINES',
            sub: 'Three-tier zig-zag trenches',
            tone: 'blue',
          },
          {
            src: '/images/great_war_part2/gw2_l2_b2_flooded_trench_western_front_q4665.jpg',
            label: '1916 SOMME',
            sub: 'Mud, wire & heavy losses',
            tone: 'red',
          },
          {
            src: '/images/aqa_conflict_ww1/l06_b5_tank_western_front_1916.jpg',
            label: '1918 ARMS',
            sub: 'Tanks, planes & barrages',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 46,
        originY: 40,
        text: 'Compare three Western Front turns. First, deep trenches froze war in 1914. <short pause> Next, Thiepval lists over 72,000 Somme missing after Passchendaele and 1916 mud. Then sound-ranging, aircraft, and creeping barrages broke the Hindenburg Line.',
      },
      {
        label: '9. Pull Back: Firepower’s Cost',
        image: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
        caption: 'British troops pushing across cratered Somme ground during the autumn 1916 fighting.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Trench Stalemate & Learning',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'Deep dugouts, machine guns, and uncut wire made 1916 assaults catastrophic. <short pause> Haig’s Somme gamble on 1 July 1916 cost 57,470 casualties, scarring towns across Britain and the Empire.',
      },
      {
        label: '10. Verdict: New Tactics Won Late',
        image: '/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg',
        caption: 'Combined arms eventually unlocked trenches, though at immense human cost.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Beyond Europe Next',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'Thiepval remembers 72,000 missing, yet tanks, sound-ranging, and creeping barrages finally broke German lines in 1918. <short pause> Next, we leave France to follow over four million Empire soldiers and workers across the globe.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Britain’s seven-day artillery barrage fail before infantry attacked on 1 July 1916?',
        opts: [
          'Shells failed to cut thick barbed wire, and German troops hid safely inside 30-foot concrete dugouts',
          'German troops had already abandoned every trench along the Somme river',
          'Thick snowstorms prevented British officers from blowing attack whistles',
        ],
        ans: 0,
        fb: 'High-explosive shrapnel barely cleared tangled barbed wire, leaving defenders inside deep dugouts ready to haul up Maxim machine guns.',
      },
      {
        q: 'How did British combined-arms tactics change between 1916 and the 1918 Hundred Days?',
        opts: [
          'Generals banned all tanks and aircraft to return to cavalry charges',
          'Artillery sound-ranging, creeping barrages, Mark I tanks, and aircraft worked together',
          'Armies stopped digging trenches and fought only naval battles at Ypres',
        ],
        ans: 1,
        fb: 'By 1918, accurate artillery mapping, moving shell curtains, tanks, and spotter planes broke the fortified Hindenburg Line.',
      },
      {
        q: 'Why does Thiepval Memorial bear over 72,000 British and South African names?',
        opts: [
          'It lists every soldier who signed the Treaty of Versailles in 1919',
          'It marks the exact spot where Mark I tanks first landed at Gallipoli',
          'It commemorates servicemen killed in the Somme sector who have no known grave',
        ],
        ans: 2,
        fb: 'Thiepval honours over 72,000 missing British and South African servicemen whose bodies were never found or identified on the Somme.',
      },
    ],
  },

  // LESSON 3: Global Empire & The Forgotten Fronts (1914–1918)
  {
    lessonId: 'lesson_3_empire_troops',
    num: '03',
    shortTitle: 'Global Empire & Forgotten Fronts',
    label: 'Global Empire & The Forgotten Fronts (1914–1918)',
    takeaway: 'Over four million Empire soldiers and labourers from India, Australasia, Africa, the Caribbean, and China sustained Allied victory yet suffered post-war erasure.',
    cover: {
      title: 'Why Were Four Million Empire Troops Forgotten After 1918?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did soldiers and labourers from India, Australasia, Africa, the Caribbean, and China keep Britain fighting?',
      hookSub: 'First Ypres, Khudadad Khan’s VC, Gallipoli ANZACs, Caribbean shells, African carriers, and 1919 erasure.',
      sourceLabel: 'Key Evidence',
      provenance: 'Australian and New Zealand troops landing by rowboat beneath the steep cliffs of Anzac Cove, Gallipoli · 25 April 1915',
      image: '/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'Global Empire',
        date: '1914–1918',
        kicker: 'FIVE CONTINENTS MOBILISED',
        num: '4 Million+',
        sub: 'Colonial and dominion troops plus **vital food and oil ships** saved Britain',
        actions: [
          {
            label: '1 · TROOPS & LABOUR',
            title: 'Asia, Africa & Dominions',
            sub: 'Soldiers and **Carrier Corps** fought across **five continents**',
            tone: 'gold',
          },
          {
            label: '2 · OCEAN LIFELINES',
            title: 'Wheat, Wool & Oil',
            sub: 'Merchant convoys braved **U-boats** to keep British cities fed',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Imperial Sea Lanes',
        date: '1914–1918',
        top: {
          kicker: 'FIVE CONTINENTS',
          title: 'Wheat, Wool & Troopships',
          sub: 'Overseas routes kept **British mills and kitchens** running under attack',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'MIXED MOTIVES',
          title: 'Loyalty, Pay & Self-Rule',
          sub: 'Many colonial recruits hoped wartime **service** would win **respect**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Indian Corps',
        date: '1914–1918',
        kicker: 'FLANDERS & BEYOND',
        num: '130,000 First Wave',
        sub: 'Over **1.3 million** Indian volunteers served; **Khudadad Khan** won the VC',
        tone: 'gold',
        bullets: [
          'Indian battalions held **First Ypres** in freezing thin cotton kit',
          'At **Hollebeke**, wounded **Khudadad Khan** fired his gun alone',
          'Served in **France, East Africa, Egypt**, and **Mesopotamia**',
        ],
      },
      {
        type: 'pair',
        badge: 'Gallipoli & BWIR',
        date: '1915–1918',
        top: {
          kicker: '25 APRIL 1915',
          title: 'ANZACs at Gallipoli',
          sub: '**Australians** and **New Zealanders** faced Ottoman cliffs and gunfire',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: '15,600 CARIBBEAN TROOPS',
          title: 'British West Indies Regiment',
          sub: 'Fought in **Palestine** and hauled **live shells** on the Somme',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Hidden Labour',
        date: '1914–1918',
        top: {
          kicker: 'CHINESE LABOUR CORPS',
          num: '140,000 Men',
          sub: 'Unloaded **9.2-inch shells** at Boulogne inside **segregated camps**',
          tone: 'blue',
        },
        pill: 'BESIDE',
        bottom: {
          kicker: 'EAST AFRICA CARRIERS',
          title: 'Over 1 Million Porters',
          sub: 'Hauled guns on foot; over **100,000 died** and **SS Mendi** sank',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Post-War Erasure',
        date: '1919',
        top: {
          kicker: 'UNMARKED GRAVES',
          title: 'Denied Equal Stones & Pay',
          sub: 'East African porters received **no individual headstones** or pensions',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'VICTORY PARADE BAN',
          title: 'Excluded From London March',
          sub: 'Officials barred **non-white troops** from July 1919 celebrations',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Forgotten Truths',
        date: '1914–1919',
        rows: [
          {
            kicker: '1 · SAVED THE LINE',
            title: '1.3m Indian & ANZAC Troops',
            sub: '**Khudadad Khan** held Flanders; **ANZACs** stormed Gallipoli',
            tone: 'gold',
          },
          {
            kicker: '2 · GLOBAL LOGISTICS',
            title: 'Caribbean, Chinese & African Work',
            sub: '**15,600 BWIR**, **140,000 Chinese**, and **African carriers** kept fronts moving',
            tone: 'blue',
          },
          {
            kicker: '3 · UNEQUAL MEMORY',
            title: 'Barred & Left Unmarked',
            sub: '**1919 parade bans** and unmarked graves fuelled independence calls',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1914–1919',
        cards: [
          {
            kicker: 'VITAL SERVICE',
            title: 'Empire Held the Fronts',
            sub: 'Four million **Asian, African, Caribbean**, and **ANZAC** hands won victory',
            stat: '4M+ SERVED',
            tone: 'gold',
          },
          {
            kicker: 'RACIAL SEGREGATION',
            title: 'Unequal Treatment Under Fire',
            sub: '**Curfew camps**, combat bans, and **100,000+ porter deaths** marked service',
            stat: 'UNEQUAL BURDEN',
            tone: 'blue',
          },
          {
            kicker: 'POST-WAR ERASURE',
            title: 'Broken Promises & Pride',
            sub: '**Unmarked graves** and the **1919 parade ban** stirred anti-colonial anger',
            stat: 'ERASED IN 1919',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: A Global War',
        image: '/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg',
        caption: 'ANZAC troops coming ashore onto pebble beaches below Anzac Cove cliffs at Gallipoli, 25 April 1915.',
        sourceTag: 'GALLIPOLI · 25 APR 1915',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 0,
        scale: 1,
        originX: 54,
        originY: 48,
        text: 'Five continents, 1914 to 1919. Over four million colonial and dominion troops and workers served Britain. Why was their sacrifice so often forgotten?',
      },
      {
        label: '2. Landing at Anzac Cove',
        image: '/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg',
        caption: 'Packed wooden rowboats bringing Australian and New Zealand soldiers onto the narrow Gallipoli beach.',
        sourceTag: 'ANZAC COVE · 1915',
        sourceMeta: 'Gallipoli Peninsula',
        graphicIdx: 0,
        scale: 1.56,
        originX: 54,
        originY: 44,
        text: 'Rowboats scraped shingle beneath steep Turkish cliffs at dawn on 25 April 1915. <short pause> Far beyond Europe, Britain relied on four million troops and workers from five continents. Overseas ships also carried wheat and oil past German submarines.',
      },
      {
        label: '3. Five Continents Supplying Britain',
        image: '/images/great_war_part2/maps/gw2_map_l3_global_empire_forgotten_fronts_1914_18.svg',
        midImage: '/images/gw_empire_needs_men.jpg',
        midSourceTag: 'IMPERIAL POSTER · 1915',
        midSourceMeta: 'Imperial War Museums',
        midCaption: 'Arthur Wardle 1915 poster calling on overseas territories to support Britain.',
        caption: 'Map tracing global mobilisation from India, Australasia, Africa, Canada, the Caribbean, and China.',
        sourceTag: 'EMPIRE LIFELINES · 1914–18',
        sourceMeta: 'HistoryStep Cartography',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'British factories and kitchens depended on imperial sea lanes. <short pause> Posters called overseas subjects young lions helping the old lion. Yet recruits joined for varied hopes: loyalty, wages, travel, or fairer self-rule after peace.',
      },
      {
        label: '4. Indian Sepoys at First Ypres',
        image: '/images/great_war_part2/gw2_l3_b1_indian_mg_crew_flanders_1914.jpg',
        midImage: '/images/great_war_part2/gw2_l3_s1_129th_baluchis_hollebeke_1914.jpg',
        midSourceTag: '129TH BALUCHIS · OCT 1914',
        midSourceMeta: 'Imperial War Museums',
        midCaption: 'Soldiers of the 129th Baluchis marching across Flanders fields in October 1914.',
        caption: 'Indian Expeditionary Force machine-gun crew behind sandbags in Flanders, winter 1914–1915.',
        sourceTag: 'FLANDERS · WINTER 1914',
        sourceMeta: 'Imperial War Museums',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 44,
        originY: 48,
        text: 'In autumn 1914, 130,000 Indian soldiers rushed to France in thin cotton uniforms. <short pause> One wounded sepoy wrote home that shellfire felt like the end of the world. At Hollebeke, Khudadad Khan fired alone to win India’s first Victoria Cross.',
      },
      {
        label: '5. Gallipoli ANZACs & Caribbean Troops',
        image: '/images/great_war_part2/gw2_l3_b2_bwir_camp_somme_1916_q1202.jpg',
        midImage: '/images/great_war_part2/museum/gw2_museum_03_anzac_aif_medal_1918.jpg',
        midSourceTag: 'AIF MEDAL · 1918',
        midSourceMeta: 'Auckland War Memorial Museum',
        midCaption: 'Commemorative 1918 medallion honouring the Australian Imperial Force.',
        caption: 'Soldiers of the British West Indies Regiment seated with rifles in camp on the Somme, September 1916 (IWM Q 1202).',
        sourceTag: 'SOMME CAMP · SEPT 1916',
        sourceMeta: 'Imperial War Museums Q 1202',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'At Gallipoli, ANZAC troops endured Ottoman machine guns before evacuating, forging national pride. <short pause> Meanwhile, 15,600 Caribbean volunteers joined the British West Indies Regiment. Despite unfair combat bans in Europe, they fought in Palestine and hauled shells on the Somme.',
      },
      {
        label: '6. Chinese Workers & African Carriers',
        image: '/images/great_war_part2/gw2_l3_s3_chinese_labour_corps_boulogne_1917_q3915.jpg',
        midImage: '/images/great_war_part2/gw2_l3_b3_african_porters_cannon_east_africa.jpg',
        midSourceTag: 'EAST AFRICA · 1916',
        midSourceMeta: 'African Carrier Corps Porters',
        midCaption: 'African porters hauling heavy artillery up steep grass slopes in East Africa.',
        caption: 'Chinese Labour Corps workers loading heavy 9.2-inch artillery shells onto a horse cart at Boulogne, August 1917 (IWM Q 3915).',
        sourceTag: 'BOULOGNE · AUG 1917',
        sourceMeta: 'Imperial War Museums Q 3915',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 54,
        originY: 52,
        text: 'Behind the lines, 140,000 Chinese Labour Corps workers moved heavy 9.2-inch shells inside segregated camps. <short pause> In East Africa, over one million African carriers hauled guns where flies killed horses. Over 100,000 died, and Reverend Dyobha led South Africans aboard sinking SS Mendi.',
      },
      {
        label: '7. Unmarked Graves & 1919 Parade Ban',
        image: '/images/great_war_part2/gw2_l3_b4_memorial_plaque_dead_mans_penny.jpg',
        midImage: '/images/ludhiana_sikhs_marseille_1914.jpg',
        midSourceTag: 'MARSEILLE · 1914',
        midSourceMeta: '15th Ludhiana Sikhs Marching',
        midCaption: 'Indian Sikh troops marching down tree-lined boulevards after landing at Marseille, 1914.',
        caption: 'Bronze Next of Kin Memorial Plaque ("Dead Man’s Penny") sent to bereaved British families in 1919.',
        sourceTag: 'MEMORIAL PLAQUE · 1919',
        sourceMeta: 'Bronze Next of Kin Plaque',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Peace brought bitter double standards. While white soldiers got named graves and bronze plaques, East African porters lay in unmarked pits. <short pause> Worse still, Britain barred non-white troops from London’s July 1919 Victory Parade and denied equal pensions.',
      },
      {
        label: '8. Global Sacrifice Brought Together',
        image: '/images/great_war_part2/gw2_gr2_garhwal_riflemen_france_1915.jpg',
        caption: 'Four Indian Garhwal Riflemen kneeling with rifles in northern France, 1915.',
        sourceTag: 'GARHWAL RIFLES · 1915',
        sourceMeta: 'British Library India Office Collection',
        compareImages: [
          {
            src: '/images/great_war_part2/gw2_l3_b1_indian_mg_crew_flanders_1914.jpg',
            label: '1.3M INDIANS',
            sub: 'Khudadad Khan VC at Ypres',
            tone: 'gold',
          },
          {
            src: '/images/great_war_part2/gw2_l3_b2_bwir_camp_somme_1916_q1202.jpg',
            label: 'ANZAC & BWIR',
            sub: 'Gallipoli, Palestine & Somme',
            tone: 'blue',
          },
          {
            src: '/images/great_war_part2/gw2_l3_b3_african_porters_cannon_east_africa.jpg',
            label: 'LABOUR & ERASURE',
            sub: '140,000 CLC & 100k+ dead',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 46,
        text: 'Set all three truths side by side. Over 1.3 million Indian soldiers served in Flanders and Mesopotamia. <short pause> ANZACs and 15,600 Caribbean troops fought overseas, while 140,000 Chinese and African workers powered victory despite unfair 1919 erasure.',
      },
      {
        label: '9. Pull Back: A Truly Global Effort',
        image: '/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg',
        caption: 'ANZAC landing boats at Gallipoli symbolising worldwide imperial mobilisation.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Empire Troops · 1914–19',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Calling the First World War purely European hides the truth. <short pause> Four million colonial and dominion troops, plus wheat and oil convoys, kept Britain standing when European lines faltered.',
      },
      {
        label: '10. Verdict: Injustice Planted New Demands',
        image: '/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg',
        caption: 'Post-war broken promises stoked campaigns for self-rule across Asia, Africa, and the Caribbean.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Home Front Next',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Camp segregation, 100,000 African porter deaths, unmarked graves, and the 1919 parade ban deepened calls for freedom across Asia and Africa. <short pause> Next, we return home to see how total war reshaped British life.',
      },
    ]),
    quickCheck: [
      {
        q: 'How did Sepoy Khudadad Khan earn the first South Asian Victoria Cross in October 1914?',
        opts: [
          'He steered a rescue boat onto Anzac Cove during the Gallipoli landing',
          'He kept firing his machine gun alone despite severe wounds at Hollebeke to help hold First Ypres',
          'He led striking Chinese dock workers in Boulogne during August 1917',
        ],
        ans: 1,
        fb: 'During fierce German attacks at Hollebeke in Flanders, Khudadad Khan remained at his post alone after his gun crew was killed or wounded.',
      },
      {
        q: 'Why were over one million African Carrier Corps porters so vital in East Africa?',
        opts: [
          'They operated Britain’s fleet of heavy Mark I tanks through jungle tracks',
          'They guarded French coastal towns against German Zeppelins',
          'Tsetse flies killed horses and mules, so porters hauled shells and food on foot',
        ],
        ans: 2,
        fb: 'Disease carried by tsetse flies killed pack animals, forcing over a million African porters to carry war loads where over 100,000 died.',
      },
      {
        q: 'How did British officials treat many non-white Empire troops and workers after peace came in 1919?',
        opts: [
          'They barred non-white troops from London’s Victory Parade and left many African graves unmarked',
          'They granted instant independence to India and Kenya in July 1919',
          'They gave every African carrier and Chinese labourer double British pensions',
        ],
        ans: 0,
        fb: 'Exclusion from the July 1919 London Victory Parade, denied pensions, and unmarked graves erased colonial sacrifice and fuelled anti-colonial anger.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..4) — Home Front & Treaty of Versailles
  // =========================================================================

  // LESSON 4: The Home Front & Women’s Total War (1914–1918)
  {
    lessonId: 'lesson_4_home_front_dora',
    num: '04',
    shortTitle: 'The Home Front & Women’s Total War',
    label: 'The Home Front & Women’s Total War (1914–1918)',
    takeaway: 'Total war brought DORA censorship, Lloyd George’s shell factories, conscription, and food rationing, while Canary Girls built 80% of shells and women over thirty won the vote.',
    cover: {
      title: 'How Far Did Total War Transform the British Home Front?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did DORA, munitions factories, conscription, and U-boat rationing transform daily British life?',
      hookSub: 'Press censorship, the 1915 Shell Crisis, conscientious objectors, Canary Girls, and the 1918 vote.',
      sourceLabel: 'Key Evidence',
      provenance: 'Horace Nicholls photograph of women inspecting shells inside Chilwell National Shell Filling Factory · July 1917',
      image: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Total War Shift',
        date: '1914–1918',
        top: {
          kicker: 'BEFORE 1914',
          title: 'Hands-Off Government',
          sub: 'Ministers rarely controlled **factories, food**, or **pub hours**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'TOTAL WAR AT HOME',
          title: 'State & Women Mobilised',
          sub: 'Emergency laws and **one million women** powered the Home Front',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'DORA Powers',
        date: 'Aug 1914',
        top: {
          kicker: 'AIR RAIDS & LETTERS',
          title: 'Blackouts & Censorship',
          sub: 'DORA blocked **Zeppelin raid** news and seized farms and mills',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: 'WORKER DISCIPLINE',
          title: 'Early Pubs & Weak Beer',
          sub: 'Shortened drinking hours to keep **munitions shifts** on time',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Shell Crisis',
        date: 'May 1915',
        kicker: 'MUNITIONS FAMINE',
        num: '4 Shells/Gun',
        sub: 'Press outcry forced a coalition and **David Lloyd George’s** new ministry',
        actions: [
          {
            label: '1 · DAILY MAIL SHOCK',
            title: '1915 Shell Crisis',
            sub: 'Frontline batteries ran dangerously low on **high-explosive shells**',
            tone: 'red',
          },
          {
            label: '2 · STATE FACTORIES',
            title: 'Ministry of Munitions',
            sub: '**Lloyd George** took over private plants and built giant **shell halls**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Compulsory Service',
        date: 'Jan 1916',
        top: {
          kicker: 'MILITARY SERVICE ACT',
          num: 'Aged 18 to 41',
          sub: 'Forced British men into uniform as **volunteer numbers** dropped',
          tone: 'blue',
        },
        pill: 'YET',
        bottom: {
          kicker: 'CONSCIENCE TRIBUNALS',
          title: '16,000 Refused to Fight',
          sub: 'Groups like the **Richmond Sixteen** faced mocking hearings and **prison**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Women’s War Work',
        date: '1915–1918',
        kicker: 'CANARY GIRLS & NURSES',
        num: '80% of Shells',
        sub: 'Nearly **one million** women filled shells, nursed wounded, and ran transport',
        tone: 'gold',
        bullets: [
          'Toxic **TNT powder** turned workers’ skin bright yellow and hurt teeth',
          'Blasts like **1917 Silvertown** killed **73 people** inside filling works',
          'Nurses also tended wounded men aboard **frontline hospital trains**',
        ],
      },
      {
        type: 'pair',
        badge: 'U-Boat Threat',
        date: '1917–1918',
        top: {
          kicker: '6 WEEKS OF WHEAT',
          title: 'German Submarines Sank Food',
          sub: 'Rising prices left long **winter queues** outside city grocers',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'CONVOYS & RATIONING',
          title: '1918 Ration Books Worked',
          sub: 'Shared quotas for **sugar, meat, and butter** kept Britain fed',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Home-Front Shifts',
        date: '1914–1918',
        rows: [
          {
            kicker: '1 · STATE CONTROL',
            title: 'DORA & 1916 Conscription',
            sub: 'Censorship, **munitions factories**, and **16,000 objectors** reshaped liberty',
            tone: 'blue',
          },
          {
            kicker: '2 · WOMEN’S LABOUR',
            title: 'Canary Girls Made 80% of Shells',
            sub: 'Dangerous **TNT shifts** proved women kept British guns firing',
            tone: 'gold',
          },
          {
            kicker: '3 · EQUAL SURVIVAL',
            title: 'Rationing & 1918 Vote Act',
            sub: 'Fair food and **8.4 million women** winning the vote changed society',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1914–1918',
        cards: [
          {
            kicker: 'POWERFUL STATE',
            title: 'DORA, Draft & Rationing',
            sub: 'Government directed **factories, food queues**, and **conscription**',
            stat: 'TOTAL STATE',
            tone: 'blue',
          },
          {
            kicker: 'WOMEN’S IMPACT',
            title: 'Canary Girls & Nurses',
            sub: 'Built **80% of shells**, served in wards, and won **8.4m votes** in 1918',
            stat: '80% SHELLS',
            tone: 'gold',
          },
          {
            kicker: 'LIMITS TO CHANGE',
            title: 'Peace Brought Rollbacks',
            sub: 'Many wartime women lost **factory jobs** when returning men came home',
            stat: 'MIXED LEGACY',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Britain’s Home Front',
        image: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
        caption: 'Women inspecting gleaming artillery shells inside National Shell Filling Factory No. 6 at Chilwell, July 1917.',
        sourceTag: 'CHILWELL · JULY 1917',
        sourceMeta: 'Imperial War Museums Q 30018',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 50,
        text: 'Britain’s Home Front, 1914 to 1918. Total war pulled factories, kitchens, and women into the fight. How far did it change daily British life?',
      },
      {
        label: '2. Inside Chilwell’s Shell Hall',
        image: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
        caption: 'Rows of female munitions workers standing amid thousands of high-explosive shell casings.',
        sourceTag: 'SHELL FILLING · 1917',
        sourceMeta: 'Horace Nicholls · Chilwell',
        graphicIdx: 0,
        scale: 1.56,
        originX: 44,
        originY: 54,
        text: 'Women in aprons worked beside rows of gleaming artillery shells. <short pause> Before 1914, British ministers rarely meddled in factories or daily life. Four days into war, Parliament passed DORA, changing everyday freedom almost overnight.',
      },
      {
        label: '3. DORA, Blackouts & Censorship',
        image: '/images/gw_dora_notice.jpg',
        midImage: '/images/great_war_part2/gw2_l4_b0_dora_zeppelin_poster_1915.jpg',
        midSourceTag: 'AIR RAID POSTER · 1915',
        midSourceMeta: 'Imperial War Museums',
        midCaption: '1915 poster showing a German Zeppelin airship searching London’s blackout skyline.',
        caption: 'British postal censorship slip stopping a letter that mentioned Zeppelin air raids under DORA.',
        sourceTag: 'DORA CENSOR · 1915–16',
        sourceMeta: 'Imperial War Museums',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 48,
        text: 'Under the Defence of the Realm Act, or DORA, censors blocked letters mentioning Zeppelin air raids. <short pause> Blackouts darkened streets, and the state seized farms and workshops. To keep workers sober, pubs closed early and brewed weaker beer.',
      },
      {
        label: '4. The 1915 Shell Crisis',
        image: '/images/great_war_part2/gw2_l4_b1_ministry_of_munitions_shells_q30013.jpg',
        midImage: '/images/great_war_part2/museum/gw2_museum_04_on_war_service_badge_1915.jpg',
        midSourceTag: 'WAR SERVICE BADGE · 1915',
        midSourceMeta: 'Europeana 1914–1918',
        midCaption: 'Brass 1915 On War Service badge worn by exempted munitions workers.',
        caption: 'Inspector standing beside towering shell stacks inside a Ministry of Munitions plant (IWM Q 30013).',
        sourceTag: 'MUNITIONS · 1917',
        sourceMeta: 'Imperial War Museums Q 30013',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 44,
        originY: 52,
        text: 'By May 1915, frontline guns held barely four shells apiece. Newspapers blamed Asquith’s cabinet for leaving infantry defenceless. <short pause> A coalition government created the Ministry of Munitions under David Lloyd George, building state factories and On War Service badges.',
      },
      {
        label: '5. Conscription & Conscientious Objectors',
        image: '/images/great_war_part2/gw2_l4_s4_richmond_castle_yorkshire.jpg',
        caption: 'Richmond Castle in North Yorkshire, where the "Richmond Sixteen" conscientious objectors were jailed in 1916.',
        sourceTag: 'RICHMOND CASTLE · 1916',
        sourceMeta: 'North Yorkshire Stone Keep',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 42,
        originY: 42,
        text: 'As trench deaths mounted, volunteer queues dried up. In January 1916, the Military Service Act forced men aged 18 to 41 into uniform. <short pause> Around 16,000 conscientious objectors refused to kill. The Richmond Sixteen were chained and jailed in Yorkshire.',
      },
      {
        label: '6. Canary Girls & Frontline Nurses',
        image: '/images/great_war_part2/gw2_l4_b3_forbes_the_munition_girls_1918.jpg',
        midImage: '/images/great_war_part2/gw2_gr3_british_nurses_ward_france_nls.jpg',
        midSourceTag: 'AMBULANCE TRAIN · FRANCE',
        midSourceMeta: 'National Library of Scotland',
        midCaption: 'British nurses tending wounded soldiers aboard a railway ambulance ward in France.',
        caption: 'Stanhope Forbes painting The Munition Girls (1918), showing women working heavy shell machinery.',
        sourceTag: 'MUNITIONETTES · 1918',
        sourceMeta: 'Stanhope Forbes · 1918 Oil',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 66,
        originY: 64,
        text: 'Nearly one million women took men’s jobs, producing 80% of Britain’s shells. <short pause> Packing toxic TNT turned Canary Girls’ skin yellow, as Lilian Miles recalled, while the 1917 Silvertown blast killed 73. Nurses also tended troops on hospital trains.',
      },
      {
        label: '7. U-Boat Blockade & 1918 Rationing',
        image: '/images/great_war_part2/gw2_l4_b4_london_food_queue_1918_iwm.jpg',
        midImage: '/images/gw_ration_book.jpg',
        midSourceTag: 'RATION BOOK · OCT 1918',
        midSourceMeta: 'Dorset History Centre',
        midCaption: 'Ministry of Food child’s ration book issued in Weymouth Rural, October 1918.',
        caption: 'C. R. W. Nevinson’s painting The Food Queue (1918), showing anxious British shoppers waiting outdoors.',
        sourceTag: 'NEVINSON · 1918',
        sourceMeta: 'Imperial War Museums ART 840',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 44,
        text: 'In early 1917, German U-boats sank Atlantic ships until Britain had six weeks of wheat left. <short pause> Long queues formed outside bare shops. In 1918, compulsory ration books for sugar, meat, and butter, backed by naval convoys, stopped starvation.',
      },
      {
        label: '8. Votes for Women & Total Change',
        image: '/images/suffragettes_kenney_pankhurst.jpg',
        caption: 'Campaigners Annie Kenney and Christabel Pankhurst holding a Votes for Women banner.',
        sourceTag: 'VOTES FOR WOMEN · 1918',
        sourceMeta: 'The National Archives, Kew',
        compareImages: [
          {
            src: '/images/great_war_part2/gw2_l4_b0_dora_zeppelin_poster_1915.jpg',
            label: 'DORA & DRAFT',
            sub: 'Censorship & conscription',
            tone: 'blue',
          },
          {
            src: '/images/great_war_part2/gw2_l4_b3_forbes_the_munition_girls_1918.jpg',
            label: 'WOMEN AT WORK',
            sub: '80% of British shells',
            tone: 'gold',
          },
          {
            src: '/images/gw_ration_book.jpg',
            label: 'RATIONS & VOTE',
            sub: '8.4m women won the vote',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'Place all three Home-Front shifts together. DORA and conscription gave ministers sweeping control. <short pause> Canary Girls forged 80% of shells, while rationing saved families. In February 1918, 8.4 million women over thirty finally won the parliamentary vote.',
      },
      {
        label: '9. Pull Back: State & Citizenship',
        image: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
        caption: 'Chilwell munitions workers representing women’s indispensable Home-Front war effort.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Home Front Legacy · 1918',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 50,
        isPullBack: true,
        text: 'Total war reshaped Britain’s Home Front far beyond past conflicts. <short pause> DORA, conscription, and ration books showed government could now organise factories, dinner tables, and manpower across every town.',
      },
      {
        label: '10. Verdict: Progress With Limits',
        image: '/images/upgraded/ks3-empire-gw/gw2_l4_banner_chilwell_canary_girls_1917_q30018.jpg',
        caption: 'Wartime women’s work won partial voting rights, though many peacetime jobs disappeared after 1918.',
        sourceTag: 'VERDICT · TURNING POINT',
        sourceMeta: 'Versailles Peace Next',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 50,
        isPullBack: true,
        text: 'Women made 80% of shells and won 8.4 million votes, yet returning men soon pushed many out of peacetime factories. <short pause> Next, we join diplomats in Paris to decide Europe’s peace in 1919.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Parliament pass DORA in August 1914 and later set up the Ministry of Munitions?',
        opts: [
          'To censor risky news, curb pub hours, and take direct state control of factories after the 1915 Shell Crisis',
          'To stop British women from working in munitions factories during winter',
          'To allow German ships to deliver wheat safely into London docks',
        ],
        ans: 0,
        fb: 'DORA gave sweeping emergency powers over daily life, and David Lloyd George’s Ministry of Munitions fixed severe frontline shell shortages.',
      },
      {
        q: 'Who were the "Canary Girls", and why was their work so vital?',
        opts: [
          'Schoolgirls who delivered ration books around London suburbs',
          'Women munitions workers whose skin turned yellow from TNT while making 80% of Britain’s shells',
          'Female suffragists who refused to pay wartime taxes in 1916',
        ],
        ans: 1,
        fb: 'Nearly one million munitionettes braved poisonous TNT powder and explosions like Silvertown to build 80% of all British artillery shells.',
      },
      {
        q: 'What happened to the 16,000 conscientious objectors after conscription began in January 1916?',
        opts: [
          'They automatically became generals inside the Ministry of Munitions',
          'They were given free plots of farmland in France',
          'Many faced hostile tribunals, public scorn, and hard prison like the Richmond Sixteen',
        ],
        ans: 2,
        fb: 'Tribunals mocked men refusing combat on moral or religious grounds, sending absolutists like the Richmond Sixteen to harsh imprisonment.',
      },
    ],
  },

  // LESSON 5: The Treaty of Versailles & The Flawed Peace (1918–1919)
  {
    lessonId: 'lesson_5_versailles',
    num: '05',
    shortTitle: 'The Treaty of Versailles',
    label: 'The Treaty of Versailles & The Flawed Peace (1918–1919)',
    takeaway: 'Clashing Big Three aims produced a treaty Germans condemned as a Diktat under Article 231, while Keynes, Dyson, and Foch warned another war loomed within twenty years.',
    cover: {
      title: 'Did Versailles Bring Peace, or Sow Future War?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did the Treaty of Versailles anger Germany, divide the Allies, and leave Europe fragile in 1919?',
      hookSub: 'Kiel mutiny, Compiègne Armistice, the Big Three, Article 231, Keynes, and the 1940 Class warning.',
      sourceLabel: 'Key Evidence',
      provenance: 'Delegations packed inside the Hall of Mirrors at the Palace of Versailles for the treaty signing · 28 June 1919',
      image: '/images/upgraded/ks3-empire-gw/gw2_l5_banner_versailles_signing_hall_of_mirrors_1919.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Autumn Collapse',
        date: 'Aug–Oct 1918',
        top: {
          kicker: 'BLACK DAY (8 AUG 1918)',
          title: 'Allied Tanks Broke Lines',
          sub: 'General **Ludendorff** saw whole divisions surrender in **Hundred Days**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'NAVAL BLOCKADE',
          title: 'Starvation Inside Germany',
          sub: 'British sea blockade cut food supplies and broke **home morale**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Kiel & Armistice',
        date: 'Nov 1918',
        top: {
          kicker: 'KIEL MUTINY & FLIGHT',
          title: 'Sailors Revolted & Kaiser Fled',
          sub: 'Workers’ strikes ended the monarchy and **Wilhelm II** escaped',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: '11 NOV 1918 AT 5:10 A.M.',
          title: 'Armistice at Compiègne',
          sub: 'German envoys signed ceasefire inside **Marshal Foch’s** coach',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Big Three Split',
        date: 'Jan–June 1919',
        kicker: 'CLASHING AGENDAS IN PARIS',
        num: 'Three Goals',
        sub: '**Wilson, Clemenceau**, and **Lloyd George** pulled peace apart; **colonies** ignored',
        actions: [
          {
            label: '1 · WILSON VS CLEMENCEAU',
            title: '14 Points vs Revenge',
            sub: '**Wilson** urged a League; **Clemenceau** sought **French security**',
            tone: 'blue',
          },
          {
            label: '2 · LLOYD GEORGE & EMPIRE',
            title: 'Trade & Broken Hopes',
            sub: 'Britain saved **German trade**, while **Ho Chi Minh’s** plea was ignored',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Harsh Diktat',
        date: '28 June 1919',
        kicker: 'GERMANY SHUT OUT OF TALKS',
        num: '£6.6 Billion',
        sub: 'Reparations, **Article 231** war guilt, and **100,000-man** army cap',
        tone: 'red',
        bullets: [
          '**Article 231** forced Germany to accept sole blame for starting the war',
          'Stripped **13% of European land**, all colonies, warplanes, and tanks',
          'Demilitarised the western **Rhineland** along France’s exposed border',
        ],
      },
      {
        type: 'clash',
        badge: 'Early Warnings',
        date: 'May–June 1919',
        top: {
          kicker: 'KEYNES & DYSON',
          num: '“1940 Class”',
          sub: '**Keynes** warned of ruin; **Dyson** drew a child weeping over future war',
          tone: 'gold',
        },
        pill: 'GERMAN VIEW',
        bottom: {
          kicker: 'CARTHAGINIAN PEACE',
          title: 'Crushing Trade & Pride',
          sub: 'German papers showed Allied chiefs leading **Germany to a guillotine**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: '1919 Backlash',
        date: 'Summer–Nov 1919',
        top: {
          kicker: 'BERLIN STREETS',
          title: 'Reichstag Protests & Traitors',
          sub: 'Nationalists blamed **Weimar democrats**; towns printed **Notgeld** cash',
          tone: 'red',
        },
        connector: '+',
        bottom: {
          kicker: 'ALLIED DOUBTS',
          title: 'Foch & US Senate Split',
          sub: '**Marshal Foch** called it a 20-year truce; **US Senate** rejected the pact',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Peace Flaws',
        date: '1918–1919',
        rows: [
          {
            kicker: '1 · DIVIDED ALLIES',
            title: 'Compromise Pleased Nobody',
            sub: '**Clemenceau, Wilson**, and **Lloyd George** pulled opposite ways',
            tone: 'blue',
          },
          {
            kicker: '2 · GERMAN TRAUMA',
            title: '100,000 Army & £6.6bn Fine',
            sub: '**Article 231** Diktat left Weimar poisoned and angry',
            tone: 'red',
          },
          {
            kicker: '3 · FRAGILE WORLD',
            title: 'US Out & Colonies Ignored',
            sub: '**Foch’s 20-year** warning and **US Senate** rejection weakened peace',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'Nov 1919',
        cards: [
          {
            kicker: 'SOUR COMPROMISE',
            title: 'Big Three Split Peace',
            sub: '**Wilson’s League**, **French security**, and **British trade** clashed',
            stat: 'BIG THREE SPLIT',
            tone: 'blue',
          },
          {
            kicker: 'GERMAN RESENTMENT',
            title: 'Diktat & Article 231',
            sub: '**£6.6bn fine**, **13% land lost**, and **Reichstag fury** shook Weimar',
            stat: 'HATED DIKTAT',
            tone: 'red',
          },
          {
            kicker: 'UNSTABLE PEACE',
            title: '20-Year Truce Warning',
            sub: '**Keynes, Dyson**, and **Foch** foresaw trouble as **US** walked away',
            stat: '20-YEAR TRUCE',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Making Peace, 1919',
        image: '/images/upgraded/ks3-empire-gw/gw2_l5_banner_versailles_signing_hall_of_mirrors_1919.jpg',
        caption: 'Allied and German delegations packed inside the Hall of Mirrors at Versailles, 28 June 1919.',
        sourceTag: 'VERSAILLES · 28 JUNE 1919',
        sourceMeta: 'U.S. National Archives',
        graphicIdx: 0,
        scale: 1,
        originX: 54,
        originY: 56,
        text: 'Paris and Berlin, 1918 to 1919. After four years of slaughter, leaders wrote the Treaty of Versailles. Did it secure peace, or plant future war?',
      },
      {
        label: '2. Germany’s Autumn Collapse',
        image: '/images/upgraded/ks3-empire-gw/gw2_l5_banner_versailles_signing_hall_of_mirrors_1919.jpg',
        caption: 'Crowded diplomats gathering at Versailles’ long tables beneath gilded mirrors.',
        sourceTag: 'HALL OF MIRRORS · 1919',
        sourceMeta: 'Peace Treaty Signing',
        graphicIdx: 0,
        scale: 1.56,
        originX: 56,
        originY: 58,
        text: 'Diplomats crammed beneath tall mirrors at Versailles to end the war. <short pause> Months earlier, Allied tanks broke German lines on 8 August 1918, which General Ludendorff called his Black Day. Britain’s naval blockade starved German cities too.',
      },
      {
        label: '3. Kiel Mutiny & Compiègne',
        image: '/images/aqa_conflict_ww1/l12_banner_kiel_mutiny_1918.jpg',
        midImage: '/images/great_war_part2/gw2_l5_b0_compiegne_armistice_carriage_1918.jpg',
        midSourceTag: 'COMPIÈGNE · 11 NOV 1918',
        midSourceMeta: 'Musée de l’Armistice',
        midCaption: 'Signing the Armistice inside Marshal Foch’s railway carriage at Compiègne.',
        caption: 'Revolting German sailors at Kiel in November 1918 demanding a republic.',
        sourceTag: 'KIEL MUTINY · NOV 1918',
        sourceMeta: 'German Federal Archives',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 50,
        text: 'When admirals ordered one last sea battle, sailors at Kiel mutinied. Strikes toppled Kaiser Wilhelm II, who fled to Holland. <short pause> At 5:10 a.m. on 11 November 1918, envoys signed the Armistice in Marshal Foch’s train carriage at Compiègne.',
      },
      {
        label: '4. Big Three Clash & Ignored Colonies',
        image: '/images/great_war_part2/gw2_l5_s2_big_four_paris_1919.jpg',
        caption: 'Allied leaders Lloyd George, Orlando, Clemenceau, and Wilson conversing in Paris, 1919.',
        sourceTag: 'PARIS · 1919',
        sourceMeta: 'U.S. National Archives',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 40,
        text: 'In Paris, the Big Three clashed sharply. American President Woodrow Wilson pushed his Fourteen Points and League of Nations. <short pause> French Premier Georges Clemenceau demanded harsh security, while David Lloyd George defended trade. Leaders ignored Vietnamese activist Ho Chi Minh’s plea for freedom.',
      },
      {
        label: '5. Terms & The German Diktat',
        image: '/images/great_war_part2/gw2_l5_b2_treaty_of_versailles_english_cover_1919.jpg',
        midImage: '/images/weimar_versailles_losses_1919_map_auth.png',
        midSourceTag: 'TERRITORIAL LOSSES · 1919',
        midSourceMeta: 'The National Archives, Kew',
        midCaption: 'Map of German territorial losses and demilitarised Rhineland under Versailles.',
        caption: 'Official 1919 British edition of the Treaty of Peace signed at Versailles.',
        sourceTag: 'TREATY TEXT · 28 JUNE 1919',
        sourceMeta: 'HMSO Official Treaty',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 42,
        text: 'Shut out of talks, Weimar ministers signed under threat of blockade and invasion on 28 June 1919. <short pause> Article 231 blamed Germany alone, bringing £6.6 billion in reparations. Germany lost 13% of European land, all colonies, warplanes, and kept only 100,000 troops.',
      },
      {
        label: '6. Keynes & The 1940 Class',
        image: '/images/great_war_part2/gw2_l5_s4_will_dyson_cannon_fodder_1919.jpg',
        midImage: '/images/gw_versailles_cartoon.jpg',
        midSourceTag: 'SIMPLICISSIMUS · 1919',
        midSourceMeta: 'German Historical Museum, Berlin',
        midCaption: 'German satirical cartoon depicting Allied leaders bringing bound Germany to a guillotine.',
        caption: 'Will Dyson’s May 1919 Daily Herald cartoon showing Big Three leaders leaving beside a weeping "1940 Class" child.',
        sourceTag: 'WILL DYSON · MAY 1919',
        sourceMeta: 'Daily Herald Cartoon Archive',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 42,
        originY: 54,
        text: 'Critics saw disaster at once. British economist John Maynard Keynes quit Paris, warning a Carthaginian peace would ruin European trade. <short pause> In May 1919, cartoonist Will Dyson drew Clemenceau passing a weeping child labelled 1940 Class, predicting another generation’s war.',
      },
      {
        label: '7. Berlin Protests & US Rejection',
        image: '/images/gw_berlin_reichstag_protest_1919.jpg',
        midImage: '/images/great_war_part2/museum/gw2_museum_05_wittlich_notgeld_1919.jpg',
        midSourceTag: 'NOTGELD NOTE · 1919',
        midSourceMeta: 'Rhineland Numismatic Archive',
        midCaption: 'German 1919 Wittlich 50-Pfennig emergency currency during post-war shortages.',
        caption: 'Massive Berlin crowd demonstrating outside the Reichstag against the Treaty of Versailles, May 1919.',
        sourceTag: 'REICHSTAG PROTEST · 1919',
        sourceMeta: 'Bundesarchiv · Berlin 1919',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 58,
        text: 'Huge crowds packed Berlin’s Reichstag square condemning a forced Diktat, while nationalists branded Weimar democrats traitors. <short pause> Even victors doubted peace. French Marshal Foch warned of an armistice for twenty years, and the US Senate rejected Versailles in November 1919.',
      },
      {
        label: '8. Weighing Three Versailles Flaws',
        image: '/images/versailles_signing_1919_orpen.jpg',
        caption: 'Sir William Orpen’s painting of the Treaty of Versailles signing inside the Hall of Mirrors.',
        sourceTag: 'ORPEN · VERSAILLES 1919',
        sourceMeta: 'Imperial War Museums',
        compareImages: [
          {
            src: '/images/great_war_part2/gw2_l5_s2_big_four_paris_1919.jpg',
            label: 'ALLIED SPLIT',
            sub: 'Clashing Big Three aims',
            tone: 'blue',
          },
          {
            src: '/images/weimar_versailles_losses_1919_map_auth.png',
            label: 'GERMAN LOSSES',
            sub: '13% land & 100,000 army',
            tone: 'red',
          },
          {
            src: '/images/great_war_part2/gw2_l5_s4_will_dyson_cannon_fodder_1919.jpg',
            label: 'DARK PROPHECY',
            sub: 'Keynes & Foch warnings',
            tone: 'gold',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 52,
        originY: 62,
        text: 'Weigh three flaws side by side. First, Wilson, Clemenceau, and Lloyd George crafted a muddled compromise. <short pause> Second, Article 231, 13% land losses, a 100,000 army cap, and £6.6 billion reparations united Germans in rage. Third, America walked away.',
      },
      {
        label: '9. Pull Back: Between Two Stools',
        image: '/images/upgraded/ks3-empire-gw/gw2_l5_banner_versailles_signing_hall_of_mirrors_1919.jpg',
        caption: 'Versailles delegates leaving Europe with bitter winners, furious losers, and fragile borders.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: '1919 Peace Settlement',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 56,
        isPullBack: true,
        text: 'Compromises among the Big Three satisfied nobody. <short pause> Versailles was harsh enough to poison German democracy, yet never removed Germany’s underlying industrial strength at the heart of Europe.',
      },
      {
        label: '10. Verdict: A Twenty-Year Truce',
        image: '/images/upgraded/ks3-empire-gw/gw2_l5_banner_versailles_signing_hall_of_mirrors_1919.jpg',
        caption: 'Foch’s twenty-year warning echoed as Europe faced fresh crises in the 1930s.',
        sourceTag: 'VERDICT · UNIT COMPLETE',
        sourceMeta: 'End of the Great War',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 56,
        isPullBack: true,
        text: 'With the hated Diktat, £6.6 billion reparations, Reichstag fury, and US withdrawal, Versailles proved fragile. <short pause> Exactly twenty years later, Foch’s and Dyson’s dark prophecy came true when Europe plunged into war again in 1939.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Germans across every political party condemn Versailles as a "Diktat" in 1919?',
        opts: [
          'German ministers were shut out of Paris talks and forced to sign under threat of blockade and invasion',
          'Woodrow Wilson demanded that Berlin become part of the United States',
          'Marshal Foch banned Germany from signing an armistice in November 1918',
        ],
        ans: 0,
        fb: 'Because German delegates had no voice in negotiations and signed only under threat of Allied invasion, Germans called Versailles a dictated peace.',
      },
      {
        q: 'What did economist John Maynard Keynes and cartoonist Will Dyson warn about Versailles in 1919?',
        opts: [
          'That reparations were far too small to rebuild French railways',
          'That crushing Germany’s economy would breed extremism and trigger another war around 1940',
          'That the League of Nations had too much army power in Washington',
        ],
        ans: 1,
        fb: 'Keynes resigned warning of a destructive Carthaginian peace, while Dyson’s "1940 Class" cartoon foresaw children grown up for a second war.',
      },
      {
        q: 'Why did Marshal Foch fear Versailles was only "an armistice for twenty years"?',
        opts: [
          'Britain kept 500,000 volunteers marching through Berlin in 1920',
          'Ho Chi Minh took over the League of Nations council in Paris',
          'Germany stayed resentful and strong while the US Senate rejected Versailles and divided the Allies',
        ],
        ans: 2,
        fb: 'France lost US backing when the Senate rejected the treaty, leaving an angry Germany facing divided former Allies.',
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
      if (/portrait|headshot|cameo_|john_maynard_keynes|walter_tull|khudadad_khan_vc|woodrow_wilson|gw_lloyd_george|gw_clemenceau|gw_douglas_haig|gw_kitchener_portrait|gw_wilfred_owen|gw_jessie_pope/i.test(p)) {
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
