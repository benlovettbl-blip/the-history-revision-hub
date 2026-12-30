#!/usr/bin/env node
/**
 * scripts/patch_aqa_norman_england_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/aqa_norman_england.json` (13 lessons, 130 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels, exam mark tariffs, or banned tokens
 *   - 100% Grade 9 names, dates, stats, and causal detail retained
 *   - Rotating Cast A on Part 1 (lIdx 0..3) & Part 3 (lIdx 8..11)
 *     and Cast B on Part 2 (lIdx 4..7) & Part 4 Historic Environment (lIdx 12)
 *   - Headline graphic stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Resolves lesson_7 & lesson_13 b7 overlap, caps every asset at <= 2 lessons unit-wide,
 *     and tunes Eyes-First verified b1 focus coordinates and captions.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_norman_england.json');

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
    fkGrade: Number(fkGrade.toFixed(1)),
    readingAge: Number((fkGrade + 5).toFixed(1)),
  };
}

function applyNormanPhonetics(raw) {
  let t = expandBritishDatesForSpeech(String(raw || ''));

  // Year ranges & centuries
  t = t
    .replace(/\b1069[–-]70\b/g, '1069 to 1070')
    .replace(/\b1070[–-]71\b/g, '1070 to 1071')
    .replace(/\b1068[–-]71\b/g, '1068 to 1071')
    .replace(/\b1076[–-]87\b/g, '1076 to 1087')
    .replace(/\b1066[–-]87\b/g, '1066 to 1087')
    .replace(/\b1066[–-]1100\b/g, '1066 to 1100')
    .replace(/\b1087[–-]1100\b/g, '1087 to 1100')
    .replace(/\b1100[–-]07\b/g, '1100 to 1107')
    .replace(/\b1083[–-]86\b/g, '1083 to 1086')
    .replace(/\bc\.?\s*1064\b/g, 'around 1064')
    .replace(/\bc\.?\s*1100\b/g, 'around 1100')
    .replace(/\b1070s\b/g, 'ten-seventies')
    .replace(/\b1090s\b/g, 'ten-nineties');

  // Comma-formatted figures, decimals & percentages
  t = t
    .replace(/\b100,000\b/g, 'one hundred thousand')
    .replace(/\b30,000\b/g, 'thirty thousand')
    .replace(/\b10,000\b/g, 'ten thousand')
    .replace(/\b5,000\b/g, 'five thousand')
    .replace(/\b4,000\b/g, 'four thousand')
    .replace(/£5,000/g, 'five thousand pounds')
    .replace(/£3,000/g, 'three thousand pounds')
    .replace(/\b4\.6\s+metres\b/g, 'four point six metres')
    .replace(/\b25%/g, 'twenty-five per cent')
    .replace(/\b10%/g, 'ten per cent')
    .replace(/\b5%/g, 'five per cent')
    .replace(/\b700\s+metres\b/g, 'seven hundred metres')
    .replace(/\b500\b/g, 'five hundred')
    .replace(/\b300\b/g, 'three hundred')
    .replace(/\b250\b/g, 'two hundred and fifty')
    .replace(/\b200\b/g, 'two hundred')
    .replace(/\b190\b/g, 'one hundred and ninety')
    .replace(/\b185\b/g, 'one hundred and eighty-five')
    .replace(/\b166\b/g, 'one hundred and sixty-six')
    .replace(/\b60\b/g, 'sixty')
    .replace(/\b27\b/g, 'twenty-seven');

  const pairs = [
    // Monarchs, Popes, Roman numerals & Paper references
    [/\bHarold II([’']s)?\b/g, (_, s) => `Harold the Second${s || ''}`],
    [/\bWilliam I([’']s)?\b/g, (_, s) => `William the First${s || ''}`],
    [/\bWilliam II Rufus([’']s)?\b/g, (_, s) => `William the Second Rufus${s || ''}`],
    [/\bWilliam II([’']s)?\b/g, (_, s) => `William the Second${s || ''}`],
    [/\bHenry I([’']s)?\b/g, (_, s) => `Henry the First${s || ''}`],
    [/\bPope Alexander II([’']s)?\b/g, (_, s) => `Pope Alexander the Second${s || ''}`],
    [/\bPope Gregory VII([’']s)?\b/g, (_, s) => `Pope Gregory the Seventh${s || ''}`],
    [/\bGregory VII([’']s)?\b/g, (_, s) => `Gregory the Seventh${s || ''}`],
    [/\bPope Urban II([’']s)?\b/g, (_, s) => `Pope Urban the Second${s || ''}`],
    [/\bUrban II([’']s)?\b/g, (_, s) => `Urban the Second${s || ''}`],
    [/\bMalcolm III([’']s)?\b/g, (_, s) => `Malcolm the Third${s || ''}`],
    [/\bCnut IV([’']s)?\b/g, (_, s) => `Canute the Fourth${s || ''}`],
    [/\bKnut IV([’']s)?\b/g, (_, s) => `Canute the Fourth${s || ''}`],
    [/\bCnut([’']s)?\b/g, (_, s) => `Canute${s || ''}`],
    [/\bPaper 2B\b/g, 'Paper Two B'],
    [/\bQuestion 4\b/g, 'Question Four'],
    [/\bPart 4\b/g, 'Part Four'],

    // Saints & titles
    [/\bSt\.?\s+John([’']s)?\b/g, (_, s) => `Saint John${s || ''}`],
    [/\bSt\.?\s+Benedict([’']s)?\b/g, (_, s) => `Saint Benedict${s || ''}`],
    [/\bSt\.?\s+Stephen([’']s)?\b/g, (_, s) => `Saint Stephen${s || ''}`],
    [/\bSt\.?\s+Giles([’']s)?\b/g, (_, s) => `Saint Giles${s || ''}`],

    // Old English, Viking & Norman historical terms and names
    [/\bwergild\b/gi, 'were-gild'],
    [/\bDanegeld\b/g, 'Dane-gueld'],
    [/\bgeld\b/g, 'gueld'],
    [/\bGeld\b/g, 'Gueld'],
    [/\bceorls\b/g, 'churls'],
    [/\bceorl\b/g, 'churl'],
    [/\bthegns\b/g, 'thanes'],
    [/\bthegn\b/g, 'thane'],
    [/\bfyrdmen\b/g, 'feerd-men'],
    [/\bfyrd\b/g, 'feerd'],
    [/\bsokemen\b/g, 'soak-men'],
    [/\bvilleinage\b/g, 'vill-en-age'],
    [/\bvilleins\b/g, 'vill-enz'],
    [/\bbordars\b/g, 'bor-dars'],
    [/\bWitan\b/g, 'Wit-an'],
    [/\bburhs\b/g, 'burras'],
    [/\bburh\b/g, 'burra'],
    [/\bÆtheling\b|\bAethling\b|\bAetheling\b/g, 'Eth-el-ing'],
    [/\bÆthelwig\b/g, 'Eth-el-wig'],
    [/\bwasta\b/g, 'wass-ta'],
    [/\bdemesne\b/g, 'de-main'],
    [/\bsubinfeudation\b/g, 'sub-in-fyoo-day-shun'],
    [/\bPAXS\b/g, 'Paks'],
    [/\bmurdrum\b/gi, 'mur-drum'],
    [/\bclamores\b/g, 'cla-mor-ays'],
    [/\bsimony\b/g, 'sy-mon-ee'],
    [/\bpallium\b/g, 'pal-ee-um'],
    [/\bcrozier\b/g, 'kroh-zhuh'],
    [/\bRomanesque\b/g, 'Ro-man-esk'],
    [/\bmulture\b/g, 'mul-cher'],
    [/\bpottage\b/g, 'pot-age'],
    [/\bDomesday\b/g, 'Doomsday'],
    [/\bTostig\b/g, 'Tos-tig'],
    [/\bGyrth\b/g, 'Gurth'],
    [/\bLeofwine\b/g, 'Leh-off-win'],
    [/\bPevensey\b/g, 'Pev-en-zee'],
    [/\bBerkhamsted\b/g, 'Berk-um-sted'],
    [/\bSelsey\b/g, 'Sell-see'],
    [/\bBosham\b/g, 'Boz-am'],
    [/\bHarald Hardrada\b/g, 'Harald Har-drah-da'],
    [/\bHardrada\b/g, 'Har-drah-da'],
    [/\bSenlac\b/g, 'Sen-lak'],
    [/\bfitzOsbern\b|\bFitzOsbern\b/g, 'Fits-Os-bern'],
    [/\bGytha\b/g, 'Gith-a'],
    [/\bSweyn\b/g, 'Swain'],
    [/\bHereward\b/g, 'Herra-wud'],
    [/\bRalph de Gael\b/g, 'Ralph de Gahl'],
    [/\bRoger de Breteuil\b/g, 'Roger de Bre-toy'],
    [/\bWaltheof\b/g, 'Wal-thee-off'],
    [/\bWulfstan\b/g, 'Wulf-stan'],
    [/\bLanfranc\b/g, 'Lan-frank'],
    [/\bOdo\b/g, 'Oh-doh'],
    [/\bStigand\b/g, 'Stig-and'],
    [/\bCaen\b/g, 'Kahn'],
    [/\bRouen\b/g, 'Roo-on'],
    [/\bCurthose\b/g, 'Curt-hose'],
    [/\bMantes\b/g, 'Mahnt'],
    [/\bFlambard\b/g, 'Flam-bard'],
    [/\bAnselm\b/g, 'An-selm'],
    [/\bCluniac\b/g, 'Cloo-nee-ak'],
    [/\bCluny\b/g, 'Cloo-nee'],
    [/\bWarenne\b/g, 'Wa-ren'],
    [/\bGundrada\b/g, 'Gun-drah-da'],
    [/\bGundulf\b/g, 'Gun-dulf'],
    [/\bLewes\b/g, 'Loo-iss'],
    [/\bRougemont\b/g, 'Roozh-mont'],
    [/\bOrderic Vitalis\b/g, 'Or-der-ik Vy-tah-lis'],
    [/\bRobert de Comines\b/g, 'Robert de Ko-meen'],
    [/\bRobert Cumin\b/g, 'Robert Kum-in'],
    [/\bWalkelin\b/g, 'Wok-el-in'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t.replace(/\s{2,}/g, ' ').trim();
}

const COVER_HOOK_SUBS = {
  lesson_1: 'Press Play to explore Bayeux Tapestry Scenes 29–31 as two historians unpack Harold II’s disputed coronation.',
  lesson_2: 'Press Play to explore Bayeux Tapestry Scene 55 as two historians dissect tactics, exhaustion, and combined arms.',
  lesson_3: 'Press Play to explore Clifford’s Tower atop York’s steep motte as two historians trace castles and the Harrying.',
  lesson_4: 'Press Play to explore William I’s Great Seal as two historians compare two cross-Channel reigns.',
  lesson_5: 'Press Play to explore Portchester’s coastal great keep as two historians dissect homage, reliefs, and dispossession.',
  lesson_6: 'Press Play to explore Domesday Book’s Latin pages as two historians unpack justice, Forest law, and royal tax.',
  lesson_7: 'Press Play to explore an eleventh-century ox-plough calendar scene as two historians weigh continuity and change.',
  lesson_8: 'Press Play to explore a Norman stone merchant house in Lincoln as two historians trace wool, charters, and French.',
  lesson_9: 'Press Play to explore Canterbury Cathedral as two historians examine Stigand’s downfall and Lanfranc’s decrees.',
  lesson_10: 'Press Play to explore Durham Cathedral’s carved sandstone piers as two historians unpack stone power and schools.',
  lesson_11: 'Press Play to explore Rockingham Castle as two historians contrast royal sovereignty against papal supremacy.',
  lesson_12: 'Press Play to explore Cluny Abbey’s Romanesque tower as two historians examine cloister life and Latin learning.',
  lesson_13: 'Press Play to explore London’s White Tower across all five site lenses for the Historic Environment.',
};

const B1_FOCUS_FIXES = {
  lesson_2: { scale: 1.58, originX: 25, originY: 38 },
  lesson_5: { scale: 1.58, originX: 38, originY: 34 },
  lesson_8: { scale: 1.58, originX: 52, originY: 56 },
  lesson_10: { scale: 1.58, originX: 20, originY: 50 },
  lesson_12: { scale: 1.58, originX: 52, originY: 30 },
  lesson_13: { scale: 1.58, originX: 42, originY: 42 },
};

const B8_LABELS = {
  lesson_1: '8. Westminster Verdict',
  lesson_2: '8. Senlac Rally Verdict',
  lesson_3: '8. York Citadel Verdict',
  lesson_4: '8. Great Seal Verdict',
  lesson_5: '8. Portchester Verdict',
  lesson_6: '8. Domesday Verdict',
  lesson_7: '8. Rural Life Verdict',
  lesson_8: '8. Steep Hill Verdict',
  lesson_9: '8. Canterbury Verdict',
  lesson_10: '8. Durham Vault Verdict',
  lesson_11: '8. Rockingham Verdict',
  lesson_12: '8. Cluny Tower Verdict',
  lesson_13: '8. White Tower Verdict',
};

const BEAT_VISUAL_FIXES = {
  lesson_2: {
    5: {
      caption: 'Bayeux Tapestry Scene 49 showing Norman horsemen and scouts closing in before Hastings (Public Domain).',
      sourceMeta: 'Bayeux Scene 49 · Advance on Hastings',
    },
  },
  lesson_3: {
    7: {
      image: '/images/aqa_norman_england/l02_bayeux_hastings_motte.jpg',
      caption: 'Comparison of rapid timber mottes at Hastings, stone keeps at Richmond, and Danish steel weaponry.',
      compareImages: [
        { src: '/images/aqa_norman_england/l02_bayeux_hastings_motte.jpg', label: 'EARTH MOTTES', sub: 'Quick timber & earth forts', tone: 'blue' },
        { src: '/images/aqa_norman_england/l03_richmond_castle_yorkshire.jpg', label: 'PERMANENT STONE', sub: 'Stone keeps lock Yorkshire', tone: 'gold' },
        { src: '/images/aqa_norman_england/l03_viking_sword_axe.jpg', label: 'DANISH BRIBERY', sub: 'Gold & ruin stopped Sweyn', tone: 'red' },
      ],
    },
  },
  lesson_4: {
    7: {
      compareImages: [
        { src: '/images/aqa_norman_england/l01_edward_sealed_writ.jpg', label: 'WRITS & SHERIFFS', sub: 'Saxon machine kept whole', tone: 'blue' },
        { src: '/images/aqa_norman_england/l02_bayeux_norman_fleet.jpg', label: 'CROSS-CHANNEL', sub: 'Normandy & England tied', tone: 'gold' },
        { src: '/images/aqa_norman_england/l04_norwich_castle_keep.jpg', label: 'RUFUS’S KEEPS', sub: 'Monumental stone power', tone: 'red' },
      ],
    },
  },
  lesson_5: {
    7: {
      compareImages: [
        { src: '/images/aqa_norman_england/l03_shrewsbury_castle.jpg', label: 'MARCHER BASES', sub: 'Compact border earldoms', tone: 'blue' },
        { src: '/images/aqa_norman_england/l07_watermill_ms.jpg', label: 'MANOR INCOME', sub: 'Peasant dues funded knights', tone: 'gold' },
        { src: '/images/aqa_norman_england/he_2029_castle_acre_castle.jpg', label: 'BARONIAL KEEP', sub: 'Every fief held of the king', tone: 'red' },
      ],
    },
  },
  lesson_6: {
    1: {
      caption: 'Printed Record Commission type facsimile of Domesday Book showing Surrey entries for Archbishop Lanfranc’s estates.',
    },
    7: {
      caption: 'Comparison of the triple-locked Domesday chest, Yorkshire circuit audit map, and William’s coinage.',
      compareImages: [
        { src: '/images/aqa_norman_england/l06_domesday_chest.jpg', label: 'ROYAL ARCHIVE', sub: 'Locked Domesday authority', tone: 'blue' },
        { src: '/images/anglo_saxon_norman/l07_src_b_yorkshire_circuit_map.jpg', label: 'SHIRE CIRCUITS', sub: 'Shire-by-shire valuations', tone: 'gold' },
        { src: '/images/aqa_norman_england/l04_william_paxs_penny.jpg', label: 'GELD COLLECTION', sub: 'Standard silver tax output', tone: 'red' },
      ],
    },
  },
  lesson_7: {
    2: {
      caption: 'Medieval cutaway cottage scene showing villagers warming at a hearth while sheep huddle in snow outside.',
    },
    7: {
      caption: 'Comparison of thatched village homes, Domesday Warwickshire rent records, and New Forest grazing bans.',
      compareImages: [
        { src: '/images/aqa_norman_england/l01_west_stow_village.jpg', label: 'CONTINUITY', sub: 'Crops, huts & dialect', tone: 'green' },
        { src: '/images/aqa_norman_england/l06_domesday_warwickshire.jpg', label: 'HIGHER DUES', sub: 'Domesday logged rising rents', tone: 'gold' },
        { src: '/images/aqa_norman_england/l06_new_forest_beech.jpg', label: 'FOREST LOSS', sub: 'Grazing & hunting barred', tone: 'red' },
      ],
    },
  },
  lesson_8: {
    1: {
      caption: 'Carved Norman Romanesque doorway and twin upper arch window on Steep Hill, Lincoln.',
    },
    7: {
      caption: 'Comparison across castle boroughs like Richmond, trusted English silver coinage, and cathedral towns.',
      compareImages: [
        { src: '/images/aqa_norman_england/l03_richmond_castle_yorkshire.jpg', label: 'NEW BOROUGHS', sub: 'Markets grew under keeps', tone: 'blue' },
        { src: '/images/aqa_norman_england/l01_edward_silver_penny.jpg', label: 'TRADE SILVER', sub: 'Pre-1066 silver purity kept', tone: 'gold' },
        { src: '/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg', label: 'STONE TOWNS', sub: 'Masons & shops clustered', tone: 'green' },
      ],
    },
  },
  lesson_9: {
    5: {
      image: '/images/aqa_norman_england/l06_trial_by_ordeal_ms.jpg',
      caption: 'Medieval manuscript depiction of clergy overseeing trial judgements under Church supervision.',
      sourceTag: 'SEPARATE COURTS · c1072–76',
      sourceMeta: 'Clergy & Canon Law Courts',
    },
    7: {
      caption: 'Comparison of Caen abbey discipline, Ely’s Fenland cathedral, and St John’s Romanesque royal chapel.',
      compareImages: [
        { src: '/images/aqa_norman_england/l04_abbaye_aux_hommes_caen.jpg', label: 'CAEN MODEL', sub: 'Continental monastic discipline', tone: 'blue' },
        { src: '/images/aqa_norman_england/l10_ely_norman_towers.jpg', label: 'NORMAN BISHOPS', sub: 'Replaced English prelates', tone: 'gold' },
        { src: '/images/aqa_norman_england/he_2028_st_johns_chapel.jpg', label: 'URBAN LITURGY', sub: 'Canon law & parish order', tone: 'green' },
      ],
    },
  },
  lesson_10: {
    7: {
      image: '/images/aqa_norman_england/l04_crowland_abbey.jpg',
      caption: 'Comparison of Crowland Abbey stonework, White Tower Romanesque chapel cross-section, and monastic scriptoria.',
      compareImages: [
        { src: '/images/aqa_norman_england/l04_crowland_abbey.jpg', label: 'ABBEY STONE', sub: 'Monumental church power', tone: 'blue' },
        { src: '/images/aqa_norman_england/he_2028_white_tower_vault.png', label: 'ROMANESQUE PLAN', sub: 'Thick walls & rounded vaults', tone: 'gold' },
        { src: '/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg', label: 'LATIN SCHOOLS', sub: 'Chancery & cloister scribes', tone: 'green' },
      ],
    },
  },
  lesson_11: {
    7: {
      image: '/images/aqa_norman_england/l09_bayeux_odo_blessing.jpg',
      caption: 'Comparison of William I’s bishop councils, papal reform ties, and the triple-locked royal treasury.',
      compareImages: [
        { src: '/images/aqa_norman_england/l09_bayeux_odo_blessing.jpg', label: 'WILLIAM I ERA', sub: 'Synods & harmony via Lanfranc', tone: 'green' },
        { src: '/images/aqa_norman_england/l04_abbaye_aux_hommes_caen.jpg', label: 'PAPAL REFORM', sub: 'Investiture bans hit kings', tone: 'blue' },
        { src: '/images/aqa_norman_england/l06_domesday_chest.jpg', label: 'RUFUS’S TAX SQUEEZE', sub: 'Wars paid from empty sees', tone: 'red' },
      ],
    },
  },
  lesson_12: {
    7: {
      caption: 'Comparison of Portchester priory nave, Cluniac Castle Acre lodging, and Ely’s Benedictine cathedral towers.',
      compareImages: [
        { src: '/images/aqa_norman_england/l10_portchester_priory.jpg', label: 'REGULAR CANONS', sub: 'Castle precinct churches', tone: 'blue' },
        { src: '/images/aqa_norman_england/he_2029_castle_acre_priors_lodging.jpg', label: 'PRIOR’S LODGING', sub: 'Hosted nobles & pilgrims', tone: 'gold' },
        { src: '/images/aqa_norman_england/l03_ely_cathedral_fens.jpg', label: 'CATHEDRAL ABBEYS', sub: 'Benedictine power grew', tone: 'green' },
      ],
    },
  },
  lesson_13: {
    7: {
      caption: 'Comparison of Thames control at London, Cluniac arcade display at Castle Acre, and Senlac fighting at Hastings.',
      compareImages: [
        { src: '/images/aqa_norman_england/he_2028_white_tower_thames.jpg', label: '2028 • THAMES KEEP', sub: 'Royal control & palace', tone: 'blue' },
        { src: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg', label: '2029 • PRIORY', sub: 'Cluniac reform & dynasty', tone: 'green' },
        { src: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg', label: '2027 • HASTINGS', sub: 'Slope, tactics & luck', tone: 'red' },
      ],
    },
  },
};

const BEATS_BY_LESSON = {
  lesson_1: [
    'Westminster, January 1066. Harold Godwinson grips the English crown, yet storms are gathering abroad. Why did four men fight for England?',
    'In the embroidered throne room, bearded King Harold holds orb and sceptre. <short pause> Archbishop Stigand stands beside him, though Rome rejected Stigand. Childless King Edward had just died, and Witan nobles bypassed young Edgar Ætheling.',
    'Why did foreign princes want England so badly? <short pause> English kings controlled honest silver mints, rich cross-Channel wool trade, and national Geld taxes. Every rival saw a wealthy prize worth risking war.',
    'Normandy told an explosive story across the Channel. <short pause> Duke William claimed Harold swore on saints’ relics in 1064 to back him. Charging perjury, William won a papal banner from Pope Alexander II.',
    'English writers in Old English told a different tale. <short pause> Dying King Edward entrusted England to Earl Harold. At once, Harold’s exiled brother Tostig sailed south beside Norwegian King Harald Hardrada.',
    'No written English succession law settled rival claims neatly. <short pause> Normans cited Edward’s 1051 pledge, while England trusted deathbed words. Backed by the Witan and housecarls, Harold prepared to defend his throne by war.',
    'When Halley’s Comet blazed across April skies, fearful crowds saw dark omens ahead. <short pause> All summer Harold guarded southern shores with peasant fyrd troops. Grain finally ran out on 8 September, forcing him to disband.',
    'Three forces locked 1066 onto a knife-edge: rich shire taxes and Edward’s Westminster burial with no adult son. <short pause> Across the North Sea, Viking longships massed for York while Normandy waited for winds.',
    'Think back to Westminster’s gilded throne room. Crowned lawfully by English bishops and the Witan, Harold looked secure at home. <short pause> Yet Normandy branded him an oath-breaker, making compromise impossible.',
    'Days after Harold sent his southern guard home, Viking sails entered the Humber. <short pause> To keep this English crown, Harold II faced two great invasions three hundred miles apart.',
  ],
  lesson_2: [
    'Senlac Ridge, 14 October 1066. Rumours shout that Duke William lies dead, yet England’s king will fall by dusk. Why did Hastings swing Normandy’s way?',
    'Tipping back his iron nasal helmet, Duke William reveals his face to fleeing horsemen. <short pause> Moments earlier his Breton left wing broke downhill in panic. Rallying his knights, William turned back to cut down scattered English pursuers.',
    'Just nineteen days earlier, Harold stood victorious beside Yorkshire’s River Derwent. <short pause> After Hardrada and Tostig beat Edwin and Morcar at Fulford Gate, Harold marched 185 miles in four days. He smashed the Vikings at Stamford Bridge, yet lost elite housecarls.',
    'Three days later, Channel winds turned and William landed unopposed at Pevensey on 28 September. <short pause> Normans threw up earth forts at Pevensey and Hastings, then burned Sussex farms. The trap worked: Harold hurried south before full shire forces arrived.',
    'Across 700 metres of steep Senlac Ridge, Harold packed axemen behind locked kite shields. <short pause> All morning, uphill Norman foot soldiers and heavy warhorses bounced off that unbroken shieldwall.',
    'William broke the stalemate through ruthless discipline and combined arms. <short pause> Norman archers lobbed arrows high into English faces. Knights staged at least two feigned retreats, drawing eager fyrdmen downhill to be surrounded.',
    'Around four o’clock, exhausted housecarls finally gave way in fading light. <short pause> King Harold II and brothers Gyrth and Leofwine fell beside their royal banners. Without a leader, English survivors fled into woods.',
    'Three causes settled Hastings together: William’s summer fleet and mail-clad warhorses met tired northern veterans on Senlac’s steep crest. <short pause> There, disciplined archery and feigned retreats broke nine hours of resistance.',
    'Return to Duke William bareheaded beneath whistling arrows. Shifting September winds handed Normandy its landing window. <short pause> Even so, battle-tested command, archery discipline, and battlefield nerve won him the crown.',
    'Harold lay slain on Senlac Ridge, yet English earls still held London and the north. <short pause> Duke William now had to turn one bloody victory into mastery over an entire kingdom.',
  ],
  lesson_3: [
    'York, 1068 to 1070. This steep earthen mound rose twice after rebels wiped out Norman guards. How did William crush resistance by 1075?',
    'A heaped-up earth bank slows any attacker climbing under arrow fire. <short pause> Inside two weeks, forced English labour built timber motte-and-bailey forts across conquered towns. Twin mounds at York formed part of 500 Norman castles pinning down roads and rivers.',
    'First, William circled London after Hastings and burned south-eastern crops. <short pause> Isolated at Berkhamsted in December 1066, Edgar Ætheling, Edwin, and Morcar surrendered. Guard panics even burned homes outside William’s Christmas coronation.',
    'Trouble flared in 1068 as Harold’s mother Countess Gytha held Exeter for eighteen days. <short pause> Norman sappers tunnelled the walls, winning surrender and building red-stone Rougemont Castle. William also planted loyal Marcher earls along the Welsh border.',
    'In 1069, northern rebels killed Robert de Comines at Durham and joined King Sweyn’s Danish fleet. <short pause> Paying off the Danes, William unleashed the Harrying of the North. Troops burned crops and ploughs, leaving 100,000 reported dead and Yorkshire marked waste in 1086.',
    'In 1070, dispossessed English thegn Hereward turned Cambridgeshire’s Isle of Ely into a marsh stronghold alongside Danes. <short pause> Normans finally crossed flooded reeds after local monks betrayed a secret path.',
    'By 1075, revolt came from William’s own earls, Roger of Hereford and Ralph of East Anglia. <short pause> Bishop Wulfstan and English shire levies blocked Roger at the Severn. Confessing Earl Waltheof was beheaded as England’s last Saxon earl.',
    'Three pillars broke five years of resistance. Earthworks grew into stone keeps like Richmond, and silver bribes split Danish fleets. <short pause> Above all, scorched northern fields starved future revolt.',
    'Think back to York’s towering earthen motte. Rebels in Exeter, York, and Ely never united behind one national king. <short pause> Divided fronts let William crush each region piecemeal with castles and terror.',
    'Even pro-Norman chronicler Orderic Vitalis condemned William’s northern famine as a cruel sin. <short pause> Still, by 1076 armed English defiance was dead, clearing the path for permanent Norman rule.',
  ],
  lesson_4: [
    'Westminster and Normandy, 1066 to 1100. King William’s wax seal shows an enthroned king on one face and a charging duke on the other. How did Norman kings govern both lands?',
    'Sword and orb on the royal face announced lawful English majesty. <short pause> Because Normandy stayed fiercely contested, William spent nearly half his reign across the Channel. At home, sealed writs, Norman sheriffs, Archbishop Lanfranc, and grand crown-wearings kept order.',
    'Instead of smashing English institutions, Normans harnessed every useful tool. <short pause> Uniform silver PAXS pennies minted nationwide carried royal authority, while sheriffs gathered heavy Geld taxes smoothly.',
    'Family trouble struck in 1087 when dying William split his realm. <short pause> Eldest son Robert Curthose took Normandy, while William II Rufus took England. When Bishop Odo rebelled at Rochester in 1088, Rufus promised mild taxes and rallied 30,000 Englishmen to win.',
    'Once Odo fell, Rufus broke those promises and unleashed treasurer Ranulf Flambard. <short pause> Heavy feudal dues and empty church rents raised 10,000 silver marks. That cash leased Normandy from crusading Curthose in 1096 and fortified Carlisle against Scotland.',
    'William’s marble tomb at Caen marked the end of twenty-one iron years after a fatal horse injury at Mantes. <short pause> Even as his sons fought over Normandy and England, royal sheriffs held the realm steady.',
    'Then, on 2 August 1100, forty-year-old Rufus hunted deer in Hampshire’s New Forest. <short pause> An arrow fired by Walter Tirel killed the king instantly. Younger brother Henry I sprinted straight to Winchester’s treasury to claim the crown.',
    'Three anchors held Norman rule firm through 1100. English writs and sheriffs ran daily law, while cross-Channel fleets tied England to Normandy. <short pause> Mighty stone keeps like Norwich proved royal power.',
    'Return to William’s double-sided Great Seal. Neither William I nor Rufus threw old English government away. <short pause> Both kings fused Anglo-Saxon taxes, shires, and mints onto Norman military strength.',
    'Even writers who hated William II Rufus’s greed admitted no rebel could unseat the crown. <short pause> Beneath that throne, feudal lordship was already reshaping every acre of English land.',
  ],
  lesson_5: [
    'Portchester Castle, Hampshire, around 1100. Norman barons never bought estates outright; every acre belonged to the king. How did feudalism remake England’s ruling class?',
    'High limestone battlements crown a four-storey great keep inside Roman shore walls. <short pause> Within twenty years of Hastings, 4,000 Anglo-Saxon thegns vanished beneath fewer than 200 French tenants-in-chief. Less than 5% of England’s recorded land stayed in native hands.',
    'Every barony carried strict military strings, as cavalry scenes from Brittany remind us. <short pause> Barons knelt unarmed in homage to swear loyalty and carved out knight’s fees by subinfeudation. Sub-vassals owed forty days of annual armoured service.',
    'Feudal rules also poured silver into Winchester’s treasury. <short pause> An heir paid a heavy feudal relief to inherit his father’s lands. If an heir was underage or female, Rufus sold rich wardships and marriages to loyal favourites.',
    'Tenants-in-chief owed roughly 5,000 mounted knights altogether, and even abbots held quotas. <short pause> William summoned Evesham’s abbot with horsemen, while scutage cash hired paid troops. Treason brought instant royal forfeiture.',
    'Inside frontier castles like Ludlow, barons ran honorial courts for their knights. <short pause> William scattered most baronial manors across many shires, so few lords could raise a compact private army.',
    'At Old Sarum near Salisbury in August 1086, William tightened feudal loyalty further. <short pause> Both great tenants-in-chief and lesser knights swore direct obedience to the King above any baron.',
    'Three links bound the feudal pyramid tight. Marcher keeps guarded borders, while village watermills paid for knight’s gear. <short pause> Castle baronies reminded every lord that all land depended on royal favour.',
    'Think back to Portchester’s coastal limestone keep. Swapping 4,000 native thegns for a tight French-speaking elite reshaped English power. <short pause> Norman kings gained reliable horsemen, cash reliefs, and baronial obedience.',
    'Dispossessed English nobles drifted into exile or humble tenancy while French heirs married into Wessex estates. <short pause> Next, William turned courts, Royal Forests, and Domesday Book into iron parchment law.',
  ],
  lesson_6: [
    'Winchester, 1086. English chroniclers nicknamed King William’s vast survey Domesday—Judgement Day—because it allowed zero appeal. How did law, Forests, and Domesday tighten control?',
    'Dense Latin columns count every hide, plough, and shilling value across thirty-four shires in Great and Little Domesday. <short pause> Threatened by King Cnut IV’s Danish fleet in 1085, William ordered an exact check of pre-1066 and 1086 owners, wealth, and tax.',
    'In everyday shires, William kept Anglo-Saxon tithings, hue and cry, and trials by hot iron or cold water. <short pause> Yet Normans added aristocratic trial by armed combat—and fierce Murdrum fines punishing whole villages if a murdered Frenchman’s killer escaped.',
    'Across Hampshire’s New Forest around 1079, William carved out strict royal hunting zones outside common law. <short pause> Villagers lost pasture and firewood under Forest courts. Chroniclers groaned that William loved tall deer like a father and blinded poachers.',
    'On Warwickshire’s Domesday page, red pen strokes divide baronial estates clearly. <short pause> Circuit teams swore each village priest, reeve, and six peasants to tell the truth. A second team checked behind them.',
    'One tireless Winchester scribe summed thirty-one shires into Great Domesday beside three counties in Little Domesday. <short pause> Far northern counties stayed too harried or border-torn to survey in 1086.',
    'Under William II Rufus, Forest laws angered nobles and cottagers alike. <short pause> Barons paid steep hunting fines, while hungry peasants risked blinding for taking oak wood or keeping unclipped dogs.',
    'Three royal tools locked England down. Triple-locked Domesday chests guarded binding deeds, and seven shire circuits checked every plough. <short pause> Meanwhile, pure silver pennies turned audits into steady Danegeld.',
    'Return to Domesday Book’s crowded parchment columns. Merging ancient shire courts with Murdrum fines, Forest law, and Domesday gave Norman kings unmatched reach. <short pause> No western European monarch taxed or tracked land so closely.',
    'Domesday counted barons at the top, yet listed tens of thousands of villeins, bordars, and slaves below. <short pause> How much did daily life truly change for ordinary English villagers?',
  ],
  lesson_7: [
    'Rural England, around 1086. Teams of four yoked oxen still dragged heavy ploughs through winter mud just as before 1066. How deeply did conquest change peasant life?',
    'Seasonal village work hardly altered when French-speaking lords took the manor. <short pause> Nine in ten people remained village farmers cycling through wheat, barley, oats, and fallow strips. Only the chain of command shifted, with English reeves answering to Norman bailiffs.',
    'Inside a timber cottage cutaway, villagers huddle by a smoky winter hearth while sheep stand penned outdoors in snow. <short pause> Peasant families ate dark rye bread and coarse pottage while Norman lords feasted on Forest venison.',
    'In manorial rights, change bit hard at the lord’s watermill. <short pause> Norman bailiffs smashed household hand-querns so villagers had to use the manor mill. Grinding grain cost a multure toll of every sixteenth bushel.',
    'Comparing 1066 and 1086 Domesday records uncovers a steep loss of freedom. <short pause> Cash rents climbed, and free English sokemen were demoted into bound villeins needing permission to marry or move. Meanwhile, chattel slavery shrank below 10%.',
    'Geography also split England in two. Southern harvests rolled along familiar open-field rhythms. <short pause> Yet across harried Yorkshire valleys, burned barns and broken ploughs left wasted estates until landlords settled fresh families.',
    'Thatched timber houses like West Stow’s dotted clearings, and peasants kept Old English words for cow, sheep, and bread. <short pause> Still, new lords demanded extra unpaid boon-work hauling limestone for nearby castles and priories.',
    'Three shifts balanced village life. Familiar crops and huts endured, while Domesday logged steeper manor rents and mill dues. <short pause> At the same time, Forest bans barred peasants from woodland grazing.',
    'Think back to the steady ox-plough cutting furrows through winter soil. For most rural workers in 1100, everyday tasks stayed remarkably constant. <short pause> Yet heavier dues and French bailiffs squeezed freedom tighter.',
    'Peasant wool and barley surpluses still rolled on packhorses toward growing towns and river ports. <short pause> How did English boroughs change once Norman stone keeps rose beside their markets?',
  ],
  lesson_8: [
    'Steep Hill, Lincoln, around 1100. Castles smashed entire city streets in 1067, yet stone merchant houses soon lined booming boroughs. How did towns and culture change?',
    'A carved Romanesque stone arch frames the doorway beneath twin round-headed upper windows on Steep Hill. <short pause> Though Lincoln lost 166 houses for its castle, new French boroughs, burgage cash rents, and Rouen Jewish financiers funded swift urban growth.',
    'England already relied on fortified Saxon market burhs like Wareham before 1066. <short pause> Planting protected French boroughs beside keeps at Norwich, Battle, and Ludlow soon tempted merchants back under royal charters.',
    'Above Norwich’s steep mound, the limestone keep watched over thriving marketplaces below. <short pause> Cross-Channel ties linked English wool straight to Flemish looms, while merchant guilds policed weights, prices, and town crafts.',
    'Pure silver coins minted across seventy English towns kept European merchants eager to trade. <short pause> Great regional fairs at Winchester and Boston drew French Bordeaux wine, German iron, and Baltic furs up navigable rivers.',
    'Fine silver work like the Fuller Brooch shows Saxon art enduring, yet language split top from bottom. <short pause> Law courts and castles spoke French and Latin—giving English words like beef, pork, and royal—while peasants kept cow and sheep.',
    'Walrus-ivory Lewis chessmen clutching kite shields reflect knightly Norman taste. <short pause> Barons brought falconry, chivalric tournaments, and French names like William, Robert, and Matilda into daily English town life.',
    'Three forces fuelled urban growth. New boroughs sheltered beneath Richmond and Ludlow keeps, while trusted silver pennies powered wool exports. <short pause> Great stone church builds also poured wages into town shops.',
    'Return to Steep Hill’s sturdy limestone doorway in Lincoln. Castle clearances bruised major English cities right after Hastings. <short pause> By 1100, Flemish wool trade, guilds, and burgage rights had turned boroughs wealthier and far more European.',
    'From Steep Hill, Lincoln’s soaring cathedral tower crowned the ridge beside its castle walls. <short pause> Next, how did Archbishop Lanfranc reform and Normanise the entire English Church?',
  ],
  lesson_9: [
    'Canterbury, 1070 to 1089. Pope Alexander II blessed William’s 1066 invasion partly to cleanse England’s Church. How did Archbishop Lanfranc transform it?',
    'Pale stone towers rise above Canterbury Cathedral, rebuilt by Lanfranc after a 1067 fire. <short pause> Papal legates deposed pluralist Archbishop Stigand at Winchester in 1070. Italian scholar Lanfranc took charge and forced York’s archbishop to obey.',
    'Pre-Conquest stone towers like Earls Barton showed deep English faith. <short pause> Still, foreign reformers blamed Saxon priests for marrying, passing parishes to sons, and buying offices through simony.',
    'Inside Winchester’s reform synods, Lanfranc moved with calm grip. <short pause> He banned future priest marriages without breaking old village homes overnight, outlawed simony, and named archdeacons to inspect parishes.',
    'At London’s 1075 Council, Lanfranc moved rural sees into fortified towns. <short pause> Sherborne moved to Old Sarum’s hilltop fort, Selsey moved to Chichester, and Dorchester moved to Lincoln beside Norman keeps.',
    'Around 1072, royal orders split Church justice from shire courts for good. <short pause> Clergy trials, wills, marriage rows, and moral faults moved into new Church courts judging under Roman canon law.',
    'As Bayeux cloth of Bishop Odo shows, reform also served Norman rule. <short pause> As Saxon bishops died or lost seats, French monks replaced them. Only Bishop Wulfstan of Worcester stayed standing after 1075.',
    'Three changes remade the Church. Caen’s strict rule guided English synods, and Norman bishops took sees like Ely. <short pause> Royal chapels also anchored Latin order.',
    'Think back to Canterbury’s rebuilt stone nave. Working in tight harmony with King William I until 1089, Lanfranc purified clerical life. <short pause> At the same time, bishops became dependable pillars of Norman rule.',
    'Yet separate Church courts quietly planted an explosive question: whom must a bishop obey if Pope and King disagreed? <short pause> First, England’s skylines filled with colossal Romanesque cathedrals.',
  ],
  lesson_10: [
    'Durham Cathedral, begun in 1093. Within fifty years of Hastings, Normans demolished nearly every great Anglo-Saxon church. Why raise such towering stone monuments?',
    'Carved with deep zigzags, huge sandstone drum piers carry Durham’s round arches and three-storey walls skyward. <short pause> Holding England’s earliest high stone rib-vault, this northern sanctuary showed God’s backing along Scotland’s border.',
    'Inside London’s White Tower, St John’s Chapel gleams in smooth cream limestone from Caen in Normandy. <short pause> Cathedrals at Canterbury and Winchester used the same pale French stone to fuse craft with royal power.',
    'How could bishops pay French master masons and haul vast loads of stone? <short pause> Domesday Book shows cathedrals and abbeys held 25% of all English land, topped up by tithes and pilgrim gifts.',
    'Across eastern plains and marshes, Peterborough and Ely replaced modest Saxon minsters together. <short pause> Towering stone walls stood visible fifteen miles away, reminding villagers who ruled earth and altar alike.',
    'Inside Bishop Walkelin’s 1079 Winchester transept, new French liturgy filled vast stone bays. <short pause> Latin chants and continental saints’ feasts steadily pushed aside native English prayers inside great chapters.',
    'Priories and cathedrals also sparked a learning boom through expanded Latin grammar schools. <short pause> Teaching Latin grammar and church law trained the skilled clerks needed for royal writs and treasury accounts.',
    'Three forces powered England’s cathedral boom. Abbey stone projected lasting rule, and thick Romanesque vaults imported Norman design. <short pause> Meanwhile, scriptoria trained royal scribes.',
    'Return beneath Durham’s soaring rib-vaulted nave. Colossal Romanesque stone was never empty ornament. <short pause> Vast Church estates, Latin schools, and Caen limestone stamped Norman conquest into God’s settled landscape.',
    'Yet wealthy bishoprics soon tempted greedy rulers to keep seats vacant for royal cash. <short pause> Under King William II Rufus, peaceful partnership with Rome snapped into bitter conflict with Archbishop Anselm.',
  ],
  lesson_11: [
    'Rockingham Castle, March 1095. Inside these Northamptonshire walls, royal bishops turned on Archbishop Anselm while barons stood silent. Why did Crown and Church split under Rufus?',
    'Behind Rockingham’s fortified gatehouse, two rival loyalties collided head-on. <short pause> Gentle Abbot Anselm insisted only Reformer Pope Urban II could grant his archbishop’s pallium. Furious Rufus shouted no English subject could name a pope without royal consent.',
    'Under William the Conqueror, firm boundaries kept harmony with Rome intact. <short pause> When Pope Gregory VII demanded fealty in 1080, William paid traditional Peter’s Pence cleanly yet flatly refused vassalage.',
    'After Lanfranc died in 1089, William II Rufus and treasurer Ranulf Flambard broke that peace. <short pause> They left Canterbury empty for four years to pocket its rents. Only terrifying sickness in 1093 scared Rufus into naming reluctant Anselm.',
    'Once healthy, Rufus demanded heavy war taxes and mocked the knights Anselm sent to Wales. <short pause> Blocked from calling reform synods or consulting Rome over lay investiture, Anselm walked out into exile in 1097.',
    'With Anselm gone, Flambard squeezed Canterbury’s revenues and bought Durham’s wealthy bishopric himself in 1099. <short pause> Angry monastic chroniclers lamented that Rufus put God’s churches up for rent to fund Normandy wars.',
    'Only Rufus’s sudden death in the New Forest ended the deadlock in 1100. <short pause> Henry I recalled Anselm, jailed Flambard, and forged a compromise: kings gave up spiritual rings and croziers while keeping homage for lands.',
    'Three contrasts mark both reigns. William I balanced reform synods with royal rule, while papal bans on lay investiture sharpened Rome’s line. <short pause> In contrast, Rufus looted empty sees to pay for war.',
    'Think back to Rockingham’s windswept castle ridge. William I guarded royal supremacy while backing Lanfranc’s Church reforms. <short pause> Under William II Rufus, relentless greed tore both harmony and reform apart.',
    'When lay barons refused to condemn Anselm’s loyalty to Rome, Norman kings met a clear moral limit. <short pause> Next, Cluniac monasticism transformed cloistered devotion across conquered England.',
  ],
  lesson_12: [
    'Cluny Abbey, Burgundy, 1077 to 1100. Inspired by Cluny’s deep devotion, Norman barons poured manors into English priories. How deeply did monastic life change?',
    'Tall octagonal belfry windows rise above Cluny’s mother abbey, where bells called monks to dawn prayer. <short pause> After visiting Cluny, William de Warenne and Gundrada founded Lewes Priory in 1077. Houses soon grew from 60 to 250.',
    'Change sometimes sparked fierce cloister clashes. <short pause> Crowland guarded English memories of Earl Waltheof, while Glastonbury monks rejected Norman chants in 1083. Abbot Thurstan’s armed men shot three monks by the altar.',
    'At Castle Acre Priory in Norfolk, Cluniac life centred on the square cloister yard. <short pause> Under the Rule of St Benedict and Lanfranc’s Constitutions, monks kept poverty, chastity, and silence. They sang seven daily offices.',
    'Inside abbey writing rooms, scribes copied painted Latin Bibles and charters onto vellum. <short pause> Old English writing shrank outside Peterborough, while Orderic Vitalis wrote great Latin histories.',
    'Barons founded priories to save their souls after conquest and show family pride. <short pause> William I built Battle Abbey right over Harold’s fallen banner so monks prayed daily for Hastings dead.',
    'Carved stone arches crowned Castle Acre’s west front beside busy abbey sickrooms. <short pause> Monks brewed herb cures for the sick, copied healing books, and fed poor pilgrims and travellers.',
    'Three strands mark Norman monastic reform. Regular canons served castle churches like Portchester, while Prior’s Lodgings hosted noble guests. <short pause> Great Benedictine abbeys like Ely dominated the fens.',
    'Return to Cluny’s tall stone tower in Burgundy. Linking new priories straight to French mother houses purged slack habits. <short pause> It grew Latin learning and tied English abbeys tightly to Rome.',
    'From quiet writing rooms to carved stone fronts, monastic revival sealed England’s cultural conquest by 1100. <short pause> Finally, three rotating historic sites bring the whole Norman world into focus.',
  ],
  lesson_13: [
    'The Tower of London, begun around 1078. Historic sites are never dull scenery; every stone carries Norman politics, religion, and power. How do three sites explain 1066 to 1100?',
    'Rising 27 metres above the Thames, the White Tower’s pale Caen limestone quoins edge rounded Romanesque windows. <short pause> Built inside London’s ancient Roman corner wall, it terrified restless city merchants while housing royal halls and St John’s Chapel.',
    'Use five lenses on any site: location, intended purpose, physical layout, key people, and wider context. <short pause> At Hastings for 2027, Senlac Ridge’s steep slope and marshy streams forced uphill Norman charges until feigned retreats broke Harold’s line.',
    'Battle Abbey’s gatehouse beside Senlac proves another vital point for essays. <short pause> William I linked terrain straight to divine blessing, raising his penance monastery directly over Harold’s fallen standard.',
    'For 2028, Bishop Gundulf’s White Tower blueprint blends fortress strength with royal palace grandeur. <short pause> Walls 4.6 metres thick guarded spiral turret stairs, banqueting halls, and St John’s apse—before later holding Ranulf Flambard as first prisoner.',
    'For 2029, Castle Acre Priory sits calmly beside Norfolk’s River Nar meadows. <short pause> Founded around 1089 outside William de Warenne’s earth ringwork castle, quiet water meadows let Cluniac monks focus on Benedictine prayer.',
    'Inside Castle Acre’s stone Prior’s Lodging, monks welcomed pilgrims and Warenne nobles riding Roman Peddars Way. <short pause> Direct loyalty to Cluny in Burgundy bypassed local bishops while showing off East Anglian baronial wealth.',
    'Three sites sum up the conquest. Thames stone projected royal might at London, and Castle Acre mixed Cluniac reform with baronial pride. <short pause> At Senlac, tactical mastery decided 1066.',
    'Think back to London’s pale stone White Tower. Never describe bricks or hills like a tourist brochure. <short pause> Always weigh the named factor against rival causes anchored firmly in real site evidence.',
    'From Senlac’s grassy slope to White Tower vaults and Castle Acre cloisters, stone and soil unlock Norman England. <short pause> Every monument ties battlefield conquest, royal rule, and monastic faith together by 1100.',
  ],
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 13) {
    throw new Error(`Expected 13 lessons in aqa_norman_england.json, found ${spec.lessons?.length}`);
  }

  const deicticRe = /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+across|look\s+up|look\s+down|look\s+inside|gaze\s+up|stare\s+up|spot\b|examine\b|run\s+your\s+eye|notice\s+the|notice\s+how|standing\s+here|pull\s+back|step\s+back|shown\s+here|seen\s+here|here\s+on\s+the|on\s+the\s+left|on\s+the\s+right|peer\s+into|put\s+all\s+three|place\s+all\s+three|place\s+these|put\s+these|see\s+all\s+three|this\s+poster|this\s+photo|this\s+painting|this\s+drawing|this\s+engraving)\b/i;
  const schoolToken = ['meon', 'cross'].join('');
  const bannedRe = new RegExp(`\\b(${schoolToken}|gcse\\s*pod|gcsepod|teacher|16-mark|40-mark|sixteen-mark|forty-mark)\\b`, 'i');
  const badBeats = [];

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: expected ${lesson.beats.length}, got ${rewritten?.length}`);
    }

    if (COVER_HOOK_SUBS[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, hookSub: COVER_HOOK_SUBS[lid] };
    }

    // Graphic copy precision fixes
    if (lid === 'lesson_6' && lesson.graphics?.[1]) {
      lesson.graphics[1] = { ...lesson.graphics[1], badge: 'Latin Audit' };
    }
    if (lid === 'lesson_10' && lesson.graphics?.[4]) {
      lesson.graphics[4] = { ...lesson.graphics[4], num: 'Every Old Minster Replaced' };
    }

    // Cast A (rev_female_modern_gb + rev_male_northern_gb) on Part 1 (0..3) & Part 3 (8..11)
    // Cast B (rev_female_scottish_gb + rev_male_modern_gb) on Part 2 (4..7) & Part 4 Historic Env (12)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx <= 11);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyNormanPhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }
      if (bannedRe.test(text) || bannedRe.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: banned token -> "${text}"`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (bIdx === 1 && B1_FOCUS_FIXES[lid]) {
        Object.assign(nextBeat, B1_FOCUS_FIXES[lid]);
      }
      if (bIdx === 8 && B8_LABELS[lid]) {
        nextBeat.label = B8_LABELS[lid];
      }
      if (BEAT_VISUAL_FIXES[lid]?.[bIdx]) {
        Object.assign(nextBeat, BEAT_VISUAL_FIXES[lid][bIdx]);
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 Norman England 13-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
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
  console.log('\n✅ Saved updated 130-beat Norman England Cinema JSON (Cast A Part 1 & 3; Cast B Part 2 & 4).');
}

main();
