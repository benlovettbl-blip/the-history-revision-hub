#!/usr/bin/env node
/**
 * scripts/build_monarchy_religion_power_cinema.mjs
 *
 * Authors `data/quick_story_cinema/monarchy_religion_power.json` (5 lessons / 50 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: Crown, Church, or Parliament (1517–1689) (`monarchy_religion_power`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on lesson_1..lesson_3 (lIdx 0..2)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on lesson_4..lesson_5 (lIdx 3..4)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Highlights religious conviction, popular protest (Pilgrimage of Grace, Levellers), and constitutional struggles
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'monarchy_religion_power';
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
  if (y === 1500) return 'fifteen hundred';
  if (y === 1600) return 'sixteen hundred';
  if (y === 1700) return 'seventeen hundred';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${under1000(hi)} hundred`;
  if (lo < 10) return `${under1000(hi)} oh ${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

export function applyMrpPhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs, Emperors & Popes (Roman numerals BEFORE date/number expansion)
  s = s
    .replace(/\bKing\s+Henry\s+VIII(['’]s)?\b/g, (_, p) => `King Henry the Eighth${p || ''}`)
    .replace(/\bHenry\s+VIII(['’]s)?\b/g, (_, p) => `Henry the Eighth${p || ''}`)
    .replace(/\bPope\s+Leo\s+X(['’]s)?\b/g, (_, p) => `Pope Leo the Tenth${p || ''}`)
    .replace(/\bPope\s+Clement\s+VII(['’]s)?\b/g, (_, p) => `Pope Clement the Seventh${p || ''}`)
    .replace(/\bClement\s+VII(['’]s)?\b/g, (_, p) => `Clement the Seventh${p || ''}`)
    .replace(/\bEmperor\s+Charles\s+V(['’]s)?\b/g, (_, p) => `Emperor Charles the Fifth${p || ''}`)
    .replace(/\bCharles\s+V(['’]s)?\b/g, (_, p) => `Charles the Fifth${p || ''}`)
    .replace(/\bQueen\s+Mary\s+I(['’]s)?\b/g, (_, p) => `Queen Mary the First${p || ''}`)
    .replace(/\bMary\s+I(['’]s)?\b/g, (_, p) => `Mary the First${p || ''}`)
    .replace(/\bQueen\s+Elizabeth\s+I(['’]s)?\b/g, (_, p) => `Queen Elizabeth the First${p || ''}`)
    .replace(/\bElizabeth\s+I(['’]s)?\b/g, (_, p) => `Elizabeth the First${p || ''}`)
    .replace(/\bPope\s+Pius\s+V(['’]s)?\b/g, (_, p) => `Pope Pius the Fifth${p || ''}`)
    .replace(/\bPius\s+V(['’]s)?\b/g, (_, p) => `Pius the Fifth${p || ''}`)
    .replace(/\bKing\s+Philip\s+II(['’]s)?\b/g, (_, p) => `King Philip the Second${p || ''}`)
    .replace(/\bPhilip\s+II(['’]s)?\b/g, (_, p) => `Philip the Second${p || ''}`)
    .replace(/\bPope\s+Sixtus\s+V(['’]s)?\b/g, (_, p) => `Pope Sixtus the Fifth${p || ''}`)
    .replace(/\bKing\s+James\s+I(['’]s)?\b/g, (_, p) => `King James the First${p || ''}`)
    .replace(/\bJames\s+I(['’]s)?\b/g, (_, p) => `James the First${p || ''}`)
    .replace(/\bKing\s+Charles\s+I(['’]s)?\b/g, (_, p) => `King Charles the First${p || ''}`)
    .replace(/\bCharles\s+I(['’]s)?\b/g, (_, p) => `Charles the First${p || ''}`)
    .replace(/\bKing\s+Charles\s+II(['’]s)?\b/g, (_, p) => `King Charles the Second${p || ''}`)
    .replace(/\bCharles\s+II(['’]s)?\b/g, (_, p) => `Charles the Second${p || ''}`)
    .replace(/\bKing\s+James\s+II(['’]s)?\b/g, (_, p) => `King James the Second${p || ''}`)
    .replace(/\bJames\s+II(['’]s)?\b/g, (_, p) => `James the Second${p || ''}`)
    .replace(/\bWilliam\s+III(['’]s)?\b/g, (_, p) => `William the Third${p || ''}`)
    .replace(/\bMary\s+II(['’]s)?\b/g, (_, p) => `Mary the Second${p || ''}`);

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

  // Year spans, decades & possessive years (1500–1799)
  s = s
    .replace(/\b(1[5-7][0-9]{2})[–-](1[5-7][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[5-7][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1530s\b/g, 'fifteen thirties')
    .replace(/\b1630s\b/g, 'sixteen thirties')
    .replace(/\b1640s\b/g, 'sixteen forties')
    .replace(/\b(1[5-7][0-9]{2})['’]s\b/g, (_, y) => `${yearToSpoken(y)}’s`);

  // Comma-formatted numbers & hyphenated numbers BEFORE bare year conversion
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // Standalone 4-digit early modern years (1500–1799)
  s = s.replace(/\b(1[5-7][0-9]{2})\b/g, (_, y) => yearToSpoken(y));

  // Small standalone numerals
  s = s.replace(/\b(\d{1,3})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Consistent British pronunciation dictionary across all beats b0–b9
  const phonetics = [
    // Acronyms
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],

    // Reformation & Break with Rome
    [/\bWittenberg(['’]s)?\b/g, (_, p) => `Vit-en-berg${p || ''}`],
    [/\bAnne\s+Boleyn(['’]s)?\b/g, (_, p) => `Anne Bull-in${p || ''}`],
    [/\bBoleyn(['’]s)?\b/g, (_, p) => `Bull-in${p || ''}`],
    [/\bRobert\s+Aske(['’]s)?\b/g, (_, p) => `Robert Ahsk${p || ''}`],
    [/\bAske(['’]s)?\b/g, (_, p) => `Ahsk${p || ''}`],
    [/\bAnne\s+Askew(['’]s)?\b/g, (_, p) => `Anne As-kyoo${p || ''}`],
    [/\bAskew(['’]s)?\b/g, (_, p) => `As-kyoo${p || ''}`],
    [/\bWolsey(['’]s)?\b/g, (_, p) => `Wool-zee${p || ''}`],
    [/\bCastel\s+Sant[’']Angelo\b/g, 'Kas-tel Sant An-jeh-loh'],
    [/\bannates\b/gi, 'an-ayts'],

    // Elizabethan Middle Way & Armada
    [/\bVia\s+Media\b/g, 'Vee-uh Mee-dee-uh'],
    [/\bRegnans\s+in\s+Excelsis\b/g, 'Reg-nanz in Ex-chel-sis'],
    [/\brecusants\b/gi, 'reck-yoo-zants'],
    [/\brecusant\b/gi, 'reck-yoo-zant'],
    [/\brecusancy\b/gi, 'reck-yoo-zan-see'],
    [/\bClitherow(['’]s)?\b/g, (_, p) => `Clith-er-oh${p || ''}`],
    [/\bWalsingham(['’]s)?\b/g, (_, p) => `Wol-sing-ham${p || ''}`],
    [/\bFotheringhay(['’]s)?\b/g, (_, p) => `Foth-er-ing-gay${p || ''}`],
    [/\bMedina\s+Sidonia(['’]s)?\b/g, (_, p) => `Me-dee-na Si-doh-nee-ah${p || ''}`],
    [/\bCadiz\b/g, 'Cah-diz'],
    [/\bCalais\b/g, 'Cal-ay'],
    [/\bGravelines\b/g, 'Grav-leen'],
    [/\bculverins\b/gi, 'kul-ver-inz'],
    [/\bculverin\b/gi, 'kul-ver-in'],
    [/\bducats\b/gi, 'duk-uts'],

    // Stuarts, Civil War, Republic & 1689
    [/\bNaseby\b/g, 'Nayz-bee'],
    [/\bPutney\b/g, 'Put-nee'],
    [/\bRainsborough(['’]s)?\b/g, (_, p) => `Rain-bruh${p || ''}`],
    [/\bDrogheda\b/g, 'Draw-uh-da'],
    [/\bAstell(['’]s)?\b/g, (_, p) => `As-tell${p || ''}`],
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
      ttsText: applyMrpPhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..2) — Tudor Reformation, Middle Way & Armada
  // =========================================================================

  // LESSON 1: The Reformation & The Break with Rome (1517–1547)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'Reformation & Break with Rome',
    label: 'The Reformation & The Break with Rome (1517–1547)',
    takeaway: 'Blocked from an annulment by a captive Pope, Henry VIII used Cromwell’s Parliament to break with Rome, dissolve over 800 monasteries, and crush northern rebellion.',
    cover: {
      title: 'Why Did Henry VIII Break with Rome?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did a loyal Catholic king smash 1,000 years of papal rule and close over 800 English monasteries?',
      hookSub: 'Luther’s 95 Theses, Henry’s male-heir crisis, captive Rome, Cromwell’s Parliament, and the Pilgrimage of Grace.',
      sourceLabel: 'Key Evidence',
      provenance: 'The Embarkation of Henry VIII at Dover: Tudor royal fleet sailing under St George banners · c. 1540',
      image: '/images/upgraded/ks3-early/mrp_l1_banner_henry_viii_dover.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Reformation Spark',
        date: '1517–1521',
        top: {
          kicker: 'WITTENBERG PROTEST',
          title: 'Luther’s 95 Theses Spread Fast',
          sub: 'Attacked paid **indulgences** that promised less **Purgatory** pain',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'DEFENDER OF THE FAITH',
          title: 'Henry VIII Backed Rome in 1521',
          sub: '**Pope Leo X** praised Henry’s book defending **Catholic** teaching',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'Succession Fear',
        date: '1525–1527',
        top: {
          kicker: 'DYNASTIC CRISIS',
          num: 'No Male Heir',
          sub: '**Catherine of Aragon** had only **Princess Mary**; Henry feared civil war',
          tone: 'red',
        },
        pill: 'WANTED',
        bottom: {
          kicker: 'NEW MARRIAGE',
          title: 'Anne Boleyn & Annulment Plea',
          sub: 'Cited **Leviticus** to ask **Rome** to declare his marriage invalid',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Roman Deadlock',
        date: '1527–1529',
        kicker: 'POPE HELD CAPTIVE',
        num: 'May 1527',
        sub: '**Emperor Charles V** looted Rome and trapped **Pope Clement VII**',
        tone: 'red',
        actions: [
          {
            label: '1 · FAMILY LOYALTY',
            title: 'Charles V Blocked Divorce',
            sub: 'Refused to let the **Pope** shame his aunt **Catherine**',
            tone: 'red',
          },
          {
            label: '2 · WOLSEY RUINED',
            title: 'London Trial Cancelled',
            sub: 'Cardinal **Wolsey** failed and lost royal power in **1529**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Parliamentary Law',
        date: '1529–1539',
        kicker: 'ROYAL SUPREMACY',
        num: '1534 Act',
        sub: '**Thomas Cromwell** steered **statute laws** making Henry **Supreme Head**',
        tone: 'blue',
        bullets: [
          '**1533 Act** halted **annates** taxes and appeals to **Rome**',
          'Sir **Thomas More** died for treason; **Great Bible** printed in **English**',
          'Protestant **Anne Askew** was still burned for bold **faith** in **1546**',
        ],
      },
      {
        type: 'clash',
        badge: 'Dissolution & Revolt',
        date: '1536–1540',
        top: {
          kicker: 'MONASTIC PLUNDER',
          num: '800+ Abbeys',
          sub: 'Royal agents stripped roofs and sold estates to **English gentry**',
          tone: 'gold',
        },
        pill: 'RESISTED',
        bottom: {
          kicker: 'NORTHERN PROTEST',
          title: '30,000 in Pilgrimage of Grace',
          sub: '**Robert Aske** marched for **charity and abbeys** before Henry hanged him',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Engines of Change',
        date: '1517–1547',
        rows: [
          {
            kicker: '1 · HEIR & DEADLOCK',
            title: 'Anne Boleyn & Captive Pope',
            sub: '**Charles V** blocked Rome’s help after **1527**',
            tone: 'gold',
          },
          {
            kicker: '2 · PARLIAMENTARY STATUTE',
            title: 'Cromwell’s 1534 Supremacy',
            sub: '**MPs** voted laws ending **1,000 years** of papal rule',
            tone: 'blue',
          },
          {
            kicker: '3 · WEALTH & UPRISING',
            title: '800+ Abbeys & 30,000 Rebels',
            sub: 'Land sales enriched **gentry** after **Aske’s** northern protest fell',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1517–1547',
        cards: [
          {
            kicker: 'DYNASTIC SPARK',
            title: 'Desperate for a Tudor Son',
            sub: 'Only **Princess Mary** lived, pushing Henry to **Anne Boleyn**',
            stat: 'HEIR CRISIS',
            tone: 'gold',
          },
          {
            kicker: 'CROWN POWER & GOLD',
            title: 'Statutes & 800+ Monasteries',
            sub: 'Cromwell fused **Parliament’s law** with vast **abbey lands**',
            stat: '800+ CLOSED',
            tone: 'red',
          },
          {
            kicker: 'UNINTENDED SHIFT',
            title: 'Parliament Became Essential',
            sub: 'Using **MPs** to remake England’s Church gave **Parliament** lasting weight',
            stat: 'ROME ENDED',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Tudor Power Shifts',
        image: '/images/upgraded/ks3-early/mrp_l1_banner_henry_viii_dover.jpg',
        caption: 'The Embarkation of Henry VIII at Dover: royal warships flying St George banners.',
        sourceTag: 'TUDOR ENGLAND · 1517–47',
        sourceMeta: 'Royal Collection Trust',
        graphicIdx: 0,
        scale: 1,
        originX: 46,
        originY: 42,
        text: 'England, 1517 to 1547. A proud Catholic king smashed papal power and closed over 800 monasteries. Why did Henry VIII break with Rome?',
      },
      {
        label: '2. Luther Sparks the Reformation',
        image: '/images/upgraded/ks3-early/mrp_l1_banner_henry_viii_dover.jpg',
        caption: 'Henry VIII’s flagship with golden sails showing early Tudor royal pride.',
        sourceTag: 'ROYAL PRIDE · 1521',
        sourceMeta: 'Royal Collection Trust',
        graphicIdx: 0,
        scale: 1.54,
        originX: 68,
        originY: 32,
        text: 'In October 1517, German monk Martin Luther nailed 95 arguments to Wittenberg’s church door. He attacked paid indulgences promising souls less time in Purgatory. <short pause> Printed copies spread fast across Europe. Young Henry VIII stayed loyal, defending Catholic teaching in 1521.',
      },
      {
        label: '3. Henry’s 1521 Book & Church Split',
        image: '/images/henry_viii_ministers/l09_b1_assertio_septem_sacramentorum_1521.jpg',
        caption: 'Tooled Tudor leather binding of Henry VIII’s 1521 Defence of the Seven Sacraments.',
        sourceTag: 'ASSERTIO · 1521',
        sourceMeta: 'British Library Board',
        midImage: '/images/monarchy_religion_power/catholic_sanctuary_gesu_rome.jpg',
        midSourceTag: 'CATHOLIC SANCTUARY',
        midSourceMeta: 'Church of the Gesù, Rome',
        midCaption: 'Ornate gilded sanctuary reflecting traditional Catholic worship defended by young Henry VIII.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 42,
        originY: 46,
        text: 'Grateful Pope Leo X named Henry Defender of the Faith. Yet by 1527, royal family fear overturned everything. <short pause> Queen Catherine of Aragon was past forty with only Princess Mary alive. Henry feared civil war without a son to rule after him.',
      },
      {
        label: '4. Anne Boleyn & The Great Matter',
        image: '/images/family_of_henry_viii_c1545.jpg',
        caption: 'Allegorical Tudor royal group showing Henry VIII centred with Prince Edward, Jane Seymour, Mary, and Elizabeth.',
        sourceTag: 'TUDOR SUCCESSION · c. 1545',
        sourceMeta: 'Royal Collection Trust',
        midImage: '/images/henry_viii_ministers/l04_b2_henry_love_letter_anne_boleyn.jpg',
        midSourceTag: 'LOVE LETTER · c. 1527',
        midSourceMeta: 'Vatican Apostolic Library',
        midCaption: 'Handwritten letter from King Henry VIII to Anne Boleyn declaring his devotion during the annulment crisis.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Henry loved court lady Anne Boleyn and hunted for a way out. Reading the Bible book of Leviticus, he argued his first marriage was cursed. <short pause> He demanded an official papal annulment to wed Anne. Only the Pope could end a royal vow.',
      },
      {
        label: '5. Captive Pope in Rome (1527–1529)',
        image: '/images/henry_viii_ministers/l04_banner_castel_sant_angelo_rome.jpg',
        caption: 'Castel Sant’Angelo fortress in Rome where imperial armies held Pope Clement VII captive in May 1527.',
        sourceTag: 'SACK OF ROME · MAY 1527',
        sourceMeta: 'Castel Sant’Angelo, Rome',
        midImage: '/images/monarchy_religion_power/museum/museum_01_clement_vii_papal_bulla.jpg',
        midSourceTag: 'PAPAL BULLA · 1523–34',
        midSourceMeta: 'Portable Antiquities Scheme',
        midCaption: 'Lead papal seal of Pope Clement VII bearing the inscription CLEMENS PP VII.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 44,
        text: 'Pope Clement VII dared not help. In May 1527, Holy Roman Emperor Charles V’s troops looted Rome and trapped Clement inside Castel Sant’Angelo. <short pause> Charles was Catherine’s nephew and warned Clement never to shame her. Cardinal Wolsey’s trial failed, ruining him in 1529.',
      },
      {
        label: '6. Cromwell, Supremacy & Brave Dissent',
        image: '/images/parliament_of_henry_viii_1523.jpg',
        caption: 'Wriothesley Garter Book: King Henry VIII presiding over Bishops, Lords, and Commons in Parliament.',
        sourceTag: 'REFORMATION PARLIAMENT',
        sourceMeta: 'Royal Collection Trust',
        midImage: '/images/ks3_mrp/mrp_l1_s3_great_bible_frontispiece_1539.jpg',
        midSourceTag: 'GREAT BIBLE · 1539',
        midSourceMeta: 'National Library of Wales',
        midCaption: 'Title page of the 1539 Great Bible showing Henry handing English Scripture to Cranmer and Cromwell.',
        graphicIdx: 3,
        scale: 1.26,
        driftScale: 1.14,
        originX: 50,
        originY: 28,
        text: 'Shrewd lawyer Thomas Cromwell told Henry that England answered to no foreign Pope. In 1533, Parliament halted annates taxes and appeals to Rome, letting Archbishop Cranmer crown Anne Boleyn. <short pause> The 1534 Act of Supremacy made Henry Supreme Head. Dissenter Thomas More died for treason, while Protestant Anne Askew later died for her own faith.',
      },
      {
        label: '7. 800 Monasteries & Pilgrimage of Grace',
        image: '/images/monarchy_religion_power/fountains_abbey_ruins.jpg',
        caption: 'Roofless stone ruins of Fountains Abbey in North Yorkshire, dissolved by Henry VIII’s commissioners in 1539.',
        sourceTag: 'FOUNTAINS ABBEY · 1539',
        sourceMeta: 'North Yorkshire Monastic Ruins',
        midImage: '/images/aqa_power_people/l05_s3_pilgrimage_ricketts.jpg',
        midSourceTag: 'PILGRIMAGE OF GRACE · OCT 1536',
        midSourceMeta: 'Popular Northern Protest',
        midCaption: 'Engraving of northern villagers, monks, and townspeople marching with religious banners in 1536.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.14,
        originX: 22,
        originY: 42,
        text: 'Between 1536 and 1540, Cromwell closed over 800 monasteries, stripping lead roofs and selling land to gentry. <short pause> In October 1536, 30,000 northerners joined Robert Aske’s Pilgrimage of Grace to save local abbeys and charity. Henry offered false pardons, then hanged Aske.',
      },
      {
        label: '8. Three Forces Compared',
        image: '/images/aqa_power_people/l05_b3_five_wounds_banner.jpg',
        caption: 'Sixteenth-century copper-alloy Five Wounds badge worn by northern pilgrims defending traditional parish faith.',
        sourceTag: 'SYNTHESIS · 1517–47',
        sourceMeta: 'Portable Antiquities Scheme',
        compareImages: [
          {
            src: '/images/family_of_henry_viii_c1545.jpg',
            label: '1527 HEIR CRISIS',
            sub: 'No son; captive Pope blocks',
            tone: 'gold',
          },
          {
            src: '/images/ks3_mrp/mrp_l1_s3_great_bible_frontispiece_1539.jpg',
            label: '1534 SUPREMACY',
            sub: 'Statutes end Rome’s rule',
            tone: 'blue',
          },
          {
            src: '/images/monarchy_religion_power/fountains_abbey_ruins.jpg',
            label: '1536–40 ABBEYS',
            sub: '800+ closed; 30,000 rebel',
            tone: 'red',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 48,
        originY: 50,
        text: 'Compare three causes behind England’s Reformation. <short pause> First, Henry needed a son while Emperor Charles trapped the Pope. Next, Cromwell used MPs to pass the 1534 Act of Supremacy. Finally, closing over 800 abbeys enriched the Crown despite 30,000 northern rebels.',
      },
      {
        label: '9. Pull Back: Crown & Parliament Raised',
        image: '/images/upgraded/ks3-early/mrp_l1_banner_henry_viii_dover.jpg',
        caption: 'Henry VIII’s break with Rome expanded royal wealth while anchoring change inside Parliamentary law.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Tudor Church & State',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 42,
        isPullBack: true,
        text: 'Breaking with Rome did not turn Henry VIII into a strict Protestant overnight. <short pause> Instead, royal supremacy fused church authority with the English Crown and filled Tudor coffers with abbey gold.',
      },
      {
        label: '10. Verdict: Statutes Changed England',
        image: '/images/upgraded/ks3-early/mrp_l1_banner_henry_viii_dover.jpg',
        caption: 'By using MPs to remake religion, Henry VIII unintentionally lifted Parliament’s lasting national authority.',
        sourceTag: 'VERDICT · PARLIAMENT RISES',
        sourceMeta: 'Reformation Legacy · 1547',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 42,
        isPullBack: true,
        text: 'Dynastic fear, Cromwell’s skill, and abbey wealth drove the Break with Rome. <short pause> Yet by passing religious change through Parliament, Henry made MPs vital partners—a lesson his Tudor daughter soon learned.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why could Pope Clement VII not grant Henry VIII an annulment from Catherine of Aragon in 1527?',
        opts: [
          'Emperor Charles V’s troops held the Pope prisoner in Rome and warned him not to shame his aunt Catherine',
          'Martin Luther invaded northern Italy and banned royal divorces',
          'Parliament voted in 1527 to ban English kings from sending letters to Rome',
        ],
        ans: 0,
        fb: 'Catherine’s nephew Emperor Charles V sacked Rome in May 1527 and held Clement VII captive inside Castel Sant’Angelo.',
      },
      {
        q: '2. How did Thomas Cromwell break papal authority in England between 1533 and 1534?',
        opts: [
          'He sailed English warships into Rome to kidnap Cardinal Wolsey',
          'He steered statute laws through Parliament ending appeals to Rome and naming Henry Supreme Head',
          'He asked Robert Aske’s northern army to rewrite English church laws',
        ],
        ans: 1,
        fb: 'Cromwell used the Reformation Parliament to pass the 1533 Act in Restraint of Appeals and the 1534 Act of Supremacy.',
      },
      {
        q: '3. Why did 30,000 northern English people join the Pilgrimage of Grace in October 1536?',
        opts: [
          'To force Henry VIII to sell more church roofs to London merchants',
          'To demand that the Pope move his court from Rome to York',
          'To protest Thomas Cromwell closing local monasteries that provided charity, shelter, and parish prayer',
        ],
        ans: 2,
        fb: 'Northern abbeys fed the poor and sheltered travellers; 30,000 marched under Robert Aske to defend local faith and monasteries.',
      },
    ],
  },

  // LESSON 2: Elizabeth I & The Middle Way (1558–1588)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Elizabeth I & The Middle Way',
    label: 'Elizabeth I & The Middle Way (1558–1588)',
    takeaway: 'Elizabeth I’s 1559 Via Media avoided religious civil war through moderate laws, while Walsingham’s spies defeated post-1570 Catholic plots and executed Mary Stuart in 1587.',
    cover: {
      title: 'How Did Elizabeth I Calm Religious Fury?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did twenty-five-year-old Elizabeth I keep peace in a divided land after Mary I burned nearly 300 Protestants?',
      hookSub: 'Supreme Governor compromise, the 1559 Prayer Book, priest-holes, Pope Pius V’s curse, and Babington’s beer-barrel ciphers.',
      sourceLabel: 'Key Evidence',
      provenance: 'Coronation Procession of Queen Elizabeth I through London beneath her canopy of state · 1559',
      image: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
    },
    graphics: [
      {
        type: 'hero_bullets',
        badge: 'Bitter Legacy',
        date: '1558–1559',
        kicker: 'DIVIDED KINGDOM',
        num: 'Nearly 300',
        sub: 'Protestants burned under **Mary I** before **Elizabeth I** took the throne',
        tone: 'red',
        bullets: [
          'Bishops **Latimer and Ridley** died at **Oxford** in **1555**',
          'Strict **Puritans** returned demanding every **Catholic robe** disappear',
          'Devout **Catholics** looked toward cousin **Mary, Queen of Scots**',
        ],
      },
      {
        type: 'pair',
        badge: 'Clever Title',
        date: 'Early 1559',
        top: {
          kicker: '1559 ACT OF SUPREMACY',
          title: 'Supreme Governor, Not Head',
          sub: 'Soothed **Catholics** who believed only Christ or Rome led the Church',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: 'LOYALTY OATH',
          title: 'Moderate Bishops Replaced Clergy',
          sub: 'Elizabeth sacked **defiant Catholic bishops** while avoiding **mass burnings**',
          tone: 'blue',
        },
      },
      {
        type: 'clash',
        badge: 'The Middle Way',
        date: 'May 1559',
        top: {
          kicker: 'ACT OF UNIFORMITY',
          num: '12d Fine',
          sub: 'Missing Sunday service brought a **twelve-pence** fine for **Catholic recusants**',
          tone: 'blue',
        },
        pill: 'VIA MEDIA',
        bottom: {
          kicker: 'BLENDED WORSHIP',
          title: 'English Prayer Book & Robes',
          sub: 'Kept traditional **ornaments** and refused to police **secret thoughts**',
          tone: 'green',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Private Conscience',
        date: '1560s–1586',
        kicker: 'PRESSURE FROM BOTH SIDES',
        num: 'Two Extremes',
        sub: '**Puritans** hated robes while hunted **Catholics** hid priests in manors',
        tone: 'indigo',
        actions: [
          {
            label: '1 · NICHOLAS OWEN',
            title: 'Carved Secret Priest-Holes',
            sub: 'Hid **Jesuit priests** behind **false chimneys** and oak stairs',
            tone: 'gold',
          },
          {
            label: '2 · MARGARET CLITHEROW',
            title: 'Pressed to Death in York',
            sub: 'Refused plea in **1586** to protect her **children and servants**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Catholic Storm',
        date: '1569–1570',
        top: {
          kicker: 'NORTHERN EARLS REVOLT',
          title: 'Latin Mass in Durham Cathedral',
          sub: '**1569** Catholic rebels tried to depose Elizabeth for **Mary Stuart**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'REGNANS IN EXCELSIS',
          title: '1570 Papal Excommunication',
          sub: '**Pope Pius V** cursed Elizabeth and urged subjects to **overthrow** her',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Espionage Triumph',
        date: '1586–1587',
        kicker: 'BABINGTON CIPHER TRAP',
        num: 'Feb 1587',
        sub: '**Francis Walsingham’s** spies decoded secret letters in **beer barrels**',
        tone: 'red',
        actions: [
          {
            label: '1 · CIPHER CRACKED',
            title: 'Proof of Treason Found',
            sub: 'Codebreakers caught **Mary Stuart** backing **murder plans**',
            tone: 'blue',
          },
          {
            label: '2 · FOTHERINGHAY',
            title: 'Mary Beheaded in 1587',
            sub: 'Handed **Philip II of Spain** his excuse to launch an **Armada**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'How Settlement Survived',
        date: '1558–1588',
        rows: [
          {
            kicker: '1 · 1559 COMPROMISE',
            title: 'Middle Way & 12d Fines',
            sub: '**Supreme Governor** title and **English Prayer Book** calmed moderates',
            tone: 'green',
          },
          {
            kicker: '2 · HARDENED DIVIDES',
            title: '1569 Revolt & 1570 Curse',
            sub: 'Priest-holes and **Papal Bull** made loyalty harder for **Catholics**',
            tone: 'gold',
          },
          {
            kicker: '3 · INTELLIGENCE SHIELD',
            title: 'Walsingham Stopped Plots',
            sub: 'Beer-barrel **ciphers** exposed **Mary Stuart** by **1587**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1588',
        cards: [
          {
            kicker: 'MODERATE LAWS',
            title: 'Outward Loyalty Over Torture',
            sub: 'Refusing to make **windows into souls** kept most parishes peaceful',
            stat: 'VIA MEDIA',
            tone: 'green',
          },
          {
            kicker: 'REAL SUFFERING',
            title: 'Devout Dissenters Paid High Price',
            sub: '**Puritans** pressed further while **Clitherow** and priests faced death',
            stat: '1570 SPLIT',
            tone: 'gold',
          },
          {
            kicker: 'SHARP DEFENCE',
            title: 'Spies Secured the Crown',
            sub: 'Crushing **1569** and **1586** plots spared England civil war, yet angered **Spain**',
            stat: '45-YR REIGN',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: Divided Kingdom, 1558',
        image: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
        caption: 'Queen Elizabeth I borne in her state litter during her 1559 London coronation procession.',
        sourceTag: 'CORONATION · JAN 1559',
        sourceMeta: 'British Library MS Egerton 3320',
        graphicIdx: 0,
        scale: 1,
        originX: 52,
        originY: 64,
        text: 'England, 1558 to 1588. Twenty-five-year-old Elizabeth I inherited a bitterly split nation. How did she try to settle England’s religious wars?',
      },
      {
        label: '2. Scars of Mary I’s Burnings',
        image: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
        caption: 'London crowds cheering Elizabeth beneath her golden state canopy after five turbulent years.',
        sourceTag: 'NEW QUEEN · 1558–59',
        sourceMeta: 'British Library MS Egerton 3320',
        graphicIdx: 0,
        scale: 1.54,
        originX: 52,
        originY: 64,
        text: 'Bitter memories hung over London. Her half-sister Mary I had returned England to Rome and burned nearly 300 Protestants. <short pause> Returning Puritans now demanded total reform. Meanwhile, loyal Catholics looked toward Elizabeth’s cousin, Mary, Queen of Scots.',
      },
      {
        label: '3. Martyrs & Supreme Governor (1559)',
        image: '/images/monarchy_religion_power/latimer_ridley_oxford_1555.jpg',
        caption: 'Sixteenth-century woodcut from Foxe’s Acts and Monuments depicting Bishops Latimer and Ridley burned in 1555.',
        sourceTag: 'OXFORD · OCT 1555',
        sourceMeta: 'Foxe’s Book of Martyrs',
        midImage: '/images/elizabeth_i_in_parliament_1559.jpg',
        midSourceTag: 'PARLIAMENT · 1559',
        midSourceMeta: 'Queen-in-Parliament Engraving',
        midCaption: 'Engraving of Queen Elizabeth I enthroned before the Lords and Commons at Westminster.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 30,
        originY: 54,
        text: 'To avoid civil war like France, Elizabeth crafted a careful compromise. Her 1559 Act of Supremacy dropped Supreme Head for the calmer title Supreme Governor. <short pause> That eased moderate Catholics. When defiant bishops refused her loyalty oath, she quietly replaced them.',
      },
      {
        label: '4. The Via Media & Prayer Book',
        image: '/images/book_of_common_prayer_1559_authentic.png',
        caption: 'Elizabethan 1562 printing of the 1559 Book of Common Prayer by royal printers Jugge and Cawood.',
        sourceTag: 'PRAYER BOOK · 1559',
        sourceMeta: 'Lambeth / Royal Printers',
        midImage: '/images/eee/kt1/src_a_l2_elizabeth_great_seal_parchment.jpg',
        midSourceTag: 'GREAT SEAL · ELIZABETH I',
        midSourceMeta: 'Parliamentary Parchment & Wax',
        midCaption: 'Wax Great Seal of Queen Elizabeth I authenticating royal statutes passed by Parliament.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 42,
        text: 'Her 1559 Act of Uniformity built the Via Media, or Middle Way. Parishes used an English Prayer Book while keeping robes and bishops. <short pause> Missing Sunday church brought a 12d recusancy fine. Still, Elizabeth refused to make windows into men’s souls.',
      },
      {
        label: '5. Priest-Holes & Margaret Clitherow',
        image: '/images/aqa_elizabethan_england/cinema/c21_verstegan_catholic_martyrs_1587.jpg',
        caption: '1587 European print depicting York butcher’s wife Margaret Clitherow pressed to death for hiding Catholic priests.',
        sourceTag: 'YORK · MARCH 1586',
        sourceMeta: 'Richard Verstegan · 1587',
        midImage: '/images/monarchy_religion_power/protestant_reformed_oude_kerk.jpg',
        midSourceTag: 'REFORMED CHURCH',
        midSourceMeta: 'Oude Kerk Preaching Interior',
        midCaption: 'Plain whitewashed Protestant interior favouring preaching pulpits of the sort strict Puritans demanded.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 52,
        originY: 60,
        text: 'Yet deep conviction tested her peace. Puritans hated church robes as half-Catholic. <short pause> Meanwhile, carpenter Nicholas Owen carved cramped priest-holes behind chimneys for hunted Catholic priests. In 1586, York’s Margaret Clitherow was pressed to death rather than betray her children.',
      },
      {
        label: '6. Northern Earls & 1570 Papal Curse',
        image: '/images/eee/kt2/durham_cathedral_exterior_banner.jpg',
        caption: 'Durham Cathedral, seized by northern Catholic rebels during the November 1569 uprising.',
        sourceTag: 'DURHAM CATHEDRAL · 1569',
        sourceMeta: 'Northern Earls’ Rebellion',
        midImage: '/images/eee/kt2/eee_map_l5_northern_earls_revolt_1569.svg',
        midSourceTag: 'CAMPAIGN MAP · 1569',
        midSourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        midCaption: 'Map tracing the 1569 Northern Earls’ march to Durham and York before royal forces drove them into Scotland.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 48,
        originY: 46,
        text: 'Trouble turned explosive after Mary, Queen of Scots fled to England in 1568. In 1569, Northern Earls seized Durham Cathedral for Catholic Mass before royal troops crushed them. <short pause> In 1570, Pope Pius V excommunicated Elizabeth and urged Catholics to depose her.',
      },
      {
        label: '7. Beer-Barrel Ciphers & Fotheringhay',
        image: '/images/babington_cipher_postscript.jpg',
        caption: 'Decoded 1586 Babington Plot cipher key and Anthony Babington’s confession signed on 1 September 1586.',
        sourceTag: 'BABINGTON CIPHER · 1586',
        sourceMeta: 'The National Archives SP 12',
        midImage: '/images/mary_queen_of_scots_execution_fotheringhay_1587.jpg',
        midSourceTag: 'FOTHERINGHAY · FEB 1587',
        midSourceMeta: 'Contemporary Dutch Engraving',
        midCaption: 'Engraving showing the trial and execution of Mary, Queen of Scots at Fotheringhay Castle in February 1587.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'To guard the queen, spymaster Sir Francis Walsingham built a Europe-wide spy ring. In 1586, double agents caught Anthony Babington hiding coded murder plans inside beer barrels. <short pause> Decoded letters trapped Mary Stuart. She was beheaded at Fotheringhay in February 1587.',
      },
      {
        label: '8. Three Forces Preserved Peace',
        image: '/images/elizabeth_procession_1601.jpg',
        caption: 'Queen Elizabeth I carried beneath a state canopy surrounded by loyal nobles and Knights of the Garter.',
        sourceTag: 'SYNTHESIS · 1558–88',
        sourceMeta: 'Sherborne Castle Collection',
        compareImages: [
          {
            src: '/images/book_of_common_prayer_1559_authentic.png',
            label: '1559 MIDDLE WAY',
            sub: 'Prayer Book & 12d fines',
            tone: 'green',
          },
          {
            src: '/images/eee/kt2/eee_map_l5_northern_earls_revolt_1569.svg',
            label: '1569–70 STORM',
            sub: 'Revolt & Papal Bull',
            tone: 'gold',
          },
          {
            src: '/images/mary_queen_of_scots_execution_fotheringhay_1587.jpg',
            label: 'FEB 1587',
            sub: 'Spies foil Babington Plot',
            tone: 'red',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 58,
        originY: 42,
        text: 'Compare how Elizabeth held England steady. <short pause> Her 1559 Middle Way and 12-pence fines kept ordinary parishes calm. After 1570 excommunication and priest-holes sharpened conflict, Walsingham’s spies cracked Mary Stuart’s ciphers to end royal murder plots.',
      },
      {
        label: '9. Pull Back: Calm Won at Home',
        image: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
        caption: 'Moderate church rules and tough intelligence protected Elizabeth’s throne across turbulent decades.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Elizabethan Settlement · 1588',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 64,
        isPullBack: true,
        text: 'Elizabeth’s Via Media never pleased strict Puritans or devout Catholics alike. <short pause> Yet avoiding mass burnings kept most English homes loyal when foreign crisis struck.',
      },
      {
        label: '10. Verdict: War Clouds Gather',
        image: '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg',
        caption: 'Executing Mary, Queen of Scots saved Elizabeth at home while sparking Catholic Spain’s 1588 invasion.',
        sourceTag: 'VERDICT · TO 1588',
        sourceMeta: 'Spanish Crisis Ahead',
        graphicIdx: 7,
        scale: 1,
        originX: 52,
        originY: 64,
        isPullBack: true,
        text: 'Moderate church rules and sharp spies spared England a religious civil war across 45 years. <short pause> However, killing Mary Stuart gave King Philip II of Spain his final excuse to sail.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did Elizabeth I choose the title "Supreme Governor" instead of "Supreme Head" in 1559?',
        opts: [
          'Because Parliament forbade queens from passing religious laws',
          'To calm moderate Catholics who believed only Christ or the Pope could be Supreme Head of the Church',
          'So Pope Pius V would crown her at Westminster Abbey',
        ],
        ans: 1,
        fb: 'Choosing "Supreme Governor" was a deliberate compromise that let moderate Catholics take the loyalty oath without civil war.',
      },
      {
        q: '2. What changed Elizabeth’s relatively gentle truce with English Catholics in 1570?',
        opts: [
          'Pope Pius V issued Regnans in Excelsis excommunicating Elizabeth and urging Catholics to overthrow her',
          'Francis Walsingham printed the first English Book of Common Prayer',
          'Northern Earls closed every church in London during Sunday service',
        ],
        ans: 0,
        fb: 'After the 1569 Northern Rebellion, Pius V’s 1570 Papal Bull turned Catholic loyalty into a treason crisis.',
      },
      {
        q: '3. How did Sir Francis Walsingham secure proof that led to Mary, Queen of Scots’ execution in 1587?',
        opts: [
          'He captured Mary’s army during the Battle of Durham Cathedral',
          'He forced Margaret Clitherow to testify in York',
          'He intercepted and decoded Anthony Babington’s cipher letters smuggled in beer barrels',
        ],
        ans: 2,
        fb: 'Walsingham’s double agents intercepted the beer-barrel mail and his codebreakers deciphered Mary’s backing for the assassination plot.',
      },
    ],
  },

  // LESSON 3: The Spanish Armada & Naval Warfare (1588)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Spanish Armada & Sea Power',
    label: 'The Spanish Armada & Naval Warfare (1588)',
    takeaway: 'Drake’s 1587 Cadiz raid, nimble race-built ships firing culverin broadsides, midnight fireships at Calais, and Atlantic storms shattered Philip II’s 130-ship Spanish Armada.',
    cover: {
      title: 'Why Did Spain’s Mighty Armada Fail?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did nimble English ships, midnight fireships, and Atlantic gales destroy King Philip II’s 130-ship Armada?',
      hookSub: 'Cadiz barrel staves, race-built galleons, Calais hellburners, Gravelines broadsides, and Scottish rocks.',
      sourceLabel: 'Key Evidence',
      provenance: 'Cornelis Claesz van Wieringen, Battle Between the English Fleet and the Spanish Armada · early 1600s',
      image: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: 'Philip’s Crusade',
        date: '1585–1588',
        kicker: 'THE ENTERPRISE OF ENGLAND',
        num: '130 Warships',
        sub: '**Philip II** sought to link **Medina Sidonia’s** fleet with **Parma’s army**',
        tone: 'gold',
        actions: [
          {
            label: '1 · PAPAL BLESSING',
            title: '1,000,000 Gold Ducats',
            sub: '**Pope Sixtus V** backed invasion after **Mary Stuart** died',
            tone: 'gold',
          },
          {
            label: '2 · ENGLISH PROVOCATION',
            title: 'Dutch Aid & Treasure Raids',
            sub: '**Drake’s** privateers and English troops angered **Spain**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'pair',
        badge: 'Pre-emptive Strike',
        date: 'April 1587',
        top: {
          kicker: 'SINGEING THE KING’S BEARD',
          title: 'Drake Burned 30 Ships at Cadiz',
          sub: 'Destroyed **seasoned oak barrel staves** across Spanish docks',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'ROTTING SUPPLIES',
          title: 'Damp Green-Wood Barrels',
          sub: 'Delayed fleet a year and spoiled **water and biscuits** at sea',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Channel Standoff',
        date: 'July 1588',
        top: {
          kicker: 'SPANISH FORMATION',
          num: 'Tight Crescent',
          sub: 'Tall floating castles built to **grapple and board** English decks',
          tone: 'gold',
        },
        pill: 'OUTGUNNED',
        bottom: {
          kicker: 'HAWKINS’S DESIGN',
          title: 'Fast Race-Built Galleons',
          sub: 'Nimble ships like **Ark Royal** fired long-range **culverin broadsides**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Midnight Panic',
        date: '7–8 Aug 1588',
        top: {
          kicker: 'CALAIS ANCHORAGE',
          title: '8 Blazing Fireships Launched',
          sub: 'Drifted into packed Spanish hulls while **Parma’s troops** lagged',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'BATTLE OF GRAVELINES',
          title: 'Crescent Smashed at Close Range',
          sub: 'Panicked crews cut **anchors**; English broadsides battered hulls',
          tone: 'blue',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Retreat & Toll',
        date: 'Aug–Sept 1588',
        kicker: 'PROTESTANT WIND',
        num: '67 Returned',
        sub: 'Only half of Spain’s fleet limped home after **Atlantic gales**',
        tone: 'blue',
        bullets: [
          'Queen **Elizabeth** rallied troops at **Tilbury** with a king’s heart',
          'Fleeing round **Scotland and Ireland** smashed galleons on rocks',
          'Unpaid **English sailors** also suffered fever ashore at **Margate**',
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Reasons Armada Failed',
        date: '1587–1588',
        rows: [
          {
            kicker: '1 · 1587 CADIZ RAID',
            title: '30 Ships & Barrel Wood Burned',
            sub: 'Delay and **green casks** left Spaniards hungry and sick',
            tone: 'gold',
          },
          {
            kicker: '2 · SHIPS & FIRESHIPS',
            title: 'Race-Built Guns & Calais Fire',
            sub: '**8 fireships** broke Spain’s line before **Gravelines**',
            tone: 'red',
          },
          {
            kicker: '3 · ATLANTIC WEATHER',
            title: 'Storms Wrecked Returning Fleet',
            sub: 'Only **67 of 130 ships** survived Scottish and Irish cliffs',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: 'Late 1588',
        cards: [
          {
            kicker: 'ENGLISH SKILL',
            title: 'Superior Ships & Midnight Fire',
            sub: '**Cadiz**, fast **race-built** hulls, and **Calais** fireships beat boarding tactics',
            stat: '8 FIRESHIPS',
            tone: 'gold',
          },
          {
            kicker: 'SPANISH FLAWS',
            title: 'Broken Link With Parma’s Army',
            sub: 'Shallow Flemish coasts prevented **Parma’s barges** reaching open water',
            stat: 'NO LANDING',
            tone: 'red',
          },
          {
            kicker: 'NATURE’S BLOW',
            title: 'Gales Sealed Protestant Survival',
            sub: 'Elizabeth’s medal hailed the **winds**, though **seamen** paid dearly',
            stat: '67 SURVIVED',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Invasion Fleet in the Channel',
        image: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
        caption: 'Dutch sea painting showing Spanish and English warships colliding in the 1588 Channel campaign.',
        sourceTag: 'ENGLISH CHANNEL · 1588',
        sourceMeta: 'Rijksmuseum Amsterdam',
        graphicIdx: 0,
        scale: 1,
        originX: 54,
        originY: 56,
        text: 'The English Channel, 1585 to 1588. King Philip II sent 130 mighty Spanish warships to conquer England. Why did his Armada fail?',
      },
      {
        label: '2. Why Philip II Launched the Crusade',
        image: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
        caption: 'Towering Spanish galleons clashing with nimble English warships off the English coast.',
        sourceTag: 'ARMADA WARSHIPS · 1588',
        sourceMeta: 'Rijksmuseum Amsterdam',
        graphicIdx: 0,
        scale: 1.54,
        originX: 54,
        originY: 56,
        text: 'King Philip II ran out of patience with Protestant England. Elizabeth aided Dutch rebels fighting Spain, while Francis Drake robbed Spanish treasure ships. <short pause> After Mary Stuart’s execution, Pope Sixtus V promised 1,000,000 gold ducats for invasion.',
      },
      {
        label: '3. The Flanders Plan & El Escorial',
        image: '/images/eee/kt2/el_escorial_monastery_spain_banner.jpg',
        caption: 'El Escorial palace-monastery near Madrid from which King Philip II directed the 1588 Armada.',
        sourceTag: 'EL ESCORIAL · SPAIN',
        sourceMeta: 'Royal Seat of Philip II',
        midImage: '/images/eee/kt2/siege_of_antwerp_1585_banner.jpg',
        midSourceTag: 'FLANDERS · 1585',
        midSourceMeta: 'Siege of Antwerp Engraving',
        midCaption: 'Engraving of the Duke of Parma’s Spanish army operating across rivers and ports in Flanders.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.13,
        originX: 48,
        originY: 50,
        text: 'From El Escorial palace, Philip designed a massive joint strike. <short pause> Sea-sick nobleman the Duke of Medina Sidonia would lead 130 ships up the Channel. Off Flanders, he aimed to escort the Duke of Parma’s veteran army across to Kent.',
      },
      {
        label: '4. Cadiz Raid: Singeing the King’s Beard',
        image: '/images/ks3_mrp/mrp_l3_s1_drake_cadiz_attack_1587.jpg',
        caption: 'Sixteenth-century engraving of Sir Francis Drake’s surprise 1587 strike into Cadiz harbour.',
        sourceTag: 'CADIZ RAID · APRIL 1587',
        sourceMeta: 'British Museum Print Collection',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 52,
        originY: 48,
        text: 'In April 1587, Sir Francis Drake struck Spain first in Cadiz harbour. Calling it singeing the King’s beard, he sank 30 warships and burned dried oak barrel wood. <short pause> Forced to use damp green casks, Spanish sailors suffered rotten food and spoiled water in 1588.',
      },
      {
        label: '5. Crescent Line vs Race-Built Galleons',
        image: '/images/eee/kt2/pine_armada_plymouth_crescent_met.jpg',
        caption: 'John Pine engraving showing the 130-ship Spanish Armada holding a disciplined crescent off Plymouth.',
        sourceTag: 'CHANNEL CRESCENT · JULY 1588',
        sourceMeta: 'Metropolitan Museum of Art',
        midImage: '/images/ark_royal.jpg',
        midSourceTag: 'ARK ROYAL · 1588',
        midSourceMeta: 'British Museum Woodcut',
        midCaption: 'Sixteenth-century woodcut of the fast, low-built English flagship Ark Royal under Lord Howard.',
        graphicIdx: 2,
        scale: 1.26,
        driftScale: 1.13,
        originX: 64,
        originY: 50,
        text: 'On 29 July 1588, the Armada formed a tight defensive crescent up the Channel, aiming to grapple and board. <short pause> Lord Howard and Drake outfoxed them using John Hawkins’s faster race-built ships like Ark Royal. Long-range culverin broadsides battered hulls from safely out of reach.',
      },
      {
        label: '6. Midnight Fireships & Gravelines',
        image: '/images/monarchy_religion_power/armada_fireships_calais_1588.jpg',
        caption: 'Painting of eight blazing English fireships drifting toward the anchored Spanish fleet off Calais.',
        sourceTag: 'CALAIS · 7–8 AUG 1588',
        sourceMeta: 'National Maritime Museum Greenwich',
        midImage: '/images/battle_of_gravelines_1588.jpg',
        midSourceTag: 'GRAVELINES · 8 AUG 1588',
        midSourceMeta: 'National Maritime Museum Greenwich',
        midCaption: 'Battle of Gravelines: English warships hammering scattered Spanish galleons at close range.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 54,
        text: 'On 7 August, Parma’s army was still stuck inland while Medina Sidonia anchored off Calais. At midnight, English crews sent 8 blazing fireships drifting toward the fleet. <short pause> Terrified captains cut anchor ropes and scattered. At dawn off Gravelines, English broadsides smashed Spanish hulls.',
      },
      {
        label: '7. Tilbury Speech & Atlantic Wrecks',
        image: '/images/elizabeth_tilbury_speech.jpg',
        caption: 'Nineteenth-century print depicting Queen Elizabeth on horseback addressing troops at Tilbury Camp.',
        sourceTag: 'TILBURY CAMP · 9 AUG 1588',
        sourceMeta: 'Essex Estuary Muster',
        midImage: '/images/upgraded/ks3-early/mrp_l3_b4_armada_shipwreck_ireland_1588.jpg',
        midSourceTag: 'ATLANTIC WRECKS · SEPT 1588',
        midSourceMeta: 'Scottish & Irish Coasts',
        midCaption: 'Engraving of battered Spanish galleons driven onto jagged western rocks by late-summer Atlantic gales.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 42,
        text: 'Next day at Tilbury Camp, Elizabeth told troops she had the heart and stomach of a king. <short pause> Blocked from turning south, Medina Sidonia fled round Scotland and Ireland, where Atlantic gales wrecked dozens of ships. Only 67 battered vessels limped home to Spain.',
      },
      {
        label: '8. Charting Spain’s Collapse',
        image: '/images/monarchy_religion_power/maps/mrp7_map_l3_spanish_armada_voyage_wrecks_1588.svg',
        caption: 'KS3 campaign atlas tracking the Armada’s Channel battles, Calais fireships, and Scottish-Irish shipwrecks.',
        sourceTag: 'SYNTHESIS · 1587–88',
        sourceMeta: 'HistoryStep Natural Earth GIS Atlas',
        compareImages: [
          {
            src: '/images/ks3_mrp/mrp_l3_s1_drake_cadiz_attack_1587.jpg',
            label: 'APRIL 1587',
            sub: 'Cadiz burns 30 ships & staves',
            tone: 'gold',
          },
          {
            src: '/images/monarchy_religion_power/armada_fireships_calais_1588.jpg',
            label: '7–8 AUG 1588',
            sub: '8 fireships shatter crescent',
            tone: 'red',
          },
          {
            src: '/images/upgraded/ks3-early/mrp_l3_b4_armada_shipwreck_ireland_1588.jpg',
            label: 'SEPT 1588',
            sub: 'Storms wreck half the fleet',
            tone: 'blue',
          },
        ],
        graphicIdx: 5,
        scale: 1.12,
        originX: 48,
        originY: 46,
        text: 'Compare three causes behind Spain’s defeat. <short pause> Drake’s 1587 Cadiz raid rotted Spanish rations. Fast race-built ships and 8 Calais fireships broke Medina Sidonia’s formation at Gravelines. Finally, violent Atlantic storms smashed battered hulls, leaving only 67 ships alive.',
      },
      {
        label: '9. Pull Back: Price Paid by Sailors',
        image: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
        caption: 'Although England survived invasion, victorious sailors suffered terrible hunger and disease ashore.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Rijksmuseum Amsterdam',
        graphicIdx: 6,
        scale: 1,
        originX: 54,
        originY: 56,
        isPullBack: true,
        text: 'Joyful medals hailed the Protestant Wind, praising God for scattering Spain’s fleet. <short pause> Yet Lord Howard wrote in distress from Margate that unpaid English sailors died of fever on the streets.',
      },
      {
        label: '10. Verdict: Sea Power & Crown Unity',
        image: '/images/eee/kt2/wieringen_spanish_armada_banner.jpg',
        caption: 'Defeating the 1588 Armada protected Protestant England while forging lasting national pride.',
        sourceTag: 'VERDICT · SEA POWER',
        sourceMeta: 'Armada Legacy · 1588',
        graphicIdx: 6,
        scale: 1,
        originX: 54,
        originY: 56,
        isPullBack: true,
        text: 'Pre-emptive strikes, smart warship design, midnight fireships, and fierce weather saved England in 1588. <short pause> Soon, however, Scottish Stuart kings brought harsher clashes between Crown and Parliament.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Francis Drake’s April 1587 raid on Cadiz damage the Spanish Armada before it even sailed?',
        opts: [
          'He destroyed 30 ships and burned seasoned oak barrel wood, forcing Spain to use damp casks that rotted rations',
          'He captured the Duke of Parma inside Antwerp harbour',
          'He sank all 130 Armada warships in Cadiz bay',
        ],
        ans: 0,
        fb: 'Burning seasoned staves delayed the Armada a full year and forced coopers to pack water and biscuits in green wood that spoiled at sea.',
      },
      {
        q: '2. Why were Sir John Hawkins’s "race-built" English warships so effective against Spain’s crescent formation?',
        opts: [
          'They carried extra soldiers to climb and board tall Spanish decks',
          'Lower, sleeker hulls let English captains stay out of grappling range and fire long-range culverin broadsides',
          'They used steam paddles to sail straight through Atlantic storms',
        ],
        ans: 1,
        fb: 'Removing high castles made English ships faster and more agile, letting them pound Spanish galleons with culverin broadsides without being boarded.',
      },
      {
        q: '3. What finally shattered the Spanish Armada’s protective crescent formation off Calais at midnight on 7 August 1588?',
        opts: [
          'A sudden snowstorm in the English Channel',
          'Queen Elizabeth’s cavalry charging across Tilbury beach',
          'Eight blazing English fireships drifting toward the anchored Spanish fleet, forcing captains to cut their anchors',
        ],
        ans: 2,
        fb: 'Panicked Spanish crews cut anchor cables to escape the floating firebombs, breaking their tight crescent right before the Battle of Gravelines.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 3..4) — Civil War, Regicide, Republic & Bill of Rights
  // =========================================================================

  // LESSON 4: The Civil War, Regicide & The Bill of Rights (1642–1689)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Civil War, Regicide & Rights',
    label: 'The Civil War, Regicide & The Bill of Rights (1642–1689)',
    takeaway: 'Charles I’s Divine Right rule sparked Civil War, Putney democratic debates, and his 1649 execution before the 1688 Glorious Revolution sealed Parliament’s Bill of Rights.',
    cover: {
      title: 'Why Was King Charles I Put on Trial?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did an argument over taxes and religion lead MPs to execute Charles I—and bind later kings by law?',
      hookSub: 'Ship Money, Five MPs raid, Naseby, Putney Levellers, Charles I’s execution, Drogheda, and William of Orange.',
      sourceLabel: 'Key Evidence',
      provenance: 'Wenceslaus Hollar, Westminster Hall and New Palace Yard: heart of England’s Parliament and law courts · 1647',
      image: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Personal Rule',
        date: '1629–1640',
        top: {
          kicker: 'DIVINE RIGHT OF KINGS',
          num: '11 Years Solo',
          sub: '**Charles I** locked out MPs and charged inland **Ship Money**',
          tone: 'red',
        },
        pill: 'CHALLENGED',
        bottom: {
          kicker: 'MP & CHURCH BACKLASH',
          title: 'John Hampden & Scots Revolt',
          sub: '**Hampden** fought tax in **1637**; **Archbishop Laud’s** prayers sparked Scots war',
          tone: 'gold',
        },
      },
      {
        type: 'pair',
        badge: 'Slide to War',
        date: '1640–Aug 1642',
        top: {
          kicker: 'GRAND REMONSTRANCE',
          title: 'Charles Stormed Commons for 5 MPs',
          sub: 'On **4 Jan 1642**, armed guards failed to catch **escaped MPs**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'CIVIL WAR BEGINS',
          title: 'Royal Flag Raised at Nottingham',
          sub: '**August 1642**: Cavaliers backed **Crown**; Roundheads backed **Parliament**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Decisive Army',
        date: 'June 1645',
        kicker: 'NEW MODEL ARMY',
        num: 'Naseby 1645',
        sub: '**Thomas Fairfax** and **Oliver Cromwell** promoted soldiers on **skill**',
        tone: 'blue',
        actions: [
          {
            label: '1 · DISCIPLINED CAVALRY',
            title: 'Trained Full-Time Force',
            sub: 'Outfought **Royalist Cavaliers** on **14 June 1645**',
            tone: 'green',
          },
          {
            label: '2 · LETTERS CAPTURED',
            title: 'Secret Plots Exposed',
            sub: 'Captured baggage showed **Charles** seeking **foreign armies**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Popular Radicalism',
        date: '1647–1649',
        kicker: 'PUTNEY DEBATES & LEVELLERS',
        num: 'Equal Rights',
        sub: 'Ordinary soldiers and **Levellers** demanded **written people’s rights**',
        tone: 'indigo',
        bullets: [
          '**Oct 1647 Putney**: **Thomas Rainsborough** argued the **poorest** deserved consent',
          '**Levellers** demanded wider male **votes**, fair trials, and **religious freedom**',
          '**May 1649**: **Leveller women** marched to Westminster demanding **equal freedoms**',
        ],
      },
      {
        type: 'pair',
        badge: 'Regicide Shock',
        date: '30 Jan 1649',
        top: {
          kicker: 'SECOND WAR & PRIDE’S PURGE',
          title: 'King Tried at Westminster Hall',
          sub: '**Charles** sparked a **1648** war; purged **Rump** convicted him of **treason**',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: '59 SEALED WARRANT',
          title: 'Beheaded Outside Whitehall',
          sub: 'On **30 Jan 1649**, monarchy fell and a **Commonwealth** began',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Republic to 1688',
        date: '1649–1689',
        kicker: 'COMMONWEALTH TO BILL OF RIGHTS',
        num: '1688–1689',
        sub: 'From **Cromwell’s campaigns** and **Restoration** to **Parliamentary law**',
        tone: 'blue',
        actions: [
          {
            label: '1 · DROGHEDA & 1660',
            title: 'Brutal Rule Then Restoration',
            sub: '**1649 Drogheda** scarred Ireland; **1660** brought back **Charles II**',
            tone: 'red',
          },
          {
            label: '2 · TORBAY & 1689',
            title: 'William of Orange & Rights',
            sub: '**1688 Glorious Revolution** bound kings to **MPs’ tax consent**',
            tone: 'green',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Road from Tyranny to Law',
        date: '1629–1689',
        rows: [
          {
            kicker: '1 · 1629–42 CLASH',
            title: 'Divine Right & 5 MPs Raid',
            sub: '**Ship Money**, Laud’s reforms, and **1642 raid** ignited war',
            tone: 'gold',
          },
          {
            kicker: '2 · 1645–49 REVOLUTION',
            title: 'Naseby, Putney & Whitehall Block',
            sub: '**Levellers** debated votes while **59 commissioners** signed regicide',
            tone: 'red',
          },
          {
            kicker: '3 · 1660–89 SETTLEMENT',
            title: 'Restoration to Bill of Rights',
            sub: '**William of Orange** accepted **Parliament’s law** in **1689**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1689',
        cards: [
          {
            kicker: 'BROKEN TRUST',
            title: 'Refusing Compromise Cost Crown',
            sub: 'Solo taxes and **Charles’s 1648** secret Scots pact sealed his **1649 trial**',
            stat: 'REGICIDE 1649',
            tone: 'red',
          },
          {
            kicker: 'VOICES FROM BELOW',
            title: 'Levellers & Women Spoke Up',
            sub: '**Putney** soldiers and **1649 women** asked who truly counted as citizens',
            stat: 'PUTNEY 1647',
            tone: 'gold',
          },
          {
            kicker: 'LASTING LIMIT',
            title: 'Bill of Rights Bound Monarchy',
            sub: 'After **1660** and **1688**, no king taxed or cancelled **MPs’ laws**',
            stat: '1689 LAW',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Westminster Hall, 1629–89',
        image: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg',
        caption: 'Wenceslaus Hollar’s 1647 etching of Westminster Hall and New Palace Yard.',
        sourceTag: 'WESTMINSTER · 1629–89',
        sourceMeta: 'Metropolitan Museum of Art',
        graphicIdx: 0,
        scale: 1,
        originX: 20,
        originY: 48,
        text: 'England, 1629 to 1689. King Charles I insisted he answered only to God. Why did his battle with Parliament cost his head and remake monarchy?',
      },
      {
        label: '2. Personal Rule & Ship Money (1629–40)',
        image: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg',
        caption: 'Great gothic entrance of Westminster Hall where MPs challenged Stuart taxes and tried Charles I.',
        sourceTag: 'ELEVEN YEARS’ TYRANNY',
        sourceMeta: 'Metropolitan Museum of Art',
        graphicIdx: 0,
        scale: 1.56,
        originX: 20,
        originY: 48,
        text: 'Scarred by Stuart tensions since the 1605 Gunpowder Plot, Charles I preached Divine Right. In 1629, he locked MPs out for eleven years. <short pause> He taxed inland towns with Ship Money, defied by John Hampden in 1637, while Archbishop Laud’s reforms sparked Scottish war.',
      },
      {
        label: '3. Five MPs Raid Sparks War (1642)',
        image: '/images/aqa_power_people/l06_b2_charles_five_members.jpg',
        caption: 'John Singleton Copley’s study of Charles I demanding the Five MPs before kneeling Speaker William Lenthall.',
        sourceTag: 'HOUSE OF COMMONS · JAN 1642',
        sourceMeta: 'Museum of Fine Arts, Boston',
        midImage: '/images/warfare_british_society/l07_cameo_basing_house.jpg',
        midSourceTag: 'CIVIL WAR SIEGE · 1645',
        midSourceMeta: 'Siege of Basing House Woodcut',
        midCaption: 'Seventeenth-century woodcut showing fortified Royalist Basing House besieged by Parliamentary armies.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 34,
        originY: 50,
        text: 'Bankrupt Charles recalled MPs in 1640, only to face the furious Grand Remonstrance. On 4 January 1642, he marched armed guards into the Commons to arrest Five MPs. <short pause> Tipped off, they escaped by boat. Humiliated, Charles raised his war flag at Nottingham.',
      },
      {
        label: '4. New Model Army & Naseby (1645)',
        image: '/images/monarchy_religion_power/battle_of_naseby_1645.jpg',
        caption: 'Nineteenth-century engraving of cavalry clashing through cannon smoke at the Battle of Naseby.',
        sourceTag: 'NASEBY · 14 JUNE 1645',
        sourceMeta: 'Battle of Naseby Engraving',
        midImage: '/images/monarchy_religion_power/museum/museum_04_civil_war_lobster_pot_helmet.jpg',
        midSourceTag: 'IRONSIDE HELMET · c. 1645',
        midSourceMeta: 'Metropolitan Museum of Art',
        midCaption: 'Seventeenth-century steel lobster-tail cavalry helmet worn by English Civil War troopers.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.13,
        originX: 38,
        originY: 60,
        text: 'Early battles dragged on until MPs built the full-time New Model Army in 1645. Under Sir Thomas Fairfax and Oliver Cromwell, officers rose by skill, not birth. <short pause> At Naseby on 14 June 1645, Cromwell’s disciplined cavalry smashed Royalist ranks and seized Charles’s secret letters.',
      },
      {
        label: '5. Putney Debates & Leveller Women',
        image: '/images/aqa_power_people/l07_b1_putney_debates.jpg',
        caption: '1647 title page of An Agreement of the People drafted by New Model Army regiments and Levellers.',
        sourceTag: 'PUTNEY DEBATES · OCT 1647',
        sourceMeta: 'British Library Thomason Tracts',
        midImage: '/images/aqa_power_people/l07_b2_levellers_manifesto_1649.jpg',
        midSourceTag: 'LEVELLER MANIFESTO · 1649',
        midSourceMeta: 'Printed Pamphlet · London 1649',
        midCaption: 'April 1649 printed Leveller vindication issued from the Tower of London by John Lilburne and allies.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 42,
        text: 'Victory sparked radical debates inside Putney Church in October 1647. Soldiers and Levellers asked who deserved the vote. <short pause> Colonel Thomas Rainsborough argued the poorest person had a life to live like the greatest. In 1649, Leveller women marched on Parliament demanding equal freedoms.',
      },
      {
        label: '6. Trial & Execution of Charles I (1649)',
        image: '/images/monarchy_religion_power/trial_charles_i_westminster_1649.jpg',
        caption: 'Engraving of King Charles I standing defiant before the High Court of Justice inside Westminster Hall.',
        sourceTag: 'TRIAL OF CHARLES I · JAN 1649',
        sourceMeta: 'Westminster Hall Proceedings',
        midImage: '/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg',
        midSourceTag: 'DEATH WARRANT · 29 JAN 1649',
        midSourceMeta: 'UK Parliamentary Archives',
        midCaption: 'Original 1649 Death Warrant of King Charles I stamped with 59 red wax seals and signatures.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 34,
        originY: 48,
        text: 'In 1648, defeated Charles made a secret Scottish pact triggering a Second Civil War. Army troops purged moderate MPs in Pride’s Purge and tried this man of blood. <short pause> Convicted of treason, Charles was beheaded outside Whitehall on 30 January 1649 beneath 59 seals.',
      },
      {
        label: '7. Drogheda, Restoration & Glorious Revolution',
        image: '/images/monarchy_religion_power/museum/museum_05_commonwealth_silver_shilling_1653.jpg',
        caption: '1653 English Commonwealth silver shilling stamped with English cross and Irish harp, replacing royal faces.',
        sourceTag: 'COMMONWEALTH SHILLING · 1653',
        sourceMeta: 'Portable Antiquities Scheme',
        midImage: '/images/upgraded/ks3-early/mrp_l4_banner_william_landing_torbay_1688.jpg',
        midSourceTag: 'TORBAY LANDING · NOV 1688',
        midSourceMeta: 'Royal Museums Greenwich',
        midCaption: 'Engraving of Dutch Prince William of Orange landing his fleet at Torbay in Devon in November 1688.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'England became a republic while Cromwell’s brutal 1649 storming of Drogheda scarred Ireland deeply. <short pause> After Cromwell died, MPs backed Charles II’s 1660 Restoration. Yet when Catholic King James II provoked nobles in 1688, they invited Dutch prince William of Orange to Torbay.',
      },
      {
        label: '8. Turning Points Compared',
        image: '/images/upgraded/ks3-early/mrp_l4_s4_bill_of_rights_1689_text.jpg',
        caption: 'Printed text of the 1689 Bill of Rights banning royal suspension of laws, unapproved taxes, and peacetime armies.',
        sourceTag: 'SYNTHESIS · 1642–89',
        sourceMeta: 'UK Parliamentary Archives',
        compareImages: [
          {
            src: '/images/aqa_power_people/l06_b2_charles_five_members.jpg',
            label: 'JAN 1642',
            sub: 'Five MPs escape Commons raid',
            tone: 'gold',
          },
          {
            src: '/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg',
            label: '30 JAN 1649',
            sub: '59 seals order regicide',
            tone: 'red',
          },
          {
            src: '/images/upgraded/ks3-early/mrp_l4_banner_william_landing_torbay_1688.jpg',
            label: 'NOV 1688',
            sub: 'William lands at Torbay',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 36,
        text: 'Compare three crises that broke royal absolutism. <short pause> Charles’s 1642 raid proved he would never trust MPs. Naseby, Putney debates, and 59 death-warrant seals showed kings could fall. Finally, the 1688 Glorious Revolution forced monarchs to rule under law.',
      },
      {
        label: '9. Pull Back: A New Deal at Whitehall',
        image: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg',
        caption: 'Forty years after Charles I’s execution, Parliament wrote permanent limits into the 1689 Bill of Rights.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Metropolitan Museum of Art',
        graphicIdx: 7,
        scale: 1,
        originX: 20,
        originY: 48,
        isPullBack: true,
        text: 'James II fled to France while William and Mary accepted Parliament’s Declaration of Rights in February 1689. <short pause> Monarchs could never again raise taxes or cancel laws without MPs’ vote.',
      },
      {
        label: '10. Verdict: Crown Under the Law',
        image: '/images/upgraded/ks3-early/mrp_l5_banner_hollar_westminster_1647.jpg',
        caption: 'From Civil War bloodshed emerged Britain’s lasting constitutional settlement.',
        sourceTag: 'VERDICT · BILL OF RIGHTS',
        sourceMeta: 'Constitutional Settlement · 1689',
        graphicIdx: 7,
        scale: 1,
        originX: 20,
        originY: 48,
        isPullBack: true,
        text: 'Divine Right collapsed between Naseby and Whitehall’s icy scaffold. <short pause> Next, we trace 170 years from 1517 to 1689 to weigh who won the struggle—and who was still left out.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why was Parliament’s 1645 New Model Army more effective than early Civil War militias?',
        opts: [
          'It was a full-time, disciplined national army where officers were promoted on military skill rather than noble birth',
          'It relied solely on Scottish nobles who refused to march south of Yorkshire',
          'It hired Spanish galleons to bombard Charles I at Nottingham',
        ],
        ans: 0,
        fb: 'Led by Sir Thomas Fairfax and Oliver Cromwell, the New Model Army paid soldiers regularly and promoted officers on merit, smashing Royalists at Naseby.',
      },
      {
        q: '2. What radical demand did ordinary soldiers and Levellers raise at the 1647 Putney Debates and in May 1649?',
        opts: [
          'Bringing back Pope Clement VII to crown Prince Charles II',
          'Expanding voting consent to ordinary citizens and securing equal Commonwealth rights for men and women',
          'Doubling Ship Money taxes on inland towns',
        ],
        ans: 1,
        fb: 'At Putney, Colonel Rainsborough and Levellers argued that even the poorest man deserved consent in government, and Leveller women petitioned Westminster in 1649.',
      },
      {
        q: '3. What key change did William of Orange and Mary II accept under the 1689 Bill of Rights?',
        opts: [
          'Kings kept total power to cancel laws whenever Scotland rebelled',
          'The monarch abolished the House of Commons after the 1660 Restoration',
          'Monarchs could no longer tax subjects, cancel laws, or keep a peacetime army without Parliament’s consent',
        ],
        ans: 2,
        fb: 'The 1689 Bill of Rights ended royal absolutism in Britain by making Parliament’s consent compulsory for taxation, laws, and armies.',
      },
    ],
  },

  // LESSON 5: Shifting Power: Crown, Church & Parliament (1517–1689)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Shifting Power (1517–1689)',
    label: 'Shifting Power: Crown, Church & Parliament (1517–1689)',
    takeaway: 'Between 1517 and 1689, Reformation statute laws, the shock of 1649 regicide, and the 1689 Bill of Rights shifted power from Pope and Crown to Parliament—yet excluded women and the poor.',
    cover: {
      title: 'Who Won: Crown, Church, or Parliament?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Across 170 years of turmoil from 1517 to 1689, which turning point shifted power most decisively to Parliament?',
      hookSub: 'Tudor statutes, Gunpowder Plot fears, 1649 regicide, Hobbes and the Diggers, the 1689 Bill of Rights, and Mary Astell.',
      sourceLabel: 'Key Evidence',
      provenance: 'Wenceslaus Hollar, View of Parliament House, Westminster Hall, and Westminster Abbey from the Thames · 1647',
      image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Tudor Statute Shift',
        date: '1517–1547',
        top: {
          kicker: '1517 STARTING POINT',
          title: 'Crown & Church Answered to Rome',
          sub: 'Paid **tithes** and **papal taxes** until Henry sought an **annulment**',
          tone: 'gold',
        },
        connector: '→',
        bottom: {
          kicker: '1534 REFORMATION STATUTES',
          title: 'Henry Elevated MPs as Partners',
          sub: 'Sold **800+ abbeys** to gentry, tying wealthy landowners to **Parliament**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Elizabethan Partnership',
        date: '1558–1603',
        top: {
          kicker: 'QUEEN-IN-PARLIAMENT',
          title: '1559 Middle Way Calmed England',
          sub: 'Asked for **outward conformity** and kept **MPs** close on **defence**',
          tone: 'green',
        },
        connector: '+',
        bottom: {
          kicker: '1588 ARMADA PRIDE',
          title: 'Protestant Identity Took Root',
          sub: 'Island triumph bonded **Crown and Commons** against **Catholic Spain**',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Stuart Rupture',
        date: '1603–1640',
        top: {
          kicker: 'DIVINE ABSOLUTISM',
          num: '1605 & 1610',
          sub: '**Gunpowder Plot** stirred fears while **James I** called kings **gods on earth**',
          tone: 'red',
        },
        pill: 'COLLISION',
        bottom: {
          kicker: 'COMMONS PUSHBACK',
          title: '11 Years Without MPs Clashed',
          sub: '**Charles I’s Ship Money** collapsed once **Scottish rebellion** emptied coffers',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Radical Earthquake',
        date: '1642–1651',
        kicker: 'KINGS SUBJECT TO LAW',
        num: '1649–1651',
        sub: '**Regicide** shattered absolutism and ignited fierce **political debate**',
        tone: 'red',
        actions: [
          {
            label: '1 · WHITEHALL BLOCK',
            title: 'Charles Executed in 1649',
            sub: 'Set lasting precedent that **monarchs** answer to **the law**',
            tone: 'red',
          },
          {
            label: '2 · NEW POLITICAL IDEAS',
            title: 'Levellers & Hobbes’s Leviathan',
            sub: '**1651 Leviathan** rooted rule in human **contract**, not divine magic',
            tone: 'indigo',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Crown Held Back',
        date: '1688–1689',
        kicker: 'CONSTITUTIONAL MONARCHY',
        num: 'Feb 1689',
        sub: 'MPs offered **William and Mary** the crown only upon **written conditions**',
        tone: 'blue',
        bullets: [
          'Crown lost **royal veto**, unapproved **taxes**, and peacetime **armies**',
          '**Toleration Act (1689)** freed dissenting **Protestants** to worship',
          '**King-in-Parliament** replaced personal royal will after **170 years**',
        ],
      },
      {
        type: 'clash',
        badge: 'Unfinished Freedoms',
        date: '1649–1700',
        top: {
          kicker: 'VICTORY FOR LANDED MEN',
          num: '1689 Limits',
          sub: '**Catholics**, **poor labourers**, and **Diggers** stayed excluded from power',
          tone: 'gold',
        },
        pill: 'CHALLENGE',
        bottom: {
          kicker: 'MARY ASTELL (1700)',
          title: '“Why Are All Women Born Slaves?”',
          sub: 'Exposed **Parliament’s hypocrisy**: men ended royal **tyranny** yet kept **wives** powerless',
          tone: 'indigo',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Turning Points',
        date: '1517–1689',
        rows: [
          {
            kicker: '1 · 1534 TUDOR STATUTES',
            title: 'Henry Made Parliament Necessary',
            sub: '**Statute laws** broke Rome and sold **monastery lands** to gentry',
            tone: 'gold',
          },
          {
            kicker: '2 · 1649 REGICIDE',
            title: 'Monarch Held Under Law',
            sub: 'Public trial and **Commonwealth** broke **Divine Right** forever',
            tone: 'red',
          },
          {
            kicker: '3 · 1689 BILL OF RIGHTS',
            title: 'Parliamentary Supremacy Sealed',
            sub: 'Ended **royal veto** and solo **tax**, yet left **women and poor** waiting',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Historical Verdict',
        date: '1517–1689',
        cards: [
          {
            kicker: 'MAJOR CHANGE',
            title: 'Pope & Absolute King Defeated',
            sub: '**1534**, **1649**, and **1689** made **King-in-Parliament** Britain’s supreme lawmaker',
            stat: 'MPS SUPREME',
            tone: 'blue',
          },
          {
            kicker: 'KEY CONTINUITY',
            title: 'Wealthy Men Still Kept Power',
            sub: 'Landless **labourers**, **Catholics**, and **married women** lacked equal rights',
            stat: 'ELITE RULE',
            tone: 'gold',
          },
          {
            kicker: 'OVERALL VERDICT',
            title: '1649 Shock Unlocked 1689 Law',
            sub: '**Tudor statutes** built the stage, **1649** broke awe, and **1689** wrote the contract',
            stat: '1689 DEAL',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: 170 Years of Struggle',
        image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
        caption: 'Hollar’s 1647 riverfront panorama showing Parliament House, Westminster Hall, and Westminster Abbey.',
        sourceTag: 'WESTMINSTER · 1517–1689',
        sourceMeta: 'British Library Hollar Panorama',
        graphicIdx: 0,
        scale: 1,
        originX: 60,
        originY: 48,
        text: 'Britain, 1517 to 1689. Across 170 years, crowns fell and churches broke. Which turning point shifted power most decisively to Parliament?',
      },
      {
        label: '2. Henry VIII Elevates Statute Law',
        image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
        caption: 'Westminster Abbey and Parliament House along the Thames where Tudor religious statutes were passed.',
        sourceTag: 'STATUTE SHIFT · 1534',
        sourceMeta: 'British Library Hollar Panorama',
        graphicIdx: 0,
        scale: 1.56,
        originX: 62,
        originY: 45,
        text: 'In 1517, both Crown and Church answered to the Pope in Rome. <short pause> Breaking with Rome in 1534 changed everything. By passing statutes through Parliament and selling over 800 monasteries to gentry, Henry VIII turned MPs into permanent governing partners.',
      },
      {
        label: '3. Elizabeth’s Protestant Partnership',
        image: '/images/elizabeth_i_in_parliament_1559.jpg',
        caption: 'Engraving of Queen Elizabeth I opening Parliament surrounded by Lords, Bishops, and Commons.',
        sourceTag: 'QUEEN-IN-PARLIAMENT · 1559',
        sourceMeta: 'Westminster Parliamentary Engraving',
        midImage: '/images/elizabeth_procession_1601.jpg',
        midSourceTag: 'PROTESTANT UNITY · 1601',
        midSourceMeta: 'Sherborne Castle Collection',
        midCaption: 'Queen Elizabeth I borne in procession among courtiers after the 1588 Armada victory.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 28,
        text: 'Under Queen Elizabeth I, shared lawmaking through Queen-in-Parliament grew stronger still. <short pause> Her 1559 Middle Way asked for outward loyalty rather than heresy fires. Beating the 1588 Spanish Armada then bound Protestant faith and MPs closely together.',
      },
      {
        label: '4. Stuart Divine Right & Gunpowder Fears',
        image: '/images/crime_punishment/cinema/cp_gunpowder_plot_broadside.jpg',
        caption: 'Seventeenth-century broadside illustrating the foiled 1605 Catholic Gunpowder Plot under King James I.',
        sourceTag: 'GUNPOWDER PLOT · 1605',
        sourceMeta: 'British Museum Print Collection',
        midImage: '/images/aqa_power_people/l06_b2_charles_five_members.jpg',
        midSourceTag: 'COMMONS CLASH · 1642',
        midSourceMeta: 'Museum of Fine Arts, Boston',
        midCaption: 'Charles I storming the House of Commons chamber in January 1642 to seize Five MPs.',
        graphicIdx: 2,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 56,
        text: 'That Tudor teamwork snapped under Scottish Stuart kings from 1603. Though Catholic plotters failed in the 1605 Gunpowder Plot, religious fear lingered. <short pause> James I told MPs in 1610 that kings sat on God’s throne. Charles I’s eleven-year Personal Rule and Ship Money sparked explosion.',
      },
      {
        label: '5. Regicide & Hobbes’s Social Contract',
        image: '/images/ks3_mrp/mrp_l5_b3_execution_charles_i_whitehall_1649.jpg',
        caption: '1649 contemporary broadsheet of Charles I’s public execution outside Banqueting House, Whitehall.',
        sourceTag: 'WHITEHALL · 30 JAN 1649',
        sourceMeta: 'British Museum Broadsheet 1649',
        midImage: '/images/monarchy_religion_power/hobbes_leviathan_frontispiece_1651.jpg',
        midSourceTag: 'LEVIATHAN · 1651',
        midSourceMeta: 'Abraham Bosse Engraving',
        midCaption: '1651 frontispiece of Thomas Hobbes’s Leviathan showing a ruler built from the bodies of citizens.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 54,
        text: 'Defeated at Naseby and purged by Pride’s soldiers, Charles I was tried and executed on 30 January 1649. <short pause> That shock proved kings answered to earthly law. During the Commonwealth, Levellers demanded equal votes while Thomas Hobbes’s 1651 Leviathan grounded rule in human consent.',
      },
      {
        label: '6. Crown Held Back on a Cushion (1689)',
        image: '/images/william_mary_declaration_of_rights_1689.jpg',
        caption: 'Edward Matthew Ward’s painting showing the crown held back on a cushion while William and Mary hear the Declaration of Rights.',
        sourceTag: 'BILL OF RIGHTS · FEB 1689',
        sourceMeta: 'Palace of Westminster Collection',
        midImage: '/images/bill_of_rights.jpg',
        midSourceTag: 'PARCHMENT ROLL · DEC 1689',
        midSourceMeta: 'UK Parliamentary Archives',
        midCaption: 'Original 1689 Bill of Rights parchment scroll securing Parliamentary supremacy over royal power.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 38,
        originY: 56,
        text: 'Even after Charles II’s 1660 Restoration, James II’s Catholic rule triggered the 1688 Glorious Revolution. <short pause> In February 1689, MPs held the crown back until William and Mary accepted the Bill of Rights. Royal vetoes and solo taxes died, alongside a Toleration Act for Protestant dissenters.',
      },
      {
        label: '7. Who Still Waited for Equal Rights?',
        image: '/images/aqa_power_people/l07_s1_diggers_memorial_winstanley.jpg',
        caption: 'Stone memorial quoting 1649 Digger Gerrard Winstanley: “Worke Together, Eat Bread Together”.',
        sourceTag: 'TRUE LEVELLERS · 1649',
        sourceMeta: 'St George’s Hill Tradition',
        midImage: '/images/monarchy_religion_power/trial_of_seven_bishops_1688.jpg',
        midSourceTag: 'SEVEN BISHOPS · 1688',
        midSourceMeta: 'Westminster Hall Engraving',
        midCaption: 'Trial of the Seven Bishops in 1688 highlighting fierce Church and Crown disputes before James II fled.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 46,
        text: 'Yet 1689 was no modern democracy. Diggers who farmed common land in 1649 were crushed, poor labourers lacked votes, and Catholics stayed barred from power. <short pause> In 1700, writer Mary Astell asked why men cheered ending a king’s power while keeping married women under male control.',
      },
      {
        label: '8. Weighing Three Turning Points',
        image: '/images/ks3_mrp/mrp_l4_b4_coronation_william_mary_westminster_1689.jpg',
        caption: 'Romeyn de Hooghe’s 1689 etching of William III and Mary II’s coronation procession and Westminster ceremony.',
        sourceTag: 'SYNTHESIS · 1517–1689',
        sourceMeta: 'Rijksmuseum Amsterdam',
        compareImages: [
          {
            src: '/images/parliament_of_henry_viii_1523.jpg',
            label: '1534 STATUTES',
            sub: 'MPs remake Church & land',
            tone: 'gold',
          },
          {
            src: '/images/ks3_mrp/mrp_l5_b3_execution_charles_i_whitehall_1649.jpg',
            label: '1649 REGICIDE',
            sub: 'King tried under law',
            tone: 'red',
          },
          {
            src: '/images/william_mary_declaration_of_rights_1689.jpg',
            label: '1689 CONTRACT',
            sub: 'Bill of Rights binds Crown',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 48,
        originY: 42,
        text: 'Weigh three turning points between 1517 and 1689. <short pause> Henry VIII’s 1534 laws first made MPs central to English rule. Next, Charles I’s 1649 trial broke royal awe. Finally, the 1689 Bill of Rights locked Parliament’s power into lasting statute law.',
      },
      {
        label: '9. Pull Back: Change & Continuity',
        image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
        caption: 'Parliament’s rise transformed constitutional law while leaving landless people and women awaiting later reforms.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'British Library Hollar Panorama',
        graphicIdx: 7,
        scale: 1,
        originX: 60,
        originY: 48,
        isPullBack: true,
        text: 'By 1689, the Pope held zero English power and kings ruled only through King-in-Parliament. <short pause> Yet wealth, land, and male privilege still chose who sat on those green benches.',
      },
      {
        label: '10. Verdict: Parliament Won Sovereignty',
        image: '/images/warfare_british_society/l07_src_a_hollar_london_1647.jpg',
        caption: 'Across 170 turbulent years, supreme governing power passed irreversibly from Pope and monarch to Parliament.',
        sourceTag: 'VERDICT · 1517–1689',
        sourceMeta: 'Parliamentary Supremacy Born',
        graphicIdx: 7,
        scale: 1,
        originX: 60,
        originY: 48,
        isPullBack: true,
        text: 'Tudor laws built Parliament’s power, 1649 shattered Divine Right, and 1689 sealed the deal. <short pause> Britain moved from Pope and absolute king to rule by law—leaving later Britons to win votes for all.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Henry VIII’s Break with Rome in the 1530s accidentally strengthen Parliament’s power?',
        opts: [
          'By passing religious change through Parliamentary statutes and selling abbey lands to gentry MPs',
          'By abolishing the monarchy in favour of a Commonwealth in 1534',
          'By allowing Thomas More to rewrite the 1689 Bill of Rights',
        ],
        ans: 0,
        fb: 'Henry needed Parliament’s statute laws to make Royal Supremacy watertight, elevating MPs from occasional tax-granters into essential law-making partners.',
      },
      {
        q: '2. What lasting constitutional principle was proved by the 1649 trial and execution of King Charles I?',
        opts: [
          'Only the Pope in Rome could judge an English monarch',
          'Even an anointed king was subject to earthly law and could be held accountable for tyranny',
          'Scottish armies held permanent veto power over Westminster',
        ],
        ans: 1,
        fb: 'Trying and executing Charles I outside Whitehall shattered the Divine Right claim that monarchs stood above earthly courts.',
      },
      {
        q: '3. Which sharp contradiction in the 1689 Bill of Rights settlement did writer Mary Astell expose in 1700?',
        opts: [
          'It handed English abbey estates back to Catholic bishops',
          'It forced William of Orange to rule without any Parliament',
          'Male lawmakers celebrated ending royal "arbitrary will" while still denying married women legal independence and property rights',
        ],
        ans: 2,
        fb: 'Mary Astell asked: "If all Men are born Free, how is it that all Women are born Slaves?"—exposing how 1689 liberty stopped short of women and working people.',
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
