#!/usr/bin/env node
/**
 * scripts/build_australia_cinema.mjs
 *
 * Authors `data/quick_story_cinema/australia.json` (5 lessons / 50 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: The History of Australia: First Nations, Colonisation & Resistance (1770–1901) (`australia`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01..l03 (lesson_1..lesson_3, lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l04..l05 (lesson_4..lesson_5, lIdx 3..4)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Multi-perspective grounding & dual-naming (Kamay / Botany Bay, Warrane / Sydney Cove, Lutruwita / Tasmania)
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'australia';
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
  if (y === 2000) return 'two thousand';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyAustraliaPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bKing\s+George\s+III(['’]s)?\b/g, (_, p) => `King George the Third${p || ''}`)
    .replace(/\bGeorge\s+III(['’]s)?\b/g, (_, p) => `George the Third${p || ''}`)
    .replace(/\bQueen\s+Victoria(['’]s)?\b/g, (_, p) => `Queen Victoria${p || ''}`);

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // Currency, decimals & percentages
  s = s
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million`)
    .replace(/\b(\d+)\s+to\s+(\d+)%/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)\s*[–-]\s*(\d+)%/g, (_, a, b) => `${numberToBritishWords(Number(a))} to ${numberToBritishWords(Number(b))} per cent`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans, decades & possessive years (1700–1999)
  s = s
    .replace(/\b(1[7-9][0-9]{2})[–-](1[7-9][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[7-9][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1780s\b/g, 'seventeen eighties')
    .replace(/\b1830s\b/g, 'eighteen thirties')
    .replace(/\b1850s\b/g, 'eighteen fifties')
    .replace(/\b(1[7-9][0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit historical years (1700–1999)
  s = s.replace(/\b(1[7-9][0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Small standalone numerals
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Consistent British & First Nations pronunciation dictionary across ALL beats b0–b9
  const phonetics = [
    // First Nations peoples, places & cultural terms (longest / multi-word first)
    [/\bDja\s+Dja\s+Wurrung\b/g, 'Jah Jah Wurr-ung'],
    [/\bWadawurrung\b/g, 'Wah-dah-wurr-ung'],
    [/\bWoollarawarre\s+Bennelong(['’]s)?\b/g, (_, p) => `Wool-lah-rah-war-ay Ben-e-long${p || ''}`],
    [/\bBennelong(['’]s)?\b/g, (_, p) => `Ben-e-long${p || ''}`],
    [/\bPemulwuy(['’]s)?\b/g, (_, p) => `Peh-mul-woy${p || ''}`],
    [/\bTruganini(['’]s)?\b/g, (_, p) => `Troo-gah-nee-nee${p || ''}`],
    [/\bNuenonne\b/g, 'Noo-e-non'],
    [/\bWiradjuri\b/g, 'Wih-raj-uh-ree'],
    [/\bWirrayaraay\b/g, 'Wirr-uh-rye'],
    [/\bDharawal\b/g, 'Dah-rah-wahl'],
    [/\bDharug\b/g, 'Dah-rug'],
    [/\bGweagal\b/g, 'Gwee-uh-guhl'],
    [/\bBidjigal\b/g, 'Bij-i-guhl'],
    [/\bGadigal\b/g, 'Gad-i-guhl'],
    [/\bWangal\b/g, 'Wahn-guhl'],
    [/\bEora\b/g, 'Ee-or-uh'],
    [/\bPalawa\b/g, 'Pah-lah-wah'],
    [/\bKamay\b/g, 'Kah-may'],
    [/\bWarrane\b/g, 'Wah-rain'],
    [/\bBedanug\b/g, 'Beh-dah-nug'],
    [/\bDyarubbin\b/g, 'Dyah-rub-in'],
    [/\bLutruwita\b/g, 'Loo-troo-wee-tah'],
    [/\bWybalenna\b/g, 'Wy-buh-len-ah'],
    [/\bgal-galla\b/gi, 'gal-gal-lah'],
    [/\bWalla\s+walla\s+ma\b/gi, 'wah-lah wah-lah mah'],

    // Polynesian, Māori & Torres Strait names
    [/\bTupaia(['’]s)?\b/g, (_, p) => `Too-pye-uh${p || ''}`],
    [/\bRa[’']?iatean\b/g, 'Rah-ee-ah-tay-an'],
    [/\bMāori\b/g, 'Mow-ree'],
    [/\bEddie\s+Mabo(['’]s)?\b/g, (_, p) => `Eddie Mah-bo${p || ''}`],
    [/\bMabo\b/g, 'Mah-bo'],
    [/\bMer\b/g, 'Mair'],

    // Legal, colonial & geographical names
    [/\bTerra\s+Nullius\b/gi, 'teh-rah nul-ee-us'],
    [/\bTerra\s+Australis\b/gi, 'Teh-rah Os-trah-lis'],
    [/\bBotany\s+Bay\b/g, 'Botany Bay'],
    [/\bArthur\s+Phillip(['’]s)?\b/g, (_, p) => `Arthur Phillip${p || ''}`],
    [/\bParramatta\b/g, 'Par-uh-mat-uh'],
    [/\bMyall\s+Creek\b/g, 'My-all Creek'],
    [/\bEureka\s+Stockade\b/g, 'Yoo-ree-kah Stockade'],
    [/\bEureka\b/g, 'Yoo-ree-kah'],
    [/\bBallarat\b/g, 'Bal-uh-rat'],
    [/\bNed\s+Kelly(['’]s)?\b/g, (_, p) => `Ned Kelly${p || ''}`],
    [/\bFederation\b/g, 'Federation'],
    [/\bVan\s+Diemen[’']s\s+Land\b/g, 'Van Dee-men’s Land'],
    [/\bRisdon\s+Cove\b/g, 'Riz-dun Cove'],
    [/\bMacarthur(['’]s)?\b/g, (_, p) => `Mak-ar-thur${p || ''}`],
    [/\bGipps(['’]s)?\b/g, (_, p) => `Gips${p || ''}`],
    [/\bRio\s+de\s+Janeiro\b/g, 'Ree-oh de Ja-nair-oh'],
    [/\bMelbourne\b/g, 'Mel-burn'],
    [/\bGidley\b/g, 'Gid-lee'],
    [/\bLalor(['’]s)?\b/g, (_, p) => `Law-lor${p || ''}`],
    [/\bguerrilla\b/gi, 'guh-ril-uh'],

    // Acronyms
    [/\bHMS\b/g, 'H M S'],
    [/\bNSW\b/g, 'New South Wales'],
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
      ttsText: applyAustraliaPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Claiming Country, First Fleet & Resistance
  // =========================================================================

  // LESSON 1: Claiming Australia: Captain Cook, Tupaia & The Myth of Terra Nullius (1768–1770)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'Cook, Tupaia & Terra Nullius',
    label: 'Claiming Australia: Captain Cook, Tupaia & The Myth of Terra Nullius (1768–1770)',
    takeaway: 'Guided across the Pacific by Ra’iatean navigator Tupaia, Captain Cook broke native-consent orders in 1770, and British judges used terra nullius to erase 65,000 years of First Nations custodianship.',
    cover: {
      title: 'Why Did Britain Claim Eastern Australia as Terra Nullius?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Britain claim an inhabited continent without a single treaty in 1770?',
      hookSub: 'Secret Admiralty orders, Tupaia’s star chart, the Gweagal shore defence at Kamay / Botany Bay, and terra nullius.',
      sourceLabel: 'Key Evidence',
      provenance: 'E. Phillips Fox, Landing of Captain Cook at Botany Bay 1770 (1902, National Gallery of Victoria)',
      image: '/images/upgraded/ks3-empire-gw/aus_l1_banner_cook_landing_botany_bay_1770.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Two Shorelines Meet',
        date: 'April 1770',
        top: {
          kicker: 'FIRST NATIONS SOVEREIGNTY',
          num: '65,000+ Years',
          sub: '**Gweagal** clans of the **Dharawal nation** guarded **Kamay / Botany Bay**',
          tone: 'gold',
        },
        pill: 'VS',
        bottom: {
          kicker: 'ARMED IMPERIAL LANDING',
          title: 'Musket Fire Met Warning Spears',
          sub: '**James Cook** broke greeting law and seized **forty spears**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Hidden Agenda',
        date: '1768',
        top: {
          kicker: 'PUBLIC SCIENCE COVER',
          title: 'Watch Venus Cross the Sun',
          sub: 'Royal Society sent **HMS Endeavour** and **Joseph Banks** to Tahiti',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'SECRET ADMIRALTY ORDERS',
          title: 'Find & Claim Terra Australis',
          sub: 'Beat **rival France** to southern bases for **King George III**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Polynesian Mastery',
        date: '1769–1770',
        kicker: 'RA’IATEAN HIGH PRIEST',
        num: '130 Islands',
        sub: '**Tupaia** steered across **3,000 miles** of ocean with **zero European compasses**',
        tone: 'blue',
        actions: [
          {
            label: '1 · STAR WAYFINDING',
            title: 'Swelled Waves, Clouds & Birds',
            sub: 'Mapped **Pacific islands** from living oral memory',
            tone: 'gold',
          },
          {
            label: '2 · CULTURAL MEDIATOR',
            title: 'Translated With Māori Elders',
            sub: 'Shared **Polynesian roots** bridged deep ocean gaps',
            tone: 'green',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Lawful Resistance',
        date: '29 Apr 1770',
        top: {
          kicker: 'KAMAY / BOTANY BAY',
          title: 'Two Gweagal Warriors Stood Firm',
          sub: 'Lifted **bark shields** and shouted **"Walla walla ma"** to turn boats back',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'BRITISH MISREADING',
          title: 'Three Musket Volleys Fired',
          sub: 'Wounded one defender and raided **forty Gweagal spears**',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Orders Broken',
        date: '22 Aug 1770',
        top: {
          kicker: 'ADMIRALTY RULE',
          title: 'Get Native Consent First',
          sub: 'London ordered Cook to seek **friendship and agreement**',
          tone: 'green',
        },
        pill: 'YET',
        bottom: {
          kicker: 'BEDANUG / POSSESSION ISLAND',
          title: 'Unilateral Royal Flag Claim',
          sub: 'Cook renamed the coast **New South Wales** without asking one elder',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Imperial Legal Myth',
        date: '1770–1788',
        kicker: 'TERRA NULLIUS IN LAW',
        num: 'Zero Treaties',
        sub: 'British judges called lived-in country **"nobody’s land"** because clans used **no ploughs**',
        tone: 'red',
        bullets: [
          'Erased **65,000 years** of fire-stick care and **Songlines**',
          'Paid **zero payment** and asked **zero consent** from elders',
          'Cleared the way for **1788 convict invasion** without treaties',
        ],
      },
      {
        type: 'strip3',
        badge: 'How Britain Justified Seizure',
        date: '1768–1788',
        rows: [
          {
            kicker: '1 · IMPERIAL RACE',
            title: 'Secret Orders Beat France',
            sub: '**Admiralty** hid conquest behind the **Transit of Venus**',
            tone: 'blue',
          },
          {
            kicker: '2 · INDIGENOUS SKILL & DEFENCE',
            title: 'Tupaia Guided; Gweagal Resisted',
            sub: '**Pacific wayfinding** and **Kamay spears** disproved empty-land myths',
            tone: 'gold',
          },
          {
            kicker: '3 · FALSE LEGAL FICTION',
            title: 'Terra Nullius Denied Rights',
            sub: 'Erased **First Nations sovereignty** for over **two hundred years**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1770–1788',
        cards: [
          {
            kicker: 'SHARED KNOWLEDGE',
            title: 'Tupaia Made the Voyage Work',
            sub: 'Polynesian navigation across **130 islands** guided **HMS Endeavour**',
            stat: '3,000 MILES',
            tone: 'blue',
          },
          {
            kicker: 'CONSENT IGNORED',
            title: 'Campfires & Spears Everywhere',
            sub: 'Cook saw lived-in **Dharawal** shores yet claimed **New South Wales**',
            stat: 'NO CONSENT',
            tone: 'gold',
          },
          {
            kicker: 'LEGAL ERASURE',
            title: 'Terra Nullius Was a Myth',
            sub: 'False paper law stripped **250+ nations** of **land rights**',
            stat: '200+ YRS',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Kamay / Botany Bay, 1770',
        image: '/images/upgraded/ks3-empire-gw/aus_l1_banner_cook_landing_botany_bay_1770.jpg',
        caption: 'E. Phillips Fox (1902): Lieutenant James Cook landing at Kamay / Botany Bay while two Gweagal warriors defend the dune.',
        sourceTag: 'KAMAY / BOTANY BAY · 1770',
        sourceMeta: 'National Gallery of Victoria',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 48,
        text: 'Kamay, Botany Bay, April 1770. Armed British sailors step ashore as two Gweagal warriors raise their spears. How did Britain claim an inhabited continent as empty land?',
      },
      {
        label: '2. 65,000 Years Meets Musket Fire',
        image: '/images/upgraded/ks3-empire-gw/aus_l1_banner_cook_landing_botany_bay_1770.jpg',
        caption: 'Two Gweagal defenders on the coastal dune confronting advancing British musketeers in April 1770.',
        sourceTag: 'GWEAGAL SHORE · APRIL 1770',
        sourceMeta: '65,000 Years of Custodianship',
        graphicIdx: 0,
        scale: 1.58,
        originX: 88,
        originY: 28,
        text: 'Australia was never empty. First Nations peoples had cared for country for 65,000 years across more than 250 nations. <short pause> Yet James Cook fired muskets ashore at Kamay and seized forty spears.',
      },
      {
        label: '3. Secret Admiralty Orders (1768)',
        image: '/images/ks3_aus/aus_l1_card_endeavour_bark_new_holland.jpg',
        caption: 'HMS Endeavour under full sail with towed longboats during Lieutenant James Cook’s 1768–71 Pacific expedition.',
        sourceTag: 'HMS ENDEAVOUR · 1768',
        sourceMeta: 'Royal Museums Greenwich',
        midImage: '/images/aus_cook_journal.jpg',
        midSourceTag: 'COOK’S LOGBOOK · 1770',
        midSourceMeta: 'National Library of Australia',
        midCaption: 'Handwritten log entry signed by James Cook recording daily naval orders aboard HMS Endeavour.',
        graphicIdx: 1,
        scale: 1.15,
        driftScale: 1.14,
        originX: 38,
        originY: 54,
        text: 'The voyage began under sealed orders. In August 1768, HMS Endeavour carried Joseph Banks to Tahiti to watch Venus cross the Sun. <short pause> Hidden Admiralty letters then ordered Cook south to claim Terra Australis before France.',
      },
      {
        label: '4. Tupaia’s Star Navigation',
        image: '/images/tupaia_map_1769.jpg',
        caption: 'Tupaia’s 1769 chart of Pacific islands radiating around Ra’iatea and Tahiti without European instruments.',
        sourceTag: 'TUPAIA’S CHART · 1769',
        sourceMeta: 'The British Library',
        midImage: '/images/ks3_aus/aus_l1_b1_tupaia_maori_banks_exchange_1769.jpg',
        midSourceTag: 'TUPAIA’S WATERCOLOUR · 1769',
        midSourceMeta: 'Cultural Mediation in Aotearoa',
        midCaption: 'Tupaia’s own 1769 watercolour showing Joseph Banks bartering cloth for a crayfish with a Māori rangatira.',
        graphicIdx: 2,
        scale: 1.15,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Cook could not cross the South Pacific alone. Exiled Ra’iatean high priest Tupaia joined the ship at Tahiti. <short pause> Reading stars, swells, and birds, Tupaia mapped 130 islands across 3,000 miles and translated with Māori elders.',
      },
      {
        label: '5. The Gweagal Defence at Kamay',
        image: '/images/gweagal_encounter.jpg',
        caption: 'Sydney Parkinson’s April 1770 field drawing of Gweagal warriors, bark canoes, shields, and shelters at Kamay / Botany Bay.',
        sourceTag: 'SYDNEY PARKINSON · APRIL 1770',
        sourceMeta: 'British Library Field Sketch',
        midImage: '/images/ks3_aus/aus_l1_b2_gweagal_bark_shield_botany_bay_1770.jpg',
        midSourceTag: 'GWEAGAL BARK SHIELD · 1770',
        midSourceMeta: 'Carved Red Mangrove · CC BY-SA 4.0',
        midCaption: 'Carved red-mangrove Gweagal shield from Kamay, bearing an ancient hole from the April 1770 clash.',
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.14,
        originX: 56,
        originY: 62,
        text: 'Inside Kamay in April 1770, two Gweagal warriors of the Dharawal nation upheld sacred greeting law. <short pause> They raised bark shields and shouted "Walla walla ma", warning strangers back. Cook fired three volleys and wounded one man.',
      },
      {
        label: '6. Bedanug / Possession Island Claim',
        image: '/images/ks3_aus/aus_l1_s3_cook_endeavour_journal_august_1770.jpg',
        caption: 'Folio 299 of James Cook’s August 1770 Endeavour journal judging First Nations peoples through European ideas of property.',
        sourceTag: 'COOK’S JOURNAL · AUG 1770',
        sourceMeta: 'National Library of Australia',
        midImage: '/images/upgraded/ks3-empire-gw/aus_l1_blk3_banksia_serrata_parkinson_1773.jpg',
        midSourceTag: 'BOTANICAL PLATE · KAMAY 1770',
        midSourceMeta: 'Banksia serrata Drawn From Specimens',
        midCaption: 'Banksia serrata illustrated from Joseph Banks’s 1770 botanical collection at Kamay / Botany Bay.',
        graphicIdx: 4,
        scale: 1.15,
        driftScale: 1.14,
        originX: 50,
        originY: 36,
        text: 'Sailing north, Cook saw beach fires, canoes, and huts everywhere. Yet on 22 August 1770, he raised the Union Jack on Bedanug, Possession Island. <short pause> He claimed New South Wales for King George III without any native consent.',
      },
      {
        label: '7. Inventing Terra Nullius in London',
        image: '/images/botany_bay_map.jpg',
        caption: 'Early British chart of Botany Bay / Kamay marking freshwater streams without Indigenous place names or boundaries.',
        sourceTag: 'IMPERIAL CHARTING · 1770s',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 5,
        scale: 1.14,
        driftScale: 1.14,
        originX: 52,
        originY: 50,
        text: 'London judges tied land ownership strictly to stone walls, iron ploughs, and fenced farms. <short pause> Ignoring Aboriginal fire-stick farming and Songlines, lawyers ruled Australia terra nullius, meaning nobody’s land. Britain signed zero treaties and seized everything.',
      },
      {
        label: '8. Three Forces Behind Seizure',
        image: '/images/australia/maps/aus_map_l2_cook_first_fleet_sydney_cove_1770_1792.svg',
        caption: 'GIS map tracing Cook and Tupaia’s 1770 coastal survey alongside Dharawal, Gadigal, and Dharug Country.',
        sourceTag: 'SYNTHESIS · 1768–1788',
        sourceMeta: 'HistoryStep GIS Atlas',
        compareImages: [
          {
            src: '/images/tupaia_map_1769.jpg',
            label: '1769 WAYFINDING',
            sub: 'Tupaia mapped 130 islands',
            tone: 'blue',
          },
          {
            src: '/images/gweagal_encounter.jpg',
            label: 'APRIL 1770 KAMAY',
            sub: 'Gweagal warriors resisted',
            tone: 'gold',
          },
          {
            src: '/images/ks3_aus/aus_l1_s3_cook_endeavour_journal_august_1770.jpg',
            label: 'AUG 1770 CLAIM',
            sub: 'Orders for consent broken',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 54,
        originY: 48,
        text: 'Put the three pieces together. <short pause> Secret British orders aimed to beat France. Tupaia guided the voyage across 130 islands while Gweagal warriors defended Kamay. Finally, terra nullius wiped out First Nations land rights on paper.',
      },
      {
        label: '9. Pull Back: A Legal Fiction',
        image: '/images/upgraded/ks3-empire-gw/aus_l1_banner_cook_landing_botany_bay_1770.jpg',
        caption: 'The 1770 encounter at Kamay / Botany Bay began more than two centuries of struggle over sovereignty and truth.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Terra Nullius Challenged',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 48,
        isPullBack: true,
        text: 'Every campfire, bark canoe, and carved shield proved Australia belonged to sovereign peoples. <short pause> Calling a lived-in continent nobody’s land let British ministers plan a prison colony without negotiating a single treaty.',
      },
      {
        label: '10. Verdict: Preparing the First Fleet',
        image: '/images/upgraded/ks3-empire-gw/aus_l1_banner_cook_landing_botany_bay_1770.jpg',
        caption: 'Britain’s unilateral 1770 claim opened the road for eleven convict ships to sail to Warrane / Sydney Cove in 1788.',
        sourceTag: 'VERDICT · TO 1788',
        sourceMeta: 'First Fleet Approaching',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 48,
        isPullBack: true,
        text: 'Tupaia’s skill guided Endeavour 3,000 miles. Yet Cook broke Admiralty consent rules and lawyers built two hundred years of loss on terra nullius. <short pause> Eighteen years later, eleven convict ships sailed toward Kamay.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Tahitian high priest Tupaia play a crucial role in Cook’s 1769–70 Pacific voyage?',
        opts: [
          'He navigated 3,000 miles without European instruments, mapped 130 Pacific islands, and translated with Māori elders',
          'He commanded British Royal Marines during the landing at Kamay / Botany Bay',
          'He signed a formal peace treaty on behalf of the Dharawal nation in Sydney',
        ],
        ans: 0,
        fb: 'Tupaia used Polynesian star, swell, and bird navigation to guide HMS Endeavour across thousands of miles and mediated across Polynesian languages.',
      },
      {
        q: '2. How did Cook’s actions on Bedanug (Possession Island) in August 1770 break his secret Admiralty orders?',
        opts: [
          'He sailed straight back to France instead of mapping the coastline',
          'He claimed eastern Australia without obtaining First Nations consent as instructed',
          'He built stone forts across every beach along Queensland',
        ],
        ans: 1,
        fb: 'Cook’s sealed instructions told him to seek the consent of native peoples before taking land, yet he never asked a single Aboriginal elder.',
      },
      {
        q: '3. Why did British jurists classify Australia as terra nullius ("nobody’s land")?',
        opts: [
          'Because Cook’s crew saw zero campfires or people along the entire coast',
          'Because European maps showed Australia was covered in desert ice',
          'Because First Nations managed land with fire-stick farming rather than European ploughs, fences, and towns',
        ],
        ans: 2,
        fb: 'British law recognised only European-style fenced farming and permanent towns, erasing 65,000 years of First Nations custodianship.',
      },
    ],
  },

  // LESSON 2: The First Fleet & The Convict Penal Colony (1783–1792)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'First Fleet & Convict Colony',
    label: 'The First Fleet & The Convict Penal Colony (1783–1792)',
    takeaway: 'After American independence closed old convict routes, Arthur Phillip led 11 First Fleet ships 15,000 miles to Warrane / Sydney Cove on 26 January 1788, surviving famine through harsh floggings and emancipist land grants.',
    cover: {
      title: 'How Did Britain Build Its Convict Penal Colony at Warrane?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Whose story do we tell about the founding of Britain’s first penal colony in Australia in 1788?',
      hookSub: 'Overcrowded Thames prison hulks, Arthur Phillip’s 15,000-mile voyage, famine at Warrane / Sydney Cove, and emancipist farms.',
      sourceLabel: 'Key Evidence',
      provenance: 'William Bradley, Entrance of Port Jackson, 27 January 1788 (State Library of New South Wales)',
      image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'From Prison Hulks to Fleet',
        date: '1783–1788',
        top: {
          kicker: '1783 CRISIS IN BRITAIN',
          title: 'Lost American Convict Ports',
          sub: 'Over **200 Bloody Code crimes** filled rotting **Thames prison hulks**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'FIRST FLEET SOLUTION',
          title: '11 Ships Sent 15,000 Miles',
          sub: '**Arthur Phillip** landed **~750 convicts** at **Warrane / Sydney Cove**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Rotting River Gaols',
        date: '1783–1786',
        kicker: 'BLOODY CODE CRISIS',
        num: '200+ Crimes',
        sub: 'Britain hanged or exiled poor men, women, and children for **minor thefts**',
        tone: 'red',
        bullets: [
          'US independence in **1783** closed old **Atlantic convict ships**',
          'Typhus raged inside damp **floating prison hulks**',
          'Prime Minister **William Pitt** chose **Botany Bay** in 1786',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Eight-Month Ocean Crossing',
        date: '1787–1788',
        kicker: 'CAPTAIN ARTHUR PHILLIP',
        num: '15,000 Miles',
        sub: '**11 wooden vessels** carried **750 convicts** and **250 marines** across three oceans',
        tone: 'blue',
        actions: [
          {
            label: '1 · SHIPBOARD HYGIENE',
            title: 'Fresh Air, Soap & Citrus',
            sub: 'Stops at **Rio** and **Cape Town** kept deaths below **fifty**',
            tone: 'green',
          },
          {
            label: '2 · HUMAN CARGO ROLLS',
            title: 'Surgeon Smyth’s Lists',
            sub: 'Logged ages, trades, and **seven-year terms** aboard',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Kamay vs Warrane',
        date: 'Jan 1788',
        top: {
          kicker: 'SHALLOW KAMAY / BOTANY BAY',
          title: 'Swampy Sand & No Stream',
          sub: 'Exposed anchorage failed to shelter **eleven crowded vessels**',
          tone: 'gold',
        },
        pill: 'SO',
        bottom: {
          kicker: 'WARRANE / SYDNEY COVE',
          title: 'Deep Shelter on Gadigal Land',
          sub: 'Fresh spring water; **Union Jack** raised **26 Jan 1788**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'The Starvation Years',
        date: '1788–1790',
        top: {
          kicker: 'BROKEN TOOLS & SPOILED SEED',
          title: 'HMS Guardian Hit an Iceberg',
          sub: 'Wrecked flour in **Dec 1789** while crops failed in **sandy soil**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'EQUAL RATIONS',
          title: 'Officers & Convicts Ate Alike',
          sub: '**Phillip** sent **200 people** to **Norfolk Island** to survive',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Lash & Land Grants',
        date: '1788–1792',
        top: {
          kicker: 'OPEN-AIR DISCIPLINE',
          num: 'Lash & Irons',
          sub: '**Cat-o’-nine-tails** flogged theft while gangs hewed sandstone',
          tone: 'red',
        },
        pill: '+',
        bottom: {
          kicker: 'EMANCIPIST REWARDS',
          title: '30-Acre Grants at Rose Hill',
          sub: 'Freed convict **James Ruse** grew thriving **1791 wheat**',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'How the Penal Colony Survived',
        date: '1783–1792',
        rows: [
          {
            kicker: '1 · VOYAGE CARE',
            title: 'Phillip’s Discipline Saved Lives',
            sub: 'Clean holds kept **First Fleet deaths under fifty** over **15,000 miles**',
            tone: 'blue',
          },
          {
            kicker: '2 · SHARED HARDSHIP',
            title: 'Equal Rations Beat Famine',
            sub: 'Moving to **Warrane** and splitting stores prevented total collapse',
            tone: 'gold',
          },
          {
            kicker: '3 · FREED CONVICT FARMERS',
            title: 'Emancipists Cleared Dharug Land',
            sub: 'Thirty-acre farms fed Sydney yet pushed onto **Eora country**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: '1788–1792',
        cards: [
          {
            kicker: 'BRITISH GOAL',
            title: 'Emptied Thames Hulks',
            sub: 'Exiled petty offenders **15,000 miles** across the world',
            stat: '11 SHIPS',
            tone: 'blue',
          },
          {
            kicker: 'CONVICT LABOUR',
            title: 'Built Colony Under the Lash',
            sub: 'Pain, **love tokens**, and **emancipist farms** saved settlement',
            stat: '30 ACRES',
            tone: 'gold',
          },
          {
            kicker: 'FIRST NATIONS VIEW',
            title: 'Invasion of Gadigal Country',
            sub: 'Felled trees and **seized fishing bays** around **Warrane**',
            stat: 'LAND TAKEN',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Eleven Ships Enter Warrane, 1788',
        image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
        caption: 'William Bradley (1788): British First Fleet ships entering deep Port Jackson toward Warrane / Sydney Cove.',
        sourceTag: 'WARRANE / PORT JACKSON · JAN 1788',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 54,
        text: 'Port Jackson, January 1788. Eleven British ships glide past sandstone cliffs toward Warrane, Sydney Cove. Whose story should we tell about Australia’s first penal colony?',
      },
      {
        label: '2. Why Britain Sent 750 Convicts',
        image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
        caption: 'British transport vessels and naval escort HMS Sirius carrying ~750 convicts into Gadigal waters.',
        sourceTag: 'THE FIRST FLEET · 1788',
        sourceMeta: '11 Ships & ~750 Convicts',
        graphicIdx: 0,
        scale: 1.56,
        originX: 38,
        originY: 66,
        text: 'On board stood roughly 750 convicts and 250 Royal Marines, shipped 15,000 miles from England. <short pause> Britain sent them because American independence in 1783 shut old Atlantic convict ports, leaving home prisons packed.',
      },
      {
        label: '3. Thames Hulks & Love Tokens',
        image: '/images/prison_hulks.jpg',
        caption: 'Louis Garneray (c. 1780s): rotting decommissioned warships moored as crowded floating prison hulks.',
        sourceTag: 'PRISON HULKS · c. 1783–86',
        sourceMeta: 'National Maritime Museum',
        midImage: '/images/australia/museum/aus_museum_convict_love_token.jpg',
        midSourceTag: 'CONVICT LOVE TOKEN · NMA',
        midSourceMeta: 'Engraved Copper Penny · CC BY 3.0 AU',
        midCaption: 'Copper penny smoothed and stippled by a transported convict: "When this you see, remember me."',
        graphicIdx: 1,
        scale: 1.15,
        driftScale: 1.14,
        originX: 30,
        originY: 74,
        text: 'Under Britain’s harsh Bloody Code, over 200 minor thefts meant hanging or exile. Typhus tore through dark floating prison hulks. <short pause> Poor convicts hammered farewell poems onto copper pennies before William Pitt chose Botany Bay.',
      },
      {
        label: '4. Arthur Phillip’s 15,000-Mile Voyage',
        image: '/images/ks3_aus/aus_l2_b1_first_fleet_portsmouth_bradley_1787.jpg',
        caption: 'William Bradley (May 1787): eleven ships of the First Fleet clearing the Isle of Wight bound for New South Wales.',
        sourceTag: 'PORTSMOUTH DEPARTURE · MAY 1787',
        sourceMeta: 'National Library of Australia',
        midImage: '/images/ks3_aus/aus_l2_s1_arthur_bowes_smyth_journal_1787.jpg',
        midSourceTag: 'SURGEON SMYTH’S ROLL · 1787',
        midSourceMeta: 'National Library of Australia',
        midCaption: 'Journal of Surgeon Arthur Bowes Smyth listing 109 women convicts and stores aboard Lady Penrhyn.',
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.14,
        originX: 52,
        originY: 62,
        text: 'Commander Arthur Phillip sailed from Portsmouth in May 1787 across 15,000 miles of ocean. <short pause> He enforced clean holds, fresh air, and port stops in Rio de Janeiro and Cape Town. Fewer than fifty convicts died.',
      },
      {
        label: '5. Leaving Kamay for Warrane (26 Jan 1788)',
        image: '/images/first_fleet_botany_bay_1788.jpg',
        caption: 'George Raper (21 January 1788): First Fleet transports anchored inside shallow Kamay / Botany Bay.',
        sourceTag: 'KAMAY / BOTANY BAY · 21 JAN 1788',
        sourceMeta: 'Natural History Museum, London',
        midImage: '/images/ks3_aus/aus_l2_b3_sydney_cove_port_jackson_bradley_1788.jpg',
        midSourceTag: 'WARRANE / SYDNEY COVE · 1788',
        midSourceMeta: 'State Library of New South Wales',
        midCaption: 'William Bradley (1788): British Union Jack flying beside tents and cleared forest at Warrane / Sydney Cove.',
        graphicIdx: 3,
        scale: 1.15,
        driftScale: 1.14,
        originX: 40,
        originY: 64,
        text: 'Kamay, Botany Bay, proved shallow, swampy, and short of fresh water. <short pause> Arthur Phillip rowed eight miles north into deep Port Jackson. Inside Warrane, renamed Sydney Cove on Gadigal land, marines raised the flag on 26 January 1788.',
      },
      {
        label: '6. Famine & HMS Guardian’s Wreck',
        image: '/images/francis_fowkes_sydney_cove_1788.jpg',
        caption: 'Convict artist Francis Fowkes (16 April 1788): early canvas tents, saw pits, and garden plots at Sydney Cove.',
        sourceTag: 'CONVICT PLAN · APRIL 1788',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.14,
        originX: 68,
        originY: 56,
        text: 'Hungry months soon gripped the camp. Axes snapped on gum trees and wheat rotted in thin sand. <short pause> In December 1789, supply ship HMS Guardian hit an iceberg. Arthur Phillip cut equal rations and sent 200 mouths to Norfolk Island.',
      },
      {
        label: '7. The Lash & Emancipist Farms',
        image: '/images/ks3_aus/aus_l2_b4_convict_gang_sydney_earle.jpg',
        caption: 'Augustus Earle (1830): Sydney convict gang wearing leg-irons and broad-arrow uniforms beside an armed guard.',
        sourceTag: 'CONVICT LABOUR · SYDNEY',
        sourceMeta: 'National Library of Australia',
        midImage: '/images/sydney_cove_1792.jpg',
        midSourceTag: 'SYDNEY COVE · 1792',
        midSourceMeta: 'First Nations Canoe in Harbour',
        midCaption: '1792 watercolour of Sydney Cove farms and wharves while an Eora bark canoe paddles through the harbour.',
        graphicIdx: 5,
        scale: 1.14,
        driftScale: 1.14,
        originX: 46,
        originY: 54,
        text: 'With no prison walls, guards used leg-irons and the cat-o’-nine-tails lash to force hard labour. <short pause> Yet freed emancipists won 30-acre grants. Ex-convict James Ruse harvested wheat at Rose Hill in 1791 while farms encroached onto Dharug land.',
      },
      {
        label: '8. Three Voices on 1788',
        image: '/images/ks3_aus/aus_l2_card_founding_australia_sydney_cove_1788.jpg',
        caption: 'Algernon Talmage (1937): British officers cheering around the flagpole at Warrane / Sydney Cove on 26 January 1788.',
        sourceTag: 'SYNTHESIS · 1783–1792',
        sourceMeta: 'Tate / State Library of NSW',
        compareImages: [
          {
            src: '/images/prison_hulks.jpg',
            label: '1783–86 CRISIS',
            sub: 'Hulks & Bloody Code',
            tone: 'red',
          },
          {
            src: '/images/francis_fowkes_sydney_cove_1788.jpg',
            label: '1788–90 FAMINE',
            sub: 'Tents & equal rations',
            tone: 'gold',
          },
          {
            src: '/images/ks3_aus/aus_l2_b4_convict_gang_sydney_earle.jpg',
            label: '1788–92 LABOUR',
            sub: 'Lash & emancipist farms',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 46,
        originY: 52,
        text: 'Compare three reasons the penal colony endured. <short pause> First, Arthur Phillip’s voyage care delivered living workers. Next, shared rations and Norfolk Island survived famine. Finally, convict sweat and emancipist farms turned sandy coves into farmland.',
      },
      {
        label: '9. Pull Back: Two Sides of Survival',
        image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
        caption: 'British survival in Port Jackson meant relentless clearance of Gadigal and Dharug hunting grounds.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Penal Survival vs Invasion',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'To British governors, 1788 solved crowded hulks and built a surviving outpost. <short pause> To exiled convicts, it meant chains, floggings, and yearning love tokens. To Gadigal families at Warrane, eleven wooden hulls brought sudden invasion.',
      },
      {
        label: '10. Verdict: Collision at the Harbour',
        image: '/images/upgraded/ks3-empire-gw/aus_l2_banner_first_fleet_port_jackson_1788.jpg',
        caption: 'As British survival cleared coastal forests, Eora communities faced deadly disease and frontier war.',
        sourceTag: 'VERDICT · TO 1789',
        sourceMeta: 'Eora Resistance Ahead',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'Penal survival rested on forced convict work, strict rationing, and stolen Gadigal ground. <short pause> Next, we see how deadly smallpox shattered Sydney Harbour in 1789, while Bennelong tried diplomacy and Pemulwuy launched twelve years of war.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Prime Minister William Pitt’s government decide to send convicts to Botany Bay in 1786?',
        opts: [
          'The 1783 loss of the American colonies closed Britain’s old convict ports while prison hulks overflowed',
          'British gold miners asked Parliament for extra convict helpers in Victoria',
          'Captain Arthur Phillip promised Eora elders had invited British ships to Warrane',
        ],
        ans: 0,
        fb: 'After American independence in 1783, Britain could no longer ship convicts to Maryland or Virginia, causing dangerous overcrowding in county gaols and Thames hulks.',
      },
      {
        q: '2. Why did Captain Arthur Phillip move the First Fleet north from Kamay (Botany Bay) to Warrane (Sydney Cove) in January 1788?',
        opts: [
          'Botany Bay had frozen over during an early Antarctic winter',
          'Port Jackson offered deep safe shelter and a fresh stream where Botany Bay was shallow and swampy',
          'He found rich gold reefs along the rocky cliffs of Port Jackson',
        ],
        ans: 1,
        fb: 'Kamay / Botany Bay lacked deep anchorage and reliable fresh water for a thousand people, so Phillip moved eight miles north to Warrane / Sydney Cove on Gadigal Country.',
      },
      {
        q: '3. Who were the "emancipists" who helped save New South Wales from starvation by 1791–92?',
        opts: [
          'Wealthy Yorkshire sheep merchants who sailed out with Merino flocks',
          'Royal Marine officers who ran floating prison ships along the Hawkesbury',
          'Freed former convicts who served their sentences and farmed 30-acre land grants such as James Ruse',
        ],
        ans: 2,
        fb: 'Pardoned or time-served convicts called emancipists received 30-acre grants, tools, and seed corn—led by James Ruse’s thriving wheat harvest at Rose Hill.',
      },
    ],
  },

  // LESSON 3: Frontier Warfare: Smallpox, Bennelong & Pemulwuy’s Resistance (1788–1802)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Smallpox, Bennelong & Pemulwuy',
    label: 'Frontier Warfare: Smallpox, Bennelong & Pemulwuy’s Resistance (1788–1802)',
    takeaway: 'After the 1789 gal-galla smallpox outbreak killed 50 to 70% of Sydney’s Eora people, Woollarawarre Bennelong navigated forced diplomacy while Bidjigal leader Pemulwuy led a twelve-year guerrilla war defending country.',
    cover: {
      title: 'Amity and Kindness, or Violent Frontier Resistance?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did Eora, Wangal, Bidjigal, and Dharug peoples experience and resist British rule from 1788 to 1802?',
      hookSub: '65,000 years of Songlines, the 1789 smallpox catastrophe, Bennelong’s kidnapping, and Pemulwuy’s 12-year war.',
      sourceLabel: 'Key Evidence',
      provenance: 'Eora community gathering beside campfire at Port Jackson (David Collins, Account of the English Colony, 1798)',
      image: '/images/ks3_aus/aus_l3_b1_port_jackson_eora_camp_collins_1798.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Two Paths Around Sydney',
        date: '1788–1802',
        top: {
          kicker: 'OFFICIAL BRITISH ORDER',
          title: 'Live in "Amity and Kindness"',
          sub: 'Yet marines seized **harbour fish** and **kidnapped Eora leaders**',
          tone: 'blue',
        },
        pill: 'REALITY',
        bottom: {
          kicker: 'INDIGENOUS EXPERIENCE',
          title: 'Plague & 12-Year Resistance',
          sub: '**Gal-galla** killed **50–70%** while **Pemulwuy** struck back',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Skilled Land Care',
        date: 'Pre-1788',
        kicker: 'CUSTODIANS OF COUNTRY',
        num: '65,000 Years',
        sub: 'Over **250 First Nations** sustained grasslands, rivers, and reefs long before **1788**',
        tone: 'gold',
        bullets: [
          '**Fire-stick farming** lit cool burns to grow fresh **kangaroo pasture**',
          '**Songlines** carried spoken law, trade routes, and **food maps**',
          '**Message sticks** announced peaceful messengers across nations',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Biological Catastrophe',
        date: 'April 1789',
        kicker: 'SYDNEY SMALLPOX (GAL-GALLA)',
        num: '50% to 70%',
        sub: 'Eora clans had **zero immunity** as deadly illness swept **Port Jackson**',
        tone: 'red',
        actions: [
          {
            label: '1 · EMPTY HARBOUR CANOES',
            title: 'Elders & Oral Law Lost',
            sub: 'Deaths broke spoken **memory chains** across **Sydney coves**',
            tone: 'red',
          },
          {
            label: '2 · CLANS FORCED INLAND',
            title: 'Redcoats Built Deeper Huts',
            sub: 'Grieving survivors retreated as **colonial fences** spread',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Forced Diplomacy',
        date: '1789–1795',
        top: {
          kicker: 'KIDNAPPED AT MANLY COVE',
          title: 'Bennelong Chained in Sydney',
          sub: 'Wangal warrior **Woollarawarre Bennelong** learned English and escaped',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'LONDON & RETURN (1792–95)',
          title: 'Trapped Between Two Worlds',
          sub: 'Met **London crowds** yet returned to **rejection** as wars grew',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Armed Defence',
        date: '1790–1797',
        kicker: 'BIDJIGAL LEADER PEMULWUY',
        num: '12-Year War',
        sub: 'United **Bidjigal, Eora, and Dharug** fighters in mobile **guerrilla raids**',
        tone: 'red',
        actions: [
          {
            label: '1 · RAIDING CROPS & STOCK',
            title: 'Struck Settler Supply Lines',
            sub: 'Targeted cornfields replacing sacred **yam grounds**',
            tone: 'gold',
          },
          {
            label: '2 · BATTLE OF PARRAMATTA (1797)',
            title: '100 Warriors Attacked by Day',
            sub: 'Took **seven buckshot wounds** and escaped hospital in **irons**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Dyarubbin Escalation',
        date: '1795–1802',
        top: {
          kicker: 'HAWKESBURY / DYARUBBIN FARMS',
          title: 'Corn Fences Blocked Yam Beds',
          sub: 'Hungry **Dharug clans** raided grain barns as woodsmoke rose',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'GOVERNOR KING’S OUTLAWRY',
          title: 'Shoot-on-Sight Ambush (1802)',
          sub: 'Settlers killed **Pemulwuy** in **June 1802**; shipped his head to London',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Pillars of 1788–1802',
        date: '1788–1802',
        rows: [
          {
            kicker: '1 · DISEASE',
            title: 'Gal-Galla Killed 50–70% of Eora',
            sub: 'April **1789 smallpox** shattered leadership across the harbour',
            tone: 'red',
          },
          {
            kicker: '2 · DIPLOMACY',
            title: 'Bennelong Sought Peace & Recognition',
            sub: 'Used **language and London travel** while frontier violence escalated',
            tone: 'blue',
          },
          {
            kicker: '3 · GUERRILLA WAR',
            title: 'Pemulwuy Fought Twelve Years',
            sub: '**Parramatta (1797)** and **Hawkesbury** proved fierce resistance',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: '1788–1802',
        cards: [
          {
            kicker: 'PRE-1788 CIVILISATION',
            title: 'Country Carefully Managed',
            sub: '**250+ nations** used **fire-stick burns** and **Songlines**',
            stat: '65,000 YRS',
            tone: 'gold',
          },
          {
            kicker: 'PLAGUE & KIDNAP',
            title: 'Amity Was Shattered Early',
            sub: '**Smallpox** and **forced capture** wrecked British peace claims',
            stat: '50–70% LOST',
            tone: 'blue',
          },
          {
            kicker: 'SOVEREIGN DEFENCE',
            title: 'Organised Guerrilla War',
            sub: '**Pemulwuy** led **12 years** of armed defence of Country',
            stat: '1790–1802',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Eora Country Around Port Jackson',
        image: '/images/ks3_aus/aus_l3_b1_port_jackson_eora_camp_collins_1798.jpg',
        caption: 'Eora men and women gathered beside a night campfire above Port Jackson (published 1798).',
        sourceTag: 'EORA COUNTRY · PORT JACKSON',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 0,
        scale: 1,
        originX: 60,
        originY: 54,
        text: 'Port Jackson, 1788 to 1802. King George III told governors to show amity and kindness. Yet was colonisation peaceful settlement, or violent resistance?',
      },
      {
        label: '2. Peace Orders vs Harbour Reality',
        image: '/images/ks3_aus/aus_l3_b1_port_jackson_eora_camp_collins_1798.jpg',
        caption: 'Eora community camp overlooking harbour waters increasingly fished and felled by British newcomers.',
        sourceTag: 'EORA SHORELINES · 1788',
        sourceMeta: 'Contested Coastlines',
        graphicIdx: 0,
        scale: 1.56,
        originX: 74,
        originY: 56,
        text: 'In truth, peace collapsed almost at once. Armed marines cleared timber, fenced springs, and dragged harbour nets dry. <short pause> Hungry Eora families soon fought both deadly European germs and twelve years of guerrilla raids.',
      },
      {
        label: '3. 65,000 Years of Fire-Stick Care & Songlines',
        image: '/images/ks3_aus/aus_l3_b0_eora_rock_engraving_sydney.jpg',
        caption: 'Ancient Eora sandstone rock engraving near Sydney harbour recording coastal wildlife and ancestral law.',
        sourceTag: 'EORA ROCK ENGRAVING · SYDNEY',
        sourceMeta: 'CC BY 3.0 Unported',
        midImage: '/images/australia/museum/aus_museum_message_stick.jpg',
        midSourceTag: 'CARVED MESSAGE STICK · NMA',
        midSourceMeta: 'First Nations Diplomacy · CC BY-SA 4.0',
        midCaption: 'Carved wooden message stick carried across clan boundaries to announce safe passage and council news.',
        graphicIdx: 1,
        scale: 1.15,
        driftScale: 1.14,
        originX: 50,
        originY: 58,
        text: 'British officers mistook open grassy woods for wild parkland. Yet over 250 First Nations had shaped country for 65,000 years. <short pause> Cool fire-stick burns stopped bushfires and grew fresh grass. Songlines and message sticks linked law across clans.',
      },
      {
        label: '4. Gal-galla: The 1789 Smallpox Disaster',
        image: '/images/eora_rock_art_sydney.jpg',
        caption: 'Carved sandstone kangaroo figure on Eora country, surviving after the 1789 smallpox epidemic struck the harbour.',
        sourceTag: 'GAL-GALLA EPIDEMIC · APRIL 1789',
        sourceMeta: '50% to 70% Eora Mortality',
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'Disaster struck in April 1789. Empty bark canoes drifted past silent coves as smallpox, called gal-galla by Eora clans, swept the shore. <short pause> Lacking immunity, 50 to 70% of Sydney Eora people died, breaking chains of spoken law.',
      },
      {
        label: '5. Bennelong: Kidnapped Envoy Between Worlds',
        image: '/images/ks3_aus/aus_l3_card_taking_bennelong_colbee_1789.jpg',
        caption: 'William Bradley (1789): British sailors seizing Woollarawarre Bennelong and Colebee on shore as clans gather.',
        sourceTag: 'MANLY COVE CAPTURE · 1789',
        sourceMeta: 'National Library of Australia',
        midImage: '/images/spearing_of_arthur_phillip_1790.jpg',
        midSourceTag: 'MANLY COVE CLASH · SEPT 1790',
        midSourceMeta: 'The National Archives, Kew',
        midCaption: 'Watercolour of the September 1790 clash at Manly Cove where Arthur Phillip received a ritual spear wound.',
        graphicIdx: 3,
        scale: 1.14,
        driftScale: 1.14,
        originX: 54,
        originY: 62,
        text: 'Arthur Phillip ordered marines to kidnap local men as translators. Chained in Sydney, Wangal warrior Woollarawarre Bennelong learned English, escaped, and survived a Manly Cove spearing clash. <short pause> He even sailed to London in 1792, yet came home rejected by harsh governors.',
      },
      {
        label: '6. Pemulwuy & The Battle of Parramatta (1797)',
        image: '/images/ks3_aus/aus_l3_s3_pemulwuy_canoe_spearfishing_1798.jpg',
        caption: 'Late 1790s engraving of an Eora warrior fishing from a bark canoe across Sydney waterways.',
        sourceTag: 'SYDNEY WARRIOR · c. 1798',
        sourceMeta: 'State Library of New South Wales',
        midImage: '/images/ks3_aus/aus_l3_b3_aborigines_spears_clash_lycett.jpg',
        midSourceTag: 'COASTAL SPEAR DEFENCE · NSW',
        midSourceMeta: 'Armed Resistance Against Landing Boats',
        midCaption: 'Eora warriors launching spears from rocky cliffs and shoreline against an armed colonial landing boat.',
        graphicIdx: 4,
        scale: 1.15,
        driftScale: 1.14,
        originX: 40,
        originY: 52,
        text: 'Bidjigal leader Pemulwuy chose armed defence. From 1790, he united Bidjigal, Eora, and Dharug clans in twelve years of guerrilla war. <short pause> In March 1797, 100 fighters stormed Parramatta. Hit by seven buckshot wounds, Pemulwuy still escaped hospital in leg-irons.',
      },
      {
        label: '7. Dyarubbin / Hawkesbury Farms & 1802 Ambush',
        image: '/images/ks3_aus/aus_l3_b4_hawkesbury_river_farm_frontier_1798.jpg',
        caption: '1798 engraving of Baker’s Farm: timber fences and settler huts replacing Dharug yam beds along Dyarubbin / Hawkesbury River.',
        sourceTag: 'DYARUBBIN / HAWKESBURY · 1798',
        sourceMeta: 'State Library of New South Wales',
        midImage: '/images/upgraded/ks3-empire-gw/aus_l3_banner_nepean_river_lycett_1825.jpg',
        midSourceTag: 'NEPEAN RIVER FRONTIER · 1825',
        midSourceMeta: 'Armed Stockmen on River Country',
        midCaption: 'Joseph Lycett (1825): armed colonial stockmen camped on Nepean-Hawkesbury river pastures.',
        graphicIdx: 5,
        scale: 1.15,
        driftScale: 1.14,
        originX: 48,
        originY: 44,
        text: 'After 1795, colonial farms fenced Dyarubbin, the Hawkesbury River, cutting Dharug people off from riverside yam beds. <short pause> Clans raided maize barns to survive. Governor Philip Gidley King ordered shoot-on-sight patrols, and settlers ambushed Pemulwuy in June 1802.',
      },
      {
        label: '8. Three Forces Compared (1788–1802)',
        image: '/images/australia/maps/aus_map_l2_cook_first_fleet_sydney_cove_1770_1792.svg',
        caption: 'Sydney Basin map locating Warrane, Kamay, Parramatta, and the Dyarubbin / Hawkesbury frontier.',
        sourceTag: 'SYDNEY BASIN · 1788–1802',
        sourceMeta: 'HistoryStep GIS Atlas',
        compareImages: [
          {
            src: '/images/ks3_aus/aus_l3_b0_eora_rock_engraving_sydney.jpg',
            label: 'PRE-1788 CARE',
            sub: 'Fire-stick burns & Songlines',
            tone: 'gold',
          },
          {
            src: '/images/ks3_aus/aus_l3_card_taking_bennelong_colbee_1789.jpg',
            label: '1789–95 DIPLOMACY',
            sub: 'Bennelong seized at Manly',
            tone: 'blue',
          },
          {
            src: '/images/ks3_aus/aus_l3_b3_aborigines_spears_clash_lycett.jpg',
            label: '1790–1802 WAR',
            sub: 'Pemulwuy’s 12-year stand',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.16,
        originX: 76,
        originY: 36,
        text: 'Three forces shaped Sydney’s first frontier. <short pause> First, 1789 smallpox killed 50 to 70% of Eora elders. Second, Bennelong tested diplomacy from Sydney to London. Third, Pemulwuy proved Indigenous nations fought fiercely for twelve years.',
      },
      {
        label: '9. Pull Back: The Myth of Peace Broken',
        image: '/images/ks3_aus/aus_l3_b1_port_jackson_eora_camp_collins_1798.jpg',
        caption: 'Across Eora, Bidjigal, and Dharug lands, British arrival meant epidemic loss and sustained armed defence.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Amity Myth Disproved',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'For 65,000 years, Eora clans cared for Country around Sydney. Words about amity could not hide stolen yam beds, chained envoys, or severed heads sent to London. <short pause> Eora and Bidjigal clans fought hard despite deadly disease.',
      },
      {
        label: '10. Verdict: Frontier Wars Spread Inland',
        image: '/images/ks3_aus/aus_l3_b1_port_jackson_eora_camp_collins_1798.jpg',
        caption: 'Pemulwuy’s 1802 death ended the coastal Sydney Basin war just as conflict exploded across Lutruwita / Tasmania.',
        sourceTag: 'VERDICT · TO 1803',
        sourceMeta: 'Black War Ahead',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Pemulwuy’s death in 1802 closed the first frontier war around Sydney Harbour, yet inland conflict was just beginning. <short pause> Next, British ships crossed Bass Strait to Lutruwita, Van Diemen’s Land, sparking the Black War.',
      },
    ]),
    quickCheck: [
      {
        q: '1. What was "fire-stick farming" practised by First Nations peoples for tens of thousands of years?',
        opts: [
          'Setting cool, controlled seasonal grass fires to clear scrub, prevent megafires, and grow fresh shoots for game',
          'Burning down British wooden warships anchored inside Botany Bay',
          'Clearing eucalyptus forests with British iron axes to plant English wheat',
        ],
        ans: 0,
        fb: 'Skilled Indigenous land management used cool mosaic burns to protect woodland ecosystems and sustain kangaroo grazing pastures.',
      },
      {
        q: '2. Why was the April 1789 gal-galla smallpox outbreak so catastrophic for Sydney’s Eora people?',
        opts: [
          'It wiped out all British sheep before the first harvest arrived',
          'Clans had no prior immunity, killing 50–70% of Eora people and shattering spoken chains of law held by elders',
          'It forced Governor Arthur Phillip to abandon Sydney Cove for Melbourne',
        ],
        ans: 1,
        fb: 'Killing half to two-thirds of the harbour population broke vital generational links of Songlines, language, and clan leadership.',
      },
      {
        q: '3. How did Bidjigal warrior Pemulwuy resist British expansion between 1790 and 1802?',
        opts: [
          'He sailed to London with Arthur Phillip to lobby Parliament for land treaties',
          'He signed an agreement handing over the Hawkesbury River yam beds to settlers',
          'He united Bidjigal, Eora, and Dharug clans in twelve years of mobile guerrilla war, including the 1797 Battle of Parramatta',
        ],
        ans: 2,
        fb: 'Pemulwuy led coordinated guerrilla raids on colonial farms and led 100 warriors in the daylight Battle of Parramatta (1797) before being killed in 1802.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..4) — Frontier Wars, Gold Rush & Federation Legacy
  // =========================================================================

  // LESSON 4: The Frontier Wars, Pastoral Expansion & The Black War (1803–1840)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Black War & Wool Boom',
    label: 'The Frontier Wars, Pastoral Expansion & The Black War (1803–1840)',
    takeaway: 'Governor Arthur’s martial law and 2,200-man Black Line battered Lutruwita’s Palawa clans before false protection exiled 200 survivors to Wybalenna, while mainland Merino squatters seized inland country and hid killings after the 1838 Myall Creek trials.',
    cover: {
      title: 'How Did Sheep Farming and Martial Law Drive Frontier Wars?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the Black War in Lutruwita / Tasmania and the Merino wool boom reshape colonial Australia?',
      hookSub: 'Risdon Cove 1804, Governor Arthur’s 1830 Black Line, Truganini and Wybalenna exile, squatters, and the 1838 Myall Creek trial.',
      sourceLabel: 'Key Evidence',
      provenance: 'John Glover, A View of the Mills Plains / Ouse River, Van Diemen’s Land (1838, Art Gallery of New South Wales)',
      image: '/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Two Expanding Frontiers',
        date: '1803–1840',
        top: {
          kicker: 'LUTRUWITA / TASMANIA',
          title: '6,000 Palawa Faced Martial Law',
          sub: '1804 **Risdon Cove** shots, **1830 Black Line**, and **Wybalenna exile**',
          tone: 'red',
        },
        connector: '+',
        bottom: {
          kicker: 'INLAND MAINLAND',
          title: 'Yorkshire Wool Drove Squatters',
          sub: 'Millions of **Merino sheep** crushed **yam daisies**; **Myall Creek (1838)**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'The Black War & Black Line',
        date: '1828–1830',
        kicker: 'GOVERNOR GEORGE ARTHUR',
        num: '2,200 Men',
        sub: 'Armed cordon costing **£30,000** marched seven weeks across **Lutruwita**',
        tone: 'red',
        actions: [
          {
            label: '1 · 1828 MARTIAL LAW',
            title: 'Soldiers Could Shoot on Sight',
            sub: 'Painted boards hid **deadly force** against **Palawa clans**',
            tone: 'red',
          },
          {
            label: '2 · 1830 BLACK LINE RESULT',
            title: 'Captured Only Two People',
            sub: '**Palawa warriors** slipped through thick bush gaps',
            tone: 'green',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Betrayal at Wybalenna',
        date: '1830–1835',
        kicker: 'TRUGANINI & FLINDERS ISLAND',
        num: '150+ Died',
        sub: 'Around **200 surviving Palawa** trusted British pledges of **safe return home**',
        tone: 'blue',
        bullets: [
          'Nuenonne envoy **Truganini** guided **George Augustus Robinson**',
          'Officials broke promises and locked **200 people** on **Flinders Island**',
          'Banned **songs and tongue**; cold gales and illness killed **over 150**',
        ],
      },
      {
        type: 'pair',
        badge: 'Yorkshire Mills to Blue Mountains',
        date: '1820s–1830s',
        top: {
          kicker: 'INDUSTRIAL WOOL BOOM',
          title: 'Squatters Drove Merino Flocks',
          sub: 'Seized **inland grasslands** beyond legal limits without **Crown permits**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'BROKEN FOOD SYSTEMS',
          title: 'Sharp Hooves Crushed Yam Daisies',
          sub: 'Fenced creeks triggered **mainland frontier wars** with starving clans',
          tone: 'red',
        },
      },
      {
        type: 'clash',
        badge: 'Rare Colonial Reckoning',
        date: '10 June 1838',
        top: {
          kicker: 'MYALL CREEK MASSACRE',
          num: '28 Murdered',
          sub: 'Eleven stockmen roped and killed **Wirrayaraay women, children, and elders**',
          tone: 'red',
        },
        pill: 'TRIAL',
        bottom: {
          kicker: 'GOVERNOR GEORGE GIPPS',
          title: 'Seven White Killers Hanged',
          sub: 'First time **British law executed white men** for murdering Aboriginal people',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Aftermath of 1838',
        date: 'After 1838',
        top: {
          kicker: 'ANGRY PASTORALISTS',
          title: 'Wall of Settler Silence',
          sub: 'Squatters refused to testify against white neighbours in **open court**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'HIDDEN FRONTIER VIOLENCE',
          title: 'Killings Moved Underground',
          sub: 'Remote plains hid **poisoned flour** and unmarked graves as wool boomed',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Two Frontiers, One Pattern',
        date: '1803–1840',
        rows: [
          {
            kicker: '1 · LUTRUWITA BLACK WAR',
            title: 'Martial Law & Wybalenna Betrayal',
            sub: '**2,200-man Black Line** failed, yet false truce exiled **200 Palawa**',
            tone: 'red',
          },
          {
            kicker: '2 · YORKSHIRE WOOL HUNGER',
            title: 'Squatters Fenced Inland Rivers',
            sub: '**Merino sheep** wrecked **yam daisies**, sparking frontier clashes',
            tone: 'gold',
          },
          {
            kicker: '3 · MYALL CREEK PARADOX',
            title: 'Hangings Bred Secret Silence',
            sub: 'Seven hanged killers pushed frontier raids into **hidden violence**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1803–1840',
        cards: [
          {
            kicker: 'TASMANIAN RESISTANCE',
            title: 'Palawa Defied the Black Line',
            sub: 'Broken **British truce** at **Wybalenna**, not conquest, forced exile',
            stat: '150+ DIED',
            tone: 'red',
          },
          {
            kicker: 'GLOBAL LINK',
            title: 'British Mills Ate Aboriginal Land',
            sub: '**Yorkshire looms** paid squatters to fence **inland creeks**',
            stat: 'WOOL BOOM',
            tone: 'gold',
          },
          {
            kicker: 'LEGAL LIMIT',
            title: 'Myall Creek Was Rare Justice',
            sub: '**Seven hanged** in 1838, yet killings spread in **silence**',
            stat: '28 KILLED',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Lutruwita & Inland Plains, 1803–1840',
        image: '/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg',
        caption: 'John Glover (1838): Palawa people beside the Ouse River on Lutruwita / Van Diemen’s Land.',
        sourceTag: 'LUTRUWITA / TASMANIA · 1838',
        sourceMeta: 'Art Gallery of New South Wales',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 60,
        text: 'Lutruwita, Van Diemen’s Land, 1803 to 1840. Six thousand Palawa people cared for these rivers and hills. How did sheep farming and martial law ignite Australia’s bloodiest frontier wars?',
      },
      {
        label: '2. Risdon Cove & Sheep on Palawa Lands',
        image: '/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg',
        caption: 'Palawa swimmers and families fishing along clear Tasmanian waterways before rapid sheep encroachment.',
        sourceTag: 'PALAWA COUNTRY · 1803–1824',
        sourceMeta: '6,000 Palawa Custodians',
        graphicIdx: 0,
        scale: 1.56,
        originX: 60,
        originY: 76,
        text: 'Trouble began early. On 3 May 1804 at Risdon Cove, nervous soldiers fired cannon and muskets at 300 peaceful Palawa kangaroo hunters. <short pause> Governors soon handed central grasslands to sheep farmers, forcing Palawa clans into fierce guerrilla war.',
      },
      {
        label: '3. Martial Law & The 1830 Black Line',
        image: '/images/governor_arthur_proclamation_board_1829.jpg',
        caption: 'Governor Arthur’s c. 1829–30 pictorial proclamation board (later misprinted as 1816), promising equal hanging.',
        sourceTag: 'PROCLAMATION BOARD · c. 1829',
        sourceMeta: 'Tasmanian Museum & Art Gallery',
        graphicIdx: 1,
        scale: 1.14,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'Painted boards nailed to trees promised equal justice for black and white killers. Yet in 1828, Governor George Arthur ordered martial law, letting troops shoot Palawa people on sight. <short pause> A Black Line costing £30,000 sent 2,200 men across Tasmania in 1830, catching just two people.',
      },
      {
        label: '4. Truganini & Betrayal at Wybalenna',
        image: '/images/ks3_aus/aus_l4_b1_tasmania_black_war_conciliation_duterrau.jpg',
        caption: 'Benjamin Duterrau (1840): Truganini and Palawa leaders meeting missionary George Augustus Robinson before Wybalenna exile.',
        sourceTag: 'THE CONCILIATION · 1830–35',
        sourceMeta: 'Tasmanian Museum & Art Gallery',
        graphicIdx: 2,
        scale: 1.15,
        driftScale: 1.14,
        originX: 64,
        originY: 44,
        text: 'False promises achieved what redcoats could not. Nuenonne woman Truganini walked beside missionary George Robinson to stop the bloodshed. <short pause> Trusting pledges of safe return, 200 Palawa disarmed. Officials broke their word and exiled them to Wybalenna, where over 150 died.',
      },
      {
        label: '5. Yorkshire Mills & Squatter Merino Booms',
        image: '/images/upgraded/ks3-empire-gw/aus_l4_blk3_macarthur_estate_parramatta_lycett.jpg',
        caption: 'Joseph Lycett: fenced pasture and manor house on John Macarthur’s wealthy Merino wool estate near Parramatta.',
        sourceTag: 'MERINO PASTORALISM · 1830s',
        sourceMeta: 'National Library of Australia',
        midImage: '/images/australia/museum/aus_museum_holey_dollar_1813.jpg',
        midSourceTag: 'NSW HOLEY DOLLAR · 1813',
        midSourceMeta: 'National Museum · CC BY-SA 4.0',
        midCaption: 'New South Wales silver Holey Dollar struck in 1813 as colonial wool exports and pastoral wealth surged.',
        graphicIdx: 3,
        scale: 1.15,
        driftScale: 1.14,
        originX: 34,
        originY: 50,
        text: 'Meanwhile, Yorkshire wool mills 12,000 miles away sparked a mainland land grab. <short pause> Wealthy squatters drove millions of Merino sheep across the Blue Mountains without permits. Sharp hooves crushed native yam daisies and muddied creeks, sparking inland wars.',
      },
      {
        label: '6. Myall Creek Massacre & Rare Justice (1838)',
        image: '/images/ks3_aus/aus_l4_b4_myall_creek_massacre_1838_engraving.jpg',
        caption: '1841 London engraving showing mounted armed stockmen roping unarmed Wirrayaraay families during the 1838 Myall Creek massacre.',
        sourceTag: 'MYALL CREEK · 10 JUNE 1838',
        sourceMeta: 'British Library / Internet Archive',
        midImage: '/images/myall_creek_deposition_1838.jpg',
        midSourceTag: 'WILLIAM HOBBS DEPOSITION · 1838',
        midSourceMeta: 'State Archives of New South Wales',
        midCaption: '9 July 1838 handwritten deposition by station manager William Hobbs reporting the murder of peaceful Wirrayaraay families.',
        graphicIdx: 4,
        scale: 1.15,
        driftScale: 1.14,
        originX: 50,
        originY: 56,
        text: 'On 10 June 1838, eleven armed stockmen struck at Myall Creek. They roped and murdered 28 unarmed Wirrayaraay elders, women, and children. <short pause> When a first jury cleared them, Governor George Gipps called a second trial. Seven white killers were hanged.',
      },
      {
        label: '7. Wool Wealth Behind Settler Silence',
        image: '/images/upgraded/ks3-empire-gw/aus_l4_banner_glover_river_nile_1837.jpg',
        caption: 'John Glover (1837): Palawa elders and families beside Tasmania’s River Nile before forced exile emptied traditional river valleys.',
        sourceTag: 'RIVER NILE, LUTRUWITA · 1837',
        sourceMeta: 'National Gallery of Victoria',
        graphicIdx: 5,
        scale: 1.15,
        driftScale: 1.14,
        originX: 74,
        originY: 68,
        text: 'Yet those hangings did not halt frontier killings. Angry squatters vowed never to report white neighbours again. <short pause> Wool exports enriched Britain while rural violence moved underground. Poisoned flour and secret raids scarred remote sheep stations.',
      },
      {
        label: '8. Map of the Frontier Wars (1803–1840)',
        image: '/images/australia/maps/aus_map_l4_frontier_wars_tasmania_gold_rush_1803_1854.svg',
        caption: 'GIS map linking Risdon Cove, the 1830 Black Line, Wybalenna, squatter routes over the Blue Mountains, and Myall Creek.',
        sourceTag: 'FRONTIER ATLAS · 1803–1854',
        sourceMeta: 'HistoryStep GIS Atlas',
        compareImages: [
          {
            src: '/images/governor_arthur_proclamation_board_1829.jpg',
            label: '1828–30 BLACK WAR',
            sub: 'Martial law & Black Line',
            tone: 'red',
          },
          {
            src: '/images/upgraded/ks3-empire-gw/aus_l4_blk3_macarthur_estate_parramatta_lycett.jpg',
            label: '1830s WOOL BOOM',
            sub: 'Merino squatters fence land',
            tone: 'gold',
          },
          {
            src: '/images/myall_creek_deposition_1838.jpg',
            label: '1838 MYALL CREEK',
            sub: '28 murdered; 7 hanged',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'See how island and mainland frontiers connected. <short pause> In Lutruwita, martial law and Wybalenna’s broken truce broke Palawa clans. On the mainland, wool demand pushed squatters onto Wiradjuri and Wirrayaraay lands, leading to Myall Creek.',
      },
      {
        label: '9. Pull Back: Survival Through Betrayal',
        image: '/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg',
        caption: 'Despite dispossession and Wybalenna exile, Palawa communities and First Nations descendants endured across Country.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Enduring Palawa Survival',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 60,
        isPullBack: true,
        text: 'Between 1803 and 1840, wool profits bound Yorkshire directly to stolen Australian rivers. <short pause> Even after Wybalenna’s heavy toll and hidden mainland raids, Truganini’s living Palawa community endured. Claims of extinction were false.',
      },
      {
        label: '10. Verdict: From Sheep Runs to Gold Fever',
        image: '/images/ks3_aus/aus_l4_card_ouse_river_tasmania_glover_1838.jpg',
        caption: 'Pastoral wool built colonial wealth before 1851 gold strikes tripled Australia’s population overnight.',
        sourceTag: 'VERDICT · TO 1851',
        sourceMeta: 'Gold Rush Ahead',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 60,
        isPullBack: true,
        text: 'Martial law, global Merino wealth, and settler silence locked down vast pastoral empires by 1840. <short pause> Yet eleven years later, specks of bright gold near Bathurst and Ballarat reshaped Australia faster than sheep ever could.',
      },
    ]),
    quickCheck: [
      {
        q: '1. What happened during Governor George Arthur’s £30,000 "Black Line" operation in Tasmania in 1830?',
        opts: [
          'Two thousand two hundred armed men marched seven weeks across the island yet captured only two Palawa people',
          'British troops successfully rounded up every surviving Aboriginal community inside Hobart in three days',
          'Palawa elders signed a treaty dividing sheep pastures evenly with British farmers',
        ],
        ans: 0,
        fb: 'Palawa clans knew the rugged bush far better than marching redcoats and convicts, slipping straight through the cordon.',
      },
      {
        q: '2. Why was the 1838 Myall Creek Massacre trial a landmark yet deeply limited turning point?',
        opts: [
          'It persuaded every colonial squatter to hand pastoral rivers back to Wirrayaraay families',
          'It marked the first time colonial courts executed seven white men for murdering Aboriginal people, yet drove later frontier killings underground',
          'It immediately ended convict transportation to Van Diemen’s Land',
        ],
        ans: 1,
        fb: 'Governor Gipps secured convictions on a second trial, hanging seven killers, but outraged squatters built a wall of silence around remote plains.',
      },
      {
        q: '3. How did industrial Yorkshire textile mills drive inland frontier conflict in Australia during the 1830s?',
        opts: [
          'Yorkshire sailors invaded Port Jackson to seize gold nuggets from Bathurst',
          'Yorkshire factories shipped free rifles to every convict farm along the Hawkesbury River',
          'Soaring British wool demand pushed wealthy squatters to drive millions of Merino sheep across Indigenous yam fields and waterholes',
        ],
        ans: 2,
        fb: 'Merino sheep hooves destroyed staple yam daisies and fouled creeks, forcing starving First Nations clans to spear sheep and defend Country.',
      },
    ],
  },

  // LESSON 5: The Gold Rush, Eureka Stockade & The Legacy of Colonisation (1851–Present)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Gold Rush, Eureka & 1901 Legacy',
    label: 'The Gold Rush, Eureka Stockade & The Legacy of Colonisation (1851–Present)',
    takeaway: 'The 1851 Gold Rush tripled Australia’s population to 1.2 million and the 1854 Eureka Stockade won white male suffrage, yet 1901 Federation passed the White Australia Policy while First Nations campaigned until the 1992 Mabo ruling overturned terra nullius.',
    cover: {
      title: 'How Did Gold, Eureka, and 1901 Federation Reshape Australia?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the Gold Rush and Eureka Stockade build settler democracy while shutting out Chinese migrants and First Nations?',
      hookSub: 'Ballarat 1851, 30-shilling digger hunts, the Southern Cross flag at Eureka, 1901 White Australia Policy, 1938 Day of Mourning, and Mabo 1992.',
      sourceLabel: 'Key Evidence',
      provenance: 'John Black Henderson, The Eureka Stockade, Ballarat, 3 December 1854 (State Library of New South Wales)',
      image: '/images/upgraded/ks3-empire-gw/aus_l5_banner_eureka_stockade_1854_henderson.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Democracy With Limits',
        date: '1851–1901',
        top: {
          kicker: 'WHITE SETTLER GAINS',
          title: 'Secret Ballot & Male Votes',
          sub: 'Won after **Ballarat’s 1854 Eureka Stockade** ended **30s licence hunts**',
          tone: 'blue',
        },
        pill: 'YET',
        bottom: {
          kicker: 'RACIAL EXCLUSION',
          title: 'White Australia & Stolen Children',
          sub: '**1901 Federation** barred Asians and denied **First Nations citizenship**',
          tone: 'red',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Global Gold Rush',
        date: '1851–1861',
        kicker: 'BATHURST, BALLARAT & BENDIGO',
        num: '400,000 to 1.2m',
        sub: 'Over **500,000 free migrants** tripled Australia’s numbers inside **ten years**',
        tone: 'gold',
        bullets: [
          'Gold ended **eastern convict ships**; London stopped sending prisoners',
          'Reefs cut into **Wadawurrung** and **Dja Dja Wurrung Country**',
          'Bullion funded **banks, railways, and grand Melbourne avenues**',
        ],
      },
      {
        type: 'pair',
        badge: 'Taxation Without Votes',
        date: '1852–1854',
        top: {
          kicker: 'ARMY & POLICE DIGGER HUNTS',
          title: 'Flat 30-Shilling Monthly Fee',
          sub: 'Unpaid miners chained to **gum trees** even on **empty pits**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'BALLARAT REFORM LEAGUE',
          title: 'Burned Licences at Bakery Hill',
          sub: '**Ten thousand diggers** demanded fair **voting representation**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Before Dawn at Eureka',
        date: '3 Dec 1854',
        kicker: 'SOUTHERN CROSS FLAG · PETER LALOR',
        num: '15-Min Clash',
        sub: 'Nearly **300 redcoats** stormed timber walls; **22 miners** and **6 troops** died',
        tone: 'blue',
        actions: [
          {
            label: '1 · JURY ACQUITTALS',
            title: 'Public Backed the Diggers',
            sub: 'Colonial juries cleared every **rebel leader** of treason',
            tone: 'gold',
          },
          {
            label: '2 · VICTORIA REFORMS',
            title: 'Secret Ballot & Male Suffrage',
            sub: 'Replaced hated licences with a **voting Miner’s Right**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Exclusion at Federation',
        date: '1861–1901',
        top: {
          kicker: '40,000 CHINESE DIGGERS',
          title: '1861 Lambing Flat Riots',
          sub: 'Armed mobs burned Chinese tents and forced **border entry taxes**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'FEDERATION ON 1 JAN 1901',
          title: 'The White Australia Policy',
          sub: 'Rigged **dictation tests** barred non-European migrants nationwide',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Unbroken Aboriginal Fight',
        date: '1938–1992',
        kicker: 'FROM PROTEST TO NATIVE TITLE',
        num: '222 Years',
        sub: '**First Nations** resisted exclusion and **Stolen Generations** removals',
        tone: 'green',
        actions: [
          {
            label: '1 · 26 JAN 1938 DAY OF MOURNING',
            title: 'Demanded Full Citizen Rights',
            sub: '**Jack Patten** and **William Ferguson** rallied at Australian Hall',
            tone: 'gold',
          },
          {
            label: '2 · 1992 MABO HIGH COURT RULING',
            title: 'Overturned Terra Nullius',
            sub: 'Torres Strait elder **Eddie Mabo** won **Native Title** in law',
            tone: 'green',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Chapters of Modern Australia',
        date: '1851–1992',
        rows: [
          {
            kicker: '1 · 1851–54 GOLD & EUREKA',
            title: 'Wealth & Male Ballot',
            sub: '**1.2 million people** and **Southern Cross** won **voting rights**',
            tone: 'gold',
          },
          {
            kicker: '2 · 1861–1901 EXCLUSION',
            title: 'Federation’s Colour Bar',
            sub: '**White Australia Policy** shut out **40,000 Chinese** and Indigenous citizens',
            tone: 'red',
          },
          {
            kicker: '3 · 1938–92 RECKONING',
            title: 'Day of Mourning to Mabo',
            sub: '**Eddie Mabo** finally proved **Native Title** and buried *terra nullius*',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: '1851–1992',
        cards: [
          {
            kicker: 'BALLARAT DEMOCRACY',
            title: 'Eureka Won White Male Votes',
            sub: 'Ended **digger hunts** and pioneered the **secret ballot**',
            stat: '1854 REFORM',
            tone: 'blue',
          },
          {
            kicker: '1901 FEDERATION LIMIT',
            title: 'A Divided Nation Born',
            sub: '**Dictation tests** and **Stolen Generations** excluded non-whites',
            stat: '1901 BAN',
            tone: 'red',
          },
          {
            kicker: 'SOVEREIGN ENDURANCE',
            title: 'Terra Nullius Overturned',
            sub: '**1938 protests** and **1992 Mabo ruling** affirmed unbroken **Native Title**',
            stat: '1992 MABO',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Dawn Storm at Eureka, 1854',
        image: '/images/upgraded/ks3-empire-gw/aus_l5_banner_eureka_stockade_1854_henderson.jpg',
        caption: 'John Black Henderson (1854): British redcoats storming Ballarat miners behind the Eureka Stockade timber wall.',
        sourceTag: 'BALLARAT · 3 DEC 1854',
        sourceMeta: 'State Library of New South Wales',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Ballarat, 1851 to 1901. Before dawn, British redcoats charge a wooden stockade built by gold miners. How did the Gold Rush and Federation reshape Australia, and who stayed excluded?',
      },
      {
        label: '2. Democracy Built With Hard Limits',
        image: '/images/upgraded/ks3-empire-gw/aus_l5_banner_eureka_stockade_1854_henderson.jpg',
        caption: 'Charging redcoats and armed diggers locked in a 15-minute dawn clash inside Ballarat.',
        sourceTag: 'EUREKA CLASH · DEC 1854',
        sourceMeta: '22 Miners & 6 Soldiers Killed',
        graphicIdx: 0,
        scale: 1.56,
        originX: 34,
        originY: 48,
        text: 'Goldfields sparked sudden settler democracy alongside harsh racial walls. <short pause> Eureka’s beaten diggers soon won the secret ballot and male votes. Yet 1901 Federation shut out Chinese migrants and denied First Nations people citizenship.',
      },
      {
        label: '3. 1851 Gold Fever Triples the Population',
        image: '/images/aus_gold_rush.jpg',
        caption: '1850s goldfield valley painting showing sluice cradles, canvas stores, and two First Nations observers near the diggings.',
        sourceTag: 'VICTORIAN GOLDFIELDS · 1850s',
        sourceMeta: 'Over 500,000 Free Migrants',
        midImage: '/images/australia/museum/aus_museum_gold_nugget_victoria.jpg',
        midSourceTag: 'VICTORIAN GOLD NUGGET',
        midSourceMeta: 'Field Museum · CC BY 2.0',
        midCaption: 'Natural crystalline gold nugget specimen unearthed from nineteenth-century Victorian reefs.',
        graphicIdx: 1,
        scale: 1.15,
        driftScale: 1.14,
        originX: 28,
        originY: 70,
        text: 'Gold specks glittered near Bathurst in February 1851. Soon rich reefs drew crowds to Ballarat and Bendigo on Wadawurrung and Dja Dja Wurrung Country. <short pause> Over 500,000 migrants poured in. Numbers tripled from 400,000 to 1.2 million, enriching Melbourne.',
      },
      {
        label: '4. Hated 30-Shilling Digger Hunts',
        image: '/images/ks3_aus/aus_l5_b1_licence_inspected_st_gill_1852.jpg',
        caption: 'S. T. Gill (1852): armed official inspecting a gold licence beside two miners digging a claim at Forest Creek.',
        sourceTag: 'LICENCE INSPECTED · S.T. GILL 1852',
        sourceMeta: 'British Museum / NLA',
        midImage: '/images/victoria_gold_licence_1854.jpg',
        midSourceTag: 'RAFFAELLO CARBONI LICENCE · 1854',
        midSourceMeta: 'Public Record Office Victoria',
        midCaption: 'Official 17 October 1854 Victorian Gold Licence issued to Ballarat chronicler Raffaello Carboni.',
        graphicIdx: 2,
        scale: 1.15,
        driftScale: 1.14,
        originX: 50,
        originY: 42,
        text: 'Around Ballarat’s muddy creeks, troopers staged armed digger hunts twice weekly. Every miner paid a flat 30-shilling monthly licence fee, gold or empty pit. <short pause> Paying steep taxes with zero votes, ten thousand diggers burned licences at Bakery Hill.',
      },
      {
        label: '5. Southern Cross Flag & Eureka Reforms (1854)',
        image: '/images/doudiet_southern_cross_eureka_1854.jpg',
        caption: 'Charles Doudiet (1 December 1854): Ballarat miners swearing allegiance beneath the blue Southern Cross flag.',
        sourceTag: 'EUREKA OATH · 1 DEC 1854',
        sourceMeta: 'Art Gallery of Ballarat',
        midImage: '/images/ks3_aus/aus_l5_b2_eureka_flag_southern_cross_1854.jpg',
        midSourceTag: 'SURVIVING EUREKA FLAG · 1854',
        midSourceMeta: 'Eureka Centre Ballarat',
        midCaption: 'Original surviving 1854 Southern Cross flag sewn by Ballarat women for the Eureka Stockade.',
        graphicIdx: 3,
        scale: 1.14,
        driftScale: 1.14,
        originX: 48,
        originY: 44,
        text: 'Irish miner Peter Lalor stood beneath a blue Southern Cross flag in November 1854. On 3 December 1854, 300 redcoats stormed the Eureka Stockade, killing 22 miners in fifteen minutes. <short pause> Juries acquitted every rebel, winning the secret ballot and male votes.',
      },
      {
        label: '6. Chinese Miners & 1901 Federation Exclusion',
        image: '/images/chinese_gold_miners_victoria_1850s.jpg',
        caption: 'Nineteenth-century glass-plate photograph of alluvial gold mining trenches and tent camps across Victoria.',
        sourceTag: 'VICTORIAN DIGGINGS · 1850s',
        sourceMeta: '40,000+ Chinese Miners',
        midImage: '/images/imperial_federation_map.jpg',
        midSourceTag: 'IMPERIAL FEDERATION MAP · 1886',
        midSourceMeta: 'British Library / Leventhal Map Center',
        midCaption: 'Walter Crane’s 1886 British Empire map locating Australian colonies ahead of 1901 Federation.',
        graphicIdx: 4,
        scale: 1.15,
        driftScale: 1.14,
        originX: 54,
        originY: 58,
        text: 'Over 40,000 Chinese miners sifted gold across Victoria, yet faced ugly jealousy. In 1861 at Lambing Flat, white mobs burned Chinese tents. <short pause> Six colonies joined at Federation in 1901. New laws passed the White Australia Policy with rigged dictation tests.',
      },
      {
        label: '7. Stolen Generations, 1938 Protest & Mabo (1992)',
        image: '/images/upgraded/ks3-empire-gw/aus_l5_srce_day_of_mourning_hall_1938.jpg',
        caption: '26 January 1938 outside Australian Hall, Sydney: Aboriginal protesters and children demanding full citizen rights.',
        sourceTag: 'DAY OF MOURNING · 26 JAN 1938',
        sourceMeta: 'State Library of New South Wales',
        midImage: '/images/australia/museum/aus_museum_abo_call_1938.jpg',
        midSourceTag: 'THE AUSTRALIAN ABO CALL · 1938',
        midSourceMeta: 'Edited by Jack Patten · SLNSW',
        midCaption: 'First April 1938 issue of The Australian Abo Call demanding education, opportunity, and full citizen rights.',
        graphicIdx: 5,
        scale: 1.15,
        driftScale: 1.14,
        originX: 48,
        originY: 46,
        text: 'Federation shut out First Nations peoples too, while state boards snatched children into the Stolen Generations. <short pause> On 26 January 1938, Aboriginal leaders led Sydney’s Day of Mourning. Later, Eddie Mabo won the 1992 Native Title case, burying terra nullius.',
      },
      {
        label: '8. Three Forces Reshaping Modern Australia',
        image: '/images/ks3_aus/aus_l5_card_forest_creek_diggings_gill_1852.jpg',
        caption: 'S. T. Gill (1852): bustling goldfield street of newspaper huts, gold buyers, and mounted police in Victoria.',
        sourceTag: 'FOREST CREEK · 1852',
        sourceMeta: 'National Library of Australia',
        compareImages: [
          {
            src: '/images/doudiet_southern_cross_eureka_1854.jpg',
            label: '1854 EUREKA',
            sub: 'Secret ballot & male votes',
            tone: 'blue',
          },
          {
            src: '/images/chinese_gold_miners_victoria_1850s.jpg',
            label: '1861–1901 BAR',
            sub: 'Lambing Flat & White Australia',
            tone: 'red',
          },
          {
            src: '/images/upgraded/ks3-empire-gw/aus_l5_srce_day_of_mourning_hall_1938.jpg',
            label: '1938–92 RIGHTS',
            sub: 'Day of Mourning & Mabo',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 44,
        originY: 54,
        text: 'Compare Australia’s uneven path to equal rights. <short pause> First, 1851 gold and Eureka won white male ballots. Next, 1901 Federation wrote racial bars into law. Finally, protest from 1938 to Eddie Mabo overturned terra nullius.',
      },
      {
        label: '9. Pull Back: Who Won Equal Rights?',
        image: '/images/upgraded/ks3-empire-gw/aus_l5_banner_eureka_stockade_1854_henderson.jpg',
        caption: 'The struggle started on Ballarat goldfields widened only after a century of Aboriginal civil-rights resistance.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Democracy & Exclusion',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'From 1851 to 1901, gold made Australia rich and self-governing for white men, while shutting others out. <short pause> True legal honesty awaited 1992. That year, judges overturned Cook’s legal fiction after 222 years.',
      },
      {
        label: '10. Verdict: 65,000 Years Unbroken',
        image: '/images/upgraded/ks3-empire-gw/aus_l5_banner_eureka_stockade_1854_henderson.jpg',
        caption: 'Across invasion, resistance, convict labour, gold, and Federation, First Nations survival anchors Australian history.',
        sourceTag: 'UNIT VERDICT · 1770–1901+',
        sourceMeta: 'Sovereignty & Survival',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Settler rule brought penal chains, wool empires, gold votes, and 1901 Federation laws. <short pause> Yet from Kamay and Pemulwuy to Lutruwita and Mabo, First Nations survival and land rights never broke.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Ballarat gold miners build the Eureka Stockade beneath the Southern Cross flag in late 1854?',
        opts: [
          'They wanted Victoria to rejoin the British prison hulk system',
          'They protested armed police digger hunts and paying a flat 30-shilling monthly licence tax with zero voting rights',
          'They demanded higher taxes against wool squatters in New South Wales',
        ],
        ans: 1,
        fb: 'Miners protested "taxation without representation", and public sympathy after the 15-minute clash forced Victoria to introduce the secret ballot and male suffrage.',
      },
      {
        q: '2. How did the newly federated Australian Parliament enforce the 1901 White Australia Policy?',
        opts: [
          'By passing a rigged dictation test in the Immigration Restriction Act to exclude non-European migrants',
          'By granting equal citizenship and full land title to every First Nations elder',
          'By banning British ships from docking in Melbourne Harbour',
        ],
        ans: 0,
        fb: 'Officials could force unwanted non-European arrivals to write fifty words dictated in any European language, guaranteeing rejection.',
      },
      {
        q: '3. What landmark legal myth did Torres Strait Islander Eddie Mabo’s 1992 High Court victory finally overturn?',
        opts: [
          'The 1786 Bloody Code prison laws',
          'The 30-shilling Victorian gold mining licence',
          'The 222-year colonial fiction of terra nullius, recognising Indigenous Native Title in law',
        ],
        ans: 2,
        fb: 'Mabo proved his Meriam family’s unbroken customary ownership of gardens on Mer (Murray Island), forcing the High Court to abolish terra nullius.',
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

      for (const field of ['image', 'midImage']) {
        const p = b[field];
        if (!p) continue;
        lessonImgs.add(p);
        if (/\/ki_|_portrait|_cameo_|james_cook\.jpg|blackstone|arthur_phillip\.jpg|john_macarthur\.jpg|bennelong\.jpg|bennelong_neagle/i.test(p)) {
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
