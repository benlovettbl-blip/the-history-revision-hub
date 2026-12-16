#!/usr/bin/env node
/**
 * scripts/build_industrialisation_and_empire_cinema.mjs
 *
 * Authors `data/quick_story_cinema/industrialisation_and_empire.json` (5 lessons / 50 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: The Industrial Revolution (1750–1872) (`industrialisation_and_empire`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lesson_1..lesson_3)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l05 (lesson_4..lesson_5)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (hard gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Multi-perspective grounding: working-class men, women, and child labourers plus Atlantic empire links
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'industrialisation_and_empire';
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
  if (y === 1700) return 'seventeen hundred';
  if (y === 1800) return 'eighteen hundred';
  if (y === 1900) return 'nineteen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyIndustrialisationPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bKing\s+George\s+III(['’]s)?\b/g, (_, p) => `King George the Third${p || ''}`)
    .replace(/\bKing\s+William\s+IV(['’]s)?\b/g, (_, p) => `King William the Fourth${p || ''}`)
    .replace(/\bWilliam\s+IV(['’]s)?\b/g, (_, p) => `William the Fourth${p || ''}`);

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Currency, temperatures & percentages
  s = s
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)d\b/g, (_, n) => `${numberToBritishWords(Number(n))} pence`)
    .replace(/\b(\d+)°F\b/gi, (_, n) => `${numberToBritishWords(Number(n))} degrees Fahrenheit`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Time like 5:30 am
  s = s.replace(/\b5:30\s*am\b/gi, 'five thirty in the morning');

  // Year spans, decades & possessive years (1700–1999)
  s = s
    .replace(/\b(1[7-9][0-9]{2})[–-](1[7-9][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[7-9][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1750s\b/g, 'seventeen fifties')
    .replace(/\b1830s\b/g, 'eighteen thirties')
    .replace(/\b1840s\b/g, 'eighteen forties')
    .replace(/\b(1[7-9][0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit years (1700–1999)
  s = s.replace(/\b(1[7-9][0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Remaining small numerals (1–999)
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Consistent British pronunciation dictionary across ALL beats b0–b9
  const phonetics = [
    // Acronyms
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],

    // Required Prompt Names & Key Industrial Terms (consistent across all beats b0–b9)
    [/\bCoalbrookdale(['’]s)?\b/g, (_, p) => `Coal-brook-dale${p || ''}`],
    [/\bAbraham\s+Darby(['’]s)?\b/g, (_, p) => `Abraham Dar-bee${p || ''}`],
    [/\bDarby(['’]s)?\b/g, (_, p) => `Dar-bee${p || ''}`],
    [/\bRichard\s+Arkwright(['’]s)?\b/g, (_, p) => `Richard Ark-rite${p || ''}`],
    [/\bArkwright(['’]s)?\b/g, (_, p) => `Ark-rite${p || ''}`],
    [/\bCromford(['’]s)?\b/g, (_, p) => `Krom-fud${p || ''}`],
    [/\bJames\s+Watt(['’]s)?\b/g, (_, p) => `James Watt${p || ''}`],
    [/\bMatthew\s+Boulton(['’]s)?\b/g, (_, p) => `Matthew Bohl-ton${p || ''}`],
    [/\bBoulton(['’]s)?\b/g, (_, p) => `Bohl-ton${p || ''}`],
    [/\bGeorge\s+Stephenson(['’]s)?\b/g, (_, p) => `George Stee-ven-son${p || ''}`],
    [/\bStephenson(['’]s)?\b/g, (_, p) => `Stee-ven-son${p || ''}`],
    [/\bLuddites(['’]s)?\b/g, (_, p) => `Lud-ites${p || ''}`],
    [/\bLuddite\b/g, 'Lud-ite'],
    [/\bPeterloo(['’]s)?\b/g, (_, p) => `Pee-ter-loo${p || ''}`],
    [/\bLord\s+Shaftesbury(['’]s)?\b/g, (_, p) => `Lord Shahfts-bree${p || ''}`],
    [/\bShaftesbury(['’]s)?\b/g, (_, p) => `Shahfts-bree${p || ''}`],
    [/\bEdwin\s+Chadwick(['’]s)?\b/g, (_, p) => `Edwin Chad-wik${p || ''}`],
    [/\bChadwick(['’]s)?\b/g, (_, p) => `Chad-wik${p || ''}`],
    [/\bSaltaire(['’]s)?\b/g, (_, p) => `Sawl-tair${p || ''}`],
    [/\bTitus\s+Salt(['’]s)?\b/g, (_, p) => `Tie-tus Sawlt${p || ''}`],

    // Hampshire, British Towns & Technical / Legal Terms
    [/\bFuntley(['’]s)?\b/g, (_, p) => `Funt-lee${p || ''}`],
    [/\bFareham(['’]s)?\b/g, (_, p) => `Fair-am${p || ''}`],
    [/\bMeon\b/g, 'Mee-on'],
    [/\bPortsmouth(['’]s)?\b/g, (_, p) => `Ports-muth${p || ''}`],
    [/\bBirmingham(['’]s)?\b/g, (_, p) => `Bir-ming-um${p || ''}`],
    [/\bShropshire\b/g, 'Shrop-sher'],
    [/\bYorkshire\b/g, 'York-sher'],
    [/\bLancashire\b/g, 'Lang-ka-sher'],
    [/\bDerbyshire\b/g, 'Dar-bee-sher'],
    [/\bHampshire\b/g, 'Hamp-sher'],
    [/\bWiltshire\b/g, 'Wilt-sher'],
    [/\bGloucestershire\b/g, 'Glos-ter-sher'],
    [/\bNottingham(['’]s)?\b/g, (_, p) => `Not-ing-um${p || ''}`],
    [/\bWinchester(['’]s)?\b/g, (_, p) => `Win-ches-ter${p || ''}`],
    [/\bMicheldever\b/g, 'Mitch-el-dee-ver'],
    [/\bDorchester(['’]s)?\b/g, (_, p) => `Dor-ches-ter${p || ''}`],
    [/\bOld\s+Sarum(['’]s)?\b/g, (_, p) => `Old Sair-um${p || ''}`],
    [/\bPontefract(['’]s)?\b/g, (_, p) => `Pon-tee-frakt${p || ''}`],
    [/\bThames\b/g, 'Temz'],
    [/\bSt\s+Giles\b/g, 'Saint Jiles'],
    [/\bBazalgette(['’]s)?\b/g, (_, p) => `Baz-al-jet${p || ''}`],
    [/\bbyssinosis\b/gi, 'bis-in-oh-sis'],
    [/\bcholera\b/gi, 'kol-er-a'],
    [/\bAsiatic\b/g, 'Ay-zhee-at-ik'],
    [/\bprivies\b/gi, 'priv-eez'],
    [/\bprivy\b/gi, 'priv-ee'],
    [/\blaissez-faire\b/gi, 'lay-say fair'],
    [/\bWilliam\s+Cuffay(['’]s)?\b/g, (_, p) => `William Kuf-ay${p || ''}`],
    [/\bCuffay(['’]s)?\b/g, (_, p) => `Kuf-ay${p || ''}`],
    [/\bSt\s+Kitts\b/g, 'Saint Kits'],
    [/\bChartists(['’]s)?\b/g, (_, p) => `Char-tists${p || ''}`],
    [/\bChartism\b/g, 'Char-tizm'],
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
      ttsText: applyIndustrialisationPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Coal, Steam, Mills & Urban Public Health
  // =========================================================================

  // LESSON 1: Steam, Coal & Henry Cort’s Iron Revolution (1750–1800)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'Coal, Steam & Hampshire Iron',
    label: 'Steam, Coal & Henry Cort’s Iron Revolution (1750–1800)',
    takeaway: 'Coal miners, Abraham Darby at Coalbrookdale, James Watt and Matthew Boulton’s rotary steam, and Henry Cort’s Funtley puddling and rollers ended Swedish iron dependence and powered Royal Navy ships and Stephenson’s railways.',
    cover: {
      title: 'How Did Coal, Steam & Funtley Iron Power Britain?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did coal miners, rotary steam engines, and a Fareham ironmaster forge Britain’s industrial workshop?',
      hookSub: 'Coalbrookdale coke iron, Boulton and Watt’s Soho steam, Henry Cort’s Funtley furnace, and the 1787 Portsmouth trials.',
      sourceLabel: 'Key Evidence',
      provenance: 'The Iron Bridge at Coalbrookdale across the River Severn with pack-donkeys and river barges · c. 1780s',
      image: '/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Wood & Iron Crisis',
        date: '1709–1770',
        top: {
          kicker: 'OAK SHORTAGE & DARBY',
          title: 'Coalbrookdale Coke Smelting',
          sub: '**Abraham Darby** smelted with **coke** in **1709**, yet raw iron still snapped',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'FOREIGN DEPENDENCY',
          title: '50,000 Tons From Sweden',
          sub: 'Sulphur ruined coal iron, forcing the **Royal Navy** to import bars',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Human Fuel Below',
        date: '1750–1830',
        kicker: 'MINING FAMILIES',
        num: 'Age 8',
        sub: 'Pit boys like **Thomas Wilson** entered northern mines to haul **steam coal**',
        tone: 'gold',
        bullets: [
          'Children dragged heavy **coal baskets** along cramped dark seams',
          'Brass **safety lamps** fought deadly underground gas explosions',
          '**Geordie miners** fed every mill, ironworks, and railway boiler',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Rotary Steam Power',
        date: '1769–1781',
        kicker: 'GLASGOW TO SOHO',
        num: '1769 Patent',
        sub: '**James Watt** and **Matthew Boulton** freed factories from rural river valleys',
        tone: 'blue',
        actions: [
          {
            label: '1 · SEPARATE CONDENSER',
            title: 'Slashed Coal Waste',
            sub: '**Watt** kept main cylinders hot instead of cooling every stroke',
            tone: 'blue',
          },
          {
            label: '2 · SOHO ROTARY SHAFT',
            title: 'Boulton Backed Expansion',
            sub: '**1781** gears turned steady factory wheels anywhere coal arrived',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Cort’s Puddling Breakthrough',
        date: '1775–1784',
        top: {
          kicker: 'BRITTLE PIG IRON',
          num: 'Sulphur Contamination',
          sub: 'Direct coal smoke left **iron bars** brittle like glass under a hammer',
          tone: 'red',
        },
        pill: 'SOLVED',
        bottom: {
          kicker: '1784 FUNTLEY FURNACE',
          title: 'Arched Roof & Skilled Puddlers',
          sub: '**Henry Cort** kept coal off molten iron while workers stirred impurities clear',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Grooved Shaping Rollers',
        date: '1783–1784',
        kicker: 'RIVER MEON HYDRAULICS',
        num: '15x Faster',
        sub: '**Cort’s** water-driven rollers beat exhausting manual **tilt-hammers**',
        tone: 'indigo',
        bullets: [
          'Matched iron grooves pressed uniform **naval bolts and bars**',
          'Squeezed out **glassy slag**, still seen in **Funtley’s slag wall**',
          'Supplied wagons rolling straight south to **Portsmouth Dockyard**',
        ],
      },
      {
        type: 'pair',
        badge: 'Sea Power & Railways',
        date: '1787–1830',
        top: {
          kicker: 'PORTSMOUTH ADMIRALTY TRIALS',
          title: 'Funtley Iron Beat Sweden',
          sub: 'Sledgehammers proved **1787** Hampshire bars forged unbreakable **anchors**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'STEPHENSON’S RAIL AGE',
          title: 'Wrought-Iron Tracks Across Britain',
          sub: '**George Stephenson’s** steam engines ran on **rolled iron rails**',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Engines of Output',
        date: '1709–1830',
        rows: [
          {
            kicker: '1 · COALBROOKDALE & MINERS',
            title: 'Darby’s Coke & Pitmen’s Coal',
            sub: '**Coalbrookdale** furnaces and young miners broke Britain’s **oak shortage**',
            tone: 'gold',
          },
          {
            kicker: '2 · STEAM LIBERATION',
            title: 'Watt & Boulton’s Rotary Engines',
            sub: '**1769** condenser and **Soho** gears moved factories into cities',
            tone: 'blue',
          },
          {
            kicker: '3 · HAMPSHIRE WROUGHT IRON',
            title: 'Cort’s Puddling & 15x Rollers',
            sub: '**1787** Navy trials armed fleets and **Stephenson’s** railways',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1750–1830',
        cards: [
          {
            kicker: 'COAL & LABOUR',
            title: 'Miners & Darby Unlocked Energy',
            sub: '**Coalbrookdale** coke and pit workers’ coal ended forest limits',
            stat: 'PIT COAL',
            tone: 'gold',
          },
          {
            kicker: 'STEAM & IRON',
            title: 'Watt, Boulton & Cort Combined',
            sub: 'Rotary **steam** met pure **Funtley iron** forged fifteen times faster',
            stat: '15X FASTER',
            tone: 'blue',
          },
          {
            kicker: 'GLOBAL IMPACT',
            title: 'Armed Ships & Built Railways',
            sub: '**Portsmouth** anchors and **Stephenson’s** rails expanded Britain’s reach',
            stat: 'SEA & RAIL',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Britain’s Iron & Steam Leap',
        image: '/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg',
        caption: 'Thomas Burney’s watercolour of the Iron Bridge across the River Severn at Coalbrookdale (c. 1780s).',
        sourceTag: 'COALBROOKDALE · c. 1780s',
        sourceMeta: 'Severn Gorge Iron Bridge',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 56,
        text: 'Britain, 1750 to 1800. Coal and steam turned a farming island into an industrial workshop. How did steam and Fareham iron transform Britain?',
      },
      {
        label: '2. Oak Shortage & Darby at Coalbrookdale',
        image: '/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg',
        caption: 'Pack-donkeys and ironworkers climbing the Severn riverbank beside Coalbrookdale’s cast-iron arch.',
        sourceTag: 'RESOURCE CRISIS · 1709–70',
        sourceMeta: 'Charcoal Limits & Swedish Iron',
        graphicIdx: 0,
        scale: 1.56,
        originX: 20,
        originY: 74,
        text: 'Charcoal ironworks stripped English oak woods bare. At Coalbrookdale, Abraham Darby smelted iron with coal coke in 1709. <short pause> Yet ordinary coal iron remained brittle. Britain still imported 50,000 tons of Swedish iron yearly for warship anchors.',
      },
      {
        label: '3. Miners Beneath the Boilers',
        image: '/images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg',
        caption: 'Philip James de Loutherbourg, Coalbrookdale by Night (1801): roaring blast furnaces worked round the clock.',
        sourceTag: 'SHROPSHIRE FURNACES · 1801',
        sourceMeta: 'Loutherbourg · Science Museum',
        midImage: '/images/industrialisation_and_empire/museum_06_brass_miners_safety_lamp.jpg',
        midSourceTag: 'COALFIELD LABOUR · SAFETY LAMP',
        midSourceMeta: 'Brass Pit Lamp · 19th Century',
        midCaption: 'Miner’s brass safety lamp designed to guard underground workers against deadly coal-seam gas explosions.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 55,
        originY: 54,
        text: 'Blazing Coalbrookdale furnaces burned round the clock on underground labour. Former Durham pit boy Thomas Wilson entered the mines at age eight. <short pause> He later wrote Geordie verse honouring miners who braved roof falls and gas for pay-night survival.',
      },
      {
        label: '4. James Watt & Matthew Boulton’s Steam',
        image: '/images/ks3_ind/ind_l1_b1_watt_rotative_diagram_1782.jpg',
        caption: 'Engineering diagram of James Watt’s 1782 double-acting rotary steam engine with sun-and-planet gearing.',
        sourceTag: 'ROTARY STEAM · 1769–81',
        sourceMeta: 'Watt & Boulton Engine Diagram',
        midImage: '/images/industrialisation_and_empire/maps/ind_map_l1_britain_coalfields_steam_iron_1750_1830.svg',
        midSourceTag: 'COALFIELDS & IRONWORKS · ATLAS',
        midSourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midCaption: 'Map linking Coalbrookdale, Birmingham, Lancashire, and Henry Cort’s Funtley works near Portsmouth.',
        graphicIdx: 2,
        scale: 1.28,
        driftScale: 1.14,
        originX: 66,
        originY: 46,
        text: 'Meanwhile, Scottish toolmaker James Watt cut steam coal waste with his 1769 separate condenser. <short pause> Partnering with Birmingham maker Matthew Boulton, Watt added rotary shaft motion in 1781. Factories left river valleys and moved anywhere coal reached.',
      },
      {
        label: '5. Henry Cort’s Puddling Furnace at Funtley',
        image: '/images/ks3_ind/ind_l1_s2_reverberatory_puddling_furnace.jpg',
        caption: 'Cross-section of a reverberatory puddling furnace keeping coal smoke separate from the stirred molten hearth.',
        sourceTag: 'FUNTLEY PUDDLING · 1784',
        sourceMeta: 'Patent No. 1420 Design',
        graphicIdx: 3,
        scale: 1.3,
        driftScale: 1.14,
        originX: 36,
        originY: 22,
        text: 'At Funtley near Fareham, former Navy agent Henry Cort solved Britain’s brittle iron crisis in 1784. <short pause> His arched puddling furnace kept smoky coal away from molten metal. Sweating puddlers stirred the glowing melt until impurities burned clear.',
      },
      {
        label: '6. Grooved Rollers Beat Slow Hammers',
        image: '/images/ks3_ind/ind_l1_card_wright_iron_forge_1772.jpg',
        caption: 'Joseph Wright of Derby, An Iron Forge (1772): heavy water-driven tilt-hammer pounding white-hot iron.',
        sourceTag: 'TILT-HAMMER BOTTLENECK · 1772',
        sourceMeta: 'Joseph Wright · Iron Forge',
        midImage: '/images/ks3_ind/ind_l1_b3_iron_grooved_rolling_mill_pass.jpg',
        midSourceTag: 'GROOVED ROLLERS · 1783',
        midSourceMeta: 'Wellcome Collection · CC BY 4.0',
        midCaption: 'Engraving of heavy geared grooved rolling cylinders for pressing uniform wrought-iron bars.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 44,
        originY: 64,
        text: 'Heavy water tilt-hammers took hours to pound out one iron bar. <short pause> In 1783, Cort patented grooved rollers along the River Meon. Matched cylinders squeezed out glassy slag and shaped naval bars fifteen times faster.',
      },
      {
        label: '7. Portsmouth Trials & Stephenson’s Rails',
        image: '/images/ks3_ind/ind_l1_b4_hms_victory_portsmouth_carmichael.jpg',
        caption: 'John Wilson Carmichael, HMS Victory and Royal Navy ships of the line anchored off Portsmouth.',
        sourceTag: 'PORTSMOUTH DOCKYARD · 1787',
        sourceMeta: 'National Museum of the Royal Navy',
        midImage: '/images/crime_punishment/cinema/kt3_liverpool_manchester_railway_1831.jpg',
        midSourceTag: 'RAILWAY AGE · 1830–31',
        midSourceMeta: 'Liverpool & Manchester Railway',
        midCaption: 'Steam locomotive hauling passengers on rolled iron rails during the age of George Stephenson.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 54,
        originY: 55,
        text: 'In 1787, Portsmouth Dockyard smiths hammered and twisted Cort’s Funtley bars cold. Tough wrought iron forged unbreakable warship anchors for empire trade. <short pause> Soon George Stephenson’s locomotives raced across Britain on rolled iron rails.',
      },
      {
        label: '8. Three Breakthroughs Compared',
        image: '/images/industrialisation_and_empire/museum_01_wilkinson_ironmaster_token_1793.jpg',
        caption: '1793 copper halfpenny ironmaster token showing a tilt-hammer forge worker shaping glowing metal.',
        sourceTag: 'SYNTHESIS · 1709–1830',
        sourceMeta: '1793 Forge Token · CC BY-SA 4.0',
        compareImages: [
          {
            src: '/images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg',
            label: '1709–1750s COAL',
            sub: 'Darby & young pitmen',
            tone: 'gold',
          },
          {
            src: '/images/ks3_ind/ind_l1_b1_watt_rotative_diagram_1782.jpg',
            label: '1769–81 STEAM',
            sub: 'Watt & Boulton at Soho',
            tone: 'blue',
          },
          {
            src: '/images/ks3_ind/ind_l1_b3_iron_grooved_rolling_mill_pass.jpg',
            label: '1783–87 IRON',
            sub: 'Cort’s Funtley rollers',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.18,
        originX: 74,
        originY: 50,
        text: 'Compare three breakthroughs behind Britain’s rise. <short pause> Miners and Darby at Coalbrookdale replaced scarce oak with coal. Watt and Boulton drove rotary steam, while Cort’s Funtley puddling and rollers armed ships and railways.',
      },
      {
        label: '9. Pull Back: Cost Behind the Forge',
        image: '/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg',
        caption: 'Cast-iron arches at Coalbrookdale marked an era built by inventors, iron puddlers, and young miners.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Iron & Steam Legacy',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 56,
        isPullBack: true,
        text: 'Partner debts later ruined Henry Cort in poverty. Yet pit boys, iron puddlers, and engineers had transformed British power. <short pause> Cheap domestic iron kept warships sailing and factories multiplying.',
      },
      {
        label: '10. Verdict: Entering the Cotton Mills',
        image: '/images/upgraded/ks3-empire-gw/ind_l1_banner_iron_bridge_coalbrookdale.jpg',
        caption: 'Wrought iron and steam power enabled giant multi-storey textile factories across Britain.',
        sourceTag: 'VERDICT · NEXT STEP',
        sourceMeta: 'Into the Mill Floor',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 56,
        isPullBack: true,
        text: 'Darby’s coke, Watt and Boulton’s steam, and Cort’s Hampshire wrought iron built Britain’s industrial frame. <short pause> Next, we enter the booming cotton mills where families paid a fierce human price.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why couldn’t early British blast furnaces build Royal Navy anchors with ordinary coal-smelted pig iron?',
        opts: [
          'Coal-smelted pig iron trapped carbon and sulphur, making it brittle like glass under a hammer',
          'Parliament banned British ironmasters from selling metal to Portsmouth Dockyard',
          'Waterwheels on the River Meon could only spin wooden looms',
        ],
        ans: 0,
        fb: 'Sulphur and carbon impurities from coal smoke made pig iron shatter on impact until Henry Cort’s 1784 reverberatory puddling furnace purified it.',
      },
      {
        q: '2. How did James Watt and Matthew Boulton’s steam breakthrough change where factories were built?',
        opts: [
          'Factories had to move higher into windy Scottish mountains',
          'A separate condenser and rotary motion let mills run anywhere coal arrived, leaving remote river valleys',
          'Only coastal dockyards beside Portsmouth could burn steam coal',
        ],
        ans: 1,
        fb: 'Watt’s 1769 separate condenser cut coal waste and his 1781 rotary gears with Boulton drove factory wheels far from fast streams.',
      },
      {
        q: '3. Why were Henry Cort’s 1783 grooved rollers at Funtley just as vital as his puddling furnace?',
        opts: [
          'They mined coal deeper underground than human pit boys',
          'They ran steam locomotives between London and Manchester',
          'They squeezed out glassy slag and pressed uniform naval iron bars fifteen times faster than forge hammers',
        ],
        ans: 2,
        fb: 'Replacing slow manual tilt-hammers, Cort’s water-powered grooved rollers accelerated bar output fifteen-fold for the 1787 Portsmouth Admiralty trials.',
      },
    ],
  },

  // LESSON 2: Factory Mills, Child Labour & The 1833 Factory Act
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Factory Mills & Child Labour',
    label: 'Factory Mills, Child Labour & The 1833 Factory Act',
    takeaway: 'Arkwright’s factory system, Atlantic slave-grown cotton, harsh 14-hour clock discipline, and pauper child labour produced immense wealth until 1832 testimony forced Shaftesbury’s 1833 Factory Act.',
    cover: {
      title: 'Was Industrial Work Progress or Punishment?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did roaring cotton mills enrich Britain while trapping women, orphans, and children in fourteen-hour shifts?',
      hookSub: 'Cromford’s factory clock, Atlantic plantation cotton, pauper scavengers, Elizabeth Bentley’s evidence, and the 1833 Act.',
      sourceLabel: 'Key Evidence',
      provenance: 'Quarry Bank Mill, Styal, Cheshire: four-storey red-brick cotton factory and steam chimney · founded 1784',
      image: '/images/upgraded/ks3-empire-gw/ind_l2_banner_quarry_bank_mill.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Cromford Clock Discipline',
        date: '1771–1820',
        top: {
          kicker: 'ARKWRIGHT’S MODEL (1771)',
          title: 'Cromford Water-Frame Mill',
          sub: '**Richard Arkwright** gathered spinners under **one bell-timed roof**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'END OF HOME WEAVING',
          title: 'Families Moved to Cities',
          sub: 'Cheap steam **powerlooms** crushed independent rural handloom workers',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Home Workshop Lost',
        date: '1780–1820',
        top: {
          kicker: 'DOMESTIC SYSTEM',
          title: 'Own Hours by Daylight',
          sub: 'Cottage weavers used **flying shuttles** and paused for farm tasks',
          tone: 'green',
        },
        connector: '→',
        bottom: {
          kicker: 'STEAM FACTORIES',
          title: 'Fixed Speed Dawn to Dark',
          sub: 'Booming **Manchester** and **Leeds** tied families to relentless iron looms',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'Atlantic Empire Supply Chain',
        date: '1780–1860',
        top: {
          kicker: 'FORCED PLANTATION LABOUR',
          num: '80% Slave-Grown',
          sub: '**Enslaved Africans** crossed the **Middle Passage** to pick raw cotton',
          tone: 'red',
        },
        pill: 'FED',
        bottom: {
          kicker: 'LANCASHIRE “COTTONOPOLIS”',
          title: 'Liverpool Ships to Northern Mills',
          sub: 'Cheap plantation cotton drove **British exports** even after **1833**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Inside the Roaring Mill',
        date: '1800–1830',
        kicker: 'FINES, HEAT & COTTON DUST',
        num: '14 Hours',
        sub: 'Overlookers enforced strict bells inside **80°F** rooms behind **locked doors**',
        tone: 'red',
        bullets: [
          'Docked **3d** for arriving minutes late after **5:30 am**',
          'Fined workers **1 shilling** for opening a window in stifling air',
          'Fluff coated lungs, causing fatal **byssinosis** among operatives',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Children Beneath the Mules',
        date: '1810–1832',
        kicker: 'WORKHOUSE PAUPER APPRENTICES',
        num: 'Age 6',
        sub: 'Southern parishes sent **destitute orphans** north with nobody to guard them',
        tone: 'indigo',
        actions: [
          {
            label: '1 · SCAVENGERS & PIECERS',
            title: 'Crawled Under Moving Gears',
            sub: 'Swept fluff before heavy **spinning mules** slammed back',
            tone: 'gold',
          },
          {
            label: '2 · TERRIBLE INJURIES',
            title: 'Crushed Fingers & Scalpings',
            sub: 'Tired slips near open belts left young workers maimed',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Testimony Wins Reform',
        date: '1832–1833',
        top: {
          kicker: 'SADLER COMMITTEE (1832)',
          title: 'Bentley & Crabtree Spoke Out',
          sub: 'Sworn accounts revealed **16-hour** shifts and heavy **leather straps**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: '1833 FACTORY ACT',
          title: 'Shaftesbury Won State Checks',
          sub: 'Banned **under-nines**, set **8-hour limits**, and hired **4 inspectors**',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Realities of Mill Work',
        date: '1771–1833',
        rows: [
          {
            kicker: '1 · EMPIRE & CROMFORD',
            title: 'Arkwright & Atlantic Cotton',
            sub: '**Cromford’s** system and **enslaved plantation labour** built **Lancashire**',
            tone: 'gold',
          },
          {
            kicker: '2 · CLOCK & DANGER',
            title: '14-Hour Fines & Child Scavengers',
            sub: '**Locked doors**, **3d** fines, and **workhouse orphans** drove output',
            tone: 'red',
          },
          {
            kicker: '3 · LAW ENTERS MILLS',
            title: '1832 Testimony & Shaftesbury',
            sub: '**Bentley** and **Crabtree** shamed MPs into **1833** factory checks',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: '1780–1850',
        cards: [
          {
            kicker: 'PROGRESS FOR PROFITS',
            title: 'Cheap Cloth & Global Exports',
            sub: '**Arkwright’s** mills and **Atlantic cotton** made British cloth affordable worldwide',
            stat: 'BOOM OUTPUT',
            tone: 'gold',
          },
          {
            kicker: 'PUNISHMENT FOR LABOUR',
            title: 'Workers & Enslaved Hands Paid',
            sub: '**Orphans**, **women**, and **plantation captives** bore severe physical harm',
            stat: 'HUMAN COST',
            tone: 'red',
          },
          {
            kicker: 'TURNING POINT',
            title: '1833 Cracked Laissez-Faire',
            sub: '**Four inspectors** could not stop all cheating, yet **state protection** began',
            stat: '1833 ACT',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Inside Britain’s Cotton Mills',
        image: '/images/upgraded/ks3-empire-gw/ind_l2_banner_quarry_bank_mill.jpg',
        caption: 'Quarry Bank Mill in Cheshire, a multi-storey red-brick cotton spinning factory founded in 1784.',
        sourceTag: 'QUARRY BANK MILL · 1784',
        sourceMeta: 'Cheshire Textile Factory',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'Britain, 1780 to 1833. Tall brick textile mills transformed family work and wealth. Was factory work progress or punishment for ordinary families?',
      },
      {
        label: '2. Arkwright’s Cromford Clock System',
        image: '/images/upgraded/ks3-empire-gw/ind_l2_banner_quarry_bank_mill.jpg',
        caption: 'Brick steam chimney and rows of factory windows towering over workers’ cottages.',
        sourceTag: 'FACTORY MODEL · CROMFORD',
        sourceMeta: 'Water & Steam Mill Discipline',
        graphicIdx: 0,
        scale: 1.56,
        originX: 42,
        originY: 36,
        text: 'In 1771, Richard Arkwright opened his water-powered mill at Cromford in Derbyshire. Arkwright placed hundreds of workers under strict bell-timed shifts. <short pause> Later steam powerlooms made cloth far cheaper, crushing rural families out of business.',
      },
      {
        label: '3. Cottage Looms Replaced by Cities',
        image: '/images/ks3_ind/ind_l2_b0_hincks_handloom_weaving_1783.jpg',
        caption: 'William Hincks, cottage family winding and weaving linen on a wooden handloom (1783).',
        sourceTag: 'COTTAGE SYSTEM · 1783',
        sourceMeta: 'Handloom Workshop · Public Domain',
        midImage: '/images/industrialisation_and_empire/museum_02_bradford_flying_shuttles.jpg',
        midSourceTag: 'FLYING SHUTTLES · TEXTILE CRAFT',
        midSourceMeta: 'Bradford Mills · CC BY 3.0',
        midCaption: 'Wooden flying shuttles used by skilled textile weavers before steam powerlooms took over.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 28,
        originY: 52,
        text: 'Before factories, rural weavers worked wooden handlooms at home with flying shuttles. They paused at noon to tend gardens. <short pause> Steam mills ended that freedom. Families crowded into Manchester and Leeds to obey machines from dawn to dark.',
      },
      {
        label: '4. Atlantic Slavery Fed Cottonopolis',
        image: '/images/aqa_migration_empires/l05_s3_brookes_slave_ship.jpg',
        caption: '1788 abolitionist plan of the slave ship Brookes illustrating the brutal Middle Passage.',
        sourceTag: 'ATLANTIC EMPIRE · SLAVE TRADE',
        sourceMeta: 'Brookes Ship Plan · 1788',
        midImage: '/images/ks3_fbe/fbe_l2_card_turner_slave_ship_1840.jpg',
        midSourceTag: 'ATLANTIC SUPPLY CHAIN · 1840',
        midSourceMeta: 'J.M.W. Turner · Public Domain',
        midCaption: 'J.M.W. Turner, The Slave Ship (1840), exposing Atlantic slavery’s violence behind British maritime wealth.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 44,
        text: 'Lancashire mills also depended on Britain’s wider Atlantic empire. Enslaved Africans crossed the brutal Middle Passage to work colonial and American plantations. <short pause> Even after 1833, up to 80% of raw Lancashire cotton was picked by enslaved hands.',
      },
      {
        label: '5. Fines, Heat & Cotton Lung Disease',
        image: '/images/ks3_ind/ind_l2_s0_allom_powerloom_weaving_1835.jpg',
        caption: 'Thomas Allom, Powerloom Weaving in a Lancashire Cotton Mill (1835): women weavers watched by an overlooker.',
        sourceTag: 'LANCASHIRE MILL · 1835',
        sourceMeta: 'Allom · Powerloom Interior',
        midImage: '/images/ks3_ind/ind_l2_b1_crompton_spinning_mule_mill.jpg',
        midSourceTag: 'SPINNING MULES · 1834',
        midSourceMeta: 'Wellcome Collection · CC BY 4.0',
        midCaption: 'Woman piecer leaning over spinning threads while a young scavenger sweeps under moving frames.',
        graphicIdx: 3,
        scale: 1.26,
        driftScale: 1.14,
        originX: 46,
        originY: 58,
        text: 'Mill bells rang at 5:30 am for 14-hour shifts inside 80°F rooms. Overlookers docked workers 3d for lateness or 1 shilling for opening a window. <short pause> Breathing thick cotton fluff behind locked doors gave women and operatives fatal byssinosis.',
      },
      {
        label: '6. Pauper Apprentices & Child Scavengers',
        image: '/images/ks3_ind/ind_l2_b2_pauper_apprentices_deep_valley_1840.jpg',
        caption: 'Auguste Hervieu’s 1839 plate depicting starving parish pauper apprentices outside Deep Valley Mill.',
        sourceTag: 'PAUPER APPRENTICES · 1839',
        sourceMeta: 'Trollope’s Michael Armstrong',
        midImage: '/images/ks3_ind/ind_l2_s2_factory_child_labour_1840.jpg',
        midSourceTag: 'CHILD SCAVENGERS · 1839',
        midSourceMeta: 'Love Conquered Fear Engraving',
        midCaption: 'Barefoot child operatives beside whirling spinning mules with a small girl scavenger crawling beneath.',
        graphicIdx: 4,
        scale: 1.26,
        driftScale: 1.14,
        originX: 34,
        originY: 66,
        text: 'To cut tax bills, southern Poor Law parishes sent workhouse orphans north as unpaid pauper apprentices. <short pause> Children from age six crawled as scavengers under moving spinning mules. One tired slip near unguarded gears meant crushed fingers or torn scalps.',
      },
      {
        label: '7. Sadler Inquiry & Shaftesbury’s 1833 Act',
        image: '/images/capital_labour.jpg',
        caption: 'John Leech, Capital and Labour (Punch, 1843): contrasting wealthy comfort above with child and female labour below.',
        sourceTag: 'SADLER & REFORM · 1832–43',
        sourceMeta: 'Punch Magazine · Public Domain',
        graphicIdx: 5,
        scale: 1.22,
        driftScale: 1.14,
        originX: 50,
        originY: 68,
        text: 'In 1832, Elizabeth Bentley and Matthew Crabtree told Michael Sadler’s inquiry of 16-hour days and leather strap beatings. <short pause> Lord Shaftesbury steered the 1833 Factory Act, banning under-nines, setting 8-hour limits, and hiring four factory inspectors.',
      },
      {
        label: '8. Three Sides of Factory Life Compared',
        image: '/images/ks3_ind/ind_l2_card_dinner_hour_wigan_1874.jpg',
        caption: 'Eyre Crowe, The Dinner Hour, Wigan (1874): Lancashire mill women resting outside smoky brick factories.',
        sourceTag: 'WIGAN MILL WOMEN · 1874',
        sourceMeta: 'CC BY-SA 4.0 · Wigan Art Gallery',
        compareImages: [
          {
            src: '/images/ks3_ind/ind_l2_b0_hincks_handloom_weaving_1783.jpg',
            label: 'COTTAGE TO MILL',
            sub: 'Arkwright’s bell discipline',
            tone: 'gold',
          },
          {
            src: '/images/ks3_ind/ind_l2_s0_allom_powerloom_weaving_1835.jpg',
            label: 'FINES & DUST',
            sub: '14-hour clock & byssinosis',
            tone: 'red',
          },
          {
            src: '/images/ks3_ind/ind_l2_s2_factory_child_labour_1840.jpg',
            label: '1833 REFORM',
            sub: 'Bentley, Crabtree & 1833 Act',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.15,
        originX: 40,
        originY: 72,
        text: 'Compare factory progress against punishment. <short pause> Arkwright’s Cromford model and enslaved plantation cotton made Britain rich. Yet 14-hour fines and maimed children scarred mill towns until 1832 witness accounts forced Parliament to pass the 1833 Act.',
      },
      {
        label: '9. Pull Back: Limits of Four Inspectors',
        image: '/images/upgraded/ks3-empire-gw/ind_l2_banner_quarry_bank_mill.jpg',
        caption: 'Quarry Bank Mill stood among four thousand factories checked by just four Crown inspectors.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: '1833 Reform Limits',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 46,
        isPullBack: true,
        text: 'Four inspectors could scarcely police four thousand textile mills, so owners still cheated for years. <short pause> Yet 1833 broke the rule that private factory bosses could treat children however they pleased.',
      },
      {
        label: '10. Verdict: Crowding Into Smoky Boomtowns',
        image: '/images/upgraded/ks3-empire-gw/ind_l2_banner_quarry_bank_mill.jpg',
        caption: 'Textile factories drew millions into fast-growing industrial towns with fatal living conditions.',
        sourceTag: 'VERDICT · NEXT STEP',
        sourceMeta: 'Boomtowns & Cholera',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 46,
        isPullBack: true,
        text: 'Cotton wealth brought national exports at terrible cost to mill hands and enslaved plantation workers. <short pause> Next, we leave the factory gate to walk the crowded slum streets outside.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Lancashire cotton mills remain tied to Atlantic slavery even after 1833?',
        opts: [
          'Enslaved African workers on American plantations still produced up to 80% of Britain’s raw cotton',
          'Quarry Bank Mill shipped finished cloth only to Norway and Sweden',
          'Parliament ordered British factories to employ Caribbean captains as overlookers',
        ],
        ans: 0,
        fb: 'Although Parliament ended slavery inside British colonies in 1833, Lancashire mills still bought most raw cotton from US slave plantations.',
      },
      {
        q: '2. Why did factory overlookers keep mill windows shut and rooms heated past 80°F?',
        opts: [
          'To stop coal boilers freezing during summer evenings',
          'Warm, damp air stopped stretched cotton threads snapping, despite giving workers lung disease',
          'Parliament ordered locked windows to keep Sadler’s inspectors outside',
        ],
        ans: 1,
        fb: 'Owners imposed shilling fines to keep humid heat inside so cotton threads stayed supple, trapping thick dust in workers’ lungs.',
      },
      {
        q: '3. What made Lord Shaftesbury’s 1833 Factory Act a genuine turning point despite loopholes?',
        opts: [
          'It immediately raised weavers’ pay to twenty-five shillings every week',
          'It closed every coal mine and brickyard across Yorkshire',
          'It banned mill work under nine and appointed four paid state inspectors to enter private factories',
        ],
        ans: 2,
        fb: 'Appointing four salaried Crown inspectors marked Britain’s first real enforcement limiting private mill owners’ power over child workers.',
      },
    ],
  },

  // LESSON 3: Industrial Boomtowns, Cholera & Sanitary Reform (1800–1865)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Slums, Cholera & Sewers',
    label: 'Industrial Boomtowns, Cholera & Sanitary Reform (1800–1865)',
    takeaway: 'Rapid urbanisation packed families into sewage-soaked slums where cholera killed across class lines, pushing St Giles petitioners, Edwin Chadwick, John Snow, Titus Salt at Saltaire, and Joseph Bazalgette to build clean urban sanitation.',
    cover: {
      title: 'Did Boomtowns Become Death Traps—and How Did They Change?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did filthy boomtowns breed deadly cholera, and what finally forced Parliament to fund clean pipes and sewers?',
      hookSub: 'Back-to-back cellars, St Giles petitions, Chadwick’s 1842 Report, Saltaire, the 1858 Great Stink, and Bazalgette.',
      sourceLabel: 'Key Evidence',
      provenance: 'William Wyld, Manchester from Kersal Moor (1852): green hillside above a smoking forest of mill chimneys',
      image: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Boomtown Explosion',
        date: '1800–1850',
        top: {
          kicker: 'UNPLANNED MIGRATION',
          title: 'Workers Poured Into Mill Cities',
          sub: '**Manchester**, **Leeds**, and **Sheffield** grew faster than councils laid **pipes**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'LAISSEZ-FAIRE LANDLORDS',
          title: 'Back-to-Back Courts & Cellars',
          sub: 'Three shared brick walls blocked **daylight** and soaked rooms in **sewage**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Working-Class Voices',
        date: '1800–1849',
        kicker: 'SQUALOR & RESISTANCE',
        num: '54 Residents',
        sub: 'Poor Londoners from **St Giles** wrote directly to **The Times** in **July 1849**',
        tone: 'blue',
        actions: [
          {
            label: '1 · NO DRAINS OR DUSTBINS',
            title: '“We Live in Muck and Filth”',
            sub: 'Working families proved they knew **neglected streets** bred illness',
            tone: 'red',
          },
          {
            label: '2 · RAILWAY OVERCROWDING',
            title: 'Doré’s Back-to-Back Yards',
            sub: 'Brick **viaducts** towered over packed, airless **working courts**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'King Cholera Strikes',
        date: '1831–1854',
        kicker: 'WATERBORNE PANIC',
        num: '12 Hours',
        sub: 'From **October 1831**, cholera turned healthy adults **blue-skinned** within hours',
        tone: 'red',
        bullets: [
          'Forty families shared **one overflowing earth privy** beside drinking wells',
          'Doctors blamed foul **miasma** while germs travelled in pump water',
          'Deaths in **rich streets** broke elite **laissez-faire** apathy',
        ],
      },
      {
        type: 'clash',
        badge: 'Proof From Maps & Stats',
        date: '1842–1854',
        top: {
          kicker: 'CHADWICK’S 1842 REPORT',
          num: '19 vs 38 Years',
          sub: '**Edwin Chadwick** showed **Manchester** workers lived half as long as **Rutland**',
          tone: 'red',
        },
        pill: 'PROVED',
        bottom: {
          kicker: 'SNOW’S BROAD STREET MAP',
          title: 'Clean Pipes Save Lives & Taxes',
          sub: '**1854** Soho spot map pinned cholera to **one tainted water pump**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Saltaire vs Westminster Stink',
        date: '1851–1858',
        top: {
          kicker: 'SALTAIRE MODEL VILLAGE (1851–53)',
          title: 'Titus Salt Built Clean Homes',
          sub: 'Left smoky **Bradford** for **Saltaire’s** aired cottages, drains, and **wash-houses**',
          tone: 'green',
        },
        connector: '→',
        bottom: {
          kicker: 'THE GREAT STINK (JULY 1858)',
          title: 'Thames Filth Choked Parliament',
          sub: 'Heatwave fermented **river sewage**, forcing MPs behind **lime curtains**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Bazalgette’s Sewer Triumph',
        date: '1858–1865',
        kicker: 'WESTMINSTER FUNDS £3 MILLION',
        num: '1,100 Miles',
        sub: 'MPs voted funds in **18 days** for **Joseph Bazalgette’s** brick sewer grid',
        tone: 'green',
        bullets: [
          'Navvies built **82 miles** of huge **brick interceptor tunnels**',
          'Linked **1,100 miles** of street sewers beneath London embankments',
          'Flushed waste far downstream, **ending cholera** in the capital',
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Forces Changed Cities',
        date: '1831–1865',
        rows: [
          {
            kicker: '1 · SQUALOR & CITIZEN DEMAND',
            title: 'St Giles & King Cholera',
            sub: '**Working-class petitions** and **12-hour** cholera panic broke neglect',
            tone: 'red',
          },
          {
            kicker: '2 · DATA & MODEL ACTION',
            title: 'Chadwick, Snow & Saltaire',
            sub: '**19-year** lifespans, Soho maps, and **Titus Salt’s** town showed solutions',
            tone: 'blue',
          },
          {
            kicker: '3 · PUBLIC ENGINEERING',
            title: 'Great Stink & Bazalgette',
            sub: '**82 miles** of brick interceptors cleaned **Thames water**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1800–1865',
        cards: [
          {
            kicker: 'EARLY REALITY',
            title: 'Lethal Slums Without Drains',
            sub: 'Overflowing **privies** and **contaminated pumps** shortened workers’ lives',
            stat: '19-YR AVG',
            tone: 'red',
          },
          {
            kicker: 'TURNING POINT',
            title: 'Fear & Data Forced Action',
            sub: '**St Giles**, **Chadwick**, **Titus Salt**, and the **1858 Great Stink** moved MPs',
            stat: '£3M GRANT',
            tone: 'gold',
          },
          {
            kicker: 'SANITARY VICTORY',
            title: 'Sewers Made Cities Livable',
            sub: '**Bazalgette’s** tunnels separated waste from water and banished **cholera**',
            stat: '82 MI SEWERS',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Smoke & Squalor in Boomtowns',
        image: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
        caption: 'William Wyld, Manchester from Kersal Moor (1852): green hillside looking down over mill chimneys.',
        sourceTag: 'MANCHESTER · 1852',
        sourceMeta: 'Royal Collection Trust',
        graphicIdx: 0,
        scale: 1,
        originX: 54,
        originY: 46,
        text: 'British cities, 1800 to 1865. Millions poured into smoky factory towns without drains or clean water. Did industrialisation make towns unlivable death traps?',
      },
      {
        label: '2. Back-to-Back Courts & Damp Cellars',
        image: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
        caption: 'Row upon row of coal-burning cotton chimneys blanketing Manchester under dense industrial smoke.',
        sourceTag: 'COTTONOPOLIS SKYLINE · 1852',
        sourceMeta: 'Royal Collection Trust',
        graphicIdx: 0,
        scale: 1.56,
        originX: 58,
        originY: 42,
        text: 'Migrants poured into Manchester, Leeds, and Sheffield faster than councils built streets. <short pause> Chasing quick rent, landlords packed windowless back-to-back houses around factory gates. Below pavement level, poor families slept in flooded dirt cellars.',
      },
      {
        label: '3. St Giles Residents Speak Out',
        image: '/images/ks3_ind/ind_l3_b0_industrial_slum_court_annan.jpg',
        caption: 'Thomas Annan’s 1868 photograph of a cramped, wet cobbled tenement alley in Glasgow.',
        sourceTag: 'SLUM ALLEY · 1868',
        sourceMeta: 'Thomas Annan · Public Domain',
        midImage: '/images/ks3_ind/ind_l3_s0_dore_over_london_by_rail_1872.jpg',
        midSourceTag: 'OVER LONDON BY RAIL · 1872',
        midSourceMeta: 'Gustave Doré · Public Domain',
        midCaption: 'Gustave Doré’s 1872 engraving of packed brick slum yards shadowed by a roaring railway viaduct.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 44,
        originY: 54,
        text: 'Working people did not stay silent about squalor. In July 1849, 54 residents of London’s St Giles rookery sent a petition to The Times. <short pause> “We live in muck and filth,” they warned, demanding public drains and privies.',
      },
      {
        label: '4. Overflowing Privies & King Cholera',
        image: '/images/court_for_king_cholera.png',
        caption: 'John Leech, A Court for King Cholera (Punch, 1852): children playing beside dung heaps and crowded lodgings.',
        sourceTag: 'KING CHOLERA · 1852',
        sourceMeta: 'Punch · Public Domain',
        midImage: '/images/industrialisation_and_empire/museum_03_cholera_warning_handbill_1831.jpg',
        midSourceTag: 'CLERKENWELL HANDBILL · NOV 1831',
        midSourceMeta: 'Board of Health Broadsheet · CC BY 4.0',
        midCaption: '1 November 1831 Clerkenwell parish handbill warning Londoners of Asiatic cholera’s sudden symptoms.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 38,
        originY: 68,
        text: 'Forty families often shared one outdoor privy leaking straight into street water wells. In October 1831, Asiatic cholera struck Sunderland. <short pause> Victims turned blue-skinned and died within 12 hours. Deaths in wealthy streets shattered lazy laissez-faire neglect.',
      },
      {
        label: '5. Chadwick’s Report & Snow’s Soho Map',
        image: '/images/snow_cholera_map.jpg',
        caption: 'Dr John Snow’s 1854 Soho map clustering cholera deaths tightly around the Broad Street water pump.',
        sourceTag: 'BROAD STREET PUMP · 1854',
        sourceMeta: 'John Snow · Public Domain',
        midImage: '/images/aqa_health_people/l11_b3_chadwick_report_1842.jpg',
        midSourceTag: 'CHADWICK REPORT · 1842',
        midSourceMeta: 'Poor Law Commissioners · 1842',
        midCaption: 'Title page of Edwin Chadwick’s 1842 Report on the Sanitary Condition of the Labouring Population.',
        graphicIdx: 3,
        scale: 1.48,
        driftScale: 1.14,
        originX: 53,
        originY: 49,
        text: 'Dr John Snow mapped 1854 Soho cholera deaths around one polluted pump. Earlier, Edwin Chadwick’s 1842 Report had shocked taxpayers. <short pause> Chadwick proved Manchester labourers lived just 19 years against 38 in rural Rutland, urging clean pipes to cut Poor Law bills.',
      },
      {
        label: '6. Saltaire & The 1858 Great Stink',
        image: '/images/ks3_ind/ind_l3_s3_father_thames_punch_1858.jpg',
        caption: 'Father Thames Introducing his Offspring — Diphtheria, Scrofula, and Cholera (Punch, 3 July 1858).',
        sourceTag: 'GREAT STINK · JULY 1858',
        sourceMeta: 'John Leech · Punch 1858',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.14,
        originX: 56,
        originY: 50,
        text: 'Some bosses proved clean industry worked. Between 1851 and 1853, woollen master Titus Salt left smoky Bradford to build Saltaire with stone cottages, drains, and wash-houses. <short pause> Yet Parliament stalled until July 1858, when baking Thames sewage caused the Great Stink.',
      },
      {
        label: '7. Bazalgette’s 82 Miles of Brick Sewers',
        image: '/images/bazalgette_sewer.jpg',
        caption: '1862 photograph of engineers and bricklayers constructing Joseph Bazalgette’s Northern Outfall interceptor arches.',
        sourceTag: 'INTERCEPTOR SEWERS · 1862',
        sourceMeta: 'London Sewer Works · Public Domain',
        midImage: '/images/ks3_ind/ind_l3_b4_thames_embankment_bazalgette_1867.jpg',
        midSourceTag: 'THAMES EMBANKMENT · 1867',
        midSourceMeta: 'Illustrated London News · 1867',
        midCaption: '1867 cross-section of Bazalgette’s Thames Embankment hiding low-level brick sewers and underground rails.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.14,
        originX: 38,
        originY: 46,
        text: 'Gagging behind lime-soaked curtains, MPs voted £3 million in 18 days. <short pause> Chief engineer Joseph Bazalgette and navvies laid 82 miles of brick interceptor tunnels and 1,100 miles of street sewers. Those tunnels flushed waste downstream and ended London cholera.',
      },
      {
        label: '8. Three Forces Compared',
        image: '/images/ks3_ind/ind_l3_card_abbey_mills_pumping_station.jpg',
        caption: 'Ornate Victorian Abbey Mills Pumping Station in East London lifting Bazalgette’s sewage flow.',
        sourceTag: 'ABBEY MILLS · BAZALGETTE',
        sourceMeta: 'CC BY-SA 4.0 · Pumping Station',
        compareImages: [
          {
            src: '/images/ks3_ind/ind_l3_b0_industrial_slum_court_annan.jpg',
            label: '1800–49 SLUMS',
            sub: 'St Giles & cellar filth',
            tone: 'red',
          },
          {
            src: '/images/snow_cholera_map.jpg',
            label: '1842–54 PROOF',
            sub: 'Chadwick, Snow & Saltaire',
            tone: 'blue',
          },
          {
            src: '/images/bazalgette_sewer.jpg',
            label: '1858–65 SEWERS',
            sub: 'Great Stink & 82-mile grid',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.16,
        originX: 56,
        originY: 46,
        text: 'Compare three shifts that saved industrial towns. <short pause> First, St Giles petitions and cholera fear shattered laissez-faire. Next, Chadwick’s statistics, Snow’s map, and Titus Salt’s Saltaire proved clean design worked. Finally, Bazalgette’s sewers cleared the capital.',
      },
      {
        label: '9. Pull Back: Changing Victorian Towns',
        image: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
        caption: 'Smoke still darkened industrial valleys, yet underground pipes slowly transformed urban life expectancy.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Public Health Shift',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 46,
        isPullBack: true,
        text: 'Unchecked boomtowns had trapped poor families beside overflowing privies and deadly pumps. <short pause> Yet public outrage, data, and £3 million of brick tunnels proved cities could become clean.',
      },
      {
        label: '10. Verdict: Workers Demand Fair Pay & Rights',
        image: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
        caption: 'Sanitary battles showed ordinary Britons had to push Westminster hard before reform arrived.',
        sourceTag: 'VERDICT · NEXT STEP',
        sourceMeta: 'Protest Across Britain',
        graphicIdx: 7,
        scale: 1,
        originX: 54,
        originY: 46,
        isPullBack: true,
        text: 'Working families waited decades for clean water until panic reached Parliament itself. <short pause> Next, we see how angry weavers, farmhands, and women took to Britain’s streets for fair wages and rights.',
      },
    ]),
    quickCheck: [
      {
        q: '1. What did Edwin Chadwick’s 1842 Sanitary Report reveal about Manchester factory workers?',
        opts: [
          'They lived just nineteen years on average, compared to thirty-eight in rural Rutland, costing Poor Law taxpayers heavily',
          'They earned enough wages to afford private indoor brick drains',
          'Miasma clouds only harmed people living near Windsor Castle',
        ],
        ans: 0,
        fb: 'Chadwick used mortality figures to show slum filth killed workers young and left widows and orphans on local parish taxes.',
      },
      {
        q: '2. Why did Bradford manufacturer Titus Salt build the model village of Saltaire between 1851 and 1853?',
        opts: [
          'To hide secret steam looms from Lord Shaftesbury’s four factory inspectors',
          'To move workers out of Bradford’s choking smoke into clean stone cottages with drains and wash-houses',
          'To dig a coal mine underneath the River Thames',
        ],
        ans: 1,
        fb: 'Titus Salt built Saltaire beside clean air and river water with ventilated worker houses, public baths, and proper drainage.',
      },
      {
        q: '3. What finally pushed Westminster MPs to vote £3 million for Joseph Bazalgette’s London sewers in 1858?',
        opts: [
          'A petition from fifty-four residents of St Giles arrived in Parliament',
          'Dr John Snow invented the brass miner’s safety lamp',
          'A summer heatwave fermented Thames sewage into the Great Stink right outside Parliament’s windows',
        ],
        ans: 2,
        fb: 'After ten years of delay, the suffocating July 1858 Great Stink inside Parliament drove MPs to fund Bazalgette’s 82 miles of interceptor sewers in eighteen days.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..4) — Popular Protest, Chartism & Democracy
  // =========================================================================

  // LESSON 4: Luddites, Peterloo, Swing Riots & Tolpuddle (1811–1834)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Luddites, Peterloo & Unions',
    label: 'Luddites, Peterloo, Swing Riots & Tolpuddle (1811–1834)',
    takeaway: 'Armed troops, Peterloo’s cavalry charge, and Winchester hangings crushed Luddite and Captain Swing raids, yet 100,000 Tolpuddle marchers proved peaceful trade unions could bend Parliament.',
    cover: {
      title: 'How Did Working People Fight for Wages and Rights?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did British workers risk hanging and exile—and when did peaceful unity finally bend Westminster?',
      hookSub: 'Luddite sledgehammers, the Peterloo Massacre, Captain Swing in Hampshire, Winchester Assizes, and Tolpuddle.',
      sourceLabel: 'Key Evidence',
      provenance: 'Richard Carlile’s 1819 print of St Peter’s Field: Manchester Female Reformers’ white banner and charging yeomanry',
      image: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Starving Workers vs Law',
        date: '1811–1834',
        top: {
          kicker: 'LOCKED OUT OF POWER',
          num: 'No Unions or Vote',
          sub: 'Bans on trade clubs left **weavers and farmhands** facing **deep wage cuts**',
          tone: 'red',
        },
        pill: 'SPARKED',
        bottom: {
          kicker: 'TWO PROTEST PATHS',
          title: 'Machine Raids vs Peaceful Marches',
          sub: '**Luddites** and **Swing** smashed machines; **Peterloo** and **Tolpuddle** united peacefully',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'General Ned Ludd',
        date: '1811–1816',
        kicker: 'NORTHERN FRAME-BREAKING',
        num: '12,000 Troops',
        sub: 'Pay tumbled from **25s to 5s**; **Westminster** sent more troops north than to Spain',
        tone: 'red',
        bullets: [
          'Masked **Luddite craftsmen** smashed unfair **powerlooms** by night',
          'Coalfields around **George Stephenson’s** pits simmered with unrest',
          '**1812 Frame-Breaking Act** made loom-smashing a **hanging crime**',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Peterloo Massacre',
        date: '16 Aug 1819',
        kicker: 'ST PETER’S FIELD, MANCHESTER',
        num: '60,000 Calm',
        sub: 'Unarmed families heard **Henry Hunt** demand votes and cheaper bread',
        tone: 'red',
        actions: [
          {
            label: '1 · FEMALE REFORMERS',
            title: 'Women Led Front Ranks',
            sub: '**Manchester Female Reform Society** dressed in white for liberty',
            tone: 'gold',
          },
          {
            label: '2 · SABRES & SIX ACTS',
            title: '18 Dead & 600+ Wounded',
            sub: 'Cavalry charged; ministers passed **Six Acts** banning rallies',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Captain Swing Harvest Riots',
        date: 'Nov 1830',
        top: {
          kicker: 'THRESHING MACHINES',
          title: 'Winter Farm Jobs Vanished',
          sub: 'Iron machines robbed **Hampshire labourers** of winter flail work',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'CAPTAIN SWING LETTERS',
          title: 'Demanded 2 Shillings Daily',
          sub: 'Workers burned hayricks and signed **Swing, Head Quarters** warnings',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Winchester State Vengeance',
        date: 'Dec 1830',
        kicker: 'SPECIAL ASSIZE COURTS',
        num: '400+ Exiled',
        sub: 'Zero landlords died, yet **Winchester judges** tried **300 Hampshire farmhands**',
        tone: 'red',
        bullets: [
          'Teenager **Henry Cook** hanged at **Winchester** for striking a magistrate',
          'Over **400 labourers** chained onto **Portsmouth prison hulks**',
          'Transported across oceans to penal colonies in **Australia**',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Tolpuddle Martyrs Triumph',
        date: '1834–1836',
        kicker: 'DORSET FRIENDLY UNION',
        num: '100,000 Marched',
        sub: '**George Loveless** and five peaceful unionists defied **seven-year exile**',
        tone: 'green',
        actions: [
          {
            label: '1 · UNFAIR 1797 LAW',
            title: 'Punished for Taking an Oath',
            sub: 'Sentenced in **1834** for fighting pay cuts down to **6 shillings**',
            tone: 'gold',
          },
          {
            label: '2 · 1836 ROYAL PARDON',
            title: '800,000-Name Petition Won',
            sub: 'Mass London march forced **Westminster** to bring **all six home**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Phases of Protest',
        date: '1811–1836',
        rows: [
          {
            kicker: '1 · 1811–16 MACHINE RAIDS',
            title: 'Luddite Hammer & 12,000 Troops',
            sub: 'Broken looms met **1812** gallows across **northern mill towns**',
            tone: 'red',
          },
          {
            kicker: '2 · 1819–30 VIOLENT CLASHES',
            title: 'Peterloo & Captain Swing',
            sub: 'Sabres, **Six Acts**, and **400+** Australian exiles punished unrest',
            tone: 'gold',
          },
          {
            kicker: '3 · 1834–36 UNION VICTORY',
            title: 'Tolpuddle Won Mass Pardons',
            sub: '**100,000** peaceful marchers showed **solidarity** could beat courts',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1811–1836',
        cards: [
          {
            kicker: 'FORCE CRUSHED RAIDS',
            title: 'Gallows Beat Loom Breaking',
            sub: '**12,000 troops** and **Winchester hangings** broke **Luddite** and **Swing** revolts',
            stat: 'STATE FORCE',
            tone: 'red',
          },
          {
            kicker: 'WOMEN & FARMHANDS',
            title: 'Ordinary People Built Unity',
            sub: '**Manchester women**, **Henry Cook**, and **Loveless** demanded basic dignity',
            stat: 'BRAVE VOICES',
            tone: 'gold',
          },
          {
            kicker: 'PEACEFUL BREAKTHROUGH',
            title: 'Tolpuddle Proved Mass Power',
            sub: 'An **800,000** petition won **1836 pardons**, inspiring national **Chartists**',
            stat: '1836 PARDON',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Protesters vs The State',
        image: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
        caption: 'Richard Carlile’s 1819 aquatint of cavalry charging reformers at St Peter’s Field, Manchester.',
        sourceTag: 'ST PETER’S FIELD · 1819',
        sourceMeta: 'Peterloo Massacre Aquatint',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 46,
        text: 'Britain, 1811 to 1836. Starving weavers and farmhands fought harsh wage cuts without votes. How did ordinary people fight for rights?',
      },
      {
        label: '2. Peaceful Crowds at St Peter’s Field',
        image: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
        caption: 'Manchester Female Reformers holding white banners beside Henry Hunt before armed yeomanry attacked.',
        sourceTag: 'FEMALE REFORMERS · 1819',
        sourceMeta: 'Carlile Print Detail',
        graphicIdx: 0,
        scale: 1.54,
        originX: 43,
        originY: 36,
        text: 'Ministers banned early trade unions, terrified of French-style revolution. Yet wage cuts and hunger pushed working communities into action. <short pause> From midnight loom raids to disciplined marches with women at the front, workers tested how far Westminster would yield.',
      },
      {
        label: '3. General Ned Ludd & 12,000 Troops',
        image: '/images/leader_of_the_luddites.jpg',
        caption: '1812 print of a disguised Luddite leader rallying workers outside a burning Yorkshire textile mill.',
        sourceTag: 'LUDDITE RAIDS · 1812',
        sourceMeta: 'Public Domain Print · 1812',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 56,
        originY: 48,
        text: 'Between 1811 and 1816, new powerlooms cut Nottingham and Yorkshire weavers’ pay from 25 shillings to 5 shillings. <short pause> Masked Luddite craftsmen smashed unfair frames by night. Westminster sent 12,000 troops north—passing Stephenson’s coalfields—and made frame-breaking a hanging crime.',
      },
      {
        label: '4. Peterloo: Women, Sabres & Six Acts',
        image: '/images/ks3_ind/ind_l4_b1_peterloo_dreadful_scene_1819.jpg',
        caption: '1819 engraving showing Female Union banners and Henry Hunt’s stage as cavalry ride through peaceful crowds.',
        sourceTag: 'PETERLOO MASSACRE · 16 AUG 1819',
        sourceMeta: 'Published 27 Aug 1819 · London',
        midImage: '/images/peterloo_massacre_cruikshank.jpg',
        midSourceTag: 'CRUIKSHANK SATIRE · 1819',
        midSourceMeta: 'George Cruikshank · Public Domain',
        midCaption: 'George Cruikshank’s furious 1819 cartoon condemning cavalry hacking unarmed mothers and protesters.',
        graphicIdx: 2,
        scale: 1.32,
        driftScale: 1.13,
        originX: 35,
        originY: 30,
        text: 'On 16 August 1819, 60,000 peaceful people marched to St Peter’s Field. The Manchester Female Reform Society carried white banners for liberty. <short pause> Cavalry charged with sabres, killing 18 and wounding over 600 at Peterloo before Six Acts banned mass rallies.',
      },
      {
        label: '5. Captain Swing in Hampshire Villages',
        image: '/images/captain_swing_portrait.jpg',
        caption: '1830 allegorical print of Captain Swing built from flammable straw, tar, pitch, and phosphorus.',
        sourceTag: 'CAPTAIN SWING · 1830',
        sourceMeta: 'Popular Print · Public Domain',
        midImage: '/images/captain_swing_letter.jpg',
        midSourceTag: 'THREATENING LETTER · HO 52/6',
        midSourceMeta: 'The National Archives',
        midCaption: 'Handwritten 1830 warning letter signed “Swing, Head Quarters” held in Home Office archives.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'In November 1830, iron threshing machines wiped out winter farm jobs across Hampshire. <short pause> Hungry labourers nailed warning notes signed Captain Swing, burned hayricks, and smashed machines. They demanded a fair daily wage of two shillings.',
      },
      {
        label: '6. Winchester Hangings & Prison Hulks',
        image: '/images/prison_hulks.jpg',
        caption: 'Early 19th-century painting of moored Portsmouth prison hulks holding convicts awaiting Australian exile.',
        sourceTag: 'PORTSMOUTH HULKS · 1830',
        sourceMeta: 'Crown & Public Domain Collection',
        graphicIdx: 4,
        scale: 1.28,
        driftScale: 1.14,
        originX: 30,
        originY: 76,
        text: 'Not one landlord died during the Swing riots, yet judges sat at Winchester in December 1830 to crush 300 workers. <short pause> Courts hanged nineteen-year-old ploughboy Henry Cook and packed over 400 labourers onto Portsmouth prison hulks bound for Australia.',
      },
      {
        label: '7. Tolpuddle Martyrs & 100,000 Marchers',
        image: '/images/ks3_ind/ind_l4_b4_tolpuddle_martyrs_march_1834.jpg',
        caption: 'London mural depicting 100,000 trade unionists marching in 1834 to win freedom for the Tolpuddle Martyrs.',
        sourceTag: 'TOLPUDDLE MARCH · 1834',
        sourceMeta: 'CC BY-SA 2.0 · Copenhagen Fields',
        midImage: '/images/aqa_power_people/l12_s2_tolpuddle_tree.jpg',
        midSourceTag: 'TOLPUDDLE SYCAMORE · DORSET',
        midSourceMeta: 'CC BY-SA 2.0 · Dorset',
        midCaption: 'The ancient Tolpuddle sycamore tree where Dorset farmhands met peacefully to discuss fair wages.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'In 1834, six Tolpuddle farmhands led by George Loveless formed a peaceful union when wages fell to six shillings. <short pause> Judges used a 1797 naval law to exile them to Australia. Yet 100,000 London marchers and an 800,000-name petition forced pardons in 1836.',
      },
      {
        label: '8. Three Protest Strategies Compared',
        image: '/images/industrialisation_and_empire/museum_04_peterloo_earthenware_plaque_1819.jpg',
        caption: '1819 ceramic plaque inscribed “Manchester Massacre” and “Justice” commemorating Peterloo victims.',
        sourceTag: 'PETERLOO PLAQUE · 1819',
        sourceMeta: 'Museum Ceramic · CC BY-SA 4.0',
        compareImages: [
          {
            src: '/images/leader_of_the_luddites.jpg',
            label: '1811–16 LUDDITES',
            sub: 'Night raids met 12,000 troops',
            tone: 'red',
          },
          {
            src: '/images/peterloo_massacre_cruikshank.jpg',
            label: '1819 PETERLOO',
            sub: 'Women & rallies met sabres',
            tone: 'gold',
          },
          {
            src: '/images/ks3_ind/ind_l4_b4_tolpuddle_martyrs_march_1834.jpg',
            label: '1834–36 TOLPUDDLE',
            sub: 'Unions & petitions won pardons',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.16,
        originX: 50,
        originY: 50,
        text: 'Compare twenty-five years of working-class struggle. <short pause> Armed troops and gallows defeated Luddite and Captain Swing raids. Peterloo’s sabres shocked Britain, yet Tolpuddle’s peaceful national march proved united workers could bend Parliament.',
      },
      {
        label: '9. Pull Back: Solidarity Over Violence',
        image: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
        caption: 'From St Peter’s Field to Copenhagen Fields, ordinary Britons learned mass discipline could outlast repression.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Protest Legacy · 1836',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 46,
        isPullBack: true,
        text: 'Soldiers, Six Acts, and Australian prison ships crushed isolated riots quickly. <short pause> Yet George Loveless’s declaration—that unionists harmed no person or property—carried unstoppable moral power.',
      },
      {
        label: '10. Verdict: Onward to the Vote',
        image: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
        caption: 'Lessons learned at Peterloo and Tolpuddle fuelled the nationwide fight to reform Parliament.',
        sourceTag: 'VERDICT · NEXT STEP',
        sourceMeta: 'Winning the Vote',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 46,
        isPullBack: true,
        text: 'Tolpuddle’s 1836 pardon taught workers that lawful nationwide organisation could defeat bad laws. <short pause> Next, we enter Westminster to see how millions challenged empty rotten boroughs for the vote.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did masked Luddite weavers smash factory powerlooms between 1811 and 1816?',
        opts: [
          'They targeted owners cutting skilled weavers’ weekly wages from 25 shillings to 5 shillings while trade unions were banned',
          'They wanted King George III to send 12,000 soldiers to Spain',
          'They opposed coal-fired railway engines invented by George Stephenson',
        ],
        ans: 0,
        fb: 'Barred from forming legal unions, Luddite craftsmen broke only the frames of bosses who slashed traditional piece-rates.',
      },
      {
        q: '2. Why was the 1830 Winchester Special Assize viewed as shockingly harsh by rural families?',
        opts: [
          'Judges fined every farmer two shillings for owning iron threshing machines',
          'Although no landlord died in Captain Swing riots, courts hanged teenager Henry Cook and exiled over 400 workers to Australia',
          'Magistrates forced every Hampshire village to adopt the Six Acts',
        ],
        ans: 1,
        fb: 'Westminster met property damage and rick-burning with exemplary terror: three hundred trials, Henry Cook’s hanging, and Australian transportation.',
      },
      {
        q: '3. How did six peaceful Tolpuddle farmworkers win royal pardons in 1836?',
        opts: [
          'They escaped Portsmouth prison hulks by night and burned Dorchester barracks',
          'They paid Earl Grey ten pounds per acre under the Great Reform Act',
          'Trade unions organised 100,000 London marchers and an 800,000-signature petition that forced Westminster to back down',
        ],
        ans: 2,
        fb: 'Unlike machine-breaking, disciplined national solidarity—a massive march and 800,000-name petition—compelled the government to pardon the six martyrs.',
      },
    ],
  },

  // LESSON 5: Rotten Boroughs, Chartism & Winning the Vote (1800–1872)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Chartism & Winning the Vote',
    label: 'Rotten Boroughs, Chartism & Winning the Vote (1800–1872)',
    takeaway: 'Bristol riots and the Days of May forced the 1832 Great Reform Act, yet its £10 property bar sparked Chartist millions under Lovett, Newcastle women, and William Cuffay before Gladstone passed the 1872 Secret Ballot Act.',
    cover: {
      title: 'How Did Britain Move from Rotten Boroughs Toward Democracy?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did mass riots, gold runs, Chartist millions, and secret ballot boxes dismantle Britain’s rigged medieval voting map?',
      hookSub: 'Empty Old Sarum, Bristol’s Queen Square, the 1832 Great Betrayal, Chartist petitions, and the 1872 Pontefract ballot.',
      sourceLabel: 'Key Evidence',
      provenance: 'Sir George Hayter, The House of Commons, 1833: the newly reformed Commons chamber at Westminster',
      image: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Medieval Voting Map',
        date: '1800–1830',
        top: {
          kicker: 'ROTTEN BOROUGHS',
          num: 'Under 5% Voted',
          sub: 'Empty mounds like **Old Sarum** and **Newtown** still elected **two MPs** each',
          tone: 'red',
        },
        pill: 'SHUT OUT',
        bottom: {
          kicker: 'UNREPRESENTED CITIES',
          title: 'Zero MPs in Mill Hubs',
          sub: 'Booming **Manchester**, **Birmingham**, and **Leeds** had **no MPs** at Westminster',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Rotten Hill vs Cities',
        date: '1830–1831',
        top: {
          kicker: 'LANDLORD CONTROL',
          title: 'Rich Peers Bought Empty Seats',
          sub: 'Bribery on open wooden **hustings** guarded aristocratic **Commons control**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'PRESSURE BOILS OVER',
          title: 'Mill Bosses & Workers Allied',
          sub: 'Middle-class owners and working crowds both demanded **fair MPs**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Forcing the Lords to Yield',
        date: '1831–1832',
        kicker: 'CRISIS ON STREETS & BANKS',
        num: 'Days of May',
        sub: 'Tory Lords blocked **Earl Grey’s** bill until fear of revolution broke resistance',
        tone: 'red',
        actions: [
          {
            label: '1 · BRISTOL RIOTS (OCT 1831)',
            title: 'Queen Square in Flames',
            sub: 'Angry crowds burned the **Bishop’s Palace** and freed jailed reformers',
            tone: 'red',
          },
          {
            label: '2 · GOLD BANK RUN (MAY 1832)',
            title: '“Go for Gold” Posters',
            sub: '**Francis Place** sparked a bank panic alongside **William IV’s** peer threat',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Triumph or Betrayal?',
        date: 'June 1832–1833',
        top: {
          kicker: '1832 GREAT REFORM ACT',
          num: '56 Boroughs Cut',
          sub: 'Gave MPs to **Manchester** and **Leeds**; Commons later passed **1833 Abolition**',
          tone: 'green',
        },
        pill: 'YET',
        bottom: {
          kicker: 'THE “GREAT BETRAYAL”',
          title: '£10 Rule Shut Out Workers',
          sub: 'Factory masters won votes while **working-class labourers** stayed barred',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'The People’s Charter',
        date: '1838–1848',
        kicker: 'SIX POINTS & MASS PETITIONS',
        num: '3 Petitions',
        sub: '**William Lovett** wrote the **1838 Charter**, backed by diverse working Britons',
        tone: 'blue',
        bullets: [
          'Demanded **all-male votes**, **secret ballots**, **paid MPs**, equal seats',
          '**Newcastle women** joined Chartist unions for family survival',
          'Black London tailor **William Cuffay** led **1848 Kennington** rallies',
        ],
      },
      {
        type: 'pair',
        badge: 'Ending Voter Intimidation',
        date: '1872',
        top: {
          kicker: 'OPEN PUBLIC HUSTINGS',
          title: 'Landlords Watched Every Choice',
          sub: 'Shouting votes aloud risked **eviction** or losing **factory jobs**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'GLADSTONE’S 1872 BALLOT ACT',
          title: 'First Secret Box at Pontefract',
          sub: 'Voters marked private slips sealed behind **liquorice wax** in closed booths',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Steps to Democracy',
        date: '1831–1872',
        rows: [
          {
            kicker: '1 · 1832 REFORM CRACKED OLIGARCHY',
            title: 'Bristol, Gold Run & 56 Boroughs Cut',
            sub: '**Earl Grey** ended **Old Sarum**, yet £10 rules left workers angry',
            tone: 'gold',
          },
          {
            kicker: '2 · 1838–48 CHARTIST CAMPAIGN',
            title: 'William Lovett, Newcastle Women & Cuffay',
            sub: 'Three giant **petitions** kept **Six Points** alive despite MPs’ rejection',
            tone: 'blue',
          },
          {
            kicker: '3 · 1872 SECRET BALLOT ACT',
            title: 'Private Booths Ended Bullying',
            sub: '**Gladstone’s** reform at **Pontefract** fulfilled a vital Chartist goal',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1800–1872',
        cards: [
          {
            kicker: 'PRESSURE WON 1832',
            title: 'Crisis Broke Rotten Boroughs',
            sub: '**Bristol riots** and **Days of May** forced Lords to yield to **Grey’s** Bill',
            stat: '56 SCRAPPED',
            tone: 'gold',
          },
          {
            kicker: 'CHARTISM SHAPED BRITAIN',
            title: 'Five of Six Points Became Law',
            sub: 'Rejecting petitions could not stop **William Lovett**, **women**, and **Cuffay’s** vision',
            stat: '5 OF 6 WON',
            tone: 'blue',
          },
          {
            kicker: 'SECRET BALLOT & BEYOND',
            title: 'Free Choice Before 1928 Suffrage',
            sub: '**1872** protected voters, leaving **women’s equal vote** as the final step',
            stat: '1872 BALLOT',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: The Rigged Voting Chamber',
        image: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        caption: 'Sir George Hayter, The House of Commons, 1833: gentlemen MPs inside Westminster’s chamber.',
        sourceTag: 'WESTMINSTER · 1833',
        sourceMeta: 'National Portrait Gallery',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 56,
        text: 'Westminster, 1800 to 1872. Fewer than 5% of British adults could choose MPs in this chamber. How did reform transform Britain’s democracy?',
      },
      {
        label: '2. Gentleman Oligarchy & Old Rules',
        image: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        caption: 'Ranks of wealthy male MPs debating inside St Stephen’s Chapel after the 1832 Reform Act.',
        sourceTag: 'CROWDED BENCHES · 1833',
        sourceMeta: 'George Hayter Detail',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 60,
        text: 'Parliament still ran on a centuries-old map controlled by aristocratic landlords. Wealthy lords picked loyal MPs behind closed doors. <short pause> Meanwhile, huge factory cities built by miners and mill workers had zero voice inside Westminster.',
      },
      {
        label: '3. Old Sarum vs Unrepresented Cities',
        image: '/images/ks3_ind/ind_l5_card_old_sarum_constable.jpg',
        caption: 'John Constable and David Lucas, Old Sarum (1830s): an empty hilltop that still sent two MPs to Parliament.',
        sourceTag: 'ROTTEN BOROUGH · OLD SARUM',
        sourceMeta: 'Constable / Lucas Mezzotint',
        midImage: '/images/ks3_ind/ind_l5_s0_map_rotten_boroughs_1832.jpg',
        midSourceTag: 'PRE-1832 BOROUGH MAP',
        midSourceMeta: 'Oxford Atlas · 1902',
        midCaption: 'Map of England and Wales showing dozens of tiny southern rotten boroughs before 1832.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 52,
        originY: 64,
        text: 'Deserted sheep mounds held more power than factory cities. Empty Old Sarum in Wiltshire and Newtown on the Isle of Wight returned two MPs each. <short pause> Yet booming Manchester, Birmingham, and Leeds sent zero MPs to Westminster.',
      },
      {
        label: '4. Bristol in Flames & The Days of May',
        image: '/images/ks3_ind/ind_l5_b1_queen_square_riot_1831_engraving.jpg',
        caption: '19th-century wood engraving of cavalry charging crowds amidst burning buildings in Bristol’s Queen Square, 1831.',
        sourceTag: 'BRISTOL RIOTS · OCT 1831',
        sourceMeta: 'Queen Square Engraving',
        midImage: '/images/school_of_reform.jpg',
        midSourceTag: 'THE SCHOOL OF REFORM · 1831',
        midSourceMeta: 'Satirical Lithograph · 1831',
        midCaption: '1831 cartoon showing Whig Premier Earl Grey lecturing reluctant Tory peers to “Reform”.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 64,
        text: 'When Tory Lords blocked Whig Premier Earl Grey’s Reform Bill in 1831, Bristol crowds burned Queen Square. <short pause> In May 1832, Francis Place’s posters urged savers to drain gold from banks. Threatened with new Whig peers by William IV, Lords backed down.',
      },
      {
        label: '5. 1832 Reform Act & Empire Abolition',
        image: '/images/industrialisation_and_empire/museum_05_reform_bill_medal_1832_met.jpg',
        caption: 'Bronze 1832 Reform Bill medal bearing names of Earl Grey, Brougham, Althorp, and Russell.',
        sourceTag: 'REFORM BILL MEDAL · 1832',
        sourceMeta: 'Metropolitan Museum · CC0',
        midImage: '/images/industrialisation_and_empire/maps/ind_map_l5_rotten_boroughs_protest_reform_1819_1872.svg',
        midSourceTag: 'PROTEST & REFORM · ATLAS',
        midSourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midCaption: 'GIS map contrasting southern rotten boroughs against northern mill cities, Bristol, and Pontefract.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 54,
        text: 'Earl Grey’s 1832 Great Reform Act cut 56 rotten boroughs and gave MPs to Manchester and Leeds. That reformed Parliament also passed 1833 colonial slavery abolition. <short pause> Yet a £10 property rule barred working men, who called it the Great Betrayal.',
      },
      {
        label: '6. Chartism, Newcastle Women & William Cuffay',
        image: '/images/ks3_ind/ind_l5_s3_chartist_kennington_common_1848.jpg',
        caption: 'Historic 10 April 1848 daguerreotype capturing thousands of Chartists assembled at Kennington Common.',
        sourceTag: 'KENNINGTON COMMON · 1848',
        sourceMeta: 'Daguerreotype · Royal Collection',
        midImage: '/images/migrants_britain/cinema/mb_l10_tring_railway_navvies_1839.jpg',
        midSourceTag: 'WORKING-CLASS BUILDERS · 1839',
        midSourceMeta: 'Tring Railway Navvies Lithograph',
        midCaption: 'Working-class navvies excavating Britain’s rail network while denied any vote in Parliament.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 48,
        originY: 55,
        text: 'Shut out, cabinetmaker William Lovett wrote the 1838 People’s Charter demanding all-male votes and secret ballots. <short pause> Newcastle women backed Chartist unions, while Black London tailor William Cuffay—whose father was enslaved in St Kitts—helped lead 1848 rallies.',
      },
      {
        label: '7. Open Hustings vs 1872 Secret Ballot',
        image: '/images/ks3_ind/ind_l5_b4_hogarth_open_polling_hustings.jpg',
        caption: 'William Hogarth, The Polling (1758): open wooden hustings where landlords watched men declare votes aloud.',
        sourceTag: 'OPEN HUSTINGS · HOGARTH',
        sourceMeta: 'Yale Center · CC0',
        midImage: '/images/ks3_ind/ind_l5_s4_pontefract_secret_ballot_box_1872.jpg',
        midSourceTag: 'FIRST SECRET BALLOT · 1872',
        midSourceMeta: 'Pontefract Box · CC BY-SA 3.0',
        midCaption: 'Original locked wooden ballot box, wax seal stamp, and polling paper used at Pontefract in 1872.',
        graphicIdx: 5,
        scale: 1.26,
        driftScale: 1.14,
        originX: 34,
        originY: 56,
        text: 'Parliament rejected three giant Chartist petitions, and bosses still watched open hustings to evict bold voters. <short pause> In 1872, William Gladstone passed the Secret Ballot Act. Tested at Pontefract, voters marked paper slips privately behind liquorice wax seals.',
      },
      {
        label: '8. Three Forces Compared',
        image: '/images/masterpieces/turner_rain_steam_speed.jpg',
        caption: 'J.M.W. Turner, Rain, Steam, and Speed (1844): Britain’s industrial age speeding toward social change.',
        sourceTag: 'SYNTHESIS · 1831–72',
        sourceMeta: 'National Gallery · Public Domain',
        compareImages: [
          {
            src: '/images/ks3_ind/ind_l5_b1_queen_square_riot_1831_engraving.jpg',
            label: '1831–32 CRISIS',
            sub: 'Bristol & Days of May',
            tone: 'gold',
          },
          {
            src: '/images/ks3_ind/ind_l5_s3_chartist_kennington_common_1848.jpg',
            label: '1838–48 CHARTER',
            sub: 'William Lovett, women & Cuffay',
            tone: 'blue',
          },
          {
            src: '/images/ks3_ind/ind_l5_s4_pontefract_secret_ballot_box_1872.jpg',
            label: '1872 BALLOT',
            sub: 'Secret box at Pontefract',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.18,
        originX: 64,
        originY: 60,
        text: 'Compare Britain’s long road to democracy. <short pause> First, Bristol riots and gold bank runs broke Old Sarum’s grip in 1832. Next, Chartist millions kept six radical goals alive. Finally, the 1872 Secret Ballot protected ordinary voters from landlord bullying.',
      },
      {
        label: '9. Pull Back: Five Chartist Points Won',
        image: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        caption: 'Over decades, five of Chartism’s six points entered law and remade Westminster’s chamber.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Chartist Legacy',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 56,
        isPullBack: true,
        text: 'MPs laughed at Chartist petitions in 1848, even transporting leaders like William Cuffay. <short pause> Yet within a century, five of Chartism’s six demands became British law.',
      },
      {
        label: '10. Verdict: Democracy Still Unfinished',
        image: '/images/upgraded/ks3-empire-gw/ind_l5_banner_reformed_house_of_commons_1833.jpg',
        caption: 'Steam, factories, slums, and protest reshaped Britain from Old Sarum’s hills to modern democracy.',
        sourceTag: 'VERDICT · 1750–1872',
        sourceMeta: 'Toward Equal Suffrage',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 56,
        isPullBack: true,
        text: 'Between 1750 and 1872, coal, steam, and mass protest forged industrial Britain and cracked aristocratic rule. <short pause> Only equal votes for all women—campaigned for from Peterloo to Newcastle—remained for the coming century.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did angry working-class reformers call the 1832 Great Reform Act the “Great Betrayal”?',
        opts: [
          'It gave extra MPs to empty Old Sarum and Newtown instead of Manchester',
          'Although 56 rotten boroughs closed, a £10 property rule kept working-class labourers barred from voting',
          'It banned women from speaking at Kennington Common in 1848',
        ],
        ans: 1,
        fb: 'While factory masters gained the vote in 1832, working men who had marched and risked arrest remained shut out by the £10 rule.',
      },
      {
        q: '2. Who stood among the key voices driving the Chartist movement from 1838 to 1848?',
        opts: [
          'Earl Grey and the Duke of Wellington inside the House of Lords',
          'James Watt and Matthew Boulton at Birmingham’s Soho works',
          'William Lovett who drafted the Charter, Newcastle’s female unionists, and Black London tailor William Cuffay',
        ],
        ans: 2,
        fb: 'Chartism united skilled artisans like William Lovett, active women’s unions in Newcastle, and Black radical leader William Cuffay across Britain.',
      },
      {
        q: '3. How did William Gladstone’s 1872 Secret Ballot Act, tested at Pontefract, change election day?',
        opts: [
          'Private booths and sealed ballot boxes stopped landlords and bosses punishing voters who defied them',
          'It lowered the voting age to eighteen across every British coalfield',
          'It forced MPs to hold open voting rallies at Bristol’s Queen Square',
        ],
        ans: 0,
        fb: 'Ending open hustings meant ordinary workers could mark private ballot slips without risking eviction or dismissal.',
      },
    ],
  },
];

// =========================================================================
// AUTOMATED PRE-FLIGHT VERIFICATION GATE
// =========================================================================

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

  if (lessons.length !== 5) errors.push(`Expected 5 lessons, got ${lessons.length}`);

  lessons.forEach((l, lIdx) => {
    const currL = curriculum.lessons[lIdx];
    if (!currL || currL.id !== l.lessonId) errors.push(`${l.lessonId}: missing/mismatched curriculum lesson`);
    else if (currL.title !== l.label) errors.push(`${l.lessonId}: label "${l.label}" !== curriculum "${currL.title}"`);

    if (!Array.isArray(l.beats) || l.beats.length !== 10) errors.push(`${l.lessonId}: must have 10 beats`);
    if (!Array.isArray(l.quickCheck) || l.quickCheck.length !== 3) errors.push(`${l.lessonId}: must have 3 quickCheck MCQs`);

    const graphicNumsMap = new Map();
    (l.graphics || []).forEach((g, gIdx) => {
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
      graphicNumsMap.set(gIdx, { beatTexts: [], g });
    });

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
      else graphicNumsMap.get(b.graphicIdx)?.beatTexts.push(b.text.toLowerCase());

      if (STRICT_DEICTIC_RE.test(b.text)) errors.push(`${l.lessonId} b${bIdx}: deictic detected -> "${b.text}"`);
      if (/\bSource\s+[A-F]\b/i.test(b.text) || /\bSource\s+[A-F]\b/i.test(b.ttsText)) {
        errors.push(`${l.lessonId} b${bIdx}: spoken Source label`);
      }
      const bannedTermRe = new RegExp(`(?:${['meon', 'cross'].join('')}|gcse\\s*pod|teacher|mark\\s+scheme|syllabus)`, 'i');
      if (bannedTermRe.test(b.text)) {
        errors.push(`${l.lessonId} b${bIdx}: banned term in text`);
      }
      if (/\b\d+\b/.test(b.ttsText.replace(/<[^>]+>/g, ''))) {
        errors.push(`${l.lessonId} b${bIdx}: unexpanded digit in ttsText -> "${b.ttsText}"`);
      }

      for (const field of ['image', 'midImage']) {
        const p = b[field];
        if (!p) continue;
        lessonImgs.add(p);
        if (/\/ki_|_portrait\.jpg$/i.test(p) && !p.endsWith('captain_swing_portrait.jpg')) {
          errors.push(`${l.lessonId} b${bIdx}.${field} uses portrait: ${p}`);
        }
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
        b.compareImages.forEach((ci) => {
          const r = rightsMap.get(ci.src);
          if (!r || !(r.commercial_use_permitted === true || r.commercial_ok === true)) {
            errors.push(`${l.lessonId} b${bIdx} compareImage not commercial-cleared: ${ci.src}`);
          }
          if (!fs.existsSync(path.join(ROOT, 'public', ci.src))) {
            errors.push(`${l.lessonId} b${bIdx} compareImage missing on disk: ${ci.src}`);
          }
        });
      }
    });

    for (const [gIdx, entry] of graphicNumsMap.entries()) {
      const spokenJoined = entry.beatTexts.join(' ');
      const gStr = [entry.g.num, entry.g.top?.num, ...(entry.g.cards || []).map((c) => c.stat || '')].filter(Boolean).join(' ');
      const nums = gStr.match(/\b\d{1,3}(?:,\d{3})+\b/g) || [];
      for (const n of nums) {
        const bare = n.replace(/,/g, '');
        if (!spokenJoined.includes(n.toLowerCase()) && !spokenJoined.includes(bare)) {
          errors.push(`${l.lessonId}/g${gIdx}: visual figure "${n}" missing in spoken beat text`);
        }
      }
    }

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
    console.error('\n❌ Verification FAILED:\n  - ' + errors.join('\n  - '));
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
