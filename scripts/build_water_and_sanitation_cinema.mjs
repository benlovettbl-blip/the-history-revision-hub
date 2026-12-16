#!/usr/bin/env node
/**
 * scripts/build_water_and_sanitation_cinema.mjs
 *
 * Authors `data/quick_story_cinema/water_and_sanitation.json` (6 lessons / 60 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: Water and Sanitation Through Time (`water_and_sanitation`)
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

const UNIT_ID = 'water_and_sanitation';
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
  if (y === 1600) return 'sixteen hundred';
  if (y === 1700) return 'seventeen hundred';
  if (y === 1800) return 'eighteen hundred';
  if (y === 1900) return 'nineteen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyWaterAndSanitationPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals BEFORE date/number expansion
  s = s
    .replace(/\bQueen\s+Elizabeth\s+I(['’]s)?\b/g, (_, p) => `Queen Elizabeth the First${p || ''}`)
    .replace(/\bElizabeth\s+I(['’]s)?\b/g, (_, p) => `Elizabeth the First${p || ''}`)
    .replace(/\bKing\s+James\s+I(['’]s)?\b/g, (_, p) => `King James the First${p || ''}`)
    .replace(/\bJames\s+I(['’]s)?\b/g, (_, p) => `James the First${p || ''}`)
    .replace(/\bKing\s+Richard\s+II(['’]s)?\b/g, (_, p) => `King Richard the Second${p || ''}`)
    .replace(/\bRichard\s+II(['’]s)?\b/g, (_, p) => `Richard the Second${p || ''}`);

  // British spoken ordinal dates BEFORE year/number expansion
  s = expandBritishDatesForSpeech(s);

  // AD dates and ranges
  s = s
    .replace(/\bAD\s*43[–-]410\b/g, 'A D forty-three to four hundred and ten')
    .replace(/\bAD\s*43\b/g, 'A D forty-three')
    .replace(/\bAD\s*410\b/g, 'A D four hundred and ten')
    .replace(/\bAD\s*(\d{1,3})\b/g, (_, n) => `A D ${numberToBritishWords(Number(n))}`)
    .replace(/\bc\.\s*(\d{4})\b/gi, (_, y) => `around ${yearToSpoken(y)}`);

  // Currency, temperatures, decimals & percentages
  s = s
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)\s*°C\b/gi, (_, n) => `${numberToBritishWords(Number(n))} degrees Celsius`)
    .replace(/\b2\.5\s+million\b/gi, 'two point five million')
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans, decades & possessive years (1000–1999)
  s = s
    .replace(/\b(1[0-9]{3})[–-](1[0-9]{3})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[0-9]{3})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1660s\b/g, 'sixteen sixties')
    .replace(/\b1830s\b/g, 'eighteen thirties')
    .replace(/\b1840s\b/g, 'eighteen forties')
    .replace(/\b1850s\b/g, 'eighteen fifties')
    .replace(/\b1860s\b/g, 'eighteen sixties')
    .replace(/\b(1[0-9]{3})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d+)\+(?!\d)/g, (_, n) => `over ${numberToBritishWords(Number(n))}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit years (1000–1999)
  s = s.replace(/\b(1[0-9]{3})\b/g, (_, y) => yearToSpoken(y));

  // Remaining small numerals (1–999)
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Consistent British pronunciation dictionary across ALL beats b0–b9
  const phonetics = [
    // Acronyms & honorifics
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
    [/\bDr\b\.?/g, 'Doctor'],
    [/\bSt\s+Giles\b/g, 'Saint Jiles'],

    // Required Prompt Names & Terms (consistent across all beats b0–b9)
    [/\bCloaca\s+Maxima(['’]s)?\b/gi, (_, p) => `Klo-ay-kah Mak-si-mah${p || ''}`],
    [/\bSir\s+John\s+Harington(['’]s)?\b/g, (_, p) => `Sir John Ha-ring-tun${p || ''}`],
    [/\bHarington(['’]s)?\b/g, (_, p) => `Ha-ring-tun${p || ''}`],
    [/\bSir\s+Hugh\s+Myddelton(['’]s)?\b/g, (_, p) => `Sir Hugh Mid-ul-tun${p || ''}`],
    [/\bMyddelton(['’]s)?\b/g, (_, p) => `Mid-ul-tun${p || ''}`],
    [/\bSamuel\s+Pepys(['’]s)?\b/g, (_, p) => `Samuel Peeps${p || ''}`],
    [/\bPepys(['’]s)?\b/g, (_, p) => `Peeps${p || ''}`],
    [/\bSir\s+Joseph\s+Bazalgette(['’]s)?\b/g, (_, p) => `Sir Joseph Baz-ul-jet${p || ''}`],
    [/\bJoseph\s+Bazalgette(['’]s)?\b/g, (_, p) => `Joseph Baz-ul-jet${p || ''}`],
    [/\bBazalgette(['’]s)?\b/g, (_, p) => `Baz-ul-jet${p || ''}`],

    // Roman, Medieval, Early Modern & Victorian Curriculum Terms
    [/\bAquae\s+Sulis\b/g, 'Ak-wy Soo-liss'],
    [/\bLondinium\b/g, 'Lon-din-ee-um'],
    [/\bEboracum\b/g, 'Eb-or-ay-kum'],
    [/\bLindum\b/g, 'Lin-dum'],
    [/\bHousesteads\b/g, 'House-steds'],
    [/\bFishbourne\b/g, 'Fish-born'],
    [/\bRomanitas\b/g, 'Ro-mah-nee-tahs'],
    [/\bthermae\b/gi, 'ther-my'],
    [/\bhypocaust\b/gi, 'hy-poh-kawst'],
    [/\bstrigils\b/gi, 'strij-ulz'],
    [/\bstrigil\b/gi, 'strij-ul'],
    [/\bcastella\b/gi, 'kas-tel-ah'],
    [/\btersorium\b/gi, 'ter-sor-ee-um'],
    [/\bplumbism\b/gi, 'plum-biz-um'],
    [/\bfistulae\b/gi, 'fis-tyoo-ly'],
    [/\bfistula\b/gi, 'fis-tyoo-lah'],
    [/\bfrigidarium\b/gi, 'frij-id-air-ee-um'],
    [/\bSherbourne\b/g, 'Sher-born'],
    [/\bCanterbury\b/g, 'Kan-ter-bree'],
    [/\bPrior\s+Wibert\b/g, 'Pry-or Wy-bert'],
    [/\bTitchfield\b/g, 'Titch-feeld'],
    [/\bIslington\b/g, 'Iz-ling-tun'],
    [/\bHertfordshire\b/g, 'Hart-fud-sher'],
    [/\bSouthwark\b/g, 'Suth-uk'],
    [/\bThames\b/g, 'Temz'],
    [/\bSoho\b/g, 'So-ho'],
    [/\bBenjamin\s+Disraeli(['’]s)?\b/g, (_, p) => `Benjamin Diz-ray-lee${p || ''}`],
    [/\bDisraeli(['’]s)?\b/g, (_, p) => `Diz-ray-lee${p || ''}`],
    [/\bLouis\s+Pasteur(['’]s)?\b/g, (_, p) => `Loo-ee Pas-ter${p || ''}`],
    [/\bPasteur(['’]s)?\b/g, (_, p) => `Pas-ter${p || ''}`],
    [/\bRobert\s+Koch(['’]s)?\b/g, (_, p) => `Robert Kokh${p || ''}`],
    [/\bKoch(['’]s)?\b/g, (_, p) => `Kokh${p || ''}`],
    [/\blaissez-faire\b/gi, 'lay-say fair'],
    [/\bPortsmouth\b/g, 'Ports-muth'],
    [/\bEastney\b/g, 'Eest-nee'],
    [/\bClerkenwell\b/g, 'Klahk-en-wel'],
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
      ttsText: applyWaterAndSanitationPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — From Roman Stone Pipes to Restoration London
  // =========================================================================

  // LESSON 1: Roman Water Engineering: Aqueducts, Baths & Sewers (AD 43–410)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'Roman Aqueducts, Baths & Sewers',
    label: 'Roman Water Engineering: Aqueducts, Baths & Sewers',
    takeaway: 'Roman engineers built aqueducts, heated baths, and flushed sewers to show off imperial power, yet shared sponges, lead pipes, and the AD 410 exit ended their progress.',
    cover: {
      title: 'Did Roman Water Engineering Protect Britons or Show Off Power?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Did Roman aqueducts, heated baths, and sewers protect ordinary Britons or showcase imperial pride?',
      hookSub: 'Aquae Sulis hot baths, stone gravity aqueducts, Housesteads latrines, and the AD 410 collapse.',
      sourceLabel: 'Key Evidence',
      provenance: 'The Great Roman Bath at Aquae Sulis (Bath, Somerset), fed by geothermal hot springs · c. AD 70',
      image: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Urban Shock',
        date: 'AD 43',
        top: {
          kicker: 'BEFORE ROME',
          title: 'Scattered Celtic Villages',
          sub: 'Small roundhouses used **field cesspits** far from clean **streams**',
          tone: 'green',
        },
        connector: '→',
        bottom: {
          kicker: 'WALLED CITIES',
          title: 'Londinium & Eboracum',
          sub: 'Claudius brought **four legions** and crowded towns needing fresh **drains**',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Gravity Hydraulics',
        date: 'c. AD 43–100',
        kicker: 'HILL SPRINGS TO TOWNS',
        num: 'Downward Slope',
        sub: 'Roman builders brought **upland water** into towns without steam engines',
        actions: [
          {
            label: '1 · STONE AQUEDUCTS',
            title: 'Gentle Gravity Channels',
            sub: 'Carried clean water for miles into **Lindum** and **castella** tanks',
            tone: 'blue',
          },
          {
            label: '2 · CLOACA MAXIMA & LEAD',
            title: 'Drains & Pressurised Pipes',
            sub: 'Copied Rome’s **Cloaca Maxima** and laid **lead pipes** to fountains',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Public Thermae',
        date: 'c. AD 100',
        kicker: 'AQUAE SULIS BATHS',
        num: '1 Copper Coin',
        sub: 'Ordinary citizens washed daily inside heated **public bathhouses**',
        tone: 'gold',
        bullets: [
          'Underground **hypocaust** furnaces warmed floors on stacked brick pillars',
          'Bathers scraped off olive oil and grime with a curved bronze **strigil**',
          'Rich villas like **Fishbourne Palace** enjoyed private hot pools and mosaics',
        ],
      },
      {
        type: 'clash',
        badge: 'Hidden Hazards',
        date: 'c. AD 150',
        top: {
          kicker: 'IMPRESSIVE STONEWORK',
          num: 'Flushed Latrines',
          sub: 'At **Housesteads** fort, bath water flushed **stone toilet seats** daily',
          tone: 'blue',
        },
        pill: 'YET',
        bottom: {
          kicker: 'INVISIBLE DANGERS',
          title: 'Worms & Lead Poisoning',
          sub: 'Shared **tersorium** sponges spread gut bugs while **lead pipes** caused **plumbism**',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Romanitas & Collapse',
        date: 'AD 410',
        top: {
          kicker: 'IMPERIAL PRESTIGE',
          title: 'Built to Display Romanitas',
          sub: 'Aqueducts relied on **army engineers** and imperial **tax money**',
          tone: 'indigo',
        },
        connector: '→',
        bottom: {
          kicker: 'LEGIONS WITHDRAW',
          title: '1,000-Year Sanitation Void',
          sub: 'In **AD 410**, pipes were melted down and **aqueducts** choked with silt',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Social Contrast',
        date: 'AD 43–410',
        top: {
          kicker: 'ORDINARY TOWNSFOLK',
          title: 'Public Baths & Shared Sponges',
          sub: 'Cheap entry brought **daily washing** alongside **stomach parasites**',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: 'ROMAN ELITES',
          title: 'Private Villas, Private Lead',
          sub: 'Comfort at **Fishbourne** still exposed owners to **toxic lead**',
          tone: 'gold',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Roman Truths',
        date: 'AD 43–410',
        rows: [
          {
            kicker: '1 · ENGINEERING SKILL',
            title: 'Aqueducts & Hypocaust Heat',
            sub: '**Gravity channels** and heated floors outclassed **Iron Age** villages',
            tone: 'blue',
          },
          {
            kicker: '2 · NO GERM SCIENCE',
            title: 'Shared Sponges & Plumbism',
            sub: 'Dirty **bath pools** and **lead pipes** harmed both soldiers and elites',
            tone: 'red',
          },
          {
            kicker: '3 · FRAGILE LEGACY',
            title: 'Collapsed After AD 410',
            sub: 'Without **Roman taxes**, piped water vanished from British towns',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: 'AD 43–410',
        cards: [
          {
            kicker: 'REAL ACHIEVEMENT',
            title: 'Gravity Pipes & Clean Springs',
            sub: '**Aqueducts**, fountains, and **thermae** washed packed towns daily',
            stat: 'GREAT SKILL',
            tone: 'blue',
          },
          {
            kicker: 'HIDDEN LIMITS',
            title: 'Lead Pipes & Shared Sponges',
            sub: 'Romans lacked **germ knowledge**, spreading **gut worms** and **plumbism**',
            stat: 'NO GERM PROOF',
            tone: 'red',
          },
          {
            kicker: 'FINAL VERDICT',
            title: 'Built for Romanitas, Lost in 410',
            sub: 'Pride drove grand **stonework** that collapsed once **legions** left',
            stat: 'IMPERIAL PRIDE',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Roman Britain’s Water',
        image: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
        caption: 'The Great Roman Bath at Aquae Sulis (Bath), continuously fed by hot geothermal springs through Roman lead channels.',
        sourceTag: 'AQUAE SULIS · c. AD 70',
        sourceMeta: 'Geothermal Great Bath, Somerset',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 54,
        text: 'Roman Britain, AD 43 to 410. Busy walled cities needed fresh water and drains. Did Roman water engineering protect Britons or show off imperial luxury?',
      },
      {
        label: '2. Celtic Villages to Packed Cities',
        image: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
        caption: 'Torchlit stone colonnades framing the steaming public bathhouse pool at Aquae Sulis in Roman Bath.',
        sourceTag: 'URBAN SHOCK · AD 43',
        sourceMeta: 'Aquae Sulis bathhouse colonnade',
        graphicIdx: 0,
        scale: 1.56,
        originX: 28,
        originY: 50,
        text: 'Before Rome arrived, Celtic families lived in scattered roundhouses beside clean streams. <short pause> In AD 43, Emperor Claudius invaded with four legions. Cramming thousands into walled cities like Londinium fouled local rivers and risked sudden disease.',
      },
      {
        label: '3. Gravity Aqueducts & Castella',
        image: '/images/ks3_was/was_l1_b1_pont_du_gard_aqueduct.jpg',
        midImage: '/images/water_and_sanitation/maps/was7_map_l1_roman_britain_aqueducts_baths_ad43_410.svg',
        midSourceTag: 'ROMAN BRITAIN MAP · AD 43–410',
        midSourceMeta: 'Aqueducts, baths & stone sewers',
        midCaption: 'GIS map of Roman Britain’s aqueducts, baths, and latrines at Londinium, Lindum, Aquae Sulis, and Housesteads.',
        caption: 'The Pont du Gard Roman aqueduct carrying spring water along an upper stone channel on a gentle downward gradient.',
        sourceTag: 'GRAVITY FLOW · AQUEDUCT',
        sourceMeta: 'Three-tiered Roman stone aqueduct',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 32,
        text: 'Roman army builders tapped clean hill springs without engines. <short pause> At Lindum in Lincoln, stone aqueducts sloped gently downward for miles. Fresh water poured into high castella tanks feeding street fountains, fort ditches, and rich villas.',
      },
      {
        label: '4. Cloaca Maxima & Lead Pipes',
        image: '/images/ocr_foundations_of_rome/cinema/c04_cloaca_maxima_piranesi.jpg',
        midImage: '/images/roman_lead_water_pipe_bath.jpg',
        midSourceTag: 'AQUAE SULIS · FISTULA PIPE',
        midSourceMeta: 'Soldered Roman lead water pipe',
        midCaption: 'Excavated Roman lead water pipe (fistula) laid inside a carved stone channel at Bath.',
        caption: 'Piranesi’s etching of Rome’s great arched sewer outlet, the Cloaca Maxima, emptying into the River Tiber.',
        sourceTag: 'CLOACA MAXIMA · ROMAN SEWER',
        sourceMeta: 'Great stone outlet sewer arch',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 64,
        originY: 56,
        text: 'Inspired by Rome’s giant stone drain, the Cloaca Maxima, British forts laid underground sewers. <short pause> Meanwhile, Roman plumbers folded lead sheets into soldered pipes. Water travelled under pressure straight into bathhouses and grand governor palaces.',
      },
      {
        label: '5. Public Thermae & Bronze Strigils',
        image: '/images/ks3_was/was_l1_s1_roman_bathhouse_cutaway_wellcome.jpg',
        midImage: '/images/water_and_sanitation/museum_01_roman_bronze_strigil_met.jpg',
        midSourceTag: 'MUSEUM ARTEFACT · MET CC0',
        midSourceMeta: 'Roman curved bronze strigil',
        midCaption: 'Curved bronze strigil used with olive oil to scrape sweat and dirt from bathers’ skin.',
        caption: 'Eighteenth-century cutaway engraving showing blazing underfloor hypocaust fires heating Roman bathhouse chambers.',
        sourceTag: 'THERMAE CUTAWAY · WELLCOME',
        sourceMeta: 'Underfloor fires & heated plunge pools',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 58,
        originY: 66,
        text: 'For one tiny copper coin, citizens entered heated public baths called thermae. <short pause> Underground hypocaust furnaces warmed stone floors and pools. Without soap, bathers rubbed on olive oil and scraped away grime using curved bronze strigils.',
      },
      {
        label: '6. Luxury Villas & Hidden Lead',
        image: '/images/ks3_was/was_l1_b2_roman_hypocaust_pilae_bath.jpg',
        caption: 'Stacked terracotta pilae brick pillars beneath Aquae Sulis supporting the heated bathhouse floor.',
        sourceTag: 'HYPOCAUST PILAE · BATH',
        sourceMeta: 'Excavated terracotta heat pillars',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 60,
        text: 'Wealthy elites enjoyed heated mosaic bath suites at places like Fishbourne Palace. <short pause> Yet rich and poor faced unseen dangers. Because firewood cost money, public bath water stayed unchanged, while lead pipes caused slow lead poisoning called plumbism.',
      },
      {
        label: '7. Housesteads Latrines & AD 410',
        image: '/images/ks3_was/was_l1_b3_housesteads_roman_latrine.jpg',
        caption: 'Communal stone latrine at Housesteads Fort on Hadrian’s Wall with running wastewater drain and floor channel.',
        sourceTag: 'HOUSESTEADS · HADRIAN’S WALL',
        sourceMeta: 'Communal stone fort latrine',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 62,
        text: 'At Housesteads fort, soldiers shared long toilet benches above rushing bath waste. <short pause> Each man rinsed a shared sponge on a stick, called a tersorium, spreading gut worms. When legions left in AD 410, taxes vanished and aqueducts crumbled.',
      },
      {
        label: '8. Three Roman Patterns Compared',
        image: '/images/ks3_was/was_l1_s4_fishbourne_cupid_dolphin_mosaic.jpg',
        caption: 'Cupid riding a dolphin mosaic from Fishbourne Roman Palace, symbolising elite imperial Romanitas.',
        sourceTag: 'FISHBOURNE PALACE · MOSAIC',
        sourceMeta: 'Three-part synthesis of Roman Britain',
        compareImages: [
          {
            src: '/images/ks3_was/was_l1_b1_pont_du_gard_aqueduct.jpg',
            label: 'AQUEDUCTS',
            sub: 'Gravity springs fed towns',
            tone: 'blue',
          },
          {
            src: '/images/ks3_was/was_l1_s1_roman_bathhouse_cutaway_wellcome.jpg',
            label: 'THERMAE',
            sub: 'Hypocaust heat & strigils',
            tone: 'gold',
          },
          {
            src: '/images/ks3_was/was_l1_b3_housesteads_roman_latrine.jpg',
            label: 'HIDDEN RISKS',
            sub: 'Tersorium & lead pipes',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 46,
        text: 'Three strands explain Roman sanitation. <short pause> Gravity aqueducts and hypocaust baths brought real washing habits. Yet shared sponges and lead pipes spread worms and plumbism. Without Roman taxes after AD 410, piped water ended.',
      },
      {
        label: '9. Pull Back: Pride Over Science',
        image: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
        caption: 'Roman Aquae Sulis showcases monumental stone engineering built to express Romanitas.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Aquae Sulis · Romanitas & limits',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'Roman governors built marble baths to show off Romanitas, imperial pride, not to fight unseen germs. <short pause> Still, clean springs and public sewers raised daily hygiene far above medieval towns.',
      },
      {
        label: '10. Verdict: Lost With the Empire',
        image: '/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg',
        caption: 'After AD 410, Britain went a thousand years without municipal piped water.',
        sourceTag: 'VERDICT · AD 410 COLLAPSE',
        sourceMeta: 'Towards medieval boroughs',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'When Roman legions marched out in AD 410, scavengers pried up lead pipes and weeds split dry aqueduct arches. <short pause> Next, we see how growing medieval towns and wealthy abbeys tackled rising filth.',
      },
    ]),
    quickCheck: [
      {
        q: 'How did Roman engineers move spring water miles into towns without engines?',
        opts: [
          'They built stone aqueducts along a gentle downward slope using gravity',
          'They used wind-powered waterwheels at every city gate',
          'They forced town prisoners to haul leather buckets up stone ladders',
        ],
        ans: 0,
        fb: 'Engineers surveyed upland springs and built aqueducts on a steady downward gradient into high castella distribution tanks.',
      },
      {
        q: 'What hidden danger still spread stomach worms inside Roman public latrines like Housesteads?',
        opts: [
          'Bathers refused to sit near warm hypocaust rooms',
          'Soldiers shared a communal sea sponge on a stick called a tersorium',
          'Roman aqueducts pumped salty seawater into city fountains',
        ],
        ans: 1,
        fb: 'Rinsing a shared tersorium in a shallow floor groove and sitting in rarely drained baths spread gut parasites, while lead pipes caused plumbism.',
      },
      {
        q: 'Why did Roman piped water systems decay across Britain after AD 410?',
        opts: [
          'Celtic leaders banned stone bathhouses across every town',
          'Earthquakes shattered every Roman arch across southern England',
          'Legions withdrew, ending the central tax funds and army engineers needed to maintain them',
        ],
        ans: 2,
        fb: 'Roman aqueducts relied on imperial taxes and military engineers; once Rome pulled out in AD 410, channels silted up and lead was melted down.',
      },
    ],
  },

  // LESSON 2: Medieval Towns, Monasteries & Public Health (1100–1388)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Medieval Towns, Abbeys & Plague',
    label: 'Medieval Towns, Monasteries & Public Health',
    takeaway: 'Medieval towns passed hygiene laws and hired gong farmers, while rich monasteries piped pure water—but boroughs lacked taxes, pumps, and germ science to stop the 1348 Black Death.',
    cover: {
      title: 'Why Did Medieval Towns Struggle to Stay Clean?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did crowded medieval boroughs struggle with street filth while wealthy monasteries enjoyed clean piped water?',
      hookSub: 'Butchers’ gutters, gong farmers, Canterbury’s five settling tanks, the 1348 Black Death, and £20 river fines.',
      sourceLabel: 'Key Evidence',
      provenance: 'Fourteenth-century street butcher stall weighing meat and slaughtering livestock in town · Tacuinum Sanitatis',
      image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Borough Filth',
        date: '1100–1250',
        top: {
          kicker: 'CROWDED MARKET LANES',
          title: 'Zero Sewers in Growing Boroughs',
          sub: '**Butchers** dumped animal guts while **tanners** poured foul waste into gutters',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'DRINKING DANGER',
          title: 'Porous Cesspits Near Wells',
          sub: 'Backyard **toilets** leaked straight into shallow **drinking water**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Town Clean-Up',
        date: 'c. 1150–1314',
        kicker: 'CIVIC EFFORT WITHOUT TAXES',
        num: 'Two Town Fixes',
        sub: 'Borough bailiffs and citizens **fought filth** without central pipes',
        actions: [
          {
            label: '1 · GONG FARMERS & RAKERS',
            title: 'Shovelled Nightsoil Out',
            sub: 'Paid nightmen emptied **cesspits** and **rakers** swept horse dung',
            tone: 'gold',
          },
          {
            label: '2 · COURT LEET FINES',
            title: 'Judges Punished Dumpers',
            sub: 'Fined butchers and citizens piping **privies** into streets',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Town vs Monastery',
        date: 'c. 1165',
        top: {
          kicker: 'ORDINARY BOROUGH',
          num: 'Muddy Gutters',
          sub: 'Shared rivers carried **dye, urine**, and offal past drinking steps',
          tone: 'red',
        },
        pill: 'CONTRAST',
        bottom: {
          kicker: 'CHRISTCHURCH PRIORY',
          title: '5 Settling Tanks & Lead Pipes',
          sub: 'Church wealth filtered clean **spring water** and flushed **stone latrines**',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Monastic Discipline',
        date: '1165–1300',
        kicker: 'WEALTH & HYGIENE RULES',
        num: 'Pure Springs',
        sub: 'Abbeys like **Canterbury** and **Fountains** kept strict daily washing',
        tone: 'green',
        bullets: [
          'Five **settling tanks** trapped grit before spring water reached kitchens',
          'Diverted streams ran beneath stone toilets to sweep waste cleanly out',
          'Monks washed hands with bronze ewers before **meals and prayer**',
        ],
      },
      {
        type: 'pair',
        badge: '1348 Catastrophe',
        date: '1348–1350',
        top: {
          kicker: 'RAT FLEAS ON SHIPS',
          title: 'Black Death Killed 50%',
          sub: 'Port arrivals swept Britain in **eighteen months**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'MIASMA & PRAYER',
          title: 'Doctors Blamed Bad Air',
          sub: 'Councils lit **bonfires** and dug mass graves without knowing **germs**',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'First National Law',
        date: '1388',
        top: {
          kicker: 'STATUTE OF CAMBRIDGE',
          title: 'Huge £20 River Fines',
          sub: 'Parliament banned dumping **dung and guts** into ditches or **rivers**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'MISSING ENFORCEMENT',
          title: 'No Full-Time Inspectors',
          sub: 'Towns like **Coventry** tried hard yet lacked **taxes** and **pumps**',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Medieval Realities',
        date: '1100–1388',
        rows: [
          {
            kicker: '1 · TOWN STRUGGLES',
            title: 'Gong Farmers & Court Leet',
            sub: 'Citizens hated dirt yet shared **leaking cesspits** and **fouled rivers**',
            tone: 'gold',
          },
          {
            kicker: '2 · ABBEY PRIVILEGE',
            title: 'Canterbury’s 5 Settling Tanks',
            sub: '**Church wealth** funded lead pipes ordinary **boroughs** could not afford',
            tone: 'green',
          },
          {
            kicker: '3 · PLAGUE & LAW',
            title: '1348 Black Death & 1388 Act',
            sub: '**Miasma** ideas shaped **£20 fines** with no **inspections**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1400',
        cards: [
          {
            kicker: 'NOT LAZY OR IGNORANT',
            title: 'Boroughs Fought Filth Hard',
            sub: '**Rakers, gong farmers**, and **£20 fines** battled street waste daily',
            stat: 'CIVIC EFFORT',
            tone: 'gold',
          },
          {
            kicker: 'MONEY & KNOWLEDGE GAP',
            title: 'Abbeys Proved Wealth Counted',
            sub: '**Canterbury** piped pure springs while towns lacked **taxes** and **germ proof**',
            stat: '50% DIED',
            tone: 'red',
          },
          {
            kicker: 'FINAL VERDICT',
            title: 'No Taxes, Pumps, or Germs',
            sub: 'Good laws stalled without **regular taxes**, piped water, or **science**',
            stat: 'TAX & SCIENCE GAP',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Medieval Boroughs & Abbeys',
        image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
        caption: 'Medieval market butcher weighing and slaughtering meat in an open town stall (Tacuinum Sanitatis, 14th century).',
        sourceTag: 'MEDIEVAL BOROUGH · c. 1380',
        sourceMeta: 'Butcher stall & market trade',
        graphicIdx: 0,
        scale: 1,
        originX: 46,
        originY: 54,
        text: 'Medieval Britain, 1100 to 1388. Busy market towns grew back without Roman pipes. Why did medieval boroughs stay filthy while monasteries stayed clean?',
      },
      {
        label: '2. Butchers, Tanners & Cesspits',
        image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
        caption: 'Town butcher slaughtering livestock right beside crowded timber street stalls and open gutters.',
        sourceTag: 'STREET FILTH · MEDIEVAL TRADE',
        sourceMeta: 'Butchers & tanners in market lanes',
        graphicIdx: 0,
        scale: 1.54,
        originX: 28,
        originY: 66,
        text: 'By 1200, tall timber houses leaned over narrow market boroughs. <short pause> Backyard toilets sat steps from shallow drinking wells. Butchers tossed animal guts into gutters, tanners soaked hides in stale urine, and dyers fouled drinking rivers.',
      },
      {
        label: '3. Gong Farmers & Court Leet Fines',
        image: '/images/ks3_was/was_l2_b1_medieval_court_roll_manuscript.jpg',
        midImage: '/images/richard_and_john/l04_b2_luttrell_watermill.jpg',
        midSourceTag: 'LUTTRELL PSALTER · c. 1330',
        midSourceMeta: 'Medieval river stream & watermill',
        midCaption: 'Fourteenth-century Luttrell Psalter scene showing a rural river watermill and reed fish traps.',
        caption: 'Medieval parchment court roll recording local fines against householders and tradesmen causing street filth.',
        sourceTag: 'COURT LEET ROLL · 14TH CENTURY',
        sourceMeta: 'Borough rules & nuisance fines',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 44,
        text: 'Townfolk did not simply accept dirt. <short pause> After dark, hired gong farmers dug out overflowing cesspits and hauled carts to fields. By day, street rakers swept dung while Court Leet judges fined messy butchers and landlords.',
      },
      {
        label: '4. Canterbury Priory’s Waterworks',
        image: '/images/canterbury_waterworks_plan_1165.jpg',
        midImage: '/images/ks3_was/was_l2_b2_canterbury_priory_water_tower.jpg',
        midSourceTag: 'CANTERBURY · PRIOR WIBERT’S TOWER',
        midSourceMeta: 'Norman monastic water tower (lavatorium)',
        midCaption: 'Prior Wibert’s stone water tower at Christchurch Priory, Canterbury, feeding monastic washbasins.',
        caption: 'The c. 1165 Eadwine Psalter waterworks plan mapping Christchurch Priory’s spring pipes and settling tanks.',
        sourceTag: 'EADWINE PSALTER · c. 1165',
        sourceMeta: 'Trinity College Cambridge plan',
        graphicIdx: 2,
        scale: 1.14,
        driftScale: 1.15,
        originX: 46,
        originY: 46,
        text: 'Inside rich monasteries, water smelled far cleaner. <short pause> Around 1165, Prior Wibert at Christchurch Priory in Canterbury piped pure hill springs underground. Five stone settling tanks trapped grit before filtered water reached monastic kitchens.',
      },
      {
        label: '5. Diverted Streams & Abbey Rules',
        image: '/images/ks3_was/was_l2_s2_titchfield_abbey_monastic_ruins.jpg',
        midImage: '/images/water_and_sanitation/museum_02_medieval_lion_aquamanile_met.jpg',
        midSourceTag: 'BRONZE AQUAMANILE · MET CC0',
        midSourceMeta: 'Medieval handwashing water vessel',
        midCaption: 'Cast bronze lion aquamanile used to pour clean water over hands before meals and worship.',
        caption: 'Ruined medieval abbey precinct at Titchfield, where monastic communities followed strict rules of cleanliness.',
        sourceTag: 'MONASTIC HYGIENE · ENGLISH HERITAGE',
        sourceMeta: 'Abbey drainage & washing rules',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'Wealthy abbeys like Fountains Abbey in Yorkshire diverted streams straight beneath stone toilet rows. <short pause> Monks washed hands with bronze water vessels before meals. Medieval builders clearly understood clean plumbing whenever Church wealth paid the bill.',
      },
      {
        label: '6. 1348 Black Death & Miasma Panic',
        image: '/images/aqa_health_people/l04_s1_merchant_cog_ship.jpg',
        midImage: '/images/ks3_was/was_l2_b3_lieferinxe_plague_burial_1497.jpg',
        midSourceTag: 'PLAGUE BURIAL · WALTERS ART MUSEUM',
        midSourceMeta: 'Mass graves during medieval plague',
        midCaption: 'Josse Lieferinxe painting showing shrouded plague victims lowered into graves while townsfolk pray.',
        caption: 'Medieval wooden merchant cog ships crossing sea lanes that carried rat fleas into English ports in 1348.',
        sourceTag: 'MERCHANT SHIPS · 1348 PLAGUE',
        sourceMeta: 'Maritime arrival of Black Death',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 42,
        originY: 58,
        text: 'In summer 1348, merchant ships brought the Black Death into English ports. <short pause> Fleas carried plague germs that killed 50% of Britain within eighteen months. Doctors blamed angry stars, God, and poisoned miasma air.',
      },
      {
        label: '7. Smithfield Pits & 1388 Statute',
        image: '/images/ks3_was/was_l2_card_tournai_plague_burial_1349.jpg',
        midImage: '/images/aqa_health_people/l04_b2_plague_procession.jpg',
        midSourceTag: 'PLAGUE PRAYER PROCESSION',
        midSourceMeta: 'Medieval religious response to plague',
        midCaption: 'Medieval priests leading street prayers for relief from deadly pestilence.',
        caption: 'Fourteenth-century Tournai manuscript showing townspeople burying rows of wooden plague coffins.',
        sourceTag: 'TOURNAI BURIAL · 1349',
        sourceMeta: 'KBR Brussels manuscript illumination',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Panicked towns lit street bonfires and dug mass graves. <short pause> In 1388, Parliament passed the Statute of Cambridge, threatening £20 fines for dumping dung or guts in rivers. Coventry cleared its River Sherbourne, yet lacked steady tax inspectors.',
      },
      {
        label: '8. Three Forces Compared',
        image: '/images/plague_ketham_bed.jpg',
        caption: 'Fifteenth-century woodcut showing a physician holding a scented sponge against miasma beside a plague patient.',
        sourceTag: 'MIASMA THEORY · 15TH CENTURY',
        sourceMeta: 'Three-part medieval synthesis',
        compareImages: [
          {
            src: '/images/ks3_was/was_l2_b1_medieval_court_roll_manuscript.jpg',
            label: 'COURT LEET',
            sub: 'Fines & gong farmers',
            tone: 'gold',
          },
          {
            src: '/images/canterbury_waterworks_plan_1165.jpg',
            label: 'CANTERBURY 1165',
            sub: '5 settling tanks & pipes',
            tone: 'green',
          },
          {
            src: '/images/ks3_was/was_l2_card_tournai_plague_burial_1349.jpg',
            label: '1348 BLACK DEATH',
            sub: '50% died; miasma blamed',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 52,
        originY: 42,
        text: 'Compare three medieval truths. <short pause> Court Leet fines and gong farmers show towns hated filth. Canterbury’s five settling tanks proved Church wealth bought pure springs. Yet miasma beliefs left ordinary streets defenceless when the Black Death struck.',
      },
      {
        label: '9. Pull Back: Willing Yet Powerless',
        image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
        caption: 'Busy medieval trade crowded towns faster than bailiffs could afford drains or water pipes.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Town hygiene vs monastic privilege',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 54,
        isPullBack: true,
        text: 'Medieval people did not love dirt. <short pause> Borough courts fined messy trades and Parliament passed the 1388 river law, yet small towns lacked taxes and pumps.',
      },
      {
        label: '10. Verdict: Cash & Knowledge Gap',
        image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
        caption: 'Without taxes, street water mains, or germ knowledge, medieval urban squalor rolled into Tudor London.',
        sourceTag: 'VERDICT · BY 1400',
        sourceMeta: 'Into Tudor & Stuart London',
        graphicIdx: 7,
        scale: 1,
        originX: 46,
        originY: 54,
        isPullBack: true,
        text: 'Only rich abbeys had money for lead pipes, while doctors knew nothing of hidden germs. <short pause> Next, we step into booming Tudor and Stuart London to see whether clever inventions made streets cleaner.',
      },
    ]),
    quickCheck: [
      {
        q: 'What did medieval night-workers called gong farmers do?',
        opts: [
          'They dug out overflowing backyard cesspits at night and hauled waste to fields',
          'They rang bronze bells to warn ships away from plague ports',
          'They tested river water for cholera bacteria with glass flasks',
        ],
        ans: 0,
        fb: 'Towns hired gong farmers to shovel out household cesspits after curfew while street rakers cleared dung during the day.',
      },
      {
        q: 'How did Christchurch Priory in Canterbury purify spring water around 1165?',
        opts: [
          'It boiled every drop inside giant iron cauldrons',
          'It piped spring water through five stone settling tanks to sink grit',
          'It built windmills to pump water straight from the English Channel',
        ],
        ans: 1,
        fb: 'Prior Wibert’s c. 1165 monastic waterworks used underground lead pipes and five settling tanks so clean water fed kitchens and flushed latrines.',
      },
      {
        q: 'Why did the 1388 Statute of Cambridge struggle to clean ordinary medieval towns?',
        opts: [
          'King Richard II repealed the £20 river fine within one month',
          'Town councils already had plenty of underground brick sewers',
          'Councils lacked regular taxes, water pumps, and full-time inspectors to enforce the £20 fines',
        ],
        ans: 2,
        fb: 'Although Parliament threatened £20 fines for dumping dung or guts in rivers, small boroughs lacked tax money, mains pipes, and permanent inspectors.',
      },
    ],
  },

  // LESSON 3: Early Modern London, Cesspits & Plague (1500–1665)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Tudor Inventions & 1665 Plague',
    label: 'Early Modern London, Cesspits & Plague (1500–1665)',
    takeaway: 'Thinkers invented the 1596 flush toilet and 1613 New River canal, yet without public sewers or germ science, leaking cesspits and the 1665 Great Plague devastated ordinary Londoners.',
    cover: {
      title: 'Did Towns Become Even Filthier Between 1500 and 1665?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did clever inventions like flush toilets and piped canals fail to stop Stuart London growing deadlier?',
      hookSub: 'London’s 500,000 boom, Harington’s 1596 Ajax toilet, Myddelton’s New River, Pepys’s cellar, and the 1665 Great Plague.',
      sourceLabel: 'Key Evidence',
      provenance: 'Wenceslaus Hollar, Long View of London showing timber gables crowding the River Thames · 1647',
      image: '/images/upgraded/ks3-early/was_l3_banner_hollar_london_1647.jpg',
    },
    graphics: [
      {
        type: 'hero_bullets',
        badge: 'Population Boom',
        date: '1500–1665',
        kicker: 'CROWDED CAPITAL',
        num: '500,000',
        sub: 'Country migrants swelled **London** past **500,000** people while England doubled',
        tone: 'red',
        bullets: [
          'Upper timber storeys jutted out over dark narrow streets',
          'Poorer families slept in **damp cellars** soaked with **nightsoil**',
          'Old **elm-trunk pipes** leaked and backyard **cesspits** overflowed',
        ],
      },
      {
        type: 'clash',
        badge: 'Royal Invention',
        date: '1596',
        top: {
          kicker: 'RICHMOND PALACE',
          num: 'Flush Toilet',
          sub: '**Sir John Harington** built the **Ajax** water closet for **Queen Elizabeth I**',
          tone: 'gold',
        },
        pill: 'LIMIT',
        bottom: {
          kicker: 'EVERYDAY HOMES',
          title: 'Chamber Pots for 200 More Years',
          sub: 'Without **pressurised mains** or public **sewers**, ordinary streets could not flush',
          tone: 'red',
        },
      },
      {
        type: 'pair',
        badge: 'Private Piped Water',
        date: '1609–1613',
        top: {
          kicker: 'HUGH MYDDELTON’S CANAL',
          title: '38-Mile New River (1613)',
          sub: 'Backed by **James I**, dug clean **Hertfordshire** springs straight to **Islington**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'PAYING HOMES ONLY',
          title: 'Elm Pipes vs Muddy Buckets',
          sub: 'Rich payers got taps while **poor lanes** paid carriers or dipped the **Thames**',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'Underground Leaks',
        date: '20 Oct 1660',
        top: {
          kicker: 'SAMUEL PEPYS’S DIARY',
          title: 'Stepped Into Neighbour’s Filth',
          sub: 'Cracked brick **cesspits** leaked raw sewage straight into **food cellars**',
          tone: 'red',
        },
        connector: '↓',
        bottom: {
          kicker: 'POISONED WELLS',
          title: 'Nightsoil Men Still Needed',
          sub: 'Even rich Stuart streets relied on **midnight filth carts**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: '1665 Great Plague',
        date: '1665',
        kicker: 'MIASMA MISTAKES',
        num: '100,000 Lost',
        sub: 'Doctors blamed **poisoned air** while **rat fleas** spread plague unchecked',
        actions: [
          {
            label: '1 · RED CROSSES & SMOKE',
            title: 'Locked Families Indoors',
            sub: 'Watchmen guarded shut doors and carried scented **pomanders**',
            tone: 'gold',
          },
          {
            label: '2 · DOG-KILLERS HIRED',
            title: 'Culled Cats & Dogs',
            sub: 'Killing rat-hunters let **plague fleas** kill **7,165** in one September week',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Social Divide',
        date: '1500–1665',
        top: {
          kicker: 'ROYAL & RICH ELITE',
          title: 'Ajax Toilets & New River Taps',
          sub: 'Wealth bought cleaner **drinking springs** yet cracked **cesspits** fouled cellars',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: 'WORKING LONDONERS',
          title: 'Damp Cellars & Parish Pits',
          sub: 'Overcrowding and **red quarantine doors** trapped poor families hardest',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Stuart Barriers',
        date: '1596–1665',
        rows: [
          {
            kicker: '1 · PRIVATE INVENTIONS',
            title: 'Harington & Myddelton’s Limits',
            sub: 'Flush toilets and the **New River** helped palaces and **paying streets** only',
            tone: 'gold',
          },
          {
            kicker: '2 · BROKEN INFRASTRUCTURE',
            title: 'Pepys’s Cracked Cesspits',
            sub: 'Overcrowded **London** leaked sewage into **basements** and **shallow wells**',
            tone: 'blue',
          },
          {
            kicker: '3 · BLIND MEDICINE',
            title: 'Miasma & 1665 Great Plague',
            sub: 'Killing stray pets worsened **100,000 deaths** despite careful **Bills of Mortality**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'evaluation',
        badge: 'Historical Verdict',
        date: 'By 1666',
        cards: [
          {
            kicker: 'GENUINE INVENTIONS',
            title: 'Flush Valves & 38-Mile Canal',
            sub: '**Harington** and **Myddelton** proved clean water technology worked',
            stat: 'ELITE PROGRESS',
            tone: 'blue',
          },
          {
            kicker: 'EVERYDAY FILTH',
            title: '500,000 Swamped Old Pipes',
            sub: 'Poor Londoners drank **dirty rivers** beside leaking **brick vaults**',
            stat: 'WORSE FOR POOR',
            tone: 'red',
          },
          {
            kicker: 'FINAL VERDICT',
            title: 'Little Progress Without Sewers',
            sub: 'Private gadgets could not beat **1665 plague** without **public drains**',
            stat: 'NO SEWERS YET',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Tudor & Stuart Metropolis',
        image: '/images/upgraded/ks3-early/was_l3_banner_hollar_london_1647.jpg',
        caption: 'Wenceslaus Hollar’s 1647 engraving showing crowded timber gables lining London’s Thames riverfront.',
        sourceTag: 'LONDON PANORAMA · HOLLAR 1647',
        sourceMeta: 'Before 1665 Plague & 1666 Fire',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'London, 1500 to 1665. Rapid migration turned a medieval port into a crowded capital. Why did Early Modern London grow filthier and deadlier?',
      },
      {
        label: '2. 500,000 Packed Above the Thames',
        image: '/images/upgraded/ks3-early/was_l3_banner_hollar_london_1647.jpg',
        caption: 'Dense rows of gabled houses along Blackfriars before brick rebuilding after the 1666 Fire.',
        sourceTag: 'BLACKFRIARS · 500,000 RESIDENTS',
        sourceMeta: 'Overcrowded timber London',
        graphicIdx: 0,
        scale: 1.56,
        originX: 26,
        originY: 42,
        text: 'England’s population doubled between 1500 and 1700, pushing London past 500,000 people. <short pause> Upper timber storeys leaned across dim alleys. Poorer families slept in damp cellars soaked with nightsoil while leaky elm pipes failed nearby.',
      },
      {
        label: '3. Old London Bridge & River Filth',
        image: '/images/ks3_was/was_l3_b0_old_london_bridge_houses_1630.jpg',
        caption: 'Claude de Jongh’s 1630 painting of overhanging multi-storey houses packed across Old London Bridge.',
        sourceTag: 'OLD LONDON BRIDGE · 1630',
        sourceMeta: 'Yale Center for British Art',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 48,
        text: 'Multi-storey houses even crammed across Old London Bridge, tipping waste straight into the River Thames below. <short pause> Rich residents bought cleaner spring supplies, yet poor street dwellers still hauled muddy river buckets home.',
      },
      {
        label: '4. Harington’s 1596 Flush Toilet',
        image: '/units/water_and_sanitation/assets/harington_toilet.jpg',
        midImage: '/images/water_and_sanitation/museum_04_pewter_chamber_pot_wellcome.jpg',
        midSourceTag: 'PEWTER CHAMBER POT · WELLCOME',
        midSourceMeta: 'Everyday Stuart bedroom hygiene',
        midCaption: 'Heavy pewter chamber pot used in ordinary Stuart homes lacking piped water or sewers.',
        caption: 'Sir John Harington’s 1596 printed schematic of the Ajax flush toilet with overhead tank and brass valve.',
        sourceTag: 'THE AJAX · HARINGTON 1596',
        sourceMeta: 'British Library printed diagram',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 68,
        originY: 50,
        text: 'In 1596, courtier Sir John Harington built England’s first flush toilet, called the Ajax, for Queen Elizabeth I. <short pause> Pulling a brass valve flushed clean tank water down. Without street mains or sewers, ordinary homes used chamber pots.',
      },
      {
        label: '5. Myddelton’s Paid New River (1613)',
        image: '/images/new_river_head_hollar_1665.jpg',
        midImage: '/images/ks3_was/was_l3_b2_wooden_water_pipe_trunk.jpg',
        midSourceTag: 'BORED ELM PIPE · AUCKLAND MUSEUM',
        midSourceMeta: 'Hollowed wooden street water main',
        midCaption: 'Hollowed-out elm tree trunk pipe laid under London streets to carry piped water.',
        caption: 'Wenceslaus Hollar’s 1665 etching of the New River Head waterhouse reservoir at Islington.',
        sourceTag: 'NEW RIVER HEAD · ISLINGTON',
        sourceMeta: '38-mile Hertfordshire spring canal',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 38,
        originY: 46,
        text: 'Goldsmith Sir Hugh Myddelton tackled dirty wells next. <short pause> Backed by King James I, workers dug the 38-mile New River from Hertfordshire to Islington by 1613. Bored elm pipes carried spring water—yet only rich paying households received taps.',
      },
      {
        label: '6. Samuel Pepys’s Cellar Shock (1660)',
        image: '/images/ks3_was/was_l3_s3_pepys_diary_volumes_magdalene.jpg',
        midImage: '/images/water_and_sanitation/museum_03_early_modern_pomanders_wellcome.jpg',
        midSourceTag: 'SILVER POMANDERS · WELLCOME',
        midSourceMeta: 'Scent cases carried against miasma',
        midCaption: 'Early modern silver pomanders filled with sweet spices to ward off foul miasma smells.',
        caption: 'Original bound volumes of Samuel Pepys’s shorthand diary preserved in Magdalene College, Cambridge.',
        sourceTag: 'PEPYS’S DIARY · 20 OCT 1660',
        sourceMeta: 'Pepys Library, Magdalene College',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'Wealthy streets hid nasty faults underground. <short pause> On 20 October 1660, navy clerk Samuel Pepys stepped into his cellar and sank into raw sewage. A neighbour’s cracked brick cesspit leaked filth straight into his basement.',
      },
      {
        label: '7. The 1665 Great Plague & Bills',
        image: '/images/great_plague_1665_broadside.jpg',
        midImage: '/images/upgraded/ks3-early/was_l3_s4_bill_of_mortality_sept_1665_r.jpg',
        midSourceTag: 'BILL OF MORTALITY · 19 SEPT 1665',
        midSourceMeta: '7,165 plague deaths in one week',
        midCaption: 'London Bill of Mortality for the week ending 19 September 1665 tallying 7,165 plague burials.',
        caption: 'John Dunstall’s 1665 nine-panel broadside depicting quarantined streets, dog-killers, dead-carts, and mass plague pits.',
        sourceTag: 'GREAT PLAGUE · 1665 BROADSIDE',
        sourceMeta: 'Wellcome Collection PDM 1.0',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 36,
        text: 'When the Great Plague killed nearly 100,000 Londoners in 1665, doctors still blamed miasma air. <short pause> Watchmen locked sick families behind painted red crosses, while Bills of Mortality counted 7,165 deaths in one terrible September week.',
      },
      {
        label: '8. Orders, Inventions & Reality',
        image: '/images/edexcel_medicine/kt12/med_l2_5_orders_plague_1665_p3.jpg',
        caption: '1665 Lord Mayor’s Plague Orders commanding street rakers to sweep filth and dog-killers to cull stray pets.',
        sourceTag: 'CIVIC PLAGUE ORDERS · 1665',
        sourceMeta: 'Street sweeping & pet culling',
        compareImages: [
          {
            src: '/units/water_and_sanitation/assets/harington_toilet.jpg',
            label: '1596 AJAX TOILET',
            sub: 'Clever royal flush valve',
            tone: 'gold',
          },
          {
            src: '/images/new_river_head_hollar_1665.jpg',
            label: '1613 NEW RIVER',
            sub: 'Paid pipes for rich homes',
            tone: 'blue',
          },
          {
            src: '/images/upgraded/ks3-early/was_l3_s4_bill_of_mortality_sept_1665_r.jpg',
            label: '1665 MORTALITY BILL',
            sub: '100,000 killed by plague',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'Three truths stand out clearly. <short pause> Harington’s flush toilet and Myddelton’s New River helped palaces and rich payers. Yet cracked cesspits, miasma panic, and killing rat-hunting cats and dogs worsened the 1665 disaster.',
      },
      {
        label: '9. Pull Back: Clever Yet Narrow',
        image: '/images/upgraded/ks3-early/was_l3_banner_hollar_london_1647.jpg',
        caption: 'Stuart London’s half-million citizens lacked public underground sewers despite clever private projects.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Early Modern limits · By 1666',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 46,
        isPullBack: true,
        text: 'Even smart scientists studying lenses in the 1660s missed the fleas spreading plague. <short pause> Private inventions proved clean water worked, yet high fees left poor lanes exposed.',
      },
      {
        label: '10. Verdict: Industrial Storm Ahead',
        image: '/images/upgraded/ks3-early/was_l3_banner_hollar_london_1647.jpg',
        caption: 'Only after 1800 would steam factories multiply urban crowds into an even deadlier sanitation crisis.',
        sourceTag: 'VERDICT · NO PUBLIC SEWERS',
        sourceMeta: 'Towards industrial boomtowns',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 46,
        isPullBack: true,
        text: 'Without public sewers or germ science, Early Modern towns saw very little lasting progress. <short pause> Next, industrial factory slums and Asiatic cholera push Victorian Britain to breaking point.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did Sir John Harington’s 1596 flushing water closet not spread to ordinary Stuart homes?',
        opts: [
          'Queen Elizabeth I banned anyone outside London from owning one',
          'Towns lacked pressurised street water mains and underground public sewers',
          'It cost less than a wooden bucket so carpenters refused to build it',
        ],
        ans: 1,
        fb: 'Without piped running water or municipal sewers, ordinary Londoners kept using chamber pots and backyard cesspits for another two hundred years.',
      },
      {
        q: 'Who benefited most from Sir Hugh Myddelton’s 38-mile New River canal opened in 1613?',
        opts: [
          'Wealthy London households paying yearly fees for elm-pipe connections',
          'Every poor cellar tenant across Southwark and East London for free',
          'Northern cotton towns such as Manchester and Leeds',
        ],
        ans: 0,
        fb: 'Myddelton’s New River brought clean Hertfordshire spring water to Islington, yet only fee-paying rich homes received piped taps.',
      },
      {
        q: 'How did Stuart officials accidentally make the 1665 Great Plague deadlier?',
        opts: [
          'They shut off New River water mains across central London',
          'They forced all ships to empty sewage beside London Bridge',
          'Believing in miasma, they killed thousands of cats and dogs that hunted plague-carrying rats',
        ],
        ans: 2,
        fb: 'Thinking pets spread poisoned air, officials ordered dog-killers to cull cats and dogs, letting rat numbers and fleas explode.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..5) — Industrial Crisis, Science & 1875 Transformation
  // =========================================================================

  // LESSON 4: Industrial Slums, Cholera & The Great Stink (1800–1865)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Slums, Cholera & The Great Stink',
    label: 'Industrial Slums, Cholera & The Great Stink (1800–1865)',
    takeaway: 'Rapid factory crowding, deadly 1831 cholera, and laissez-faire delay crippled early reform until the scorching 1858 Great Stink forced MPs to fund Joseph Bazalgette’s 82-mile London sewers.',
    cover: {
      title: 'How Did Cholera & the Great Stink Force London to Build Sewers?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did Victorian leaders ignore deadly cholera for decades until the 1858 Thames stench emptied Parliament?',
      hookSub: 'Manchester back-to-backs, 1831 Asiatic cholera, Chadwick’s 1842 tables, Faraday’s Thames warning, and Bazalgette’s brick tunnels.',
      sourceLabel: 'Key Evidence',
      provenance: 'Gustave Doré, Over London—By Rail showing airless brick terraces and cramped shared yards · 1872',
      image: '/images/ks3_was/was_l4_b0_dore_over_london_by_rail_1872.jpg',
    },
    graphics: [
      {
        type: 'hero_bullets',
        badge: 'Industrial Boomtowns',
        date: '1780–1850',
        kicker: 'FACTORY SLUMS',
        num: '60 to 1 Privy',
        sub: 'Up to **60 workers** shared one overflowing toilet in **back-to-back** slums',
        tone: 'red',
        bullets: [
          'Damp **cellars** and windowless back walls trapped coal smoke',
          'Midden heaps seeped raw sewage straight into **street pumps**',
          'Manchester workers’ **average lifespan** fell to just **19 years**',
        ],
      },
      {
        type: 'pair',
        badge: 'The Blue Death',
        date: '1831–1832',
        top: {
          kicker: 'SUNDERLAND PORT ARRIVAL',
          title: '52,000 Killed by Cholera',
          sub: 'Severe fluid loss turned victims **slate blue** within hours',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'MIASMA TRAP',
          title: 'Tar Barrels Missed Dirty Wells',
          sub: 'Councils burned **pitch** against bad air while **pumps** poisoned streets',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Reform Blocked',
        date: '1842–1848',
        top: {
          kicker: 'EDWIN CHADWICK’S REPORT',
          num: '1842 Stats',
          sub: 'Proved **slum filth** caused sickness, poverty, and heavy **tax bills**',
          tone: 'blue',
        },
        pill: 'BLOCKED',
        bottom: {
          kicker: 'OPTIONAL 1848 LAW',
          title: 'Laissez-Faire Refused Taxes',
          sub: 'The **1848 Public Health Act** was optional, so stingy councils ignored it',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'June 1858 Crisis',
        date: '1855–1858',
        kicker: 'THE GREAT STINK',
        num: '£3 Million',
        sub: 'Parliament voted **£3 million** in **18 days** once Thames heat hit **35°C**',
        actions: [
          {
            label: '1 · FARADAY’S CARD (1855)',
            title: 'Vanished Within One Inch',
            sub: '**Michael Faraday** warned **The Times** the Thames was brown sewage',
            tone: 'gold',
          },
          {
            label: '2 · JUNE 1858 HEATWAVE',
            title: 'Choked MPs Out of Parliament',
            sub: '**200,000** flush toilets baked outside Westminster, ending **laissez-faire**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Underground Triumph',
        date: '1858–1865',
        kicker: 'BAZALGETTE’S SEWERS',
        num: '82 Miles',
        sub: '**Joseph Bazalgette** laid **82 miles** of **brick intercepting sewers**',
        tone: 'green',
        bullets: [
          'Built with **318 million** bricks and waterproof **Portland cement**',
          'Steam engines at **Abbey Mills** and **Crossness** pumped waste east',
          'Cut London cholera out, yet **science** still had to prove **why**',
        ],
      },
      {
        type: 'pair',
        badge: 'Class & Politics',
        date: '1831–1865',
        top: {
          kicker: 'WORKING FAMILIES',
          title: 'Suffered 30 Years Unheard',
          sub: 'Workers had **no vote**, living beside flooded **privies** and **dirty pumps**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'RIVERSIDE MPs',
          title: 'Acted When Stench Hit Westminster',
          sub: 'Fear of **miasma** inside Parliament finally unlocked **public funds**',
          tone: 'blue',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Turning Points',
        date: '1831–1865',
        rows: [
          {
            kicker: '1 · BOOMTOWN SHOCK',
            title: 'Back-to-Backs & 1831 Cholera',
            sub: '**60:1 privies** and poisoned wells killed **52,000** Britons',
            tone: 'red',
          },
          {
            kicker: '2 · STALLED REFORM',
            title: 'Chadwick & Laissez-Faire',
            sub: 'Rich ratepayers ignored the optional **1848 Public Health Act**',
            tone: 'gold',
          },
          {
            kicker: '3 · GREAT STINK & SEWERS',
            title: '1858 Vote & Bazalgette',
            sub: '**82 miles** of brick tunnels carried waste east via **Crossness**',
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
            kicker: 'DEADLY SQUALOR',
            title: 'Boomtowns Outgrew Old Drains',
            sub: 'Unplanned slums and **cholera** slashed worker lives to **19 years**',
            stat: '52,000 LOST',
            tone: 'red',
          },
          {
            kicker: 'POLITICAL TRIGGER',
            title: 'The Great Stink Broke Delay',
            sub: '**Westminster’s** own nose ended **laissez-faire** faster than **Chadwick’s** stats',
            stat: '1858 STENCH',
            tone: 'gold',
          },
          {
            kicker: 'FINAL VERDICT',
            title: 'Bazalgette Saved London',
            sub: '**318 million** bricks beat London **cholera** before germ theory won',
            stat: '82-MILE SEWERS',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Boomtown Filth & Sewers',
        image: '/images/ks3_was/was_l4_b0_dore_over_london_by_rail_1872.jpg',
        caption: 'Gustave Doré, Over London—By Rail (1872): closely packed back-to-back brick terraced yards beneath railway arches.',
        sourceTag: 'DORÉ · OVER LONDON 1872',
        sourceMeta: 'Industrial terraced slum yards',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 56,
        text: 'Industrial Britain, 1800 to 1865. Factory boomtowns packed millions into filthy slums. How did cholera and the 1858 Great Stink force London to build modern sewers?',
      },
      {
        label: '2. Back-to-Backs & 60:1 Privies',
        image: '/images/ks3_was/was_l4_b0_dore_over_london_by_rail_1872.jpg',
        caption: 'Cramped terraced backyards where dozens of working-class families shared tiny outhouse privies and washing lines.',
        sourceTag: 'BACK-TO-BACK SLUMS · 1840s',
        sourceMeta: '19-year Manchester lifespan',
        graphicIdx: 0,
        scale: 1.56,
        originX: 32,
        originY: 72,
        text: 'Steam mills pulled country families into Manchester, Birmingham, and Leeds. <short pause> Landlords crammed sixty workers beside one overflowing courtyard privy. Sewage seeped straight into shared street pumps, cutting Manchester workers’ average life to nineteen years.',
      },
      {
        label: '3. Slum Courts & 1831 Cholera Panic',
        image: '/images/ks3_ind/ind_l3_b0_industrial_slum_court_annan.jpg',
        midImage: '/images/court_for_king_cholera.png',
        midSourceTag: 'KING CHOLERA · PUNCH 1852',
        midSourceMeta: 'John Leech slum cartoon',
        midCaption: 'John Leech’s 1852 Punch cartoon, A Court for King Cholera, depicting crowded lodging houses and dung heaps.',
        caption: 'Thomas Annan’s 1868 photograph of a damp, airless industrial slum lane with open stone gutters.',
        sourceTag: 'SLUM CLOSE · ANNAN 1868',
        sourceMeta: 'Working-class urban housing',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 56,
        text: 'In October 1831, Baltic ships carried Asiatic cholera into Sunderland. <short pause> Severe fluid loss turned victims slate blue, killing 52,000 Britons within a year. Blaming miasma air, councils burned tar barrels while pumps stayed poisoned.',
      },
      {
        label: '4. Handbills & Chadwick’s 1842 Report',
        image: '/images/industrialisation_and_empire/museum_03_cholera_warning_handbill_1831.jpg',
        midImage: '/images/chadwick_sanitary_report_1842.jpg',
        midSourceTag: 'CHADWICK REPORT · 1842',
        midSourceMeta: 'Sanitary Condition of Labouring Population',
        midCaption: 'Title page of Edwin Chadwick’s 1842 Sanitary Report linking slum squalor directly to poverty and early death.',
        caption: 'November 1831 Clerkenwell parish handbill warning London residents of Indian cholera symptoms and home remedies.',
        sourceTag: 'CHOLERA HANDBILL · NOV 1831',
        sourceMeta: 'Clerkenwell Board of Health notice',
        graphicIdx: 2,
        scale: 1.14,
        driftScale: 1.15,
        originX: 50,
        originY: 34,
        text: 'Official handbills urged cleanliness yet lacked money. <short pause> In 1842, Edwin Chadwick published stark tables proving filth caused poverty. Parliament passed the 1848 Public Health Act, yet laissez-faire councils rejected optional sewer taxes.',
      },
      {
        label: '5. Faraday & the 1858 Great Stink',
        image: '/images/ks3_was/was_l4_b3_faraday_card_father_thames_1855.jpg',
        midImage: '/images/ks3_was/was_l4_s3_father_thames_punch_1858.jpg',
        midSourceTag: 'GREAT STINK · PUNCH JULY 1858',
        midSourceMeta: 'Father Thames & disease cartoons',
        midCaption: 'John Leech’s July 1858 Punch cartoon showing Father Thames introducing Diphtheria, Scrofula, and Cholera.',
        caption: 'Punch cartoon of scientist Michael Faraday holding his nose while dropping a white card into the murky Thames in 1855.',
        sourceTag: 'FARADAY’S WARNING · PUNCH 1855',
        sourceMeta: 'White cards vanished within one inch',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Over 200,000 flush toilets poured raw waste straight into the Thames. <short pause> In 1855, Michael Faraday watched white cards vanish within one inch. In June 1858, 35°C heat baked the Great Stink, forcing choking MPs to vote £3 million.',
      },
      {
        label: '6. Bazalgette’s 82-Mile Brick Sewers',
        image: '/images/ks3_was/was_l4_s4_bazalgette_wick_lane_sewers_1859.jpg',
        midImage: '/images/upgraded/ks3-early/was_l4_banner_bazalgette_sewer_construction.jpg',
        midSourceTag: 'THAMES EMBANKMENT · 1867',
        midSourceMeta: 'Low-level intercepting sewer cutaway',
        midCaption: '1867 cross-section of Bazalgette’s low-level brick sewer tunnel built inside the new Thames Embankment.',
        caption: '1859 Illustrated London News engraving of bricklayers raising twin arched outfall sewers at Wick Lane, Old Ford.',
        sourceTag: 'WICK LANE SEWERS · 1859',
        sourceMeta: 'Wellcome Collection engraving',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 40,
        text: 'Chief engineer Joseph Bazalgette spent sixteen years rebuilding London underground. <short pause> Navvies laid 318 million bricks and Portland cement into 82 miles of giant intercepting sewers. Steam stations at Abbey Mills and Crossness pumped waste safely east.',
      },
      {
        label: '7. Why Politics Needed a Shock',
        image: '/images/ks3_was/was_l5_card_board_of_health_cholera_1832.jpg',
        caption: '1832 satirical print mocking inspectors hunting cholera smells in street drains while missing waterborne germs.',
        sourceTag: 'BOARD OF HEALTH · 1832 SATIRE',
        sourceMeta: 'Miasma confusion vs Parliament action',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 50,
        text: 'Notice the sharp class contrast. <short pause> Working-class residents lacked the vote and endured cholera courts for thirty years. Yet once Thames smells choked wealthy MPs inside Parliament, laissez-faire delay collapsed within eighteen days.',
      },
      {
        label: '8. Three Industrial Shifts Compared',
        image: '/images/ks3_was/was_l4_card_crossness_pumping_station.jpg',
        caption: 'Crossness Pumping Station at Abbey Wood, built to lift southern London sewage into the tidal Thames.',
        sourceTag: 'CROSSNESS STATION · 1865',
        sourceMeta: 'Three-part industrial synthesis',
        compareImages: [
          {
            src: '/images/ks3_ind/ind_l3_b0_industrial_slum_court_annan.jpg',
            label: 'BOOMTOWN SLUMS',
            sub: '60:1 privies & dirty pumps',
            tone: 'red',
          },
          {
            src: '/images/ks3_was/was_l4_s3_father_thames_punch_1858.jpg',
            label: '1858 GREAT STINK',
            sub: 'Heat forced £3m vote',
            tone: 'gold',
          },
          {
            src: '/images/ks3_was/was_l4_s4_bazalgette_wick_lane_sewers_1859.jpg',
            label: '82-MILE SEWERS',
            sub: 'Bazalgette’s brick tunnels',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Compare three turning points. <short pause> Industrial crowding bred back-to-back slums and 1831 cholera. Chadwick exposed the link, yet laissez-faire blocked action. Only the 1858 Great Stink unlocked Joseph Bazalgette’s 82-mile brick sewers.',
      },
      {
        label: '9. Pull Back: Smell Won First',
        image: '/images/ks3_was/was_l4_b0_dore_over_london_by_rail_1872.jpg',
        caption: 'London’s brick intercepting sewers ended cholera in connected districts even before doctors accepted germ theory.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Victorian sewers · By 1865',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 56,
        isPullBack: true,
        text: 'Crowded slums and 1831 cholera killed 52,000 Britons, yet MPs funded Bazalgette’s tunnels because they hated bad miasma smells. <short pause> Trapping sewage away from taps ended London cholera anyway.',
      },
      {
        label: '10. Verdict: Science Still Needed',
        image: '/images/ks3_was/was_l4_b0_dore_over_london_by_rail_1872.jpg',
        caption: 'Across northern mill towns, leaders still demanded scientific proof before passing compulsory water laws.',
        sourceTag: 'VERDICT · INTO GERM SCIENCE',
        sourceMeta: 'Towards John Snow & Pasteur',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 56,
        isPullBack: true,
        text: 'Outside London, most British towns still delayed clean drains. <short pause> Next, we see how Dr John Snow’s Soho map and Louis Pasteur’s flasks shattered miasma theory for good.',
      },
    ]),
    quickCheck: [
      {
        q: 'Why did many town councils ignore Edwin Chadwick’s 1848 Public Health Act?',
        opts: [
          'The 1848 Act was optional, so laissez-faire councils refused to raise local taxes',
          'Cholera disappeared permanently from Britain after 1848',
          'Queen Victoria vetoed sewer building outside London',
        ],
        ans: 0,
        fb: 'Because the 1848 Act was permissive rather than compulsory, stingy local ratepayers refused to fund sewers until forced later.',
      },
      {
        q: 'What finally persuaded MPs to vote £3 million for London’s sewers in June 1858?',
        opts: [
          'John Snow’s microscope photograph of the cholera germ',
          'A 35°C heatwave creating the Great Stink right outside Parliament',
          'A nationwide strike by Manchester factory workers',
        ],
        ans: 1,
        fb: 'The 1858 Great Stink choked MPs inside Westminster riverside rooms, breaking laissez-faire delay in eighteen days.',
      },
      {
        q: 'How did Sir Joseph Bazalgette’s 82 miles of intercepting sewers protect London?',
        opts: [
          'They pumped cold seawater directly into Soho drinking wells',
          'They burned street tar inside every brick tunnel',
          'They trapped raw sewage before it reached the central Thames and pumped it east via Abbey Mills and Crossness',
        ],
        ans: 2,
        fb: 'Bazalgette’s waterproof Portland-cement tunnels intercepted waste and lifted it eastward on the falling tide, ending London cholera.',
      },
    ],
  },

  // LESSON 5: John Snow, Germ Theory & The 1875 Public Health Act (1854–1884)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'John Snow, Pasteur & 1875 Act',
    label: 'John Snow, Germ Theory & The 1875 Public Health Act',
    takeaway: 'Dr John Snow’s 1854 Broad Street spot map proved water spread cholera, Louis Pasteur and Robert Koch proved Germ Theory in the lab, and the 1867 vote unlocked Disraeli’s compulsory 1875 Act.',
    cover: {
      title: 'How Did Science & Law Defeat Waterborne Cholera?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a Soho street map, curved glass flasks, and new voters defeat miasma theory by 1875?',
      hookSub: 'Dr John Snow’s Broad Street pump, the Lion Brewery clue, Louis Pasteur, Robert Koch, and Disraeli’s compulsory 1875 Act.',
      sourceLabel: 'Key Evidence',
      provenance: 'William Heath, “Monster Soup Commonly Called Thames Water” exposing filth in London supplies · 1828',
      image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Soho Panic',
        date: 'Aug 1854',
        top: {
          kicker: 'MEDICAL ESTABLISHMENT',
          num: '500 Dead in 10 Days',
          sub: 'Senior doctors blamed **miasma** gases in **Soho** and ignored street **pumps**',
          tone: 'red',
        },
        pill: 'VS',
        bottom: {
          kicker: 'DR JOHN SNOW’S CLUE',
          title: 'Cholera Hit Stomachs, Not Lungs',
          sub: 'Reasoned victims had swallowed **contaminated water** near **Broad Street**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Detective Mapping',
        date: 'Sept 1854',
        kicker: 'BROAD STREET INVESTIGATION',
        num: '70 Brewers Safe',
        sub: '**John Snow** proved water spread **cholera** and traced the **40 Broad Street** leak',
        actions: [
          {
            label: '1 · LION BREWERY ALIBI',
            title: 'Drank Beer, Not Pump Water',
            sub: 'All **70 workers** survived inside **Soho’s** worst death zone',
            tone: 'gold',
          },
          {
            label: '2 · 8 SEPTEMBER PUMP HANDLE',
            title: 'Baby Frances Lewis’s Cesspit',
            sub: 'Priest **Henry Whitehead** traced waste **3 feet** from the public well',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Germ Theory Proved',
        date: '1861',
        top: {
          kicker: 'SPONTANEOUS GENERATION MYTH',
          title: 'Officials Still Rejected Snow',
          sub: 'Critics argued **rot created sickness** because no one saw a **germ**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'LOUIS PASTEUR’S FLASKS',
          title: 'Curved Necks Trapped Microbes',
          sub: 'Boiled broth stayed fresh in **swan-neck flasks**, proving **Germ Theory**',
          tone: 'green',
        },
      },
      {
        type: 'pair',
        badge: 'Microscope Proof',
        date: '1884',
        top: {
          kicker: 'ROBERT KOCH IN THE LAB',
          title: 'Spotted the Cholera Microbe',
          sub: 'Used **solid jelly plates** and microscopes to isolate **comma-shaped bacteria**',
          tone: 'indigo',
        },
        connector: '→',
        bottom: {
          kicker: 'MIASMA DESTROYED',
          title: 'Visual Evidence Silenced Doubters',
          sub: 'Confirmed **John Snow’s** 1854 map and guided **filtered water**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Compulsory State Law',
        date: '1867–1875',
        kicker: 'VOTES FORCED ACTION',
        num: '1875 Act',
        sub: 'Working men’s **1867 vote** pushed **Disraeli’s compulsory 1875 Public Health Act**',
        tone: 'green',
        bullets: [
          'Every council had to hire a trained **Medical Officer of Health**',
          'Forced towns to supply **clean piped water** and proper **sewers**',
          'Compulsory **refuse carts** and paved streets ended **laissez-faire**',
        ],
      },
      {
        type: 'pair',
        badge: 'Water Firm Proof',
        date: '1854',
        top: {
          kicker: 'SOUTHWARK & VAUXHALL',
          title: 'Dirty Tidal Water: 315 Deaths',
          sub: 'Pumped downstream **sewage** per **10,000 houses** in London',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'LAMBETH COMPANY',
          title: 'Cleaner Upstream Supply: 37',
          sub: 'Snow’s **Grand Experiment** proved **clean intake** cut deaths **ninefold**',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Pillars of Victory',
        date: '1854–1884',
        rows: [
          {
            kicker: '1 · FIELD DETECTIVE',
            title: 'John Snow & Broad Street (1854)',
            sub: '**Spot map** and **Lion Brewery** proved cholera was **waterborne**',
            tone: 'blue',
          },
          {
            kicker: '2 · GERM SCIENCE',
            title: 'Pasteur (1861) & Koch (1884)',
            sub: '**Swan-neck flasks** and microscopes shattered **miasma** beliefs',
            tone: 'indigo',
          },
          {
            kicker: '3 · COMPULSORY LAW',
            title: '1867 Vote & 1875 Health Act',
            sub: '**Disraeli** forced every local council to protect **working streets**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1854–1884',
        cards: [
          {
            kicker: 'EVIDENCE ON THE STREET',
            title: 'Snow Cracked the Cause',
            sub: 'Removing the **Broad Street** pump handle showed **water** killed',
            stat: '1854 MAP',
            tone: 'blue',
          },
          {
            kicker: 'LABORATORY PROOF',
            title: 'Pasteur & Koch Proved Germs',
            sub: '**Germ Theory** gave towns undeniable proof for **clean filters**',
            stat: 'GERM PROOF',
            tone: 'indigo',
          },
          {
            kicker: 'FINAL VERDICT',
            title: 'Votes & 1875 Law Finished Job',
            sub: '**1867 voters** ensured **Disraeli’s Act** forced councils to act',
            stat: 'COMPULSORY LAW',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Monster Soup & Cholera',
        image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
        caption: 'William Heath, Monster Soup Commonly Called Thames Water (1828), mocking filthy city drinking supplies.',
        sourceTag: 'MONSTER SOUP · HEATH 1828',
        sourceMeta: 'Wellcome Collection satirical print',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Britain, 1854 to 1884. Deadly cholera still haunted London’s streets. How did Dr John Snow, Germ Theory, and government laws finally beat waterborne disease?',
      },
      {
        label: '2. Soho Outbreak & Miasma Blind Spot',
        image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
        caption: 'Close view of the monstrous organisms imagined inside a single drop of polluted River Thames drinking water.',
        sourceTag: 'THAMES WATER · 500 DEAD',
        sourceMeta: 'August 1854 Soho cholera panic',
        graphicIdx: 0,
        scale: 1.54,
        originX: 66,
        originY: 52,
        text: 'In late August 1854, 500 Soho residents died within ten days near Broad Street. <short pause> Families loaded carts and fled. Senior doctors still blamed poisoned miasma air, ignoring the cold, clear public water pump on the corner.',
      },
      {
        label: '3. John Snow’s Soho Spot Map',
        image: '/images/ks3_was/was_l5_s0_snow_cholera_spot_map_1854.jpg',
        midImage: '/images/water_and_sanitation/maps/was7_map_l5_victorian_london_soho_cholera_bazalgette_1854_75.svg',
        midSourceTag: 'SOHO & SEWER MAP · 1854–75',
        midSourceMeta: 'Broad Street pump & Bazalgette lines',
        midCaption: 'GIS map combining John Snow’s Soho pump study with Joseph Bazalgette’s London sewer network.',
        caption: 'Dr John Snow’s 1854 spot map marking Soho cholera deaths as black bars clustered around Broad Street.',
        sourceTag: 'SPOT MAP · JOHN SNOW 1854',
        sourceMeta: 'Wellcome Collection epidemiological map',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 56,
        originY: 50,
        text: 'Local doctor John Snow reasoned cholera struck stomachs, not lungs. <short pause> Walking door to door, he plotted black death bars clustering tightly around Broad Street pump. Neighbours stayed safe only where they drank cleaner water.',
      },
      {
        label: '4. Lion Brewery & Baby Frances Lewis',
        image: '/images/snow_treatise_page_42_brewery.jpg',
        midImage: '/images/broad_street_pump_water_microscope_1854.jpg',
        midSourceTag: 'HASSALL MICROSCOPE · 1854',
        midSourceMeta: 'Broad Street water organisms drawn',
        midCaption: 'Dr Arthur Hill Hassall’s 1854 microscopic sketch showing living organisms inside Broad Street pump water.',
        caption: 'Page 42 of John Snow’s 1855 treatise reporting how seventy Lion Brewery workmen escaped cholera.',
        sourceTag: 'LION BREWERY · SNOW 1855',
        sourceMeta: '70 workers survived on beer',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 64,
        text: 'Seventy workmen at the nearby Lion Brewery survived because they drank free beer instead of pump water. <short pause> On 8 September 1854, officials removed the pump handle. Priest Henry Whitehead traced the leak to baby Frances Lewis’s cesspit.',
      },
      {
        label: '5. Louis Pasteur’s 1861 Swan-Neck Flasks',
        image: '/images/pasteur_swan_neck.jpg',
        midImage: '/images/pasteur_actual_flask.jpg',
        midSourceTag: 'PASTEUR’S FLASK · INSTITUT PASTEUR',
        midSourceMeta: 'Original curved glass flask (CC BY 4.0)',
        midCaption: 'Original glass swan-neck flask used by Louis Pasteur in Paris, keeping boiled broth clear.',
        caption: 'Diagram of Louis Pasteur’s 1861 swan-neck flask experiment showing curved necks trapping airborne microbes.',
        sourceTag: 'GERM THEORY · PASTEUR 1861',
        sourceMeta: 'Swan-neck flask experiment',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 42,
        text: 'Officials brushed John Snow aside because nobody had seen a germ. <short pause> In 1861, French chemist Louis Pasteur boiled broth inside curved swan-neck flasks. Germs got trapped in the glass bend, proving Germ Theory and shattering miasma.',
      },
      {
        label: '6. Robert Koch & 1884 Cholera Microbe',
        image: '/images/aqa_health_people/l10_b2_koch_laboratory.jpg',
        midImage: '/images/aqa_health_people/l10_b3_koch_tb_culture.jpg',
        midSourceTag: 'KOCH CULTURE PLATES · WELLCOME',
        midSourceMeta: 'Solid agar tube & microbial filaments',
        midCaption: 'Robert Koch’s solid-culture glass tubes and stained bacterial specimens used to isolate germs.',
        caption: 'German bacteriologist Robert Koch working at his laboratory microscope surrounded by flasks and dishes.',
        sourceTag: 'ROBERT KOCH · MICROSCOPE LAB',
        sourceMeta: '1884 cholera bacterium discovery',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 46,
        originY: 46,
        text: 'Germ Theory also guided clean wound care under Joseph Lister. <short pause> In 1884, Robert Koch spotted the comma-shaped cholera microbe under his microscope, vindicating John Snow thirty years after Soho.',
      },
      {
        label: '7. 1867 Vote & Disraeli’s 1875 Act',
        image: '/images/ks3_was/was_l5_b4_eastney_beam_engine_house_portsmouth.jpg',
        midImage: '/images/water_and_sanitation/museum_06_chamberland_water_filter_wellcome.jpg',
        midSourceTag: 'PASTEUR-CHAMBERLAND FILTER · WELLCOME',
        midSourceMeta: 'Porcelain bacterial water filter',
        midCaption: 'Late-Victorian Pasteur-Chamberland ceramic filter built to strain harmful microbes from drinking water.',
        caption: 'Eastney Victorian brick beam-engine pumping house in Portsmouth, built to drive clean municipal drainage.',
        sourceTag: 'EASTNEY PUMP HOUSE · PORTSMOUTH',
        sourceMeta: 'Municipal engineering after 1875 Act',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Science alone could not clean streets until working town men won the vote in 1867. <short pause> Needing new voters, Prime Minister Benjamin Disraeli passed the compulsory 1875 Public Health Act, forcing every council to supply clean water.',
      },
      {
        label: '8. Grand Experiment & Three Pillars',
        image: '/images/aqa_health_people/l11_s4_snow_grand_experiment.jpg',
        caption: 'Table IX from John Snow’s 1855 treatise proving Southwark customers died far more often than Lambeth customers.',
        sourceTag: 'GRAND EXPERIMENT · TABLE IX',
        sourceMeta: '315 vs 37 deaths per 10,000',
        compareImages: [
          {
            src: '/images/ks3_was/was_l5_s0_snow_cholera_spot_map_1854.jpg',
            label: '1854 SPOT MAP',
            sub: 'Broad Street pump traced',
            tone: 'blue',
          },
          {
            src: '/images/pasteur_actual_flask.jpg',
            label: '1861 GERM THEORY',
            sub: 'Pasteur’s curved flask',
            tone: 'indigo',
          },
          {
            src: '/images/ks3_was/was_l5_b4_eastney_beam_engine_house_portsmouth.jpg',
            label: '1875 COMPULSORY LAW',
            sub: 'Pumps & drains nationwide',
            tone: 'green',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 52,
        originY: 38,
        text: 'Compare three breakthroughs ending cholera. <short pause> John Snow’s Broad Street map and water-company tables exposed contaminated water. Louis Pasteur and Robert Koch proved microscopic bacteria in the lab. Finally, Disraeli’s 1875 Act made pure water law.',
      },
      {
        label: '9. Pull Back: Science Met Politics',
        image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
        caption: 'Nearly fifty years after Heath mocked London’s Monster Soup, Britain made clean water a legal right.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'From Monster Soup to 1875 Act',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Two thousand years after Roman aqueducts fell silent, pure water finally became a legal right for rich and poor alike. <short pause> Science found the culprit, while democracy forced action.',
      },
      {
        label: '10. Verdict: Weighing the 19th Century',
        image: '/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg',
        caption: 'Science, engineering, and compulsory law united to transform Victorian towns by 1900.',
        sourceTag: 'VERDICT · 1875 REVOLUTION',
        sourceMeta: 'Into our summative masterclass',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Together, John Snow, Pasteur, Koch, and Disraeli ended Britain’s deadliest waterborne plagues. <short pause> Next, we test all four Victorian factors side by side to judge what mattered most.',
      },
    ]),
    quickCheck: [
      {
        q: 'How did the 70 workers at Soho’s Lion Brewery help John Snow prove his cholera theory?',
        opts: [
          'They stayed healthy inside the outbreak zone because they drank beer instead of Broad Street pump water',
          'They burned tar barrels around their courtyard to block bad miasma air',
          'They boiled river water inside glass swan-neck flasks every evening',
        ],
        ans: 0,
        fb: 'Snow saw that Lion Brewery workers drank malt liquor and deep well water, proving the Broad Street pump carried the killer.',
      },
      {
        q: 'What did Louis Pasteur prove with his 1861 swan-neck flask experiment?',
        opts: [
          'Cold water kills all bacteria within ten seconds',
          'Living microbes from the air cause decay, disproving spontaneous generation and miasma',
          'Lead water pipes keep drinking broth sterile indefinitely',
        ],
        ans: 1,
        fb: 'Curved swan-necks trapped dust-borne microbes so boiled broth stayed pure, establishing Germ Theory.',
      },
      {
        q: 'Why was Benjamin Disraeli’s 1875 Public Health Act far stronger than Chadwick’s 1848 law?',
        opts: [
          'It applied only to London’s Houses of Parliament',
          'It offered optional advice with zero funding or inspection',
          'Backed by new 1867 working-class voters, it forced every council to supply clean water, drains, and a Medical Officer of Health',
        ],
        ans: 2,
        fb: 'Unlike the optional 1848 Act, the 1875 Public Health Act was compulsory across Britain after working men gained the vote in 1867.',
      },
    ],
  },

  // LESSON 6: Summative Assessment Masterclass: Rapid Progress in Public Health (1800–1900)
  {
    lessonId: 'lesson_6',
    num: '06',
    shortTitle: 'Why Public Health Progressed (1800–1900)',
    label: 'Summative Assessment Masterclass: Rapid Progress in Public Health (1800–1900)',
    takeaway: 'Between 1800 and 1900, Snow’s mapping, Bazalgette’s sewers, and Pasteur’s Germ Theory proved how to beat disease, while the 1867 vote and 1875 Act forced every British town to protect families.',
    cover: {
      title: 'Why Was There Rapid Progress in Public Health, 1800–1900?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Which breakthrough mattered most between 1800 and 1900: detective science, giant sewers, or compulsory law?',
      hookSub: 'Synthesising John Snow (1854), Joseph Bazalgette (1858–65), Louis Pasteur & Robert Koch, and Disraeli’s 1875 Public Health Act.',
      sourceLabel: 'Key Evidence',
      provenance: 'Opening of the Southern Thames Embankment at Lambeth · Illustrated London News, 1869',
      image: '/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Century of Change',
        date: '1800 vs 1900',
        top: {
          kicker: '1800 DEATH TRAPS',
          num: 'Over Half Died Young',
          sub: 'Under **laissez-faire**, private firms pumped **brown water** beside **cesspools**',
          tone: 'red',
        },
        pill: 'SHIFT',
        bottom: {
          kicker: '1900 CLEAN CITIES',
          title: 'Piped Taps & Brick Sewers',
          sub: 'Working-class **life spans** rose steadily across transformed **towns**',
          tone: 'green',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Factor 1 · Mapping',
        date: '1854',
        kicker: 'JOHN SNOW IN SOHO',
        num: '500+ Mapped',
        sub: 'Detective **epidemiology** cracked waterborne cholera around **Broad Street**',
        actions: [
          {
            label: '1 · SPOT MAP & BREWERY',
            title: 'Water, Not Miasma Air',
            sub: '**Lion Brewery** workers survived while **pump** drinkers died',
            tone: 'blue',
          },
          {
            label: '2 · HANDLE REMOVED',
            title: '8 September Turning Point',
            sub: 'Shifted public health from cleaning air to **safe drinking water**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Factor 2 · Engineering',
        date: '1858–1865',
        kicker: 'GREAT STINK TO SEWERS',
        num: '£3 Million',
        sub: '**200,000** toilets triggered the **Great Stink** and **82 miles** of **Bazalgette** sewers',
        tone: 'gold',
        bullets: [
          'MPs dropped **laissez-faire** delay inside **eighteen days**',
          'Waterproof **Portland cement** sealed giant **brick intercepting tunnels**',
          'Steam giants at **Abbey Mills** and **Crossness** ended London cholera',
        ],
      },
      {
        type: 'pair',
        badge: 'Factor 3 · Science',
        date: '1861–1884',
        top: {
          kicker: 'PASTEUR’S 1861 FLASKS',
          title: 'Germ Theory Killed Spontaneous Life',
          sub: 'Sterilised **broth** proved living **microbes**, not rotting dirt, caused illness',
          tone: 'indigo',
        },
        connector: '→',
        bottom: {
          kicker: 'KOCH’S 1884 MICROSCOPE',
          title: 'Comma-Shaped Cholera Microbe',
          sub: 'Hard **lab proof** left stingy **ratepayers** zero excuses to delay pipes',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Factor 4 · Law & Votes',
        date: '1867–1875',
        top: {
          kicker: '1867 WORKING-CLASS VOTE',
          title: 'MPs Needed Urban Voters',
          sub: 'Ordinary town men demanded **safe streets** instead of optional **1848** rules',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'DISRAELI’S 1875 ACT',
          title: 'Compulsory Health Revolution',
          sub: 'Forced every council to hire **Health Officers**, pave roads, and pipe **clean water**',
          tone: 'green',
        },
      },
      {
        type: 'pair',
        badge: 'Comparing Factors',
        date: '1800–1900',
        top: {
          kicker: 'SCIENCE & ENGINEERING',
          title: 'Proved How to Stop Cholera',
          sub: '**Snow, Pasteur**, and **Bazalgette** built the proof and **brick tools**',
          tone: 'blue',
        },
        connector: '+',
        bottom: {
          kicker: 'DEMOCRACY & LAW',
          title: 'Forced Every Council to Act',
          sub: 'Without the **1867 vote** and **1875 Act**, poor towns stayed unserved',
          tone: 'green',
        },
      },
      {
        type: 'strip3',
        badge: 'Four Drivers Linked',
        date: '1800–1900',
        rows: [
          {
            kicker: '1 · SNOW & GERM SCIENCE',
            title: '1854 Map, 1861 Flasks, 1884 Lab',
            sub: '**Epidemiology** and **bacteriology** defeated **miasma theory** forever',
            tone: 'blue',
          },
          {
            kicker: '2 · BAZALGETTE’S SEWERS',
            title: '1858 Great Stink & 82-Mile Tunnels',
            sub: '**Abbey Mills** and **Crossness** proved civil engineering worked',
            tone: 'gold',
          },
          {
            kicker: '3 · COMPULSORY 1875 STATE',
            title: '1867 Votes & Disraeli’s Act',
            sub: '**Compulsory law** turned breakthroughs into clean taps for **every home**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'By 1900',
        cards: [
          {
            kicker: 'SCIENCE & MAPPING',
            title: 'Found the Real Killer',
            sub: '**John Snow**, **Pasteur**, and **Koch** replaced **miasma** with **Germs**',
            stat: 'LAB PROOF',
            tone: 'blue',
          },
          {
            kicker: 'ENGINEERING SCALE',
            title: 'Built Underground Safety',
            sub: '**Bazalgette’s** 82-mile sewers separated **waste** from **drinking water**',
            stat: '82 MILES',
            tone: 'gold',
          },
          {
            kicker: 'DECISIVE TRIGGER',
            title: '1875 Law Forced Every Town',
            sub: '**1867 voters** and **Disraeli’s Act** made clean water **compulsory**',
            stat: '1875 LAW',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(5, [
      {
        label: '1. Orient: 1800–1900 Transformation',
        image: '/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg',
        caption: '1869 opening of the Southern Thames Embankment at Lambeth, part of London’s post-1858 sanitary rebuild.',
        sourceTag: 'THAMES EMBANKMENT · 1869',
        sourceMeta: 'Illustrated London News engraving',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 54,
        text: 'Britain, 1800 to 1900. Filthy industrial traps transformed into safe modern cities. Why was there such rapid progress in nineteenth-century public health?',
      },
      {
        label: '2. From 1800 Traps to Clean Taps',
        image: '/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg',
        caption: 'London citizens gathering along the new stone Embankment built above Bazalgette’s underground sewers.',
        sourceTag: '1800 VS 1900 · LIFE EXPECTANCY',
        sourceMeta: 'From brown water to clean mains',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 74,
        text: 'In 1800, over half of factory-town infants died young. <short pause> Under hands-off laissez-faire rule, firms pumped brown water while poor families shared foul cesspools. By 1900, clean taps raised lifespans.',
      },
      {
        label: '3. Slum Reality Before Reform',
        image: '/images/court_for_king_cholera.png',
        midImage: '/images/ks3_ind/ind_l3_b0_industrial_slum_court_annan.jpg',
        midSourceTag: 'INDUSTRIAL CLOSE · ANNAN 1868',
        midSourceMeta: 'Crowded tenement lane',
        midCaption: 'Thomas Annan’s 1868 photograph capturing damp cobbles, hanging laundry, and dark alley drains.',
        caption: 'John Leech’s 1852 cartoon showing lodging houses, dung piles, and ragged children in King Cholera’s court.',
        sourceTag: 'KING CHOLERA · 1852',
        sourceMeta: 'Wellcome Collection Punch print',
        graphicIdx: 5,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 56,
        text: 'Four linked turning points broke that century of squalor. <short pause> Science and engineering alone were never enough while slum dwellers lacked clean pipes. Only when mapping, brick tunnels, Germ Theory, and votes combined did cities change.',
      },
      {
        label: '4. Factor 1: John Snow’s Soho Map',
        image: '/images/ks3_was/was_l6_b1_john_snow_replica_pump_soho.jpg',
        midImage: '/images/snow_mode_of_communication_title_1855.jpg',
        midSourceTag: 'SNOW TREATISE · 1855 EDITION',
        midSourceMeta: 'Mode of Communication of Cholera',
        midCaption: 'Title page of Dr John Snow’s enlarged 1855 study proving waterborne cholera transmission.',
        caption: 'Handleless memorial water pump on Broadwick Street, Soho, marking John Snow’s 1854 Broad Street breakthrough.',
        sourceTag: 'SOHO PUMP MEMORIAL · BROADWICK ST',
        sourceMeta: '8 September 1854 turning point',
        graphicIdx: 1,
        scale: 1.13,
        driftScale: 1.14,
        originX: 52,
        originY: 46,
        text: 'First came disease mapping in 1854. <short pause> Dr John Snow mapped over 500 cholera deaths around Broad Street pump while Lion Brewery men drank beer. Removing the handle saved lives.',
      },
      {
        label: '5. Factor 2: Bazalgette’s Brick Tunnels',
        image: '/images/bazalgette_sewer.jpg',
        midImage: '/images/ks3_was/was_l6_b2_abbey_mills_pumping_station.jpg',
        midSourceTag: 'ABBEY MILLS · STRATFORD 1868',
        midSourceMeta: 'Cathedral of Sewage pumping station',
        midCaption: 'Abbey Mills Pumping Station in East London, lifting sewage from low-level tunnels toward the sea.',
        caption: '1862 photograph of Bazalgette’s triple brick outfall sewer tunnels under construction with engineers on top.',
        sourceTag: 'TRIPLE OUTFALL SEWERS · 1862',
        sourceMeta: 'Bazalgette’s 82-mile network',
        graphicIdx: 2,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 46,
        text: 'Next, 200,000 flush toilets caused June 1858’s Great Stink. <short pause> Choking MPs ended laissez-faire delay, voting £3 million in eighteen days. Joseph Bazalgette laid 82 miles of cement-sealed brick sewers, lifting waste through Abbey Mills and Crossness.',
      },
      {
        label: '6. Factor 3: Pasteur & Koch in the Lab',
        image: '/images/ks3_was/was_l6_b3_pasteur_laboratory_edelfelt_1885.jpg',
        midImage: '/images/water_and_sanitation/museum_05_sutton_cholera_microscope_wellcome.jpg',
        midSourceTag: 'VICTORIAN MICROSCOPE · WELLCOME',
        midSourceMeta: 'Brass compound microscope for cholera',
        midCaption: 'Brass compound microscope from the Victorian era used to examine waterborne microbes.',
        caption: 'Albert Edelfelt’s 1885 painting of Louis Pasteur inspecting a sterile glass flask in his Paris laboratory.',
        sourceTag: 'PASTEUR LABORATORY · MUSÉE D’ORSAY',
        sourceMeta: '1861 Germ Theory & 1884 Koch proof',
        graphicIdx: 3,
        scale: 1.13,
        driftScale: 1.14,
        originX: 48,
        originY: 42,
        text: 'Even then, stingy ratepayers claimed dirt magically bred sickness. <short pause> In 1861, Louis Pasteur’s curved flasks proved Germ Theory. In 1884, Robert Koch spotted the comma-shaped cholera microbe under his microscope, leaving councils zero excuses.',
      },
      {
        label: '7. Factor 4: Votes & 1875 Health Act',
        image: '/images/ks3_was/was_l6_card_crossness_main_drainage_1865.jpg',
        caption: 'April 1865 Illustrated London News engraving of the Prince of Wales opening Crossness Pumping Station’s giant steam engines.',
        sourceTag: 'CROSSNESS OPENING · 1865',
        sourceMeta: 'Before 1867 vote & 1875 Act',
        graphicIdx: 4,
        scale: 1.13,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Finally, working town men won the parliamentary vote in 1867. <short pause> Prime Minister Benjamin Disraeli answered new voters with the compulsory 1875 Public Health Act. Every council had to hire Health Officers, pave streets, and supply clean water.',
      },
      {
        label: '8. Four Victorian Pillars Compared',
        image: '/images/water_and_sanitation/maps/was7_map_l5_victorian_london_soho_cholera_bazalgette_1854_75.svg',
        caption: 'GIS synthesis map showing Snow’s Soho pump study alongside Bazalgette’s London main drainage lines.',
        sourceTag: 'VICTORIAN LONDON MAP · 1854–75',
        sourceMeta: 'Comparing Snow, Bazalgette, Pasteur & law',
        compareImages: [
          {
            src: '/images/ks3_was/was_l6_b1_john_snow_replica_pump_soho.jpg',
            label: '1854 SNOW MAP',
            sub: 'Traced Broad Street pump',
            tone: 'blue',
          },
          {
            src: '/images/bazalgette_sewer.jpg',
            label: '1858–65 SEWERS',
            sub: 'Bazalgette’s brick tunnels',
            tone: 'gold',
          },
          {
            src: '/images/ks3_was/was_l6_b3_pasteur_laboratory_edelfelt_1885.jpg',
            label: '1861–84 GERMS',
            sub: 'Pasteur & Koch lab proof',
            tone: 'indigo',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 50,
        text: 'Weigh all four forces together. <short pause> John Snow, Pasteur, and Koch proved dirty water carried germs. Joseph Bazalgette proved underground brick tunnels stopped cholera. Yet only the 1867 vote and 1875 Act forced every council to deliver change.',
      },
      {
        label: '9. Pull Back: Science Unlocked by Law',
        image: '/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg',
        caption: 'London’s Thames Embankment symbolises how science, engineering, and compulsory law combined by 1900.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Rapid progress · 1800–1900',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'Science and engineering proved how to conquer cholera, yet towns still waited decades for compulsory action. <short pause> Disraeli’s 1875 Act turned hard-won laboratory truth into everyday public plumbing.',
      },
      {
        label: '10. Verdict: From Aqueducts to Modern Cities',
        image: '/images/upgraded/ks3-early/was_l6_banner_thames_embankment_1869.jpg',
        caption: 'Two millennia after Roman aqueducts, Britain achieved permanent clean water and underground drainage.',
        sourceTag: 'FINAL VERDICT · BY 1900',
        sourceMeta: 'Complete 2,000-year journey',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 54,
        isPullBack: true,
        text: 'Across two thousand years, Roman pride, medieval efforts, and Stuart pipes hit limits without germ science or taxes. <short pause> Together, Snow, Bazalgette, Pasteur, and the 1875 Act finally cleaned up Britain.',
      },
    ]),
    quickCheck: [
      {
        q: 'Which four forces combined to transform British public health between 1800 and 1900?',
        opts: [
          'Roman aqueducts, monastic tanks, tar barrels, and chamber pots',
          'John Snow’s mapping, Bazalgette’s sewers, Pasteur and Koch’s germ proof, and the 1875 Public Health Act',
          'Street dog-killers, royal flush valves, wooden elm trunks, and Court Leet fines',
        ],
        ans: 1,
        fb: 'Snow’s 1854 map, Bazalgette’s 82-mile sewers, Pasteur’s 1861 Germ Theory with Koch (1884), and Disraeli’s compulsory 1875 Act drove rapid progress.',
      },
      {
        q: 'Why was the 1867 extension of the vote important for cleaning up Victorian industrial towns?',
        opts: [
          'Working-class town men gained the vote, forcing MPs like Disraeli to pass compulsory hygiene laws in 1875',
          'It closed down every steam factory in Manchester and Leeds',
          'It paid Joseph Bazalgette to rebuild Hadrian’s Wall',
        ],
        ans: 0,
        fb: 'Once urban working men won the vote in 1867, Parliament could no longer ignore open drains and passed the compulsory 1875 Public Health Act.',
      },
      {
        q: 'What did Robert Koch discover under his microscope in 1884?',
        opts: [
          'That Roman lead pipes stopped stomach worms',
          'That London’s New River carried clean spring water',
          'The comma-shaped cholera microbe, giving final laboratory proof against miasma theory',
        ],
        ans: 2,
        fb: 'Robert Koch isolated the cholera bacterium in 1884, confirming Louis Pasteur’s Germ Theory and John Snow’s 1854 findings.',
      },
    ],
  },
];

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

  // Verify every lessonId matches data/water_and_sanitation.json verbatim and all images exist & are commercial-cleared
  const unitUsage = new Map();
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
      if (/portrait|headshot|cameo_.*bust/i.test(p)) {
        throw new Error(`Portrait image banned in Cinema (${ctx}): ${p}`);
      }
      lessonImgs.add(p);
    };
    checkImg(l.cover.image, `${l.lessonId}/cover`);
    l.beats.forEach((b, i) => {
      checkImg(b.image, `${l.lessonId}/b${i}`);
      if (b.midImage) checkImg(b.midImage, `${l.lessonId}/b${i}.mid`);
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci, cIdx) => checkImg(ci.src, `${l.lessonId}/b${i}.compare[${cIdx}]`));
      }
    });
    for (const im of lessonImgs) {
      unitUsage.set(im, (unitUsage.get(im) || 0) + 1);
    }
  }

  for (const [im, count] of unitUsage.entries()) {
    if (count > 2) {
      throw new Error(`Unit-wide image reuse > 2 lessons (${count}x): ${im}`);
    }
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
