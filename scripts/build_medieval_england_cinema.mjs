#!/usr/bin/env node
/**
 * scripts/build_medieval_england_cinema.mjs
 *
 * Authors `data/quick_story_cinema/medieval_england.json` (5 lessons / 50 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: Medieval England: 1066–1485 (`medieval_england`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on lesson_1..lesson_3 (lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on lesson_4..lesson_5 (lIdx 3..4)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Centres peasants, forced labourers, pilgrims, townsfolk & women alongside monarchs & barons
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'medieval_england';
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
  if (y === 1000) return 'one thousand';
  if (y === 1100) return 'eleven hundred';
  if (y === 1200) return 'twelve hundred';
  if (y === 1300) return 'thirteen hundred';
  if (y === 1400) return 'fourteen hundred';
  if (y === 1500) return 'fifteen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyMedievalEnglandPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs, popes & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bKing\s+Harold\s+II(['’]s)?\b/g, (_, p) => `King Harold the Second${p || ''}`)
    .replace(/\bHarold\s+II(['’]s)?\b/g, (_, p) => `Harold the Second${p || ''}`)
    .replace(/\bKing\s+William\s+I(['’]s)?\b/g, (_, p) => `King William the First${p || ''}`)
    .replace(/\bKing\s+Cnut\s+IV(['’]s)?\b/g, (_, p) => `King Kuh-noot the Fourth${p || ''}`)
    .replace(/\bCnut\s+IV(['’]s)?\b/g, (_, p) => `Kuh-noot the Fourth${p || ''}`)
    .replace(/\bKing\s+Henry\s+II(['’]s)?\b/g, (_, p) => `King Henry the Second${p || ''}`)
    .replace(/\bHenry\s+II(['’]s)?\b/g, (_, p) => `Henry the Second${p || ''}`)
    .replace(/\bKing\s+Henry\s+III(['’]s)?\b/g, (_, p) => `King Henry the Third${p || ''}`)
    .replace(/\bHenry\s+III(['’]s)?\b/g, (_, p) => `Henry the Third${p || ''}`)
    .replace(/\bKing\s+Henry\s+VIII(['’]s)?\b/g, (_, p) => `King Henry the Eighth${p || ''}`)
    .replace(/\bHenry\s+VIII(['’]s)?\b/g, (_, p) => `Henry the Eighth${p || ''}`)
    .replace(/\bKing\s+Philip\s+II(['’]s)?\b/g, (_, p) => `King Philip the Second${p || ''}`)
    .replace(/\bPhilip\s+II(['’]s)?\b/g, (_, p) => `Philip the Second${p || ''}`)
    .replace(/\bKing\s+Richard\s+II(['’]s)?\b/g, (_, p) => `King Richard the Second${p || ''}`)
    .replace(/\bRichard\s+II(['’]s)?\b/g, (_, p) => `Richard the Second${p || ''}`)
    .replace(/\bKing\s+Edward\s+III(['’]s)?\b/g, (_, p) => `King Edward the Third${p || ''}`)
    .replace(/\bEdward\s+III(['’]s)?\b/g, (_, p) => `Edward the Third${p || ''}`)
    .replace(/\bPope\s+Alexander\s+II(['’]s)?\b/g, (_, p) => `Pope Alexander the Second${p || ''}`)
    .replace(/\bPope\s+Alexander\s+III(['’]s)?\b/g, (_, p) => `Pope Alexander the Third${p || ''}`)
    .replace(/\bPope\s+Innocent\s+III(['’]s)?\b/g, (_, p) => `Pope Innocent the Third${p || ''}`);

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Currency, old pence & percentages
  s = s
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)d\b/g, (_, n) => `${numberToBritishWords(Number(n))} pence`)
    .replace(/\b(\d+)\s*[–-]\s*(\d+)%/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans, decades & possessive years (1000–1599)
  s = s
    .replace(/\b(1[0-5][0-9]{2})[–-](1[0-5][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-5][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1400s\b/g, 'fourteen hundreds')
    .replace(/\b(1[0-5][0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit medieval years (1000–1599)
  s = s.replace(/\b(1[0-5][0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Small standalone numerals (leave ordinal words alone)
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Consistent British pronunciation dictionary across all beats b0–b9
  const phonetics = [
    // 1066 & Anglo-Saxon / Norman terms
    [/\bHarald\s+Hardrada(['’]s)?\b/g, (_, p) => `Harald Har-drah-da${p || ''}`],
    [/\bHardrada(['’]s)?\b/g, (_, p) => `Har-drah-da${p || ''}`],
    [/\bHarold\s+Godwinson(['’]s)?\b/g, (_, p) => `Harold Godwinson${p || ''}`],
    [/\bGodwinson(['’]s)?\b/g, (_, p) => `Godwinson${p || ''}`],
    [/\bWitan\b/g, 'Wit-an'],
    [/\bhousecarls\b/gi, 'house-karls'],
    [/\bhousecarl\b/gi, 'house-karl'],
    [/\bfyrd\b/gi, 'feerd'],
    [/\bSenlac\b/g, 'Sen-lak'],
    [/\bPevensey\b/g, 'Pev-en-zee'],
    [/\bGytha(['’]s)?\b/g, (_, p) => `Ghee-tha${p || ''}`],
    [/\bBayeux\b/g, 'Bay-yuh'],

    // Castles, Harrying, Domesday & Feudalism
    [/\bDomesday\b/g, 'Dooms-day'],
    [/\bmotte-and-bailey\b/gi, 'mott-and-bay-lee'],
    [/\bmotte\b/gi, 'mott'],
    [/\bOrderic\s+Vitalis(['’]s)?\b/g, (_, p) => `Or-der-ik Vye-tah-lis${p || ''}`],
    [/\bthegns\b/gi, 'thayns'],
    [/\bthegn\b/gi, 'thayn'],
    [/\bFareham\b/g, 'Fair-am'],
    [/\bMeon\b/g, 'Mee-on'],
    [/\bCnut(['’]s)?\b/g, (_, p) => `Kuh-noot${p || ''}`],

    // Crown vs Church & Plantagenets
    [/\bPlantagenet\b/g, 'Plan-taj-e-net'],
    [/\bAngevin\b/g, 'An-juh-vin'],
    [/\bLimoges\b/g, 'Lee-mohzh'],
    [/\bchâsse\b/gi, 'shass'],

    // King John & Magna Carta
    [/\bChâteau\s+Gaillard\b/g, 'Sha-toh Gye-yar'],
    [/\bBouvines\b/g, 'Boo-veen'],
    [/\bPandulf\b/g, 'Pan-dulf'],
    [/\bscutage\b/gi, 'skyoo-tij'],
    [/\bMontfort\b/g, 'Mont-fort'],

    // Black Death, Hundred Years' War & Peasants' Revolt
    [/\bMelcombe\s+Regis\b/g, 'Mel-kum Ree-jis'],
    [/\bbuboes\b/gi, 'byoo-bohz'],
    [/\bvilleins\b/gi, 'vill-unz'],
    [/\bvillein\b/gi, 'vill-un'],
    [/\bCrécy\b/g, 'Kray-see'],
    [/\bCrecy\b/g, 'Kray-see'],
    [/\bAgincourt\b/g, 'Aj-in-kor'],
    [/\bBosworth\b/g, 'Boz-wurth'],
    [/\bWat\s+Tyler(['’]s)?\b/g, (_, p) => `Wot Tyler${p || ''}`],
    [/\bKnighton(['’]s)?\b/g, (_, p) => `Nigh-ton${p || ''}`],
    [/\bSumptuary\b/gi, 'sump-choo-a-ree'],
    [/\bTournai\b/g, 'Toor-nay'],
    [/\bGascony\b/g, 'Gas-kon-ee'],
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
      ttsText: applyMedievalEnglandPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Norman Conquest, Castles & Crown vs Church
  // =========================================================================

  // LESSON 1: 1066 & The Battle of Hastings
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: '1066 & Hastings',
    label: '1066 & The Battle of Hastings',
    takeaway: 'Victory at Stamford Bridge drained Harold’s army before a 250-mile forced march and Norman feigned retreats broke the shield wall at Hastings.',
    cover: {
      title: 'Why Did William Win the Battle of Hastings?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Duke William’s Norman invaders defeat King Harold’s English shield wall on 14 October 1066?',
      hookSub: 'Childless succession, Stamford Bridge, forced marches across England, and Norman feigned retreats at Senlac Hill.',
      sourceLabel: 'Key Evidence',
      provenance: 'Bayeux Tapestry Scene 50: scout alerting Duke William’s cavalry to King Harold’s English army · c. 1070s',
      image: '/images/upgraded/ks3-early/med_l1_banner_bayeux_scene50.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Succession Crisis',
        date: '5 Jan 1066',
        top: {
          kicker: 'NO DIRECT HEIR',
          title: 'Edward the Confessor Died',
          sub: 'Reigned **24 years**; buried inside **Westminster Abbey**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'WITAN ELECTS KING',
          title: 'Harold Godwinson Crowned',
          sub: 'Richest English earl became **King Harold II** at once',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'Three Claimants',
        date: 'Spring 1066',
        top: {
          kicker: 'NORMAN CLAIM',
          num: '1064 Relic Oath',
          sub: '**Duke William** claimed a **1051 promise** and held **papal support**',
          tone: 'red',
        },
        pill: 'VS',
        bottom: {
          kicker: 'NORSE CHALLENGE',
          title: 'Harald Hardrada of Norway',
          sub: 'Backed a rival **Norse pact** as **Halley’s Comet** crossed the sky',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Northern Invasion',
        date: '25 Sept 1066',
        kicker: 'STAMFORD BRIDGE',
        num: '300 Longships',
        sub: '**King Harold** dashed **190 miles north** in four days to smash **Hardrada**',
        tone: 'blue',
        actions: [
          {
            label: '1 · SURPRISE ASSAULT',
            title: 'Only 24 Ships Sailed Home',
            sub: '**Hardrada** fell with an arrow through the throat',
            tone: 'green',
          },
          {
            label: '2 · HEAVY PRICE PAID',
            title: 'Southern Coast Unguarded',
            sub: 'Best **housecarls** died miles from **Sussex shores**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Exhausted Army',
        date: 'Late Sept 1066',
        kicker: 'SECOND MARCH',
        num: '250 Miles South',
        sub: 'Winds brought **William** to **Pevensey Bay** while **Harold** marched south',
        tone: 'gold',
        bullets: [
          'Harvest **fyrd peasants** marched straight from village farms',
          'Exhausted troops reached **Sussex** without rest in **London**',
          'Many archers never arrived before **battle began**',
        ],
      },
      {
        type: 'clash',
        badge: 'Senlac Hill Ridge',
        date: '14 Oct 1066',
        top: {
          kicker: 'ENGLISH DEFENCE',
          num: '5-Hour Shield Wall',
          sub: '**Housecarls** and **fyrd** locked round shields uphill against **arrows**',
          tone: 'blue',
        },
        pill: 'BROKEN',
        bottom: {
          kicker: 'WILLIAM’S GAMBIT',
          title: 'Helmet Lifted & Feigned Retreats',
          sub: 'Fake Norman flights lured **Saxon soldiers** onto flat ground',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Causes of Defeat',
        date: 'Oct–Dec 1066',
        rows: [
          {
            kicker: '1 · TWO-FRONT EXHAUSTION',
            title: '190 + 250 Mile Forced Marches',
            sub: '**Stamford Bridge** drained **Harold’s** best fighters',
            tone: 'gold',
          },
          {
            kicker: '2 · TACTICAL DISCIPLINE',
            title: 'Feigned Retreats Broke the Line',
            sub: '**Norman cavalry** trapped defenders who chased downhill',
            tone: 'red',
          },
          {
            kicker: '3 · LEADERSHIP AT DUSK',
            title: 'William Rallied; Harold Fell',
            sub: 'King’s death shattered resistance before **Christmas coronation**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '25 Dec 1066',
        cards: [
          {
            kicker: 'TIRED DEFENDERS',
            title: 'Two Battles in Three Weeks',
            sub: 'Hardrada’s **northern invasion** wore out English ranks first',
            stat: '440 MILES',
            tone: 'gold',
          },
          {
            kicker: 'HORSEMAN TACTICS',
            title: 'Fake Flights Won the Ridge',
            sub: 'Cavalry **feigned retreats** cracked the five-hour **shield wall**',
            stat: 'LINE BROKEN',
            tone: 'red',
          },
          {
            kicker: 'CROWN CHANGES HANDS',
            title: 'Anglo-Saxon Rule Ended',
            sub: 'Crowned on **Christmas Day**, William faced two million restless subjects',
            stat: 'NEW DYNASTY',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: England in 1066',
        image: '/images/upgraded/ks3-early/med_l1_banner_bayeux_scene50.jpg',
        caption: 'Bayeux Tapestry Scene 50: riders and scouts exchanging battle news across Sussex before Hastings.',
        sourceTag: 'SUSSEX · 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        graphicIdx: 0,
        scale: 1,
        originX: 54,
        originY: 48,
        text: 'England, 1066. Rival invasions tore the kingdom apart in one dramatic year. How did Duke William of Normandy win the Battle of Hastings?',
      },
      {
        label: '2. Death of Edward & Witan Choice',
        image: '/images/upgraded/ks3-early/med_l1_banner_bayeux_scene50.jpg',
        caption: 'Mounted Norman knight gripping lance and kite shield as news of King Harold’s English force arrives.',
        sourceTag: 'SUCCESSION CRISIS · JAN 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        graphicIdx: 0,
        scale: 1.54,
        originX: 68,
        originY: 48,
        text: 'On 5 January 1066, King Edward the Confessor died after reigning for twenty-four years. He left no child. <short pause> England’s council of earls and bishops, the Witan, acted fast. They crowned wealthy Earl Harold Godwinson as King Harold II.',
      },
      {
        label: '3. Three Claimants & Sacred Oaths',
        image: '/images/medieval_england/plate_1_1_bayeux_edward_confessor.jpg',
        caption: 'King Edward the Confessor enthroned at Westminster speaking with Earl Harold before the 1066 crisis.',
        sourceTag: 'WESTMINSTER · 1064–66',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        midImage: '/images/medieval_england/source_a_bayeux_harold_oath.jpg',
        midSourceTag: 'SACRED RELIC OATH · 1064',
        midSourceMeta: 'Musée de la Tapisserie de Bayeux',
        midCaption: 'Bayeux Tapestry Scene 23: Harold swearing a solemn oath over two holy relic shrines before Duke William.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 62,
        originY: 44,
        text: 'Two foreign rivals soon challenged Harold. In Normandy, Duke William claimed Edward had promised him England in 1051. <short pause> He said Harold had sworn a 1064 oath on holy relics. In Norway, Viking king Harald Hardrada also claimed the throne.',
      },
      {
        label: '4. Stamford Bridge Victory (25 Sept)',
        image: '/images/medieval_england/maps/med7_map_l1_1066_invasions_stamford_hastings.svg',
        caption: 'Campaign map charting Hardrada’s 300-ship fleet, Harold’s marches north and south, and William’s Pevensey landing.',
        sourceTag: 'STAMFORD BRIDGE · 25 SEPT 1066',
        sourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midImage: '/images/medieval_england/source_c_harold_godwinson_penny.jpg',
        midSourceTag: 'SILVER PENNY · 1066',
        midSourceMeta: 'Portable Antiquities Scheme',
        midCaption: 'Silver penny of King Harold II minted at London in 1066 to pay English soldiers and taxes.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 52,
        originY: 40,
        text: 'Backed by Pope Alexander II’s banner, William built invasion ships. Meanwhile, Hardrada landed 300 longships in Yorkshire. <short pause> Harold rushed 190 miles north in four days. On 25 September 1066, he killed Hardrada, leaving just 24 ships for survivors.',
      },
      {
        label: '5. Pevensey & 250-Mile Forced March',
        image: '/images/ks3_med7/med7_l1_card_bayeux_norman_fleet_scene38.jpg',
        caption: 'Bayeux Tapestry Scene 38: Duke William’s ships packed with knights and warhorses crossing to Pevensey.',
        sourceTag: 'PEVENSEY BAY · SEPT 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 54,
        text: 'Victory north cost Harold his best troops while winds shifted south. Duke William landed unopposed at Pevensey Bay. <short pause> Harold force-marched 250 miles south without rest. Local fyrd peasants left autumn fields carrying spears and farm axes.',
      },
      {
        label: '6. The Shield Wall Holds Firm',
        image: '/images/ks3_med7/med7_l1_b3_bayeux_norman_cavalry_shield_wall.jpg',
        caption: 'Bayeux Tapestry Scene 52: Norman horsemen charging uphill against locked Saxon shields and heavy battleaxes.',
        sourceTag: 'SENLAC HILL · 14 OCT 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        graphicIdx: 4,
        scale: 1.26,
        driftScale: 1.14,
        originX: 28,
        originY: 48,
        text: 'On 14 October 1066, Harold locked a dense shield wall atop Senlac Hill near Hastings. <short pause> Full-time housecarls swung heavy axes beside part-time peasant levies. For five fierce hours, overlapping wooden shields threw back uphill knights and rainfalls of arrows.',
      },
      {
        label: '7. Helmet Lifted & Feigned Retreats',
        image: '/images/medieval_england/source_d_bayeux_william_unmasks.jpg',
        caption: 'Bayeux Tapestry Scene 55: Duke William tipping back his helmet on horseback to rally panicking Norman knights.',
        sourceTag: 'FEIGNED RETREAT · 14 OCT 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        midImage: '/images/ks3_med7/med7_l1_s4_bayeux_harold_death_scene57.jpg',
        midSourceTag: 'KING HAROLD FALLS · SCENE 57',
        midSourceMeta: 'Musée de la Tapisserie de Bayeux',
        midCaption: 'Bayeux Tapestry Scene 57: death of King Harold beside English soldiers as dusk fell over Senlac Hill.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 24,
        originY: 42,
        text: 'Panic spread below the hill when rumours claimed William was dead. The duke tipped back his helmet to rally his men. <short pause> Seeing Saxons chase retreating riders, he ordered feigned retreats. Trapped on flat ground, defenders broke and Harold fell.',
      },
      {
        label: '8. Three Reasons Compared',
        image: '/images/ks3_med7/med7_l1_b4_battle_abbey_gatehouse_hastings.jpg',
        caption: 'Stone gatehouse of Battle Abbey built atop Senlac Hill to mark William’s decisive 1066 conquest.',
        sourceTag: 'BATTLE ABBEY · SENLAC HILL',
        sourceMeta: 'Battle Abbey · East Sussex',
        compareImages: [
          {
            src: '/images/medieval_england/maps/med7_map_l1_1066_invasions_stamford_hastings.svg',
            label: '440 MILES MARCHED',
            sub: 'Stamford drained troops',
            tone: 'gold',
          },
          {
            src: '/images/ks3_med7/med7_l1_b3_bayeux_norman_cavalry_shield_wall.jpg',
            label: '5-HOUR SHIELD WALL',
            sub: 'Housecarls & fyrd held',
            tone: 'blue',
          },
          {
            src: '/images/medieval_england/source_d_bayeux_william_unmasks.jpg',
            label: 'FEIGNED RETREAT',
            sub: 'William rallied knights',
            tone: 'red',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 48,
        originY: 36,
        text: 'Compare three causes behind Norman victory. <short pause> Forced marches to Stamford Bridge and back drained Harold’s army. Disciplined feigned retreats then shattered the shield wall. At dusk, Harold’s death ended English resistance while his mother Gytha begged for his body.',
      },
      {
        label: '9. Pull Back: Cost of Conquest',
        image: '/images/upgraded/ks3-early/med_l1_banner_bayeux_scene50.jpg',
        caption: 'Norman horsemen rode from Senlac Hill toward Westminster after shattering England’s royal army.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        graphicIdx: 6,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Exhausting northern battles, clever Norman tactics, and William’s cool leadership decided Hastings. <short pause> Ten weeks later, the victorious duke was crowned King of England in Westminster Abbey on Christmas Day 1066.',
      },
      {
        label: '10. Verdict: Ten Thousand Over Two Million',
        image: '/images/upgraded/ks3-early/med_l1_banner_bayeux_scene50.jpg',
        caption: 'One battle won the throne, yet controlling a vast hostile kingdom posed a far harsher challenge.',
        sourceTag: 'VERDICT · NEXT CHALLENGE',
        sourceMeta: 'Normans Face Rebellion',
        graphicIdx: 6,
        scale: 1,
        originX: 54,
        originY: 48,
        isPullBack: true,
        text: 'Harold’s exhausted troops fell short against fresh Norman horsemen. Yet winning one hilltop left William’s tiny army facing two million angry English people. <short pause> Next, we see how castles, terror, and parchment locked England down.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did King Harold II arrive at Hastings with a tired and depleted army on 14 October 1066?',
        opts: [
          'He had just fought Harald Hardrada at Stamford Bridge and force-marched 250 miles south without resting',
          'Pope Alexander II ordered English housecarls to leave their weapons in London',
          'His fleet sank in the English Channel while sailing toward Normandy',
        ],
        ans: 0,
        fb: 'Fighting a brutal battle in Yorkshire and rushing 250 miles south left Harold’s best fighters dead or exhausted.',
      },
      {
        q: '2. How did Duke William finally break the Anglo-Saxon shield wall on Senlac Hill?',
        opts: [
          'He waited three weeks until snow buried the ridge',
          'He rallied panicking troops and used feigned retreats to lure defenders downhill onto flat ground',
          'He bribed the fyrd militia with silver pennies during the midday break',
        ],
        ans: 1,
        fb: 'Pretending to flee tempted eager defenders off the steep slope so Norman horsemen could surround and cut them down.',
      },
      {
        q: '3. Which Anglo-Saxon council elected Earl Harold Godwinson after Edward the Confessor died childless?',
        opts: [
          'The House of Commons',
          'The Normandy Baronial Court',
          'The Witan',
        ],
        ans: 2,
        fb: 'In Anglo-Saxon England, the Witan of earls and bishops chose the strongest candidate when a king died without a direct heir.',
      },
    ],
  },

  // LESSON 2: Castles, Terror & The Domesday Book (1066–1086)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Castles, Terror & Domesday',
    label: 'Castles, Terror & The Domesday Book (1066–1086)',
    takeaway: 'Rapid timber castles, the 1069–70 Harrying of the North, stone keeps like Portchester, and the 1086 Domesday Book let 10,000 Normans rule two million English people.',
    cover: {
      title: 'How Did 10,000 Normans Control Two Million Anglo-Saxons?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did fewer than 10,000 Norman conquerors hold down a hostile population of two million English people?',
      hookSub: 'Five hundred rapid timber forts, scorched earth in Yorkshire, Portchester stone keeps, and the 1086 Domesday survey.',
      sourceLabel: 'Key Evidence',
      provenance: 'The White Tower along the River Thames in London, begun by William the Conqueror · c. 1078',
      image: '/images/upgraded/ks3-early/med_l2_banner_white_tower_thames.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'Castle Blitz',
        date: '1066–1068',
        kicker: 'OCCUPATION STRATEGY',
        num: '500+ Forts',
        sub: 'Fewer than **10,000 Normans** forced English villagers to dig **motte-and-bailey** forts',
        tone: 'gold',
        actions: [
          {
            label: '1 · THE STEEP MOTTE',
            title: '10m Mound & Timber Tower',
            sub: 'Built in **8 to 14 days** overlooking key roads and rivers',
            tone: 'gold',
          },
          {
            label: '2 · THE BAILEY YARD',
            title: 'Sheltered Cavalry & Stores',
            sub: 'Mounted **knights** rode out fast to crush nearby rebellions',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Northern Terror',
        date: 'Winter 1069–70',
        kicker: 'HARRYING OF THE NORTH',
        num: '100,000 Starved',
        sub: 'After rebels killed **York’s garrison**, **William** ordered **scorched-earth famine**',
        tone: 'red',
        bullets: [
          'Soldiers burned **barns, crops, and villages** across Yorkshire',
          'Killed **cattle**, smashed wooden ploughs, and **salted soil**',
          'Chronicler **Orderic Vitalis** mourned over **100,000** starved civilians',
        ],
      },
      {
        type: 'pair',
        badge: 'Permanent Dominance',
        date: '1070–1100',
        top: {
          kicker: 'WOODEN WEAKNESS',
          title: 'Timber Rotted & Burned Easily',
          sub: 'Damp English rain and **rebel fire** threatened early wooden forts',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'PORTCHESTER & YORK',
          title: 'Giant Limestone Keeps',
          sub: '**Four-storey Portchester** inside Roman walls guarded **Normandy ships**',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'The Great Audit',
        date: 'Christmas 1085–86',
        top: {
          kicker: 'VIKING INVASION FEAR',
          num: 'Domesday Book',
          sub: '**King Cnut IV** threatened invasion; clerks checked **every shire** under oath',
          tone: 'blue',
        },
        pill: 'EFFECT',
        bottom: {
          kicker: 'ZERO HIDDEN WEALTH',
          title: 'Not One Ox or Pig Missed',
          sub: 'Survey named after **God’s Judgement Day** boosted **royal tax**',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'Feudal Revolution',
        date: 'By 1086',
        top: {
          kicker: 'DISPOSSESSED ENGLISH',
          title: '80% of Farmland Seized',
          sub: '**Anglo-Saxon thegns** and female holders like **Asa of Yorkshire** lost estates',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'FEUDAL PYRAMID',
          title: '200 Norman Tenants-in-Chief',
          sub: 'Lords owed **knights** while **villagers** worked manors like **Fareham**',
          tone: 'indigo',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Pillars of Rule',
        date: '1066–1086',
        rows: [
          {
            kicker: '1 · SWORD & STONE',
            title: '500+ Forts & Stone Keeps',
            sub: '**Motte-and-bailey** hubs and **Portchester** policed every shire',
            tone: 'blue',
          },
          {
            kicker: '2 · WINTER FAMINE',
            title: 'Harrying Crushed Yorkshire',
            sub: '**100,000 deaths** ended northern rebellions for generations',
            tone: 'red',
          },
          {
            kicker: '3 · PARCHMENT & LAND',
            title: 'Domesday Book & Feudal System',
            sub: '**200 Norman barons** controlled taxes and village mills',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1086',
        cards: [
          {
            kicker: 'MILITARY NETWORK',
            title: 'Castles Multiplied Tiny Numbers',
            sub: 'Stone keeps let **10,000 Normans** dominate **two million** subjects',
            stat: '500+ FORTS',
            tone: 'blue',
          },
          {
            kicker: 'RUTHLESS DETERRENT',
            title: 'Fear Stopped Open Revolt',
            sub: 'Yorkshire’s **deliberate famine** warned rebels of total ruin',
            stat: '100,000 DEAD',
            tone: 'red',
          },
          {
            kicker: 'LEGAL TAKEOVER',
            title: 'Domesday Sealed Land Theft',
            sub: 'Barons held **over 80%** of English farms under feudal oaths',
            stat: '200 BARONS',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Rule by a Tiny Minority',
        image: '/images/upgraded/ks3-early/med_l2_banner_white_tower_thames.jpg',
        caption: 'The White Tower rising beside the River Thames in London to overawe England’s capital.',
        sourceTag: 'LONDON · 1066–86',
        sourceMeta: 'Tower of London · White Tower',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 40,
        text: 'England, 1066 to 1086. Fewer than 10,000 Normans stood amid two million hostile Anglo-Saxons. How did castles, terror, and the Domesday Book keep control?',
      },
      {
        label: '2. Over 500 Timber Castles Built',
        image: '/images/upgraded/ks3-early/med_l2_banner_white_tower_thames.jpg',
        caption: 'Norman stone walls and corner turrets dominating London’s busy river trade and streets.',
        sourceTag: 'ROYAL STRONGHOLD · THAMES',
        sourceMeta: 'Tower of London · White Tower',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 36,
        text: 'William needed fast military bases across conquered towns. Using forced Saxon labour, Normans threw up over 500 timber motte-and-bailey castles. <short pause> Built in eight to fourteen days, a ten-metre earthen mound and fenced yard sheltered horsemen ready to ride.',
      },
      {
        label: '3. Forced Diggers & Earthworks',
        image: '/images/ks3_med7/med7_l2_b0_bayeux_hastings_motte_scene45.jpg',
        caption: 'Bayeux Tapestry Scene 45: English villagers forced with shovels and pickaxes to raise William’s fort at Hastings.',
        sourceTag: 'HASTINGS MOTTE · OCT 1066',
        sourceMeta: 'Musée de la Tapisserie de Bayeux',
        midImage: '/images/ks3_med7/med7_l2_s1_berkhamsted_motte_bailey_plan.jpg',
        midSourceTag: 'BERKHAMSTED EARTHWORK PLAN',
        midSourceMeta: 'British Library Collection',
        midCaption: 'Archaeological plan of Berkhamsted Castle showing the steep motte mound, inner bailey, and water-filled moat.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.14,
        originX: 66,
        originY: 50,
        text: 'Ordinary villagers swung pickaxes to dig their own cages, like Berkhamsted’s deep moat and steep mound. <short pause> Timber towers watched every bridge and market. Still, wooden fences could not stop fierce defiance everywhere, especially far north in Yorkshire.',
      },
      {
        label: '4. The Harrying of the North (1069–70)',
        image: '/images/medieval_england/maps/med7_map_l2_norman_conquest_harrying_domesday_1066_86.svg',
        caption: 'Map tracing the 1069–70 Harrying of the North between the Humber and Tees alongside castle networks.',
        sourceTag: 'YORKSHIRE · 1069–70',
        sourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midImage: '/images/medieval_england/source_c_peterborough_chronicle.jpg',
        midSourceTag: 'PETERBOROUGH CHRONICLE',
        midSourceMeta: 'Bodleian Library MS Laud Misc 636',
        midCaption: 'English monastic chronicle condemning William’s castle-building, heavy taxes, and merciless rule over poor folk.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 52,
        originY: 36,
        text: 'In 1069, English rebels and Danish allies seized York and slaughtered its garrison. William marched north in winter and ordered scorched-earth terror. <short pause> Soldiers burned barns, smashed ploughs, and salted fields. Monk Orderic Vitalis wrote that 100,000 starved.',
      },
      {
        label: '5. Stone Keeps & Portchester Castle',
        image: '/images/upgraded/ks3-early/med_l2_b2_portchester_keep.jpg',
        caption: 'Four-storey limestone Great Keep built inside Portchester’s third-century Roman shore-fort walls in Hampshire.',
        sourceTag: 'PORTCHESTER KEEP · HAMPSHIRE',
        sourceMeta: 'Portchester Castle · Hampshire',
        midImage: '/images/ks3_med7/med7_l2_card_cliffords_tower_york_motte.jpg',
        midSourceTag: 'CLIFFORD’S TOWER · YORK',
        midSourceMeta: 'York Castle Motte',
        midCaption: 'Limestone stone keep crowning the steep earth mound at York to replace burnt timber towers.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 46,
        originY: 44,
        text: 'Timber rotted in English rain and burned under rebel torches. Between 1070 and 1100, Normans raised fireproof stone keeps. <short pause> At Portchester Castle, masons built a four-storey limestone keep inside old Roman walls, guarding warship routes straight from Normandy.',
      },
      {
        label: '6. The 1086 Domesday Book Audit',
        image: '/images/medieval_england/source_b_great_domesday_book.jpg',
        caption: 'Great Domesday Book folio recording manor values, peasants, woodland pigs, and mills for royal tax.',
        sourceTag: 'DOMESDAY FOLIO · 1086',
        sourceMeta: 'The National Archives · Kew',
        midImage: '/images/ks3_med7/med7_l2_b3_domesday_chest_national_archives.jpg',
        midSourceTag: 'IRON-BOUND CHEST · KEW',
        midSourceMeta: 'The National Archives · Kew',
        midCaption: 'Triple-locked iron-bound wooden Domesday Chest crafted to guard England’s tax and treasury records.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 48,
        originY: 44,
        text: 'At Christmas 1085 in Gloucester, King Cnut IV’s Viking threat forced William to raise cash fast. Royal inspectors questioned village juries under oath. <short pause> Clerks missed not one ox or pig. Completed in 1086, people called it the Domesday Book.',
      },
      {
        label: '7. Feudal Land Theft & Village Life',
        image: '/images/medieval_england/tres_riches_heures_ox_plough_f3v.jpg',
        caption: 'Medieval farmworker driving oxen before a wheeled plough across manorial strips beneath his lord’s estate.',
        sourceTag: 'FEUDAL VILLAGE LABOUR',
        sourceMeta: 'Musée Condé · Très Riches Heures',
        midImage: '/images/medieval_england/luttrell_psalter_watermill_detail_f181r.jpg',
        midSourceTag: 'MANORIAL WATERMILL · LUTTRELL PSALTER',
        midSourceMeta: 'British Library Add MS 42130',
        midCaption: 'Fourteenth-century Luttrell Psalter detail showing a manorial watermill where villagers ground grain for fees.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 66,
        text: 'Domesday proved England’s land had changed hands. Over eighty per cent passed from English thegns to roughly 200 Norman barons owing knights. <short pause> Even Yorkshire landowner Asa lost estates to a baron, while Fareham villagers ground grain at Norman watermills.',
      },
      {
        label: '8. Sword, Famine & Parchment',
        image: '/images/medieval_england/source_e_william_conqueror_seal.jpg',
        caption: 'Double-sided Great Seal of William the Conqueror showing the armoured knight and enthroned royal lawgiver.',
        sourceTag: 'GREAT SEAL OF WILLIAM I',
        sourceMeta: 'Eleventh-Century Royal Chancery',
        compareImages: [
          {
            src: '/images/ks3_med7/med7_l2_b0_bayeux_hastings_motte_scene45.jpg',
            label: '500+ CASTLES',
            sub: 'Forts & Portchester keep',
            tone: 'blue',
          },
          {
            src: '/images/medieval_england/maps/med7_map_l2_norman_conquest_harrying_domesday_1066_86.svg',
            label: '1069–70 TERROR',
            sub: '100,000 starved north',
            tone: 'red',
          },
          {
            src: '/images/medieval_england/source_b_great_domesday_book.jpg',
            label: '1086 DOMESDAY',
            sub: '200 barons & feudal tax',
            tone: 'gold',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'Three forces bound England under Norman rule. <short pause> Over 500 rapid castles and stone keeps policed towns and harbours. Winter famine broke northern rebels in Yorkshire. Then the Domesday Book locked feudal taxes and Norman landownership in place.',
      },
      {
        label: '9. Pull Back: A Remade Realm',
        image: '/images/upgraded/ks3-early/med_l2_banner_white_tower_thames.jpg',
        caption: 'Twenty years after Hastings, stone keeps and parchment laws had permanently reshaped English society.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Tower of London · White Tower',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 40,
        isPullBack: true,
        text: 'Twenty years after Hastings, sword, stone, and parchment kept two million Anglo-Saxons in check. <short pause> Village families worked strips for French-speaking lords beneath towering castle walls.',
      },
      {
        label: '10. Verdict: Crown vs Church Next',
        image: '/images/upgraded/ks3-early/med_l2_banner_white_tower_thames.jpg',
        caption: 'Norman kings commanded barons and castles, yet an independent Catholic Church would soon test royal authority.',
        sourceTag: 'VERDICT · CHURCH CHALLENGE',
        sourceMeta: 'From Conquest to Plantagenets',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 40,
        isPullBack: true,
        text: 'Castles, 100,000 starved in Yorkshire, and Domesday tax rolls let 10,000 Normans rule England. <short pause> Yet one rival still stood outside royal control: the Catholic Church. Next, King Henry II clashes with Archbishop Thomas Becket.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Norman builders replace wooden motte-and-bailey towers with stone keeps like Portchester Castle after 1070?',
        opts: [
          'Timber rotted in damp English rain and burned easily during rebel attacks',
          'Stone was cheaper than local woodland and could be dug in eight days',
          'King William banned oak chopping across all southern forests',
        ],
        ans: 0,
        fb: 'Wooden fences burned in rebellions and rotted quickly, whereas thick limestone keeps projected permanent Norman power.',
      },
      {
        q: '2. What triggered King William to commission the Domesday Book survey at Christmas 1085?',
        opts: [
          'He wanted to return eighty percent of farmland to Anglo-Saxon thegns',
          'A threatened Danish Viking invasion meant he needed exact tax records on every manor',
          'Orderic Vitalis asked the king for a population census of London',
        ],
        ans: 1,
        fb: 'Alarmed by King Cnut IV’s threatened invasion, William needed accurate wealth audits to pay mercenary armies.',
      },
      {
        q: '3. What happened during the 1069–1070 Harrying of the North across Yorkshire?',
        opts: [
          'William offered double wages and free land to northern rebels',
          'Danish ships captured London’s White Tower before winter snows',
          'Norman troops burned villages, killed cattle, and salted fields, starving over 100,000 civilians',
        ],
        ans: 2,
        fb: 'After rebels killed York’s Norman garrison, William’s scorched-earth campaign created deliberate famine to crush northern defiance.',
      },
    ],
  },

  // LESSON 3: Crown vs Church: Henry II & Thomas Becket (1154–1174)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Crown vs Church: Becket',
    label: 'Crown vs Church: Henry II & Thomas Becket (1154–1174)',
    takeaway: 'Becket’s shift from loyal Chancellor to fierce defender of Church courts over criminous clerks led to his 1170 murder and Henry II’s 1174 barefoot penance.',
    cover: {
      title: 'Why Did Henry II’s Feud with Becket End in Murder?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the closest friendship in England spiral into an archbishop’s murder inside Canterbury Cathedral?',
      hookSub: 'From silk-robed Chancellor to lice-ridden hairshirt, Clarendon 1164, French exile, and barefoot royal penance.',
      sourceLabel: 'Key Evidence',
      provenance: 'Canterbury Cathedral towers rising above the medieval pilgrimage city in Kent',
      image: '/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Unexpected Turn',
        date: '1154–1162',
        top: {
          kicker: 'ROYAL CHANCELLOR (1154)',
          title: 'Henry II’s Closest Friend',
          sub: '**Thomas Becket** wore silk, hunted, and enforced **royal taxes**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'ARCHBISHOP (JUNE 1162)',
          title: 'Quit Royal Post at Once',
          sub: 'Wore a **goat hairshirt** and washed **13 paupers’ feet** daily',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Clarendon Clash',
        date: 'Jan 1164',
        top: {
          kicker: 'ROYAL JUSTICE',
          num: 'Criminous Clerks',
          sub: '**Henry II** demanded **royal hanging** for violent priests',
          tone: 'red',
        },
        pill: 'VS',
        bottom: {
          kicker: 'CANON LAW',
          title: 'Benefit of Clergy',
          sub: 'Literate clerks read a **Latin psalm** to face gentle **Church courts**',
          tone: 'indigo',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Six Years in Exile',
        date: '1164–1170',
        kicker: 'STALEMATE IN FRANCE',
        num: 'Excommunicated',
        sub: '**Becket** fled to **Pope Alexander III**, then cursed **royal bishops** in 1170',
        tone: 'gold',
        actions: [
          {
            label: '1 · PAPAL PROTECTION',
            title: 'Six Years Across the Channel',
            sub: '**Henry II** exiled **Becket’s kin** while the Pope shielded him',
            tone: 'blue',
          },
          {
            label: '2 · DECEMBER 1170 RETURN',
            title: 'Bishops Cut From Church',
            sub: '**Henry’s** Christmas rage asked who would rid him of **traitors**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Altar Assassination',
        date: '29 Dec 1170',
        kicker: 'CANTERBURY CATHEDRAL',
        num: '4 Norman Knights',
        sub: 'At twilight, royal knights hacked **Becket** down beside **St Benedict’s altar**',
        tone: 'red',
        bullets: [
          'Monk **Edward Grim** raised his arm to shield **Becket’s head**',
          'Sick **pilgrims** soon reported **miracles** at his tomb',
          'Pope **canonised** Saint Thomas just **three years** later',
        ],
      },
      {
        type: 'pair',
        badge: 'Royal Surrender',
        date: 'July 1174',
        top: {
          kicker: 'FEARING PAPAL INTERDICT',
          title: 'Henry Walked Barefoot in Wool',
          sub: 'Knelt at **Canterbury** as **80 monks** whipped his bare back',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'FOUR CENTURIES INTACT',
          title: 'Church Courts Kept Immunity',
          sub: '**Canon Law** guarded clergy until **King Henry VIII’s** reign',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Escalation Steps',
        date: '1162–1174',
        rows: [
          {
            kicker: '1 · JUNE 1162 SHOCK',
            title: 'Friend Became Church Champion',
            sub: '**Becket** placed **God and Pope** ahead of **Henry II**',
            tone: 'gold',
          },
          {
            kicker: '2 · JAN 1164 CLARENDON',
            title: 'Battle Over Criminous Clerks',
            sub: '**Canon Law** vs royal courts drove six years of exile',
            tone: 'blue',
          },
          {
            kicker: '3 · DEC 1170 & JULY 1174',
            title: 'Murder Forced Royal Penance',
            sub: 'Four knights’ swords turned **Becket** into a **martyr-saint**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1174',
        cards: [
          {
            kicker: 'BROKEN GAMBLE',
            title: 'Henry Misjudged His Friend',
            sub: 'Making his **Chancellor** archbishop created his fiercest rival',
            stat: '1162 SPLIT',
            tone: 'gold',
          },
          {
            kicker: 'DUAL LEGAL POWER',
            title: 'Two Courts Could Not Mix',
            sub: '**Benefit of Clergy** clashed head-on with **Angevin royal justice**',
            stat: 'CANON LAW',
            tone: 'blue',
          },
          {
            kicker: 'TRIUMPH IN DEATH',
            title: 'Martyrdom Defeated the King',
            sub: '**80 whipping monks** proved **Rome’s spiritual power** outranked steel',
            stat: '400 YEARS',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Crown vs Church',
        image: '/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg',
        caption: 'The soaring limestone towers of Canterbury Cathedral in Kent.',
        sourceTag: 'CANTERBURY · 1154–74',
        sourceMeta: 'Canterbury Cathedral · Kent',
        graphicIdx: 0,
        scale: 1,
        originX: 44,
        originY: 48,
        text: 'England, 1154 to 1174. King Henry II made his best friend Thomas Becket Archbishop of Canterbury. Why did their friendship end in cathedral murder?',
      },
      {
        label: '2. Worldly Chancellor Turned Monk',
        image: '/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg',
        caption: 'Canterbury’s grand church precinct where Archbishop Becket turned dramatically from court luxury to austere prayer.',
        sourceTag: 'CANTERBURY ARCHBISHOPRIC · 1162',
        sourceMeta: 'Canterbury Cathedral · Kent',
        graphicIdx: 0,
        scale: 1.54,
        originX: 42,
        originY: 48,
        text: 'In 1154, young Plantagenet ruler Henry II named merchant’s son Thomas Becket as Lord Chancellor. Becket wore fine silk and hunted beside the king. <short pause> In June 1162, Henry made him Archbishop of Canterbury, expecting an easy puppet to obey royal orders.',
      },
      {
        label: '3. Hairshirt & Thirteen Paupers',
        image: '/images/upgraded/ks3-early/med_l3_banner_canterbury_cathedral.jpg',
        caption: 'Cold stone cloisters at Canterbury Cathedral where Becket washed the feet of thirteen paupers every dawn.',
        sourceTag: 'CLOISTER DEVOTION · 1162',
        sourceMeta: 'Canterbury Cathedral Cloisters',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'Becket stunned the court by resigning his Chancellorship at once. He threw off royal silk and wore a lice-ridden goat hairshirt underneath his robes. <short pause> Every dawn inside Canterbury’s cold cloisters, he washed thirteen beggars’ feet, placing the Pope above the king.',
      },
      {
        label: '4. Clarendon & Criminous Clerks',
        image: '/images/medieval_england/source_c_becket_excommunicates_kings.jpg',
        caption: 'The Becket Leaves: Archbishop Thomas confronting rival royal officials and holding open Church authority.',
        sourceTag: 'CLARENDON · JAN 1164',
        sourceMeta: 'British Library Loan MS 88',
        midImage: '/images/ks3_med7/med7_l3_b0_henry_ii_and_becket_leaves.jpg',
        midSourceTag: 'FLIGHT FROM COURT · 1164',
        midSourceMeta: 'British Library Loan MS 88',
        midCaption: 'The Becket Leaves: armed royal soldiers pursue Becket while ordinary poor folk plead for his blessing.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 34,
        originY: 48,
        text: 'Their quarrel exploded over Church courts run by Canon Law. Claiming Benefit of Clergy, literate churchmen escaped royal hanging simply by reading one Latin psalm. <short pause> In January 1164, Henry’s Constitutions of Clarendon demanded royal trials. Becket refused to seal them.',
      },
      {
        label: '5. Exile in France & 1170 Curse',
        image: '/images/upgraded/ks3-early/med_l3_b1_becket_leaves_pope.jpg',
        caption: 'The Becket Leaves: Pope Alexander III embracing exiled Archbishop Becket on horseback in France.',
        sourceTag: 'PAPAL SUPPORT · 1164–70',
        sourceMeta: 'British Library Loan MS 88',
        midImage: '/images/medieval_england/source_a_henry_exiles_becket_kin.jpg',
        midSourceTag: 'EXILE OF BECKET’S KIN',
        midSourceMeta: 'British Library Loan MS 88',
        midCaption: 'The Becket Leaves: King Henry II ordering Becket’s relatives into exile while the archbishop lies sick.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 44,
        text: 'Fleeing to France for six years, Becket won protection from Pope Alexander III while Henry banished his relatives. <short pause> Returning in December 1170, Becket excommunicated bishops who backed Henry. At Normandy, Henry raged: what traitors have I nourished in my household?',
      },
      {
        label: '6. Twilight Murder at the Altar',
        image: '/images/medieval_england/source_b_becket_murder_cathedral.jpg',
        caption: 'Harley MS 5102 illumination: four armed knights striking kneeling Becket as monk Edward Grim raises the cross.',
        sourceTag: '29 DECEMBER 1170 · HARLEY MS 5102',
        sourceMeta: 'British Library Harley MS 5102',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 46,
        originY: 56,
        text: 'Four knights took that angry outburst as an order. On 29 December 1170, they burst into Canterbury Cathedral at twilight. <short pause> Beside St Benedict’s altar, monk Edward Grim raised his arm in vain. Flashing swords hacked Archbishop Becket dead across stone.',
      },
      {
        label: '7. Miracles & Barefoot Penance',
        image: '/images/medieval_england/plate_3_2_henry_ii_penance_becket.jpg',
        caption: 'King Henry II kneeling barefoot in rough wool at Becket’s shrine to be scourged by Canterbury monks.',
        sourceTag: 'ROYAL PENANCE · JULY 1174',
        sourceMeta: 'Canterbury Shrine Engraving · 1864',
        midImage: '/images/ks3_med7/med7_l3_b3_becket_limoges_reliquary_chasse.jpg',
        midSourceTag: 'BECKET RELIQUARY CHÂSSE',
        midSourceMeta: 'Victoria and Albert Museum',
        midCaption: 'Twelfth-century Limoges enamel reliquary box depicting Becket’s murder below and angels receiving his soul above.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 56,
        text: 'Christian Europe gasped in horror. Sick pilgrims and beggars reported healing miracles, and Rome canonised Becket in three years. <short pause> Facing rebellions, barefoot Henry walked through Canterbury in July 1174 and let 80 monks whip his back.',
      },
      {
        label: '8. Pilgrims & Three Turning Points',
        image: '/images/medieval_england/source_d_becket_pilgrim_badge.jpg',
        caption: 'Fourteenth-century lead-alloy Canterbury pilgrim badge depicting Saint Thomas’s arched shrine.',
        sourceTag: 'PILGRIM SOUVENIR · CANTERBURY',
        sourceMeta: 'Metropolitan Museum of Art',
        compareImages: [
          {
            src: '/images/medieval_england/source_c_becket_excommunicates_kings.jpg',
            label: '1164 CLARENDON',
            sub: 'Canon Law vs Crown',
            tone: 'blue',
          },
          {
            src: '/images/medieval_england/source_b_becket_murder_cathedral.jpg',
            label: '29 DEC 1170',
            sub: 'Four knights at altar',
            tone: 'red',
          },
          {
            src: '/images/medieval_england/plate_3_2_henry_ii_penance_becket.jpg',
            label: 'JULY 1174 PENANCE',
            sub: '80 monks whip Henry',
            tone: 'gold',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'Three steps explain how a royal friend beat the Crown. <short pause> Becket’s 1162 change ignited Clarendon’s clash over Church courts. Four knights then turned resistance into martyrdom. Finally, barefoot penance saved Henry’s throne while ordinary pilgrims bought Canterbury badges.',
      },
      {
        label: '9. Pull Back: Church Courts Endure',
        image: '/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg',
        caption: 'Canterbury became one of Europe’s greatest pilgrimage shrines while Benefit of Clergy survived for centuries.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Canterbury Cathedral · Kent',
        graphicIdx: 6,
        scale: 1,
        originX: 44,
        originY: 48,
        isPullBack: true,
        text: 'Henry kept his crown only by yielding over criminous clerks. <short pause> Benefit of Clergy and independent Church courts survived across England for nearly four hundred years until King Henry VIII’s reign.',
      },
      {
        label: '10. Verdict: Rome Limits Another King',
        image: '/images/ks3_med7/med7_l3_card_canterbury_cathedral_towers.jpg',
        caption: 'Even an energetic Plantagenet king could not bend the medieval Catholic Church by rage alone.',
        sourceTag: 'VERDICT · NEXT KING TESTED',
        sourceMeta: 'Plantagenet Power Limits',
        graphicIdx: 6,
        scale: 1,
        originX: 44,
        originY: 48,
        isPullBack: true,
        text: 'Henry misjudged Becket, clashed over Canon Law, and lost to the horror of his own knights’ blades. <short pause> Decades later, Henry’s youngest son John picked a fresh fight with both Pope and barons.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did King Henry II clash with Archbishop Thomas Becket at Clarendon in January 1164?',
        opts: [
          'Henry wanted defrocked criminous clerks tried in royal courts instead of lenient Church courts',
          'Becket refused to send knights to fight in Normandy',
          'Henry demanded to pull down Canterbury Cathedral’s towers',
        ],
        ans: 0,
        fb: 'Under Canon Law and Benefit of Clergy, literate churchmen escaped royal hanging by reading a Latin psalm.',
      },
      {
        q: '2. How did Becket’s daily habits change immediately after becoming Archbishop in June 1162?',
        opts: [
          'He kept his royal Chancellor robes and hunted every day',
          'He resigned as Chancellor, wore a lice-ridden goat hairshirt, and washed 13 beggars’ feet',
          'He moved the cathedral permanently to London’s White Tower',
        ],
        ans: 1,
        fb: 'Becket switched from lavish court luxury to strict monastic austerity, declaring supreme loyalty to God and the Pope.',
      },
      {
        q: '3. What did King Henry II do in July 1174 to regain papal support after Becket’s murder?',
        opts: [
          'He ordered Canterbury Cathedral locked for five years',
          'He signed Magna Carta at Runnymede',
          'He walked barefoot through Canterbury and let 80 monks whip him at Becket’s shrine',
        ],
        ans: 2,
        fb: 'Facing rebellion and an interdict threat, Henry submitted to public penance and left Church court privileges intact.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..4) — Magna Carta & Black Death / Peasants' Revolt
  // =========================================================================

  // LESSON 4: King John & Magna Carta (1199–1225)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'King John & Magna Carta',
    label: 'King John & Magna Carta (1199–1225)',
    takeaway: 'Losing Normandy, a five-year Papal Interdict, crushing defeat at Bouvines, and greedy scutage taxes forced King John to seal Magna Carta at Runnymede in June 1215.',
    cover: {
      title: 'Why Did Barons Force King John to Seal Magna Carta?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did French defeat, locked parish churches, and baronial rebellion put even the King of England under the law?',
      hookSub: 'Loss of Normandy, the 1208 Papal Interdict, Bouvines, 63 clauses at Runnymede, and Clause 39.',
      sourceLabel: 'Key Evidence',
      provenance: 'James Doyle, King John granting Magna Carta surrounded by armed barons at Runnymede · 1864',
      image: '/images/ks3_med7/med7_l4_b3_king_john_magna_carta_runnymede_1215.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Humiliation in France',
        date: '1199–1204',
        top: {
          kicker: 'CHÂTEAU GAILLARD FALLS (1204)',
          title: '“John Softsword” Lost Normandy',
          sub: '**King Philip II** took **Normandy**; English barons lost **French lands**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'TEN YEARS OF EXTORTION',
          title: 'Heavy Fines & Inheritance Fees',
          sub: '**John** squeezed nobles for cash to rebuild a **war chest**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Quarrel With Rome',
        date: '1208–1213',
        kicker: 'PAPAL INTERDICT',
        num: '£100,000 Seized',
        sub: 'John rejected **Stephen Langton**; **Pope Innocent III** locked churches for **five years**',
        tone: 'indigo',
        actions: [
          {
            label: '1 · FIVE SILENT YEARS',
            title: 'Dead Buried in Ditches',
            sub: 'Bells stopped across parishes; John kept **£100,000** in Church wealth',
            tone: 'red',
          },
          {
            label: '2 · MAY 1213 SURRENDER',
            title: '1,000 Marks Yearly Tribute',
            sub: 'Fearing **French invasion**, John gave his crown to **Pandulf**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Collapse & Revolt',
        date: '1214–May 1215',
        top: {
          kicker: 'BATTLE OF BOUVINES (JULY 1214)',
          num: 'Scutage Taxes',
          sub: '**Philip II** crushed John’s allies, yet John demanded **shield money**',
          tone: 'red',
        },
        pill: 'SO',
        bottom: {
          kicker: 'BARONS STRIKE BACK',
          title: 'Fitzwalter Seized London',
          sub: 'Northern and eastern lords broke **loyalty oaths** in **May 1215**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'The Great Charter',
        date: '15 June 1215',
        kicker: 'RUNNYMEDE MEADOW',
        num: '63 Clauses',
        sub: 'Cornered beside the **Thames**, **King John** sealed **Magna Carta**',
        tone: 'gold',
        bullets: [
          '**Clause 39**: no free man jailed without **lawful trial** by equals',
          '**Clause 7**: protected **wealthy widows** from forced remarriage',
          'Unfree **peasant serfs** still gained few direct protections',
        ],
      },
      {
        type: 'pair',
        badge: 'War & Survival',
        date: '1215–1225',
        top: {
          kicker: 'FIRST BARONS’ WAR',
          title: 'Pope Voided Deal; Louis Invaded',
          sub: 'John undermined **Rochester** and lost baggage before dying in **Oct 1216**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'WILLIAM MARSHAL REISSUE',
          title: 'Law Above the King',
          sub: 'Reissued for **Henry III** in **1216** and **1225** to win peace',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Forces Behind 1215',
        date: '1204–1216',
        rows: [
          {
            kicker: '1 · FRENCH DEFEATS',
            title: 'Normandy (1204) & Bouvines (1214)',
            sub: 'Lost lands and **scutage demands** turned barons into rebels',
            tone: 'red',
          },
          {
            kicker: '2 · CLASH WITH ROME',
            title: '1208 Interdict & 1213 Humiliation',
            sub: 'Five years of **locked churches** shattered royal prestige',
            tone: 'indigo',
          },
          {
            kicker: '3 · RUNNYMEDE CHARTER',
            title: '63 Clauses & Rule of Law',
            sub: '**Clause 39** and **1225 reissues** bound future kings',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1225',
        cards: [
          {
            kicker: 'GREEDY WAR FAILURE',
            title: 'Tax Without Victory Failed',
            sub: 'Squeezing **scutage** after **Normandy** and **Bouvines** united rebels',
            stat: 'LONDON LOST',
            tone: 'red',
          },
          {
            kicker: 'BARONS FIRST, LAW LATER',
            title: 'Elite Truce Became Bedrock',
            sub: 'Written for **barons and widows**, yet **Clause 39** outlived 1215',
            stat: 'CLAUSE 39',
            tone: 'gold',
          },
          {
            kicker: 'LASTING LIMIT',
            title: 'Even Monarchs Obey Law',
            sub: '**William Marshal’s** reissues turned failed peace into **English law**',
            stat: 'RULE OF LAW',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Runnymede, 1215',
        image: '/images/ks3_med7/med7_l4_b3_king_john_magna_carta_runnymede_1215.jpg',
        caption: 'Armed rebel barons and Archbishop Stephen Langton facing seated King John at Runnymede in June 1215.',
        sourceTag: 'RUNNYMEDE · 15 JUNE 1215',
        sourceMeta: 'James Doyle · A Chronicle of England',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 54,
        text: 'England, 1199 to 1225. Surrounded by armed barons beside the River Thames, King John sealed Magna Carta. Why had his own lords risen in war?',
      },
      {
        label: '2. Barons’ Patience Snaps',
        image: '/images/ks3_med7/med7_l4_b3_king_john_magna_carta_runnymede_1215.jpg',
        caption: 'Chainmail-clad barons clutching heraldic shields across the charter table at Runnymede.',
        sourceTag: 'ARMED BARONS · RUNNYMEDE',
        sourceMeta: 'James Doyle · A Chronicle of England',
        graphicIdx: 0,
        scale: 1.54,
        originX: 26,
        originY: 52,
        text: 'King John took the throne from his warrior brother Richard the Lionheart in 1199. <short pause> Suspicious and greedy, John squeezed unfair fines from nobles, widows, and towns. Within sixteen years, armed lords stood ready to tear up royal tyranny.',
      },
      {
        label: '3. “Softsword” Loses Normandy (1204)',
        image: '/images/ks3_med7/med7_l4_b0_chateau_gaillard_normandy_1204.jpg',
        caption: 'Hilltop ruins of Château Gaillard overlooking the River Seine, captured by King Philip II of France in 1204.',
        sourceTag: 'NORMANDY LOST · 1204',
        sourceMeta: 'Château Gaillard · Normandy',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.14,
        originX: 44,
        originY: 26,
        text: 'Disaster struck in March 1204. King Philip II of France stormed Château Gaillard and conquered Normandy. <short pause> English barons lost proud French estates and mocked John as Softsword. Obsessed with revenge, John drained England with harsh feudal taxes.',
      },
      {
        label: '4. Locked Churches & Interdict (1208–13)',
        image: '/images/medieval_church_interior.jpg',
        caption: 'Doom painting inside a medieval English parish church, reminding villagers of judgement and the power of Church rites.',
        sourceTag: 'PAPAL INTERDICT · 1208–13',
        sourceMeta: 'St Thomas’s Church · Salisbury',
        midImage: '/images/ks3_med7/med7_l4_b1_king_john_crown_pandulf_1213.jpg',
        midSourceTag: 'CROWN SURRENDERED · MAY 1213',
        midSourceMeta: 'John Foxe Woodcut · 1563',
        midCaption: '1563 woodcut showing King John kneeling to hand his crown to papal legate Pandulf in May 1213.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 34,
        text: 'Next, John rejected Stephen Langton as Archbishop. Pope Innocent III locked English churches in 1208. <short pause> For five years bells stopped, and families buried dead relatives in ditches. John seized £100,000 before bowing in 1213, paying 1,000 marks yearly.',
      },
      {
        label: '5. Bouvines & Scutage Revolt (1214–15)',
        image: '/images/ks3_med7/med7_l4_b2_battle_of_bouvines_1214.jpg',
        caption: 'Horace Vernet’s painting of French triumph at the Battle of Bouvines on 27 July 1214.',
        sourceTag: 'BOUVINES · 27 JULY 1214',
        sourceMeta: 'Palace of Versailles',
        midImage: '/images/medieval_england/museum_02_exchequer_tally_sticks.jpg',
        midSourceTag: 'EXCHEQUER TALLY STICKS',
        midSourceMeta: 'Medieval Royal Tax Records',
        midCaption: 'Notched medieval wooden Exchequer tally sticks used by royal clerks to track unpaid fines and taxes.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 56,
        originY: 46,
        text: 'In July 1214, French knights smashed John’s allies at Bouvines in Flanders. Returning broke, John still demanded heavy scutage shield money. <short pause> Furious lords led by Robert Fitzwalter renounced their oaths. Rebel barons marched into London in May 1215.',
      },
      {
        label: '6. Magna Carta & Clause 39 (15 June)',
        image: '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg',
        caption: 'Original 1215 sheepskin parchment exemplar of Magna Carta preserved at the British Library.',
        sourceTag: 'MAGNA CARTA · 15 JUNE 1215',
        sourceMeta: 'British Library Cotton MS Augustus II.106',
        midImage: '/images/medieval_england/source_d_king_john_great_seal.jpg',
        midSourceTag: 'GREAT SEAL OF KING JOHN',
        midSourceMeta: 'British Library Archives',
        midCaption: 'Wax Great Seal of King John appended to the barons’ demands in June 1215.',
        graphicIdx: 3,
        scale: 1.26,
        driftScale: 1.13,
        originX: 50,
        originY: 52,
        text: 'Cornered at Runnymede on 15 June 1215, John sealed the 63 clauses of Magna Carta. Clause 7 shielded rich widows from forced marriage. <short pause> Famous Clause 39 barred royal jail without lawful trial. Yet unfree village serfs gained few direct rights.',
      },
      {
        label: '7. Rochester, Civil War & Reissue',
        image: '/images/ks3_med7/med7_l4_s4_rochester_castle_keep_ruins.jpg',
        caption: 'Rochester Castle Keep in Kent, undermined by King John’s siege miners during civil war in autumn 1215.',
        sourceTag: 'ROCHESTER SIEGE · AUTUMN 1215',
        sourceMeta: 'Rochester Castle · Kent',
        midImage: '/images/ks3_med7/med7_l4_b4_dover_castle_barons_war_1216.jpg',
        midSourceTag: 'DOVER CASTLE · 1216 SIEGE',
        midSourceMeta: 'Dover Castle · Kent',
        midCaption: 'Great Tower Keep of Dover Castle, defended against French Prince Louis during the 1216 First Barons’ War.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 46,
        text: 'Peace collapsed within ten weeks when Pope Innocent III annulled Magna Carta. Rebels invited French Prince Louis to invade. <short pause> John undermined Rochester Castle, lost treasure in the Wash, and died in 1216. Wise regent William Marshal reissued the charter.',
      },
      {
        label: '8. Three Reasons & Rule of Law',
        image: '/images/medieval_england/plate_4_2_king_john_runnymede.jpg',
        caption: 'Nineteenth-century engraving of rebel barons presenting Magna Carta to King John inside his Runnymede tent.',
        sourceTag: 'CHARTER NEGOTIATION · 1215',
        sourceMeta: 'Runnymede Water-Meadow',
        compareImages: [
          {
            src: '/images/ks3_med7/med7_l4_b1_king_john_crown_pandulf_1213.jpg',
            label: '1208–13 INTERDICT',
            sub: 'Churches locked; £100,000',
            tone: 'indigo',
          },
          {
            src: '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg',
            label: '15 JUNE 1215',
            sub: '63 rules & Clause 39',
            tone: 'gold',
          },
          {
            src: '/images/ks3_med7/med7_l4_s4_rochester_castle_keep_ruins.jpg',
            label: '1215–16 WAR',
            sub: 'Reissued under Henry III',
            tone: 'red',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 46,
        originY: 40,
        text: 'Weigh three steps behind Magna Carta. <short pause> Losing Normandy and Bouvines stripped John’s cash and prestige. Five years under Papal Interdict deepened anger across villages and towns. Finally, armed revolt and William Marshal’s 1216 and 1225 reissues saved the charter.',
      },
      {
        label: '9. Pull Back: Truce Into Law',
        image: '/images/ks3_med7/med7_l4_b3_king_john_magna_carta_runnymede_1215.jpg',
        caption: 'What began as a baronial power truce grew into a cornerstone of English constitutional law.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'James Doyle · A Chronicle of England',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Magna Carta began as a selfish barons’ truce, not democracy for ordinary villagers. <short pause> Yet reissuing it for nine-year-old Henry III proved no English king could jail free people or tax without consent.',
      },
      {
        label: '10. Verdict: To Plague & Revolt',
        image: '/images/ks3_med7/med7_l4_b3_king_john_magna_carta_runnymede_1215.jpg',
        caption: 'Barons curbed royal power in 1215, yet ordinary peasant labourers would soon make their own bid for freedom.',
        sourceTag: 'VERDICT · PEASANTS NEXT',
        sourceMeta: 'Rule of Law · 1225',
        graphicIdx: 6,
        scale: 1,
        originX: 52,
        originY: 54,
        isPullBack: true,
        text: 'Normandy, Bouvines, and ruthless scutage cornered King John, establishing the rule of law above the Crown. <short pause> A century later, catastrophic plague gave England’s ordinary workers the power to shake feudal rule themselves.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did rebellious barons nickname King John “John Softsword” after 1204?',
        opts: [
          'He lost ancestral Normandy to King Philip II of France while still demanding heavy feudal taxes',
          'He abolished knight service and melted royal swords into ploughs',
          'He signed Magna Carta without fighting at Runnymede',
        ],
        ans: 0,
        fb: 'Losing Normandy cost English barons their French lands while John kept squeezing them to fund failed wars.',
      },
      {
        q: '2. What core legal principle did Clause 39 of Magna Carta establish on 15 June 1215?',
        opts: [
          'Every parish church must reopen immediately',
          'No free man could be imprisoned or stripped of property without lawful judgement or the law of the land',
          'Peasant serfs were freed from all manorial labour duties',
        ],
        ans: 1,
        fb: 'Clause 39 restricted arbitrary royal arrest for free men, placing even the king beneath the law of the land.',
      },
      {
        q: '3. Why did Magna Carta survive after Pope Innocent III annulled it and civil war broke out in 1215?',
        opts: [
          'King John defeated Prince Louis at Dover and reissued the charter himself',
          'French knights brought copies back from Flanders after Bouvines',
          'John died in October 1216 and regent William Marshal reissued the charter for young Henry III',
        ],
        ans: 2,
        fb: 'Reissuing the charter in 1216 and 1225 won rebel barons back to Henry III and turned a failed treaty into lasting law.',
      },
    ],
  },

  // LESSON 5: The Black Death & The Peasants’ Revolt (1348–1381)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Black Death & 1381 Revolt',
    label: 'The Black Death & The Peasants’ Revolt (1348–1381)',
    takeaway: 'Killing 35–50% of England made workers scarce; when Parliament froze wages and charged flat 12-pence Poll Taxes, 30,000 rebels marched on London in 1381 and serfdom faded.',
    cover: {
      title: 'How Did the Black Death Spark the 1381 Peasants’ Revolt?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a deadly 1348 plague ship turn obedient farmworkers into 30,000 armed rebels marching into London?',
      hookSub: 'Melcombe Regis, labour shortages, the 1351 Statute of Labourers, 12-pence Poll Taxes, John Ball, and Wat Tyler.',
      sourceLabel: 'Key Evidence',
      provenance: 'Froissart’s Chroniques: John Ball preaching on horseback to Wat Tyler and rebels at Blackheath · c. 1470s',
      image: '/images/medieval_england/source_c_john_ball_preaching.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'Black Death Strikes',
        date: 'June 1348–50',
        kicker: 'MELCOMBE REGIS TO ALL ENGLAND',
        num: '35–50% Dead',
        sub: 'Rats and fleas brought plague from **Gascony**; victims died in **three to five days**',
        tone: 'red',
        actions: [
          {
            label: '1 · SYMPTOMS & SPEED',
            title: 'Black Buboes & High Fever',
            sub: 'Spilt rapidly along **trade roads**, ports, and quiet manor farms',
            tone: 'red',
          },
          {
            label: '2 · EMPTY VILLAGES',
            title: 'Nearly Half England Died',
            sub: 'Mass burial trenches filled churchyards; **wheat rotted** unharvested',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Wage Battle',
        date: '1349–1363',
        top: {
          kicker: 'SCARCE SURVIVORS',
          num: '8d–12d Daily Pay',
          sub: 'Chronicles noted harvesters demanded **double wages** and left harsh lords',
          tone: 'green',
        },
        pill: 'BACKLASH',
        bottom: {
          kicker: 'PARLIAMENT STRIKES BACK',
          title: '1351 Statute & 1363 Dress Law',
          sub: 'Froze pay at **1346 rates**, risked branding **“F”**, and banned **fine cloth**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'The Breaking Point',
        date: '1377–May 1381',
        top: {
          kicker: 'HUNDRED YEARS’ WAR DEBT',
          title: 'Three Flat 12-Pence Poll Taxes',
          sub: 'Every adult over **15** paid **12 pence**, rich duke or poor farmhand',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: '30 MAY 1381 · BRENTWOOD',
          title: 'Villagers Attacked John Bampton',
          sub: 'Essex families chased tax men out with **bows and pitchforks**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Rebels Take London',
        date: 'June 1381',
        kicker: 'WAT TYLER & JOHN BALL',
        num: '30,000 Rebels',
        sub: 'Kent and Essex labourers marched on **London**, burning **tax rolls**',
        tone: 'blue',
        bullets: [
          'Preacher **John Ball** asked who was gentleman when **Adam delved**',
          'Rebels stormed the **Tower of London** and killed hated **royal ministers**',
          'Demanded ending **serfdom** and lowering **manorial rents**',
        ],
      },
      {
        type: 'clash',
        badge: 'Smithfield Showdown',
        date: '15 June 1381',
        top: {
          kicker: 'BOY KING & DAGGER',
          num: 'Wat Tyler Killed',
          sub: 'Mayor **William Walworth** stabbed **Tyler** before **14-year-old Richard II**',
          tone: 'red',
        },
        pill: 'AFTER',
        bottom: {
          kicker: 'BROKEN PROMISES, LASTING SHIFT',
          title: 'Poll Tax Died & Serfdom Faded',
          sub: 'King hanged leaders, yet scarce labour freed **peasants** over the **1400s**',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Plague to Rebellion',
        date: '1348–1381',
        rows: [
          {
            kicker: '1 · 1348–50 MORTALITY',
            title: '35–50% Died; Workers Scarce',
            sub: 'Surviving **villeins** saw their worth soar on empty farms',
            tone: 'red',
          },
          {
            kicker: '2 · 1351–81 REPRESSION',
            title: 'Wage Freeze & 12d Poll Tax',
            sub: 'Statute of **1351** and **1381** head tax fuelled boiling anger',
            tone: 'gold',
          },
          {
            kicker: '3 · JUNE 1381 UPRISING',
            title: '30,000 Marched to Smithfield',
            sub: '**Wat Tyler** died, yet **Poll Taxes** ended and **serfdom** withered',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1381–1450',
        cards: [
          {
            kicker: 'DEMOGRAPHIC SHOCK',
            title: 'Plague Shifted Bargaining Power',
            sub: 'Half of **England’s** workers gone meant lords needed **farmhands** badly',
            stat: '35–50% LOST',
            tone: 'red',
          },
          {
            kicker: 'UNFAIR LAWS',
            title: 'Wage Caps & Poll Tax Lit Revolt',
            sub: 'Charging **12 pence** per poor adult sparked **30,000** to rise',
            stat: '12D POLL TAX',
            tone: 'gold',
          },
          {
            kicker: 'LONG-TERM VICTORY',
            title: 'Serfdom Slowly Withered Away',
            sub: 'Short-term defeat ended **Poll Taxes** and freed villages in the **1400s**',
            stat: 'SERFDOM FADED',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Blackheath & London, 1381',
        image: '/images/medieval_england/source_c_john_ball_preaching.jpg',
        caption: 'Froissart’s Chroniques: John Ball preaching from horseback to Wat Tyler and armed peasant rebels.',
        sourceTag: 'BLACKHEATH · JUNE 1381',
        sourceMeta: 'British Library Royal MS 18 E I',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 56,
        text: 'England, 1348 to 1381. Thirty thousand labourers and craftworkers marched into London behind Wat Tyler. How did the Black Death spark the Peasants’ Revolt?',
      },
      {
        label: '2. Preacher & Rebels on the Road',
        image: '/images/medieval_england/source_c_john_ball_preaching.jpg',
        caption: 'Rebel leader Wat Tyler in red tunic listening beside armed villagers as priest John Ball preaches equality.',
        sourceTag: 'PEASANT REBEL RANKS · 1381',
        sourceMeta: 'British Library Royal MS 18 E I',
        graphicIdx: 0,
        scale: 1.54,
        originX: 48,
        originY: 52,
        text: 'Behind every banner marched ordinary shepherds, blacksmiths, and village women demanding freedom from harsh landlords. <short pause> That explosion grew straight out of a terrifying catastrophe thirty-three years earlier when a merchant ship reached Dorset.',
      },
      {
        label: '3. Plague Ships at Melcombe Regis',
        image: '/images/medieval_england/maps/med7_map_l5_black_death_peasants_revolt_1348_81.svg',
        caption: 'Map tracing 1348 plague sea lanes into Melcombe Regis and zoomed 1381 rebel marches toward London.',
        sourceTag: 'MELCOMBE REGIS · JUNE 1348',
        sourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midImage: '/images/upgraded/ks3-early/med_l5_s0_omne_bonum_plague_folio.jpg',
        midSourceTag: 'OMNE BONUM MANUSCRIPT · c. 1365',
        midSourceMeta: 'British Library Royal MS 6 E VI',
        midCaption: 'Fourteenth-century English manuscript illumination depicting plague sufferers marked with sores seeking spiritual care.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.13,
        originX: 28,
        originY: 50,
        text: 'In June 1348, a ship from Gascony docked at Melcombe Regis in Dorset carrying plague-infected rats and fleas. <short pause> Victims burned with fever and black buboes in armpits and groins. Most sufferers died in three to five days as plague raced along roads.',
      },
      {
        label: '4. Mass Graves & Scarce Workers',
        image: '/images/ks3_med7/med7_l5_b1_tournai_black_death_coffins_1349.jpg',
        caption: 'Citizens of Tournai carrying wooden coffins and digging mass plague burial trenches in 1349.',
        sourceTag: 'MASS BURIALS · 1349',
        sourceMeta: 'Bibliothèque royale de Belgique MS 13076',
        midImage: '/images/upgraded/ks3-early/med_l5_banner_danse_macabre.jpg',
        midSourceTag: 'DANSE MACABRE · 15TH CENTURY',
        midSourceMeta: 'Medieval Church Wall Fresco',
        midCaption: 'Fifteenth-century Dance of Death mural depicting skeletons leading rich nobles and poor workers alike.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 46,
        text: 'By 1350, the Black Death had killed 35–50% of England. Golden wheat rotted unharvested in empty fields. <short pause> Surviving bonded villeins gained sudden power. Henry Knighton noted harvesters demanded 8d or 12d daily, double pay, or walked off manors.',
      },
      {
        label: '5. Frozen Wages & Sumptuary Laws',
        image: '/images/medieval_england/tres_riches_heures_peasant_hearth_f2v.jpg',
        caption: 'Peasant family warming beside a timber hearth while winter sheep shelter inside the snowy farmstead.',
        sourceTag: 'WINTER MANOR LIFE · 1351–63',
        sourceMeta: 'Musée Condé · Très Riches Heures',
        midImage: '/images/medieval_england/museum_05_poulaine_shoe.jpg',
        midSourceTag: 'MEDIEVAL POULAINE SHOE',
        midSourceMeta: 'Museum Collection · Leather Artefact',
        midCaption: 'Long pointed leather poulaine shoe showing luxury fashions that 1363 Sumptuary Laws tried to forbid commoners from wearing.',
        graphicIdx: 1,
        scale: 1.22,
        driftScale: 1.13,
        originX: 22,
        originY: 72,
        text: 'Wealthy lords in Parliament struck back with the 1351 Statute of Labourers. It froze wages at pre-plague rates and banned villagers from leaving home. <short pause> Runaways faced the stocks or branding with an F, while 1363 laws banned peasants from silk or fur.',
      },
      {
        label: '6. French Wars & Brentwood Poll Tax',
        image: '/images/warfare_british_society/l01_banner_medieval_army.jpg',
        caption: 'Froissart’s Chroniques: English longbowmen and knights fighting in France at Crécy during the Hundred Years’ War.',
        sourceTag: 'HUNDRED YEARS’ WAR · 1346–81',
        sourceMeta: 'Bibliothèque nationale de France',
        midImage: '/images/medieval_england/source_d_richard_ii_meeting_rebels.jpg',
        midSourceTag: 'THAMES REBEL BANK · JUNE 1381',
        midSourceMeta: 'British Library Royal MS 18 E I',
        midCaption: 'King Richard II approaching rebellious crowds in his royal barge while armed thousands mass along the Thames.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 74,
        originY: 68,
        text: 'Costly French wars from Crécy onwards drained the royal treasury under Edward III and boy king Richard II. <short pause> Three flat Poll Taxes demanded 12 pence from every adult over fifteen, rich or poor. On 30 May 1381, Brentwood villagers drove off taxman John Bampton.',
      },
      {
        label: '7. Tower Stormed & Smithfield',
        image: '/images/upgraded/ks3-early/med_l5_b3_froissart_peasants_revolt_f172.jpg',
        caption: 'Froissart’s Chroniques: rebels inside the Tower of London executing unpopular royal ministers on 14 June 1381.',
        sourceTag: 'TOWER OF LONDON · 14 JUNE 1381',
        sourceMeta: 'BnF MS Fr. 2644',
        midImage: '/images/ks3_med7/med7_l5_s4_death_wat_tyler_smithfield_froissart.jpg',
        midSourceTag: 'SMITHFIELD · 15 JUNE 1381',
        midSourceMeta: 'British Library Royal MS 18 E I',
        midCaption: 'Mayor William Walworth striking Wat Tyler at Smithfield before young King Richard II rides out to rally rebels.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 46,
        originY: 54,
        text: 'In June 1381, Wat Tyler led 30,000 Essex and Kent rebels into London, burning tax rolls and storming the Tower. John Ball preached: when Adam delved and Eve span, who was then the gentleman? <short pause> At Smithfield on 15 June 1381, Mayor Walworth stabbed Tyler.',
      },
      {
        label: '8. Plague to Freedom Chain',
        image: '/images/medieval_court_roll_manuscript.png',
        caption: 'Medieval manorial court parchment recording tenant rents, labour dues, and fading serfdom obligations.',
        sourceTag: 'MANORIAL COURT ROLL',
        sourceMeta: 'Medieval Manorial Archives',
        compareImages: [
          {
            src: '/images/ks3_med7/med7_l5_b1_tournai_black_death_coffins_1349.jpg',
            label: '1348–50 PLAGUE',
            sub: '35–50% died; wages rose',
            tone: 'red',
          },
          {
            src: '/images/medieval_england/tres_riches_heures_peasant_hearth_f2v.jpg',
            label: '1351–81 ANGER',
            sub: 'Frozen pay & 12d Poll Tax',
            tone: 'gold',
          },
          {
            src: '/images/ks3_med7/med7_l5_s4_death_wat_tyler_smithfield_froissart.jpg',
            label: '15 JUNE 1381',
            sub: '30,000 at Smithfield',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 50,
        originY: 44,
        text: 'Trace the chain from plague to freedom. <short pause> Half of England’s deaths gave farmhands rare leverage. Lords froze pay under the 1351 Statute, then piled on three flat 12-pence Poll Taxes. That collision sent 30,000 rebels marching right to Smithfield.',
      },
      {
        label: '9. Pull Back: Promises Broken',
        image: '/images/medieval_england/source_c_john_ball_preaching.jpg',
        caption: 'After Tyler’s death, young King Richard II calmed the rebels with charters he later revoked.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'British Library Royal MS 18 E I',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 56,
        isPullBack: true,
        text: 'Fourteen-year-old King Richard II bravely rode forward after Tyler fell, promising freedom charters so rebels went home. <short pause> Weeks later, royal judges hanged Wat Tyler’s surviving allies, executing priest John Ball and revoking every charter.',
      },
      {
        label: '10. Verdict: Serfdom Withering Away',
        image: '/images/medieval_england/source_c_john_ball_preaching.jpg',
        caption: 'Though defeated at Smithfield, scarce peasant labour meant English serfdom slowly died out in the 1400s.',
        sourceTag: 'VERDICT · END OF SERFDOM',
        sourceMeta: 'Medieval England Legacy',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 56,
        isPullBack: true,
        text: 'Rebels lost their battle yet won the peace. Parliament never dared revive the Poll Tax, and scarce workers still forced lords to pay fair wages. <short pause> Across the 1400s, English serfdom faded away for good.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did the Black Death of 1348–1350 strengthen surviving peasants’ bargaining power?',
        opts: [
          'Killing 35% to 50% of England created a sharp labour shortage so desperate lords offered higher wages',
          'King Edward III ended all taxes across every southern manor',
          'Parliament voted in 1349 to abolish serfdom immediately',
        ],
        ans: 0,
        fb: 'With crops rotting unharvested, scarce farmhands could demand double wages and walk off harsh manors.',
      },
      {
        q: '2. What made the 1381 Poll Tax so deeply unpopular across Essex and Kent?',
        opts: [
          'It taxed only wealthy Norman knights and bishops',
          'It charged every adult over 15 a flat 12 pence regardless of whether they were rich or poor',
          'It forbade farmhands from sailing out of Melcombe Regis',
        ],
        ans: 1,
        fb: 'After the 1351 Statute of Labourers froze pay, a flat 12-pence tax hit poor families far harder than wealthy lords.',
      },
      {
        q: '3. What happened after Mayor William Walworth killed Wat Tyler at Smithfield on 15 June 1381?',
        opts: [
          'Rebel archers crowned John Ball as King of England',
          'Parliament revived the Poll Tax every year for a century',
          'Richard II broke his freedom promises and hanged leaders, yet Poll Taxes ended and serfdom faded',
        ],
        ans: 2,
        fb: 'Though royal courts executed rebel leaders, frightened landowners never brought back the Poll Tax and serfdom slowly withered away.',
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
      if (/\b\d+\b/.test(b.ttsText.replace(/<[^>]+>/g, ''))) {
        errors.push(`${l.lessonId} b${bIdx}: unexpanded digit in ttsText -> "${b.ttsText}"`);
      }
      if (/\bDomesday\b/.test(b.ttsText)) {
        errors.push(`${l.lessonId} b${bIdx}: un-phoneticized Domesday in ttsText`);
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
