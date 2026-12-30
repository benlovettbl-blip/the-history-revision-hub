#!/usr/bin/env node
/**
 * scripts/patch_ocr_foundations_of_rome_cinema.mjs
 *
 * Upgrades `data/quick_story_cinema/ocr_foundations_of_rome.json` (12 lessons, 120 beats)
 * to the HistoryStep Cinema v3 Spoken-Clarity & Rotating Cast A/B Standard:
 *   - avgWps <= 14.5, maxSentWords <= 24, Reading Age <= 14.5
 *   - Zero camera-only deictics (100% phone-in-pocket AND on-screen ready)
 *   - Zero spoken "Source A-F" labels, zero jingles, zero banned brand/school tokens
 *   - All Grade 9 ancient names, dates, BC chronology, prescribed ancient authors & causal detail retained
 *   - Graphic headline stats aligned verbatim with spoken beat text (--strict-numbers)
 *   - Rotating Cast A (rev_female_modern_gb + rev_male_northern_gb) on KT1 (0..2) & KT3 (6..8)
 *   - Rotating Cast B (rev_female_scottish_gb + rev_male_modern_gb) on KT2 (3..5) & KT4 (9..11)
 *   - Resolves all 12 b7.image --strict-visuals repeat violations with Eyes-First inspected,
 *     commercially cleared archival assets already registered in master_rights_database.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data', 'quick_story_cinema', 'ocr_foundations_of_rome.json');

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function under100(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const r = n % 10;
  return r ? `${TENS[t]}-${ONES[r]}` : TENS[t];
}

function under1000(n) {
  if (n < 100) return under100(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  return r ? `${ONES[h]} hundred and ${under100(r)}` : `${ONES[h]} hundred`;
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

function bcYearToSpoken(yStr) {
  const y = Number(yStr);
  if (y === 1000) return 'one thousand';
  const hi = Math.floor(y / 100);
  const lo = y % 100;
  const hiWord = hi < 20 ? ONES[hi] : under100(hi);
  if (lo === 0) return `${hiWord} hundred`;
  if (lo < 10) return `${hiWord} oh ${ONES[lo]}`;
  return `${hiWord} ${under100(lo)}`;
}

function bcDecadeToSpoken(hundredsDigit, tensDigit) {
  const hiWord = ONES[Number(hundredsDigit)];
  const tenWord = TENS[Number(tensDigit)];
  const pluralTen = tenWord.endsWith('y') ? `${tenWord.slice(0, -1)}ies` : `${tenWord}s`;
  return `${hiWord} ${pluralTen}`;
}

function applyRomePhonetics(raw) {
  let t = String(raw || '').trim();
  t = t.replace(/<short pause>/gi, ' @@SHORTPAUSE@@ ');

  // Expand British calendar dates first while years remain numeric (e.g. "21 April 753 BC")
  t = expandBritishDatesForSpeech(t);

  // Roman numerals, codes & titles
  t = t
    .replace(/\bClass\s+I\b/g, 'Class One')
    .replace(/\bTable\s+XI\b/g, 'Table Eleven')
    .replace(/\bTable\s+XII\b/g, 'Table Twelve')
    .replace(/\bRECEI\b/g, 'R E C E I');

  // BC year ranges, single BC years, BC decades & AD dates
  t = t
    .replace(/\bAD\s+(\d{1,3})\b/g, (_, y1) => `A D ${under100(Number(y1))}`)
    .replace(/\b(\d{3,4})\s*[–-]\s*(\d{3,4})\s+BC\b/g, (_, y1, y2) => `${bcYearToSpoken(y1)} to ${bcYearToSpoken(y2)} B C`)
    .replace(/\b(\d{3,4})\s+(to|and|or)\s+(\d{3,4})\s+BC\b/g, (_, y1, conj, y2) => `${bcYearToSpoken(y1)} ${conj} ${bcYearToSpoken(y2)} B C`)
    .replace(/\b(\d{3,4})\s+BC\b/g, (_, y1) => `${bcYearToSpoken(y1)} B C`)
    .replace(/\b([4-7])([2-9])0s\b/g, (_, h, d) => bcDecadeToSpoken(h, d));

  // Comma-formatted, hyphenated & plain numbers
  t = t
    .replace(/\b(\d{1,3}(?:,\d{3})+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n.replace(/,/g, '')))}-${u}`)
    .replace(/\b(\d{1,3}(?:,\d{3})+)\b/g, (_, n) => numberToBritishWords(Number(n.replace(/,/g, ''))))
    .replace(/\b(\d+)-([a-z]+)/gi, (_, n, u) => `${numberToBritishWords(Number(n)).replace(/\s+/g, '-')}-${u}`)
    .replace(/\b(\d{1,4})\b/g, (_, n) => numberToBritishWords(Number(n)));

  // Ancient Latin, Greek & Etruscan proper nouns and terminology
  const pairs = [
    [/\bAeneas(['’]s?)?\b/g, (_, s) => `Ee-nee-us${s || ''}`],
    [/\bAnchises\b/g, 'An-kye-seez'],
    [/\bAscanius\b/g, 'As-kay-nee-us'],
    [/\bLavinium\b/g, 'Luh-vin-ee-um'],
    [/\bLavinia\b/g, 'Luh-vin-ee-uh'],
    [/\bAlba\s+Longa(['’]s?)?\b/g, (_, s) => `Al-bah Long-gah${s || ''}`],
    [/\bAlba\b/g, 'Al-bah'],
    [/\bDionysius(['’]s?)?\b/g, (_, s) => `Dye-uh-nye-see-us${s || ''}`],
    [/\bPalatine\b/g, 'Pal-uh-tine'],
    [/\bCapitoline\b/g, 'Kap-it-oh-line'],
    [/\bAventine\b/g, 'Av-en-tine'],
    [/\bQuirinal\b/g, 'Kwi-rye-nal'],
    [/\bViminal\b/g, 'Vim-in-al'],
    [/\bEsquiline\b/g, 'Es-kwi-line'],
    [/\bCaelian\b/g, 'See-lee-an'],
    [/\bJaniculum\b/g, 'Juh-nik-yoo-lum'],
    [/\bVia\s+Salaria\b/g, 'Vee-uh Suh-lah-ree-uh'],
    [/\bEtruria(['’]s?)?\b/g, (_, s) => `Eh-troo-ree-uh${s || ''}`],
    [/\bLatium(['’]s?)?\b/g, (_, s) => `Lay-shum${s || ''}`],
    [/\bVillanovan\b/g, 'Vil-uh-noh-van'],
    [/\bFaustulus\b/g, 'Faw-styoo-lus'],
    [/\bAmulius\b/g, 'Uh-myoo-lee-us'],
    [/\bConsualia\b/g, 'Kon-soo-ay-lee-uh'],
    [/\bpatres\s+minores\b/gi, 'pah-trays mih-nor-eez'],
    [/\bpatres\b/gi, 'pah-trays'],
    [/\bTatius\b/g, 'Tay-shus'],
    [/\bTarpeia\b/g, 'Tar-pay-uh'],
    [/\bHersilia(['’]s?)?\b/g, (_, s) => `Her-sil-ee-uh${s || ''}`],
    [/\bQuirites\b/g, 'Kwi-rye-teez'],
    [/\bQuirinus\b/g, 'Kwi-rye-nus'],
    [/\bRamnes\b/g, 'Ram-neez'],
    [/\bTities\b/g, 'Tih-tee-eez'],
    [/\bLuceres\b/g, 'Loo-ser-eez'],
    [/\bComitia\s+Curiata\b/g, 'Kuh-mish-ee-uh Kyoo-ree-ah-tuh'],
    [/\bComitia\s+Centuriata\b/g, 'Kuh-mish-ee-uh Sen-tyoo-ree-ah-tuh'],
    [/\bConcilium\s+Plebis\b/g, 'Kon-sil-ee-um Pleh-bis'],
    [/\bcuriae\b/gi, 'kyoo-ree-eye'],
    [/\bCeleres\b/g, 'Sel-eh-reez'],
    [/\bAcron\b/g, 'Ak-ron'],
    [/\bCaenina\b/g, 'See-nye-nuh'],
    [/\bspolia\s+opima\b/gi, 'spoh-lee-uh oh-pee-muh'],
    [/\bFeretrius(['’]s?)?\b/g, (_, s) => `Feh-reh-tree-us${s || ''}`],
    [/\bFidenae\b/g, 'Fih-dee-nye'],
    [/\bVeii\b/g, 'Vay-eye'],
    [/\bProculus\s+Julius\b/g, 'Prok-yoo-lus Julius'],
    [/\binterregnum\b/gi, 'in-ter-reg-num'],
    [/\bNuma\s+Pompilius(['’]s?)?\b/g, (_, s) => `Nyoo-muh Pom-pil-ee-us${s || ''}`],
    [/\bNuma(['’]s?)?\b/g, (_, s) => `Nyoo-muh${s || ''}`],
    [/\bTullus\s+Hostilius(['’]s?)?\b/g, (_, s) => `Tullus Host-il-ee-us${s || ''}`],
    [/\bAncus\s+Marcius(['’]s?)?\b/g, (_, s) => `An-kus Mar-shus${s || ''}`],
    [/\bAncus(['’]s?)?\b/g, (_, s) => `An-kus${s || ''}`],
    [/\bEgeria\b/g, 'Eh-jeer-ee-uh'],
    [/\bPontifex\s+Maximus\b/g, 'Pon-tih-feks Mak-sim-us'],
    [/\bflamines\b/gi, 'flam-ih-neez'],
    [/\bSalii\b/g, 'Say-lee-eye'],
    [/\bHoratii\b/g, 'Hor-ay-shee-eye'],
    [/\bCuriatii\b/g, 'Kyoo-ree-ay-shee-eye'],
    [/\bHoratius\s+Cocles\b/g, 'Hor-ay-shus Koh-kleez'],
    [/\bHoratius(['’]s?)?\b/g, (_, s) => `Hor-ay-shus${s || ''}`],
    [/\bHoratia(['’]s?)?\b/g, (_, s) => `Hor-ay-shuh${s || ''}`],
    [/\bMettius\b/g, 'Met-ee-us'],
    [/\bduumviri\b/gi, 'dyoo-um-vih-rye'],
    [/\bprovocatio\b/gi, 'prov-oh-kay-shee-oh'],
    [/\bFetial\b/g, 'Fee-shul'],
    [/\bPons\s+Sublicius\b/g, 'Pons Sub-lish-ee-us'],
    [/\bOstia(['’]s?)?\b/g, (_, s) => `Oss-tee-uh${s || ''}`],
    [/\bPythagoras\b/g, 'Py-thag-uh-rus'],
    [/\bTarquinia(['’]s?)?\b/g, (_, s) => `Tar-kwin-ee-uh${s || ''}`],
    [/\bTarquinian\b/g, 'Tar-kwin-ee-un'],
    [/\bTarquinii\b/g, 'Tar-kwin-ee-eye'],
    [/\bTarquinius\s+Priscus(['’]s?)?\b/g, (_, s) => `Tar-kwin-ee-us Prisk-us${s || ''}`],
    [/\bTarquinius\s+Superbus(['’]s?)?\b/g, (_, s) => `Tar-kwin-ee-us Soo-per-bus${s || ''}`],
    [/\bSextus\s+Tarquinius\b/g, 'Sextus Tar-kwin-ee-us'],
    [/\bArruns\b/g, 'Ar-unz'],
    [/\bPriscus(['’]s?)?\b/g, (_, s) => `Prisk-us${s || ''}`],
    [/\bSuperbus(['’]s?)?\b/g, (_, s) => `Soo-per-bus${s || ''}`],
    [/\bLucumo\b/g, 'Loo-kyoo-moh'],
    [/\bDemaratus\b/g, 'Dem-uh-rah-tus'],
    [/\bTanaquil(['’]s?)?\b/g, (_, s) => `Tan-uh-kwil${s || ''}`],
    [/\bfasces\b/gi, 'fas-eez'],
    [/\bcurule\b/gi, 'kyoo-rool'],
    [/\bCloaca\s+Maxima\b/g, 'Cloh-ay-kuh Mak-sim-uh'],
    [/\bApiolae\b/g, 'Ah-pee-oh-lye'],
    [/\bCollatia\b/g, 'Kol-ay-shuh'],
    [/\bCollatinus\b/g, 'Kol-uh-tye-nus'],
    [/\bdeditio\b/gi, 'deh-dish-ee-oh'],
    [/\bAttus\s+Navius\b/g, 'At-us Nay-vee-us'],
    [/\bServius\s+Tullius(['’]s?)?\b/g, (_, s) => `Ser-vee-us Tull-ee-us${s || ''}`],
    [/\bServius(['’]s?)?\b/g, (_, s) => `Ser-vee-us${s || ''}`],
    [/\bcuirasses\b/gi, 'kwee-rass-iz'],
    [/\bproletarii\b/gi, 'proh-leh-tair-ee-eye'],
    [/\bAgger\b/g, 'Ag-er'],
    [/\bMastarna\b/g, 'Mah-star-nuh'],
    [/\bMacstrna\b/g, 'Mahk-ster-nuh'],
    [/\bVulci(['’]s?)?\b/g, (_, s) => `Vool-chee${s || ''}`],
    [/\bTullia(['’]s?)?\b/g, (_, s) => `Tull-ee-uh${s || ''}`],
    [/\bTurnus\s+Herdonius(['’]s?)?\b/g, (_, s) => `Tur-nus Her-doh-nee-us${s || ''}`],
    [/\bFerentina\b/g, 'Feh-ren-tee-nuh'],
    [/\bSuessa\s+Pometia\b/g, 'Swess-uh Poh-mee-shuh'],
    [/\bPometian\b/g, 'Poh-mee-shun'],
    [/\bVolscian\b/g, 'Vol-skee-un'],
    [/\bVolsci\b/g, 'Vol-skye'],
    [/\bAequi\b/g, 'Ee-kwye'],
    [/\bSignia\b/g, 'Sig-nee-uh'],
    [/\bCirceii\b/g, 'Sir-say-eye'],
    [/\bGabii(['’]s?)?\b/g, (_, s) => `Gay-bee-eye${s || ''}`],
    [/\bVulca\b/g, 'Vul-kuh'],
    [/\bSibylline\b/g, 'Sib-il-ine'],
    [/\bPyrgi(['’]s?)?\b/g, (_, s) => `Peer-jee${s || ''}`],
    [/\bLapis\s+Niger\b/g, 'Lah-pis Nye-jer'],
    [/\bArdea(['’]s?)?\b/g, (_, s) => `Ar-day-uh${s || ''}`],
    [/\bLucretia(['’]s?)?\b/g, (_, s) => `Loo-kree-shuh${s || ''}`],
    [/\bLucius\s+Junius\s+Brutus\b/g, 'Loo-shus Joo-nee-us Brutus'],
    [/\bRex\s+Sacrorum\b/g, 'Reks Sah-kror-um'],
    [/\bVindicius\b/g, 'Vin-dish-ee-us'],
    [/\bManius\s+Valerius(['’]s?)?\b/g, (_, s) => `May-nee-us Vuh-leer-ee-us${s || ''}`],
    [/\bPublius\s+Valerius\b/g, 'Pub-lee-us Vuh-leer-ee-us'],
    [/\bValerius(['’]s?)?\b/g, (_, s) => `Vuh-leer-ee-us${s || ''}`],
    [/\bPublicola\b/g, 'Pub-lik-oh-luh'],
    [/\bLex\s+Valeria\b/g, 'Leks Vuh-leer-ee-uh'],
    [/\bSatricum(['’]s?)?\b/g, (_, s) => `Sat-rih-kum${s || ''}`],
    [/\bsuodales\b/gi, 'swod-ah-layz'],
    [/\bSilva\s+Arsia\b/g, 'Sil-vuh Ar-see-uh'],
    [/\bLars\s+Porsena(['’]s?)?\b/g, (_, s) => `Lars Por-seh-nuh${s || ''}`],
    [/\bPorsena(['’]s?)?\b/g, (_, s) => `Por-seh-nuh${s || ''}`],
    [/\bClusium\b/g, 'Kloo-zee-um'],
    [/\bMucius\s+Scaevola\b/g, 'Myoo-shus See-voh-luh'],
    [/\bScaevola\b/g, 'See-voh-luh'],
    [/\bCloelia\b/g, 'Klee-lee-uh'],
    [/\bCocles\b/g, 'Koh-kleez'],
    [/\bPolybius\b/g, 'Poh-lib-ee-us'],
    [/\bTacitus\b/g, 'Tass-ih-tus'],
    [/\bCumae(['’]s?)?\b/g, (_, s) => `Kyoo-my${s || ''}`],
    [/\bAristodemus\b/g, 'Ar-iss-tod-ee-mus'],
    [/\bAricia\b/g, 'Uh-rish-uh'],
    [/\bMamilius\b/g, 'Muh-mil-ee-us'],
    [/\bAulus\s+Postumius\b/g, 'Aw-lus Post-yoo-mee-us'],
    [/\bPostumius\b/g, 'Post-yoo-mee-us'],
    [/\bRegillus\b/g, 'Reh-jil-us'],
    [/\bSpurius\s+Cassius\b/g, 'Spyoo-ree-us Cass-ee-us'],
    [/\bFoedus\s+Cassianum\b/g, 'Fee-dus Kass-ee-ah-num'],
    [/\bTabularium\b/g, 'Tab-yoo-lair-ee-um'],
    [/\btributum\b/gi, 'trib-yoo-tum'],
    [/\bnexum\b/gi, 'nek-sum'],
    [/\bServilius\b/g, 'Ser-vil-ee-us'],
    [/\bAppius\s+Claudius\s+Crassus\b/g, 'Ap-ee-us Claw-dee-us Krass-us'],
    [/\bAppius\s+Claudius\s+Sabinus\b/g, 'Ap-ee-us Claw-dee-us Suh-bye-nus'],
    [/\bAppius\s+Claudius(['’]s?)?\b/g, (_, s) => `Ap-ee-us Claw-dee-us${s || ''}`],
    [/\bClaudii\b/g, 'Claw-dee-eye'],
    [/\bGracchan\b/g, 'Grak-an'],
    [/\bFasti\s+Consulares\b/g, 'Fas-tee Kon-syoo-lah-reez'],
    [/\bFasti\b/g, 'Fas-tee'],
    [/\bCeres(['’]s?)?\b/g, (_, s) => `Seer-eez${s || ''}`],
    [/\bLucius\s+Sicinius\b/g, 'Loo-shus Sih-sin-ee-us'],
    [/\bSicinius(['’]s?)?\b/g, (_, s) => `Sih-sin-ee-us${s || ''}`],
    [/\bMons\s+Sacer\b/g, 'Mons Say-ser'],
    [/\bAnio\b/g, 'An-ee-oh'],
    [/\bMenenius\s+Agrippa\b/g, 'Meh-nee-nee-us Uh-grip-puh'],
    [/\bsacramentum\b/gi, 'sak-ruh-men-tum'],
    [/\bLex\s+Sacrata\b/g, 'Leks Sah-krah-tuh'],
    [/\bauxilium\b/gi, 'awk-sil-ee-um'],
    [/\bintercessio\b/gi, 'in-ter-sess-ee-oh'],
    [/\bAediles\b/g, 'Ee-diles'],
    [/\bCoriolanus(['’]s?)?\b/g, (_, s) => `Kor-ee-oh-lay-nus${s || ''}`],
    [/\bVeturia(['’]s?)?\b/g, (_, s) => `Veh-tyoo-ree-uh${s || ''}`],
    [/\bVolero\s+Publilius(['’]s?)?\b/g, (_, s) => `Voh-leer-oh Pub-lil-ee-us${s || ''}`],
    [/\bVolero(['’]s?)?\b/g, (_, s) => `Voh-leer-oh${s || ''}`],
    [/\bager\s+publicus\b/gi, 'ah-ger pub-lih-kus'],
    [/\bGenucius\b/g, 'Jeh-nyoo-shus'],
    [/\bLex\s+Publilia\b/g, 'Leks Pub-lil-ee-uh'],
    [/\bTitus\s+Quinctius\b/g, 'Tye-tus Kwink-shus'],
    [/\bComitium\b/g, 'Kuh-mish-ee-um'],
    [/\bCamuccini(['’]s?)?\b/g, (_, s) => `Kam-oo-chee-nee${s || ''}`],
    [/\bDecemvirate\b/g, 'Deh-sem-vir-ut'],
    [/\bDecemvirs\b/g, 'Deh-sem-veerz'],
    [/\bDecemvir\b/g, 'Deh-sem-veer'],
    [/\bTerentilius\s+Harsa\b/g, 'Teh-ren-til-ee-us Har-suh'],
    [/\bCloacina(['’]s?)?\b/g, (_, s) => `Cloh-uh-sye-nuh${s || ''}`],
    [/\bVerginia(['’]s?)?\b/g, (_, s) => `Ver-jin-ee-uh${s || ''}`],
    [/\bVerginius\b/g, 'Ver-jin-ee-us'],
    [/\bAlgidus\b/g, 'Al-jih-dus'],
    [/\bMarcus\s+Duillius\b/g, 'Marcus Doo-il-ee-us'],
    [/\bValerio-Horatian\b/g, 'Vuh-leer-ee-oh Hor-ay-shun'],
    [/\bLex\s+Canuleia\b/g, 'Leks Kan-yoo-lay-uh'],
    [/\bplebiscites\b/gi, 'pleb-ih-sites'],
    [/\bCicero\b/g, 'Siss-er-oh'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }

  t = t
    .replace(/—/g, ' — ')
    .replace(/\s*@@SHORTPAUSE@@\s*/g, ' <short pause> ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return t;
}

const COVER_FIXES = {
  lesson_1_1: {
    hookSub:
      'Press Play to explore the bronze Capitoline She-Wolf as two historians test legend against Iron Age soil.',
  },
  lesson_1_3: {
    hookSub:
      'Press Play to explore Rome’s round Temple of Vesta and trace three contrasting kings who built royal order.',
  },
  lesson_2_2: {
    hookSub:
      'Press Play to explore the Louvre’s carved Roman census altar and weigh Roman memory against Etruscan Mastarna.',
  },
  lesson_2_3: {
    hookSub:
      'Press Play to explore Piranesi’s Roman Forum as two historians test sixth-century stones and gold against Greek tyrant stories.',
  },
  lesson_3_3: {
    hookSub:
      'Press Play to explore Rome’s ancient Tabularium and Forum heart as two historians weigh debt chains against fifth-century stones.',
  },
};

const B7_IMAGE_FIXES = {
  lesson_1_1: {
    image: '/images/ocr_ancient/rome_tiber_island.jpg',
    caption:
      'Stone bridge across Rome’s Tiber Island, linking Etruria and Latium along the inland salt route.',
    sourceTag: 'TIBER CROSSING · ROME',
    sourceMeta: 'Tiber Island & Ancient River Ford',
  },
  lesson_1_2: {
    image: '/images/ocr_ancient/rome_curia_iulia_forum.jpg',
    caption:
      'Roman Senate House in the Forum, standing over the precinct where Romulus’ 100 patres shaped early policy.',
    sourceTag: 'ROMAN FORUM · SENATE HOUSE',
    sourceMeta: 'Curia Precinct & Civic Order',
  },
  lesson_1_3: {
    image: '/images/ocr_foundations_of_rome/cinema/c01_ostia_romulus_altar.jpg',
    caption:
      'Carved marble altar from Ostia, Rome’s coastal gateway founded by Ancus Marcius alongside sacred and legal order.',
    sourceTag: 'OSTIA ALTAR · THREE KINGS',
    sourceMeta: 'Religion, Appeal & Tiber Gateway',
  },
  lesson_2_1: {
    image: '/images/ocr_ancient/rome_jupiter_capitolinus.jpg',
    caption:
      'Sixth-century BC volcanic tufa foundation blocks of the Temple of Capitoline Jupiter inside Palazzo Caffarelli.',
    sourceTag: 'CAPITOLINE PODIUM · 6TH C. BC',
    sourceMeta: 'Musei Capitolini · Archaic Foundations',
  },
  lesson_2_2: {
    image: '/images/ocr_ancient/rome_servian_wall.jpg',
    caption:
      'Massive volcanic tufa blocks of Rome’s Servian Wall defending the urban tribes organised under Servius Tullius.',
    sourceTag: 'SERVIAN WALL · URBAN ROME',
    sourceMeta: 'Tufa Defences of Early Rome',
  },
  lesson_2_3: {
    image: '/images/ocr_foundations_of_rome/cinema/c04_circus_maximus_plan_1735.jpg',
    caption:
      'Historic plan of the Circus Maximus valley where Tarquinius Superbus spent war spoils and drove forced plebeian toil.',
    sourceTag: 'CIRCUS MAXIMUS · 534–509 BC',
    sourceMeta: 'Builder & Tyrant Paradox',
  },
  lesson_3_1: {
    image: '/images/ocr_ancient/rome_curia_iulia_forum.jpg',
    caption:
      'Brick Senate House in the Roman Forum, symbolising the 300-seat patrician council empowered after 509 BC.',
    sourceTag: 'RESTORED SENATE · 509 BC',
    sourceMeta: 'Forum Senate & Twin Consuls',
  },
  lesson_3_2: {
    image: '/images/ocr_ancient/rome_tiber_island.jpg',
    caption:
      'River Tiber crossing below Rome’s hills, framing defensive legends around Pons Sublicius and Lars Porsena.',
    sourceTag: 'TIBER FRONTIER · 509–493 BC',
    sourceMeta: 'Survival Wars & Latin Pact',
  },
  lesson_3_3: {
    image: '/images/ocr_ancient/rome_temple_saturn.jpg',
    caption:
      'Columns of the Temple of Saturn (497 BC) in the Roman Forum, an archaeological anchor of the 490s crisis.',
    sourceTag: 'TEMPLE OF SATURN · 497 BC',
    sourceMeta: 'Forum Precinct & Economic Strain',
  },
  lesson_4_1: {
    image: '/images/ocr_ancient/rome_mons_sacer_bridge.jpg',
    caption:
      'Fortified Ponte Nomentano arch over the River Anio beside Mons Sacer, site of the 494 BC First Secession.',
    sourceTag: 'MONS SACER · ANIO CROSSING',
    sourceMeta: '494 BC Soldier Walkout Site',
  },
  lesson_4_2: {
    image: '/images/ocr_foundations_of_rome/cinema/c05_claudian_table_lyon.jpg',
    caption:
      'Bronze Lyon Tablet recording Roman traditions of magistrates, Decemvirs, and Plebeian Tribunes.',
    sourceTag: 'BRONZE STATUTE · TRIBUNES',
    sourceMeta: 'Lyon Tablet · Civic Evolution',
  },
  lesson_4_3: {
    image: '/images/ocr_ancient/rome_temple_saturn.jpg',
    caption:
      'Forum Temple of Saturn overlooking Rome’s public archive precinct where Republican reforms reshaped law by 440 BC.',
    sourceTag: 'FORUM ARCHIVE · 462–440 BC',
    sourceMeta: 'Twelve Tables & 440s Republic',
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'Rome’s story begins beside the Tiber between 1000 and 753 BC. How do Aeneas and Romulus myths compare with archaeology and geography?',
    'Imagine the bronze Capitoline Wolf snarling fiercely above two suckling twins beneath a sacred fig tree. <short pause> Romans believed war-god Mars fathered Romulus and Remus. A wild wolf kept them from drowning.',
    'Earlier legend looked east to burning Troy. Prince Aeneas fled with his father Anchises and married Lavinia in Latium. <short pause> His son Ascanius built Alba Longa, bridging 400 years down to Rome with Greek epic pride.',
    'Raised by shepherd Faustulus, the twins toppled usurper Amulius before clashing on 21 April 753 BC. <short pause> Remus saw six vultures on the Aventine, Romulus twelve on the Palatine. When Remus leaped his wall, Romulus killed him.',
    'How trustworthy is this story? Roman historian Livy and Greek writer Dionysius wrote under Augustus, 700 years after 753 BC. <short pause> Livy flags poetic tales over proof, while Dionysius flattered Greeks by calling early Romans Greek.',
    'Spades in Roman soil tell a slower truth. Post-holes in Palatine bedrock show thatched oval huts with drainage channels. <short pause> Bronze Villanovan urns prove hilltop villages merged slowly from 1000 to 700 BC.',
    'Geography explains why those huts grew rich. Steep volcanic hills gave fresh springs and dry safety above marshy floods. <short pause> Meanwhile, Tiber Island bridged trade between Etruria and Latium along the Via Salaria salt road.',
    'Put three lenses side by side. Foundation myths gave Rome proud Trojan and Martian spirit, while Livy kept memory across 700 years. <short pause> Meanwhile, Palatine huts, urns, and the Tiber salt ford prove slow Iron Age growth.',
    'Return to the bronze Capitoline Wolf. No twin drew a magic wall on 21 April 753 BC. <short pause> With early records burned, Augustan prose blended Aeneas’ piety with Romulus’ fierce warrior spirit.',
    'Real growth came from geography and merging villages. Guarding the Tiber salt ford turned thatched Palatine huts into Italy’s richest crossroads. <short pause> Rome now stood ready for Romulus’ earliest rules.',
  ],
  lesson_1_2: [
    'Between 753 and 716 BC, Rome needed citizens, rules, and allies. How did Romulus build the Senate, Sabine union, faith, and army?',
    'Picture marble temple steps packed with armed Roman youths at the Consualia games. <short pause> Romulus lifts his crimson cloak beside gleaming eagle standards. Neighbours had refused marriage treaties, so Roman men seized unwed Sabine guests.',
    'Manpower came first. Romulus opened a Capitoline Asylum for debtors and runaways, whom Dionysius called Greek exiles. <short pause> He named twelve Etruscan lictors and 100 fathers, or patres. Their heirs became Rome’s patricians.',
    'Angry Sabine King Titus Tatius bribed Tarpeia to seize Rome’s citadel. <short pause> As fathers and husbands clashed, Hersilia led Sabine wives between flying spears. Peace united both peoples under joint kings as Quirites.',
    'Civic order powered Rome’s army. Romulus split citizens into 3 tribes—Ramnes, Tities, and Luceres—and 30 voting curiae. <short pause> Those tribes supplied 3,000 foot soldiers for one legion and 300 swift Celeres guards.',
    'Faith marched beside every spear. Slaying King Acron of Caenina, Romulus hung spolia opima spoils at Jupiter Feretrius’ shrine. <short pause> He ambushed Fidenae and forced Veii to yield salt beds for a hundred-year truce.',
    'In 716 BC, a sudden storm hid Romulus during a Campus Martius army review. <short pause> Proculus Julius swore he rose as god Quirinus. Dark whispers blamed senators, who shared five-day interregnum rule for a year.',
    'Three Romulan pillars lasted for centuries. His Asylum and Sabine peace built Rome’s habit of turning foes into Quirites. <short pause> Auspices bound war to Jupiter, while 716 BC showed noble hatred of sole rule.',
    'Return to Rome’s Consualia festival. Livy wrote of a rough runaway camp while Dionysius pictured a neat Greek lawgiver. <short pause> Both admit Rome grew by welding outsiders into one tough citizen army.',
    'Whether Romulus rose in thunder or died by Senate blades, his 100 fathers outlived him. <short pause> Rome’s interregnum council now stood ready to pick a wise Sabine king.',
  ],
  lesson_1_3: [
    'Between 715 and 616 BC, three kings shaped royal Rome. How did Numa Pompilius, Tullus Hostilius, and Ancus Marcius balance faith, war, and trade?',
    'Picture fluted marble columns circling an undying hearth fire in the Forum. <short pause> Chosen in 715 BC, wise Sabine king Numa Pompilius gave Vestal Virgins that flame to ground Rome in divine peace.',
    'Guided by nymph Egeria, Numa built a twelve-month calendar. He added the Pontifex Maximus, flamines, and leaping Salii priests. <short pause> Shutting Janus’ bronze doors brought 43 years without war under sacred law.',
    'Next, fierce Tullus Hostilius fought mother-city Alba Longa from 673 to 642 BC. <short pause> Rome’s last Horatius triplet won a champion duel. When Alban chief Mettius betrayed Rome, Tullus tore him apart and razed Alba.',
    'Victory turned bloody at Rome’s gate around 660 BC. Horatius stabbed his sister Horatia for weeping over her slain Alban fiancé. <short pause> Condemned by duumviri judges, he appealed to citizens. That created provocatio, Rome’s right of appeal.',
    'From 642 to 616 BC, Ancus Marcius posted Numa’s laws on whitewashed oak boards in the Forum. <short pause> His Fetial priests demanded 33 days’ redress. Only then would they hurl a charred spear to start just war.',
    'Ancus pushed Rome toward the sea. He settled conquered Latins on the Aventine Hill and walled the Janiculum Hill. <short pause> Spanning the Tiber via the wooden Pons Sublicius, he founded Ostia to control rich salt pans.',
    'Each king met a distinct need. Numa’s closed Janus built sacred order. Tullus absorbed Alba Longa and birthed provocatio. <short pause> Ancus then joined Fetial diplomacy, the wooden Tiber bridge, and Ostia’s sea-salt port.',
    'Return to Vesta’s Forum shrine. Even Livy tested tall myths critically here. <short pause> He proved Greek thinker Pythagoras lived over a century too late ever to tutor King Numa Pompilius.',
    'By 616 BC, priesthoods, Fetial rules, and conquered Latin hills gave Rome lasting calm. <short pause> A rich Tiber crossroads now stood ready for ambitious Etruscan kings.',
  ],
  lesson_2_1: [
    'In 616 BC, Etruscan migrants changed Rome. How did Tarquinius Priscus win the crown, keep power, and rebuild the city?',
    'Imagine brightly robed Etruscan nobles feasting on cushioned couches inside a painted Tarquinian tomb. <short pause> Lucumo, son of exiled Corinthian trader Demaratus, left this rich world behind when ambition drew him to Rome.',
    'Barred from office in Tarquinii, Lucumo trusted his prophetic wife Tanaquil. On the Janiculum, an eagle lifted and replaced his cap. <short pause> Renamed Tarquinius Priscus, he sent Ancus’ sons hunting and won votes by spending gold.',
    'Old patricians disliked this outsider king. So Priscus packed the Senate with 100 loyal patres minores. <short pause> Etruscan pomp soon dazzled Rome: an ivory curule chair, gold-trimmed purple robes, and twelve axe-bearing lictors.',
    'Etruscan building skills changed daily life around 600 BC. The vaulted Cloaca Maxima drained Rome’s marshy Forum into the Tiber. <short pause> Dry Forum arcades housed shops, while Priscus laid out chariot stands at the Circus Maximus.',
    'War loot paid for stone. Spoils from storming Latin Apiolae funded the annual Roman Games. <short pause> Collatia gave up walls and altars in total deditio, while Priscus vowed a grand Capitoline Temple to Jupiter.',
    'Royal ambition hit sacred limits. Augur Attus Navius sliced a whetstone with a razor to guard old tribes. Priscus kept tribal names and just doubled cavalry. <short pause> In 579 BC, Ancus’ sons paid shepherds to axe him dead.',
    'Three pillars explain Tarquin Rome. Corinthian and Etruscan wealth bought loyal allies. Vaulted drains and Circus games turned huts into a paved city. <short pause> Yet sidelining Ancus’ heirs left deadly palace feuds burning.',
    'Return to Tarquinia’s painted banquet. Dionysius praised Priscus’ generosity, whereas Livy feared populist bribes. <short pause> Either way, sixth-century stone paving proves Rome truly leaped from hilltop huts to city-state.',
    'Killers struck Tarquinius Priscus down in 579 BC, yet his paved Forum stayed. <short pause> Inside the locked palace, bold Queen Tanaquil moved swiftly to crown Servius Tullius.',
  ],
  lesson_2_2: [
    'From 578 to 535 BC, Rome shifted from clan birth to property power. How did omens, the Census, and hoplites change Servius Tullius’ Rome?',
    'Picture a calm marble clerk pressing wax tablets beside lined-up soldiers. <short pause> Servius Tullius built Rome’s first Census. Now each citizen’s wealth fixed both his army gear and his vote.',
    'His rise began inside the palace. Harmless flames once crowned the sleeping boy’s head, showing Tanaquil divine favour. <short pause> After Priscus died in 578 BC, she barred the gates, fooled crowds from a window, and crowned Servius unvoted.',
    'Servius’ Comitia Centuriata split citizens into five wealth classes and 193 block-voting centuries. <short pause> Knights and rich Class I men held 98 centuries—more than half. Dionysius saw poorer ranks rarely even voted.',
    'High votes brought heavy battle duty. Replacing clan bands, Servius built a Greek-style hoplite phalanx. <short pause> Class I bought bronze helmets, greaves, cuirasses, and round shields. Poorer ranks slung stones, while landless proletarii paid no tax.',
    'Around 550 BC, Servius replaced birth clans with four home-based urban tribes. He fortified eastern hills behind an Agger rampart. <short pause> At Aventine Diana’s shrine, a Roman priest sacrificed a Sabine’s heifer to claim mastery.',
    'Beating Veii let Servius give land to poor Romans and win assembly backing. <short pause> Yet Vulci’s François Tomb and Claudius’ AD 48 Lyon Tablet name him Mastarna—an Etruscan warlord seizing Rome by force.',
    'Three tools rebuilt sixth-century Rome. Ninety-eight rich centuries shifted power from birth to wealth. Bronze hoplite shields tied voting to frontline duty. <short pause> Meanwhile, Vulci’s Macstrna mural links Rome to real Etruscan warbands.',
    'Return to Rome’s census altar. Livy oddly used later silver coin rates and praised Servius like a republican hero. <short pause> Still, his wealth-ranked centuries and urban tribes anchored Rome for centuries.',
    'Whether Servius rose through sacred flames or Etruscan spears, his plebeian land grants angered nobles. <short pause> Furious patricians stood ready to back Tarquinius Superbus’ palace coup.',
  ],
  lesson_2_3: [
    'From 534 to 509 BC, Rome’s seventh king built vast temples yet drew fierce hate. Was Tarquinius Superbus a cruel tyrant or great builder?',
    'Imagine tall Forum columns rising above stone-vaulted drains in busy Rome. <short pause> Beneath Rome’s civic heart, Tarquinius Superbus raised huge works. Yet later writers recalled his rule as bitter tyranny.',
    'In 534 BC, Superbus hurled old King Servius down the Senate steps without a vote. Ruthless Tullia drove her chariot over her father’s corpse. <short pause> Armed guards backed Superbus as he killed nobles and shrank the Senate.',
    'Across Latium, Superbus hid swords in critic Turnus Herdonius’ room at Ferentina and drowned him. <short pause> He mixed Latin troops under Roman command, while forcing plebeians underground to dig drains on the Cloaca Maxima.',
    'In war, Superbus won big. He stormed rich Volscian Suessa Pometia and placed colonies at Signia and Circeii. <short pause> At Gabii, prince Sextus faked defection. Superbus silently lopped tall poppies, telling Sextus to kill Gabii’s chiefs.',
    'Forty talents of Pometian silver built Rome’s grandest shrine, Capitoline Jupiter. <short pause> Etruscan master Vulca of Veii shaped its clay statues atop a huge tufa podium, hiding sacred Sibylline Books inside.',
    'How far do these tales hold up? Gabii’s poppies copy Greek tyrant stories by Herodotus, written 500 years before Livy. <short pause> Yet Pyrgi’s gold tablets from 500 BC and the Forum’s Lapis Niger stone, reading RECEI, prove real kingship.',
    'Three clues explain Superbus. Late Greek tales shaped stories of cruelty, yet Capitoline tufa blocks prove sixth-century wealth. <short pause> With Pyrgi’s gold and Lapis Niger, archaeology proves Etruscan Rome ruled central Italy.',
    'Return to the Forum valley. Tarquinius Superbus was no simple villain—he won Latin power and built great shrines. <short pause> Even so, Roman writers turned his harsh rule into a stark warning against kings.',
    'Sidelined senators seethed while plebeians hated forced sewer work and long siege camps at Ardea. <short pause> By 509 BC, hatred of kings needed just one royal crime to erupt.',
  ],
  lesson_3_1: [
    'In 509 BC, Romans drove out seven kings in one swift revolt. How did Lucretia’s death build Rome’s Consulship and Senate?',
    'Picture a packed Forum stone podium beneath a tall column in 509 BC. <short pause> Lucius Junius Brutus lifts a bloody blade beside Lucretia’s body. Crowds swear an oath never again to obey a king.',
    'During Ardea’s siege, Prince Sextus Tarquinius attacked noble Lucretia at sword-point in Collatia. <short pause> Calling her father, husband Collatinus, Valerius, and Brutus, she asked for justice and died. Leading the Celeres, Brutus shut Rome’s gates.',
    'To stop sole rule, the Comitia Centuriata chose two yearly Consuls: Brutus and Collatinus. They shared equal veto and traded twelve fasces each month. <short pause> A lifetime Rex Sacrorum kept sacred rites, while new men filled a 300-seat Senate.',
    'Freedom bred fierce fear. Voters sent Co-Consul Collatinus into exile at Lavinium just for his Tarquin name. <short pause> When slave Vindicius revealed a royal plot, Consul Brutus watched lictors execute his own traitor sons.',
    'Next, Publius Valerius alarmed crowds by building a grand hilltop stone house. <short pause> Overnight he tore it down, dipped his fasces to voters, and passed the Lex Valeria—granting provocatio appeal as Publicola.',
    'Was Publicola pure myth? Around 500 BC, a sandstone block at Satricum named the suodales—armed friends—of Publius Valerius. <short pause> That real archaic stone hints noble warbands helped topple Tarquin kings.',
    'Three pillars shaped 509 BC. Lucretia’s tragedy fired the anti-king oath. Twin annual consuls split lifelong power with shared fasces. <short pause> Meanwhile, Brutus’ stern duty and Valerius’ appeal law framed early Republican rule.',
    'Return to that crowded Forum square. Later writers hailed 509 BC as pure liberty, yet modern historians detect a noble coup. <short pause> Patricians threw off Tarquin kings while keeping top offices in elite hands.',
    'Rome’s twin consuls had barely sworn their oaths when exiled Superbus rode north for foreign spears. <short pause> The infant Republic now faced sixteen hard years of survival wars.',
  ],
  lesson_3_2: [
    'From 509 to 493 BC, exiled Tarquins marched foreign armies onto Rome. How did the young Republic survive Silva Arsia, Lars Porsena, and Lake Regillus?',
    'Imagine Etruscan spears thrusting onto a narrow wooden bridge over the rushing Tiber. <short pause> With two friends, Horatius Cocles guards the plank way while Romans chop wooden pilings behind him.',
    'First, Superbus brought Veii and Tarquinii to Silva Arsia in 509 BC. <short pause> Consul Brutus and prince Arruns charged and speared each other dead. A night forest voice declared Etruria lost one extra man, giving Rome victory.',
    'Around 508 BC, King Lars Porsena of Clusium stormed the Janiculum. Livy tells tales of grit: Horatius swam safe, and Mucius Scaevola burned his hand. <short pause> Hostage Cloelia swam women across the Tiber until Porsena made peace.',
    'Rival writers shatter Livy’s happy tale. Greek historian Polybius says Horatius drowned in heavy gear. <short pause> Tacitus admits Rome yielded to Porsena, and Pliny notes a no-iron pact until Cumae’s Aristodemus beat Etruscans at Aricia.',
    'Next, Superbus united 30 Latin towns under Mamilius. Rome named a six-month Dictator with 24 axes above appeal. <short pause> At Lake Regillus around 499 or 496 BC, Dictator Aulus Postumius vowed Castor and Pollux a temple and won.',
    'Superbus died exiled at Cumae in 495 BC while Volsci and Aequi raided Latium. <short pause> Consul Spurius Cassius signed the 493 BC Foedus Cassianum, joining Rome and Latins equally after a 509 BC Carthage pact.',
    'Three shifts marked 509 to 493 BC. Silva Arsia checked Tarquinii at heavy cost. Cocles, Scaevola, and Cloelia veiled real defeat under Lars Porsena. <short pause> Then Dictator Postumius and the 493 BC Latin pact saved Rome.',
    'Return to the Tiber bridge. Even if Porsena briefly took Rome, Livy’s tales showed what Romans prized. <short pause> Emergency Dictators quit after six months, and proud stories urged troops never to yield.',
    'Once Superbus died at Cumae in 495 BC, nobles stopped fearing a king’s return. <short pause> Free from outside terror, rich creditors soon crushed indebted Roman soldiers.',
  ],
  lesson_3_3: [
    'Ending kingship in 509 BC did not bring fair rule. Why did patricians and plebeians split so bitterly before 494 BC?',
    'Picture huge tufa stone blocks rising high above Rome’s busy Forum. <short pause> From here patrician consuls controlled laws, courts, and priests alone. Poor plebeian farmers fought unpaid wars and sank into crushing debt.',
    'Kings like Servius Tullius once shielded small farmers from noble greed. <short pause> Driving out kings gave total control to birth-proud patrician clans. They locked away the consulship, Senate, priesthoods, and secret unwritten laws.',
    'While Superbus lived, nobles wooed plebs with cheap grain and salt. After he died in 495 BC, mercy vanished. <short pause> Unpaid soldiers still paid tributum war tax while raiders burned crops, trapping families in nexum debt chains.',
    'In 495 BC, a scarred veteran of 28 battles entered the Forum showing whip-marks across his back. <short pause> Mild Consul Servilius briefly shielded recruits from seizure. Hardline Appius Claudius promptly chained soldiers again once Volsci fled.',
    'How safe are Livy and Dionysius here? Both admit the 390 BC Gallic fire burned early archives and scrambled consul lists. <short pause> Even that veteran’s Forum speech likely echoes late Gracchan debt clashes after 133 BC.',
    'Still, hard stones prove real fifth-century crisis. Early Fasti Consulares name non-patrician consuls before 485 BC. <short pause> Dated shrines of Saturn in 497 BC, Ceres in 493 BC, and Castor in 484 BC match Satricum’s stone.',
    'Three clues confirm 509 to 494 BC. Patricians locked down offices around the Forum. Unpaid wars and nexum debt broke veteran farmers. <short pause> Meanwhile, early Fasti and dated Forum shrines prove real economic distress.',
    'Return to the Forum ridge. Rome traded one king for a tight patrician clique, stripping smallholders of royal protection. <short pause> Even discounting Livy’s late Gracchan echoes leaves genuine hunger and grain crises.',
    'When Appius Claudius’ hardliners blocked debt relief again in 494 BC, plebeian farmers still held bronze spears. <short pause> Soon Lucius Sicinius would lead them in a peaceful walkout.',
  ],
  lesson_4_1: [
    'In 494 BC, plebeian soldiers found a fierce peaceful weapon. How did Sicinius’ First Secession win Tribunes, and what noble power stayed?',
    'Imagine armed legions marching across a fortified stone bridge over the River Anio outside Rome. <short pause> Camped calmly atop Mons Sacer, citizen soldiers halted patrician rule without shedding one drop of Roman blood.',
    'Sabines, Volsci, and Aequi attacked in 494 BC. Plebs enlisted only after mild Dictator Manius Valerius pledged debt relief. <short pause> Around 40,000 soldiers beat the foe, yet senators vetoed reform and forced Valerius to quit.',
    'Refusing to kill consuls bound to their oath, Lucius Sicinius led troops quietly onto Mons Sacer. <short pause> With Roman shops shut, envoy Menenius Agrippa told his Belly and Limbs fable to bring both Orders together.',
    'By sacred Lex Sacrata oath, plebeians won yearly Tribunes led by Sicinius, shut to patricians. <short pause> Untouchable Tribunes held auxilium rescue and intercessio veto. Two Plebeian Aediles guarded Aventine Ceres’ grain and records.',
    'Still, noble land and consular power endured. Unploughed fields sparked famine in 492 BC. Proud patrician Coriolanus urged starving plebs to trade Tribunes for Sicilian wheat. <short pause> Exiled, he led Volsci back until mother Veturia stopped him.',
    'Ancient writers read that strike differently. Greek Dionysius praised Sicinius’ men as calm soldiers keeping strict order. <short pause> Livy stressed angry debt rage and near-mutiny. Both show border wars gave plebeian soldiers strong leverage.',
    'Weigh change against continuity from 494 to 491 BC. Honouring their sacramentum, Sicinius’ men won untouchable Tribunes with veto and rescue powers. <short pause> Yet Coriolanus’ grain fight proved patricians still held consuls, courts, and farmland.',
    'Return to the Anio valley. In 494 BC, plebs built a vital shield inside Rome. <short pause> Tribunes could save citizens and block harsh bills, though they could not pass laws or stand as Consuls yet.',
    'Soon patricians learned to rig tribune votes with loyal clients inside the Comitia Curiata. <short pause> That set up bloody land rows and Volero Publilius’ stand in 471 BC.',
  ],
  lesson_4_2: [
    'From 486 to 470 BC, land hunger clashed with patrician blocks in Rome’s Forum. How did Volero Publilius pass the 471 BC laws?',
    'Picture worn stone steps crossing Rome’s crowded Comitium square in 473 BC. <short pause> Here angry consuls tried to demote veteran centurion Volero Publilius. His bold stand transformed how plebeians chose leaders.',
    'After 494 BC, nobles kept conquered ager publicus land. In 486 BC, Consul Spurius Cassius urged sharing land with plebs and Latins. Patricians executed him for treason. <short pause> When Tribune Genucius charged consuls in 473 BC, killers murdered him.',
    'Frightened tribunes stayed quiet until consuls drafted Volero Publilius as a low private. <short pause> Volero shoved the lictor off, rallied crowds to break consular rods, and won election—choosing system reform over personal revenge.',
    'Earlier, patrician clients rigged tribune votes inside the clan-packed Comitia Curiata. <short pause> Volero’s 471 BC Lex Publilia shifted elections into home-based tribes under the Concilium Plebis. It barred patricians, ended priest delays, and named five tribunes.',
    'One noble clan fought every change. Appius Claudius Sabinus chained debtors in 495 BC. His son swore as Consul in 471 BC never to give way. <short pause> Mild co-consul Titus Quinctius calmed crowds and passed the law.',
    'Led against the Volsci, Appius’ troops staged a silent strike, dropping flags and fleeing to deny him glory. <short pause> Furious Appius killed every tenth man by decimation, before dying ahead of his 470 BC trial.',
    'Follow the chain from 486 to 470 BC. Land killings sparked Forum riots before Volero’s Lex Publilia freed plebeian votes from noble clients. <short pause> Meanwhile, Appius Claudius’ brutal decimation showed unchecked consuls still threatened citizens.',
    'Return to the Forum’s speaker steps. Livy cast generations of Claudii as stock anti-plebeian foes for sharp drama. <short pause> Still, the 471 BC Concilium Plebis truly broke patrician client control over tribune votes.',
    'Even with free tribunes, patrician consuls still judged secret unwritten customs and killed troops at will. <short pause> Soon, plebs would demand bronze written laws—driving Rome toward the Twelve Tables.',
  ],
  lesson_4_3: [
    'From 462 to 440 BC, Rome wrote down its laws and toppled ten tyrants. How far had the Twelve Tables and 440s laws changed Rome?',
    'Imagine a red-draped judge’s platform rising above Rome’s Forum in 449 BC. <short pause> Ringed by lictors gripping execution axes, Second Decemvir Appius Claudius Crassus rules without appeal—triggering a crisis echoing King Superbus’ fall.',
    'In 462 BC, Tribune Terentilius Harsa sought written laws to check consuls. Rome lifted tribunes to ten and sent envoys to Athens in 454 BC. <short pause> Suspending consuls in 451 BC, Appius’ First Decemvirate fairly wrote ten bronze tables.',
    'In 450 BC, Appius packed a Second Decemvirate of ten Tarquins with 120 axes. They added Table XI banning intermarriage. <short pause> When his client claimed free Verginia as a slave, her father Verginius killed her at Cloacina’s shrine.',
    'Riding back to Mount Algidus with bloody hands, Verginius roused frontier armies. <short pause> Two legions seized the Aventine and Mons Sacer in 449 BC. Their Second Secession jailed Appius and restored tribunes under Marcus Duillius.',
    'The 449 BC Valerio-Horatian Laws made plebiscites binding, guarded provocatio, and stored texts at Ceres’ shrine. <short pause> Next, the 445 BC Lex Canuleia allowed intermarriage. In 444 BC, plebs could become Consular Tribunes, though patricians kept Censors in 443 BC.',
    'How safe is our 450s evidence? Though the 390 BC Gallic fire burned original bronzes, schoolboys like Cicero learned harsh clauses on 30-day debt grace. <short pause> Real law anchors history, even if Livy shaped Verginia to echo Lucretia.',
    'Put all three leaps together from 462 to 440 BC. The Twelve Tables made law public, and the Second Secession crushed Decemvir rule. <short pause> Then 440s laws won binding plebiscites, mixed marriage, and shared Consular Tribunes.',
    'Return to that Forum court across three centuries from 753 to 440 BC. Patricians still held the Censorship and dominated early votes. <short pause> Yet written laws and shielded tribunes changed Roman politics for good.',
    'From thatched Palatine huts and legendary kings to bronze statutes and 440s deals, Rome’s story came full circle. <short pause> Citizen soldiers had learned to turn border crises into lasting legal freedom.',
  ],
};

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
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

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 12) {
    throw new Error(`Expected 12 lessons in ocr_foundations_of_rome.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe =
    /\b(zoom|move\s+in|move\s+close|look\s+closely|look\s+at|look\s+right|look\s+back|focus\s+right|focus\s+on|spot\s+|freeze\s+on|stare\s+up|admire\s+the|examine\s+this|watch\s+|pull\s+back|step\s+back|shown\s+here|seen\s+here|captured\s+right\s+here|standing\s+here|here\s+on\s+the|this\s+photo|this\s+poster|this\s+coin|this\s+vessel|this\s+relief|this\s+engraving|this\s+painting|this\s+tablet|this\s+altar|this\s+stone|this\s+fresco|this\s+manuscript|notice\s+how|see\s+how|compare\s+our\s+three|compare\s+these)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }

    // Cast A (Olivia + Arthur): KT1 (lIdx 0..2) & KT3 (lIdx 6..8)
    // Cast B (Isla + Harry): KT2 (lIdx 3..5) & KT4 (lIdx 9..11)
    const useCastA = lIdx < 3 || (lIdx >= 6 && lIdx < 9);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = applyRomePhonetics(text);

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }
      if (/\d/.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: unexpanded digit in ttsText -> "${ttsText}"`);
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

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        nextBeat.caption = fx.caption;
        nextBeat.sourceTag = fx.sourceTag;
        nextBeat.sourceMeta = fx.sourceMeta;
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label/digit violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 OCR Foundations of Rome 12-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(12)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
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
  console.log('\n✅ Saved updated 120-beat OCR Foundations of Rome Cinema JSON (Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
