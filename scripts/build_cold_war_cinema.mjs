/**
 * HistoryStep Cinema v3 Authoring & Build Script
 * Unit: The Cold War & Global Flashpoints (1945–1991) (cold_war, KS3)
 *
 * Standards enforced:
 *  - Canonical lessonIds from data/cold_war.json (lesson_1 .. lesson_7)
 *  - Spoken-Clarity ceilings: avgWps <= 14.5, maxSentWords <= 24, readingAge <= 13.5
 *  - 0 camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *  - 0 spoken Source A–F, 0 portraits, 0 intra-lesson image repeats in b2..b7
 *  - Cast A (rev_female_modern_gb + rev_male_northern_gb) on l01–l04
 *  - Cast B (rev_female_scottish_gb + rev_male_modern_gb) on l05–l07
 *  - British TTS phonetics & expandBritishDatesForSpeech
 */

import fs from 'node:fs';
import path from 'node:path';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen'
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function under1000(n) {
  let out = '';
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) {
    out += `${ONES[h]} hundred`;
    if (rem > 0) out += ' and ';
  }
  if (rem > 0) {
    if (rem < 20) out += ONES[rem];
    else {
      out += TENS[Math.floor(rem / 10)];
      if (rem % 10 > 0) out += `-${ONES[rem % 10]}`;
    }
  }
  return out || 'zero';
}

function yearToSpoken(year) {
  const y = Number(year);
  if (y === 2000) return 'two thousand';
  if (y > 2000 && y < 2010) return `two thousand and ${ONES[y - 2000]}`;
  if (y >= 2010 && y < 2100) return `twenty ${under1000(y - 2000)}`;
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  if (lo === 0) return `${ONES[hi]} hundred`;
  if (lo < 10) return `${under1000(hi)} oh-${ONES[lo]}`;
  return `${under1000(hi)} ${under1000(lo)}`;
}

function numberToBritishWords(numStr) {
  const n = Number(String(numStr).replace(/,/g, ''));
  if (!Number.isFinite(n)) return numStr;
  if (n >= 1900 && n <= 2030 && !String(numStr).includes(',')) return yearToSpoken(n);
  if (n === 0) return 'zero';
  if (n >= 1_000_000) {
    const m = Math.floor(n / 1_000_000);
    const rem = n % 1_000_000;
    return rem ? `${under1000(m)} million ${numberToBritishWords(rem)}` : `${under1000(m)} million`;
  }
  if (n >= 1000) {
    const k = Math.floor(n / 1000);
    const rem = n % 1000;
    if (!rem) return `${under1000(k)} thousand`;
    return rem < 100 ? `${under1000(k)} thousand and ${under1000(rem)}` : `${under1000(k)} thousand, ${under1000(rem)}`;
  }
  return under1000(n);
}

/**
 * Clean written narration into natural British spoken TTS script.
 */
export function applyColdWarPhonetics(raw) {
  let s = String(raw || '').trim();

  // Normalise currency amounts & percentages first
  s = s.replace(/\$(\d+(?:\.\d+)?)\s*(billion|million)\b/gi, (_, amt, unit) => `${amt} ${unit} dollars`);
  s = s.replace(/\$(\d[\d,]*)\b/g, (_, amt) => `${numberToBritishWords(amt)} dollars`);
  s = s.replace(/(\d+(?:\.\d+)?)%/g, '$1 per cent');

  // Expand decades like 1970s -> nineteen seventies
  s = s.replace(/\b(19)(\d)0s\b/g, (_, _c, d) => {
    const decs = { '4': 'forties', '5': 'fifties', '6': 'sixties', '7': 'seventies', '8': 'eighties', '9': 'nineties' };
    return `nineteen ${decs[d] || `${d}0s`}`;
  });

  // Expand Day Month Year before isolated year conversion
  s = expandBritishDatesForSpeech(s);

  // Convert date ranges like 1946–1949 or 1945–91
  s = s.replace(/\b(19\d\d|20\d\d)[–-](19\d\d|20\d\d)\b/g, (_, a, b) => `${yearToSpoken(a)} to ${yearToSpoken(b)}`);
  s = s.replace(/\b(19\d\d)[–-](\d\d)\b/g, (_, a, b) => `${yearToSpoken(a)} to ${under1000(Number(b))}`);

  // Specific Cold War designations, treaties & codes
  const codes = [
    [/\bUSSR\b/g, 'U S S R'],
    [/\bUSA\b/g, 'U S A'],
    [/\bU\.S\.A\./g, 'U S A'],
    [/\bUS\b/g, 'U S'],
    [/\bU\.S\./g, 'U S'],
    [/\bUK\b/g, 'U K'],
    [/\bUN\b/g, 'U N'],
    [/\bFRG\b/g, 'F R G'],
    [/\bGDR\b/g, 'G D R'],
    [/\bCIA\b/g, 'C I A'],
    [/\bKGB\b/g, 'K G B'],
    [/\bINF\b/g, 'I N F'],
    [/\bSDI\b/g, 'S D I'],
    [/\bNSC-68\b/g, 'N S C Sixty-Eight'],
    [/\bDEFCON 2\b/g, 'Defcon Two'],
    [/\bU-2\b/g, 'U-Two'],
    [/\bB-59\b/g, 'B-Fifty-Nine'],
    [/\bC-54\b/g, 'C-Fifty-Four'],
    [/\bR-12\b/g, 'R-Twelve'],
    [/\bT-54\b/g, 'T-Fifty-Four'],
    [/\bSALT I\b/g, 'Salt One'],
    [/\bSALT II\b/g, 'Salt Two'],
    [/\bSALT 1\b/g, 'Salt One'],
    [/\bSALT 2\b/g, 'Salt Two'],
    [/\bSputnik 1\b/g, 'Sputnik One'],
    [/\bApollo 11\b/g, 'Apollo Eleven'],
    [/\b38th\b/g, 'thirty-eighth'],
    [/\b17th\b/g, 'seventeenth'],
    [/\bIII\b/g, 'Three'],
    [/\bMAD\b/g, 'Mutually Assured Destruction']
  ];
  for (const [re, rep] of codes) s = s.replace(re, rep);

  // Convert remaining isolated years and comma/plain integers
  s = s.replace(/\b(19\d\d|20[0-2]\d)\b/g, (_, y) => yearToSpoken(y));
  s = s.replace(/\b\d{1,3}(?:,\d{3})+\b/g, (m) => numberToBritishWords(m));
  s = s.replace(/\b(\d+)\.(\d+)\b/g, (_, a, b) => `${numberToBritishWords(a)} point ${b.split('').map(d => ONES[Number(d)]).join(' ')}`);
  s = s.replace(/\b(\d+)\b/g, (m) => numberToBritishWords(m));

  // Foreign names & specialist terms for clean British pronunciation
  const phonetics = [
    [/\bYalta\b/g, 'Yal-ta'],
    [/\bPotsdam\b/g, 'Pots-dam'],
    [/\bCominform\b/g, 'Kom-in-form'],
    [/\bComecon\b/g, 'Kom-ee-kon'],
    [/\bKhrushchev('s)?\b/g, (_, p) => `Kroosh-choff${p || ''}`],
    [/\bImre Nagy('s)?\b/g, (_, p) => `Im-ray Nodge${p || ''}`],
    [/\bExComm\b/g, 'Ex-Com'],
    [/\bAlexander Dubček('s)?\b/g, (_, p) => `Alexander Doob-check${p || ''}`],
    [/\bDubček('s)?\b/g, (_, p) => `Doob-check${p || ''}`],
    [/\bBrezhnev('s)?\b/g, (_, p) => `Brezh-nev${p || ''}`],
    [/\bDétente\b/g, 'Day-tahnt'],
    [/\bdétente\b/g, 'day-tahnt'],
    [/\bGorbachev('s)?\b/g, (_, p) => `Gor-ba-choff${p || ''}`],
    [/\bGlasnost\b/g, 'Glaz-nost'],
    [/\bglasnost\b/g, 'glaz-nost'],
    [/\bPerestroika\b/g, 'Per-eh-stroy-ka'],
    [/\bperestroika\b/g, 'per-eh-stroy-ka'],
    [/\bLech Wałęsa('s)?\b/g, (_, p) => `Lek Va-wen-sa${p || ''}`],
    [/\bWałęsa('s)?\b/g, (_, p) => `Va-wen-sa${p || ''}`],
    [/\bSchabowski('s)?\b/g, (_, p) => `Sha-bov-skee${p || ''}`],
    [/\bDr\s+Đặng Thùy Trâm('s)?/g, (_, p) => `Doctor Dang Twee Tram${p || ''}`],
    [/Đặng Thùy Trâm('s)?/g, (_, p) => `Dang Twee Tram${p || ''}`],
    [/Quảng Ngãi/g, 'Kwahng Ngye'],
    [/Günter/g, 'Goon-ter'],
    [/\bDien Bien Phu\b/g, 'Dyen Byen Foo'],
    [/\bCu Chi\b/g, 'Koo Chee'],
    [/\bVietcong\b/g, 'Vyet-kong'],
    [/\bVietminh\b/g, 'Vyet-min'],
    [/\bHo Chi Minh('s)?\b/g, (_, p) => `Ho Chee Min${p || ''}`],
    [/\bNgo Dinh Diem('s)?\b/g, (_, p) => `Noh Din Zyem${p || ''}`],
    [/\bPanmunjom\b/g, 'Pan-mun-jom'],
    [/\bArkhipov('s)?\b/g, (_, p) => `Ar-khee-poff${p || ''}`],
    [/\bMolotov–Ribbentrop\b/g, 'Mol-o-toff Rib-ben-trop'],
    [/\bMödlareuth\b/g, 'Murd-la-royt'],
    [/\bTempelhof\b/g, 'Tem-pel-hof'],
    [/\bStasi\b/g, 'Stah-zee'],
    [/\bLumumba\b/g, 'Loo-moom-ba'],
    [/\bSan Cristóbal\b/g, 'San Kree-stoh-bal'],
    [/\bBornholmer\b/g, 'Born-hol-mer'],
    [/\bKremlin\b/g, 'Krem-lin'],
    [/\bMao Zedong('s)?\b/g, (_, p) => `Mow Dzuh-dong${p || ''}`],
    [/\bChang-Soon Lee\b/g, 'Chang-Soon Lee'],
    [/\bGail Halvorsen('s)?\b/g, (_, p) => `Gail Hal-vor-sen${p || ''}`]
  ];
  for (const [re, rep] of phonetics) s = s.replace(re, rep);

  s = s.replace(/—/g, ', ').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function makeBeats(lIdx, rawBeats) {
  // 7-lesson KS3 Cast A/B rotation: Cast A on l01–l04 (lIdx <= 3), Cast B on l05–l07 (lIdx >= 4)
  const useCastA = lIdx <= 3;
  const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
  const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

  return rawBeats.map((b, bIdx) => {
    const isFemale = bIdx === 0 || bIdx % 2 === 1;
    const voiceKey = isFemale ? femaleKey : maleKey;
    const v = HISTORYSTEP_REVISION_VOICES[voiceKey];
    const cleanText = String(b.text || '').trim();
    return {
      id: `b${bIdx}`,
      label: b.label,
      speaker: isFemale ? 'Presenter A' : 'Presenter B',
      voiceKey,
      style: v.style,
      image: b.image,
      ...(b.midImage ? {
        midImage: b.midImage,
        midOriginX: b.midOriginX ?? 50,
        midOriginY: b.midOriginY ?? 50,
        ...(b.midCaption ? { midCaption: b.midCaption } : {})
      } : {}),
      caption: b.caption,
      sourceTag: b.sourceTag,
      sourceMeta: b.sourceMeta,
      ...(b.compareImages ? { compareImages: b.compareImages } : {}),
      graphicIdx: b.graphicIdx,
      scale: b.scale ?? 1,
      ...(b.driftScale ? { driftScale: b.driftScale } : {}),
      originX: b.originX ?? 50,
      originY: b.originY ?? 50,
      isPullBack: Boolean(b.isPullBack),
      pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
      pauseAfterSec: bIdx === rawBeats.length - 1 ? 1.5 : 0.16,
      text: cleanText,
      ttsText: applyColdWarPhonetics(cleanText)
    };
  });
}

const LESSONS = [
  // =========================================================================
  // LESSON 1 (Cast A): Ideological Clash: Capitalism vs Communism (1945)
  // =========================================================================
  {
    lessonId: 'lesson_1',
    num: '01',
    label: 'Ideological Clash: Capitalism vs Communism (1945)',
    shortTitle: 'CAPITALISM VS COMMUNISM (1945)',
    cover: {
      eyebrow: 'ENQUIRY 01 • ORIGINS OF THE COLD WAR',
      title: 'Ideological Clash: Capitalism vs Communism',
      image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
      meta: 'Berlin lies shattered in June 1945, setting the stage for a 46-year superpower rivalry.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE CORE QUESTION',
        date: '1945',
        top: { kicker: 'THE CONTEXT', title: 'Ruin & Power Gap', sub: 'Germany and Japan collapse as empires fade', tone: 'blue' },
        connector: '↓',
        bottom: { kicker: 'THE STAND-OFF', title: '46-Year Cold War', sub: 'Two nuclear powers refuse direct war', tone: 'red' }
      },
      {
        type: 'clash',
        badge: 'RIVAL SYSTEMS',
        date: '1917–45',
        top: { kicker: 'WESTERN CAPITALISM', title: 'Votes & Private Wealth', sub: 'Free elections, free press and private profit', tone: 'blue' },
        pill: 'VS',
        bottom: { kicker: 'SOVIET COMMUNISM', title: 'State Plan & One Party', sub: 'State mills, secret police and zero rival parties', tone: 'red' }
      },
      {
        type: 'hero_bullets',
        badge: 'SOVIET REALITY',
        date: '1922–45',
        kicker: 'THE PRICE OF WAR & TERROR',
        num: '27 Million',
        sub: 'Soviet dead in WWII shaped Stalin’s push for loyal border states',
        tone: 'red',
        cardTitle: 'Inside the USSR',
        bullets: [
          'Lenin’s 1917 revolt built a one-party state',
          'Stalin’s purges crushed critics and forced farm quotas',
          'Invasion fears made buffer states non-negotiable'
        ]
      },
      {
        type: 'pair',
        badge: 'BROKEN TRUST',
        date: '1938–44',
        top: { kicker: '1938–39 SHOCKS', title: 'Munich & Nazi–Soviet Pact', sub: 'Both sides suspected deals with Hitler', tone: 'amber' },
        connector: '→',
        bottom: { kicker: '1941–44 DELAY', title: 'Wait for D-Day', sub: 'Stalin bled alone while Western landings stalled', tone: 'red' }
      },
      {
        type: 'hero_actions',
        badge: 'NUCLEAR SHOCK',
        date: 'AUGUST 1945',
        kicker: 'US ATOMIC MONOPOLY',
        num: '2',
        sub: 'Japanese cities struck by atomic bombs before Moscow built one',
        tone: 'amber',
        actions: [
          { label: 'WASHINGTON VIEW', title: 'Force Fast Surrender', sub: 'End the Pacific war and show sharp strength', tone: 'blue' },
          { label: 'MOSCOW VIEW', title: 'Atomic Threat', sub: 'Stalin rushed a secret Soviet bomb project', tone: 'red' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'POWER VACUUM',
        date: '1945',
        kicker: 'LAST GIANTS STANDING',
        num: '2',
        sub: 'Global giants held real military reach after 1945',
        tone: 'blue',
        cardTitle: 'Why Allies Split',
        bullets: [
          'US factories stood untouched and rich',
          'Soviet troops held land from Berlin to Korea',
          'Border towns saw families split along zones'
        ]
      },
      {
        type: 'strip3',
        badge: 'THREE CAUSES',
        date: '1917–45',
        rows: [
          { kicker: 'BELIEFS', title: 'Rival Systems', sub: 'Free markets faced one-party state control', tone: 'blue' },
          { kicker: 'MISTRUST', title: 'Pre-War Betrayals', sub: 'Munich 1938 and the 1939 Pact soured trust', tone: 'amber' },
          { kicker: 'THE BOMB', title: 'Nuclear Fear', sub: 'Hiroshima triggered secrecy and an arms race', tone: 'red' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1945–91',
        cards: [
          { kicker: 'IDEOLOGY', title: 'Rival Systems', sub: 'Free votes met one-party Communism', stat: '1917', tone: 'blue' },
          { kicker: 'DISTRUST', title: 'Wartime Scars', sub: 'Common Nazi foe vanished in 1945', stat: '27 Million', tone: 'amber' },
          { kicker: 'ATOMICS', title: 'Fear of War', sub: 'Nuclear fear prevented direct clash', stat: '1945', tone: 'red' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Which two rival economic and political systems faced each other in 1945?',
        opts: [
          'Western Capitalism and Soviet Communism',
          'European Feudalism and Mercantilism',
          'Colonial Rule and Absolute Monarchy'
        ],
        ans: 0,
        fb: 'The USA and its allies backed market Capitalism and free elections, while the USSR led one-party Communism.'
      },
      {
        q: 'Why did the 1939 Molotov–Ribbentrop Pact deepen Western distrust of Stalin?',
        opts: [
          'It shared atomic bomb secrets with Germany',
          'Stalin signed a non-aggression deal with Hitler and carved up Eastern Europe',
          'It ended all trade with Britain before 1917'
        ],
        ans: 1,
        fb: 'Stalin’s 1939 pact with Hitler shocked Western leaders, even though Stalin claimed Britain stalled at Munich in 1938.'
      },
      {
        q: 'Why did Hiroshima and Nagasaki alarm Stalin in August 1945?',
        opts: [
          'The bombings failed to stop the war in Asia',
          'Britain kept all American bombers out of Germany',
          'America held a deadly atomic monopoly that Soviet forces could not match yet'
        ],
        ans: 2,
        fb: 'America was the sole nuclear power in 1945, convincing Stalin to rush a Soviet atomic bomb.'
      }
    ],
    beats: makeBeats(0, [
      {
        label: 'Berlin Lies Shattered',
        image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
        caption: 'Reichstag ruins in Berlin, June 1945 — Imperial War Museum / Public Domain',
        sourceTag: 'ARCHIVE PLATE • 1945',
        sourceMeta: 'IWM BU 8686 • Berlin',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 42,
        text: 'Berlin lay in ruins in June 1945. Tired Berliners cleared brick dust while Allied flags snapped overhead.'
      },
      {
        label: 'A New Kind of War',
        image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
        caption: 'Allied victory removed the single enemy uniting East and West',
        sourceTag: 'ARCHIVE PLATE • 1945',
        sourceMeta: 'IWM • Crown Copyright Pre-1976',
        graphicIdx: 0,
        scale: 1.56,
        originX: 48,
        originY: 36,
        text: 'Once Hitler fell, East and West lost their shared bond. Two nuclear powers now slid into a forty-six-year Cold War.'
      },
      {
        label: 'Capitalism & Democracy',
        image: '/images/ks3_cold_war/cw_l1_b1_us_congress_joint_session_nara_200188.jpg',
        caption: 'US Congress in session, Washington — NARA',
        sourceTag: 'US CAPITOL • WASHINGTON',
        sourceMeta: 'NARA 200188 • Public Domain',
        midImage: '/images/cold_war/fulton_truman_churchill_train_1946.jpg',
        midCaption: 'Churchill and Truman travelling by train, 1946',
        midOriginX: 52,
        midOriginY: 40,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'America and Britain backed Capitalism. Voters chose between rival parties, kept private homes, and traded for profit.'
      },
      {
        label: 'Lenin, Stalin & Communism',
        image: '/images/cold_war/vladimir_lenin_speech_1920.jpg',
        caption: 'Lenin addressing Moscow workers, 1920 — Public Domain',
        sourceTag: 'MOSCOW • 1917–45',
        sourceMeta: 'Archival Photograph • Public Domain',
        midImage: '/images/cold_war/stalin_bolshoi_speech_1946.jpg',
        midCaption: 'Stalin speaking at the Bolshoi Theatre, Moscow',
        midOriginX: 46,
        midOriginY: 38,
        graphicIdx: 2,
        scale: 1.2,
        driftScale: 1.34,
        originX: 48,
        originY: 38,
        text: 'Since 1917, Soviet rulers banned rival parties and seized factories. Losing 27 million citizens made Stalin crave loyal border states.'
      },
      {
        label: 'Deep Pre-War Distrust',
        image: '/images/cold_war/molotov_ribbentrop_pact_1939.jpg',
        caption: 'Molotov–Ribbentrop Pact, August 1939 — Public Domain',
        sourceTag: 'DIPLOMACY • 1939',
        sourceMeta: 'Moscow Pact • Public Domain',
        midImage: '/images/gcse_cold_war/tehran_conference_1943.jpg',
        midCaption: 'Stalin, Roosevelt and Churchill at Tehran, 1943',
        midOriginX: 50,
        midOriginY: 42,
        graphicIdx: 3,
        scale: 1.18,
        driftScale: 1.32,
        originX: 52,
        originY: 40,
        text: 'Old wounds cut deep. The West feared Stalin’s 1939 pact with Hitler. Stalin raged over Munich in 1938 and slow D-Day help.'
      },
      {
        label: 'America’s Atomic Power',
        image: '/images/cold_war/hiroshima_atomic_cloud_1945.jpg',
        caption: 'Atomic cloud over Hiroshima, 6 August 1945 — US Army / NARA',
        sourceTag: 'NUCLEAR AGE • 1945',
        sourceMeta: 'Hiroshima • Public Domain',
        midImage: '/images/aqa_cold_war/l01_s5_nagasaki_cloud_1945.jpg',
        midCaption: 'Atomic cloud over Nagasaki, 9 August 1945',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 4,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 42,
        text: 'Then 2 atomic blasts ruined Hiroshima and Nagasaki in August 1945. America stood alone with the bomb, pushing Stalin to race ahead.'
      },
      {
        label: 'Elbe Day & Split Towns',
        image: '/images/aqa_cold_war/l01_b1_elbe_day_torgau_1945.jpg',
        caption: 'US and Soviet troops meet at Torgau, April 1945 — US Army Signal Corps',
        sourceTag: 'ELBE TO BORDER • 1945',
        sourceMeta: 'NARA • Public Domain',
        midImage: '/images/cold_war/moedlareuth_iron_curtain_border_1949.jpg',
        midCaption: 'Children in divided border village Mödlareuth',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 5,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'Allied soldiers hugged on the River Elbe in April 1945. Soon, only 2 giants remained, and barbed wire sliced towns like Mödlareuth apart.'
      },
      {
        label: 'Three Sparks of Rivalry',
        image: '/images/cold_war/berlin_ruins_brandenburg_gate_1945.jpg',
        caption: 'Ruined Brandenburg Gate, Berlin 1945 — Archival Record',
        sourceTag: 'CAUSATION • 1945',
        sourceMeta: 'Berlin Sector Boundary • Public Domain',
        compareImages: [
          { src: '/images/cold_war/vladimir_lenin_speech_1920.jpg', label: '1917 BELIEFS', sub: 'State control vs votes', tone: 'blue' },
          { src: '/images/cold_war/molotov_ribbentrop_pact_1939.jpg', label: '1938–39 SCARS', sub: 'Munich and Nazi Pact', tone: 'gold' },
          { src: '/images/cold_war/hiroshima_atomic_cloud_1945.jpg', label: 'AUG 1945 BOMB', sub: 'US atomic monopoly', tone: 'red' }
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 44,
        text: 'Three forces pulled wartime allies apart: clashing beliefs, old betrayals, and America’s atomic bomb.'
      },
      {
        label: 'Why It Stayed Cold',
        image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
        caption: 'Nuclear weapons turned Europe into a tense armed stand-off',
        sourceTag: 'SYNTHESIS • 1945–91',
        sourceMeta: 'IWM • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'With Europe wrecked and nuclear peril rising, neither superpower risked direct combat across Europe.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg',
        caption: 'Capitalism and Communism now prepared to test their strength at Yalta and Potsdam',
        sourceTag: 'TAKEAWAY • LESSON 01',
        sourceMeta: 'Next: Big Three Summits',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Remember these anchors from 1917 and 1945: rival systems, 27 million Soviet dead, and atomic fear turned friends into foes.'
      }
    ])
  },

  // =========================================================================
  // LESSON 2 (Cast A): From Yalta to Potsdam: End of the Grand Alliance (1945)
  // =========================================================================
  {
    lessonId: 'lesson_2',
    num: '02',
    label: 'From Yalta to Potsdam: End of the Grand Alliance (1945)',
    shortTitle: 'YALTA TO POTSDAM (1945)',
    cover: {
      eyebrow: 'ENQUIRY 02 • WARTIME CONFERENCES',
      title: 'From Yalta to Potsdam: End of the Grand Alliance',
      image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
      meta: 'Two 1945 summits decided the map of Europe and exposed deep cracks in Allied trust.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE BIG SHIFT',
        date: '1945',
        top: { kicker: 'FEBRUARY 1945', title: 'Yalta Compromise', sub: 'Victory needed Soviet help against Japan', tone: 'blue' },
        connector: '→',
        bottom: { kicker: 'JULY 1945', title: 'Potsdam Tension', sub: 'Hitler dead, new leaders clash openly', tone: 'red' }
      },
      {
        type: 'hero_bullets',
        badge: 'YALTA DEALS',
        date: 'FEBRUARY 1945',
        kicker: 'FOUR ZONES & A NEW LEAGUE',
        num: '4',
        sub: 'Allied zones agreed for Germany and Berlin',
        tone: 'blue',
        cardTitle: 'Big Three Decisions',
        bullets: [
          'US, Britain, USSR and France each took a zone',
          'Stalin promised to fight Japan once Germany fell',
          'Allies backed free votes and the United Nations'
        ]
      },
      {
        type: 'clash',
        badge: 'FLASHPOINT',
        date: '1945',
        top: { kicker: 'CHURCHILL & ROOSEVELT', title: 'London Polish Exiles', sub: 'Wanted free votes for Poland', tone: 'blue' },
        pill: 'VS',
        bottom: { kicker: 'STALIN’S RED ARMY', title: 'Lublin Communists', sub: 'Wanted friendly borders after three invasions', tone: 'red' }
      },
      {
        type: 'pair',
        badge: 'CHANGING FACES',
        date: 'APRIL–JULY 1945',
        top: { kicker: 'NEW US PRESIDENT', title: 'Harry Truman Arrives', sub: 'Replaced Roosevelt and opposed Soviet gains', tone: 'amber' },
        connector: '+',
        bottom: { kicker: 'UK ELECTION SHOCK', title: 'Clement Attlee Wins', sub: 'Replaced Churchill midway through Potsdam', tone: 'blue' }
      },
      {
        type: 'hero_actions',
        badge: 'SECRET CARD',
        date: '16 JULY 1945',
        kicker: 'TRINITY ATOMIC TEST',
        num: '1',
        sub: 'US atomic bomb tested hours before Potsdam opened',
        tone: 'amber',
        actions: [
          { label: 'TRUMAN’S MOVE', title: 'Dropped Quiet Hint', sub: 'Hoped atomic power would press Stalin back', tone: 'blue' },
          { label: 'STALIN’S MOVE', title: 'Already Knew via Spies', sub: 'Showed zero panic and held firm', tone: 'red' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'GERMAN DIVIDE',
        date: 'SUMMER 1945',
        kicker: 'REPARATIONS ROW',
        num: '10',
        sub: 'Billion dollars in German machinery demanded by Stalin',
        tone: 'red',
        cardTitle: 'Zone Clash',
        bullets: [
          'Stalin stripped factories from the Soviet eastern zone',
          'Truman refused to wreck Western German recovery',
          'Berlin civilians hunted ruins for coal and scraps'
        ]
      },
      {
        type: 'strip3',
        badge: 'WHY POTSDAM COOLED',
        date: '1945',
        rows: [
          { kicker: 'NEW LEADERS', title: 'Truman Replaced Roosevelt', sub: 'Much tougher toward Soviet demands', tone: 'amber' },
          { kicker: 'THE BOMB', title: 'Trinity Test Leverage', sub: 'US no longer needed Red Army help in Asia', tone: 'red' },
          { kicker: 'BORDERS', title: 'Red Army Stayed Put', sub: 'Poland fell firmly under Soviet control', tone: 'blue' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1945',
        cards: [
          { kicker: 'YALTA', title: 'Shared Goal', sub: 'Germany split into 4 zones and UN planned', stat: 'Feb 1945', tone: 'blue' },
          { kicker: 'POTSDAM', title: 'Open Clash', sub: 'Truman, Attlee and Stalin argued over Poland', stat: 'July 1945', tone: 'amber' },
          { kicker: 'AFTERMATH', title: 'Split Europe', sub: 'Money rows locked East and West apart', stat: '4 Zones', tone: 'red' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Why did Roosevelt make concessions to Stalin at Yalta in February 1945?',
        opts: [
          'Britain had already pulled out of the alliance',
          'America still needed Soviet troops to help defeat Germany and Japan',
          'The United Nations ordered America to hand over Berlin'
        ],
        ans: 1,
        fb: 'At Yalta, Germany had not surrendered yet and the bomb was untested, so Roosevelt wanted Soviet help against Japan.'
      },
      {
        q: 'How did leadership change before and during the Potsdam Conference in July 1945?',
        opts: [
          'Truman replaced Roosevelt and Clement Attlee replaced Churchill',
          'Eisenhower replaced Stalin and Churchill became US President',
          'All three Yalta leaders stayed until September 1945'
        ],
        ans: 0,
        fb: 'Roosevelt died in April 1945, bringing in Harry Truman, while Attlee beat Churchill in Britain’s July election.'
      },
      {
        q: 'Why did Truman and Stalin clash bitterly over German reparations at Potsdam?',
        opts: [
          'Stalin wanted zero reparations from any zone',
          'Truman demanded Soviet factories be moved to London',
          'Stalin wanted heavy machinery from Germany, while Truman backed German recovery'
        ],
        ans: 2,
        fb: 'Stalin needed machinery to rebuild a wrecked USSR, whereas Truman feared crushing Germany would spark Communism.'
      }
    ],
    beats: makeBeats(1, [
      {
        label: 'Round Table at Livadia',
        image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
        caption: 'Big Three leaders seated inside Livadia Palace, Yalta, February 1945 — NARA',
        sourceTag: 'YALTA • FEB 1945',
        sourceMeta: 'NARA 197001 • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'Inside a seaside palace in February 1945, Churchill, Roosevelt, and Stalin met. Together they mapped peace after Nazi rule.'
      },
      {
        label: 'Five Months to Rupture',
        image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
        caption: 'Within five months, common wartime aims gave way to sharp superpower friction',
        sourceTag: 'SUMMITS • 1945',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 45,
        text: 'At Yalta, wartime unity just held. Five months later at Potsdam, new leaders and atomic secrets broke that trust.'
      },
      {
        label: 'Yalta’s Four-Zone Deal',
        image: '/images/cold_war/yalta_conference_1945.jpg',
        caption: 'Churchill, Roosevelt and Stalin at Yalta — NARA / Imperial War Museum',
        sourceTag: 'YALTA ACCORD • FEB 1945',
        sourceMeta: 'Livadia Courtyard • Public Domain',
        midImage: '/images/cold_war/yalta_agreement_document_1945.png',
        midCaption: 'Top Secret signed Yalta Protocol, 11 February 1945',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 42,
        text: 'At Yalta, the Big Three split Germany and Berlin into 4 zones. Stalin joined against Japan, and they planned the United Nations.'
      },
      {
        label: 'The Battle Over Poland',
        image: '/images/gcse_cold_war/tehran_conference_1943.jpg',
        caption: 'Earlier Big Three talks over Polish frontiers at Tehran, 1943 — Public Domain',
        sourceTag: 'POLISH QUESTION • 1945',
        sourceMeta: 'Allied Diplomacy • Public Domain',
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 42,
        text: 'Poland sparked the fiercest row. The West backed Polish exiles in London. Stalin backed pro-Soviet communists behind his Red Army.'
      },
      {
        label: 'New Leaders at Potsdam',
        image: '/images/cold_war/potsdam_conference_1945.jpg',
        caption: 'Attlee, Truman and Stalin seated at Potsdam, July 1945 — NARA',
        sourceTag: 'POTSDAM • JULY 1945',
        sourceMeta: 'Cecilienhof Palace • Public Domain',
        midImage: '/images/cold_war/potsdam_terrace_allies_1945.jpg',
        midCaption: 'Potsdam terrace conference with Allied photographers, July 1945',
        midOriginX: 52,
        midOriginY: 46,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 40,
        text: 'By Potsdam in July 1945, Hitler and Roosevelt were both dead. Blunt Harry Truman led America, while Clement Attlee replaced Churchill.'
      },
      {
        label: 'Truman’s Atomic Secret',
        image: '/images/gcse_cold_war/kt1/cw_l1_b4_trinity_fireball_july_1945.jpg',
        caption: 'Trinity nuclear explosion, New Mexico, 16 July 1945 — US Dept of Energy',
        sourceTag: 'TRINITY TEST • JULY 1945',
        sourceMeta: 'Los Alamos Record • Public Domain',
        midImage: '/images/ks3_cold_war/cw_l2_s2_truman_stalin_molotov_potsdam_nara_198980.jpg',
        midCaption: 'Truman, Stalin and Molotov at Cecilienhof, Potsdam',
        midOriginX: 48,
        midOriginY: 40,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'Just before Potsdam, 1 test shifted everything. America tested the Trinity atomic bomb. Truman hinted at it, yet Stalin’s spies already knew.'
      },
      {
        label: 'Reparations & Berlin Reality',
        image: '/images/ks3_cold_war/cw_l2_b4_allies_brandenburg_gate_1945.jpg',
        caption: 'Zhukov, Montgomery and Rokossovsky by Brandenburg Gate, July 1945 — NARA',
        sourceTag: 'DIVIDED GERMANY • 1945',
        sourceMeta: 'Brandenburg Gate • Public Domain',
        midImage: '/images/cold_war/berlin_ruins_brandenburg_gate_1945.jpg',
        midCaption: 'Berlin ruins and starving civilians beneath Allied zones, 1945',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 44,
        text: 'Stalin sought 10 billion dollars in German goods to rebuild Russia. Truman said no, while Berliners hunted coal through four zones.'
      },
      {
        label: 'What Broke the Alliance',
        image: '/images/ks3_cold_war/cw_l2_s4_churchill_truman_stalin_potsdam_nara_198958.jpg',
        caption: 'Final Big Three table session at Potsdam, 1945 — NARA',
        sourceTag: 'SUMMIT BREAKDOWN • 1945',
        sourceMeta: 'NARA 198958 • Public Domain',
        compareImages: [
          { src: '/images/cold_war/yalta_conference_1945.jpg', label: 'FEB YALTA', sub: 'Four zones & UN plans', tone: 'blue' },
          { src: '/images/gcse_cold_war/kt1/cw_l1_b4_trinity_fireball_july_1945.jpg', label: 'JULY TRINITY', sub: 'US atomic leverage', tone: 'gold' },
          { src: '/images/cold_war/berlin_ruins_brandenburg_gate_1945.jpg', label: 'RUINED ZONES', sub: 'Clashes over Germany', tone: 'red' }
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 44,
        text: 'With Germany beaten, new leaders, atomic politics, and control over Poland tore the Grand Alliance apart.'
      },
      {
        label: 'No Agreement on Peace',
        image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
        caption: 'Temporary Allied occupation lines rapidly froze across Europe',
        sourceTag: 'AFTERMATH • 1945',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Potsdam set temporary borders on paper. Yet East and West walked out angry, fearful, and deeply split.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg',
        caption: 'From Yalta’s Feb 1945 deals to Potsdam’s July 1945 deadlock, Europe moved towards permanent split',
        sourceTag: 'TAKEAWAY • LESSON 02',
        sourceMeta: 'Next: Iron Curtain & Berlin',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Yalta in Feb 1945 backed 4 zones. Potsdam in July 1945 exposed fierce fights over Poland, debt, and atomic power.'
      }
    ])
  },

  // =========================================================================
  // LESSON 3 (Cast A): The Iron Curtain & The Berlin Blockade (1946–1949)
  // =========================================================================
  {
    lessonId: 'lesson_3',
    num: '03',
    label: 'The Iron Curtain & The Berlin Blockade (1946–1949)',
    shortTitle: 'IRON CURTAIN & BERLIN (1946–49)',
    cover: {
      eyebrow: 'ENQUIRY 03 • COLD WAR DIVIDE',
      title: 'The Iron Curtain & The Berlin Blockade',
      image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
      meta: 'How Churchill’s Iron Curtain, Marshall Aid, and the Berlin Airlift locked Europe into two rival blocs.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'EUROPE DIVIDES',
        date: '1946–49',
        top: { kicker: 'SOVIET TAKEOVER', title: 'Iron Curtain East', sub: 'One-party states under Cominform control', tone: 'red' },
        connector: 'VS',
        bottom: { kicker: 'US CONTAINMENT', title: 'Dollars & Airlift West', sub: 'Marshall Aid rebuilds allies and saves Berlin', tone: 'blue' }
      },
      {
        type: 'hero_actions',
        badge: 'SPEECH & COUP',
        date: '1946–48',
        kicker: 'EASTERN BLOC SEALED',
        num: '1946',
        sub: 'Churchill warned an Iron Curtain split Europe from Stettin to Trieste',
        tone: 'red',
        actions: [
          { label: 'FULTON SPEECH', title: 'March 1946 Warning', sub: 'Truman stood by Churchill urging Western unity', tone: 'blue' },
          { label: 'SALAMI TACTICS', title: 'Slice by Slice', sub: 'Moscow rigged votes in Poland, Hungary and Romania', tone: 'red' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'CONTAINMENT',
        date: '1947',
        kicker: 'MARSHALL PLAN LIFELINE',
        num: '$13 Billion',
        sub: 'Sent to rebuild Western Europe so hunger would not breed Communism',
        tone: 'blue',
        cardTitle: 'Dollar Diplomacy',
        bullets: [
          'Truman Doctrine first gave $400 million to Greece and Turkey',
          'Marshall Plan rebuilt railways, factories and farms',
          'Stalin banned Eastern states and formed Cominform'
        ]
      },
      {
        type: 'pair',
        badge: 'FLASHPOINT YEAR',
        date: '1948',
        top: { kicker: 'FEBRUARY 1948', title: 'Prague Coup', sub: 'Czech communists seized power, shocking the West', tone: 'red' },
        connector: '→',
        bottom: { kicker: 'JUNE 1948', title: 'Deutschmark Launch', sub: 'Western zones merged money without Soviet approval', tone: 'blue' }
      },
      {
        type: 'hero_bullets',
        badge: 'OPERATION VITTLES',
        date: '1948–49',
        kicker: 'BERLIN AIRLIFT FLIGHTS',
        num: '277,000',
        sub: 'Allied supply flights beat Stalin’s 324-day siege of West Berlin',
        tone: 'amber',
        cardTitle: 'City Under Siege',
        bullets: [
          'Two million West Berliners faced cold, dark winters',
          'Mayor Ernst Reuter urged the world not to drop Berlin',
          'Pilot Gail Halvorsen dropped sweets to Berlin children'
        ]
      },
      {
        type: 'clash',
        badge: 'PERMANENT BLOCS',
        date: '1949–55',
        top: { kicker: 'APRIL–MAY 1949', title: 'FRG & NATO Born', sub: 'West Germany formed beside Western defence pact', tone: 'blue' },
        pill: 'VS',
        bottom: { kicker: '1949 & 1955', title: 'GDR & Warsaw Pact', sub: 'East Germany formed; Soviet alliance built in 1955', tone: 'red' }
      },
      {
        type: 'strip3',
        badge: 'HOW THE DIVIDE LOCKED',
        date: '1946–55',
        rows: [
          { kicker: 'TAKEOVER', title: 'Salami Tactics & Prague', sub: 'Eastern bloc silenced rival parties by 1948', tone: 'red' },
          { kicker: 'RECOVERY', title: 'Marshall Aid & Airlift', sub: 'Western zones grew richer and beat Stalin’s siege', tone: 'blue' },
          { kicker: 'ALLIANCES', title: 'NATO & Warsaw Pact', sub: 'Two Germanys faced off across armed treaties', tone: 'amber' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1946–55',
        cards: [
          { kicker: 'IRON CURTAIN', title: 'Split Europe', sub: 'Fulton speech and Cominform drew hard lines', stat: '1946', tone: 'red' },
          { kicker: 'MARSHALL AID', title: 'Western Revival', sub: 'Aid money slowed Communist appeal west', stat: '$13 Billion', tone: 'blue' },
          { kicker: 'BERLIN AIRLIFT', title: 'Zero Surrender', sub: 'Allied planes fed a city for 324 days', stat: '277,000', tone: 'amber' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Why did Stalin attack the 1947 Marshall Plan as "dollar imperialism"?',
        opts: [
          'He feared US economic aid would buy European loyalty and weaken Soviet control',
          'It forced all European factories to shut down',
          'It gave Eastern Europe more money than Western Europe'
        ],
        ans: 0,
        fb: 'Stalin banned Eastern states from taking Marshall Aid and created Cominform in 1947 to tighten Soviet control.'
      },
      {
        q: 'What triggered Stalin’s blockade of West Berlin in June 1948?',
        opts: [
          'NATO troops invaded Warsaw',
          'Britain, France and America united their zones and introduced the new Deutschmark',
          'Mayor Ernst Reuter asked Soviet troops to stay forever'
        ],
        ans: 1,
        fb: 'Western money reform revived the western zones without Soviet approval, so Stalin shut all road, rail, and canal routes into Berlin.'
      },
      {
        q: 'What did the outcome of the 1948–49 Berlin Airlift lead to?',
        opts: [
          'Germany reunified at once as a neutral state',
          'All US troops left Europe by 1950',
          'Two separate German states and rival alliances, NATO and later the Warsaw Pact'
        ],
        ans: 2,
        fb: 'West Berlin stayed free through the Airlift, followed by West Germany and NATO in 1949, East Germany that October, and the Warsaw Pact in 1955.'
      }
    ],
    beats: makeBeats(2, [
      {
        label: 'Wings Over Berlin Rubble',
        image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
        caption: 'West Berlin children cheer a C-54 Skymaster landing at Tempelhof, 1948 — NARA / USAF',
        sourceTag: 'BERLIN • 1948',
        sourceMeta: 'Tempelhof Airport • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'Children climbed onto West Berlin rubble in 1948. They cheered as an American cargo plane roared low above broken roofs.'
      },
      {
        label: 'A Continent Torn Apart',
        image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
        caption: 'Air corridors kept two million West Berliners fed through Stalin’s siege',
        sourceTag: 'DIVIDED EUROPE • 1946–49',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 0,
        scale: 1.56,
        originX: 48,
        originY: 40,
        text: 'From 1946 to 1949, barbed wire, aid cash, and daring flights split Europe in two. West Berlin tested Western nerve.'
      },
      {
        label: 'Iron Curtain & Salami Tactics',
        image: '/images/cold_war/iron_curtain_churchill_speech_page.png',
        caption: 'Winston Churchill speaking at Fulton, Missouri, March 1946 — National Churchill Museum / PD',
        sourceTag: 'IRON CURTAIN • 1946',
        sourceMeta: 'Fulton Speech • Public Domain',
        midImage: '/images/cold_war/maps/ks3_cw_map_l3_iron_curtain_berlin_airlift_1946_49.svg',
        midCaption: 'Divided Europe map showing the Iron Curtain and Berlin air corridors',
        midOriginX: 42,
        midOriginY: 46,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 40,
        text: 'In March 1946, Churchill warned of an Iron Curtain across Europe. Behind it, Moscow used salami tactics to crush rivals slice by slice.'
      },
      {
        label: 'Truman Doctrine & Marshall Aid',
        image: '/images/aqa_cold_war/l03_banner_truman_congress_1947.jpg',
        caption: 'President Truman addressing Congress, March 1947 — Harry S. Truman Library / NARA',
        sourceTag: 'CONTAINMENT • 1947',
        sourceMeta: 'US Aid • Public Domain',
        midImage: '/images/ks3_cold_war/cw_l3_b1_marshall_plan_germany_nara_541691.jpg',
        midCaption: 'Marshall Plan rubble clearing and reconstruction in West Berlin',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 42,
        text: 'Truman pledged aid to halt Communism. Money flowed to Greece and Turkey, then the $13 billion Marshall Plan. Moscow formed Cominform in response.'
      },
      {
        label: 'Prague Coup & Currency Clash',
        image: '/images/ks3_cold_war/cw_l3_b2_gottwald_prague_1948.jpg',
        caption: 'Communist leaders take power in Prague, February 1948 — Archival Record',
        sourceTag: 'FLASHPOINT • 1948',
        sourceMeta: 'Prague & Essen • Public Domain',
        midImage: '/images/cold_war/marshall_plan_aid_germany_1948.jpg',
        midCaption: 'Mother and child walking past Marshall Plan construction in West Germany, 1948',
        midOriginX: 46,
        midOriginY: 48,
        graphicIdx: 3,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'In February 1948, communists seized Prague. When Western allies launched the new Deutschmark in June 1948, Stalin struck back.'
      },
      {
        label: 'Berlin Airlift & Candy Bombers',
        image: '/images/ks3_cold_war/cw_l3_b3_c54_skymaster_berlin_airlift_1948.jpg',
        caption: 'Crew unloading C-54 cargo lorries during Operation Vittles, 1948 — USAF / NARA',
        sourceTag: 'OPERATION VITTLES • 1948–49',
        sourceMeta: 'Tempelhof • Public Domain',
        midImage: '/images/cold_war/candy_bomber_gail_halvorsen_1948.jpg',
        midCaption: 'Lieutenant Gail Halvorsen tying tiny handkerchief parachutes in 1948',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'Stalin blocked every road and rail route into West Berlin. Allied planes flew 277,000 flights over 324 days, while Gail Halvorsen dropped sweets to children.'
      },
      {
        label: 'NATO & The Warsaw Pact',
        image: '/images/ks3_cold_war/cw_l3_s4_truman_signing_nato_treaty_1949.jpg',
        caption: 'Truman signing the North Atlantic Treaty, April 1949 — NARA',
        sourceTag: 'RIVAL ALLIANCES • 1949–55',
        sourceMeta: 'Washington & Warsaw • Public Domain',
        midImage: '/images/aqa_cold_war/l07_b2_warsaw_pact_1955.jpg',
        midCaption: 'Warsaw Pact signing ceremony, May 1955',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 5,
        scale: 1.18,
        driftScale: 1.32,
        originX: 48,
        originY: 44,
        text: 'Stalin lifted Berlin’s blockade in May 1949. Yet NATO and two Germanys were born in 1949, followed by the Soviet Warsaw Pact in 1955.'
      },
      {
        label: 'Three Air Corridors Held',
        image: '/images/cold_war/berlin_blockade_air_corridors_map.png',
        caption: 'Three Allied air corridors supplying West Berlin from Hamburg, Hanover and Frankfurt — Public Domain',
        sourceTag: 'AIR CORRIDORS • 1948–49',
        sourceMeta: 'Three Allied Corridors • Public Domain',
        compareImages: [
          { src: '/images/cold_war/iron_curtain_churchill_speech_page.png', label: '1946 CURTAIN', sub: 'Fulton warning', tone: 'red' },
          { src: '/images/cold_war/candy_bomber_gail_halvorsen_1948.jpg', label: '1948–49 AIRLIFT', sub: 'Candy bombers & coal', tone: 'gold' },
          { src: '/images/ks3_cold_war/cw_l3_s4_truman_signing_nato_treaty_1949.jpg', label: '1949 NATO', sub: 'Western defence bloc', tone: 'blue' }
        ],
        graphicIdx: 6,
        scale: 1.12,
        originX: 50,
        originY: 48,
        text: 'West Berliners froze on tiny rations yet held out with Mayor Ernst Reuter. Together they proved the West would not yield Berlin.'
      },
      {
        label: 'Europe Locked in Two',
        image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
        caption: 'By 1949 Europe was split into armed capitalist and communist alliances',
        sourceTag: 'SYNTHESIS • 1949–55',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Stalin had hoped to force the Allies out of Berlin. Instead, his blockade united the West and locked Europe in two.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/cold_war/berlin_airlift_c54_tempelhof.jpg',
        caption: 'From the 1946 Iron Curtain to $13 Billion Marshall Aid and 277,000 Berlin flights',
        sourceTag: 'TAKEAWAY • LESSON 03',
        sourceMeta: 'Next: Cuban Missile Crisis',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Remember these three anchors: the 1946 Iron Curtain, $13 Billion in Marshall Aid, and 277,000 Berlin Airlift flights.'
      }
    ])
  },

  // =========================================================================
  // LESSON 4 (Cast A): Nuclear Brinkmanship: The Cuban Missile Crisis (1962)
  // =========================================================================
  {
    lessonId: 'lesson_4',
    num: '04',
    label: 'Nuclear Brinkmanship: The Cuban Missile Crisis (1962)',
    shortTitle: 'CUBAN MISSILE CRISIS (1962)',
    cover: {
      eyebrow: 'ENQUIRY 04 • NUCLEAR BRINKMANSHIP',
      title: 'Nuclear Brinkmanship: The Cuban Missile Crisis',
      image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
      meta: 'For thirteen days in October 1962, Soviet missiles in Cuba pushed the world to the nuclear brink.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'BRINK OF WAR',
        date: 'OCTOBER 1962',
        top: { kicker: 'THE DANGER', title: 'Missiles 90 Miles Away', sub: 'Soviet launch pads spotted in western Cuba', tone: 'red' },
        connector: '→',
        bottom: { kicker: 'THE OUTCOME', title: '13 Days to a Deal', sub: 'Quiet talks pulled both powers back', tone: 'blue' }
      },
      {
        type: 'pair',
        badge: 'CUBA TURNS EAST',
        date: '1959–61',
        top: { kicker: 'JAN 1959 & US BAN', title: 'Fidel Castro Wins', sub: 'US trade cuts pushed Havana toward Soviet aid', tone: 'amber' },
        connector: '→',
        bottom: { kicker: 'APRIL 1961 FIASCO', title: 'Bay of Pigs Disaster', sub: 'Failed CIA-backed exile raid shamed JFK', tone: 'red' }
      },
      {
        type: 'hero_actions',
        badge: 'SPY DISCOVERY',
        date: '14 OCTOBER 1962',
        kicker: 'U-2 SPY FLIGHT',
        num: '90',
        sub: 'Miles from Cuba to Florida made San Cristóbal launch sites lethal',
        tone: 'red',
        actions: [
          { label: 'KHRUSHCHEV’S AIM', title: 'Shield Cuba & Match Turkey', sub: 'Offset US Jupiter missiles near Soviet borders', tone: 'red' },
          { label: 'US ALARM', title: '15-Minute Strike', sub: 'Major US cities fell inside Soviet nuclear range', tone: 'blue' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'QUARANTINE LINE',
        date: '16–24 OCT 1962',
        kicker: 'DAYS OF BRINKMANSHIP',
        num: '13',
        sub: 'Days while ExComm held secret crisis talks and DEFCON 2 armed',
        tone: 'amber',
        cardTitle: 'Naval Blockade',
        bullets: [
          'JFK rejected air strikes that risked world war',
          'Warships ringed Cuba to halt Soviet ships',
          'Families in Havana and Florida braced for raids'
        ]
      },
      {
        type: 'hero_actions',
        badge: 'BLACK SATURDAY',
        date: '27 OCTOBER 1962',
        kicker: 'THE CLOSEST HOUR',
        num: '1',
        sub: 'Officer veto aboard Soviet submarine B-59 stopped a nuclear shot',
        tone: 'red',
        actions: [
          { label: 'AT THE BRINK', title: 'U-2 Downed Over Cuba', sub: 'A Soviet unit fired without orders from Moscow', tone: 'red' },
          { label: 'ARKHIPOV’S VETO', title: 'Stopped Nuclear Launch', sub: 'Vasili Arkhipov said no under US depth charges', tone: 'emerald' }
        ]
      },
      {
        type: 'pair',
        badge: 'SECRET RETREAT',
        date: 'OCT 1962 – 1963',
        top: { kicker: '28 OCTOBER DEAL', title: 'Public & Secret Terms', sub: 'US vowed no Cuba raid and quietly quit Turkey', tone: 'blue' },
        connector: '→',
        bottom: { kicker: '1963 SAFEGUARDS', title: 'Hotline & Test Ban', sub: 'Direct Moscow–Washington link cut future risks', tone: 'emerald' }
      },
      {
        type: 'strip3',
        badge: 'CRISIS TIMELINE',
        date: '1962–63',
        rows: [
          { kicker: 'TRIGGER', title: 'Bay of Pigs to U-2 Photos', sub: 'Secret R-12 launch pads built in western Cuba', tone: 'red' },
          { kicker: 'STAND-OFF', title: 'ExComm & Arkhipov’s Veto', sub: 'Blockade and calm nerve halted nuclear error', tone: 'amber' },
          { kicker: 'THAW', title: 'Secret Deal & 1963 Hotline', sub: 'Powers pulled back missiles and set crisis rules', tone: 'emerald' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1962–63',
        cards: [
          { kicker: 'CLOSE RANGE', title: 'Florida Threatened', sub: 'Castro turned East after 1961 Bay of Pigs', stat: '90 Miles', tone: 'red' },
          { kicker: 'NUCLEAR BRINK', title: 'Black Saturday', sub: 'Arkhipov stopped nuclear launch aboard B-59', stat: '13 Days', tone: 'amber' },
          { kicker: 'TALKS WIN', title: 'Hotline & Treaties', sub: 'Both sides pulled missiles back to save peace', stat: '1963', tone: 'blue' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Why did Fidel Castro accept Soviet nuclear missiles in Cuba in 1962?',
        opts: [
          'Cuba hoped to invade Western Europe',
          'After US trade bans and the 1961 Bay of Pigs raid, Castro feared another US attack',
          'Britain asked Khrushchev to guard the Caribbean'
        ],
        ans: 1,
        fb: 'The failed US-backed Bay of Pigs raid in April 1961 made Castro seek Soviet protection against another invasion.'
      },
      {
        q: 'Why did Kennedy choose a naval "quarantine" over immediate air strikes in October 1962?',
        opts: [
          'A blockade bought time for talks without immediately killing Soviet crews',
          'America had no bombers near Florida',
          'ExComm all wanted instant surrender'
        ],
        ans: 0,
        fb: 'Kennedy and ExComm called it a quarantine to avoid an act of war, forcing Soviet ships to turn back peacefully.'
      },
      {
        q: 'What secret part of the 28 October 1962 deal was kept hidden from the public?',
        opts: [
          'America gave Alaska back to Russia',
          'Castro agreed to step down within six weeks',
          'America promised to quietly dismantle its Jupiter missiles in Turkey'
        ],
        ans: 2,
        fb: 'Publicly Kennedy vowed not to invade Cuba, yet secretly promised to remove US Jupiter missiles from Turkey months later.'
      }
    ],
    beats: makeBeats(3, [
      {
        label: 'Inside the Cabinet Room',
        image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
        caption: 'President Kennedy and ExComm advisers inside the White House, October 1962 — JFK Library',
        sourceTag: 'WHITE HOUSE • OCT 1962',
        sourceMeta: 'JFK Presidential Library • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 44,
        text: 'Inside a White House room in October 1962, US leaders stared at spy photos. Soviet nuclear missiles now sat minutes from Florida.'
      },
      {
        label: 'Thirteen Days on the Edge',
        image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
        caption: 'No moment in the Cold War brought humanity closer to nuclear destruction',
        sourceTag: 'BRINKMANSHIP • 1962',
        sourceMeta: 'JFK Library • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 46,
        originY: 42,
        text: 'For thirteen days, nuclear war hung by a thread. How did Cuba push both powers to the edge, and then back?'
      },
      {
        label: 'Castro & The Bay of Pigs',
        image: '/images/gcse_cold_war/kt2/cw_l6_b0_castro_havana_1959.jpg',
        caption: 'Fidel Castro speaking in Havana after seizing power in 1959 — Archival Record',
        sourceTag: 'CUBA • 1959–61',
        sourceMeta: 'Havana & Bay of Pigs • Public Domain',
        midImage: '/images/aqa_cold_war/l10_b2_bay_of_pigs_1961.jpg',
        midCaption: 'Captured Brigade 2506 exiles after the failed April 1961 Bay of Pigs raid',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.32,
        originX: 46,
        originY: 42,
        text: 'Fidel Castro won Cuba in 1959. US trade bans and the failed 1961 Bay of Pigs raid made ordinary Cubans brace for invasion and turn to Moscow.'
      },
      {
        label: 'U-2 Spy Planes Spot Sites',
        image: '/images/cold_war/u2_cuba_missile_site_1962.jpg',
        caption: 'CIA U-2 photo showing Soviet R-12 launch site at San Cristóbal, 14 October 1962',
        sourceTag: 'U-2 RECON • 14 OCT 1962',
        sourceMeta: 'CIA / NARA • Public Domain',
        midImage: '/images/cold_war/maps/ks3_cw_map_l4_cuban_missile_crisis_1959_62.svg',
        midCaption: 'Missile range map from Cuba across the United States',
        midOriginX: 48,
        midOriginY: 50,
        graphicIdx: 2,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 48,
        text: 'Cuba lay just 90 miles from Florida. On 14 October 1962, a U-2 spy plane found Soviet nuclear pads meant to match US missiles in Turkey.'
      },
      {
        label: 'ExComm & The Quarantine',
        image: '/images/cold_war/jfk_cuba_address_oval_office_1962.jpg',
        caption: 'Kennedy telling television viewers of the naval quarantine, 22 October 1962 — JFK Library',
        sourceTag: 'QUARANTINE • OCT 1962',
        sourceMeta: 'Oval Office & Atlantic • Public Domain',
        midImage: '/images/cold_war/us_navy_p2_neptune_cuban_missile_1962.jpg',
        midCaption: 'US Navy P-2 Neptune patrolling low over Soviet freighter Okhotsk',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 3,
        scale: 1.18,
        driftScale: 1.32,
        originX: 48,
        originY: 40,
        text: 'Across 13 tense days, Kennedy and ExComm ruled out quick air strikes. Warships boxed in Cuba while worried Florida families bought tinned food.'
      },
      {
        label: 'Black Saturday & Vasili Arkhipov',
        image: '/images/cold_war/adlai_stevenson_un_cuba_1962.jpg',
        caption: 'Adlai Stevenson displaying U-2 proof at the United Nations, 25 October 1962 — UN Photo',
        sourceTag: 'BLACK SATURDAY • 27 OCT 1962',
        sourceMeta: 'UN & Submarine B-59 • Public Domain',
        midImage: '/images/cold_war/soviet_b59_submarine_1962.jpg',
        midCaption: 'Soviet submarine B-59 forced to surface near US vessels, October 1962',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 46,
        originY: 44,
        text: 'On Black Saturday, a Soviet unit downed a U-2 plane. Beneath Atlantic waves, 1 Soviet officer, Vasili Arkhipov, vetoed firing a nuclear torpedo from sub B-59.'
      },
      {
        label: 'The Secret Deal & Hotline',
        image: '/images/cold_war/jfk_letter_khrushchev_draft_1962.jpg',
        caption: 'Kennedy’s handwritten notes on his letter to Khrushchev, October 1962 — JFK Library',
        sourceTag: 'DIPLOMACY • 1962–63',
        sourceMeta: 'JFK Library • Public Domain',
        midImage: '/images/aqa_cold_war/l10_b5_test_ban_treaty_1963.jpg',
        midCaption: 'Kennedy signing the Limited Test Ban Treaty, 1963',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 46,
        text: 'On 28 October, Khrushchev pulled out Cuban missiles. Kennedy vowed never to invade, quietly left Turkey, and set up the 1963 Hotline.'
      },
      {
        label: 'Soviet Missiles Leave Cuba',
        image: '/images/cold_war/cuba_uss_barry_anosov_1962.jpg',
        caption: 'USS Barry inspecting Soviet freighter Anosov carrying missiles out of Cuba — US Navy',
        sourceTag: 'WITHDRAWAL • NOV 1962',
        sourceMeta: 'US Navy Photograph • Public Domain',
        compareImages: [
          { src: '/images/cold_war/u2_cuba_missile_site_1962.jpg', label: '14 OCT U-2', sub: 'Pads spotted in Cuba', tone: 'red' },
          { src: '/images/cold_war/soviet_b59_submarine_1962.jpg', label: '27 OCT B-59', sub: 'Arkhipov stops launch', tone: 'gold' },
          { src: '/images/aqa_cold_war/l10_b5_test_ban_treaty_1963.jpg', label: '1963 TREATY', sub: 'Hotline & air test ban', tone: 'green' }
        ],
        graphicIdx: 6,
        scale: 1.14,
        originX: 50,
        originY: 48,
        text: 'Soviet cargo ships carried missiles home under watchful patrol planes. Months later, the 1963 Test Ban Treaty banned open-air nuclear blasts.'
      },
      {
        label: 'Why Peace Survived',
        image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
        caption: 'Brinkmanship nearly triggered catastrophe before quiet compromise took hold',
        sourceTag: 'SYNTHESIS • 1962',
        sourceMeta: 'JFK Library • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Both leaders stared at nuclear ruin and chose to deal. They proved direct talks mattered when mistakes could end the world.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
        caption: 'From 90 miles off Florida to 13 days of crisis and the 1963 Hotline thaw',
        sourceTag: 'TAKEAWAY • LESSON 04',
        sourceMeta: 'Next: Proxy Wars in Asia',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Keep three points sharp: missiles 90 Miles off Florida, 13 Days at the brink, and a secret deal creating the 1963 Hotline.'
      }
    ])
  },

  // =========================================================================
  // LESSON 5 (Cast B): Cold War Proxy Wars in Asia: Korea & Vietnam (1950–1975)
  // =========================================================================
  {
    lessonId: 'lesson_5',
    num: '05',
    label: 'Cold War Proxy Wars in Asia: Korea & Vietnam (1950–1975)',
    shortTitle: 'ASIA PROXY WARS (1950–75)',
    cover: {
      eyebrow: 'ENQUIRY 05 • PROXY CONFLICTS IN ASIA',
      title: 'Cold War Proxy Wars in Asia: Korea & Vietnam',
      image: '/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg',
      meta: 'While Europe stayed locked behind borders, superpowers fought devastating Asian wars by proxy.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'PROXY WARFARE',
        date: '1950–75',
        top: { kicker: 'THE MECHANISM', title: 'Cold in Europe, Hot in Asia', sub: 'Powers armed local sides rather than fight directly', tone: 'amber' },
        connector: '→',
        bottom: { kicker: 'HUMAN COST', title: 'Millions Killed & Uprooted', sub: 'Families bore bombs, toxins and mass flight', tone: 'red' }
      },
      {
        type: 'hero_actions',
        badge: 'ASIA TURNS RED',
        date: '1949–50',
        kicker: '1949 DOUBLE SHOCK',
        num: '2',
        sub: 'Events in 1949 shook Washington and sparked Containment in Asia',
        tone: 'red',
        actions: [
          { label: 'CHINA & BOMB', title: 'Mao Wins & Soviets Test', sub: 'China turned Communist as Russia built the bomb', tone: 'red' },
          { label: 'NSC-68 & DOMINOES', title: 'Stop Every Domino', sub: 'Secret US plan tripled spending against Asian Communism', tone: 'blue' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'KOREAN WAR',
        date: '1950–53',
        kicker: 'STALEMATE ON THE 38TH',
        num: '3 Million',
        sub: 'Soldiers and civilians died across three brutal years',
        tone: 'red',
        cardTitle: 'War & Refugees',
        bullets: [
          'UN landings at Inchon drove North Korea toward China',
          'Chinese armies pushed lines back near the 38th parallel',
          'Reverend Chang-Soon Lee described freezing families fleeing south'
        ]
      },
      {
        type: 'pair',
        badge: 'VIETNAM ESCALATES',
        date: '1954–65',
        top: { kicker: '1954 DIVISION', title: 'Dien Bien Phu & 17th Line', sub: 'Ho Chi Minh beat France; Ngo Dinh Diem blocked votes', tone: 'amber' },
        connector: '→',
        bottom: { kicker: '1964 TONKIN', title: 'US Troops Flood In', sub: 'Congress backed war after the 1964 Gulf of Tonkin clash', tone: 'blue' }
      },
      {
        type: 'hero_bullets',
        badge: 'GUERRILLA FIGHT',
        date: '1965–68',
        kicker: 'US FORCE DEPLOYED',
        num: '500,000',
        sub: 'US troops peaked in Vietnam against Cu Chi tunnels and jungle trails',
        tone: 'amber',
        cardTitle: 'Guerrilla Tactics',
        bullets: [
          'Vietcong fighters struck from miles of Cu Chi tunnels',
          'Supply lines along the Ho Chi Minh Trail survived bombs',
          'Agent Orange and napalm burned woods and peasant villages'
        ]
      },
      {
        type: 'clash',
        badge: 'TURNING TIDE',
        date: '1968–75',
        top: { kicker: 'VIETNAMESE ENDURANCE', title: 'Dr Đặng Thùy Trâm & Tet', sub: 'Medics worked under bombs as 1968 Tet shocked US voters', tone: 'red' },
        pill: '→',
        bottom: { kicker: 'APRIL 1975', title: 'US Exit & Saigon Fall', sub: 'Choppers lifted evacuees off Saigon rooftops in 1975', tone: 'blue' }
      },
      {
        type: 'strip3',
        badge: 'KOREA VS VIETNAM',
        date: '1950–75',
        rows: [
          { kicker: 'KOREA 1950–53', title: 'Open Front & UN Aid', sub: 'Ended in truce holding the 38th parallel', tone: 'blue' },
          { kicker: 'VIETNAM 1965–75', title: 'Tunnels & TV Shock', sub: 'Heavy bombs failed against local guerrilla fighters', tone: 'red' },
          { kicker: 'CIVILIAN COST', title: 'Refugees & Ruined Land', sub: 'Korean and Vietnamese families paid the highest price', tone: 'amber' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1950–75',
        cards: [
          { kicker: 'KOREA', title: 'Divided Truce', sub: '38th parallel held via UN forces', stat: '3 Million Dead', tone: 'blue' },
          { kicker: 'VIETNAM', title: 'Limits of Might', sub: 'Guerrilla resolve outlasted US power', stat: '500,000 Troops', tone: 'amber' },
          { kicker: 'SAIGON FALLS', title: 'US Pullout', sub: 'Vietnam united under Communism in 1975', stat: '1975', tone: 'red' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'What was "Domino Theory" in American Cold War strategy in Asia?',
        opts: [
          'If one country fell to Communism, neighbouring nations would soon follow',
          'Every superpower conflict had to end inside thirty-eight days',
          'European empires had to be rebuilt across China'
        ],
        ans: 0,
        fb: 'Following Mao’s 1949 win in China, US leaders argued that if Korea or Vietnam turned Communist, nearby states would topple next.'
      },
      {
        q: 'Why could America hold South Korea yet fail in Vietnam?',
        opts: [
          'America used no air power in Vietnam',
          'Vietnam had fierce nationalist guerrilla fighters, jungle cover and collapsing US public backing',
          'Britain sent half a million soldiers to fight in Korea'
        ],
        ans: 1,
        fb: 'Unlike Korea’s open battlefronts and UN backing, Vietnam saw Vietcong jungle tunnels, Ho Chi Minh Trail supplies, and lost US morale after Tet.'
      },
      {
        q: 'Who was Dr Đặng Thùy Trâm?',
        opts: [
          'The American general leading the Inchon landings',
          'The South Korean envoy who signed the 1953 ceasefire',
          'A North Vietnamese field surgeon whose diary recorded fighter and civilian suffering'
        ],
        ans: 2,
        fb: 'Dr Đặng Thùy Trâm kept vivid diaries while treating the wounded in Quảng Ngãi until her death in 1970.'
      }
    ],
    beats: makeBeats(4, [
      {
        label: 'Helicopters Over Vietnam',
        image: '/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg',
        caption: 'US Army Bell UH-1D Huey helicopters landing troops in Vietnam, 1966 — US Army / NARA',
        sourceTag: 'VIETNAM WAR • 1966',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 48,
        originY: 46,
        text: 'Helicopters thumped low over green rice paddies. Young conscripts stepped into an undeclared war far from Europe.'
      },
      {
        label: 'Hot Wars in Asia',
        image: '/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg',
        caption: 'Fear of nuclear suicide in Europe pushed rivalry into Asian battlefields',
        sourceTag: 'PROXY WARS • 1950–75',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 44,
        originY: 48,
        text: 'Afraid of nuclear ruin in Europe, both superpowers fought bloody proxy wars in Asia. Why did Korea stall while Vietnam fell?'
      },
      {
        label: '1949 Shock & Domino Theory',
        image: '/images/cold_war/nsc_68_frontpage_1950.gif',
        caption: 'Declassified NSC-68 strategy report cover, April 1950 — Truman Library / NARA',
        sourceTag: 'CONTAINMENT • 1949–50',
        sourceMeta: 'Beijing & Washington • Public Domain',
        midImage: '/images/aqa_cold_war/l05_banner_mao_prc_1949.jpg',
        midCaption: 'Mao Zedong proclaiming the People’s Republic of China, October 1949',
        midOriginX: 50,
        midOriginY: 42,
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 44,
        text: 'In 1949, 2 shocks hit America: Mao Zedong won China, and Moscow built the bomb. NSC-68 feared Asian states falling like dominoes.'
      },
      {
        label: 'Korea: Inchon & Refugees',
        image: '/images/cold_war/korean_war_inchon_landing_1950.jpg',
        caption: 'UN amphibious landing at Inchon, September 1950 — US Navy / NARA',
        sourceTag: 'KOREAN WAR • 1950–53',
        sourceMeta: '38th Parallel • Public Domain',
        midImage: '/images/ks3_cold_war/cw_l7_b1_korean_war_refugees_dod.jpg',
        midCaption: 'Korean families trudging south across frozen roads away from fighting, 1951',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'North Korea attacked the South in 1950, drawing UN and Chinese armies in. About 3 million died, including freezing refugees like Reverend Chang-Soon Lee.'
      },
      {
        label: 'Divided Vietnam & Tonkin',
        image: '/images/aqa_cold_war/l06_banner_dien_bien_phu_1954.jpg',
        caption: 'French surrender at Dien Bien Phu, May 1954 — Archival Record',
        sourceTag: 'VIETNAM • 1954–64',
        sourceMeta: 'Geneva & Tonkin • Public Domain',
        midImage: '/images/usa/kt3/usa_l10_b2_lbj_signing_tonkin_resolution_1964.jpg',
        midCaption: 'President Johnson signing the Gulf of Tonkin Resolution, August 1964',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 3,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'Ho Chi Minh beat France at Dien Bien Phu in 1954, splitting Vietnam at the 17th line. Ngo Dinh Diem halted votes, and 1964 brought US war.'
      },
      {
        label: 'Tunnels & Agent Orange',
        image: '/images/cold_war/cu_chi_tunnel_rats_1967.jpg',
        caption: 'US soldier probing Vietcong tunnel network at Cu Chi, 1967 — US Army / NARA',
        sourceTag: 'GUERRILLA WAR • 1965–68',
        sourceMeta: 'Cu Chi & Jungle • Public Domain',
        midImage: '/images/usa/kt3/usa_l11_b3_ranch_hand_c123_agent_orange_run.jpg',
        midCaption: 'Operation Ranch Hand spraying Agent Orange defoliant over forest cover',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'Up to 500,000 US troops battled Vietcong fighters hiding inside Cu Chi tunnels. US planes dropped burning napalm and toxic Agent Orange across villages.'
      },
      {
        label: 'Dr Đặng Thùy Trâm & Tet',
        image: '/images/cold_war/vietnam_field_medic_1966.jpg',
        caption: 'Treating wounded personnel under jungle canopy, 1966 — NARA',
        sourceTag: 'HUMAN COST • 1968–70',
        sourceMeta: 'Field Medicine & Map • Public Domain',
        midImage: '/images/cold_war/maps/ks3_cw_map_l5_asia_proxy_wars_korea_vietnam_1950_75.svg',
        midCaption: 'Map of Korean and Vietnamese theatres and the Ho Chi Minh Trail',
        midOriginX: 46,
        midOriginY: 50,
        graphicIdx: 5,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 46,
        text: 'In Quảng Ngãi, surgeon Dr Đặng Thùy Trâm treated wounded fighters under daily bombs. In America, the 1968 Tet Offensive broke public faith.'
      },
      {
        label: 'The Fall of Saigon',
        image: '/images/usa/kt4/usa_kt4_l16_b1_frequent_wind_evacuees_1975.jpg',
        caption: 'Vietnamese evacuees scrambling into a CH-53 helicopter during Saigon’s fall, April 1975 — NARA',
        sourceTag: 'FALL OF SAIGON • 1975',
        sourceMeta: 'Operation Frequent Wind • Public Domain',
        compareImages: [
          { src: '/images/ks3_cold_war/cw_l7_b1_korean_war_refugees_dod.jpg', label: '1951 REFUGEES', sub: 'Korean civilians flee', tone: 'blue' },
          { src: '/images/cold_war/cu_chi_tunnel_rats_1967.jpg', label: 'CU CHI TUNNELS', sub: 'Guerrilla resistance', tone: 'gold' },
          { src: '/images/cold_war/museum/museum_03_ho_chi_minh_sandals.jpg', label: 'HO CHI MINH TRAIL', sub: 'Tyre sandals outlast bombs', tone: 'red' }
        ],
        graphicIdx: 6,
        scale: 1.14,
        originX: 50,
        originY: 46,
        text: 'US combat forces left in 1973, and Saigon fell in April 1975. Fighters wearing simple tyre sandals outlasted the world’s richest army.'
      },
      {
        label: 'Why Asia Broke Containment',
        image: '/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg',
        caption: 'Proxy wars showed military technology could not easily crush determined resistance',
        sourceTag: 'SYNTHESIS • 1950–75',
        sourceMeta: 'NARA • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'America saved South Korea on the 38th parallel. Yet Vietnam proved sheer firepower cannot beat local will.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg',
        caption: '3 Million Dead in Korea, 500,000 US troops in Vietnam, and Saigon falling in 1975',
        sourceTag: 'TAKEAWAY • LESSON 05',
        sourceMeta: 'Next: Collapse of the USSR',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Remember Asia’s proxy toll: 3 Million Dead in Korea, 500,000 Troops sent to Vietnam, and Saigon falling in 1975.'
      }
    ])
  },

  // =========================================================================
  // LESSON 6 (Cast B): Fall of the Berlin Wall & Collapse of the USSR (1989–1991)
  // =========================================================================
  {
    lessonId: 'lesson_6',
    num: '06',
    label: 'Fall of the Berlin Wall & Collapse of the USSR (1989–1991)',
    shortTitle: 'WALL FALL & USSR END (1989–91)',
    cover: {
      eyebrow: 'ENQUIRY 06 • END OF THE COLD WAR',
      title: 'Fall of the Berlin Wall & Collapse of the USSR',
      image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
      meta: 'How stagnation, Gorbachev’s reforms, and people power tore down the Berlin Wall and ended the Soviet Union.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE COLLAPSE',
        date: '1989–91',
        top: { kicker: 'THE WALL FELL FIRST', title: '9 November 1989', sub: 'Eastern Europe’s communist rulers fell peacefully', tone: 'blue' },
        connector: '→',
        bottom: { kicker: 'EMPIRE ENDED', title: 'December 1991', sub: 'USSR split into fifteen free republics', tone: 'red' }
      },
      {
        type: 'hero_actions',
        badge: 'CITY DIVIDED',
        date: '1961–89',
        kicker: 'BERLIN WALL',
        num: '28',
        sub: 'Years a concrete wall trapped East Berliners behind armed guards',
        tone: 'red',
        actions: [
          { label: 'AUGUST 1961', title: 'Stop Brain Drain', sub: 'Skilled doctors and young workers fled West', tone: 'red' },
          { label: 'STASI FEAR', title: 'Daily Spying', sub: 'Secret police watched homes, jobs and schools', tone: 'amber' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'ROT INSIDE USSR',
        date: '1979–85',
        kicker: 'ECONOMIC ROT',
        num: '1979',
        sub: 'Afghan war bled Soviet cash alongside empty shop shelves',
        tone: 'red',
        cardTitle: 'Why Moscow Weakened',
        bullets: [
          'Families queued hours for bread and basic shoes',
          'Brezhnev built missiles instead of consumer goods',
          'Reagan’s 1983 Star Wars shield threatened ruin'
        ]
      },
      {
        type: 'pair',
        badge: 'NEW THINKING',
        date: '1985–88',
        top: { kicker: 'GLASNOST & PERESTROIKA', title: 'Gorbachev’s Two Reforms', sub: 'Free speech and trade reforms exposed deep flaws', tone: 'blue' },
        connector: '+',
        bottom: { kicker: 'ARMS & SINATRA', title: '1987 INF & No Tanks', sub: 'Cut missiles with Reagan and ended Brezhnev’s force', tone: 'emerald' }
      },
      {
        type: 'hero_bullets',
        badge: 'PEOPLE POWER',
        date: '1989',
        kicker: 'EASTERN REVOLTS',
        num: '70,000',
        sub: 'Peaceful marchers filled Leipzig streets crying "We are the people"',
        tone: 'emerald',
        cardTitle: 'Dominoes in Reverse',
        bullets: [
          'Lech Wałęsa’s Solidarity won Polish votes in June',
          'Hungary cut its border wire with Austria in summer',
          'East German troops refused to shoot Leipzig crowds'
        ]
      },
      {
        type: 'pair',
        badge: 'WALL TO END',
        date: '1989–91',
        top: { kicker: '9 NOVEMBER 1989', title: 'Schabowski’s Slip', sub: 'Live mistake sent joyful crowds to open gates', tone: 'amber' },
        connector: '→',
        bottom: { kicker: 'DECEMBER 1991', title: 'USSR Ends', sub: 'After August’s failed coup, Boris Yeltsin ended USSR', tone: 'red' }
      },
      {
        type: 'strip3',
        badge: 'THREE CAUSES OF 1989',
        date: '1985–91',
        rows: [
          { kicker: 'STAGNATION', title: 'Empty Shops & Kabul', sub: 'War spending crushed Soviet daily living', tone: 'red' },
          { kicker: 'REFORM', title: 'Glasnost & Perestroika', sub: 'Gorbachev let Eastern neighbours choose freely', tone: 'blue' },
          { kicker: 'PEOPLE POWER', title: 'Solidarity & Berlin Crowds', sub: 'Unarmed citizens tore down forty years of fear', tone: 'emerald' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'causation',
        badge: 'KEY TAKEAWAY',
        date: '1989–91',
        cards: [
          { kicker: 'ECONOMIC ROT', title: 'Broken System', sub: 'Empty stores and war drained Soviet funds', stat: '1979', tone: 'red' },
          { kicker: 'REFORMS', title: 'Gorbachev’s Turn', sub: 'Glasnost, Perestroika and 1987 INF pact', stat: '28 Years', tone: 'blue' },
          { kicker: 'END OF USSR', title: '1989 to 1991', sub: 'Wall fell; USSR closed on Christmas 1991', stat: '1991', tone: 'emerald' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Why was the Berlin Wall built in August 1961?',
        opts: [
          'To keep West German tourists out of Warsaw',
          'To stop millions of skilled East Germans fleeing westward through Berlin',
          'To prepare for an American Olympic Games'
        ],
        ans: 1,
        fb: 'Over 2.5 million East Germans, many young doctors and engineers, fled west through Berlin before wire sealed the city.'
      },
      {
        q: 'How did Gorbachev’s "Sinatra Doctrine" change Eastern Europe in 1989?',
        opts: [
          'It ordered Soviet tanks back into Poland and East Germany',
          'It meant Moscow would let Eastern nations pick their own path without Soviet invasion',
          'It banned Glasnost and Perestroika outside Moscow'
        ],
        ans: 1,
        fb: 'Ending the Brezhnev Doctrine showed Moscow would not use tanks to save communist rulers from peaceful crowds.'
      },
      {
        q: 'What triggered the sudden opening of the Berlin Wall on 9 November 1989?',
        opts: [
          'American bulldozers knocked down Checkpoint Charlie',
          'A missile hit the Brandenburg Gate',
          'Spokesman Günter Schabowski mistakenly said travel rules took effect immediately'
        ],
        ans: 2,
        fb: 'Hearing Schabowski say borders were open immediately, huge crowds surged to Bornholmer Street until guards raised the gates.'
      }
    ],
    beats: makeBeats(5, [
      {
        label: 'Dancing on Concrete',
        image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
        caption: 'Berliners cheering and helping strangers onto the Wall, November 1989 — Public Domain',
        sourceTag: 'BERLIN • NOV 1989',
        sourceMeta: 'Brandenburg Gate • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'On 9 November 1989, strangers wept and hugged atop the Berlin Wall. Soon people chipped concrete loose with hammers and bare hands.'
      },
      {
        label: 'Superpower Unravels',
        image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
        caption: 'Two years later, the Soviet Union itself formally ceased to exist',
        sourceTag: '1989–91',
        sourceMeta: 'Archival Photograph • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 48,
        originY: 44,
        text: 'Two years later, the Soviet flag came down for good. How did empty shelves, reforms, and street courage end a superpower?'
      },
      {
        label: 'The Wall Built in 1961',
        image: '/images/ks3_cold_war/cw_l6_s1_east_berlin_border_1961_cia.jpg',
        caption: 'East German guard unrolling barbed wire across Berlin streets, August 1961 — CIA / NARA',
        sourceTag: 'BERLIN WALL • 1961',
        sourceMeta: 'Checkpoint Charlie • Public Domain',
        midImage: '/images/gcse_cold_war/checkpoint_charlie_tanks_1961.jpg',
        midCaption: 'US and Soviet tanks aiming barrel to barrel at Checkpoint Charlie, October 1961',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 1,
        scale: 1.18,
        driftScale: 1.32,
        originX: 46,
        originY: 48,
        text: 'For 28 years, a concrete wall split Berlin after 1961 tanks faced off at Checkpoint Charlie. Behind it, Stasi agents spied on neighbours.'
      },
      {
        label: 'Shortages & Afghanistan',
        image: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg',
        caption: 'Sparse shoe shelves inside a state shop in Moscow — Public Domain',
        sourceTag: 'STAGNATION • 1979–85',
        sourceMeta: 'Moscow & Kabul • Public Domain',
        midImage: '/images/gcse_cold_war/soviet_troops_helicopter_afghanistan.jpg',
        midCaption: 'Soviet soldiers boarding an Mi-8 helicopter in Afghanistan',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'Shoppers queued hours for basic shoes while factories built weapons. The 1979 Afghan war and Reagan’s Star Wars plan drained Soviet cash.'
      },
      {
        label: 'Gorbachev’s Twin Reforms',
        image: '/images/cold_war/reagan_gorbachev_geneva_summit_1985.jpg',
        caption: 'Reagan and Gorbachev smiling by the fireside in Geneva, November 1985 — White House',
        sourceTag: 'REFORM & SUMMITS • 1985–88',
        sourceMeta: 'Geneva & INF • Public Domain',
        midImage: '/images/gcse_cold_war/reagan_gorbachev_inf_treaty_1987.jpg',
        midCaption: 'Signing the 1987 INF Treaty eliminating intermediate nuclear missiles',
        midOriginX: 50,
        midOriginY: 42,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.3,
        originX: 48,
        originY: 42,
        text: 'Mikhail Gorbachev launched Glasnost for open speech and Perestroika for trade. He signed the 1987 INF pact and refused to send tanks abroad.'
      },
      {
        label: 'Solidarity & Leipzig Marches',
        image: '/images/gcse_cold_war/kt3/cw_l12_b0_polish_round_table_1989.jpg',
        caption: 'Lech Wałęsa and Solidarity leaders entering 1989 Polish Round Table talks — CC BY-SA / Archive',
        sourceTag: 'PEOPLE POWER • 1989',
        sourceMeta: 'Warsaw & Berlin • Public Domain / CC',
        midImage: '/images/gcse_cold_war/reagan_brandenburg_gate_1987.jpg',
        midCaption: 'Reagan challenging Gorbachev at the Brandenburg Gate, June 1987',
        midOriginX: 50,
        midOriginY: 42,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 44,
        text: 'Citizens seized the moment. Lech Wałęsa’s Solidarity won Poland’s elections. Hungary cut border wire, and 70,000 peaceful marchers filled Leipzig streets.'
      },
      {
        label: 'Schabowski’s Slip & End of USSR',
        image: '/images/ks3_cold_war/cw_l6_s3_schabowski_note_1989.jpg',
        caption: 'Günter Schabowski’s handwritten press note read live on 9 November 1989 — Federal Archives',
        sourceTag: '9 NOV 1989 • DEC 1991',
        sourceMeta: 'Berlin Border Crossing • Public Domain / CC',
        midImage: '/images/gcse_cold_war/kt3/cw_parallel_bornholmer_crossing_1989.jpg',
        midCaption: 'East Germans driving Trabants through Bornholmer Street crossing, November 1989',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 5,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'On 9 November 1989, spokesman Günter Schabowski misread his note and opened borders immediately. After a failed 1991 coup, Russia closed the USSR.'
      },
      {
        label: 'Wall Breached & Republics Split',
        image: '/images/cold_war/berlin_wall_fall_1989.jpg',
        caption: 'Crowds atop the Berlin Wall before the Brandenburg Gate, 1989 — Archival Record',
        sourceTag: 'DISSOLUTION • 1989–91',
        sourceMeta: 'Berlin & Belavezha • Public Domain',
        compareImages: [
          { src: '/images/cold_war/soviet_consumer_goods_shortage_shoes.jpg', label: 'EMPTY SHELVES', sub: 'Soviet spending strain', tone: 'red' },
          { src: '/images/gcse_cold_war/kt3/cw_l12_b0_polish_round_table_1989.jpg', label: 'SOLIDARITY', sub: 'Polish union wins vote', tone: 'blue' },
          { src: '/images/gcse_cold_war/kt3/cw_l12_b4_belavezha_accords_cis_1991.jpg', label: 'DEC 1991 END', sub: 'Republics dissolve USSR', tone: 'green' }
        ],
        graphicIdx: 6,
        scale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Long shop queues, Polish dockers, and joyful Berlin crowds all worked together. In December 1991, Boris Yeltsin and republic leaders ended the USSR.'
      },
      {
        label: 'Forty-Six Years Over',
        image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
        caption: 'The red flag lowered over the Kremlin on Christmas Day 1991',
        sourceTag: 'SYNTHESIS • 1991',
        sourceMeta: 'Brandenburg Gate • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Not one nuclear bomb ended the Cold War. Economic collapse and brave citizens tore down the divide from within.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/gcse_cold_war/kt3/cw_l12_banner_brandenburg_gate_wall_1989.jpg',
        caption: '1979 stagnation, 28 Years of the Wall, and 1991 dissolution ended Moscow’s empire',
        sourceTag: 'TAKEAWAY • LESSON 06',
        sourceMeta: 'Next: Synoptic Assessment',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Hold on to three clues: 1979 economic decay, the Wall lasting 28 Years, and Gorbachev’s peaceful exit leading to the USSR ending in 1991.'
      }
    ])
  },

  // =========================================================================
  // LESSON 7 (Cast B): Synoptic Assessment: Reassessing the ‘Cold’ War (1945–1991)
  // =========================================================================
  {
    lessonId: 'lesson_7',
    num: '07',
    label: 'Synoptic Assessment: Reassessing the ‘Cold’ War (1945–1991)',
    shortTitle: 'WAS IT REALLY COLD? (1945–91)',
    cover: {
      eyebrow: 'ENQUIRY 07 • SYNOPTIC JUDGMENT',
      title: 'Synoptic Assessment: Reassessing the ‘Cold’ War',
      image: '/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg',
      meta: 'Superpowers avoided direct war, yet proxies, crushed uprisings, spies, and nuclear tests left a burning toll.'
    },
    graphics: [
      {
        type: 'pair',
        badge: 'THE VERDICT QUESTION',
        date: '1945–91',
        top: { kicker: 'THE OLD MYTH', title: 'A "Long Peace"', sub: 'No nuclear bomb hit London, New York or Moscow', tone: 'blue' },
        connector: 'VS',
        bottom: { kicker: 'GLOBAL REALITY', title: 'Hot Around the World', sub: 'Proxy blood, crushed revolts and nuclear fallout', tone: 'red' }
      },
      {
        type: 'pair',
        badge: 'THE 1970S THAW',
        date: '1972–79',
        top: { kicker: 'DÉTENTE DEALS', title: 'SALT I & Helsinki', sub: 'Nixon, Ford and Brezhnev signed arms and rights pacts', tone: 'emerald' },
        connector: '→',
        bottom: { kicker: '1979 SHATTER', title: 'Kabul Invasion', sub: 'Soviet tanks in Afghanistan broke Détente fast', tone: 'red' }
      },
      {
        type: 'hero_actions',
        badge: 'EASTERN REVOLTS',
        date: '1956 & 1968',
        kicker: 'BREZHNEV DOCTRINE',
        num: '2',
        sub: 'Reformist governments crushed by Soviet tanks in Budapest and Prague',
        tone: 'red',
        actions: [
          { label: 'HUNGARY 1956', title: 'Imre Nagy Overturned', sub: 'Soviet tanks crushed Budapest after Nagy quit Warsaw Pact', tone: 'red' },
          { label: 'PRAGUE SPRING 1968', title: 'Alexander Dubček Halted', sub: 'Brezhnev sent half a million troops to crush freer rule', tone: 'amber' }
        ]
      },
      {
        type: 'hero_bullets',
        badge: 'OUTSIDE EUROPE',
        date: '1945–91',
        kicker: 'GLOBAL PROXY TOLL',
        num: '20 Million',
        sub: 'Dead across proxy wars beyond Europe and North America',
        tone: 'red',
        cardTitle: 'Hot Flashpoints',
        bullets: [
          'CIA and KGB meddled in Congo, Chile and Angola',
          'Elected Congo leader Patrice Lumumba died in 1961',
          'Asia and Africa paid in blood for superpower rivalry'
        ]
      },
      {
        type: 'clash',
        badge: 'EYES IN ORBIT',
        date: '1957–69',
        top: { kicker: 'SHADOW ESPIONAGE', title: 'U-2 & Spy Networks', sub: 'Gary Powers shot down in 1960; mole hunts gripped embassies', tone: 'amber' },
        pill: '+',
        bottom: { kicker: 'SPACE RACE', title: 'Sputnik 1 to Apollo 11', sub: 'War rockets also carried humans onto the Moon', tone: 'blue' }
      },
      {
        type: 'hero_bullets',
        badge: 'SILENT RADIATION',
        date: '1954–80',
        kicker: 'CASTLE BRAVO BLAST',
        num: '15',
        sub: 'Megaton US hydrogen bomb poisoned Marshall Islanders in 1954',
        tone: 'amber',
        cardTitle: 'Living Under Fear',
        bullets: [
          'Islands asked the UN for help after ash brought burns',
          'MAD meant nuclear launch guaranteed mutual suicide',
          'Protect and Survive leaflets warned British families'
        ]
      },
      {
        type: 'strip3',
        badge: 'REASSESSING THE WAR',
        date: '1945–91',
        rows: [
          { kicker: 'EUROPE PEACE', title: 'Only Partly Peaceful', sub: 'Superpowers avoided war yet crushed 1956 and 1968', tone: 'blue' },
          { kicker: 'GLOBAL HORROR', title: 'Hot Wars Abroad', sub: 'Twenty million dead in Asia, Africa and Latin America', tone: 'red' },
          { kicker: 'PEACETIME SCAR', title: 'Fallout & Dread', sub: 'Bomb tests and raid drills shadowed daily life', tone: 'amber' }
        ]
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'FINAL VERDICT',
        date: '1945–91',
        cards: [
          { kicker: 'CRUSHED HOPES', title: '1956 & 1968', sub: 'Nagy and Dubček met tanks before 1970s Détente', stat: '2 Revolts', tone: 'blue' },
          { kicker: 'PROXY WARS', title: 'Global Bloodshed', sub: 'Cold for Europe meant terrible heat abroad', stat: '20 Million Dead', tone: 'red' },
          { kicker: 'NUCLEAR SHADOW', title: 'Tests & Fear', sub: '15-megaton tests scarred Pacific islands too', stat: '15 Megatons', tone: 'amber' }
        ]
      }
    ],
    quickCheck: [
      {
        q: 'Why do historians criticise calling 1945–1991 a "Long Peace"?',
        opts: [
          'Only Europe escaped superpower combat, while roughly 20 million died in global proxy wars',
          'Britain and the USSR fought three naval battles in the Atlantic',
          'Nuclear weapons were never tested after 1945'
        ],
        ans: 0,
        fb: 'Direct war never broke out between US and Soviet armies in Europe, yet deadly proxy wars devastated Asia, Africa, and Latin America.'
      },
      {
        q: 'What connected Imre Nagy in 1956 and Alexander Dubček in 1968?',
        opts: [
          'Both won Nobel Prizes for building the Berlin Wall',
          'Both tried to reform Communist rule and saw Soviet tanks crush their governments',
          'Both joined NATO alongside Western Europe'
        ],
        ans: 1,
        fb: 'Khrushchev crushed Nagy’s 1956 Hungarian uprising, and Brezhnev crushed Dubček’s 1968 Prague Spring under the Brezhnev Doctrine.'
      },
      {
        q: 'How did the 1954 Castle Bravo test show nuclear weapons caused harm even without nuclear war?',
        opts: [
          'It flooded London streets during the Berlin Airlift',
          'It stopped NASA from reaching the Moon in 1969',
          'Its fallout poisoned Marshall Islands communities, prompting a formal UN petition'
        ],
        ans: 2,
        fb: 'A 15-megaton US hydrogen bomb showered radioactive ash over Marshallese civilians, showing peacetime tests harmed lives too.'
      }
    ],
    beats: makeBeats(6, [
      {
        label: 'Handshake in Orbit',
        image: '/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg',
        caption: 'Apollo–Soyuz orbital link-up cutaway, July 1975 — NASA / Public Domain',
        sourceTag: 'APOLLO–SOYUZ • 1975',
        sourceMeta: 'NASA • Public Domain',
        graphicIdx: 0,
        scale: 1,
        originX: 50,
        originY: 46,
        text: 'High above Earth in 1975, US and Soviet crews shook hands in orbit. Yet proxy wars still burned far below.'
      },
      {
        label: 'Was It Ever Cold?',
        image: '/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg',
        caption: 'Nuclear deterrence kept Europe’s cities safe while burning flashpoints abroad',
        sourceTag: 'SYNOPTIC TEST • 1945–91',
        sourceMeta: 'NASA • Public Domain',
        graphicIdx: 0,
        scale: 1.54,
        originX: 50,
        originY: 44,
        text: 'Some call 1945 to 1991 a Long Peace because no bomb hit London or Moscow. Across the world, was it truly cold?'
      },
      {
        label: '1970s Détente & Collapse',
        image: '/images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg',
        caption: 'Nixon and Brezhnev signing the SALT I arms treaty in Moscow, May 1972 — White House',
        sourceTag: 'DÉTENTE • 1972–79',
        sourceMeta: 'Moscow & Helsinki • Public Domain',
        midImage: '/images/gcse_cold_war/ford_brezhnev_helsinki_1975.jpg',
        midCaption: 'Ford and Brezhnev signing the 1975 Helsinki Accords',
        midOriginX: 50,
        midOriginY: 44,
        graphicIdx: 1,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 44,
        text: 'A 1970s thaw called Détente brought the 1972 SALT I pact and 1975 Helsinki rights rules. Then Moscow’s 1979 Afghan war broke Détente.'
      },
      {
        label: 'Budapest 1956 & Prague 1968',
        image: '/images/gcse_cold_war/kt1/cw_l4_b0_toppled_stalin_statue_budapest_1956.jpg',
        caption: 'Budapest citizens beside Stalin’s toppled statue boots, October 1956 — Fortepan / CC BY-SA',
        sourceTag: 'UPRISINGS • 1956 & 1968',
        sourceMeta: 'Budapest & Mount Říp • CC BY-SA',
        midImage: '/images/gcse_cold_war/kt2/cw_l7_srcd_prague_spring_rip_may_1968.jpg',
        midCaption: 'Prague Spring gathering with Alexander Dubček at Mount Říp, 1968',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 2,
        scale: 1.18,
        driftScale: 1.32,
        originX: 48,
        originY: 46,
        text: 'Inside Eastern Europe, 2 reform waves met force. Khrushchev crushed Imre Nagy in Hungary in 1956. Brezhnev crushed Alexander Dubček in 1968.'
      },
      {
        label: 'Global Proxy Bloodshed',
        image: '/images/gcse_cold_war/soviet_withdrawal_afghanistan_1989.jpg',
        caption: 'Soviet soldiers withdrawing beside armoured columns from Afghanistan, 1989 — Archival Record',
        sourceTag: 'GLOBAL SOUTH • 1945–91',
        sourceMeta: 'Afghanistan & World Alliances • PD / CC',
        midImage: '/images/cold_war/cold_war_global_alliances_map_1980.svg',
        midCaption: 'Global Cold War map marking rival blocs and proxy wars across Africa, Asia and the Americas',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 3,
        scale: 1.16,
        driftScale: 1.3,
        originX: 50,
        originY: 46,
        text: 'Outside Europe, proxy wars and CIA or KGB plots killed 20 million people. From Patrice Lumumba in Congo to Kabul, poorer states bled.'
      },
      {
        label: 'Spy Planes & Space Race',
        image: '/images/ks3_cold_war/cw_l7_b2_cia_lockheed_u2_flight.jpg',
        caption: 'CIA Lockheed U-2 reconnaissance aircraft on runway — US Air Force / NARA',
        sourceTag: 'TECH & SPIES • 1957–69',
        sourceMeta: 'USAF & Sputnik • Public Domain',
        midImage: '/images/cold_war/sputnik_1_satellite_1957.jpg',
        midCaption: 'Sputnik 1 artificial Earth satellite launched in October 1957',
        midOriginX: 50,
        midOriginY: 46,
        graphicIdx: 4,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'Spies and science raced ahead too. A Soviet rocket downed a U-2 spy plane in 1960. Meanwhile Sputnik 1 launched the race to the Moon.'
      },
      {
        label: 'Nuclear Tests & Fallout Fear',
        image: '/images/cold_war/castle_bravo_thermonuclear_test_1954.jpg',
        caption: '15-megaton Castle Bravo H-bomb test at Bikini Atoll, March 1954 — US Dept of Energy',
        sourceTag: 'NUCLEAR FALLOUT • 1954–80',
        sourceMeta: 'Marshall Islands & UK Leaflets • Public Domain / OGL',
        midImage: '/images/cold_war/protect_and_survive_1980.jpg',
        midCaption: 'British civil defence leaflet Protect and Survive, 1980',
        midOriginX: 50,
        midOriginY: 48,
        graphicIdx: 5,
        scale: 1.18,
        driftScale: 1.32,
        originX: 50,
        originY: 46,
        text: 'America’s 15 megaton Castle Bravo test poisoned Marshallese islanders, leading to a UN plea. British families read Protect and Survive booklets on MAD.'
      },
      {
        label: 'Triumph & Tragedy Together',
        image: '/images/ks3_cold_war/cw_l7_s4_apollo_11_aldrin_flag_1969.jpg',
        caption: 'Buzz Aldrin standing on the Moon beside the US flag, July 1969 — NASA',
        sourceTag: 'APOLLO 11 • 1969',
        sourceMeta: 'NASA AS11-40-5874 • Public Domain',
        compareImages: [
          { src: '/images/gcse_cold_war/kt1/cw_l4_src_b_fortepan_holed_flag_1956.jpg', label: '1956 HUNGARY', sub: 'Revolt crushed by tanks', tone: 'red' },
          { src: '/images/cold_war/cold_war_global_alliances_map_1980.svg', label: 'PROXY BLOCS', sub: '20m dead globally', tone: 'blue' },
          { src: '/images/cold_war/castle_bravo_thermonuclear_test_1954.jpg', label: '1954 FALLOUT', sub: '15-megaton Pacific harm', tone: 'gold' }
        ],
        graphicIdx: 6,
        scale: 1.14,
        originX: 50,
        originY: 46,
        text: 'Apollo 11 landed people on the Moon in 1969. Yet cut flags in Budapest and poisoned Pacific islands prove human pain never paused.'
      },
      {
        label: 'A Divided Judgment',
        image: '/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg',
        caption: 'Europe stayed out of World War Three, while millions suffered across the wider world',
        sourceTag: 'SYNTHESIS • 1945–91',
        sourceMeta: 'NASA • Public Domain',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Direct nuclear war never struck Washington or Moscow. Yet brutal wars and crushed protests scarred Asia, Africa, and Eastern Europe.'
      },
      {
        label: 'Key Takeaway',
        image: '/images/gcse_cold_war/kt3/cw_l9_b2_apollo_soyuz_docked_1975.jpg',
        caption: '2 Revolts crushed, 20 Million Dead globally, and 15 Megatons tested in peacetime',
        sourceTag: 'TAKEAWAY • LESSON 07',
        sourceMeta: 'Unit Complete: 1945–1991',
        graphicIdx: 7,
        scale: 1,
        originX: 50,
        originY: 50,
        isPullBack: true,
        text: 'Keep the final balance clear: 2 Revolts crushed in 1956 and 1968, 20 Million Dead in proxy wars, and 15 Megatons tested in peacetime.'
      }
    ])
  }
];

function main() {
  const cwRaw = JSON.parse(fs.readFileSync(path.resolve('data/cold_war.json'), 'utf8'));
  const canonicalIds = (cwRaw.lessons || []).map(l => l.id);
  const builtIds = LESSONS.map(l => l.lessonId);
  if (JSON.stringify(canonicalIds) !== JSON.stringify(builtIds)) {
    throw new Error(`lessonId mismatch!\nCanonical: ${JSON.stringify(canonicalIds)}\nBuilt: ${JSON.stringify(builtIds)}`);
  }

  const out = {
    unitId: 'cold_war',
    version: 3,
    lessons: LESSONS
  };
  const outPath = path.resolve('data/quick_story_cinema/cold_war.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Built data/quick_story_cinema/cold_war.json (${LESSONS.length} lessons / ${LESSONS.reduce((n, l) => n + l.beats.length, 0)} beats).`);
}

main();
