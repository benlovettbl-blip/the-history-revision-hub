#!/usr/bin/env node
/**
 * scripts/build_first_british_empire_cinema.mjs
 *
 * Authors `data/quick_story_cinema/first_british_empire.json` (7 lessons / 70 beats)
 * directly to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - KS3 Unit: The First British Empire (1600–1838) (`first_british_empire`)
 *   - Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (lesson_1..lesson_4)
 *   - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (lesson_5..lesson_7)
 *   - 100% pure voice (0 jingles), avgWps <= 14.5, maxSentWords <= 24, RA <= 13.5 (gate <= 14.5)
 *   - Zero camera-only deictics, zero spoken Source A-F, zero static head-and-shoulders portraits
 *   - Multi-perspective grounding foregrounding African, Indigenous American, and Bengali voices
 *   - Hand-targeted (originX, originY) from Eyes-First visual verification
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const UNIT_ID = 'first_british_empire';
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

export function applyFirstBritishEmpirePhonetics(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Monarchs & Roman numerals
  s = s
    .replace(/\bQueen Elizabeth I(['’]s)?\b/g, (_, p) => `Queen Elizabeth the First${p || ''}`)
    .replace(/\bElizabeth I(['’]s)?\b/g, (_, p) => `Elizabeth the First${p || ''}`)
    .replace(/\bKing James I(['’]s)?\b/g, (_, p) => `King James the First${p || ''}`)
    .replace(/\bJames I(['’]s)?\b/g, (_, p) => `James the First${p || ''}`)
    .replace(/\bKing Charles II(['’]s)?\b/g, (_, p) => `King Charles the Second${p || ''}`)
    .replace(/\bCharles II(['’]s)?\b/g, (_, p) => `Charles the Second${p || ''}`)
    .replace(/\bKing George II(['’]s)?\b/g, (_, p) => `King George the Second${p || ''}`)
    .replace(/\bKing George III(['’]s)?\b/g, (_, p) => `King George the Third${p || ''}`)
    .replace(/\bGeorge III(['’]s)?\b/g, (_, p) => `George the Third${p || ''}`)
    .replace(/\bKing Louis XVI(['’]s)?\b/g, (_, p) => `King Loo-ee the Sixteenth${p || ''}`)
    .replace(/\bLouis XVI(['’]s)?\b/g, (_, p) => `Loo-ee the Sixteenth${p || ''}`)
    .replace(/\bEmperor Shah Alam II(['’]s)?\b/g, (_, p) => `Emperor Shah Ah-lam the Second${p || ''}`)
    .replace(/\bShah Alam II(['’]s)?\b/g, (_, p) => `Shah Ah-lam the Second${p || ''}`);

  // British spoken ordinal dates BEFORE number/year expansion
  s = expandBritishDatesForSpeech(s);

  // Currency, decimals & percentages
  s = s
    .replace(/£(\d{1,3}(?:,\d{3})+)/g, (_, n) => `${numberToBritishWords(Number(n.replace(/,/g, '')))} pounds`)
    .replace(/£(\d+)\s*million/gi, (_, n) => `${numberToBritishWords(Number(n))} million pounds`)
    .replace(/£(\d+)/g, (_, n) => `${numberToBritishWords(Number(n))} pounds`)
    .replace(/\b(\d+)\.(\d+)\s+million\b/gi, (_, a, b) => `${numberToBritishWords(Number(a))} point ${ONES[Number(b)] || b} million`)
    .replace(/\b(\d+)%/g, (_, n) => `${numberToBritishWords(Number(n))} per cent`);

  // Year spans & decades (e.g. 1600–1765, 1750s, 1770’s)
  s = s
    .replace(/\b(1[5-9][0-9]{2})[–-](1[5-9][0-9]{2})\b/g, (_, y1, y2) => `${yearToSpoken(y1)} to ${yearToSpoken(y2)}`)
    .replace(/\b(1[5-9][0-9]{2})[–-](\d{2})\b/g, (_, y1, y2End) => `${yearToSpoken(y1)} to ${yearToSpoken(y1.slice(0, 2) + y2End)}`)
    .replace(/\b1770[’']s\b/g, 'seventeen seventies')
    .replace(/\b1833[’']s\b/g, 'eighteen thirty-three’s')
    .replace(/\b1832[’']s\b/g, 'eighteen thirty-two’s')
    .replace(/\b1772[’']s\b/g, 'seventeen seventy-two’s')
    .replace(/\b1774[’']s\b/g, 'seventeen seventy-four’s')
    .replace(/\b1783[’']s\b/g, 'seventeen eighty-three’s');

  // Comma-formatted numbers & hyphenated numbers
  s = s
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n))}-${u}`);

  // British pronunciation dictionary (full multi-word phrases before single tokens)
  const phonetics = [
    // India / Mughal Bengal
    [/\bNawab\s+Siraj\s+ud-Daulah(['’]s)?\b/gi, (_, p) => `Na-wahb Si-raj ood-Dow-lah${p || ''}`],
    [/\bSiraj\s+ud-Daulah(['’]s)?\b/gi, (_, p) => `Si-raj ood-Dow-lah${p || ''}`],
    [/\bSiraj(['’]s)?\b/g, (_, p) => `Si-raj${p || ''}`],
    [/\bNawab\b/gi, 'Na-wahb'],
    [/\bMir\s+Jafar(['’]s)?\b/gi, (_, p) => `Meer Ja-far${p || ''}`],
    [/\bPlassey\b/g, 'Plass-ee'],
    [/\bBengal(['’]s)?\b/g, (_, p) => `Ben-gawl${p || ''}`],
    [/\bBengali\b/g, 'Ben-gawl-ee'],
    [/\bJahangir(['’]s)?\b/g, (_, p) => `Ja-hahn-geer${p || ''}`],
    [/\bSurat\b/g, 'Soo-rat'],
    [/\bCalcutta(['’]s)?\b/g, (_, p) => `Kal-kut-tuh${p || ''}`],
    [/\bMadras\b/g, 'Ma-drass'],
    [/\bBuxar\b/g, 'Buk-sar'],
    [/\bAllahabad\b/g, 'Al-la-ha-bad'],
    [/\bDiwani\b/gi, 'Dee-wah-nee'],
    [/\bGhulam\s+Husain\s+Khan\b/g, 'Goo-lahm Hoo-sayn Kahn'],
    [/\bsepoys\b/gi, 'see-poys'],
    [/\bsepoy\b/gi, 'see-poy'],

    // Transatlantic Slave Trade, Africa, Caribbean & Maroon Resistance
    [/\bOlaudah\s+Equiano(['’]s)?\b/g, (_, p) => `O-law-da Ek-wee-ah-no${p || ''}`],
    [/\bEquiano(['’]s)?\b/g, (_, p) => `Ek-wee-ah-no${p || ''}`],
    [/\bOttobah\s+Cugoano(['’]s)?\b/g, (_, p) => `Ot-to-bah Koo-gwa-no${p || ''}`],
    [/\bCugoano(['’]s)?\b/g, (_, p) => `Koo-gwa-no${p || ''}`],
    [/\bZong(['’]s)?\b/g, (_, p) => `Zong${p || ''}`],
    [/\bAsiento\b/gi, 'A-syen-to'],
    [/\bbarracoons\b/gi, 'bar-a-koonz'],
    [/\bbarracoon\b/gi, 'bar-a-koon'],
    [/\bBarbados(['’]s)?\b/g, (_, p) => `Bar-bay-doss${p || ''}`],
    [/\bTacky(['’]s)?\b/g, (_, p) => `Tak-ee${p || ''}`],
    [/\bBussa(['’]s)?\b/g, (_, p) => `Buss-a${p || ''}`],
    [/\bMaroons(['’]s)?\b/g, (_, p) => `Ma-roonz${p || ''}`],
    [/\bMaroon\b/g, 'Ma-roon'],
    [/\bAsante\b/g, 'A-san-tee'],
    [/\babengs\b/gi, 'a-bengs'],
    [/\babeng\b/gi, 'a-beng'],
    [/\bAnansi\b/g, 'A-nan-see'],
    [/\bCudjoe\b/g, 'Kuj-oh'],
    [/\bDemerara(['’]s)?\b/g, (_, p) => `Dem-e-rah-ra${p || ''}`],
    [/\bRoehampton\b/g, 'Ro-hamp-ton'],
    [/\bSierra\s+Leone\b/g, 'See-er-ra Lee-own'],
    [/\bNova\s+Scotia\b/g, 'No-va Sko-sha'],
    [/\bCarleton\b/g, 'Karl-ton'],
    [/\bchattel\b/gi, 'chat-ul'],
    [/\bBrookes\b/g, 'Brooks'],

    // North America & Revolution
    [/\bRoanoke\b/g, 'Ro-a-noke'],
    [/\bJamestown\b/g, 'Jaymz-town'],
    [/\bMassachusetts\b/g, 'Mass-a-choo-sits'],
    [/\bAppalachian\b/g, 'Ap-a-lay-chen'],
    [/\bPhiladelphia\b/g, 'Fil-a-del-fee-a'],
    [/\bVirginia(['’]s)?\b/g, (_, p) => `Ver-jin-ya${p || ''}`],
    [/\bBoston(['’]s)?\b/g, (_, p) => `Boss-ton${p || ''}`],
    [/\bOdawa\b/g, 'O-dah-wah'],
    [/\bOjibwe\b/g, 'O-jib-way'],
    [/\bMinavavana\b/g, 'Mi-na-va-vah-na'],
    [/\bPontiac\b/g, 'Pon-tee-ak'],
    [/\bMohawk\b/g, 'Mo-hawk'],
    [/\bMohegan\b/g, 'Mo-hee-gan'],
    [/\bThayendanegea\b/g, 'Thay-en-da-neg-ee-a'],
    [/\bPhillis\s+Wheatley\b/g, 'Fil-iss Weet-lee'],
    [/\bSamson\s+Occom\b/g, 'Samson Ok-um'],
    [/\bCrispus\s+Attucks\b/g, 'Kris-pus At-tuks'],
    [/\bSaratoga\b/g, 'Sa-ra-toh-ga'],
    [/\bBurgoyne(['’]s)?\b/g, (_, p) => `Bur-goyn${p || ''}`],
    [/\bCornwallis(['’]s)?\b/g, (_, p) => `Korn-wall-iss${p || ''}`],
    [/\bYorktown\b/g, 'York-town'],
    [/\bde\s+Grasse(['’]s)?\b/g, (_, p) => `duh Grass${p || ''}`],
    [/\bChesapeake\b/g, 'Chess-a-peek'],
    [/\bDunmore(['’]s)?\b/g, (_, p) => `Dun-mor${p || ''}`],

    // Haiti & British Abolition
    [/\bSaint-Domingue\b/g, 'San Do-mang'],
    [/\bToussaint\s+Louverture(['’]s)?\b/g, (_, p) => `Too-san Loo-vair-tyoor${p || ''}`],
    [/\bLouverture(['’]s)?\b/g, (_, p) => `Loo-vair-tyoor${p || ''}`],
    [/\bJean-Jacques\s+Dessalines\b/g, 'Zhahn-Zhak Des-a-leen'],
    [/\bDessalines\b/g, 'Des-a-leen'],
    [/\bHaitian-style\b/g, 'Hay-shun-style'],
    [/\bHaitian\b/g, 'Hay-shun'],
    [/\bHaiti\b/g, 'Hay-tee'],
    [/\bWedgwood\b/g, 'Wej-wood'],
    [/\bWilberforce\b/g, 'Wil-ber-forss'],
    [/\bHeyrick(['’]s)?\b/g, (_, p) => `Hey-rik${p || ''}`],
    [/\bBuxton\b/g, 'Buk-stun'],
    [/\bGladstone\b/g, 'Glad-stone'],

    // Acronyms
    [/\bHMS\b/g, 'H M S'],
    [/\bMPs\b/g, 'M Ps'],
    [/\bMP\b/g, 'M P'],
  ];
  for (const [re, rep] of phonetics) {
    s = s.replace(re, rep);
  }

  s = s.replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // Rotating Cast A/B for KS3 7-lesson unit (aligned with age_of_revolutions & us_civil_rights):
  //   Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1: lesson_1..lesson_4 (lIdx 0..3)
  //   Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2: lesson_5..lesson_7 (lIdx 4..6)
  const useCastA = lIdx <= 3;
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
      ttsText: applyFirstBritishEmpirePhonetics(b.text),
    };
  });
}

const LESSONS = [
  // =========================================================================
  // PART 1 (CAST A: lIdx 0..3) — Bengal, Transatlantic Slavery, Maroons & Thirteen Colonies
  // =========================================================================

  // LESSON 1: The East India Company & Mughal Bengal (1600–1757)
  {
    lessonId: 'lesson_1',
    num: '01',
    shortTitle: 'East India Company & Bengal',
    label: 'The East India Company & Mughal Bengal (1600–1757)',
    takeaway: 'Mughal fragmentation, sepoy forts, Clive’s bribery at Plassey, and the 1765 Diwani turned a London spice company into Bengal’s ruthless tax ruler.',
    cover: {
      title: 'How Did Spice Merchants Seize Mughal Bengal?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did a private London trading company seize military control of Mughal Bengal?',
      hookSub: 'Elizabethan charter ships, Emperor Jahangir’s court, Plassey bribery, and Bengal’s 1765 tax takeover.',
      sourceLabel: 'Key Evidence',
      provenance: 'Fort William in Bengal along the Hooghly River, Jan van Ryne · 1754',
      image: '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg',
    },
    graphics: [
      {
        type: 'hero_actions',
        badge: '1600 Royal Charter',
        date: '31 Dec 1600',
        kicker: 'LONDON MERCHANTS POOL CAPITAL',
        num: '£68,000',
        sub: '**218 London merchants** won an Asian spice monopoly paying **300%+ profits**',
        tone: 'gold',
        actions: [
          {
            label: '1 · ROYAL MONOPOLY',
            title: 'Elizabeth I’s Charter',
            sub: 'Barred rival English ships from **Indian Ocean spice routes**',
            tone: 'blue',
          },
          {
            label: '2 · HIGH-RISK PROFITS',
            title: '300% Cargo Returns',
            sub: 'Pepper and cotton repaid storms and **scurvy losses**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'World Power Balance',
        date: 'c. 1615',
        top: {
          kicker: 'MUGHAL SUPERPOWER',
          num: '25% World Goods',
          sub: 'Emperor **Jahangir** ruled **100 million** skilled makers',
          tone: 'gold',
        },
        pill: 'CONTRAST',
        bottom: {
          kicker: 'HUMBLE ENGLISH GUESTS',
          title: 'Small Leadenhall Office',
          sub: 'The Company held **tiny funds** and bowed to Mughal power',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: 'Coastal Bridgeheads',
        date: '1615–1700',
        top: {
          kicker: 'SIR THOMAS ROE AT COURT',
          title: 'Permits for Coastal Factories',
          sub: 'Built warehouses at **Surat, Madras, Bombay, and Calcutta**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'PRIVATE DEFENCE FORCES',
          title: 'Recruited Indian Sepoys',
          sub: 'Traded silver for **cotton chintz** behind cannon walls',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Calcutta Crisis',
        date: '1756',
        kicker: 'BENGAL SOVEREIGNTY CLASH',
        num: '50,000 Troops',
        sub: 'Nawab **Siraj ud-Daulah** stormed **Fort William** over illegal guns',
        tone: 'red',
        bullets: [
          'Merchants mounted **unauthorised cannons** at Calcutta without consent',
          'Overnight **Black Hole** cell deaths were spun into **war propaganda**',
        ],
      },
      {
        type: 'pair',
        badge: 'Battle of Plassey',
        date: '23 June 1757',
        top: {
          kicker: 'BRIBERY & BANKERS',
          title: 'Clive Paid General Mir Jafar',
          sub: 'Promised **Siraj’s throne** with **Jagat Seth** backing',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'MONSOON DOWNPOUR',
          title: 'Dry Powder Won Plassey',
          sub: 'Tarpaulins saved British guns while **Mir Jafar stayed still**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Tax Rule & Famine',
        date: '1765–1770',
        kicker: 'TREATY OF ALLAHABAD',
        num: '10 Million',
        sub: 'Diwani tax rule worsened **1770’s Bengal famine**',
        tone: 'red',
        bullets: [
          'Emperor **Shah Alam II** yielded **Bengal, Bihar, and Orissa** taxes',
          'Coins still showed **Mughal calligraphy** to disguise corporate power',
          '**Ghulam Husain Khan** condemned strangers draining Bengal’s silver',
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Shifts in Bengal',
        date: '1600–1770',
        rows: [
          {
            kicker: '1 · POLITE TRADERS (1615)',
            title: 'Bowed Before Jahangir',
            sub: 'Sir Thomas Roe begged **imperial trade permits** at Surat',
            tone: 'gold',
          },
          {
            kicker: '2 · TREACHERY (1757)',
            title: 'Mir Jafar’s Plassey Deal',
            sub: 'Bribes defeated **Nawab Siraj ud-Daulah** in monsoon rain',
            tone: 'red',
          },
          {
            kicker: '3 · TAX RULERS (1765)',
            title: 'Diwani Turned Plunder Legal',
            sub: 'Indian taxes bought **Indian cloth** and funded Company armies',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1600–1770',
        cards: [
          {
            kicker: 'HOW THEY ENTERED',
            title: 'Armed Ports & Sepoy Guards',
            sub: 'Coastal factories quietly grew into **fortified towns**',
            stat: '4 PRESIDENCIES',
            tone: 'blue',
          },
          {
            kicker: 'HOW THEY CONQUERED',
            title: 'Bribes Beat Superior Numbers',
            sub: 'Divided Bengal politics handed **Clive Plassey’s throne**',
            stat: '23 JUNE 1757',
            tone: 'gold',
          },
          {
            kicker: 'HUMAN COST',
            title: 'Profit Over Bengali Lives',
            sub: 'Taxes stayed violently high during **1770 starvation**',
            stat: '10M DEAD',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(0, [
      {
        label: '1. Orient: Calcutta’s Armed Port',
        image: '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg',
        caption: 'Armed East India Company ships firing salutes before Fort William on the Hooghly River, 1754.',
        sourceTag: 'CALCUTTA · 1754',
        sourceMeta: 'Jan van Ryne engraving · Rijksmuseum',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 54,
        text: 'India, 1600 to 1765. Armed British ships salute near Calcutta’s Fort William. How did London spice traders seize rule over Mughal Bengal?',
      },
      {
        label: '2. 1600 Royal Monopoly Charter',
        image: '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg',
        caption: 'Armed Company merchantmen anchoring beneath Fort William’s bastions and Union Flag.',
        sourceTag: 'ROYAL CHARTER · 1600',
        sourceMeta: '218 London merchants & 300% returns',
        graphicIdx: 0,
        scale: 1.54,
        originX: 48,
        originY: 54,
        text: 'At first, English ships traded by royal rule alone. On 31 December 1600, Queen Elizabeth I gave 218 London traders an exclusive charter. <short pause> They pooled £68,000 for risky spice runs paying over 300% profit.',
      },
      {
        label: '3. Mughal Giant vs London Office',
        image: '/images/east_india_house.jpg',
        caption: 'East India House on Leadenhall Street, London headquarters of the East India Company (1802 print).',
        sourceTag: 'LEADENHALL STREET · LONDON',
        sourceMeta: 'East India Company headquarters',
        midImage: '/images/aqa_elizabethan_england/l08_east_india_company_charter.jpg',
        midSourceTag: 'COMPANY CREST · 1600',
        midSourceMeta: 'Coat of arms & armed ships',
        midCaption: 'Official East India Company coat of arms bearing three sailing ships under full canvas.',
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.13,
        originX: 54,
        originY: 48,
        text: 'From a small Leadenhall Street office, the East India Company held tiny power. <short pause> Around 1615, the Mughal Empire ruled 100 million people. It also made 25% of all goods sold on Earth.',
      },
      {
        label: '4. Jahangir’s Court & Indian Textiles',
        image: '/images/ks3_fbe/fbe_l1_cameo_emperor_jahangir_bichitr.jpg',
        caption: 'Mughal Emperor Jahangir on an hourglass throne preferring a Sufi scholar over European kings including James I.',
        sourceTag: 'MUGHAL COURT · c. 1615',
        sourceMeta: 'Freer Gallery miniature by Bichitr',
        midImage: '/images/first_british_empire/museum_01_indian_palampore_chintz_met.jpg',
        midSourceTag: 'INDIAN CHINTZ · COROMANDEL',
        midSourceMeta: 'Prized painted cotton textile · Met',
        midCaption: 'Hand-painted Coromandel Coast cotton chintz palampore exported through Company factories.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 44,
        originY: 50,
        text: 'In 1615, envoy Sir Thomas Roe bowed humbly before Emperor Jahangir. <short pause> Roe won permits for walled coastal factories at Surat, Madras, Bombay, and Calcutta. There, traders bought bright cotton chintz and drilled Indian sepoy troops.',
      },
      {
        label: '5. Siraj ud-Daulah Defends Bengal',
        image: '/images/siraj_ud_daulah.jpg',
        caption: 'Contemporary Murshidabad gouache painting showing Nawab Siraj ud-Daulah on his terrace court, c. 1756.',
        sourceTag: 'BENGAL · 1756',
        sourceMeta: 'Nawab Siraj ud-Daulah · British Library',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 56,
        originY: 48,
        text: 'As Mughal power weakened, British clerks placed illegal guns on Fort William in 1756. <short pause> Young Nawab Siraj ud-Daulah marched 50,000 troops onto Calcutta. Soon London writers blew up Black Hole cell deaths to demand war.',
      },
      {
        label: '6. Treachery at Plassey (1757)',
        image: '/images/first_british_empire/battle_of_plassey_1757.jpg',
        caption: 'Survey plan of the Battle of Plassey showing Clive’s line beside mango groves facing Mir Jafar’s wing.',
        sourceTag: 'PLASSEY · 23 JUNE 1757',
        sourceMeta: 'Battle plan · British Library',
        midImage: '/images/ks3_fbe/fbe_l1_card_clive_mir_jafar_plassey_hayman.jpg',
        midSourceTag: 'CLIVE & MIR JAFAR · 1757',
        midSourceMeta: 'Francis Hayman painting · NPG',
        midCaption: 'Francis Hayman’s painting of Robert Clive meeting Mir Jafar after the Battle of Plassey.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.14,
        originX: 54,
        originY: 52,
        text: 'Robert Clive sailed north with sepoys. He secretly bribed Bengal’s chief general, Mir Jafar, with Siraj’s throne. <short pause> At Plassey on 23 June 1757, tarps kept British powder dry in heavy rain while Mir Jafar stood still.',
      },
      {
        label: '7. The 1765 Diwani & 1770 Famine',
        image: '/images/shah_alam_clive.jpg',
        caption: 'Benjamin West’s staged London painting of Emperor Shah Alam II handing Bengal’s Diwani scroll to Robert Clive.',
        sourceTag: 'ALLAHABAD · AUGUST 1765',
        sourceMeta: 'Diwani tax grant · British Library',
        midImage: '/images/first_british_empire/bengal_presidency_silver_rupee.jpg',
        midSourceTag: 'BENGAL RUPEE · c. 1770',
        midSourceMeta: 'Company silver coin · British Museum',
        midCaption: 'Company silver rupee inscribed in Persian with Mughal Emperor Shah Alam II’s name.',
        graphicIdx: 5,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'After defeat at Buxar, Emperor Shah Alam II signed away Bengal’s Diwani tax rights in 1765. <short pause> Coins still kept his name. Yet writer Ghulam Husain Khan blamed foreign greed as 10 million died in 1770’s famine.',
      },
      {
        label: '8. From Guests to Tax Rulers',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_1_bengal.svg',
        caption: 'Map tracing the Company’s shift from London’s 1600 charter and coastal factories to Bengal Diwani rule in 1765.',
        sourceTag: 'ATLAS · 1600–1765',
        sourceMeta: 'Coastal forts to Bengal rule',
        compareImages: [
          {
            src: '/images/east_india_house.jpg',
            label: '1600 CHARTER',
            sub: 'Merchants sought spice permits',
            tone: 'blue',
          },
          {
            src: '/images/ks3_fbe/fbe_l1_card_clive_mir_jafar_plassey_hayman.jpg',
            label: '1757 PLASSEY',
            sub: 'Bribes bought Mir Jafar’s wing',
            tone: 'red',
          },
          {
            src: '/images/shah_alam_clive.jpg',
            label: '1765 DIWANI',
            sub: 'Company seized Bengal’s taxes',
            tone: 'gold',
          },
        ],
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh three steps in Bengal. <short pause> First, traders bowed to Jahangir in 1615. Next, Plassey bribes toppled Siraj ud-Daulah in 1757. Then the 1765 Diwani turned merchants into harsh tax rulers.',
      },
      {
        label: '9. Pull Back: Corporate Conquest',
        image: '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg',
        caption: 'Calcutta’s Fort William grew from a polite coastal warehouse into the capital of Company rule.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Corporate state in Bengal',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'Winning Bengal depended less on battle genius than on Mughal splits, rich bankers, and Mir Jafar’s betrayal. <short pause> Clerks used Bengal’s own silver taxes to pay troops and buy fine cloth.',
      },
      {
        label: '10. Verdict: Profit Over Survival',
        image: '/images/upgraded/ks3-early/fbe_l1_banner_fort_william_calcutta_1754.jpg',
        caption: 'Private corporate greed transformed Indian trade into armed colonial rule by 1770.',
        sourceTag: 'VERDICT · TO THE ATLANTIC',
        sourceMeta: 'Bengal’s toll · 1770',
        graphicIdx: 7,
        scale: 1,
        originX: 48,
        originY: 54,
        isPullBack: true,
        text: 'Governor Warren Hastings admitted tax raids stayed fierce during 1770’s famine while London profits soared. <short pause> Next, we cross the sea to see how enslaved African people faced Britain’s slave trade.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did East India Company merchants bow politely to Emperor Jahangir in 1615?',
        opts: [
          'The wealthy Mughal Empire ruled 100 million people and dwarfed England’s tiny trading power',
          'Jahangir threatened to invade London with Portuguese warships',
          'British spice ships needed Mughal help to sail across the Atlantic Ocean',
        ],
        ans: 0,
        fb: 'In 1615, Mughal India made around a quarter of the world’s goods, so English traders relied completely on imperial permission for coastal factories.',
      },
      {
        q: '2. How did Robert Clive win the Battle of Plassey in June 1757 despite being heavily outnumbered?',
        opts: [
          'He waited until the 1765 Treaty of Allahabad arrived from London',
          'He bribed Mir Jafar to hold troops motionless and kept British gunpowder dry under tarpaulins',
          'He sailed fifty warships directly into Delhi to arrest Jahangir',
        ],
        ans: 1,
        fb: 'Clive secretly promised Bengali commander Mir Jafar the Nawab’s throne while monsoon rain soaked Siraj ud-Daulah’s uncovered powder.',
      },
      {
        q: '3. What devastating change followed the Company winning Bengal’s Diwani in 1765?',
        opts: [
          'Traders shut down Fort William and returned all silver to Bengali farmers',
          'Indian sepoys banned British merchants from collecting land taxes',
          'The Company collected Bengal’s land taxes itself and kept demands violently high during the 1770 famine',
        ],
        ans: 2,
        fb: 'Controlling Bengal’s land taxes let the Company buy Indian goods using Indian revenue, worsening the 1770 famine that killed an estimated ten million people.',
      },
    ],
  },

  // LESSON 2: The Transatlantic Slave Trade, Middle Passage & The Zong Trial (1619–1783)
  {
    lessonId: 'lesson_2',
    num: '02',
    shortTitle: 'Slave Trade & Zong Trial',
    label: 'The Transatlantic Slave Trade, Middle Passage & The Zong Trial (1619–1783)',
    takeaway: 'British ports grew rich from triangular human trafficking until the 1781 Zong murders and 1783 trial exposed chattel law and sparked abolition.',
    cover: {
      title: 'How Did Britain’s Slave Trade Run, and What Did 1783 Expose?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the transatlantic slave trade operate, and what did the 1783 Zong trial expose?',
      hookSub: 'Triangular trade ports, Royal African Company forts, Middle Passage survival, and the 1783 Zong insurance appeal.',
      sourceLabel: 'Key Evidence',
      provenance: 'The Slave Trade on the West African Coast, Auguste François Biard · 1833',
      image: '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'Triangular Trade',
        date: '1619–1783',
        top: {
          kicker: 'BRITISH PORTS TO AFRICA',
          title: 'Guns, Brass & Iron Bartered',
          sub: '**Liverpool and Bristol** ships bought captives after **1619 Virginia**',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'PLANTATIONS TO BRITAIN',
          title: 'Sugar, Rum & Tobacco Wealth',
          sub: '**Barbados** and Caribbean estates enriched British banks',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Royal Monopoly & Forts',
        date: '1672–1713',
        kicker: 'CAPTIVES CARRIED ON BRITISH SHIPS',
        num: '3.1 Million',
        sub: '**Charles II’s Royal African Company** locked captives inside coastal **barracoons**',
        tone: 'red',
        actions: [
          {
            label: '1 · COASTAL PRISONS (1672)',
            title: 'Cape Coast & RAC Brands',
            sub: 'Branded captives inside **stone forts** before boats loaded',
            tone: 'blue',
          },
          {
            label: '2 · SPANISH ASIENTO (1713)',
            title: 'Sole Atlantic Supplier',
            sub: 'Expanded **British slave-ship fleets** across the Atlantic',
            tone: 'red',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'The Middle Passage',
        date: '1713–1770',
        top: {
          kicker: 'PACKED BELOW DECK',
          num: '1 in 6 Died',
          sub: 'Barely **16 inches** of shelf width on **8-week crossings**',
          tone: 'red',
        },
        pill: 'YET',
        bottom: {
          kicker: 'AFRICAN DEFIANCE',
          title: 'Shipboard Revolts & Equiano',
          sub: '**Olaudah Equiano** exposed disease while captives **fought crews**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'Slavery Inside Britain',
        date: '1750s–1772',
        kicker: 'NEWSPAPER RUNAWAY ADVERTS',
        num: '800+',
        sub: 'British adverts hunted escaped **Africans inside British ports**',
        tone: 'blue',
        bullets: [
          'Teenagers **Hannibal and Pembroke** fled into London and Liverpool',
          '**James Somerset (1772)** barred masters forcing captives back to sea',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'The Zong Trial',
        date: '1781–1783',
        kicker: 'DROWNED FOR £30 INSURANCE',
        num: '133 Murdered',
        sub: 'Captain **Luke Collingwood** threw chained Africans overboard near **Jamaica**',
        tone: 'red',
        actions: [
          {
            label: '1 · MARCH–MAY 1783',
            title: 'Equiano Alerted Sharp',
            sub: 'Owners claimed **shipping insurance** at King’s Bench',
            tone: 'gold',
          },
          {
            label: '2 · CROWN LAWYER’S CLAIM',
            title: 'Zero Murder Trials',
            sub: '**Cugoano and Sharp** turned moral outrage into abolition',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Truths Exposed',
        date: '1672–1783',
        rows: [
          {
            kicker: '1 · STATE BACKING',
            title: 'Crown & Banks Profited',
            sub: 'From **1672 RAC** to **1713 Asiento**, elites funded the trade',
            tone: 'blue',
          },
          {
            kicker: '2 · HUMAN DEFIANCE',
            title: 'Captives & Runaways Resisted',
            sub: 'Shipboard revolts, **800+ runaways**, and **Somerset’s 1772 win**',
            tone: 'gold',
          },
          {
            kicker: '3 · ZONG TURNING POINT',
            title: '133 Drownings Shocked Britain',
            sub: '**Equiano, Cugoano, and Sharp** built the anti-slavery crusade',
            tone: 'red',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1783',
        cards: [
          {
            kicker: 'TRIANGULAR PROFIT',
            title: 'British Cities Grew Rich',
            sub: 'Guns, sugar, and **3.1 million voyages** transformed Britain',
            stat: '3 LEGS',
            tone: 'gold',
          },
          {
            kicker: 'BRUTAL REALITY',
            title: 'Law Treated People as Cargo',
            sub: 'Chattel rules denied **133 Zong victims** justice in court',
            stat: '133 LOST',
            tone: 'red',
          },
          {
            kicker: 'MORAL RECKONING',
            title: 'Voices Lit Abolition’s Fuse',
            sub: 'Equiano, Cugoano, and Sharp **broke public silence**',
            stat: '1783 SPARK',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(1, [
      {
        label: '1. Orient: The Atlantic Shore',
        image: '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg',
        caption: 'Auguste François Biard’s painting depicting armed European slave traders inspecting chained Africans along the coast.',
        sourceTag: 'ATLANTIC COAST · 1619–1783',
        sourceMeta: 'Wilberforce House Museum · Hull',
        graphicIdx: 0,
        scale: 1,
        originX: 46,
        originY: 58,
        text: 'West Africa to the Caribbean, 1619 to 1783. Armed traders inspect chained captives on an Atlantic beach. How did the slave trade work, and what did the Zong trial prove?',
      },
      {
        label: '2. Liverpool, Virginia & Barbados',
        image: '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg',
        caption: 'British metal goods and cloth bought human captives bound for American tobacco and Caribbean sugar estates.',
        sourceTag: 'TRIANGULAR ORIGINS · 1619',
        sourceMeta: 'Liverpool, Bristol & Barbados',
        graphicIdx: 0,
        scale: 1.54,
        originX: 46,
        originY: 58,
        text: 'Ships sailed out of Liverpool and Bristol loaded with guns, brass pans, iron bars, and cloth. <short pause> From 1619 in Virginia and early Barbados sugar farms, wealthy colonies ran on stolen African work.',
      },
      {
        label: '3. Three Legs of Triangular Trade',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_2_triangular_trade.svg',
        caption: 'Historical GIS map tracing British triangular slave-trading voyages across Europe, West Africa, and the Americas.',
        sourceTag: 'TRIANGULAR SYSTEM · 1619–1807',
        sourceMeta: 'Three continents linked by profit',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'This trade loop linked three lands into one ruthless machine. <short pause> Captains swapped metal goods for men, women, and children. Then ships hauled sugar, rum, tobacco, and cotton home.',
      },
      {
        label: '4. Coastal Forts & 3.1m Captives',
        image: '/images/ks3_fbe/fbe_ki4_cape_coast_castle_cannons.jpg',
        caption: 'British cannons guarding the Atlantic seawall of Cape Coast Castle, headquarters of the Royal African Company.',
        sourceTag: 'GOLD COAST · 1672–1713',
        sourceMeta: 'Cape Coast Castle · Ghana',
        midImage: '/images/ks3_fbe/fbe_l2_s3_gold_coast_loading_captives_barbot.jpg',
        midSourceTag: 'EMBARKATION · 1747 ENGRAVING',
        midSourceMeta: 'Surf canoes rowing captives to ships',
        midCaption: 'Eighteenth-century engraving of canoes rowing captives past Elmina and Cape Coast to slave vessels.',
        graphicIdx: 1,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'In 1672, King Charles II set up the Royal African Company. <short pause> Guards locked captives inside stone forts and branded chests with hot iron. After 1713’s Spanish deal, British ships forced 3.1 million Africans west.',
      },
      {
        label: '5. Inside the Middle Passage',
        image: '/images/ks3_fbe/fbe_l2_b2_marie_seraphique_slave_deck_1770.jpg',
        caption: '1770 plan of the slave ship Marie-Séraphique documenting tightly packed captives held below deck.',
        sourceTag: 'MIDDLE PASSAGE · 1770',
        sourceMeta: 'Musée d’Histoire de Nantes',
        midImage: '/images/first_british_empire/slave_trade_iron_shackles.jpg',
        midSourceTag: 'IRON SHACKLES · 18TH CENTURY',
        midSourceMeta: 'International Slavery Museum',
        midCaption: 'British-made wrought-iron ankle and wrist shackles used along the transatlantic slave route.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 50,
        text: 'The eight-week Middle Passage pinned captives onto dark shelves barely 16 inches wide. <short pause> Freed writer Olaudah Equiano told of choking heat where 1 in 6 died. Still, captives rose up in frequent ship revolts.',
      },
      {
        label: '6. Auctions & Runaways in Britain',
        image: '/images/ks3_fbe/fbe_l2_s1_charleston_slave_auction_broadside_1769.jpg',
        caption: '1769 Charleston auction poster advertising ninety-four African men, women, and children arrived from Sierra Leone.',
        sourceTag: 'AUCTION & BRITAIN · 1769–72',
        sourceMeta: 'Library of Congress broadside',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 52,
        text: 'Auction posters sold families like farm stock, yet slavery reached Britain too. <short pause> Over 800 British news adverts hunted runaway teens like Hannibal and Pembroke. Then 1772’s James Somerset ruling stopped forced shipping abroad.',
      },
      {
        label: '7. The Zong Massacre & 1783 Trial',
        image: '/images/ks3_fbe/fbe_l2_card_turner_slave_ship_1840.jpg',
        caption: 'J. M. W. Turner’s painting The Slave Ship depicting shackled captives thrown overboard during a storm.',
        sourceTag: 'ZONG APPEAL · 1781–1783',
        sourceMeta: 'Turner 1840 · MFA Boston',
        graphicIdx: 4,
        scale: 1.26,
        driftScale: 1.14,
        originX: 38,
        originY: 60,
        text: 'At sea, English judges still classed people as insured cargo. In 1781, captain Luke Collingwood drowned 133 chained captives off the Zong. <short pause> When owners sued for £30 a person in 1783, Equiano alerted lawyer Granville Sharp.',
      },
      {
        label: '8. Three Engines of Injustice',
        image: '/images/first_british_empire/maps/fbe_map_l2_triangular_trade_middle_passage_1619_1807.svg',
        caption: 'Triangular trade map linking British port goods, West African forts, and Caribbean sugar plantations.',
        sourceTag: 'SYNTHESIS · 1619–1783',
        sourceMeta: 'System, survival & court exposure',
        compareImages: [
          {
            src: '/images/ks3_fbe/fbe_ki4_cape_coast_castle_cannons.jpg',
            label: 'WEST AFRICA',
            sub: 'Barracoons & RAC forts',
            tone: 'blue',
          },
          {
            src: '/images/ks3_fbe/fbe_l2_b2_marie_seraphique_slave_deck_1770.jpg',
            label: 'MIDDLE PASSAGE',
            sub: '1 in 6 died below decks',
            tone: 'gold',
          },
          {
            src: '/images/ks3_fbe/fbe_l2_card_turner_slave_ship_1840.jpg',
            label: '1783 ZONG CASE',
            sub: '133 drowned, zero trials',
            tone: 'red',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh three truths from the slave trade. <short pause> Royal forts like Cape Coast Castle held captives at gunpoint. Packed holds drove the Middle Passage. And the Zong’s 133 deaths laid bare cold British law.',
      },
      {
        label: '9. Pull Back: A Legal Loophole Backfires',
        image: '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg',
        caption: 'Cold courtroom defences of the Zong drownings shocked British readers and launched mass protest.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Chattel law challenged · 1783',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 58,
        isPullBack: true,
        text: 'Crown lawyers called drowning 133 people no worse than losing horses at sea, bringing zero murder trials. <short pause> Yet shock at that 1783 court fight broke Britain’s quiet cover-up.',
      },
      {
        label: '10. Verdict: First Cracks in the Trade',
        image: '/images/upgraded/ks3-early/fbe_l2_banner_biard_slave_trade_1833.jpg',
        caption: 'Equiano, Cugoano, and Granville Sharp turned courtroom outrage into Britain’s abolition campaign.',
        sourceTag: 'VERDICT · TO JAMAICA',
        sourceMeta: 'Voices against slavery · 1783',
        graphicIdx: 6,
        scale: 1,
        originX: 46,
        originY: 58,
        isPullBack: true,
        text: 'Led by Equiano and Ottobah Cugoano’s fierce books, campaigners joined forces to fight the trade. <short pause> Next, we sail to Jamaica, where harsh cane gangs met mountain fighters under Queen Nanny.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did British cities like Liverpool and Bristol grow wealthy from the triangular trade?',
        opts: [
          'They exported British goods for enslaved Africans, then sold slave-grown sugar, tobacco, and rum back in Europe',
          'They only traded woollen cloth directly with China for tea',
          'They banned all Royal African Company ships from docking in England after 1672',
        ],
        ans: 0,
        fb: 'British merchants profited across all three legs: exporting factory goods, trafficking over three million Africans, and importing valuable plantation crops.',
      },
      {
        q: '2. What did Britain’s 1772 James Somerset case decide?',
        opts: [
          'It immediately freed every enslaved person across Jamaica and Barbados',
          'It ruled that slaveholders in England could not force an escaped captive onto a ship for sale abroad',
          'It forced Liverpool merchants to pay £30 insurance for drowned captives',
        ],
        ans: 1,
        fb: 'Lord Mansfield’s 1772 Somerset ruling prevented masters in England from shipping self-liberated people back to colonial plantations, though chattel slavery continued overseas.',
      },
      {
        q: '3. Why was the 1783 Zong insurance trial a crucial turning point?',
        opts: [
          'Captain Luke Collingwood was executed in Westminster for piracy',
          'The Royal Navy banned all Atlantic slave voyages the very next week',
          'Hearing lawyers compare 133 drowned captives to horses disgusted the public and spurred Equiano and Sharp to organise abolition',
        ],
        ans: 2,
        fb: 'Although nobody was tried for murder, the owners’ brazen insurance claim outraged British citizens and united Black and white abolitionists.',
      },
    ],
  },

  // LESSON 3: Plantation Reality, Queen Nanny & Maroon Resistance (1655–1740)
  {
    lessonId: 'lesson_3',
    num: '03',
    shortTitle: 'Plantations & Queen Nanny',
    label: 'Plantation Reality, Queen Nanny & Maroon Resistance (1655–1740)',
    takeaway: 'While brutal sugar gangs faced daily sabotage and Anansi culture, Queen Nanny’s Blue Mountain Maroons defeated British troops and won the 1739 peace treaty.',
    cover: {
      title: 'How Did Queen Nanny and Maroons Resist Jamaica’s Sugar Empire?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did enslaved Africans and Queen Nanny resist plantation slavery in Jamaica?',
      hookSub: '1655 conquest, deadly cane gangs, quiet estate sabotage, Blue Mountain ambushes, and the 1739 treaty.',
      sourceLabel: 'Key Evidence',
      provenance: 'Roaring River Estate, Westmoreland Parish, Jamaica, Thomas Vivares after George Robertson · 1778',
      image: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: '1655 Conquest',
        date: 'May 1655',
        top: {
          kicker: 'WESTERN DESIGN FLEET',
          title: 'Cromwell Seized Jamaica',
          sub: 'Copied **Barbados’s** brutal sugar model on coastal plains',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'SELF-FREED PIONEERS',
          title: 'Maroons Claimed High Valleys',
          sub: 'Built **independent towns** inside steep misty **Blue Mountains**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_bullets',
        badge: 'White Gold Gang System',
        date: '1670–1720',
        kicker: 'HARVEST EXPLOITATION',
        num: '18 Hours',
        sub: 'Daily cane labour under **cowhide whips** and scorching mills',
        tone: 'red',
        bullets: [
          'Crushing **iron rollers** maimed tired workers feeding cane stalks',
          'Rich **absentee planters** replaced dead workers instead of easing toil',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Everyday Resistance',
        date: '1680–1720',
        kicker: 'DEFIANCE WITHOUT WEAPONS',
        num: 'Daily Sabotage',
        sub: '**Mary Prince** exposed planter lies while families guarded African memory',
        tone: 'gold',
        actions: [
          {
            label: '1 · WORKPLACE RESISTANCE',
            title: 'Slow Work & Ruined Syrup',
            sub: 'Broke tools, feigned illness, and **cracked copper pans**',
            tone: 'blue',
          },
          {
            label: '2 · ANANSI & HEALING',
            title: 'Cultural Survival at Night',
            sub: 'Spoke **Anansi trickster tales** of wit beating cruelty',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Windward Guerrilla War',
        date: '1720–1734',
        kicker: 'ASANTE WARRIOR QUEEN NANNY',
        num: 'Abeng Horns',
        sub: '**Queen Nanny** outfought British redcoats along narrow rain ridges',
        tone: 'green',
        bullets: [
          'Curved **cow-horn abengs** sent coded mountain alerts across valleys',
          '**Leaf camouflage** hid Maroon sharpshooters for sudden ambushes',
        ],
      },
      {
        type: 'clash',
        badge: '1739 Peace Treaty',
        date: '1739–1740',
        top: {
          kicker: 'MAROON VICTORY',
          num: '1,500 Acres',
          sub: '**Governor Trelawny** recognised sovereign freedom with **Cudjoe**',
          tone: 'green',
        },
        pill: 'YET',
        bottom: {
          kicker: 'BITTER COMPROMISE',
          title: 'Forced Fugitive Clause',
          sub: 'Britain compelled Maroon chiefs to **return new runaways**',
          tone: 'red',
        },
      },
      {
        type: 'strip3',
        badge: 'Three Forms of Defiance',
        date: '1655–1760',
        rows: [
          {
            kicker: '1 · DAILY SABOTAGE',
            title: 'Estate Slowdowns & Culture',
            sub: 'Broken tools, **Anansi tales**, and **Mary Prince’s** honest witness',
            tone: 'gold',
          },
          {
            kicker: '2 · MOUNTAIN WARFARE',
            title: 'Queen Nanny’s Ambush Mastery',
            sub: 'Blue Mountain ridges defeated **bright red British lines**',
            tone: 'green',
          },
          {
            kicker: '3 · SOVEREIGN TREATIES',
            title: '1,500 Free Maroon Acres',
            sub: 'Even as **Tacky’s 1760** rising showed resistance never stopped',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1740',
        cards: [
          {
            kicker: 'PLANTATION REALITY',
            title: 'Sugar Relied on Exhaustion',
            sub: 'Eighteen-hour shifts and **absentee wealth** drove high deaths',
            stat: 'WHITE GOLD',
            tone: 'red',
          },
          {
            kicker: 'HIDDEN STRENGTH',
            title: 'Sabotage & Anansi Survived',
            sub: 'Enslaved communities guarded **wit, herbs, and pride**',
            stat: 'CULTURAL POWER',
            tone: 'gold',
          },
          {
            kicker: 'MOUNTAIN SOVEREIGNTY',
            title: 'Britain Signed Equal Treaties',
            sub: 'Queen Nanny and Cudjoe proved **imperial troops could lose**',
            stat: '1,500 ACRES',
            tone: 'green',
          },
        ],
      },
    ],
    beats: makeBeats(2, [
      {
        label: '1. Orient: Jamaica’s Divided Island',
        image: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
        caption: 'Roaring River estate in Westmoreland Parish, Jamaica, showing tropical valleys near coastal plantations.',
        sourceTag: 'JAMAICA · 1655–1740',
        sourceMeta: 'Yale Center for British Art · CC0',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 64,
        text: 'Jamaica, 1655 to 1740. Beyond lush green rivers lay harsh sugar estates and steep mountain camps. How did enslaved people and Queen Nanny fight back?',
      },
      {
        label: '2. 1655 Capture & First Maroons',
        image: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
        caption: 'Roaring River’s valley waters ran between Jamaica’s fertile sugar plains and steep rainforest slopes.',
        sourceTag: 'WESTERN DESIGN · 1655',
        sourceMeta: 'Barbados sugar model copied',
        graphicIdx: 0,
        scale: 1.56,
        originX: 48,
        originY: 64,
        text: 'In May 1655, English warships seized Jamaica from Spain and copied Barbados’s harsh sugar model. <short pause> As Spanish planters fled, formerly enslaved Africans climbed the misty Blue Mountains to build free Maroon towns.',
      },
      {
        label: '3. Port Royal & Island Geography',
        image: '/images/ks3_fbe/fbe_l3_b0_port_royal_jamaica_conquest_17c.jpg',
        caption: 'Seventeenth-century manuscript chart of English ships anchored inside Jamaica’s Port Royal harbour.',
        sourceTag: 'PORT ROYAL · 17TH CENTURY',
        sourceMeta: 'Royal Museums Greenwich',
        midImage: '/images/jamaica_maroons.jpg',
        midSourceTag: 'JAMAICA MAP · 1672',
        midSourceMeta: 'Parishes below central mountains',
        midCaption: 'John Seller’s 1672 map outlining coastal sugar parishes beside Jamaica’s steep central mountain ridge.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 56,
        text: 'Deep Port Royal docks welcomed slave ships and loaded sugar barrels bound for Bristol and London. <short pause> Planters carved rich flat coastal fields. Yet steep rainforest ridges stayed beyond British reach.',
      },
      {
        label: '4. Eighteen-Hour Sugar Gang Labour',
        image: '/images/sugar_cane_plantation.jpg',
        caption: 'William Clark’s 1823 aquatint of enslaved men and women cutting cane under a mounted overseer.',
        sourceTag: 'GANG SYSTEM · 1670–1720',
        sourceMeta: 'British Library · William Clark',
        midImage: '/images/ks3_fbe/fbe_l3_b1_antigua_sugar_mill_yard_clark_1823.jpg',
        midSourceTag: 'CRUSHING MILLS · SUGAR',
        midSourceMeta: 'Iron rollers crushed exhausted hands',
        midCaption: 'Windmill yard where tired workers fed harvested cane stalks through heavy vertical iron rollers.',
        graphicIdx: 1,
        scale: 1.22,
        driftScale: 1.14,
        originX: 44,
        originY: 58,
        text: 'Out on coastal plains, whips drove cane gangs up to 18 hours a day at harvest time. <short pause> Tired hands pushed stalks into iron crushing mills. Meanwhile rich landlords lived safely in Britain and simply bought more captives.',
      },
      {
        label: '5. Sabotage, Mary Prince & Anansi',
        image: '/images/sugar_boiling_house.jpg',
        caption: 'Steam-filled boiling house where enslaved workers stirred scalding cane syrup beside open brick furnaces.',
        sourceTag: 'DAILY DEFIANCE · BOILING HOUSE',
        sourceMeta: 'Sabotage & Anansi stories',
        midImage: '/images/first_british_empire/antigua_digging_cane_holes_1823.jpg',
        midSourceTag: 'FIELD LABOUR · ANTIGUA',
        midSourceMeta: 'Slowdowns cut planter profits',
        midCaption: 'Enslaved men and women digging cane rows under overseers across steep estate slopes.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 42,
        originY: 66,
        text: 'Without guns, workers hit back every day by breaking hoes, slowing down, and spoiling boiling syrup. <short pause> Mary Prince later crushed myths of mild estates, while night Anansi tales told how smart wit beat brute power.',
      },
      {
        label: '6. Queen Nanny & Abeng Tactics',
        image: '/images/ks3_fbe/fbe_l3_b3_blue_mountains_windward_maroons_jamaica.jpg',
        caption: 'Steep, mist-wrapped rainforest ridges of Jamaica’s Blue Mountains protecting Windward Maroon strongholds.',
        sourceTag: 'BLUE MOUNTAINS · 1720–1734',
        sourceMeta: 'Queen Nanny’s Windward Maroons',
        midImage: '/images/first_british_empire/maroon_captain_leonard_parkinson_1796.jpg',
        midSourceTag: 'MAROON TACTICS · 1796',
        midSourceMeta: 'Captain Leonard Parkinson · Greenwich',
        midCaption: 'Engraving of Maroon commander Leonard Parkinson carrying a flintlock along mountain trails.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 55,
        originY: 52,
        text: 'High in eastern mountains, Asante warrior Queen Nanny led Windward Maroon fighters. <short pause> Scouts blew curved cow-horn abengs across steep valleys. Leaf-hidden marksmen then ambushed bright redcoat troops.',
      },
      {
        label: '7. 1739 Peace Treaty & Compromise',
        image: '/images/ks3_fbe/fbe_l3_s4_old_cudjoe_making_peace_1739.jpg',
        caption: '1803 engraving depicting Maroon leader Captain Cudjoe meeting British officers to negotiate the 1739 treaty.',
        sourceTag: 'PEACE TREATY · 1739',
        sourceMeta: 'National Library of Jamaica',
        midImage: '/images/ks3_fbe/fbe_l3_card_maroon_pacification_brunias.jpg',
        midSourceTag: 'TREATY TALKS · BRUNIAS',
        midSourceMeta: 'British officers sign Maroon pact',
        midCaption: 'Agostino Brunias’s print of British officers presenting treaty papers to armed Maroon negotiators.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.13,
        originX: 56,
        originY: 52,
        text: 'Worn down by fever and forest raids, Governor Trelawny signed peace with leader Cudjoe in 1739. <short pause> Britain agreed to Maroon freedom and 1,500 acres of free land, yet forced chiefs to hand back new runaways.',
      },
      {
        label: '8. Jamaica’s Terrain & Resistance',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_3_jamaica_maroons.svg',
        caption: 'Topographical map contrasting Jamaica’s flat coastal sugar plains with Maroon mountain strongholds.',
        sourceTag: 'JAMAICA ATLAS · 1655–1740',
        sourceMeta: 'Plains vs Blue Mountain strongholds',
        compareImages: [
          {
            src: '/images/sugar_cane_plantation.jpg',
            label: 'COASTAL PLAINS',
            sub: '18-hour cane gangs & sabotage',
            tone: 'red',
          },
          {
            src: '/images/ks3_fbe/fbe_l3_b3_blue_mountains_windward_maroons_jamaica.jpg',
            label: 'BLUE MOUNTAINS',
            sub: 'Queen Nanny’s leaf ambushes',
            tone: 'green',
          },
          {
            src: '/images/ks3_fbe/fbe_l3_s4_old_cudjoe_making_peace_1739.jpg',
            label: '1739 TREATY',
            sub: '1,500 sovereign Maroon acres',
            tone: 'gold',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Compare Jamaica’s fierce divide. <short pause> Coastal cane gangs faced eighteen-hour shifts under whips. Blue Mountain cliffs hid Queen Nanny’s traps. Even after 1739 treaties, Tacky’s 1760 war kept planters on edge.',
      },
      {
        label: '9. Pull Back: Limits of Imperial Force',
        image: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
        caption: 'Coastal sugar estates depended on brutal force while Maroon ridges defended hard-won autonomy.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Resistance across Jamaica',
        graphicIdx: 6,
        scale: 1,
        originX: 48,
        originY: 64,
        isPullBack: true,
        text: 'Sugar lords ruled by terror, yet enslaved Jamaicans fought back with slow work, Anansi tales, and mountain raids. <short pause> Queen Nanny and Cudjoe proved British armies could lose on rugged ground.',
      },
      {
        label: '10. Verdict: To the Thirteen Colonies',
        image: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
        caption: 'Maroon victories won sovereign land even as the 1739 treaty imposed harsh runaway clauses.',
        sourceTag: 'VERDICT · NORTH TO BOSTON',
        sourceMeta: 'Maroon sovereignty · 1740',
        graphicIdx: 6,
        scale: 1,
        originX: 48,
        originY: 64,
        isPullBack: true,
        text: 'Winning 1,500 free acres forced King George II to deal with Maroons as equals, despite harsh runaway rules. <short pause> Next, we travel north to Boston, where war debt sparked revolt.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did enslaved plantation workers resist without weapons inside Jamaican sugar estates?',
        opts: [
          'They sat in Parliament until planters agreed to end gang shifts',
          'They broke tools, slowed work, ruined syrup batches, and kept Anansi tales alive',
          'They sailed ships directly back to West Africa from Port Royal',
        ],
        ans: 1,
        fb: 'Everyday sabotage cut planter profits while West African healing, songs, and Anansi trickster stories defended human dignity.',
      },
      {
        q: '2. Why could British redcoats not defeat Queen Nanny’s Windward Maroons in the Blue Mountains?',
        opts: [
          'Maroons used coded abeng horns, leaf camouflage, and sudden ambushes along steep rainforest trails',
          'Spanish fleets blocked English supplies from leaving London docks',
          'Queen Nanny bought off British officers using East India Company silver',
        ],
        ans: 0,
        fb: 'Bright red wool uniforms stood out on narrow mountain tracks while Maroon scouts signaled by abeng horn and struck from thick forest cover.',
      },
      {
        q: '3. What bitter price did the 1739 British-Maroon Peace Treaty attach to Maroon freedom?',
        opts: [
          'Maroons had to work unpaid eighteen-hour shifts on coastal plantations',
          'Every Maroon town was forced to surrender its 1,500 acres after one year',
          'Maroon leaders had to pledge to capture and return newly escaped plantation runaways',
        ],
        ans: 2,
        fb: 'While Britain formally recognised Maroon independence and 1,500 acres, the treaty divided Maroons from later plantation runaways.',
      },
    ],
  },

  // LESSON 4: The Thirteen Colonies, The Proclamation of 1763 & The Boston Tea Party (1763–1773)
  {
    lessonId: 'lesson_4',
    num: '04',
    shortTitle: 'Colonies & Boston Tea Party',
    label: 'The Thirteen Colonies, The Proclamation of 1763 & The Boston Tea Party (1763–1773)',
    takeaway: 'Post-1763 war debt, border bans protecting Indigenous nations, and taxes without colonial MPs united thirteen rival colonies behind Boston by 1774.',
    cover: {
      title: 'Why Did British Taxes Push the Thirteen Colonies Toward War?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Why did British taxes push the Thirteen Colonies toward open rebellion by 1773?',
      hookSub: '£133m war debt, the 1763 Proclamation Line, Stamp Act boycotts, Crispus Attucks, and 342 dumped tea chests.',
      sourceLabel: 'Key Evidence',
      provenance: 'British Ships of War Landing Their Troops at Boston, Paul Revere · 1768',
      image: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'Post-War Debt Trap',
        date: '1763',
        top: {
          kicker: 'SEVEN YEARS’ WAR COST',
          num: '£133 Million',
          sub: 'Britain housed **10,000 peacetime troops** across American towns',
          tone: 'red',
        },
        pill: 'CLASH',
        bottom: {
          kicker: '1763 PROCLAMATION LINE',
          title: 'Protected Indigenous Nations',
          sub: '**Pontiac and Minavavana** halted settlement west of **Appalachians**',
          tone: 'blue',
        },
      },
      {
        type: 'pair',
        badge: '1765 Stamp Act Crisis',
        date: '1765–1766',
        top: {
          kicker: 'TAXATION WITHOUT MPs',
          title: 'Taxed Deeds, News & Cards',
          sub: '**Zero American MPs** sat inside Westminster Parliament',
          tone: 'red',
        },
        connector: '→',
        bottom: {
          kicker: 'SONS OF LIBERTY BOYCOTT',
          title: 'Lost Sales Forced Repeal',
          sub: 'Burned stamps and import boycotts ended tax in **1766**',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Boston Massacre',
        date: '5 Mar 1770',
        kicker: 'KING STREET, MASSACHUSETTS',
        num: '5 Dead',
        sub: 'Snowballs and shells led redcoats to fire into freezing **Boston crowds**',
        tone: 'red',
        actions: [
          {
            label: '1 · FIRST FALLEN',
            title: 'Crispus Attucks',
            sub: 'Self-liberated **Black and Native** sailor killed at the front',
            tone: 'blue',
          },
          {
            label: '2 · PROPAGANDA PRINT',
            title: 'Paul Revere’s Engraving',
            sub: 'Hid flying ice to paint **planned military slaughter**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: '1773 Tea Monopoly',
        date: 'May 1773',
        kicker: 'EAST INDIA COMPANY RESCUE',
        num: '18 Million lb',
        sub: 'Unsold tea in London spurred **Parliament’s Tea Act monopoly**',
        tone: 'gold',
        bullets: [
          'Cheap Company tea still forced **unconsented parliamentary tax**',
          'Port crowds tarred customs officers beneath Boston’s **Liberty Tree**',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Boston Tea Party',
        date: '16 Dec 1773',
        kicker: 'SMASHED WORTH £10,000',
        num: '342 Chests',
        sub: 'Colonists in **Mohawk disguises** dumped tea into **Boston Harbour**',
        tone: 'blue',
        actions: [
          {
            label: '1 · 1774 COERCIVE ACTS',
            title: 'Shut Boston Port',
            sub: 'Ended **Massachusetts self-rule** until tea was repaid',
            tone: 'red',
          },
          {
            label: '2 · WHEATLEY TO OCCOM',
            title: 'Exposed Patriot Hypocrisy',
            sub: 'Black poet challenged **slave-owning liberty cries**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Sparks of Crisis',
        date: '1763–1774',
        rows: [
          {
            kicker: '1 · 1763 BORDER BAN',
            title: 'Appalachian Land Frustration',
            sub: 'George III blocked westward expansion near **Indigenous homelands**',
            tone: 'blue',
          },
          {
            kicker: '2 · 1770 KING STREET',
            title: 'Redcoats Killed Five Colonists',
            sub: '**Crispus Attucks’s death** and Revere’s print inflamed thirteen towns',
            tone: 'red',
          },
          {
            kicker: '3 · 1773–74 CRACKDOWN',
            title: 'Tea Party Met Coercive Acts',
            sub: 'Closing **Boston’s port** united rival colonies against Westminster',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1774',
        cards: [
          {
            kicker: 'PRINCIPLE OVER PRICE',
            title: 'No Consent, No Parliamentary Right',
            sub: 'Colonists feared small tea duties set **unlimited tax precedent**',
            stat: 'ZERO MPs',
            tone: 'gold',
          },
          {
            kicker: 'WHO WAS LEFT OUT',
            title: 'Indigenous & Black Voices',
            sub: 'Minavavana and **Phillis Wheatley** exposed settler hypocrisy',
            stat: 'DOUBLE STANDARDS',
            tone: 'blue',
          },
          {
            kicker: 'FATAL MISCALCULATION',
            title: 'Punishment United Thirteen Rivals',
            sub: '1774 Coercive laws turned **Boston’s fight continental**',
            stat: '13 UNITED',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(3, [
      {
        label: '1. Orient: Troops Land in Boston',
        image: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg',
        caption: 'Paul Revere’s 1768 engraving of British warships landing redcoats along Boston’s Long Wharf.',
        sourceTag: 'BOSTON HARBOUR · 1768',
        sourceMeta: 'Boston Public Library · Paul Revere',
        graphicIdx: 0,
        scale: 1,
        originX: 42,
        originY: 54,
        text: 'Boston, 1763 to 1773. British warships drop anchor off Long Wharf as redcoats march into town. Why did taxes push thirteen colonies to revolt?',
      },
      {
        label: '2. Roanoke, Jamestown & 1763 Debt',
        image: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg',
        caption: 'Redcoat formations marching from Long Wharf straight into Boston’s bustling colonial streets.',
        sourceTag: 'WAR DEBT · 1763',
        sourceMeta: '£133 million debt & 10,000 troops',
        graphicIdx: 0,
        scale: 1.54,
        originX: 42,
        originY: 54,
        text: 'Small posts at Roanoke and Jamestown grew into thirteen colonies of over two million settlers. <short pause> Yet beating France in 1763 left Britain £133 million in debt, with 10,000 troops kept in North America.',
      },
      {
        label: '3. Pontiac, Minavavana & 1763 Line',
        image: '/images/first_british_empire/royal_proclamation_1763.jpg',
        caption: 'King George III’s October 1763 Royal Proclamation broadside forbidding colonial settlement west of the Appalachians.',
        sourceTag: 'PROCLAMATION · OCT 1763',
        sourceMeta: 'The National Archives · Kew',
        midImage: '/images/first_british_empire/maps/fbe_map_l4_thirteen_colonies_revolution_1763_1783.svg',
        midSourceTag: 'NORTH AMERICA · 1763–1783',
        midSourceMeta: 'Appalachian border & Indigenous land',
        midCaption: 'GIS map contrasting the thirteen eastern colonies with protected Indigenous nations west of the 1763 line.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 32,
        text: 'Odawa leader Pontiac and Ojibwe chief Minavavana warned Britain it held no claim to native lands. <short pause> To halt costly wars, George III barred settlers west of the Appalachians. Colonists forced to house troops felt furious.',
      },
      {
        label: '4. Stamp Act & Boycott Repeal',
        image: '/images/stamp_act_skull_1765.jpg',
        caption: '1765 colonial woodcut replacing the official tax mark with a skull-and-crossbones.',
        sourceTag: 'STAMP ACT · 1765',
        sourceMeta: 'Library of Congress woodcut',
        midImage: '/images/first_british_empire/stamp_act_repeal_teapot_1766.jpg',
        midSourceTag: 'REPEAL TEAPOT · 1766',
        midSourceMeta: 'Peabody Essex Museum',
        midCaption: '1766 English creamware teapot celebrating Parliament’s repeal of the Stamp Act.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 38,
        originY: 44,
        text: 'Britain’s 1765 Stamp Act taxed legal papers, news sheets, and playing cards. <short pause> Having zero MPs in London, settlers slammed tax without a vote. Trade boycotts hurt British firms until MPs dropped the tax in 1766.',
      },
      {
        label: '5. Blood on King Street (1770)',
        image: '/images/ks3_fbe/fbe_l4_b2_crispus_attucks_boston_massacre_1770.jpg',
        caption: '1856 print centering Crispus Attucks falling at the front during the 5 March 1770 Boston Massacre.',
        sourceTag: 'BOSTON · 5 MARCH 1770',
        sourceMeta: 'US National Archives (NARA)',
        midImage: '/images/boston_massacre.jpg',
        midSourceTag: 'REVERE PRINT · 1770',
        midSourceMeta: 'Propaganda omitted thrown ice',
        midCaption: 'Paul Revere’s famous 1770 print showing disciplined British troops firing into an unarmed crowd.',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 54,
        text: 'Ice, snowballs, and shells flew at British guards on King Street in Boston on 5 March 1770. <short pause> Panicked troops fired, killing five led by Black and Native sailor Crispus Attucks. Paul Revere’s print soon stoked deep anger.',
      },
      {
        label: '6. 18m Pounds of Unsold Tea',
        image: '/images/ks3_fbe/fbe_l4_b3_bostonians_paying_exciseman_tea_1774.jpg',
        caption: '1774 satirical print of Boston protestors tarring a tax collector beneath the Liberty Tree.',
        sourceTag: 'TEA ACT CRISIS · 1773',
        sourceMeta: 'Metropolitan Museum of Art · CC0',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 55,
        originY: 58,
        text: 'By May 1773, 18 million pounds of East India Company tea sat unsold in London stores. <short pause> Parliament’s Tea Act gave the Company sole sales rights. Settlers spotted a tax trap and attacked tax men under Boston’s Liberty Tree.',
      },
      {
        label: '7. Boston Tea Party & Wheatley’s Critique',
        image: '/images/boston_tea_party.jpg',
        caption: 'Lithograph of colonists disguised in Mohawk blankets throwing 342 tea chests into Boston Harbour.',
        sourceTag: '16 DECEMBER 1773',
        sourceMeta: '342 chests · Library of Congress',
        midImage: '/images/first_british_empire/able_doctor_cartoon_1774.jpg',
        midSourceTag: 'COERCIVE ACTS · MAY 1774',
        midSourceMeta: 'London Magazine cartoon',
        midCaption: 'May 1774 British cartoon showing Lord North forcing bitter tea down America’s throat.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.14,
        originX: 74,
        originY: 56,
        text: 'On 16 December 1773, men dressed in Mohawk blankets dumped 342 tea chests worth £10,000 into Boston Bay. <short pause> Harsh 1774 British laws shut Boston’s port. Meanwhile poet Phillis Wheatley wrote to Samson Occom calling out slave-holding hypocrisy.',
      },
      {
        label: '8. Three Sparks of Colonial Revolt',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_4_thirteen_colonies.svg',
        caption: 'Atlas mapping Boston’s resistance, Stamp Act boycotts, and Indigenous lands west of the 1763 boundary.',
        sourceTag: 'ATLAS · 1763–1773',
        sourceMeta: 'Land, blood & tea crises',
        compareImages: [
          {
            src: '/images/first_british_empire/royal_proclamation_1763.jpg',
            label: '1763 BORDER',
            sub: 'Westward land claims halted',
            tone: 'blue',
          },
          {
            src: '/images/boston_massacre.jpg',
            label: '1770 BOSTON',
            sub: 'Five dead, propaganda flared',
            tone: 'red',
          },
          {
            src: '/images/boston_tea_party.jpg',
            label: '1773 TEA PARTY',
            sub: '342 chests dumped in harbour',
            tone: 'gold',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Trace three sparks that broke British rule. <short pause> The 1763 border blocked western land grabs. Boston’s 1770 shootings turned tax rows deadly. Then dumping 342 chests brought crackdowns uniting thirteen rivals.',
      },
      {
        label: '9. Pull Back: Consent Over Cost',
        image: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg',
        caption: 'Harsh military policing turned local Boston tax protests into continent-wide resistance.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'No taxation without representation',
        graphicIdx: 6,
        scale: 1,
        originX: 42,
        originY: 54,
        isPullBack: true,
        text: 'Tea taxes stayed low, yet colonists feared unchecked MPs could tax towns and trade without voters’ consent. <short pause> Harsh crackdowns turned local Massachusetts anger into shared defiance.',
      },
      {
        label: '10. Verdict: On the Brink of War',
        image: '/images/upgraded/ks3-early/fbe_l4_banner_revere_boston_landing_1768.jpg',
        caption: 'Closing Boston’s port backfired by forging solidarity across thirteen rival colonies by 1774.',
        sourceTag: 'VERDICT · TO LEXINGTON',
        sourceMeta: 'Thirteen colonies unite · 1774',
        graphicIdx: 6,
        scale: 1,
        originX: 42,
        originY: 54,
        isPullBack: true,
        text: 'London hoped closing Boston’s port would scare twelve other colonies into silence. Instead, all thirteen closed ranks for war. <short pause> Next, gunfire at Lexington and French fleets end Britain’s first empire.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did King George III’s Proclamation Line of 1763 anger American colonists?',
        opts: [
          'It banned white settlement west of the Appalachian Mountains to avoid wars with Indigenous nations',
          'It forced every Massachusetts family to buy £10,000 of East India Company tea',
          'It handed Boston Harbour back to the French Navy',
        ],
        ans: 0,
        fb: 'To limit border war costs after 1763, Britain barred settlers from crossing the Appalachians onto Pontiac and Minavavana’s Indigenous homelands.',
      },
      {
        q: '2. How did Paul Revere’s 1770 engraving shape colonial views of the Boston Massacre?',
        opts: [
          'It praised Crispus Attucks for defending British customs houses',
          'It removed flying ice and snowballs to present British troops firing on a calm, defenceless crowd',
          'It urged colonists to elect twelve American MPs to Westminster',
        ],
        ans: 1,
        fb: 'Revere’s dramatic propaganda print simplified a chaotic street clash into an image of cold-blooded tyranny, spreading outrage across the colonies.',
      },
      {
        q: '3. What did Phillis Wheatley’s February 1774 letter to Samson Occom highlight?',
        opts: [
          'That the East India Company owed money to Boston tea merchants',
          'That the Stamp Act had never been repealed by Parliament',
          'The contradiction of slave-owning Patriots crying out for liberty while enslaving Black people',
        ],
        ans: 2,
        fb: 'Writing two months after the Boston Tea Party, Wheatley exposed the hypocrisy of demanding freedom from Britain while upholding chattel slavery.',
      },
    ],
  },

  // =========================================================================
  // PART 2 (CAST B: lIdx 4..6) — Revolution, Haiti & Emancipation
  // =========================================================================

  // LESSON 5: The American Revolution, 1776 Declaration & The Black Loyalists (1775–1783)
  {
    lessonId: 'lesson_5',
    num: '05',
    shortTitle: 'Revolution & Black Loyalists',
    label: 'The American Revolution, 1776 Declaration & The Black Loyalists (1775–1783)',
    takeaway: 'French intervention and Yorktown won United States independence in 1783 while 41 Declaration signers held slaves and 3,000 Black Loyalists evacuated via the Book of Negroes.',
    cover: {
      title: 'How Did America Win Freedom While Slavery Survived?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'How did the American Revolution win independence while leaving slavery intact?',
      hookSub: 'Lexington gunfire, Dunmore’s freedom offer, Jefferson’s 1776 paradox, Saratoga, Yorktown, and the 1783 Book of Negroes.',
      sourceLabel: 'Key Evidence',
      provenance: 'Washington Crossing the Delaware, Emanuel Leutze · 1851 (with Black sailor Prince Whipple pulling the lead oar)',
      image: '/images/upgraded/ks3-early/fbe_l5_banner_washington_crossing_delaware.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: 'War & Freedom Offer',
        date: '1775',
        top: {
          kicker: '19 APRIL 1775 · MASSACHUSETTS',
          title: 'Lexington & Concord Sparks War',
          sub: 'Redcoats marched on **rebel weapon stores** before dawn',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'NOVEMBER 1775 · VIRGINIA',
          title: 'Lord Dunmore Freed Rebel Slaves',
          sub: 'Thousands escaped masters to **fight for Britain**',
          tone: 'gold',
        },
      },
      {
        type: 'clash',
        badge: 'Paradox of 1776',
        date: 'July 1776',
        top: {
          kicker: 'THOMAS PAINE & JEFFERSON',
          num: 'All Men Equal',
          sub: '**Common Sense** and **4 July Declaration** rejected King George III',
          tone: 'blue',
        },
        pill: 'YET',
        bottom: {
          kicker: 'CHATTEL REALITY',
          title: '41 of 56 Signers Owned Slaves',
          sub: '**Robert Hemings** served Jefferson as **500,000** stayed unfree',
          tone: 'red',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Global Turning Point',
        date: '1776–1778',
        kicker: 'SARATOGA & ALLIANCES',
        num: 'France Entered',
        sub: '**Burgoyne’s 1777 surrender** turned a colonial rebellion into global war',
        tone: 'gold',
        actions: [
          {
            label: '1 · INDIGENOUS DIPLOMACY',
            title: 'Thayendanegea Backed Crown',
            sub: 'Mohawk alliance fought to shield **ancestral homelands**',
            tone: 'blue',
          },
          {
            label: '2 · CARIBBEAN PRIORITY',
            title: 'Britain Guarded Sugar Islands',
            sub: 'Diverted Royal Navy warships away from **mainland ports**',
            tone: 'gold',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Yorktown & Peace',
        date: '1781–1783',
        kicker: 'CHESAPEAKE SEA BLOCKADE',
        num: '8,000 Redcoats',
        sub: 'Lord **Cornwallis** surrendered at **Yorktown** on **19 October 1781**',
        tone: 'red',
        bullets: [
          'French Admiral **de Grasse** blocked sea escape with **24 warships**',
          '**Treaty of Paris (1783)** recognised the independent United States',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Black Loyalist Exodus',
        date: '1783–1792',
        kicker: 'NAMED IN THE BOOK OF NEGROES',
        num: '3,000 Evacuated',
        sub: '**Sir Guy Carleton** honoured British wartime freedom promises',
        tone: 'green',
        actions: [
          {
            label: '1 · BOSTON KING & SQUASH',
            title: 'Sailed to Nova Scotia',
            sub: 'Escaped masters including **George Washington’s** own estate',
            tone: 'blue',
          },
          {
            label: '2 · THOMAS PETERS (1792)',
            title: '1,196 Founded Freetown',
            sub: 'Sailed on to **Sierra Leone** after Canadian land promises broke',
            tone: 'green',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'Why Independence Happened',
        date: '1775–1783',
        rows: [
          {
            kicker: '1 · WAR OVER SLAVERY',
            title: 'Dunmore Alarmed Planters',
            sub: 'Freedom offers pushed southern owners toward **full breakaway**',
            tone: 'gold',
          },
          {
            kicker: '2 · FRENCH FLEETS (1778–81)',
            title: 'Saratoga Brought Allies',
            sub: 'Admiral **de Grasse** trapped **8,000 troops** at Yorktown',
            tone: 'blue',
          },
          {
            kicker: '3 · BOOK OF NEGROES (1783)',
            title: '3,000 Claimed Freedom Papers',
            sub: 'Lists named **Boston King** and **Deborah Squash** bound for freedom',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1783',
        cards: [
          {
            kicker: 'GLOBAL WAR WON',
            title: 'France & Spain Broke Britain',
            sub: 'Britain saved **Caribbean sugar** over thirteen mainland colonies',
            stat: '19 OCT 1781',
            tone: 'blue',
          },
          {
            kicker: 'UNFINISHED PROMISE',
            title: 'Half a Million Stayed Enslaved',
            sub: 'Liberty excluded **Black workers and Indigenous nations**',
            stat: '41 OF 56',
            tone: 'red',
          },
          {
            kicker: 'ATLANTIC REBUILD',
            title: 'First Empire Pivoted East',
            sub: 'Black Loyalists built **Freetown**; Britain looked toward India',
            stat: '3,000 FREE',
            tone: 'gold',
          },
        ],
      },
    ],
    beats: makeBeats(4, [
      {
        label: '1. Orient: Crossing the Delaware',
        image: '/images/upgraded/ks3-early/fbe_l5_banner_washington_crossing_delaware.jpg',
        caption: 'Emanuel Leutze’s painting of Washington’s 1776 river crossing with Black mariner Prince Whipple rowing front left.',
        sourceTag: 'AMERICAN REVOLUTION · 1775–83',
        sourceMeta: 'Metropolitan Museum of Art · CC0',
        graphicIdx: 0,
        scale: 1,
        originX: 40,
        originY: 46,
        text: 'North America, 1775 to 1783. Boats cut through river ice, rowed by crews including Black sailor Prince Whipple. How did rebels win freedom while slavery lived on?',
      },
      {
        label: '2. Lexington & Concord (1775)',
        image: '/images/upgraded/ks3-early/fbe_l5_banner_washington_crossing_delaware.jpg',
        caption: 'Winter campaign boats crossing ice floes during the desperate early years of the American War.',
        sourceTag: 'LEXINGTON · 19 APRIL 1775',
        sourceMeta: 'Massachusetts militias clash',
        graphicIdx: 0,
        scale: 1.56,
        originX: 40,
        originY: 46,
        text: 'War began before dawn on 19 April 1775. Redcoats marched out from Boston toward arms stores at Lexington and Concord. <short pause> One sudden shot turned tax rows into open war against the King.',
      },
      {
        label: '3. Lord Dunmore’s Freedom Offer',
        image: '/images/battle_of_lexington_1775.jpg',
        caption: 'Amos Doolittle’s 1775 engraving of British redcoats firing across Lexington Green.',
        sourceTag: 'LEXINGTON GREEN · 1775',
        sourceMeta: 'Library of Congress · Doolittle',
        midImage: '/images/ks3_fbe/fbe_l5_s0_dunmore_proclamation_1775.jpg',
        midSourceTag: 'DUNMORE OFFER · NOV 1775',
        midSourceMeta: 'Freedom to enslaved rebels’ workers',
        midCaption: 'Governor Lord Dunmore’s November 1775 broadside freeing enslaved people who fought for Britain.',
        graphicIdx: 0,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 54,
        text: 'Town fighters chased redcoats back to Boston, yet Britain soon opened a new front in Virginia. <short pause> In late 1775, Lord Dunmore offered freedom to enslaved people fleeing rebel owners. That threat drove southern planters to break away.',
      },
      {
        label: '4. 1776 Declaration & Its Paradox',
        image: '/images/ks3_fbe/fbe_l5_s1_thomas_paine_common_sense_1776.jpg',
        caption: '1776 Philadelphia title page of Thomas Paine’s bestselling pamphlet Common Sense.',
        sourceTag: 'COMMON SENSE · JAN 1776',
        sourceMeta: 'Library of Congress',
        midImage: '/images/declaration_of_independence.jpg',
        midSourceTag: 'DECLARATION · 4 JULY 1776',
        midSourceMeta: '41 of 56 signers held slaves',
        midCaption: 'John Trumbull’s painting of the draft Declaration presented inside Congress in Philadelphia.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 36,
        text: 'Thomas Paine’s 1776 book Common Sense urged colonists to reject kings for good. <short pause> While teen slave Robert Hemings served him, Thomas Jefferson wrote that all men are equal. Yet 41 of 56 signers held slaves, keeping 500,000 in chains.',
      },
      {
        label: '5. Saratoga, Mohawks & France',
        image: '/images/ks3_fbe/fbe_l5_b2_surrender_of_burgoyne_saratoga_1777.jpg',
        caption: 'John Trumbull’s canvas depicting General Burgoyne’s British army surrendering at Saratoga in October 1777.',
        sourceTag: 'SARATOGA · OCT 1777',
        sourceMeta: 'US Capitol Rotunda',
        midImage: '/images/first_british_empire/museum_05_continental_currency_1776.jpg',
        midSourceTag: 'CONTINENTAL NOTE · 1776',
        midSourceMeta: '13 linked colonies currency',
        midCaption: '1776 Philadelphia half-dollar paper note linking thirteen rebel states around "WE ARE ONE".',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 46,
        originY: 54,
        text: 'Mohawk chief Thayendanegea backed King George III to shield native homelands from land-hungry settlers. <short pause> After rebels trapped General Burgoyne at Saratoga in 1777, France and Spain joined the war. Britain then pulled ships south to guard Caribbean sugar.',
      },
      {
        label: '6. Siege of Yorktown (1781)',
        image: '/images/surrender_of_cornwallis_1781.jpg',
        caption: 'Surrender of Lord Cornwallis’s British army at Yorktown, Virginia on 19 October 1781.',
        sourceTag: 'YORKTOWN · 19 OCT 1781',
        sourceMeta: '8,000 redcoats surrender',
        midImage: '/images/first_british_empire/treaty_of_paris_signatures_1783.jpg',
        midSourceTag: 'TREATY OF PARIS · 1783',
        midSourceMeta: 'Red wax seals recognise USA',
        midCaption: 'Final signature page of the September 1783 Treaty of Paris bearing Hartley, Adams, Franklin, and Jay’s seals.',
        graphicIdx: 3,
        scale: 1.24,
        driftScale: 1.14,
        originX: 48,
        originY: 54,
        text: 'Pinned down at Yorktown in autumn 1781, Lord Cornwallis lost sea rescue. Admiral de Grasse’s 24 French warships blocked Chesapeake Bay. <short pause> Cornwallis gave up 8,000 redcoats on 19 October 1781, leading to 1783’s Treaty of Paris.',
      },
      {
        label: '7. 1783 Book of Negroes & Freetown',
        image: '/images/first_british_empire/book_of_negroes_inspection_1783.png',
        caption: '1783 New York evacuation certificate signed under Sir Guy Carleton’s order for Black Loyalist Cato Ramsay.',
        sourceTag: 'BOOK OF NEGROES · 1783',
        sourceMeta: 'The National Archives · Kew',
        midImage: '/images/ks3_fbe/fbe_l5_b4_black_loyalist_shelburne_nova_scotia_1788.jpg',
        midSourceTag: 'NOVA SCOTIA · 1788',
        midSourceMeta: 'Black wood cutter at Shelburne',
        midCaption: '1788 watercolour of a free Black Loyalist woodcutter working in Shelburne, Nova Scotia.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 50,
        text: 'When George Washington asked for escaped slaves back, British commander Sir Guy Carleton refused to break wartime deals. <short pause> Clerks wrote 3,000 free names, like Boston King and Deborah Squash, in the 1783 Book of Negroes. Later Thomas Peters led 1,196 to Freetown.',
      },
      {
        label: '8. Revolution & Black Exodus Atlas',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_5_revolution_loyalists.svg',
        caption: 'Atlas tracing Yorktown’s surrender and Black Loyalist voyages from New York to Nova Scotia, London, and Sierra Leone.',
        sourceTag: 'ATLAS · 1775–1792',
        sourceMeta: 'Independence & Black Loyalist journeys',
        compareImages: [
          {
            src: '/images/ks3_fbe/fbe_l5_s0_dunmore_proclamation_1775.jpg',
            label: '1775 PROCLAMATION',
            sub: 'Freedom to enslaved rebels’ workers',
            tone: 'gold',
          },
          {
            src: '/images/surrender_of_cornwallis_1781.jpg',
            label: '1781 YORKTOWN',
            sub: '8,000 redcoats surrendered',
            tone: 'red',
          },
          {
            src: '/images/first_british_empire/book_of_negroes_inspection_1783.png',
            label: '1783 EVACUATION',
            sub: '3,000 named Black Loyalists',
            tone: 'green',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh three turning points from 1775 to 1783. <short pause> Dunmore’s offer turned slavery into a wartime shield. French fleets sealed Yorktown. And 3,000 Black Loyalists carried hard-won freedom papers across the sea.',
      },
      {
        label: '9. Pull Back: End of the First Empire',
        image: '/images/upgraded/ks3-early/fbe_l5_banner_washington_crossing_delaware.jpg',
        caption: 'Losing the Thirteen Colonies pushed Britain toward India while leaving American slavery intact.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'First Empire lost · 1783',
        graphicIdx: 6,
        scale: 1,
        originX: 40,
        originY: 46,
        isPullBack: true,
        text: 'Losing thirteen colonies ended Britain’s First Empire, yet London still prized sugar islands and Indian taxes far more. <short pause> Meanwhile free America left native nations exposed and half a million Black people unfree.',
      },
      {
        label: '10. Verdict: To Haiti & 1807',
        image: '/images/upgraded/ks3-early/fbe_l5_banner_washington_crossing_delaware.jpg',
        caption: 'Black Loyalists built Freetown in Sierra Leone while new battles for freedom flared across the Caribbean.',
        sourceTag: 'VERDICT · TO SAINT-DOMINGUE',
        sourceMeta: 'Black Loyalists & Atlantic shift',
        graphicIdx: 6,
        scale: 1,
        originX: 40,
        originY: 46,
        isPullBack: true,
        text: 'For Boston King, Deborah Squash, and 3,000 Black Loyalists, crossing lines saved lives before winter pushed voyages to Sierra Leone. <short pause> Next, Haitian fighters and home boycotts smash Britain’s slave trade in 1807.',
      },
    ]),
    quickCheck: [
      {
        q: '1. Why did France entering the war in 1778 help American Patriots trap Britain at Yorktown?',
        opts: [
          'French warships blocked Chesapeake Bay and forced Britain to pull ships south to guard Caribbean sugar islands',
          'France bought all 342 tea chests from Massachusetts ports',
          'French generals ordered Lord Dunmore to surrender Boston in 1775',
        ],
        ans: 0,
        fb: 'Britain valued Caribbean sugar wealth above mainland America, while French Admiral de Grasse’s 24 warships sealed Lord Cornwallis’s sea escape at Yorktown.',
      },
      {
        q: '2. Why was the 1776 Declaration of Independence praised yet criticised as hypocritical?',
        opts: [
          'It refused to grant voting rights to New York merchants',
          'It claimed all men are created equal even though 41 of its 56 signers enslaved people',
          'It secretly invited King George III to stay ruler of Virginia',
        ],
        ans: 1,
        fb: 'While Thomas Jefferson proclaimed universal human equality, an enslaved teenager named Robert Hemings served him and half a million Black people stayed unfree.',
      },
      {
        q: '3. What was recorded inside the 1783 Book of Negroes at New York Harbour?',
        opts: [
          'A list of 8,000 British cannons surrendered by Lord Cornwallis',
          'Tax records collected by Robert Clive across Bengal',
          'Names and descriptions of 3,000 free Black Loyalists evacuated by Britain to Nova Scotia and beyond',
        ],
        ans: 2,
        fb: 'Refusing George Washington’s demands to return escaped captives, Sir Guy Carleton’s clerks registered 3,000 Black Loyalists including Boston King and Deborah Squash.',
      },
    ],
  },

  // LESSON 6: The Haitian Revolution & The 1807 Abolition Act (1787–1807)
  {
    lessonId: 'lesson_6',
    num: '06',
    shortTitle: 'Haiti & 1807 Abolition Act',
    label: 'The Haitian Revolution & The 1807 Abolition Act (1787–1807)',
    takeaway: 'Clarkson’s evidence, Equiano and women’s 300,000-home sugar boycott, and Toussaint Louverture’s Haitian victory combined to force the March 1807 trade ban.',
    cover: {
      title: 'Was 1807 Won in Westminster, British Homes, or Haiti?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Was the 1807 Abolition Act won in Westminster, British homes, or revolutionary Haiti?',
      hookSub: 'Clarkson’s 35,000 miles, 300,000 sugar-boycott homes, Toussaint Louverture’s free Haiti, and 25 March 1807.',
      sourceLabel: 'Key Evidence',
      provenance: 'Campaign scene in Saint-Domingue beneath Caribbean mountain peaks, January Suchodolski · c. 1845',
      image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
    },
    graphics: [
      {
        type: 'pair',
        badge: '1787 Print Shop',
        date: '22 May 1787',
        top: {
          kicker: 'TWELVE FOUNDERS IN LONDON',
          title: 'Sharp & Clarkson Launched Committee',
          sub: 'Aimed to outlaw **British slave ships** through public evidence',
          tone: 'blue',
        },
        connector: '→',
        bottom: {
          kicker: 'DOCKSIDE INVESTIGATION',
          title: 'Built Moral & Economic Case',
          sub: 'Gathered **iron shackles**, ship plans, and witness crews',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Proof & Propaganda',
        date: '1787–1788',
        kicker: 'CLARKSON RIDES BRITAIN',
        num: '35,000 Miles',
        sub: '**Thomas Clarkson** measured Bristol and Liverpool holds to stun voters',
        tone: 'gold',
        actions: [
          {
            label: '1 · BROOKES POSTER (1788)',
            title: '8,000 Prints, 454 Captives',
            sub: 'Diagram exposed **cramped decks** across Britain',
            tone: 'red',
          },
          {
            label: '2 · WEDGWOOD MEDALLION',
            title: '“Am I Not a Man?”',
            sub: 'Ceramic cameo turned abolition into **mass wearable protest**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Homes & Black Voices',
        date: '1789–1792',
        kicker: 'BOYCOTTING HOUSEHOLDS',
        num: '300,000',
        sub: '**Sons of Africa** and women’s boycotts hit slave sugar sales hard',
        tone: 'gold',
        bullets: [
          '**Equiano (1789)** and **Cugoano** gave lived African witness on tour',
          'Voters sent **519 petitions** in 1792; bought **free-grown East India sugar**',
        ],
      },
      {
        type: 'hero_actions',
        badge: 'Saint-Domingue Rising',
        date: '1791–1794',
        kicker: 'BLACK CARIBBEAN REVOLUTION',
        num: '1,000+ Estates',
        sub: 'Half a million enslaved workers rose on **22 August 1791**',
        tone: 'green',
        actions: [
          {
            label: '1 · TOUSSAINT LOUVERTURE',
            title: 'Trained Disciplined Armies',
            sub: 'Turned freed fighters into **undefeated mountain regiments**',
            tone: 'green',
          },
          {
            label: '2 · 4 FEBRUARY 1794',
            title: 'Forced French Abolition',
            sub: 'Paris abolished slavery across **every French colony**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'clash',
        badge: 'Britain Routed & Free Haiti',
        date: '1793–1804',
        top: {
          kicker: 'PITT’S CARIBBEAN INVASION',
          num: '40,000 Lost',
          sub: '**Louverture’s army** and yellow fever defeated Britain by **1798**',
          tone: 'red',
        },
        pill: 'THEN',
        bottom: {
          kicker: '1 JANUARY 1804 · DESSALINES',
          title: 'Republic of Free Haiti Born',
          sub: 'Crushed **Napoleon’s 1802 fleet**, terrifying British slave owners',
          tone: 'green',
        },
      },
      {
        type: 'hero_bullets',
        badge: '1807 Trade Ban',
        date: '25 Mar 1807',
        kicker: 'STILL ENSLAVED IN WEST INDIES',
        num: '700,000',
        sub: 'Wilberforce won the **1807 trade ban**, yet bondage survived on estates',
        tone: 'blue',
        bullets: [
          'West India Lobby had blocked **Wilberforce eleven times**',
          'Haiti fear plus **James Stephen’s 1806 law** finally passed **1807 Act**',
        ],
      },
      {
        type: 'strip3',
        badge: 'Three Engines Behind 1807',
        date: '1787–1807',
        rows: [
          {
            kicker: '1 · BRITISH HOMES & VOICES',
            title: 'Equiano, Clarkson & 300k Boycott',
            sub: 'Books, **Brookes posters**, and sugar boycotts shifted public conscience',
            tone: 'gold',
          },
          {
            kicker: '2 · HAITI’S REVOLUTION',
            title: 'Louverture & Dessalines Triumphed',
            sub: 'Cost Britain **40,000 soldiers** and sparked Caribbean planter fear',
            tone: 'green',
          },
          {
            kicker: '3 · PARLIAMENTARY STRATEGY',
            title: 'Wilberforce & Stephen Won 1807',
            sub: 'Outlawed **British slave ships** yet left **700,000 enslaved**',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '25 Mar 1807',
        cards: [
          {
            kicker: 'GRASSROOTS & PRINT',
            title: 'Britain’s Conscience Awakened',
            sub: '300,000 homes and **Sons of Africa** broke apathy',
            stat: '519 PETITIONS',
            tone: 'gold',
          },
          {
            kicker: 'MILITARY PROOF',
            title: 'Haiti Terrified Slave Empires',
            sub: 'Self-freed armies beat **Britain and France** cleanly',
            stat: '1 JAN 1804',
            tone: 'green',
          },
          {
            kicker: 'HALFWAY VICTORY',
            title: 'Ships Banned, Plantations Unbroken',
            sub: '700,000 people stayed in **colonial bondage after 1807**',
            stat: '700,000 LEFT',
            tone: 'red',
          },
        ],
      },
    ],
    beats: makeBeats(5, [
      {
        label: '1. Orient: Revolution & Parliament',
        image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
        caption: 'Painting of armed conflict across Saint-Domingue beneath towering Caribbean mountain peaks.',
        sourceTag: 'BRITAIN & HAITI · 1787–1807',
        sourceMeta: 'National Museum in Warsaw',
        graphicIdx: 0,
        scale: 1,
        originX: 58,
        originY: 60,
        text: 'London and Saint-Domingue, 1787 to 1807. Island hills echo with gunfire as British homes join mass protest. Was 1807 won in Parliament, kitchens, or Haiti?',
      },
      {
        label: '2. 1787 Quaker Print Shop',
        image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
        caption: 'Caribbean terrain where enslaved revolts soon collided with European armies and London politics.',
        sourceTag: 'LONDON COMMITTEE · MAY 1787',
        sourceMeta: 'Sharp & Clarkson launch campaign',
        graphicIdx: 0,
        scale: 1.52,
        originX: 58,
        originY: 60,
        text: 'On 22 May 1787, twelve men met in a London Quaker print shop to ban British slave ships. <short pause> Led by Granville Sharp and Thomas Clarkson, they built a vast movement using hard facts, posters, and moral shock.',
      },
      {
        label: '3. Clarkson’s 35,000 Miles & Brookes Plan',
        image: '/images/brookes_slave_ship.jpg',
        caption: '1788 architectural stowage diagram of the Liverpool slave ship Brookes packing 454 African captives.',
        sourceTag: 'BROOKES PLAN · 1788',
        sourceMeta: '8,000 posters · Library of Congress',
        midImage: '/images/ks3_fbe/fbe_l2_s4_wedgwood_am_i_not_a_man_medallion_1787.jpg',
        midSourceTag: 'WEDGWOOD BADGE · 1787',
        midSourceMeta: 'MFA Boston · CC0 ceramic medallion',
        midCaption: 'Josiah Wedgwood’s 1787 jasperware badge reading "AM I NOT A MAN AND A BROTHER?".',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Clarkson rode 35,000 miles to gather shackles, sailor tales, and African spices at Bristol and Liverpool. <short pause> Campaigners printed 8,000 copies of the packed slave ship Brookes. Josiah Wedgwood made clay pins asking if captives were not brothers.',
      },
      {
        label: '4. Equiano & 300k Sugar Boycott',
        image: '/images/ks3_fbe/fbe_l6_b2_gillray_sugar_boycott_1792.jpg',
        caption: 'James Gillray’s 1792 cartoon mocking King George III’s family joining Britain’s slave-sugar boycott.',
        sourceTag: 'SUGAR BOYCOTT · 1792',
        sourceMeta: '300,000 homes · British Museum',
        midImage: '/images/first_british_empire/museum_06_east_india_sugar_bowl_bm.jpg',
        midSourceTag: 'BOYCOTT SUGAR BOWL · c. 1820',
        midSourceMeta: 'British Museum cobalt glass bowl',
        midCaption: 'Blue glass sugar bowl inscribed "EAST INDIA SUGAR not made by SLAVES".',
        graphicIdx: 2,
        scale: 1.24,
        driftScale: 1.14,
        originX: 52,
        originY: 52,
        text: 'Freed Sons of Africa authors Olaudah Equiano and Ottobah Cugoano spoke across Britain about Middle Passage crimes. <short pause> When MPs blocked a ban in 1791, women led 300,000 homes in a Sugar Boycott. Families swapped to free sugar and signed 519 petitions.',
      },
      {
        label: '5. Saint-Domingue & Louverture (1791)',
        image: '/images/ks3_fbe/fbe_l6_b3_toussaint_louverture_equestrian.jpg',
        caption: 'Equestrian engraving of General Toussaint Louverture pointing his army forward across Saint-Domingue.',
        sourceTag: 'LOUVERTURE · 1791–1794',
        sourceMeta: 'Bibliothèque nationale de France',
        midImage: '/images/age_of_revolutions/l02_b5_abolition_decree_1794.jpg',
        midSourceTag: 'ABOLITION DECREE · FEB 1794',
        midSourceMeta: 'France frees all colonial captives',
        midCaption: 'Official 4 February 1794 French National Convention decree abolishing slavery in all colonies.',
        graphicIdx: 3,
        scale: 1.2,
        driftScale: 1.13,
        originX: 50,
        originY: 42,
        text: 'Meanwhile on 22 August 1791, half a million enslaved workers in Saint-Domingue rose up and burned over 1,000 estates. <short pause> Freed general Toussaint Louverture built trained armies. That pushed France to abolish slavery across all French colonies on 4 February 1794.',
      },
      {
        label: '6. Britain Routed & Haiti Born (1804)',
        image: '/images/ks3_fbe/fbe_l6_card_saint_domingue_1802.jpg',
        caption: 'French engraving showing colonial troops driven back out of Saint-Domingue by Black revolutionary forces.',
        sourceTag: 'FREE HAITI · 1 JAN 1804',
        sourceMeta: '40,000 British casualties · BnF',
        midImage: '/images/ks3_fbe/fbe_l6_s3_map_saint_domingue_loc.jpg',
        midSourceTag: 'SAINT-DOMINGUE · 1764 MAP',
        midSourceMeta: 'Library of Congress',
        midCaption: '1764 French map of Saint-Domingue, Europe’s richest sugar colony before Haitian independence.',
        graphicIdx: 4,
        scale: 1.24,
        driftScale: 1.14,
        originX: 50,
        originY: 54,
        text: 'Britain invaded in 1793 to seize rich sugar ports, yet Louverture and yellow fever cost Britain 40,000 soldiers. <short pause> When Napoleon sent troops back in 1802, Jean-Jacques Dessalines crushed French forces. Free Haiti was born on 1 January 1804.',
      },
      {
        label: '7. Wilberforce & 25 March 1807',
        image: '/images/ks3_fbe/fbe_l6_s4_abolition_commemorative_1807.jpg',
        caption: '1807 engraving celebrating the Slave Trade Abolition Act with Britannia trampling chains beside Wilberforce.',
        sourceTag: 'ABOLITION ACT · 25 MAR 1807',
        sourceMeta: 'Wikimedia Commons · 1807 print',
        midImage: '/images/first_british_empire/museum_03_georgian_sugar_tongs_lacma.jpg',
        midSourceTag: 'SUGAR TONGS · LACMA',
        midSourceMeta: 'Georgian tea-table luxury',
        midCaption: 'Georgian silver sugar tongs used in British parlours to break Caribbean cane sugar cones.',
        graphicIdx: 5,
        scale: 1.24,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'Rich sugar-planter MPs had blocked Yorkshire MP William Wilberforce eleven times in votes. <short pause> Yet fear of Haitian-style revolts and James Stephen’s wartime ship rule passed the 1807 Abolition Act on 25 March. Still, 700,000 people stayed trapped on estates.',
      },
      {
        label: '8. Three Forces Across the Atlantic',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_6_haiti_1807.svg',
        caption: 'Transatlantic atlas linking British dockside research and 300,000 boycotting homes to Haiti’s 1804 independence.',
        sourceTag: 'ATLAS · 1787–1807',
        sourceMeta: 'Britain & Haiti together',
        compareImages: [
          {
            src: '/images/ks3_fbe/fbe_l6_b2_gillray_sugar_boycott_1792.jpg',
            label: '300,000 HOMES',
            sub: 'Women & Equiano’s sugar boycott',
            tone: 'gold',
          },
          {
            src: '/images/ks3_fbe/fbe_l6_b3_toussaint_louverture_equestrian.jpg',
            label: 'HAITIAN ARMIES',
            sub: 'Beat Britain & France by 1804',
            tone: 'green',
          },
          {
            src: '/images/ks3_fbe/fbe_l6_s4_abolition_commemorative_1807.jpg',
            label: '25 MARCH 1807',
            sub: 'Westminster banned British ships',
            tone: 'blue',
          },
        ],
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh three forces behind the 1807 Act. <short pause> Equiano, Clarkson, and 300,000 boycotting homes turned families against slave sugar. Louverture built free Haiti. And Wilberforce turned fear and reform votes into law.',
      },
      {
        label: '9. Pull Back: Pressure Collided',
        image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
        caption: 'Haitian military triumphs and British grassroots boycotts combined to break the West India Lobby.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Trade banned, bondage intact',
        graphicIdx: 7,
        scale: 1,
        originX: 58,
        originY: 60,
        isPullBack: true,
        text: 'MPs acted in 1807 only when home boycotts and 519 petitions met Black army triumphs in Haiti. <short pause> Yet banning British slave ships did not unlock one estate gate.',
      },
      {
        label: '10. Verdict: 700,000 Still Unfree',
        image: '/images/ks3_fbe/fbe_l6_banner_san_domingo_battle.jpg',
        caption: 'Over 700,000 enslaved people remained trapped under estate whips after 1807.',
        sourceTag: 'VERDICT · TO 1838',
        sourceMeta: 'Fight for full freedom next',
        graphicIdx: 7,
        scale: 1,
        originX: 58,
        originY: 60,
        isPullBack: true,
        text: 'After 25 March 1807, 700,000 captives still worked under whips across British sugar islands. <short pause> Next, island strikes and 1.3 million British signatures tear down colonial slavery by 1838.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Thomas Clarkson gather hard evidence against the slave trade in 1787–1788?',
        opts: [
          'He passed a law inside Parliament freeing all 700,000 Caribbean workers',
          'He rode 35,000 miles interviewing sailors, measuring slave holds, and collecting shackles',
          'He sailed with Napoleon’s army to attack Saint-Domingue',
        ],
        ans: 1,
        fb: 'Clarkson interviewed crews at Liverpool and Bristol and showed shackles beside peaceful African cloth and spices to persuade British voters.',
      },
      {
        q: '2. Why was the 1791–1804 Haitian Revolution vital to passing Britain’s 1807 Abolition Act?',
        opts: [
          'Toussaint Louverture defeated 40,000 British casualties and free Haiti scared MPs that more captives meant Jamaica revolts',
          'Haitian planters paid William Wilberforce to resign from Yorkshire',
          'Haiti agreed to import 454 enslaved people every month on British ships',
        ],
        ans: 0,
        fb: 'Britain’s disastrous Saint-Domingue defeat and Haiti’s 1804 birth terrified planters and weakened the West India Lobby’s argument for importing fresh captives.',
      },
      {
        q: '3. What remained unfinished immediately after Parliament passed the 1807 Abolition Act?',
        opts: [
          'East India sugar bowls were banned across London',
          'Royal Navy ships were outlawed from patrolling West Africa',
          'Slave ships were banned, yet 700,000 people across British Caribbean estates remained enslaved',
        ],
        ans: 2,
        fb: 'The 1807 Act outlawed the British transatlantic slave trade, but chattel slavery itself continued across Jamaica, Barbados, and Guiana until 1834–1838.',
      },
    ],
  },

  // LESSON 7: From 1807 to Emancipation: Resistance, 1833 & The £20m Price Tag (1807–1838)
  {
    lessonId: 'lesson_7',
    num: '07',
    shortTitle: 'Emancipation & £20m Price',
    label: 'From 1807 to Emancipation: Resistance, 1833 & The £20m Price Tag (1807–1838)',
    takeaway: 'Demerara and Sam Sharpe’s Baptist War alongside 1.3 million British signatures ended slavery in 1833—with £20m paid to owners and James Williams helping win full 1838 freedom.',
    cover: {
      title: 'Was Emancipation Granted From Above or Won From Below?',
      hookLabel: 'Enquiry Hook',
      hookQuestion: 'Was emancipation in 1833–1838 granted by Parliament, or forced from below at a £20m price?',
      hookSub: 'Demerara 1823, Sam Sharpe’s 60,000 strikers, 1.3m petitions, £20m T71 payouts, James Williams, and 1 August 1838.',
      sourceLabel: 'Key Evidence',
      provenance: 'Destruction of Roehampton Estate during Jamaica’s Baptist War, Adolphe Duperly · 1832',
      image: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
    },
    graphics: [
      {
        type: 'clash',
        badge: 'After 1807',
        date: '1807–1816',
        top: {
          kicker: 'LEFT UNFREE ON ESTATES',
          num: '700,000',
          sub: 'Outlawing slave ships freed **nobody in Jamaica, Barbados, or Guiana**',
          tone: 'red',
        },
        pill: 'SO',
        bottom: {
          kicker: 'BUSSA’S 1816 RISING',
          title: 'Barbados Revolt Ignites',
          sub: 'Enslaved people proved **patience with stalled reform** had run out',
          tone: 'gold',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Sea Patrols & Demerara',
        date: '1807–1829',
        kicker: 'AT SEA VS ON LAND',
        num: '160,000 Freed',
        sub: '**HMS Black Joke** stopped illegal slavers while estate terror grew',
        tone: 'blue',
        actions: [
          {
            label: '1 · ROYAL NAVY PATROLS',
            title: 'Freed Captives at Sea',
            sub: 'Fast warships intercepted **illegal transatlantic slave ships**',
            tone: 'blue',
          },
          {
            label: '2 · DEMERARA (AUG 1823)',
            title: '10,000 Struck Peacefully',
            sub: 'Guiana estate workers demanded orders; **troops shot hundreds**',
            tone: 'red',
          },
        ],
      },
      {
        type: 'hero_bullets',
        badge: 'Baptist War & 1833 Act',
        date: '1831–1833',
        kicker: 'SAM SHARPE & BRITISH PETITIONS',
        num: '1.3 Million',
        sub: 'Signatures plus **60,000 Baptist War strikers** drove **Buxton’s 1833 Act**',
        tone: 'gold',
        bullets: [
          '**Samuel Sharpe (1831)**: **60,000 strikers** on **200 estates**; **344 hanged**',
          '**Elizabeth Heyrick** led women’s groups; **1832 Act** cut **56 sugar seats**',
        ],
      },
      {
        type: 'clash',
        badge: 'The £20m Price Tag',
        date: '1833–1837',
        top: {
          kicker: 'UCL T71 CLAIMS TO 46,000 OWNERS',
          num: '£20 Million',
          sub: '**40% of state budget** paid **John Gladstone £106,769** and British elites',
          tone: 'red',
        },
        pill: 'VERSUS',
        bottom: {
          kicker: 'UNPAID APPRENTICESHIP',
          title: 'Freed Workers Paid Zero',
          sub: 'Forced onto **prison treadmills** until **James Williams (1837)**',
          tone: 'blue',
        },
      },
      {
        type: 'hero_actions',
        badge: 'Full Emancipation',
        date: '1 Aug 1838',
        kicker: 'APPRENTICESHIP ENDED EARLY',
        num: '800,000 Free',
        sub: 'Midnight bells rang in **Falmouth** as crowds buried chains',
        tone: 'green',
        actions: [
          {
            label: '1 · FREEDOM WITH FLAWS',
            title: 'No Land, No Vote',
            sub: 'Low wages and **Indian indentured workers** kept estate profits',
            tone: 'gold',
          },
          {
            label: '2 · LONG PAYOUT LEGACY',
            title: 'Debt Repaid Until 2015',
            sub: 'British taxpayers funded the **1833 owner payout** for centuries',
            tone: 'blue',
          },
        ],
      },
      {
        type: 'strip3',
        badge: 'How Freedom Was Won',
        date: '1823–1838',
        rows: [
          {
            kicker: '1 · CARIBBEAN REVOLTS',
            title: 'Demerara 10,000 & Sam Sharpe 60,000',
            sub: 'Proved **forced estate labour** could never stay peaceful',
            tone: 'red',
          },
          {
            kicker: '2 · WOMEN & PETITIONS',
            title: 'Heyrick & 1.3m Names',
            sub: 'Outlawed **56 sugar boroughs** and forced Parliament to act',
            tone: 'gold',
          },
          {
            kicker: '3 · JAMES WILLIAMS (1837)',
            title: 'Ended Unpaid Apprenticeship',
            sub: 'Exposed **treadmill cruelty**, freeing **800,000** in 1838',
            tone: 'green',
          },
        ],
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'Historical Verdict',
        date: '1 Aug 1838',
        cards: [
          {
            kicker: 'FORCED FROM BELOW',
            title: 'Sharpe & Williams Broke Chains',
            sub: 'Caribbean strikers and **exposed abuse** forced early 1838 freedom',
            stat: '800,000 FREE',
            tone: 'green',
          },
          {
            kicker: 'POLITICAL COMPROMISE',
            title: 'Britain Paid Owners £20m',
            sub: 'UCL T71 shows **46,000 slaveholders** pocketed wealth; freed got £0',
            stat: '£20 MILLION',
            tone: 'red',
          },
          {
            kicker: 'UNFINISHED JUSTICE',
            title: 'Empire Endured After 1838',
            sub: 'Landless freed families met **indentured labour** and new colonies',
            stat: '1600–1838',
            tone: 'blue',
          },
        ],
      },
    ],
    beats: makeBeats(6, [
      {
        label: '1. Orient: Flames in Jamaica (1832)',
        image: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
        caption: 'Adolphe Duperly’s 1832 lithograph showing Roehampton estate burning as enslaved Jamaicans mobilise.',
        sourceTag: 'JAMAICA · 1807–1838',
        sourceMeta: 'National Library of Jamaica',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 58,
        text: 'Jamaica and London, 1807 to 1838. Smoke climbs over Roehampton estate during a huge Christmas strike. Did Britain gift freedom, or was it forced at a £20 million cost?',
      },
      {
        label: '2. Empty Promises After 1807',
        image: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
        caption: 'Enslaved workers across St James parish refused to cut cane without wages during December 1831.',
        sourceTag: 'POST-1807 REALITY',
        sourceMeta: '700,000 still enslaved on estates',
        graphicIdx: 0,
        scale: 1.52,
        originX: 50,
        originY: 56,
        text: 'Banning British slave ships in 1807 freed nobody in Jamaica, Barbados, or Guiana. <short pause> Over 700,000 people stayed trapped on cane fields. When owners stalled reforms, Bussa’s 1816 Barbados rising proved patience had run out.',
      },
      {
        label: '3. Navy Patrols & Demerara (1823)',
        image: '/images/ks3_fbe/fbe_l7_b1_hms_black_joke_1829.jpg',
        caption: 'Royal Navy brig HMS Black Joke firing on an illegal slave ship along the West African coast, 1829.',
        sourceTag: 'ROYAL NAVY · 1807–1829',
        sourceMeta: 'National Maritime Museum · Greenwich',
        midImage: '/images/ks3_fbe/fbe_l7_s1_demerara_rebellion_1823.jpg',
        midSourceTag: 'DEMERARA MAP · AUG 1823',
        midSourceMeta: '10,000 rose along Demerara estates',
        midCaption: 'Joshua Bryant’s October 1823 survey map of the Guiana sugar estates hit by the Demerara rising.',
        graphicIdx: 1,
        scale: 1.24,
        driftScale: 1.13,
        originX: 52,
        originY: 58,
        text: 'Fast Navy ships like HMS Black Joke freed 160,000 captives at sea, yet estate abuse grew harsher. <short pause> In August 1823, 10,000 workers in Demerara held a peaceful strike over rumoured freedom orders. Troops shot hundreds down.',
      },
      {
        label: '4. Sam Sharpe & Women’s Petitions',
        image: '/images/ks3_fbe/fbe_l7_s0_am_i_not_a_woman_token_1838.jpg',
        caption: 'Ladies’ Anti-Slavery Society copper token inscribed "AM I NOT A WOMAN & A SISTER 1838".',
        sourceTag: 'WOMEN & SHARPE · 1831–33',
        sourceMeta: '1.3m petition names & Baptist War',
        midImage: '/images/ks3_fbe/fbe_l7_banner_antislavery_convention_haydon.jpg',
        midSourceTag: 'ABOLITION CONVENTION · LONDON',
        midSourceMeta: 'Thomas Clarkson addresses delegates',
        midCaption: 'Benjamin Haydon’s painting of British and international anti-slavery delegates gathered in London.',
        graphicIdx: 2,
        scale: 1.2,
        driftScale: 1.12,
        originX: 50,
        originY: 48,
        text: 'At Christmas 1831, Baptist deacon Samuel Sharpe sparked Jamaica’s ten-day Baptist War with 60,000 strikers on 200 estates. <short pause> Troops hanged 344 prisoners, sparking shock across Britain. Elizabeth Heyrick’s women’s groups and 1.3 million names pushed Thomas Fowell Buxton’s 1833 Act.',
      },
      {
        label: '5. The £20 Million Owner Payout',
        image: '/images/ks3_fbe/fbe_l7_s4_abolition_medal_reverse_1834.jpg',
        caption: '1834 pewter medallion prematurely proclaiming the "Extinction of Colonial Slavery" on 1 August 1834.',
        sourceTag: 'UCL T71 CLAIMS · 1833–37',
        sourceMeta: 'Rijksmuseum · CC0 medallion',
        graphicIdx: 3,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 48,
        text: 'After 1832 reforms cut 56 sugar seats, passing the 1833 Act still carried a bitter cost. <short pause> Britain borrowed £20 million, 40% of its budget, to pay 46,000 owners like John Gladstone £106,769. Freed people got zero.',
      },
      {
        label: '6. Treadmills & James Williams (1837)',
        image: '/images/ks3_fbe/fbe_l7_s3_jamaica_penal_treadmill_1837.jpg',
        caption: '1837 London abolitionist print exposing enslaved apprentices strapped to a Jamaican penal treadmill.',
        sourceTag: 'APPRENTICESHIP · 1837',
        sourceMeta: 'James Williams exposes treadmills',
        graphicIdx: 3,
        scale: 1.32,
        driftScale: 1.14,
        originX: 58,
        originY: 36,
        text: 'Worse still, on 1 August 1834 only children under six went free. Adults faced unpaid work called Apprenticeship under old bosses. <short pause> Rebels suffered painful prison treadmills until eighteen-year-old James Williams exposed the scandal in 1837.',
      },
      {
        label: '7. 1 August 1838 Midnight Bells',
        image: '/images/ks3_fbe/fbe_l7_card_friends_negro_emancipation_1834.jpg',
        caption: 'Mezzotint celebrating Caribbean families lifting broken iron chains toward freedom.',
        sourceTag: 'EMANCIPATION · 1 AUG 1838',
        sourceMeta: 'National Maritime Museum',
        midImage: '/images/ks3_fbe/fbe_l7_b5_emancipation_medal_jubilee_1834.jpg',
        midSourceTag: 'JUBILEE MEDAL · RIJKSMUSEUM',
        midSourceMeta: 'Broken chains beside cane stalks',
        midCaption: '1834 Jubilee medallion depicting broken shackles beside Caribbean palm trees and sugar cane.',
        graphicIdx: 4,
        scale: 1.22,
        driftScale: 1.13,
        originX: 50,
        originY: 44,
        text: 'Williams’s brave book, Trinidad strikes, and half a million new names ended Apprenticeship two years early. <short pause> At midnight on 1 August 1838, Falmouth church bells rang out. Around 800,000 newly free people buried whips and chains inside coffins.',
      },
      {
        label: '8. Emancipation & Compensation Atlas',
        image: '/images/ks3_fbe/atlas/fbe_atlas_era_7_emancipation_1838.svg',
        caption: 'Atlas linking West African naval patrols, Demerara and Jamaica strikes, and Britain’s £20 million payout trail.',
        sourceTag: 'ATLAS · 1807–1838',
        sourceMeta: 'Revolts, petitions & T71 claims',
        compareImages: [
          {
            src: '/images/ks3_fbe/fbe_l7_s1_demerara_rebellion_1823.jpg',
            label: '1823–32 STRIKES',
            sub: 'Demerara & Sam Sharpe’s 60,000',
            tone: 'red',
          },
          {
            src: '/images/ks3_fbe/fbe_l7_s0_am_i_not_a_woman_token_1838.jpg',
            label: '1833 PETITIONS',
            sub: 'Women & 1.3m British names',
            tone: 'gold',
          },
          {
            src: '/images/ks3_fbe/fbe_l7_s3_jamaica_penal_treadmill_1837.jpg',
            label: '1837 EXPOSURE',
            sub: 'Williams broke Apprenticeship',
            tone: 'green',
          },
        ],
        graphicIdx: 5,
        scale: 1,
        originX: 50,
        originY: 50,
        text: 'Weigh the forces that broke plantation slavery. <short pause> Demerara’s 10,000 strikers and Sharpe’s 60,000 proved estates could never stay calm. Women’s tokens and 1.3 million names moved MPs. Then James Williams ended Apprenticeship early.',
      },
      {
        label: '9. Pull Back: Freedom Without Land',
        image: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
        caption: 'Full freedom arrived on 1 August 1838, yet freed workers received no land, vote, or compensation.',
        sourceTag: 'HISTORICAL VERDICT',
        sourceMeta: 'Loan paid until 2015',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 58,
        isPullBack: true,
        text: 'On 1 August 1838, freedom for 800,000 people still brought sharp limits: workers got no land, no vote, and tiny pay. <short pause> Owners soon shipped new contract workers from India, while British taxpayers paid off 1833’s loan until 2015.',
      },
      {
        label: '10. Verdict: Shattered Together',
        image: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
        caption: 'Caribbean resistance, Black writers, and British campaigners tore down two centuries of colonial slavery.',
        sourceTag: 'COURSE COMPLETE · 1600–1838',
        sourceMeta: 'First British Empire complete',
        graphicIdx: 6,
        scale: 1,
        originX: 50,
        originY: 58,
        isPullBack: true,
        text: 'Neither MPs nor protests worked alone; Maroon fighters, island strikers, Black writers, and home boycotters broke slavery together. <short pause> You now hold the whole story of Britain’s First Empire from 1600 to 1838.',
      },
    ]),
    quickCheck: [
      {
        q: '1. How did Deacon Samuel Sharpe’s 1831–1832 Baptist War help force the 1833 Abolition Act?',
        opts: [
          '60,000 Jamaicans struck across 200 estates and planter chapel-burnings outraged British voters into backing abolition',
          'Samuel Sharpe travelled to London to buy 56 rotten borough seats in Parliament',
          'HMS Black Joke bombarded Montego Bay until planters freed every apprentice',
        ],
        ans: 0,
        fb: 'Although colonial troops hanged 344 people including Sharpe, the scale of the strike proved slavery was unsafe and chapel burnings rallied 1.3 million British signatures.',
      },
      {
        q: '2. Who received the £20 million borrowed by Britain under the 1833 Slavery Abolition Act?',
        opts: [
          'The 800,000 formerly enslaved families across Jamaica, Barbados, and Guiana',
          '46,000 slave owners like John Gladstone (£106,769), while enslaved people received zero',
          'The Royal Navy West Africa Squadron sailors aboard HMS Black Joke',
        ],
        ans: 1,
        fb: 'UCL T71 compensation records show Parliament paid £20 million to slaveholders for lost property, leaving enslaved workers with unpaid Apprenticeship and zero compensation.',
      },
      {
        q: '3. Why did Apprenticeship end two years early on 1 August 1838?',
        opts: [
          'Planters voluntarily donated estate land and voting rights to every worker',
          'Queen Elizabeth I’s royal charter expired across the Caribbean',
          'Teenage apprentice James Williams exposed brutal treadmills in 1837, sparking strikes and half a million new petition names',
        ],
        ans: 2,
        fb: 'Williams’s gripping 1837 narrative shocked British readers, proving Apprenticeship was slavery in disguise and forcing full emancipation on 1 August 1838.',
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

  if (lessons.length !== 7) errors.push(`Expected 7 lessons, got ${lessons.length}`);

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

    const useCastA = lIdx <= 3;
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
          if (!r || r.commercial_use_permitted !== true) {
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
