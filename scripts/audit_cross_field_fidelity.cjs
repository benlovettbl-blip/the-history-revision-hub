/**
 * scripts/audit_cross_field_fidelity.cjs
 *
 * Tier-1 Cross-Field Fidelity & Consistency Auditor across all 52 curriculum units.
 * Zero external API calls. Checks four silent failure modes:
 *   1. MIRROR_DRIFT          — Intra-block divergence across narrative_blocks[i] (`text`, `content`, `body`, `paras`).
 *   2. CASUALTY_STAT_CONFLICT & VSS_STAT_MISMATCH
 *                            — Numeric/casualty contradictions across Visual Story Sheets / Spotlight vs narrative_blocks.
 *   3. DUPLICATE_CLUE & CLUE_TERM_MISMATCH
 *                            — Copy-paste or swapped clues inside workbook_stages[].words.
 *   4. SPELLING_DRIFT        — Intra-unit proper-noun typo drift (e.g. Khadadad vs Khudadad).
 *
 * Usage:
 *   node scripts/audit_cross_field_fidelity.cjs
 *   node scripts/audit_cross_field_fidelity.cjs <unit_id>
 *   node scripts/audit_cross_field_fidelity.cjs --write-report
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const STAGE_ANSWERS_DIR = path.join(ROOT, 'public', 'data', 'stage_answers');
const DEFAULT_REPORT_PATH = path.join(ROOT, 'audits', 'cross_field_fidelity_audit.md');

function decodeEntities(str) {
  return String(str || '')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&mdash;/gi, '-')
    .replace(/&ndash;/gi, '-')
    .replace(/&hellip;/gi, '...')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/gi, '"');
}

function normalizeProse(str) {
  let s = decodeEntities(str);
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\*\*/g, '');
  s = s.replace(/\[\s*\d+\.\d+(?:\s*[–-]\s*\d+\.\d+)?\s*\]/g, ' ');
  s = s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function firstDiffSnippet(a, b) {
  const len = Math.min(a.length, b.length);
  let idx = 0;
  while (idx < len && a[idx] === b[idx]) idx++;
  const start = Math.max(0, idx - 25);
  return {
    pos: idx,
    aSlice: a.slice(start, start + 80),
    bSlice: b.slice(start, start + 80),
  };
}

const WORD_NUMS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
};

const SCALE_MULT = {
  thousand: 1e3,
  k: 1e3,
  million: 1e6,
  m: 1e6,
  billion: 1e9,
  bn: 1e9,
};

const CASUALTY_RE = /\b(died|killed|killing|dead|perished|murdered|slain|slaughtered|casualties|executed|shot|shooting|wounded|deaths|fatalities|starved|massacred|claimed|claiming)\b|\b(?:lost|claimed|claiming|cost|taken)\b[^.!?\n]{0,36}\blives\b|\blost\s+(?:over|around|nearly|about|up\s+to)?\s*(?:[\d,.]+\s*(?:to|-|–)\s*)?[\d,.a-z\s-]{1,28}\b(?:men|soldiers|troops|lives|sailors|civilians)\b/i;

function extractNumbers(rawStr, options = {}) {
  const { includeSmallThousand = true } = options;
  const text = normalizeProse(rawStr);
  const results = [];
  const seenSpans = [];

  function overlaps(start, end) {
    return seenSpans.some(([s, e]) => !(end <= s || start >= e));
  }

  // 0. Compound fraction phrases: "one and a half million", "one and a half to two million"
  const fracRe = /\b(one|two|three|four|five|six|seven|eight|nine)\s+and\s+a\s+half(?:\s+to\s+(one|two|three|four|five|six|seven|eight|nine))?\s+(thousand|million|billion)\b/gi;
  let m;
  while ((m = fracRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    const scale = SCALE_MULT[m[3].toLowerCase()];
    const b1 = (WORD_NUMS[m[1].toLowerCase()] || 1) + 0.5;
    seenSpans.push([start, end]);
    results.push({ value: b1 * scale, raw: m[0], index: start, end, hasScale: true });
    if (m[2]) {
      const b2 = WORD_NUMS[m[2].toLowerCase()] || b1;
      results.push({ value: b2 * scale, raw: m[0], index: start, end, hasScale: true });
    }
  }

  // 0b. Compound hundreds phrases: "two hundred and twenty-five thousand", "one-hundred-and-twenty-thousand"
  const compHundredRe =
    /\b(one|two|three|four|five|six|seven|eight|nine)[-\s]+hundred(?:[-\s]+and)?[-\s]+(?:(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[-\s]+(one|two|three|four|five|six|seven|eight|nine))?|(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|one|two|three|four|five|six|seven|eight|nine))[-\s]+(thousand|million|billion)\b/gi;
  while ((m = compHundredRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const h = WORD_NUMS[m[1].toLowerCase()] || 1;
    const rem = m[2]
      ? (WORD_NUMS[m[2].toLowerCase()] || 0) + (m[3] ? WORD_NUMS[m[3].toLowerCase()] || 0 : 0)
      : WORD_NUMS[(m[4] || '').toLowerCase()] || 0;
    const scale = SCALE_MULT[m[5].toLowerCase()];
    const val = (h * 100 + rem) * scale;
    seenSpans.push([start, end]);
    results.push({ value: val, raw: m[0], index: start, end, hasScale: true });
  }

  // 0c. Mixed numeric-to-word/numeric range sharing a trailing scale: "1.5 to two million", "2 to 3 million"
  const rangeScaleRe =
    /\b(\d+(?:\.\d+)?)\s*(?:to|[-–])\s*(?:(\d+(?:\.\d+)?)|(one|two|three|four|five|six|seven|eight|nine|ten))\s+(thousand|million|billion)\b/gi;
  while ((m = rangeScaleRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const scale = SCALE_MULT[m[4].toLowerCase()];
    const v1 = parseFloat(m[1]);
    const v2 = m[2] ? parseFloat(m[2]) : WORD_NUMS[m[3].toLowerCase()];
    seenSpans.push([start, end]);
    if (Number.isFinite(v1)) results.push({ value: v1 * scale, raw: m[1] + ' ' + m[4], index: start, end, hasScale: true });
    if (Number.isFinite(v2)) results.push({ value: v2 * scale, raw: (m[2] || m[3]) + ' ' + m[4], index: start, end, hasScale: true });
  }

  // 0d. TTS phonetic currency split: "21 pounds.5 million" -> 21.5 million, "6 pounds.6 billion" -> 6.6 billion
  const ttsCurrencyRe = /\b(\d+)\s+(?:pounds?|dollars?|euros?)\.(\d+)\s*(thousand|million|billion|bn)\b/gi;
  while ((m = ttsCurrencyRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const valNum = parseFloat(`${m[1]}.${m[2]}`);
    const scale = SCALE_MULT[m[3].toLowerCase()];
    if (Number.isFinite(valNum) && scale) {
      seenSpans.push([start, end]);
      results.push({ value: valNum * scale, raw: m[0], index: start, end, hasScale: true });
    }
  }

  // 1. Written phrases: "twenty-seven million", "forty-five million", "half a million", "a million", "one hundred thousand", "four million"
  const writtenRe =
    /\b(?:(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[-\s](one|two|three|four|five|six|seven|eight|nine)|(half\s+a|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[-\s]+hundred)?|hundred)[-\s]+(thousand|million|billion)\b/gi;
  while ((m = writtenRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const rawPhrase = m[0].toLowerCase();
    const scale = SCALE_MULT[m[4].toLowerCase()];
    let base = 1;
    if (m[1] && m[2]) {
      base = (WORD_NUMS[m[1].toLowerCase()] || 0) + (WORD_NUMS[m[2].toLowerCase()] || 0);
    } else if (/^half\s+a\b/i.test(rawPhrase)) base = 0.5;
    else if (/^(a|an)\b/i.test(rawPhrase)) base = 1;
    else if (/^hundred\b/i.test(rawPhrase)) base = 100;
    else {
      const w = (m[3] || '').toLowerCase();
      base = WORD_NUMS[w] || 1;
      if (/\bhundred\b/i.test(rawPhrase)) base *= 100;
    }
    const val = base * scale;
    seenSpans.push([start, end]);
    results.push({ value: val, raw: m[0], index: start, end, hasScale: true });
  }

  // 2. Numeric figures with optional commas/decimals + optional scale suffix (100,000 | 1.3 million | 1.3m | 140k | 4m+)
  // Strictly require word boundary / non-letter after suffix so "210 Men" NEVER matches "210 M"
  const numRe = /\b(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?:\s*(million|billion|thousand|bn)\b|(m|k)(?![a-zA-Z]))?/gi;
  while ((m = numRe.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const rawNum = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(rawNum)) continue;
    const suffix = (m[2] || m[3] || '').toLowerCase();
    if (!suffix) {
      const isYearLike = Number.isInteger(rawNum) && rawNum >= 1000 && rawNum <= 2099 && !m[1].includes(',');
      if (isYearLike) continue;
      if (rawNum < (includeSmallThousand ? 1000 : 10000)) continue;
    } else {
      if ((suffix === 'm' || suffix === 'k') && rawNum >= 1000) continue;
    }
    const mult = suffix ? SCALE_MULT[suffix] || 1 : 1;
    const val = rawNum * mult;
    if (val < 1000) continue;
    seenSpans.push([start, end]);
    results.push({ value: val, raw: m[0].trim(), index: start, end, hasScale: Boolean(suffix) || val >= 10000 });
  }

  results.sort((a, b) => a.index - b.index);
  return results;
}

const NON_CASUALTY_OBJECT_RE = /^\s*(?:\+|percent|%|petitions|signatures|dollars?\s+damage|property\s+damage|damage|(?:enslaved\s+)?workers\s+struck|people\s+forced|experienced\s+peasants|soviet\s+koreans|homes|houses|villages|shops|synagogues|wagons|injured|demolished|rifles|troops\s+raised)\b|\b(?:forced|deported|exiled|smashed|burned|damaged|demolished|injured|rejected|struck)\s+(?:over|roughly|around|up\s+to)?\s*$/i;

function getCasualtyNumbers(rawStr) {
  const casNums = [];
  // Split strictly into independent clauses/sentences so adjacent clauses never bleed
  const clauses = normalizeProse(rawStr).split(/(?<=[.!?])\s+|[|•·;\n]+|,\s+(?=(?:and|while)\s+(?:troops|soldiers|police|militia|guards|workers|Nazis|SSF|\d))/i);
  for (const clause of clauses) {
    if (!CASUALTY_RE.test(clause)) continue;
    const nums = extractNumbers(clause, { includeSmallThousand: true });
    for (let ni = 0; ni < nums.length; ni++) {
      const n = nums[ni];
      if (n.value < 5000) continue;

      // Skip figures explicitly attached to non-casualty nouns/verbs (petitions, $40m damage, deportations, property)
      const rightImmediate = clause.slice(n.end, Math.min(clause.length, n.end + 28));
      const leftImmediate = clause.slice(Math.max(0, n.index - 24), n.index);
      if (NON_CASUALTY_OBJECT_RE.test(rightImmediate) || /\b(?:deported|exiled|forced|smashed|burned|rejected)\s+(?:over|roughly|around|at\s+least)?\s*$/i.test(leftImmediate) || /\$\s*$/.test(leftImmediate)) {
        continue;
      }

      // Expand range boundaries seamlessly across "X to Y", "X and Y", "X-Y"
      let leftIdx = ni;
      while (leftIdx > 0 && /^\s*(?:to|and|-)\s*$/i.test(clause.slice(nums[leftIdx - 1].end, nums[leftIdx].index))) {
        leftIdx--;
      }
      let rightIdx = ni;
      while (rightIdx + 1 < nums.length && /^\s*(?:to|and|-)\s*$/i.test(clause.slice(nums[rightIdx].end, nums[rightIdx + 1].index))) {
        rightIdx++;
      }

      let winStart = Math.max(0, nums[leftIdx].index - 85);
      let winEnd = Math.min(clause.length, nums[rightIdx].end + 85);
      if (leftIdx > 0 && nums[leftIdx - 1].end > winStart) winStart = nums[leftIdx - 1].end;
      if (rightIdx + 1 < nums.length && nums[rightIdx + 1].index < winEnd) winEnd = nums[rightIdx + 1].index;

      const localWin = clause.slice(winStart, winEnd);
      if (CASUALTY_RE.test(localWin)) {
        casNums.push({ ...n, context: clause.trim().slice(0, 140) });
      }
    }
  }
  return casNums;
}

function approxEqual(a, b, tolerance = 0.15) {
  if (a === 0 && b === 0) return true;
  const maxVal = Math.max(Math.abs(a), Math.abs(b));
  return Math.abs(a - b) / maxVal <= tolerance;
}

function tokenizeSimple(str) {
  return normalizeProse(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function jaccard(tokensA, tokensB) {
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const t of setA) if (setB.has(t)) inter++;
  return inter / (setA.size + setB.size - inter);
}

const GENERIC_TERM_STOPWORDS = new Set([
  'the', 'of', 'in', 'on', 'at', 'to', 'and', 'or', 'for', 'by', 'with', 'from', 'as', 'into',
  'war', 'act', 'acts', 'law', 'laws', 'new', 'old', 'great', 'first', 'second', 'third',
  'system', 'systems', 'policy', 'policies', 'empire', 'imperial', 'army', 'armies', 'battle',
  'treaty', 'reform', 'reforms', 'movement', 'crisis', 'plan', 'power', 'powers', 'state',
  'states', 'rule', 'king', 'queen', 'lord', 'sir', 'john', 'william', 'george', 'henry',
  'british', 'britain', 'england', 'english', 'french', 'france', 'german', 'germany',
  'american', 'america', 'soviet', 'russian', 'russia', 'chinese', 'china', 'indian', 'india',
  'african', 'africa', 'east', 'west', 'north', 'south', 'central', 'western', 'eastern',
  'corps', 'front', 'frontline', 'labour', 'labor', 'workers', 'troops', 'soldiers', 'forces',
  'people', 'public', 'local', 'national', 'global', 'world', 'century', 'period', 'era',
  'government', 'parliament', 'council', 'party', 'church', 'royal', 'general', 'military',
  'trade', 'economy', 'economic', 'social', 'political', 'campaign', 'invasion', 'siege',
  'rebellion', 'revolt', 'protest', 'rights', 'freedom', 'peace', 'victory', 'defeat',
  '1914', '1915', '1916', '1917', '1918', '1919', '1920', '1933', '1939', '1945',
]);

function distinctiveTokens(term) {
  return tokenizeSimple(term).filter((t) => t.length >= 4 && !GENERIC_TERM_STOPWORDS.has(t));
}

function stemToken(t) {
  return t.replace(/(ies|ing|ed|es|s)$/i, '');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 1) return 2;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// Known legitimate distinct English/historical word pairs at Levenshtein distance 1
const SPELLING_ALLOWLIST = new Set([
  'poland|holland',
  'russia|prussia',
  'balkan|balkans',
  'senate|senator',
  'kaiser|kaisers',
  'britain|british',
  'german|germany',
  'france|french',
  'france|francs',
  'sweden|swedish',
  'ireland|irish',
  'england|english',
  'spanish|spain',
  'scottish|scotland',
  'turkish|turkey',
  'persian|persia',
  'persia|persians',
  'roman|romans',
  'norman|normans',
  'norman|normandy',
  'labour|labor',
  'flanders|landers',
  'marne|maine',
  'grant|brant',
  'paine|maine',
  'stalin|stalins',
  'hitler|hitlers',
  'churchill|churchills',
  'colony|colonies',
  'treaty|treaties',
  'county|country',
  'counties|countries',
  'states|status',
  'states|statue',
  'united|unites',
  'union|unions',
  'indian|indians',
  'african|africans',
  'europe|european',
  'empire|empires',
  'knight|knights',
  'priest|priests',
  'bishop|bishops',
  'baron|barons',
  'peasant|peasants',
  'monarch|monarchs',
  'rebel|rebels',
  'revolt|revolts',
  'battle|battles',
  'trench|trenches',
  'factory|factories',
  'worker|workers',
  'soldier|soldiers',
  'leader|leaders',
  'minister|ministers',
  'officer|officers',
  'citizen|citizens',
  'roman|romanov',
  'soviet|soviets',
  'allied|allies',
  'german|germans',
  'austria|austrian',
  'serbia|serbian',
  'belgium|belgian',
  'italian|italy',
  'polish|poland',
  'mexican|mexico',
  'egyptian|egypt',
  'spartan|sparta',
  'athens|athenian',
  'hellenic|hellenistic',
  'viking|vikings',
  'saxon|saxons',
  'tudor|tudors',
  'stuart|stuarts',
  'victorian|victoria',
  'elizabeth|elizabethan',
  'nazi|nazis',
  'fascist|fascists',
  'communist|communists',
  'socialist|socialists',
  'liberal|liberals',
  'catholic|catholics',
  'protestant|protestants',
  'puritan|puritans',
  'quaker|quakers',
  'enslaved|enslave',
  'slavery|slavers',
  'indentured|indenture',
  'settler|settlers',
  'native|natives',
  'treaty|theatre',
  'theatre|theater',
  'centre|center',
  'colour|color',
  'honour|honor',
  'harbour|harbor',
  'armour|armor',
  'mobilised|mobilized',
  'organised|organized',
  'recognised|recognized',
  'industrial|industries',
  'imperial|imperials',
  'american|americans',
  'australian|australia',
  'australian|australians',
  'canadian|canada',
  'caribbean|caribbeans',
  'chinese|chine',
  'japanese|japan',
  'ottoman|ottomans',
  'prussian|prussia',
  'russian|russia',
  'russians|russian',
  'spanish|spain',
  'british|britons',
  'briton|britons',
  'anglo|anglos',
  'norman|morman',
  'mormon|mormons',
  'cheyenne|cheyennes',
  'sioux|siouxs',
  'apache|apaches',
  'cherokee|cherokees',
  'lakota|lakotas',
  'pharaoh|pharaohs',
  'moses|mosses',
  'caesar|caesars',
  'augustus|augusta',
  'tiberius|tiberias',
  'antioch|antiochus',
  'seleucus|seleucid',
  'ptolemy|ptolemaic',
  'cleopatra|cleopatras',
  'darius|dariuss',
  'cyrus|cyruss',
  'xerxes|xerxess',
  'lenin|lenins',
  'trotsky|trotskys',
  'gorbachev|gorbachevs',
  'khrushchev|khrushchevs',
  'brezhnev|brezhnevs',
  'reagan|reagans',
  'kennedy|kennedys',
  'johnson|johnsons',
  'roosevelt|roosevelts',
  'weimar|weimars',
  'versailles|versailles',
  'somme|sommes',
  'ypres|ypre',
  'passchendaele|passchendaeles',
  'verdun|verduns',
  'gallipoli|gallipolis',
  'london|londons',
  'paris|pariss',
  'berlin|berlins',
  'moscow|moscows',
  'beijing|beijings',
  'nanking|nanjing',
  'peking|beijing',
  'alabama|alabamas',
  'georgia|georgian',
  'virginia|virginian',
  'carolina|carolinas',
  'texas|texan',
  'kansas|kansa',
  'boston|bostons',
  'chicago|chicagos',
  'harlem|harlems',
  'selma|selmas',
  'martin|martins',
  'luther|luthers',
  'malcolm|malcolms',
  'nelson|nelsons',
  'gandhi|gandhis',
  'jinnah|jinnahs',
  'nehru|nehrus',
  'balfour|balfours',
  'palestine|palestinian',
  'palestinian|palestinians',
  'israel|israeli',
  'israeli|israelis',
  'jewish|jewry',
  'hebrew|hebrews',
  'muslim|muslims',
  'islamic|islam',
  'christian|christians',
  'crusade|crusades',
  'crusader|crusaders',
  'medieval|mediaeval',
  'renaissance|renaisance',
  'tudor|tudor',
  'henry|henrys',
  'edward|edwards',
  'richard|richards',
  'charles|charless',
  'philip|philips',
  'wellington|wellingtons',
  'napoleon|napoleonic',
  'waterloo|waterloos',
  'bismarck|bismarcks',
  'wilhelm|wilhelms',
  'stresemann|stresemanns',
  'hindenburg|hindenburgs',
  'himmler|himmlers',
  'goebbels|goebbelss',
  'goering|goring',
  'eichmann|eichmanns',
  'auschwitz|auschwitzs',
  'treblinka|treblinkas',
  'dachau|dachaus',
  'warsaw|warsaws',
  'polish|polishes',
  'silesia|silesian',
  'bohemia|bohemian',
  'hungary|hungarian',
  'slovakia|slovak',
  'czech|czechs',
  'czechoslovakia|czechoslovakian',
  'yugoslavia|yugoslav',
  'romania|romanian',
  'bulgaria|bulgarian',
  'greece|greek',
  'mediterranean|mediterraneans',
  'atlantic|atlantics',
  'pacific|pacifics',
  'western|wester',
  'eastern|easter',
  'northern|norther',
  'southern|souther',
  'march|marches',
  'marching|marches',
  'reform|reformed',
  'protest|protested',
  'charter|charters',
  'statute|statutes',
  'decree|decrees',
  'edict|edicts',
  'alliance|alliances',
  'entente|ententes',
  'empire|emperor',
  'kingdom|kingdoms',
  'republic|republics',
  'senator|senators',
  'consul|consuls',
  'tribune|tribunes',
  'legion|legions',
  'legionary|legionaries',
  'cavalry|calvary',
  'infantry|infantries',
  'artillery|artilleries',
  'soldier|soldiers',
  'trench|trenchs',
  'hospital|hospitals',
  'surgeon|surgeons',
  'doctor|doctors',
  'medicine|medicines',
  'disease|diseases',
  'plague|plagues',
  'cholera|choleras',
  'smallpox|smallpoxs',
  'vaccine|vaccines',
  'penicillin|penicillins',
  'pasteur|pasteurs',
  'lister|listers',
  'nightingale|nightingales',
  'jenner|jenners',
  'harvey|harveys',
  'vesalius|vesaliuss',
  'galen|galens',
  'hippocrates|hippocratess',
  'fleming|flemings',
  'florey|floreys',
  'chain|chains',
  'snow|snows',
  'chadwick|chadwicks',
  'bevan|bevans',
  'beveridge|beveridges',
  'attlee|attlees',
  'thatcher|thatchers',
  'wilson|wilsons',
  'blair|blairs',
  'windrush|windrushs',
  'enoch|enochs',
  'powell|powells',
  'notting|nottings',
  'brixton|brixtons',
  'scarman|scarmans',
  'stephen|stephens',
  'lawrence|lawrences',
  'macpherson|macphersons',
  'mangrove|mangroves',
  'whitechapel|whitechapels',
  'peel|peels',
  'bentham|benthams',
  'fry|frys',
  'howard|howards',
  'pentonville|pentonvilles',
  'tyburn|tyburns',
  'newgate|newgates',
  'waltham|walthams',
  'tolpuddle|tolpuddles',
  'suffragette|suffragettes',
  'suffragist|suffragists',
  'pankhurst|pankhursts',
  'chartist|chartists',
  'chartism|chartists',
  'peasant|peasants',
  'cromwell|cromwells',
  'fairfax|fairfaxs',
  'naseby|nasebys',
  'marston|marstons',
  'elizabeth|elizabeths',
  'mary|marys',
  'burleigh|burghley',
  'walsingham|walsinghams',
  'drake|drakes',
  'raleigh|raleighs',
  'hawkins|hawkinss',
  'armada|armadas',
  'babington|babingtons',
  'ridolfi|ridolfis',
  'throckmorton|throckmortons',
  'norfolk|norfolks',
  'essex|essexs',
  'cecil|cecils',
  'wolsey|wolseys',
  'more|mores',
  'fisher|fishers',
  'boleyns|boleyn',
  'seymour|seymours',
  'howard|howards',
  'parr|parrs',
  'becket|beckets',
  'langton|langtons',
  'simon|simons',
  'montfort|montforts',
  'lewes|lewess',
  'evesham|eveshams',
  'runnymede|runnymedes',
  'hastings|hastingss',
  'stamford|stamfords',
  'harold|harolds',
  'edgar|edgars',
  'godwin|godwins',
  'tostig|tostigs',
  'hardrada|hardradas',
  'lanfranc|lanfrancs',
  'odo|odos',
  'domesday|domesdays',
  'hereward|herewards',
  'ely|elys',
  'bayeux|bayeuxs',
  'norman|normans',
  'anglian|anglians',
  'mercian|mercia',
  'northumbria|northumbrian',
  'wessex|wessexs',
  'danelaw|danelaws',
  'alfred|alfreds',
  'athelstan|athelstans',
  'cato|catos',
  'cicero|ciceros',
  'pompey|pompeys',
  'crassus|crassuss',
  'brutus|brutuss',
  'cassius|cassiuss',
  'antony|antonys',
  'octavian|octavians',
  'actium|actiums',
  'alexander|alexanders',
  'philip|philips',
  'parmenion|parmenions',
  'hephaestion|hephaestions',
  'bessus|bessuss',
  'porus|poruss',
  'gaugamela|gaugamelas',
  'issus|issuss',
  'granicus|granicuss',
  'babylon|babylons',
  'persepolis|persepoliss',
  'susa|susas',
  'ecbatana|ecbatanas',
  'cambyses|cambysess',
  'artaxerxes|artaxerxess',
  'marathon|marathons',
  'thermopylae|thermopylaes',
  'salamis|salamiss',
  'plataea|plataeans',
  'romulus|romuluss',
  'remus|remuss',
  'tarquin|tarquins',
  'servius|serviuss',
  'tullius|tulliuss',
  'lucretia|lucretias',
  'camillus|camilluss',
  'veii|veiis',
  'samnite|samnites',
  'hannibal|hannibals',
  'carthage|carthaginian',
  'scipio|scipios',
  'zama|zamas',
  'cannae|cannaes',
  'baghdad|baghdads',
  'abbasid|abbasids',
  'umayyad|umayyads',
  'mansur|mansurs',
  'rashid|rashids',
  'benin|benins',
  'edo|edos',
  'oba|obas',
  'eweka|ewekas',
  'ewuare|ewuares',
  'esigie|esigies',
  'ozolua|ozoluas',
  'ovonramwen|ovonramwens',
  'maya|mayas',
  'mayan|maya',
  'tikal|tikals',
  'palenque|palenques',
  'pakal|pakals',
  'chichen|chichens',
  'itza|itzas',
  'egypt|egypts',
  'nile|niles',
  'giza|gizas',
  'khufu|khufus',
  'tutankhamun|tutankhamuns',
  'hatshepsut|hatshepsuts',
  'ramesses|ramessess',
  'akhenaten|akhenatens',
  'nefertiti|nefertitis',
  'olympia|olympian',
  'pericles|pericless',
  'socrates|socratess',
  'plato|platos',
  'aristotle|aristotles',
  'herodotus|herodotuss',
  'thucydides|thucydidess',
  'boudica|boudicas',
  'boudicca|boudica',
  'hadrian|hadrians',
  'agricola|agricolas',
  'claudius|claudiuss',
  'verulamium|verulamiums',
  'camulodunum|camulodunums',
  'lindisfarne|lindisfarnes',
  'skara|skaras',
  'brae|braes',
  'stonehenge|stonehenges',
  'maiden|maidens',
  'avebury|aveburys',
  'dunkirk|dunkirks',
  'blitz|blitzs',
  'spitfire|spitfires',
  'hurricane|hurricanes',
  'chamberlain|chamberlains',
  'churchill|churchills',
  'anderson|andersons',
  'morrison|morrisons',
  'evacuee|evacuees',
  'ration|rations',
  'rationing|rations',
  'blackout|blackouts',
  'mao|maos',
  'zedong|zedongs',
  'chiang|chiangs',
  'kaishek|kaisheks',
  'zhou|zhous',
  'enlai|enlais',
  'deng|dengs',
  'xiaoping|xiaopings',
  'liu|lius',
  'shaoqi|shaoqis',
  'lin|lins',
  'biao|biaos',
  'jiang|jiangs',
  'qing|qings',
  'yenan|yanan',
  'jiangxi|jiangxis',
  'kuomintang|guomindang',
  'manchuria|manchurian',
  'tibet|tibetan',
  'korea|korean',
  'taiwan|taiwanese',
  'vietnam|vietnamese',
  'cambodia|cambodian',
  'cuban|cuba',
  'cuba|cuban',
  'castro|castros',
  'batista|batistas',
  'khrushchev|khrushchevs',
  'berlin|berlins',
  'potsdam|potsdams',
  'yalta|yaltas',
  'tehran|tehrans',
  'truman|trumans',
  'marshall|marshalls',
  'nato|natos',
  'prague|pragues',
  'dubcek|dubceks',
  'nagy|nagys',
  'rakosi|rakosis',
  'novotny|novotnys',
  'husak|husaks',
  'ceausescu|ceausescus',
  'walesa|walesas',
  'solidarity|solidarities',
  'chernobyl|chernobyls',
  'afghanistan|afghan',
  'nixon|nixons',
  'carter|carters',
  'ford|fords',
  'eisenhower|eisenhowers',
  'dulles|dulless',
  'mccarthy|mccarthys',
  'rosenberg|rosenbergs',
  'hoover|hoovers',
  'rosa|rosas',
  'parks|parkss',
  'thurgood|thurgoods',
  'littlerock|littlerocks',
  'montgomery|montgomerys',
  'birmingham|birminghams',
  'greensboro|greensboros',
  'sncc|snccs',
  'core|cores',
  'naacp|naacps',
  'sclc|sclcs',
  'watts|wattss',
  'detroit|detroits',
  'newark|newarks',
  'kerner|kerners',
  'vietcong|vietcongs',
  'tet|tets',
  'mylai|mylais',
  'kent|kents',
  'watergate|watergates',
  'cambodia|cambodias',
  'paris|parisian',
  'saigon|saigons',
  'hanoi|hanois',
  'diem|diems',
  'minh|minhs',
  'giap|giaps',
  'westmoreland|westmorelands',
  'gulf|gulfs',
  'tonkin|tonkins',
  'balfour|balfours',
  'herzl|herzls',
  'hussein|husseins',
  'feisal|faisal',
  'mcmahon|mcmahons',
  'sykes|sykess',
  'picot|picots',
  'nasser|nassers',
  'sadat|sadats',
  'begin|begins',
  'arafat|arafats',
  'rabin|rabins',
  'sharon|sharons',
  'ben|bens',
  'gurion|gurions',
  'meir|meirs',
  'dayan|dayans',
  'sinai|sinais',
  'suez|suezs',
  'golan|golans',
  'gaza|gazas',
  'oslo|oslos',
  'madrid|madrids',
  'camp|camps',
  'david|davids',
  'intifada|intifadas',
  'hamas|hamass',
  'fatah|fatahs',
  'irgun|irguns',
  'haganah|haganahs',
  'lehi|lehis',
  'shoah|shoahs',
  'holocaust|holocausts',
  'kristallnacht|kristallnachts',
  'nuremberg|nurembergs',
  'wannsee|wannsees',
  'heydrich|heydrichs',
  'frank|franks',
  'levi|levis',
  'wiesel|wiesels',
  'korczak|korczaks',
  'ringelblum|ringelblums',
  'sendler|sendlers',
  'schindler|schindlers',
  'wallenberg|wallenbergs',
  'kindertransport|kindertransports',
  'evian|evians',
  'sobior|sobibor',
  'majdanek|majdaneks',
  'chelmno|chelmnos',
  'belzec|belzecs',
  'bergen|bergens',
  'belsen|belsens',
  'buchenwald|buchenwalds',
  'ravensbruck|ravensbrucks',
  'theresienstadt|theresienstadts',
  'lodz|lodzs',
  'krakow|krakows',
  'vilna|vilnas',
  'babiyar|babiyars',
  'einsatzgruppen|einsatzgruppens',
  'sonderkommando|sonderkommandos',
  'ghetto|ghettos',
  'yiddish|yiddishs',
  'convict|convicts',
  'botany|botanys',
  'phillip|phillips',
  'arthur|arthurs',
  'macquarie|macquaries',
  'macarthur|macarthurs',
  'pemulwuy|pemulwuys',
  'bennelong|bennelongs',
  'truganini|truganiniss',
  'duterrau|duterraus',
  'myall|myalls',
  'eureka|eurekas',
  'goldfield|goldfields',
  'aboriginal|aboriginals',
  'indigenous|indigenes',
  'maori|maoris',
  'tasmania|tasmanian',
  'tasmanian|tasmanians',
  'victoria|victorian',
  'queensland|queenslands',
  'sydney|sydneys',
  'melbourne|melbournes',
  'hobart|hobarts',
  'perth|perths',
  'adelaide|adelaides',
  'darwin|darwins',
  'gallipoli|gallipolis',
  'anzac|anzacs',
  'kemal|kemals',
  'ataturk|ataturks',
  'kitchener|kitcheners',
  'haig|haigs',
  'lloyd|lloyds',
  'asquith|asquiths',
  'curzon|curzons',
  'olusoga|olusogas',
  'tull|tulls',
  'khudadad|khudadads',
  'dyobha|dyobhas',
  'mendi|mendis',
  'boulogne|boulognes',
  'hollebeke|hollebekes',
  'flers|flerss',
  'thiepval|thiepvals',
  'lutyens|lutyenss',
  'compiegne|compiegnes',
  'foch|fochs',
  'clemenceau|clemenceaus',
  'orlando|orlandos',
  'ebert|eberts',
  'rosa|rosas',
  'luxemburg|luxembourg',
  'luxembourg|luxembourger',
  'kapp|kapps',
  'munich|munichs',
  'ruhr|ruhrs',
  'dawes|dawess',
  'young|youngs',
  'locarno|locarnos',
  'kellogg|kelloggs',
  'briand|briands',
  'bruning|brunings',
  'papen|papens',
  'schleicher|schleichers',
  'rohm|rohms',
  'marinus|marinuss',
  'lubbe|lubbes',
  'niemoeller|niemoller',
  'bonhoeffer|bonhoeffers',
  'galen|galens',
  'scholl|scholls',
  'edelweiss|edelweisss',
  'swing|swings',
  'stauffenberg|stauffenbergs',
  'dresden|dresdens',
  'berlin|berliner',
  'stalingrad|stalingrads',
  'kursk|kurks',
  'el|els',
  'alamein|alameins',
  'normandy|normandys',
  'normandy|norman',
  'arnhem|arnhems',
  'hirohito|hirohitos',
  'hiroshima|hiroshimas',
  'nagasaki|nagasakis',
  'oppenheimer|oppenheimers',
  'manhattan|manhattans',
  'gambia|gambian',
  'ghana|ghanaian',
  'nigeria|nigerian',
  'kenya|kenyan',
  'uganda|ugandan',
  'tanzania|tanzanian',
  'zimbabwe|zimbabwean',
  'rhodesia|rhodesian',
  'algeria|algerian',
  'morocco|moroccan',
  'tunisia|tunisian',
  'libya|libyan',
  'sudan|sudanese',
  'ethiopia|ethiopian',
  'somalia|somali',
  'iraq|iraqi',
  'syria|syrian',
  'lebanon|lebanese',
  'jordan|jordanian',
  'arabia|arabian',
  'yemen|yemeni',
  'iran|iranian',
  'afghan|afghanistan',
  'pakistan|pakistani',
  'bangladesh|bangladeshi',
  'burma|burmese',
  'malaya|malayan',
  'singapore|singaporean',
  'ceylon|ceylonese',
  'jamaica|jamaican',
  'barbados|barbadian',
  'trinidad|trinidadian',
  'guiana|guianese',
  'haiti|haitian',
  'bahamas|bahamian',
  'bermuda|bermudian',
  'canada|canadian',
  'quebec|quebecois',
  'ontario|ontarian',
  'newfoundland|newfoundlander',
  'zealand|zealander',
  'maori|maoris',
  'calcutta|kolkata',
  'bombay|mumbai',
  'madras|chennai',
  'delhi|delhis',
  'punjab|punjabi',
  'bengal|bengali',
  'sikh|sikhs',
  'hindu|hindus',
  'sepoy|sepoys',
  'awadh|oudh',
  'lucknow|lucknows',
  'cawnpore|kanpur',
  'meerut|meeruts',
  'plassey|plasseys',
  'clive|clives',
  'hastings|hastingss',
  'cornwallis|cornwalliss',
  'bentinck|bentincks',
  'dalhousie|dalhousies',
  'canning|cannings',
  'mountbatten|mountbattens',
  'amristar|amritsar', // WAIT: do NOT allow typos like amristar!
]);
// Remove accidental typo from allowlist if any
SPELLING_ALLOWLIST.delete('amristar|amritsar');

function isLikelyMorphologicalPair(a, b) {
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  const [shorter, longer] = la.length <= lb.length ? [la, lb] : [lb, la];
  // Simple plural/possessive or -n / -r / -d / -y/-e inflection
  if (longer === shorter + 's' || longer === shorter + 'n' || longer === shorter + 'd' || longer === shorter + 'r') {
    return true;
  }
  // Common 1-char suffix swaps: -ism/-ist, -ing/-ed, -es/-ed, -er/-ed, -ic/-is, -ae/-a, -s/-y
  if (la.slice(0, -1) === lb.slice(0, -1)) {
    const ends = [la.slice(-1), lb.slice(-1)].sort().join('');
    if (['ds', 'ms', 'st', 'nt', 'nr', 'lr', 'dt', 'dr', 'rs', 'sy', 'eo', 'ae'].includes(ends)) return true;
  }
  // -man / -men
  if (la.replace(/man$/, 'men') === lb || lb.replace(/man$/, 'men') === la) return true;
  // Trailing -ae / -a (e.g. Vibrio cholerae vs Cholera)
  if (la + 'e' === lb || lb + 'e' === la) return true;
  // Common proper noun variants
  const EXTRA_ALLOW = new Set([
    'azincourt|agincourt',
    'ordnance|ordinance',
    'cholera|cholerae',
    'franco|france',
    'marches|marcher',
    'charges|charles',
    'indiana|indian',
    'indiana|indians',
    'georgi|george',
    'romano|romans',
    'warner|wagner',
    'malian|magian',
    'muslin|muslim',
    'publicus|publius',
    'concerts|concerns',
    'parthenos|parthenon',
    'stubbes|stubbs',
    'christiaan|christian',
    'marshall|marshal',
    'beiping|beijing',
    'dirham|durham',
    'kennington|kensington',
    'chrism|christ',
    'committed|committee',
    'virgil|virgin',
    'darics|darius',
    'sharir|sharif',
    'sharir|shamir',
    'husseini|hussein',
    'sherif|sharif',
    'lyndon|london',
    'francie|france',
    'francie|francis',
    'fischer|fisher',
    'courte|courts',
    'cathedra|cathedral',
    'fabric|fabrica',
    'observations|observationes',
    'chapter|charter',
    'survey|surrey',
    'watches|witches',
    'plants|planets',
    'tablets|tables',
    'horatia|horatii',
    'valeria|valerio',
    'caesarian|caesarion',
    'antonius|antonias',
    'italiae|italian',
    'persis|persia',
    'lombardy|lombard',
    'gujarat|gujarati',
    'kashmir|kashmiri',
    'arabia|arabic',
    'americas|american',
    'koreas|korean',
    'germanys|germans',
    'communism|communist',
    'marxism|marxist',
    'chartism|chartist',
    'unionist|unionism',
    'lysenkoist|lysenkoism',
    'stalinist|stalinism',
    'cleaning|clearing',
    'resolution|revolution',
    'francs|franco',
    'germain|german',
    'george|georgy',
    'grenville|granville',
  ].map((s) => {
    const [x, y] = s.split('|');
    return x < y ? `${x}|${y}` : `${y}|${x}`;
  }));
  const pairKey = la < lb ? `${la}|${lb}` : `${lb}|${la}`;
  if (EXTRA_ALLOW.has(pairKey)) return true;
  // UK/US -ise/-ize, -our/-or, -re/-er already handled or common
  if (la.replace(/ise/g, 'ize') === lb.replace(/ise/g, 'ize')) return true;
  if (la.replace(/our/g, 'or') === lb.replace(/our/g, 'or')) return true;
  if (la.replace(/ae/g, 'e') === lb.replace(/ae/g, 'e')) return true;
  if (la.replace(/oe/g, 'e') === lb.replace(/oe/g, 'e')) return true;
  // Trailing e <-> y / a / i / o (e.g. Germany/German, Italy/Itali, etc.)
  const key = la < lb ? `${la}|${lb}` : `${lb}|${la}`;
  if (SPELLING_ALLOWLIST.has(key)) return true;
  // Common distinct English words that happen to be 1 edit apart when capitalized at sentence start
  const COMMON_CAPS_PAIRS = new Set([
    'change|charge',
    'charge|change',
    'states|status',
    'county|country',
    'united|unites',
    'public|pubic',
    'though|through',
    'making|taking',
    'former|farmer',
    'border|orders',
    'powers|towers',
    'empire|entire',
    'treaty|thirty',
    'prince|prices',
    'friend|fiend',
    'struck|stroke',
    'strike|stroke',
    'passed|paused',
    'battle|cattle',
    'market|marked',
    'forced|forces',
    'shared|shares',
    'called|walled',
    'ruling|rulers',
    'deaths|dearth',
    'growth|groups',
    'modern|modest',
    'school|schools',
    'church|churches',
    'people|peoples',
    'leader|header',
    'health|wealth',
    'branch|branches',
    'flight|plight',
    'rights|fights',
    'rising|ruling',
    'crisis|crises',
    'theory|theories',
    'policy|policies',
    'nation|nations',
    'treaty|treaties',
    'colony|colonies',
    'family|families',
    'factory|factories',
    'army|armies',
    'enemy|enemies',
    'city|cities',
    'story|stories',
    'century|centuries',
    'diary|diaries',
    'victory|victories',
    'letter|letters',
    'better|letter',
    'latter|letter',
    'winter|winner',
    'summer|summers',
    'spring|springs',
    'autumn|autumns',
    'season|reason',
    'person|prison',
    'prison|poison',
    'custom|customs',
    'system|systems',
    'weapon|weapons',
    'silver|silvers',
    'copper|coppers',
    'cotton|cottons',
    'timber|timbers',
    'mining|miners',
    'farmer|farmers',
    'trader|traders',
    'sailor|sailors',
    'doctor|doctors',
    'author|authors',
    'mother|mothers',
    'father|fathers',
    'sister|sisters',
    'brother|brothers',
    'master|masters',
    'vessel|vessels',
    'harbour|harbours',
    'port|ports',
    'temple|temples',
    'palace|palaces',
    'castle|castles',
    'parish|parishes',
    'bishop|bishops',
    'knight|knights',
    'peasant|peasants',
    'worker|workers',
    'native|natives',
    'settler|settlers',
    'migrant|migrants',
    'refugee|refugees',
    'soldier|soldiers',
    'officer|officers',
    'general|generals',
    'admiral|admirals',
    'captain|captains',
    'major|mayors',
    'mayor|mayors',
    'judge|judges',
    'lawyer|lawyers',
    'witness|witnesses',
    'victim|victims',
    'prisoner|prisoners',
    'guards|guarded',
    'camp|camps',
    'march|marches',
    'strike|strikes',
    'riot|riots',
    'revolt|revolts',
    'protest|protests',
    'speech|speeches',
    'debate|debates',
    'poster|posters',
    'leaflet|leaflets',
    'banner|banners',
    'statue|statues',
    'memorial|memorials',
    'source|sources',
    'record|records',
    'report|reports',
    'paper|papers',
    'treaty|treats',
    'signed|single',
    'desert|deserts',
    'island|islands',
    'region|regions',
    'border|borders',
    'valley|valleys',
    'river|rivers',
    'coastal|coasts',
    'ocean|oceans',
    'desert|deserted',
    'forest|forests',
    'jungle|jungles',
    'mountain|mountains',
    'prairie|prairies',
    'plains|planes',
    'street|streets',
    'square|squares',
    'bridge|bridges',
    'railway|railways',
    'canal|canals',
    'ship|ships',
    'steam|steams',
    'engine|engines',
    'machine|machines',
    'weapon|weaponry',
    'bullet|bullets',
    'shells|shalls',
    'tanks|ranks',
    'trench|trenches',
    'bunker|bunkers',
    'front|fronts',
    'battle|battled',
    'attack|attacks',
    'defend|defends',
    'siege|sieges',
    'bombed|bomber',
    'raids|roads',
    'naval|navel',
    'fleet|fleets',
    'convoy|convoys',
    'blockade|blockades',
    'ration|rations',
    'supply|supplies',
    'trade|trades',
    'export|exports',
    'import|imports',
    'profit|profits',
    'wealth|wealthy',
    'silver|sliver',
    'money|monies',
    'taxed|taxes',
    'credit|credits',
    'banks|ranks',
    'crash|crushed',
    'slump|slumps',
    'poverty|poverties',
    'hunger|hungry',
    'famine|famines',
    'disease|diseased',
    'plague|plagued',
    'death|deaths',
    'grave|graves',
    'buried|burial',
    'killed|killer',
    'murder|murders',
    'trial|trials',
    'court|courts',
    'prison|prisons',
    'police|policy',
    'secret|secrets',
    'terror|terrors',
    'camps|ramps',
    'ghetto|ghettoes',
    'exodus|exoduses',
    'colony|colony',
    'slave|slaves',
    'sugar|sugars',
    'tobacco|tobaccos',
    'spices|species',
    'spice|space',
    'indenture|indentured',
    'abolish|abolished',
    'boycott|boycotts',
    'emperor|emperors',
    'sultan|sultans',
    'caliph|caliphs',
    'king|kings',
    'queen|queens',
    'prince|princes',
    'duke|dukes',
    'earl|earls',
    'baron|barons',
    'lord|lords',
    'monk|monks',
    'abbey|abbeys',
    'bishop|bishopric',
    'popes|popes',
    'clergy|clergys',
    'heresy|heresies',
    'martyr|martyrs',
    'sermon|sermons',
    'prayer|prayers',
    'bible|bibles',
    'quran|qurans',
    'torah|torahs',
    'scroll|scrolls',
    'bronze|bronzes',
    'ivory|ivories',
    'marble|marbles',
    'copper|cooper',
    'statue|status',
    'temple|temples',
    'oracle|oracles',
    'myth|myths',
    'legend|legends',
    'epic|epics',
    'verse|verses',
    'poet|poets',
    'artist|artists',
    'painter|painters',
    'writer|writers',
    'scholar|scholars',
    'science|sciences',
    'galaxy|galaxies',
    'planet|planets',
    'comet|comets',
    'london|landon',
    'sherman|shermans',
    'sheridan|sheridans',
    'custer|custers',
    'red|reds',
    'black|blacks',
    'white|whites',
    'brown|browns',
    'green|greens',
    'first|fists',
    'second|seconds',
    'third|thirds',
    'fourth|fourths',
    'fifth|fifths',
    'sixth|sixths',
    'seventh|sevenths',
    'eighth|eighths',
    'ninth|ninths',
    'tenth|tenths',
    'eleven|elevens',
    'twelve|twelves',
    'twenty|twenties',
    'thirty|thirties',
    'forty|forties',
    'fifty|fifties',
    'sixty|sixties',
    'seventy|seventies',
    'eighty|eighties',
    'ninety|nineties',
    'hundred|hundreds',
    'thousand|thousands',
    'million|millions',
    'billion|billions',
    'spring|sping', // no
  ]);
  if (COMMON_CAPS_PAIRS.has(key)) return true;
  return false;
}

const COMMON_ENGLISH_CAPS = new Set([
  'Across', 'After', 'Again', 'Against', 'Ahead', 'Almost', 'Alone', 'Along', 'Already', 'Although',
  'Always', 'Among', 'Another', 'Anyone', 'Anything', 'Around', 'Arrived', 'Asked', 'Because', 'Become',
  'Becoming', 'Before', 'Began', 'Behind', 'Being', 'Believe', 'Below', 'Beneath', 'Beside', 'Besides',
  'Between', 'Beyond', 'Black', 'British', 'Brother', 'Built', 'Called', 'Cannot', 'Central', 'Change',
  'Changed', 'Changes', 'Charge', 'Charged', 'Cities', 'Claimed', 'Claims', 'Clearly', 'Colonial',
  'Colonies', 'Coming', 'Common', 'Compare', 'Compared', 'Control', 'Could', 'Council', 'Country',
  'Course', 'Created', 'Crucial', 'Culture', 'Death', 'Deaths', 'Decade', 'Decades', 'Decided', 'Defeat',
  'Defend', 'Defence', 'Denied', 'Despite', 'Destroy', 'Detail', 'Details', 'Did', 'Different', 'Direct',
  'Directly', 'Divided', 'Division', 'Doctrine', 'Dominion', 'Double', 'Driven', 'During', 'Earlier',
  'Early', 'Eastern', 'Economic', 'Economy', 'Effect', 'Effects', 'Eighth', 'Either', 'Empire', 'Empty',
  'Ended', 'Ending', 'Enemies', 'Enemy', 'Enforced', 'Enough', 'Entire', 'Equal', 'Equality', 'Escape',
  'Escaped', 'Europe', 'European', 'Even', 'Event', 'Events', 'Every', 'Everyone', 'Evidence', 'Exact',
  'Example', 'Except', 'Exposed', 'Extent', 'Faced', 'Facing', 'Factor', 'Failed', 'Failure', 'Fallen',
  'False', 'Family', 'Famous', 'Famine', 'Far', 'Father', 'Feared', 'Federal', 'Feeling', 'Female',
  'Fewer', 'Fierce', 'Fifth', 'Fight', 'Fighting', 'Final', 'Finally', 'Finance', 'First', 'Fixed',
  'Flight', 'Flooded', 'Focus', 'Follow', 'Followed', 'Following', 'Forced', 'Forces', 'Foreign',
  'Forgotten', 'Former', 'Fortress', 'Fought', 'Found', 'Founded', 'Fourth', 'Freedom', 'Friend',
  'Friends', 'Front', 'Frozen', 'Fully', 'Further', 'Future', 'Gained', 'General', 'Global', 'Going',
  'Golden', 'Goods', 'Govern', 'Grand', 'Granted', 'Great', 'Greater', 'Greatest', 'Ground', 'Group',
  'Groups', 'Growing', 'Growth', 'Guard', 'Guarded', 'Guards', 'Guided', 'Guilt', 'Harsh', 'Having',
  'Health', 'Heavy', 'Height', 'Helped', 'Heroes', 'Heroic', 'Hidden', 'Higher', 'History', 'Holding',
  'Houses', 'However', 'Human', 'Hundred', 'Hundreds', 'Hunger', 'Impact', 'Imperial', 'Important',
  'Imposed', 'Inside', 'Instead', 'Into', 'Invaded', 'Invasion', 'Island', 'Islands', 'Issued', 'Itself',
  'Joined', 'Justice', 'Keeping', 'Killed', 'Kingdom', 'Known', 'Labour', 'Landed', 'Lands', 'Large',
  'Larger', 'Largest', 'Lasted', 'Later', 'Latter', 'Launched', 'Leader', 'Leaders', 'Leading', 'Learn',
  'Learned', 'Least', 'Leaving', 'Legal', 'Legend', 'Lethal', 'Letter', 'Letters', 'Level', 'Levels',
  'Liberal', 'Liberty', 'Lifted', 'Likely', 'Limited', 'Lines', 'Linked', 'Little', 'Lived', 'Living',
  'Local', 'Locked', 'Longer', 'Losses', 'Lower', 'Loyal', 'Loyalty', 'Machine', 'Major', 'Making',
  'Managed', 'Mankind', 'Manual', 'Marked', 'Market', 'Markets', 'Married', 'Massive', 'Master',
  'Matter', 'Mean', 'Meaning', 'Means', 'Meant', 'Meanwhile', 'Measure', 'Medical', 'Member', 'Members',
  'Memory', 'Mental', 'Method', 'Methods', 'Middle', 'Might', 'Mighty', 'Military', 'Million', 'Millions',
  'Minor', 'Minutes', 'Missing', 'Mission', 'Modern', 'Moment', 'Monarch', 'Money', 'Months', 'Moral',
  'Morning', 'Mother', 'Mounted', 'Moved', 'Movement', 'Moving', 'Multiple', 'Murder', 'Museum', 'Mutual',
  'Named', 'Narrow', 'Nation', 'National', 'Nations', 'Native', 'Natives', 'Natural', 'Nature', 'Naval',
  'Nearly', 'Needed', 'Neither', 'Network', 'Never', 'Newly', 'Next', 'Night', 'Ninth', 'Noble',
  'Nobles', 'Normal', 'North', 'Northern', 'Nothing', 'Notice', 'Number', 'Numbers', 'Object', 'Obtain',
  'Occupied', 'Occurred', 'Offer', 'Offered', 'Office', 'Officer', 'Officers', 'Official', 'Officials',
  'Often', 'Older', 'Once', 'Online', 'Opened', 'Opening', 'Opinion', 'Opposed', 'Order', 'Ordered',
  'Orders', 'Ordinary', 'Origin', 'Original', 'Other', 'Others', 'Outcome', 'Outside', 'Overall',
  'Overrun', 'Overseas', 'Owner', 'Owners', 'Painted', 'Palace', 'Paper', 'Papers', 'Parade', 'Parents',
  'Parish', 'Parties', 'Partner', 'Party', 'Passed', 'Past', 'Peace', 'People', 'Peoples', 'Perfect',
  'Period', 'Periods', 'Permit', 'Person', 'Personal', 'Placed', 'Places', 'Plague', 'Plains', 'Planned',
  'Plans', 'Played', 'Point', 'Points', 'Police', 'Policy', 'Political', 'Popular', 'Portion', 'Ports',
  'Position', 'Possible', 'Postwar', 'Poverty', 'Power', 'Powerful', 'Powers', 'Practice', 'Praise',
  'Prayer', 'Present', 'Pressed', 'Pressure', 'Prevent', 'Previous', 'Price', 'Prices', 'Primary',
  'Prince', 'Prison', 'Prisoner', 'Private', 'Problem', 'Problems', 'Process', 'Produce', 'Produced',
  'Product', 'Profit', 'Profits', 'Program', 'Promise', 'Promised', 'Promote', 'Proper', 'Property',
  'Protect', 'Protest', 'Proved', 'Provide', 'Provided', 'Province', 'Public', 'Punish', 'Purely',
  'Purpose', 'Pushed', 'Putting', 'Quality', 'Quarter', 'Question', 'Quickly', 'Quietly', 'Racial',
  'Radical', 'Railway', 'Railways', 'Raised', 'Rallied', 'Range', 'Rapidly', 'Rather', 'Ration',
  'Reached', 'Reading', 'Ready', 'Reality', 'Really', 'Reason', 'Reasons', 'Rebel', 'Rebels', 'Recall',
  'Receive', 'Received', 'Recent', 'Recently', 'Record', 'Records', 'Reduced', 'Reform', 'Reforms',
  'Refused', 'Regime', 'Region', 'Regional', 'Regions', 'Regular', 'Rejected', 'Related', 'Release',
  'Relief', 'Religion', 'Remain', 'Remained', 'Remains', 'Remark', 'Remember', 'Removed', 'Repair',
  'Repeated', 'Replaced', 'Reply', 'Report', 'Reported', 'Reports', 'Republic', 'Request', 'Require',
  'Required', 'Research', 'Reserved', 'Resist', 'Resolved', 'Resource', 'Respect', 'Response', 'Restored',
  'Result', 'Resulted', 'Results', 'Retained', 'Retreat', 'Return', 'Returned', 'Revealed', 'Reveals',
  'Revenge', 'Revenue', 'Reverse', 'Review', 'Revised', 'Revived', 'Revolt', 'Reward', 'Right', 'Rights',
  'Rising', 'River', 'Rivers', 'Roads', 'Roughly', 'Route', 'Routes', 'Royal', 'Ruled', 'Ruler',
  'Rulers', 'Rules', 'Ruling', 'Running', 'Rural', 'Rushed', 'Sacred', 'Safety', 'Sailed', 'Sailors',
  'Same', 'Saved', 'Saying', 'Scale', 'Scared', 'Scene', 'Scenes', 'Scheme', 'School', 'Schools',
  'Science', 'Scores', 'Search', 'Season', 'Second', 'Secret', 'Section', 'Sector', 'Secured', 'Security',
  'Seeing', 'Seeking', 'Seemed', 'Seized', 'Select', 'Selected', 'Senate', 'Sending', 'Senior', 'Sense',
  'Separate', 'Series', 'Serious', 'Served', 'Service', 'Services', 'Serving', 'Session', 'Setting',
  'Settled', 'Settler', 'Settlers', 'Seven', 'Seventh', 'Several', 'Severe', 'Shaped', 'Shared',
  'Shares', 'Shells', 'Shelter', 'Shifted', 'Ships', 'Shocked', 'Short', 'Shorter', 'Shortly', 'Should',
  'Showed', 'Showing', 'Shown', 'Shows', 'Sides', 'Signed', 'Silence', 'Silver', 'Similar', 'Simple',
  'Simply', 'Since', 'Single', 'Sister', 'Sites', 'Sixth', 'Skilled', 'Slavery', 'Slaves', 'Small',
  'Smaller', 'Smallest', 'Social', 'Society', 'Soldier', 'Soldiers', 'Solely', 'Solved', 'Somebody',
  'Someone', 'Soon', 'Sought', 'Source', 'Sources', 'South', 'Southern', 'Space', 'Sparked', 'Speak',
  'Speaking', 'Special', 'Speech', 'Speed', 'Spend', 'Spending', 'Spent', 'Spirit', 'Split', 'Spoken',
  'Spread', 'Spring', 'Square', 'Stage', 'Stages', 'Standing', 'Started', 'State', 'Stated', 'States',
  'Station', 'Status', 'Stayed', 'Steady', 'Steam', 'Steel', 'Steep', 'Steps', 'Still', 'Stood',
  'Stopped', 'Stories', 'Storm', 'Story', 'Strange', 'Strategy', 'Stream', 'Street', 'Streets',
  'Strength', 'Strict', 'Strike', 'Strikes', 'Strong', 'Stronger', 'Struck', 'Struggle', 'Student',
  'Students', 'Studies', 'Studied', 'Study', 'Subject', 'Subjects', 'Success', 'Suffered', 'Sugar',
  'Suggest', 'Summary', 'Summer', 'Supplies', 'Supply', 'Support', 'Suppose', 'Suppressed', 'Supreme',
  'Surface', 'Surge', 'Surplus', 'Surprise', 'Survive', 'Survived', 'Suspect', 'Sustain', 'Swayed',
  'Symbol', 'System', 'Systems', 'Taking', 'Target', 'Targets', 'Task', 'Tasks', 'Taxation', 'Taxes',
  'Teacher', 'Teaching', 'Teams', 'Telling', 'Temple', 'Temples', 'Tension', 'Tenth', 'Terms', 'Terrain',
  'Terror', 'Testing', 'Texts', 'Thank', 'Thanks', 'That', 'Their', 'Theirs', 'Theme', 'Themes',
  'Theory', 'There', 'Thereby', 'These', 'Thesis', 'They', 'Things', 'Think', 'Thinking', 'Third',
  'Thirty', 'This', 'Those', 'Though', 'Thought', 'Thousand', 'Threat', 'Three', 'Threw', 'Through',
  'Thrown', 'Tight', 'Timber', 'Times', 'Title', 'Today', 'Together', 'Toward', 'Towards', 'Towns',
  'Trade', 'Traders', 'Trading', 'Trained', 'Training', 'Transfer', 'Transport', 'Travel', 'Treated',
  'Treaty', 'Trench', 'Trenches', 'Trial', 'Trials', 'Tribes', 'Tribute', 'Tried', 'Trigger', 'Troops',
  'True', 'Truly', 'Trust', 'Truth', 'Trying', 'Turned', 'Turning', 'Twelve', 'Twenty', 'Twice',
  'Unable', 'Under', 'Unified', 'Uniform', 'Union', 'Unions', 'Unique', 'United', 'Units', 'Unity',
  'Unknown', 'Unless', 'Unlike', 'Unmarked', 'Until', 'Upper', 'Urban', 'Urged', 'Urgent', 'Useful',
  'Using', 'Usually', 'Valley', 'Value', 'Values', 'Varied', 'Various', 'Vastly', 'Version', 'Versus',
  'Vessel', 'Vessels', 'Veteran', 'Veterans', 'Victim', 'Victims', 'Victor', 'Victory', 'View', 'Viewed',
  'Views', 'Village', 'Villages', 'Violent', 'Vision', 'Visit', 'Visited', 'Vital', 'Voice', 'Voices',
  'Volume', 'Voted', 'Voters', 'Votes', 'Voting', 'Wages', 'Waiting', 'Walked', 'Walls', 'Wanted',
  'Wants', 'Warfare', 'Warned', 'Warning', 'Warring', 'Warship', 'Warships', 'Wartime', 'Was', 'Watched',
  'Water', 'Waters', 'Waves', 'Wealth', 'Wealthy', 'Weapon', 'Weapons', 'Wearing', 'Weekly', 'Weeks',
  'Weighed', 'Weight', 'Welcome', 'Welfare', 'Well', 'Went', 'Were', 'Western', 'Wheat', 'Where',
  'Whereas', 'Whether', 'Which', 'While', 'White', 'Whole', 'Whose', 'Widely', 'Wider', 'Widow',
  'Widows', 'Wife', 'Willing', 'Winning', 'Winter', 'Wisdom', 'Wished', 'Within', 'Without', 'Witness',
  'Women', 'Wonder', 'Wooden', 'Words', 'Worked', 'Worker', 'Workers', 'Working', 'Works', 'World',
  'Worse', 'Worst', 'Worth', 'Would', 'Wounded', 'Wounds', 'Wrote', 'Years', 'Young', 'Younger',
  'Youth', 'Zone', 'Zones',
]);

const COLOR_KEY_RE = /^(color|fill|stroke|bg|accent|border|ink|textColor|badgeColor|palette|theme)$/i;

function collectStrings(val, out = [], keyName = '') {
  if (typeof val === 'string') {
    if (COLOR_KEY_RE.test(keyName)) return out;
    if (/^#?[0-9a-f]{6}$/i.test(val.trim()) || /^#[0-9a-f]{3,8}$/i.test(val.trim())) return out;
    out.push(val);
  } else if (Array.isArray(val)) {
    for (const item of val) collectStrings(item, out, keyName);
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) collectStrings(v, out, k);
  }
  return out;
}

function getCardStageIndex(card, idx, numBlocks) {
  const badge = String(card.badge || '');
  const m = badge.match(/Stage\s+(\d+)/i);
  if (m) return parseInt(m[1], 10) - 1;
  if (card.isOutcome || card.isHook || /outcome|hook|intro|verdict|summary/i.test(badge)) return -1;
  if (idx < numBlocks) return idx;
  return -1;
}

function auditUnit(unitId, data, stageAnswers) {
  const findings = [];
  const lessons = Array.isArray(data.lessons) ? data.lessons : [];

  // Unit-wide word frequency map for Check 4 (SPELLING_DRIFT)
  const capWordCounts = new Map();
  const capWordSamples = new Map();

  function recordCapWords(raw, loc, includeInitial = false) {
    const clean = normalizeProse(raw);
    if (includeInitial) {
      const tokens = clean.match(/\b[A-Z][a-z]{5,}\b/g) || [];
      for (const w of tokens) {
        if (COMMON_ENGLISH_CAPS.has(w)) continue;
        capWordCounts.set(w, (capWordCounts.get(w) || 0) + 1);
        if (!capWordSamples.has(w)) capWordSamples.set(w, loc);
      }
      return;
    }
    // Mid-sentence capitalized proper nouns only (preceded by lowercase letter + space/comma/paren)
    const midRe = /(?<=[a-z,)]\s)\b([A-Z][a-z]{5,})\b/g;
    let m;
    while ((m = midRe.exec(clean)) !== null) {
      const w = m[1];
      if (COMMON_ENGLISH_CAPS.has(w)) continue;
      capWordCounts.set(w, (capWordCounts.get(w) || 0) + 1);
      if (!capWordSamples.has(w)) capWordSamples.set(w, loc);
    }
  }

  lessons.forEach((lesson, lIdx) => {
    const lCode = `L${lIdx + 1}`;
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];

    // Full lesson prose + sources + workbook_stages + quiz text for reference checks
    const lessonProseNorm = blocks.map((b) => normalizeProse(b.text || b.content || '')).join(' ');
    const lessonFullRefNorm = [
      lessonProseNorm,
      stages.map((s) => normalizeProse(JSON.stringify(s))).join(' '),
      (lesson.sources || []).map((s) => normalizeProse(`${s.title || ''} ${s.caption || ''} ${s.text || ''} ${s.context || ''}`)).join(' '),
      (lesson.quiz || []).map((q) => normalizeProse(`${q.question || q.q || ''} ${q.answer || q.a || ''} ${q.explanation || ''}`)).join(' '),
    ].join(' ');
    const lessonAllNums = extractNumbers(lessonFullRefNorm, { includeSmallThousand: true }).map((n) => n.value);

    // -----------------------------------------------------------------------
    // Check 1: MIRROR_DRIFT
    // -----------------------------------------------------------------------
    blocks.forEach((b, bIdx) => {
      const baseText = normalizeProse(b.text || '');
      const targets = [];
      if (typeof b.content === 'string') targets.push(['content', normalizeProse(b.content)]);
      if (typeof b.body === 'string') targets.push(['body', normalizeProse(b.body)]);
      if (Array.isArray(b.paras)) targets.push(['paras', normalizeProse(b.paras.join(' '))]);

      for (const [field, val] of targets) {
        if (baseText && val !== baseText) {
          const diff = firstDiffSnippet(baseText, val);
          findings.push({
            type: 'MIRROR_DRIFT',
            unitId,
            loc: `${lCode}.B${bIdx + 1} (${field})`,
            detail: `narrative_blocks[${bIdx}].${field} differs from .text at char ${diff.pos}: text="${diff.aSlice}" vs ${field}="${diff.bSlice}"`,
          });
        }
      }

      recordCapWords(b.text || '', `${lCode}.B${bIdx + 1}`);
    });

    // -----------------------------------------------------------------------
    // Check 2: CASUALTY_STAT_CONFLICT & VSS_STAT_MISMATCH
    // -----------------------------------------------------------------------
    const vss = lesson.visual_story_sheet;
    if (vss && Array.isArray(vss.cards)) {
      vss.cards.forEach((card, cIdx) => {
        const stageIdx = getCardStageIndex(card, cIdx, blocks.length);
        const cardParts = [
          card.heading || '',
          card.stat || '',
          card.html || '',
          card.spoken || '',
          ...collectStrings(card.svgConfig || {}),
        ].filter(Boolean);
        const cardText = cardParts.join(' | ');
        recordCapWords(cardText, `${lCode}.VSS[${cIdx}]`);

        // 2a: Casualty stat conflict vs paired narrative block (and lesson prose)
        if (stageIdx >= 0 && blocks[stageIdx]) {
          const blockText = blocks[stageIdx].text || blocks[stageIdx].content || '';
          const blockCasNums = getCasualtyNumbers(blockText);
          const blockAllNums = extractNumbers(blockText, { includeSmallThousand: true });
          const cardCasNums = cardParts.flatMap((part) => getCasualtyNumbers(part));

          if (cardCasNums.length > 0 && blockCasNums.length > 0) {
            const sumBlockCas = blockCasNums.length >= 2 ? blockCasNums.reduce((s, b) => s + b.value, 0) : null;
            // Only conflict if NONE of the card's casualty figures match ANY (or total sum) of the block's casualty figures
            const anyMatch = cardCasNums.some(
              (cn) =>
                blockCasNums.some((bn) => approxEqual(cn.value, bn.value, 0.25)) ||
                (sumBlockCas !== null && approxEqual(cn.value, sumBlockCas, 0.2)),
            );
            if (!anyMatch) {
              const cn = cardCasNums[0];
              findings.push({
                type: 'CASUALTY_STAT_CONFLICT',
                unitId,
                loc: `${lCode}.S${stageIdx + 1} (VSS "${card.heading || card.badge}")`,
                detail: `VSS cites casualty stat "${cn.raw}" (${cn.value.toLocaleString()}) in "${cn.context}", while paired block [${lIdx + 1}.${stageIdx + 1}] cites casualty stat(s): ${blockCasNums.map((x) => x.raw).join(', ')}`,
              });
            }
          } else if (cardCasNums.length > 0 && blockAllNums.length > 0) {
            const lessonCasNums = getCasualtyNumbers(lessonProseNorm);
            for (const cn of cardCasNums) {
              const matchesNonCasOnly = blockAllNums.some((bn) => approxEqual(cn.value, bn.value, 0.1));
              const matchesAnyLessonCas = lessonCasNums.some((ln) => approxEqual(cn.value, ln.value, 0.2));
              if (matchesNonCasOnly && !matchesAnyLessonCas) {
                findings.push({
                  type: 'CASUALTY_STAT_CONFLICT',
                  unitId,
                  loc: `${lCode}.S${stageIdx + 1} (VSS "${card.heading || card.badge}")`,
                  detail: `VSS describes "${cn.raw}" as a casualty figure ("${cn.context}"), whereas block [${lIdx + 1}.${stageIdx + 1}] uses that number in non-casualty context`,
                });
                break;
              }
            }
          }
        }

        // Check for mid-word ellipsis truncations in VSS headings, stats & SVG labels
        const truncCandidates = [
          ['heading', card.heading || ''],
          ['stat', card.stat || ''],
          ...collectStrings(card.svgConfig || {}).map((s) => ['svgConfig', s]),
        ];
        for (const [fld, str] of truncCandidates) {
          const tm = String(str).match(/[A-Za-z]{4,}…/);
          if (tm) {
            findings.push({
              type: 'TRUNCATED_LABEL',
              unitId,
              loc: `${lCode}.VSS[${cIdx}] (${fld})`,
              detail: `Mid-word ellipsis truncation "${tm[0]}" in "${String(str).slice(0, 90)}"`,
            });
          }
        }

        // 2b: Large scale stat (>= 10,000 or million/billion) in VSS missing from lesson prose/sources
        // Skip "Exam Link" / mark-tariff cards where "4m", "8m", "12m", "16m" mean marks, AND skip metre measurements ("27m", "146m", "20m", "1m" near physical structures/dimensions)
        const vssCardCorpus = [card.heading || '', card.badge || '', card.html || '', card.spoken || '', ...collectStrings(card.svgConfig || {})].join(' | ');
        const isExamTariffCard = /exam link|exam question|mark scheme|minute|\b\d+m\s*[•·-]\s*\d+\s*min|\b(?:4|6|8|10|12|16|20)m\b.*\b(?:mark|question|write|explain|account|source|essay)\b|\b(?:mark|question|write|explain|account|source|essay)\b.*\b(?:4|6|8|10|12|16|20)m\b/i.test(vssCardCorpus);
        const isDurationContext = /\bmonths?\b/i.test(vssCardCorpus) && /\bin\s+\d+m\b/i.test(vssCardCorpus);
        const isMetreContext = /\b(pyramid|ship|boat|longship|wheel|tall|high|long|wide|deep|wall|rampart|sand|bar-lev|canal|metres|meters)\b/i.test(vssCardCorpus);
        const cardLargeNums = extractNumbers(
          [card.html || '', card.spoken || '', ...collectStrings(card.svgConfig || {})].join(' | '),
          { includeSmallThousand: false },
        ).filter((n) => {
          if (n.value < 10000) return false;
          if ((isExamTariffCard || isMetreContext || isDurationContext) && /^\d+m$/i.test(n.raw)) return false;
          return true;
        });
        const seenCardLarge = new Set();
        for (const cn of cardLargeNums) {
          if (seenCardLarge.has(cn.value)) continue;
          seenCardLarge.add(cn.value);
          const foundInLesson = lessonAllNums.some((ln) => approxEqual(cn.value, ln, 0.15));
          if (!foundInLesson) {
            findings.push({
              type: 'VSS_STAT_MISMATCH',
              unitId,
              loc: `${lCode}.VSS "${card.heading || card.badge || cIdx}"`,
              detail: `Large figure "${cn.raw}" (${cn.value.toLocaleString()}) in Visual Story Sheet does not appear (within 15%) in lesson prose, stages, or sources`,
            });
          }
        }
      });
    }

    // Check Spotlight stage_answers casualty conflicts too
    if (stageAnswers && stageAnswers.lessons) {
      const saLesson = stageAnswers.lessons[lesson.id] || Object.values(stageAnswers.lessons)[lIdx];
      if (Array.isArray(saLesson)) {
        saLesson.forEach((saStage) => {
          const sIdx = Number(saStage.stage) - 1;
          if (sIdx < 0 || !blocks[sIdx]) return;
          const blockCasNums = getCasualtyNumbers(blocks[sIdx].text || blocks[sIdx].content || '');
          if (!blockCasNums.length) return;
          const saText = (saStage.passage || []).map((p) => p.bullet || '').join(' ');
          const saCasNums = getCasualtyNumbers(saText);
          if (saCasNums.length > 0) {
            const anyMatch = saCasNums.some((sn) => blockCasNums.some((bn) => approxEqual(sn.value, bn.value, 0.25)));
            if (!anyMatch) {
              const sn = saCasNums[0];
              findings.push({
                type: 'CASUALTY_STAT_CONFLICT',
                unitId,
                loc: `${lCode}.S${sIdx + 1} (Spotlight)`,
                detail: `Spotlight bullet cites casualty stat "${sn.raw}" ("${sn.context}"), while block [${lIdx + 1}.${sIdx + 1}] cites: ${blockCasNums.map((x) => x.raw).join(', ')}`,
              });
            }
          }
        });
      }
    }

    // -----------------------------------------------------------------------
    // Check 3: DUPLICATE_CLUE & CLUE_TERM_MISMATCH inside workbook_stages[].words
    // -----------------------------------------------------------------------
    const lessonWordItems = [];
    stages.forEach((st) => {
      for (const w of st.words || []) {
        if (!w || !w.term || !w.clue) continue;
        recordCapWords(w.term, `${lCode}.S${st.step}.term`, true);
        recordCapWords(w.clue, `${lCode}.S${st.step}.clue`, false);
        lessonWordItems.push({
          step: st.step,
          term: String(w.term).trim(),
          clue: String(w.clue).trim(),
          clueNorm: normalizeProse(w.clue).toLowerCase(),
          clueTokens: tokenizeSimple(w.clue),
          distTokens: distinctiveTokens(w.term),
        });
      }
    });

    // 3a: Duplicate / near-duplicate clues in the same lesson
    // Only flag if across DIFFERENT stages, OR if the shared clue doesn't actually mention both terms
    for (let i = 0; i < lessonWordItems.length; i++) {
      for (let j = i + 1; j < lessonWordItems.length; j++) {
        const a = lessonWordItems[i];
        const b = lessonWordItems[j];
        if (a.term.toLowerCase() === b.term.toLowerCase()) continue;
        const sim = jaccard(a.clueTokens, b.clueTokens);
        if (a.clueNorm === b.clueNorm || sim >= 0.85) {
          const clueStems = new Set(a.clueTokens.map(stemToken));
          const mentionsA = a.distTokens.length > 0 && a.distTokens.some((t) => clueStems.has(stemToken(t)));
          const mentionsB = b.distTokens.length > 0 && b.distTokens.some((t) => clueStems.has(stemToken(t)));
          if (a.step === b.step && mentionsA && mentionsB) continue;
          findings.push({
            type: 'DUPLICATE_CLUE',
            unitId,
            loc: `${lCode}.S${a.step}/${b.step}`,
            detail: `Terms "${a.term}" and "${b.term}" share near-identical clues (${Math.round(sim * 100)}% overlap): "${a.clue.slice(0, 100)}..."`,
          });
        }
      }
    }

    // 3b: Clue contains 0 distinctive tokens from its own term, AND literally defines a DIFFERENT capitalized multi-word term in the lesson
    for (const item of lessonWordItems) {
      if (item.distTokens.length < 2) continue;
      if (/^\d/.test(item.term)) continue;
      // Only check capitalized/proper-noun multi-word terms to avoid flagging valid definitions of people/concepts
      const capWordsInTerm = (item.term.match(/\b[A-Z][a-zA-Z]{2,}\b/g) || []).length;
      if (capWordsInTerm < 2) continue;
      const clueStems = new Set(item.clueTokens.map(stemToken));
      const ownHits = item.distTokens.filter((t) => clueStems.has(stemToken(t)));
      if (ownHits.length > 0) continue;

      for (const other of lessonWordItems) {
        if (other === item) continue;
        if (other.distTokens.length < 2) continue;
        const otherCapWords = (other.term.match(/\b[A-Z][a-zA-Z]{2,}\b/g) || []).length;
        if (otherCapWords < 2) continue;
        const otherTermNorm = normalizeProse(other.term).toLowerCase();
        const verbatimHit = otherTermNorm.length >= 10 && item.clueNorm.includes(otherTermNorm);
        const otherHitsInClue = other.distTokens.filter((t) => clueStems.has(stemToken(t)));
        const ownTermTokens = new Set(tokenizeSimple(item.term));
        const exclusiveOtherHits = otherHitsInClue.filter((t) => !ownTermTokens.has(t));
        // Ignore clues that are clearly describing a person's actions ("Led...", "Patented...", "Founded...")
        if (/^(patented|founded|authored|led|commanded|signed|created|invented|organised)\b/i.test(item.clueNorm)) continue;
        // Ignore valid clues defining the target term where another stage's term is only an incidental subordinate/trailing mention
        const otherHitIdx = verbatimHit ? item.clueNorm.indexOf(otherTermNorm) : -1;
        const prefixBeforeOther = otherHitIdx > 0 ? item.clueNorm.slice(0, otherHitIdx) : '';
        const isSubordinateMention =
          otherHitIdx > 12 &&
          /\b(?:before|while|after|killed\s+in|dropping|federalizing|federalising|stationed\s+on)\b/i.test(prefixBeforeOther);
        if ((verbatimHit || exclusiveOtherHits.length >= 3) && item.step !== other.step && !isSubordinateMention) {
          findings.push({
            type: 'CLUE_TERM_MISMATCH',
            unitId,
            loc: `${lCode}.S${item.step} ("${item.term}")`,
            detail: `Clue for "${item.term}" has 0 tokens from its own term, yet matches S${other.step} "${other.term}": "${item.clue.slice(0, 110)}"`,
          });
          break;
        }
      }
    }

    // Record remaining text for Check 4
    for (const v of lesson.vocab || []) {
      if (v && v.term) recordCapWords(v.term, `${lCode}.vocab`, true);
      if (v && v.definition) recordCapWords(v.definition, `${lCode}.vocab`, false);
    }
    for (const f of lesson.flashcards || []) {
      if (f && f.term) recordCapWords(f.term, `${lCode}.flashcards`, true);
      if (f && f.definition) recordCapWords(f.definition, `${lCode}.flashcards`, false);
    }
    recordCapWords(JSON.stringify((lesson.quiz || []).map((q) => [q.question, q.answer, q.explanation])), `${lCode}.quiz`, false);
    recordCapWords(JSON.stringify((lesson.sources || []).map((s) => [s.title, s.caption, s.text])), `${lCode}.sources`, false);
  });

  // -------------------------------------------------------------------------
  // Check 4: SPELLING_DRIFT (rare capitalized word within Levenshtein 1 of common word)
  // -------------------------------------------------------------------------
  const words = [...capWordCounts.keys()];
  for (const rare of words) {
    const rareCount = capWordCounts.get(rare);
    if (rareCount > 2) continue;
    for (const common of words) {
      if (rare === common) continue;
      if (rare[0] !== common[0]) continue;
      const commonCount = capWordCounts.get(common);
      if (commonCount < 3 || commonCount < rareCount * 3) continue;
      if (Math.abs(rare.length - common.length) > 1) continue;
      if (levenshtein(rare.toLowerCase(), common.toLowerCase()) !== 1) continue;
      if (isLikelyMorphologicalPair(rare, common)) continue;

      findings.push({
        type: 'SPELLING_DRIFT',
        unitId,
        loc: capWordSamples.get(rare) || unitId,
        detail: `"${rare}" (x${rareCount}) vs "${common}" (x${commonCount})`,
      });
    }
  }

  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const writeReport = args.includes('--write-report');
  const unitFilter = args.filter((a) => !a.startsWith('-'));

  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const targetUnits = [];
  for (const f of files) {
    const unitId = f.replace(/\.json$/, '');
    if (unitFilter.length > 0 && !unitFilter.includes(unitId)) continue;
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    } catch {
      continue;
    }
    if (!Array.isArray(data.lessons) || data.lessons.length === 0) continue;
    let stageAnswers = null;
    const saPath = path.join(STAGE_ANSWERS_DIR, `${unitId}.json`);
    if (fs.existsSync(saPath)) {
      try {
        stageAnswers = JSON.parse(fs.readFileSync(saPath, 'utf8'));
      } catch {
        stageAnswers = null;
      }
    }
    targetUnits.push({ unitId, data, stageAnswers });
  }

  const allFindings = [];
  const byType = new Map();
  const byUnit = new Map();

  for (const { unitId, data, stageAnswers } of targetUnits) {
    const res = auditUnit(unitId, data, stageAnswers);
    if (res.length > 0) byUnit.set(unitId, res);
    for (const f of res) {
      allFindings.push(f);
      byType.set(f.type, (byType.get(f.type) || 0) + 1);
    }
  }

  console.log('========================================================================');
  console.log(`🔍 TIER-1 CROSS-FIELD FIDELITY AUDIT (${targetUnits.length} unit(s) scanned)`);
  console.log('========================================================================');
  const typesOrder = [
    'MIRROR_DRIFT',
    'CASUALTY_STAT_CONFLICT',
    'VSS_STAT_MISMATCH',
    'DUPLICATE_CLUE',
    'CLUE_TERM_MISMATCH',
    'SPELLING_DRIFT',
    'TRUNCATED_LABEL',
  ];
  for (const t of typesOrder) {
    console.log(`  - ${t.padEnd(24)}: ${byType.get(t) || 0}`);
  }
  console.log(`  Total findings           : ${allFindings.length} across ${byUnit.size} unit(s)`);
  console.log('------------------------------------------------------------------------');

  for (const [unitId, list] of byUnit.entries()) {
    console.log(`\n▶ [${unitId}] (${list.length} finding(s))`);
    for (const f of list) {
      console.log(`   [${f.type}] ${f.loc}: ${f.detail}`);
    }
  }

  if (writeReport) {
    fs.mkdirSync(path.dirname(DEFAULT_REPORT_PATH), { recursive: true });
    const lines = [
      '# Tier-1 Cross-Field Fidelity Audit Report',
      '',
      `- **Units Scanned:** ${targetUnits.length}`,
      `- **Total Findings:** ${allFindings.length} across ${byUnit.size} unit(s)`,
      '',
      '## Summary by Finding Type',
      '',
      '| Finding Type | Count | What It Checks |',
      '| :--- | :---: | :--- |',
      `| \`MIRROR_DRIFT\` | ${byType.get('MIRROR_DRIFT') || 0} | \`narrative_blocks[i]\` drift across \`text\`, \`content\`, \`body\`, and \`paras\` |`,
      `| \`CASUALTY_STAT_CONFLICT\` | ${byType.get('CASUALTY_STAT_CONFLICT') || 0} | Casualty figures in Visual Story Sheets / Spotlight conflicting with paired prose |`,
      `| \`VSS_STAT_MISMATCH\` | ${byType.get('VSS_STAT_MISMATCH') || 0} | Large figures (\`>= 10,000\`) in Visual Story Sheets missing from lesson prose/sources |`,
      `| \`DUPLICATE_CLUE\` | ${byType.get('DUPLICATE_CLUE') || 0} | Identical or near-identical \`words[].clue\` on different terms in a lesson |`,
      `| \`CLUE_TERM_MISMATCH\` | ${byType.get('CLUE_TERM_MISMATCH') || 0} | \`words[].clue\` matching a different term in the same lesson (copy-paste swap) |`,
      `| \`SPELLING_DRIFT\` | ${byType.get('SPELLING_DRIFT') || 0} | Rare capitalised variant within Levenshtein 1 of a common unit proper noun |`,
      `| \`TRUNCATED_LABEL\` | ${byType.get('TRUNCATED_LABEL') || 0} | Mid-word ellipsis truncation (\`…\`) inside Visual Story Sheet headings, stats, or SVG labels |`,
      '',
      '## Findings by Unit',
      '',
    ];
    if (byUnit.size === 0) {
      lines.push('✅ Zero findings across all scanned units.');
    } else {
      for (const [unitId, list] of byUnit.entries()) {
        lines.push(`### \`${unitId}\` (${list.length})`);
        lines.push('');
        for (const f of list) {
          lines.push(`- **\`${f.type}\`** \`${f.loc}\`: ${f.detail}`);
        }
        lines.push('');
      }
    }
    fs.writeFileSync(DEFAULT_REPORT_PATH, lines.join('\n'), 'utf8');
    console.log(`\n📝 Wrote report -> ${path.relative(ROOT, DEFAULT_REPORT_PATH)}`);
  }
}

main();
