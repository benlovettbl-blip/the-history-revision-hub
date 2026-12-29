#!/usr/bin/env node
/**
 * Build Cross-Archive Multimodal Explorer & Missing-Voices Index
 *
 * Strictly fences out all KS2 Primary units (`ks2_*`), classifies all KS3 & GCSE
 * primary sources by "Who Spoke?" voice category, generates 768-dim multimodal
 * embeddings via `gemini-embedding-2` (text + archival image), caches embeddings
 * by SHA-256 in `scripts/.cross_archive_embeddings_cache.json`, and compiles the
 * compact runtime index `public/data/cross_archive_index.json`.
 *
 * Usage:
 *   node scripts/build_cross_archive_index.mjs
 *   node scripts/build_cross_archive_index.mjs --dry-run   (voice stats only, $0.00 API)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DB_INDEX_PATH = path.join(PUBLIC_DIR, 'data', 'database_index.json');
const CACHE_PATH = path.join(ROOT, 'scripts', '.cross_archive_embeddings_cache.json');
const OUT_PATH = path.join(PUBLIC_DIR, 'data', 'cross_archive_index.json');

const DRY_RUN = process.argv.includes('--dry-run');
const IF_KEY = process.argv.includes('--if-key');
const REUSE_CACHE = process.argv.includes('--reuse-cache');
const EMBED_MODEL = 'gemini-embedding-2';
const EMBED_DIMS = 768;
const CONCURRENCY = 6;

function resolveApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (m) return m[1].trim();
    }
  }
  return null;
}

function stripHtml(str = '') {
  return String(str || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(str, maxLen = 220) {
  const clean = stripHtml(str);
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}…`;
}

function extractSourceText(source) {
  if (!source) return '';
  const direct = source.text || source.content || source.quote || source.extract || source.excerpt || '';
  if (direct) return stripHtml(direct);
  if (source.perspective_pair && typeof source.perspective_pair === 'object') {
    const parts = [source.perspective_pair.side_a, source.perspective_pair.side_b]
      .filter(Boolean)
      .map((side) => {
        const body = stripHtml(side.text || side.quote || side.content || '');
        if (!body) return '';
        const label = stripHtml(side.actor_badge || side.title || '');
        return label ? `${label}: ${body}` : body;
      })
      .filter(Boolean);
    if (parts.length > 0) return parts.join(' | ');
  }
  return '';
}

function extractSourceImage(source) {
  if (!source) return '';
  return source.image || source.src || source.image_url || source.obverse_image || '';
}

// ---------------------------------------------------------------------------
// 1. Missing-Voices ("Who Spoke?") Classifier
// ---------------------------------------------------------------------------
export const VOICE_TAXONOMY = {
  government_law: {
    label: 'Government & Law',
    short: 'Law / State',
    group: 'authority',
    color: '#1e3a8a',
    bg: '#dbeafe',
    icon: 'fa-scale-balanced',
    desc: 'Acts of Parliament, decrees, treaties, charters, police directives, and court statutes.',
  },
  official_elite: {
    label: 'Official & Elite',
    short: 'Official / Elite',
    group: 'authority',
    color: '#4338ca',
    bg: '#e0e7ff',
    icon: 'fa-crown',
    desc: 'Monarchs, ministers, generals, ambassadors, bishops, doctors, and official inquiries.',
  },
  propaganda_satire: {
    label: 'Propaganda & Satire',
    short: 'Poster / Cartoon',
    group: 'media_visual',
    color: '#9a3412',
    bg: '#ffedd5',
    icon: 'fa-bullhorn',
    desc: 'Posters, political cartoons, campaign broadsides, front pages, and state emblems.',
  },
  map_data: {
    label: 'Maps, Charts & Objects',
    short: 'Map / Artefact',
    group: 'media_visual',
    color: '#0f766e',
    bg: '#ccfbf1',
    icon: 'fa-map-location-dot',
    desc: 'Maps, statistical tables, Bills of Mortality, scientific diagrams, and physical artefacts.',
  },
  ordinary_eyewitness: {
    label: 'Ordinary & Eyewitness',
    short: 'Eyewitness / Diary',
    group: 'from_below',
    color: '#047857',
    bg: '#d1fae5',
    icon: 'fa-feather-pointed',
    desc: 'Personal diaries, memoirs, family letters, survivors, workers, nurses, soldiers, and refugees.',
  },
  dissent_resistance: {
    label: 'Dissent & Resistance',
    short: 'Protest / Petition',
    group: 'from_below',
    color: '#9f1239',
    bg: '#ffe4e6',
    icon: 'fa-hand-fist',
    desc: 'Petitions, underground leaflets, protest ballads, abolitionist testimonies, and opposition speeches.',
  },
};

function classifyVoice(source, unitId) {
  const title = stripHtml(source.title || '');
  const caption = stripHtml(source.caption || '');
  const provenance = stripHtml(source.provenance || source.attribution || source.citation || '');
  const text = extractSourceText(source).slice(0, 500);
  const type = String(source.type || '').toLowerCase();
  const img = String(extractSourceImage(source)).toLowerCase();

  const headerText = `${title} ${caption} ${provenance}`.toLowerCase();
  const fullText = `${headerText} ${text.toLowerCase()}`;

  // 1. Dissent & Resistance (check first so underground leaflets/petitions aren't swallowed by 'law'/'police')
  if (
    /\b(underground|leaflet|tarnschrift|sopade|white rose|petition|protest|boycott|strike|rebel manifesto|proclamation of freedom|abolitionist|anti-slavery|anti-vaccination|panther|vigilance committee|captain swing|ned ludd|chartist|suffragette|day of mourning|confessing church|barmen|opposing the enabling|otto wels|bonhoeffer|edelweiss|swing youth|unlu|bayan|protest ballad|tolpuddle|george loveless|samuel sharpe|toussaint|queen nanny|maroon|lobengula|minavavana|cugoano|edward said|e\. p\. thompson|protest and survive|complaint on the evils|pamphlet)\b/i.test(
      headerText,
    )
  ) {
    return 'dissent_resistance';
  }

  // 2. Ordinary & Eyewitness (diaries, memoirs, refugees, survivors, enslaved people, nurses, workers)
  if (
    /\b(diary|memoir|recollection|eyewitness|testimony|survivor|refugee|immigrant|migrant|displaced|letter from|writes to|widow|tailor|weaver|handloom|labourer|worker|factory child|child labour|shoppers|soldier|stretcher bearer|ambulance driver|surgical sister|nurse|mary seacole|mary prince|olaudah equiano|boston king|phillis wheatley|james williams|victor klemperer|david graber|oneg shabbat|roza robota|elie wiesel|primo levi|samuel pepys|melita maschmann|william l\. shirer|alice rühle|household healer|domestic recipe|edith smith|boccaccio|esther gitlin|child smuggler|living conditions|pithiviers|khan yunis|kindertransport)\b/i.test(
      headerText,
    )
  ) {
    return 'ordinary_eyewitness';
  }

  // 3. Propaganda & Satire (cartoons, posters, Punch, Gillray, broadsides, emblems, newspapers)
  if (
    /\b(cartoon|punch|gillray|cruikshank|illingworth|david low|partridge|satir|poster|placard|broadside|front page|newspaper|al-ahram|völkischer beobachter|emblem|propaganda|campaign|election poster|comic|engraving of.*baiting|woodcut of an armed|sturdy beggar|white feather|protect and survive|volksempfänger|entartete musik|degenerate music|dolchstoß|stab in the back|king cholera|father thames)\b/i.test(
      headerText,
    ) ||
    /cartoon|poster|punch|gillray|satire/.test(img)
  ) {
    return 'propaganda_satire';
  }

  // 4. Maps, Charts & Objects (maps, statistical tables, artefacts, diagrams, photos of objects/places)
  if (
    type === 'map' ||
    /\b(reference map|spot map|relief map|campaign map|cartograph|sea chart|world map|route map|distribution|population|table ix|statistical|statistics|election return|bill of mortality|coxcomb|diagram|classification chart|blueprint|plan of|waterworks plan|astrolabe|hornbook|shackles|medallion|token|medal|rupee|banknote|bond certificate|badge|syringe|pipe|strigil|mosaic|petri dish|flask|scanner|microscop|plate of|galleon|maxim machine gun|gas van|armband|milk can|bunker|ballot box|cipher|stowage plan|anatomy|fabrica|vein man|zodiac man|uroscopy|trench foot|aerial photograph|reconnaissance|u-2 spy|sewer|cutaway)\b/i.test(
      headerText,
    ) ||
    /map|chart|diagram|atlas/.test(img)
  ) {
    return 'map_data';
  }

  // 5. Government & Law (decrees, acts, statutes, treaties, charters, warrants, police/SS orders)
  if (
    /\b(act of|public health act|factory act|reform act|navigation act|calico act|poor law|statute|decree|emergency decree|law against|law for|law on|law establishing|nuremberg laws|citizenship law|enabling act|proclamation|royal charter|charter|treaty|accord|resolution|protocol|ordinance|warrant|constitution|privy council|parliamentary subsidy|standing orders|directive|schnellbrief|kommissar|commissar order|heydrich|gestapo|sd intelligence|police report|police president|court leet|assize|tribunal|judicial|mansfield|indictment|verdict|nsc-68|truman doctrine|balfour declaration|white paper|sykes-picot|mcmahon|plo charter|un security council|lord mayor.*orders|armistice|oath)\b/i.test(
      headerText,
    )
  ) {
    return 'government_law';
  }

  // 6. Official & Elite (monarchs, ministers, generals, doctors, bishops, speeches, portraits, paintings, inquiries)
  if (
    type === 'portrait' ||
    /\b(queen|king|emperor|tsar|kaiser|president|prime minister|chancellor|minister|secretary|ambassador|governor|duke|earl|lord|sir |bishop|pope|archbishop|general|admiral|commander|officer|surgeon|physician|doctor|dr\.|professor|royal society|royal college|parliament|house of commons|house of lords|reichstag|knesset|speech|address|dispatch|memorand|minute|report|inquiry|committee|portrait|painting|watercolour|watercolor|engraving|woodcut|coronation|cabinet|summit|conference|cecil|walsingham|hitler|goebbels|himmler|stalin|truman|churchill|kennedy|gorbachev|nasser|sadat|rabin|arafat|meir|sharon|kissinger|chadwick|jenner|lister|pasteur|koch|fleming|florey|harvey|vesalius|sydenham|galen|hippocrates|bevan|beveridge|nightingale|catlin|john white)\b/i.test(
      fullText,
    )
  ) {
    return 'official_elite';
  }

  // Fallback by media type
  if (source.image) return 'map_data';
  return 'official_elite';
}

// ---------------------------------------------------------------------------
// 2. Plain-English Theme Tagger, Medium Classifier & Chronological Extractor
// ---------------------------------------------------------------------------
const UNIT_TIMESCALE_META = {
  age_of_revolutions: { study_type: 'ks3_enquiry', start: 1789, end: 1928, span: 139 },
  american_west: { study_type: 'period', start: 1835, end: 1895, span: 60 },
  spain_new_world: { study_type: 'period', start: 1490, end: 1555, span: 65 },
  british_america: { study_type: 'period', start: 1713, end: 1783, span: 70 },
  anglo_saxon_norman: { study_type: 'depth', start: 1060, end: 1088, span: 28 },
  aqa_america_opportunity: { study_type: 'period', start: 1920, end: 1973, span: 53 },
  aqa_cold_war: { study_type: 'depth', start: 1945, end: 1972, span: 27 },
  aqa_conflict_asia: { study_type: 'depth', start: 1950, end: 1975, span: 25 },
  aqa_conflict_ww1: { study_type: 'depth', start: 1894, end: 1918, span: 24 },
  aqa_conflict_interwar: { study_type: 'depth', start: 1918, end: 1939, span: 21 },
  aqa_elizabethan_england: { study_type: 'depth', start: 1568, end: 1603, span: 35 },
  aqa_germany: { study_type: 'period', start: 1890, end: 1945, span: 55 },
  aqa_health_people: { study_type: 'thematic', start: 1000, end: 2025, span: 1025 },
  aqa_power_people: { study_type: 'thematic', start: 1170, end: 2015, span: 845 },
  aqa_migration_empires: { study_type: 'thematic', start: 790, end: 2025, span: 1235 },
  aqa_norman_england: { study_type: 'depth', start: 1066, end: 1100, span: 34 },
  australia: { study_type: 'ks3_enquiry', start: 1770, end: 1901, span: 131 },
  cie_20c_core: { study_type: 'period', start: 1919, end: 1989, span: 70 },
  cie_germany: { study_type: 'depth', start: 1918, end: 1945, span: 27 },
  cie_russia: { study_type: 'depth', start: 1905, end: 1941, span: 36 },
  cie_usa: { study_type: 'depth', start: 1919, end: 1941, span: 22 },
  cie_ww1: { study_type: 'depth', start: 1914, end: 1918, span: 4 },
  cme_new: { study_type: 'period', start: 1945, end: 1995, span: 50 },
  cold_war: { study_type: 'ks3_enquiry', start: 1945, end: 1991, span: 46 },
  crime_punishment: { study_type: 'thematic', start: 1000, end: 2025, span: 1025 },
  edexcel_medicine: { study_type: 'thematic', start: 1250, end: 2025, span: 775 },
  eee: { study_type: 'depth', start: 1558, end: 1588, span: 30 },
  first_british_empire: { study_type: 'ks3_enquiry', start: 1600, end: 1838, span: 238 },
  gcse_cold_war: { study_type: 'period', start: 1941, end: 1991, span: 50 },
  great_war: { study_type: 'ks3_enquiry', start: 1871, end: 1914, span: 43 },
  great_war_part2: { study_type: 'ks3_enquiry', start: 1914, end: 1919, span: 5 },
  henry_viii_ministers: { study_type: 'depth', start: 1509, end: 1540, span: 31 },
  igcse_edexcel_cold_war: { study_type: 'depth', start: 1943, end: 1972, span: 29 },
  igcse_edexcel_germany: { study_type: 'depth', start: 1918, end: 1945, span: 27 },
  igcse_edexcel_medicine: { study_type: 'thematic', start: 1848, end: 1948, span: 100 },
  igcse_edexcel_usa: { study_type: 'depth', start: 1918, end: 1941, span: 23 },
  igcse_edexcel_ussr: { study_type: 'depth', start: 1924, end: 1953, span: 29 },
  igcse_edexcel_ww1: { study_type: 'depth', start: 1905, end: 1918, span: 13 },
  industrialisation_and_empire: { study_type: 'ks3_enquiry', start: 1750, end: 1872, span: 122 },
  interwar_ww2: { study_type: 'ks3_enquiry', start: 1919, end: 1945, span: 26 },
  maos_china: { study_type: 'depth', start: 1945, end: 1976, span: 31 },
  medieval_england: { study_type: 'ks3_enquiry', start: 1066, end: 1485, span: 419 },
  medieval_lives_and_wars: { study_type: 'ks3_enquiry', start: 1100, end: 1485, span: 385 },
  pre_1066_britain: { study_type: 'ks3_enquiry', start: -400, end: 1066, span: 1466 },
  ks3_migration_britain: { study_type: 'ks3_enquiry', start: 43, end: 1905, span: 1862 },
  medieval_world_connected: { study_type: 'ks3_enquiry', start: 900, end: 1500, span: 600 },
  migrants_britain: { study_type: 'thematic', start: 800, end: 2025, span: 1225 },
  monarchy_religion_power: { study_type: 'ks3_enquiry', start: 1517, end: 1689, span: 172 },
  stuarts_civil_war: { study_type: 'ks3_enquiry', start: 1603, end: 1689, span: 86 },
  early_modern_empires: { study_type: 'ks3_enquiry', start: 1450, end: 1750, span: 300 },
  ks3_local_history_detective: { study_type: 'ks3_enquiry', start: 43, end: 2023, span: 1980 },
  ocr_alexander: { study_type: 'depth', start: -356, end: -323, span: 33 },
  ocr_cleopatra: { study_type: 'depth', start: -69, end: -30, span: 39 },
  ocr_foundations_of_rome: { study_type: 'thematic', start: -753, end: -440, span: 313 },
  ocr_persian_empire: { study_type: 'period', start: -559, end: -465, span: 94 },
  post_war_britain: { study_type: 'ks3_enquiry', start: 1900, end: 2025, span: 125 },
  richard_and_john: { study_type: 'depth', start: 1189, end: 1216, span: 27 },
  russia_china_revolutions: { study_type: 'ks3_enquiry', start: 1900, end: 1976, span: 76 },
  russia_soviet_union: { study_type: 'depth', start: 1917, end: 1941, span: 24 },
  second_british_empire: { study_type: 'ks3_enquiry', start: 1783, end: 1914, span: 131 },
  the_shoah: { study_type: 'ks3_enquiry', start: 1933, end: 1945, span: 12 },
  us_civil_rights: { study_type: 'ks3_enquiry', start: 1954, end: 1968, span: 14 },
  usa: { study_type: 'depth', start: 1954, end: 1975, span: 21 },
  warfare_british_society: { study_type: 'thematic', start: 1250, end: 2025, span: 775 },
  water_and_sanitation: { study_type: 'thematic', start: 100, end: 2025, span: 1925 },
  weimar_nazi_germany: { study_type: 'depth', start: 1918, end: 1939, span: 21 },
};

function cleanUnitArchiveTitle(raw) {
  return String(raw || '')
    .replace(/^(?:OCR\s+Paper\s+\d+|Paper\s+\d+|KS3|GCSE|AQA|Edexcel)\s*:\s*/i, '')
    .trim();
}

function getEraBucket(yr) {
  if (typeof yr !== 'number' || Number.isNaN(yr)) return 'Historical Era';
  if (yr < 500) return 'Ancient World';
  if (yr <= 1485) return 'Medieval';
  if (yr <= 1749) return 'Early Modern';
  if (yr <= 1913) return 'Industrial & Imperial';
  if (yr <= 1991) return '20th Century';
  return 'Contemporary';
}

function formatYearDisplay(yr, approx = false) {
  if (typeof yr !== 'number' || Number.isNaN(yr)) return '';
  const prefix = approx ? 'c. ' : '';
  if (yr < 0) return `${prefix}${Math.abs(yr)} BCE`;
  return `${prefix}${yr}`;
}

function parseYearFromText(text, unitMeta) {
  if (!text) return null;
  const s = String(text);
  const isAncientUnit = unitMeta && unitMeta.end < 0;

  // 1. Explicit BCE / BC date
  const bceMatch = s.match(/\b(c\.?\s*)?(\d{1,4})\s*(?:BCE|BC)\b/i);
  if (bceMatch) {
    const val = parseInt(bceMatch[2], 10);
    if (val >= 1 && val <= 4000) {
      return { yr: -val, yd: formatYearDisplay(-val, Boolean(bceMatch[1])) };
    }
  }

  // 2. Explicit CE / AD date
  const ceMatch = s.match(/\b(c\.?\s*)?(?:AD\s*)?(\d{2,4})\s*(?:CE|AD)\b/i);
  if (ceMatch) {
    const val = parseInt(ceMatch[2], 10);
    if (val >= 1 && val <= 2026) {
      return { yr: val, yd: formatYearDisplay(val, Boolean(ceMatch[1])) };
    }
  }

  // 3. Decade expression like 1880s or 1560s
  const decadeMatch = s.match(/\b(1\d{2}0|20[0-2]0)s\b/);
  if (decadeMatch && !isAncientUnit) {
    const base = parseInt(decadeMatch[1], 10);
    return { yr: base + 5, yd: `${base}s` };
  }

  // 4. Four-digit or 3-digit year (e.g. 1585, c.1581, 878, 1066)
  const candidates = [];
  const yrRe = /\b(c\.?\s*)?(1\d{3}|20[0-2]\d|[5-9]\d{2})\b/g;
  let m;
  while ((m = yrRe.exec(s)) !== null) {
    const val = parseInt(m[2], 10);
    if (isAncientUnit) continue;
    if (val >= 500 && val <= 2026) {
      let penalty = 0;
      if (unitMeta) {
        if (val < unitMeta.start - 40 || val > unitMeta.end + 40) penalty += 1000;
        if (val >= 1995 && unitMeta.end < 1990) penalty += 5000;
      }
      candidates.push({ yr: val, approx: Boolean(m[1]), penalty, idx: m.index });
    }
  }
  if (candidates.length > 0) {
    candidates.sort((a, b) => a.penalty - b.penalty || a.idx - b.idx);
    const best = candidates[0];
    if (best.penalty < 5000) {
      return { yr: best.yr, yd: formatYearDisplay(best.yr, best.approx) };
    }
  }

  // 5. Century hint (e.g. "16th century")
  const centMatch = s.match(/\b(\d{1,2})(st|nd|rd|th)[\s-]century\b/i);
  if (centMatch && !isAncientUnit) {
    const c = parseInt(centMatch[1], 10);
    if (c >= 6 && c <= 21) {
      const yr = (c - 1) * 100 + 50;
      return { yr, yd: `${c}${centMatch[2].toLowerCase()} c.` };
    }
  }

  return null;
}

function extractYearAndDisplay(source, lessonTitle, unitMeta) {
  const title = stripHtml(source.title || '');
  const dateField = stripHtml(source.date || '');
  const caption = stripHtml(source.caption || '');
  const provenance = stripHtml(source.provenance || source.attribution || source.citation || '');
  const extract = extractSourceText(source).slice(0, 360);

  const found =
    parseYearFromText(`${dateField} ${title}`, unitMeta) ||
    parseYearFromText(`${caption} ${provenance}`, unitMeta) ||
    parseYearFromText(lessonTitle, unitMeta) ||
    parseYearFromText(extract, unitMeta);

  if (found) {
    return { yr: found.yr, yd: found.yd, era: getEraBucket(found.yr) };
  }
  if (unitMeta) {
    const mid = Math.round((unitMeta.start + unitMeta.end) / 2);
    return { yr: mid, yd: formatYearDisplay(mid, true), era: getEraBucket(mid) };
  }
  return { yr: null, yd: '', era: 'Historical Era' };
}

function classifyMedium(source, vc) {
  const title = stripHtml(source.title || '');
  const caption = stripHtml(source.caption || '');
  const provenance = stripHtml(source.provenance || source.attribution || source.citation || '');
  const type = String(source.type || '').toLowerCase();
  const img = String(extractSourceImage(source)).toLowerCase();
  const header = `${title} ${caption} ${provenance} ${type}`.toLowerCase();

  if (/\b(diary|journal|memoir|recollection|autobiography)\b/.test(header)) {
    return { med: 'Diary / Memoir', mc: 'personal_private' };
  }
  if (/\b(letter|correspondence|writes to|postcard)\b/.test(header)) {
    return { med: 'Letter', mc: 'personal_private' };
  }
  if (/\b(petition|grievance|appeal from|complaint on)\b/.test(header)) {
    return { med: 'Petition', mc: 'personal_private' };
  }
  if (/\b(testimony|eyewitness|oral history|interview|survivor|account by|inquiry.*witness|coranderrk)\b/.test(header)) {
    return { med: 'Testimony', mc: 'personal_private' };
  }

  if (type === 'map' || /\b(map|atlas|sea chart|plan of|waterworks plan|stowage plan)\b/.test(header) || /map|atlas/.test(img)) {
    return { med: 'Map', mc: 'visual' };
  }
  if (/\b(cartoon|punch|gillray|cruikshank|illingworth|david low|satir|caricature)\b/.test(header) || /cartoon|punch|satire/.test(img)) {
    return { med: 'Cartoon', mc: 'visual' };
  }
  if (/\b(poster|placard|broadside|billboard)\b/.test(header) || /poster/.test(img)) {
    return { med: 'Poster', mc: 'visual' };
  }
  if (/\b(watercolour|watercolor)\b/.test(header)) {
    return { med: 'Watercolour', mc: 'visual' };
  }
  if (type === 'portrait' || /\b(portrait|miniature)\b/.test(header)) {
    return { med: 'Portrait', mc: 'visual' };
  }
  if (/\b(photograph|photo|daguerreotype|snapshot|aerial view|aerial photograph)\b/.test(header)) {
    return { med: 'Photograph', mc: 'visual' };
  }
  if (/\b(woodcut|engraving|etching|lithograph|print|illustration|manuscript illumination|tapestry|fresco|mosaic)\b/.test(header)) {
    return { med: 'Print / Engraving', mc: 'visual' };
  }
  if (/\b(painting|oil on canvas|canvas|sketch|drawing)\b/.test(header)) {
    return { med: 'Painting', mc: 'visual' };
  }
  if (/\b(table|statistics|statistical|bill of mortality|coxcomb|diagram|chart|graph|election return)\b/.test(header)) {
    return { med: 'Chart / Data', mc: 'visual' };
  }
  if (/\b(coin|medal|medallion|token|banknote|rupee|badge|armband|shackles|pipe|syringe|helmet|statue|bust|relief|inscription|stele|cylinder|tablet|artefact|artifact|object|astrolabe|milk can|bunker)\b/.test(header)) {
    return { med: 'Artefact', mc: 'visual' };
  }

  if (/\b(act of|statute|decree|proclamation|ordinance|law |injunction|charter|treaty|accord|constitution|warrant|resolution|protocol|order|directive|edict)\b/.test(header)) {
    return { med: 'Decree / Law', mc: 'official_public' };
  }
  if (/\b(leaflet|pamphlet|manifesto|flyer|tarnschrift|bayan)\b/.test(header)) {
    return { med: 'Leaflet / Pamphlet', mc: 'official_public' };
  }
  if (/\b(newspaper|front page|gazette|times|al-ahram|observer|press|article)\b/.test(header)) {
    return { med: 'Newspaper', mc: 'official_public' };
  }
  if (/\b(speech|address|sermon|broadcast|oration)\b/.test(header)) {
    return { med: 'Speech', mc: 'official_public' };
  }
  if (/\b(chronicle|annals|histories|herodotus|plutarch|livy|arrian|tacitus|bede|holinshed)\b/.test(header)) {
    return { med: 'Chronicle', mc: 'official_public' };
  }
  if (/\b(report|inquiry|committee|dispatch|memorand|minute|census|survey|register|record)\b/.test(header)) {
    return { med: 'Official Report', mc: 'official_public' };
  }

  if (source.image && vc === 'propaganda_satire') return { med: 'Poster / Print', mc: 'visual' };
  if (source.image && vc === 'map_data') return { med: 'Visual Record', mc: 'visual' };
  if (vc === 'ordinary_eyewitness' || vc === 'dissent_resistance') return { med: 'Written Account', mc: 'personal_private' };
  if (source.image) return { med: 'Archival Image', mc: 'visual' };
  return { med: 'Official Record', mc: 'official_public' };
}

function assignThemes(source, unitId, lessonTitle) {
  const rawBlob = `${unitId} ${lessonTitle} ${stripHtml(source.title)} ${stripHtml(source.caption)} ${extractSourceText(source).slice(0, 400)}`.toLowerCase();
  const healthBlob = rawBlob.replace(/\bmedicine\s+(?:lodge|man|men|bundle|wheel|pipe|dance)\b/g, 'spiritual_ceremony');
  const themes = [];
  if (/cholera|plague|black death|vaccin|smallpox|germ|sewer|sanitat|hospital|penicillin|surgeon|surgery|nhs|\bmedicine\b|health|disease|miasma|humour|cancer|trench foot|\bmedical\b/.test(healthBlob)) {
    themes.push('Public Health & Disease');
  }
  if (/decree|statute|act |parliament|charter|constitution|warrant|police|gestapo|court|trial|law |treaty|monarch|king |queen |dictator|reichstag|enabling|nuremberg|censorship|senate|pharaoh|satrap/.test(rawBlob)) {
    themes.push('State Power & Law');
  }
  if (/protest|resist|rebel|uprising|strike|boycott|petition|leaflet|underground|abolition|maroon|intifada|suffrag|chartist|ludd|swing|tolpuddle|white rose|opposition|sopade|civil rights|sit-in/.test(rawBlob)) {
    themes.push('Resistance & Protest');
  }
  if (/propaganda|poster|cartoon|punch|radio|newspaper|broadside|leaflet|satire|censorship|rally|emblem|speech/.test(rawBlob)) {
    themes.push('Propaganda & Media');
  }
  if (/empire|colon|slave|plantation|india|africa|australia|migrant|refugee|mandate|partition|windrush|kindertransport|virginia|roanoke|east india|scramble|displaced|indigenous|first nations|plains|sioux|lakota|mandan|algonquin|aboriginal|frontier/.test(rawBlob)) {
    themes.push('Empire, Borders & Migration');
  }
  if (/war|battle|trench|armada|invasion|army|soldier|bomb|nuclear|missile|ghetto|camp|liberation|holocaust|shoah|blitz|suez|sinai|beirut|vietnam|korea|legion|phalanx/.test(rawBlob)) {
    themes.push('War & Civilians');
  }
  if (/poor|poverty|vagabond|slum|factory|child labour|unemployment|housing|wage|enclosure|welfare|workhouse|bread|grain|living standard|homestead|cattle/.test(rawBlob)) {
    themes.push('Poverty & Everyday Life');
  }
  if (/science|microscope|dna|x-ray|experiment|printing|royal society|steam|iron|industrial|rail|navigation|astrolabe/.test(rawBlob)) {
    themes.push('Science & Technology');
  }
  if (themes.length === 0) themes.push('Turning Points & Society');
  return themes.slice(0, 3);
}

function getKeyStage(unitId, unitData) {
  const ks = String(unitData.keyStage || unitData.key_stage || '').toUpperCase();
  if (ks === 'KS3' || ks === 'GCSE') return ks;
  const ks3Ids = new Set([
    'pre_1066_britain',
    'medieval_england',
    'monarchy_religion_power',
    'stuarts_civil_war',
    'ks3_local_history_detective',
    'ks3_migration_britain',
    'water_and_sanitation',
    'first_british_empire',
    'second_british_empire',
    'industrialisation_and_empire',
    'australia',
    'great_war',
    'great_war_part2',
    'the_shoah',
    'cold_war',
    'post_war_britain',
  ]);
  return ks3Ids.has(unitId) ? 'KS3' : 'GCSE';
}

function getBoardFamily(unitId) {
  if (unitId === 'edexcel_medicine' || unitId === 'aqa_health_people' || unitId === 'water_and_sanitation') {
    return 'health_medicine';
  }
  if (unitId === 'aqa_power_people' || unitId === 'monarchy_religion_power' || unitId === 'stuarts_civil_war') {
    return 'power_protest';
  }
  if (unitId === 'migrants_britain' || unitId === 'aqa_migration_empires' || unitId === 'ks3_migration_britain' || unitId === 'first_british_empire' || unitId === 'second_british_empire') {
    return 'migration_empire';
  }
  if (unitId === 'weimar_nazi_germany' || unitId === 'aqa_germany') {
    return 'germany_1918_45';
  }
  if (unitId === 'eee' || unitId === 'aqa_elizabethan_england') {
    return 'elizabethan';
  }
  if (unitId === 'anglo_saxon_norman' || unitId === 'aqa_norman_england') {
    return 'norman';
  }
  if (unitId === 'cold_war' || unitId === 'gcse_cold_war' || unitId === 'aqa_cold_war') {
    return 'cold_war';
  }
  if (unitId === 'usa' || unitId === 'aqa_america_opportunity') {
    return 'usa_modern';
  }
  return unitId;
}

function titleTokens(str = '') {
  return new Set(
    String(str)
      .toLowerCase()
      .replace(/^(?:source|reference\s+map|map|diagram)\s+[a-g]\s*[:\-–—]?\s*/i, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'for', 'from', 'with', 'into', 'this', 'that'].includes(w)),
  );
}

function isLikelySameArtifact(a, b) {
  if (a.img && b.img && path.basename(a.img).toLowerCase() === path.basename(b.img).toLowerCase()) {
    return true;
  }
  const ta = titleTokens(a.t);
  const tb = titleTokens(b.t);
  if (ta.size >= 2 && tb.size >= 2) {
    let inter = 0;
    for (const w of ta) if (tb.has(w)) inter++;
    const union = ta.size + tb.size - inter;
    const jaccard = union > 0 ? inter / union : 0;
    const closeYear = a.yr !== null && b.yr !== null ? Math.abs(a.yr - b.yr) <= 3 : true;
    if (jaccard >= 0.72 && closeYear) return true;
  }
  return false;
}

function resolveImageFile(imgPath) {
  if (!imgPath || typeof imgPath !== 'string') return null;
  const clean = imgPath.replace(/^\/+/, '');
  const p1 = path.join(PUBLIC_DIR, clean);
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(ROOT, clean);
  if (fs.existsSync(p2)) return p2;
  return null;
}

async function prepareImageBase64(filePath) {
  try {
    const buf = await sharp(filePath, { failOnError: false })
      .resize({ width: 768, height: 768, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .jpeg({ quality: 80 })
      .toBuffer();
    return buf.toString('base64');
  } catch (err) {
    console.warn(`  [warn] sharp failed on ${filePath}: ${err.message}`);
    return null;
  }
}

async function embedMultimodal(apiKey, textPayload, imageBase64) {
  const parts = [{ text: textPayload }];
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: 'image/jpeg',
        data: imageBase64,
      },
    });
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:embedContent`;
  let attempt = 0;
  while (attempt < 6) {
    attempt++;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          content: { parts },
          outputDimensionality: EMBED_DIMS,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const vals = json?.embedding?.values;
        if (Array.isArray(vals) && vals.length > 0) {
          return vals;
        }
        throw new Error('Empty embedding values returned');
      }

      const errText = await res.text();
      if (res.status === 429 && /monthly spending cap|exceeded its.*cap/i.test(errText)) {
        const capErr = new Error(`Billing cap reached (HTTP 429): ${errText.slice(0, 200)}`);
        capErr.isBillingCap = true;
        throw capErr;
      }
      if (res.status === 429 || res.status >= 500) {
        const waitMs = Math.min(20000, 1200 * Math.pow(2, attempt - 1));
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw new Error(`HTTP ${res.status}: ${errText.slice(0, 300)}`);
    } catch (err) {
      if (err.isBillingCap || attempt >= 6) throw err;
      const waitMs = Math.min(15000, 1000 * attempt);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw new Error('Failed after retries');
}

function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

function normalizeVec(v) {
  let norm = 0;
  for (let i = 0; i < v.length; i++) norm += v[i] * v[i];
  norm = Math.sqrt(norm) || 1;
  return v.map((x) => x / norm);
}

function buildMissingVoiceSummary(counts, total) {
  if (!total) return 'No primary sources indexed yet.';
  const authority = (counts.government_law || 0) + (counts.official_elite || 0);
  const fromBelow = (counts.ordinary_eyewitness || 0) + (counts.dissent_resistance || 0);
  const authPct = Math.round((authority / total) * 100);
  const belowPct = Math.round((fromBelow / total) * 100);

  if (fromBelow === 0) {
    return `Every source here comes from officials, laws, maps, or published media — ordinary people's own diaries, letters, or petitions are completely missing.`;
  }
  if (authPct >= 65 && belowPct <= 20) {
    return `Heavy top-down balance: ${authPct}% of sources come from governments, laws, or elites, while only ${belowPct}% come directly from ordinary eyewitnesses or dissenters.`;
  }
  if (belowPct >= 35) {
    return `Strong multi-perspective mix: ${belowPct}% of sources foreground ordinary eyewitnesses, petitions, or resistance voices alongside official records (${authPct}%).`;
  }
  return `Mixed archive: ${authPct}% official or elite sources, ${belowPct}% ordinary or resistance voices, and ${Math.max(0, 100 - authPct - belowPct)}% maps, charts, cartoons, or artefacts.`;
}

async function main() {
  const apiKey = resolveApiKey();
  if (!DRY_RUN && !REUSE_CACHE && !apiKey && !IF_KEY) {
    console.error('ERROR: GEMINI_API_KEY not found in .env.local or environment.');
    process.exit(1);
  }

  const dbIdx = JSON.parse(fs.readFileSync(DB_INDEX_PATH, 'utf8'));
  const unitIds = Object.keys(dbIdx).filter((u) => !u.startsWith('ks2_'));

  console.log(`\n📚 Cross-Archive Indexer — Scanning ${unitIds.length} KS3 & GCSE units (KS2 strictly excluded)...`);

  const records = [];
  const unitSummaries = {};
  const lessonVoiceStats = {};

  for (const unitId of unitIds) {
    const filePath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(filePath)) continue;
    const unitData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (unitData.is_ks2 || String(unitData.keyStage || '').toUpperCase() === 'KS2') continue;

    const unitTitle = stripHtml(unitData.title || unitData.unit_title || unitId);
    const cleanTitle = cleanUnitArchiveTitle(unitTitle);
    const keyStage = getKeyStage(unitId, unitData);
    const tsMeta = UNIT_TIMESCALE_META[unitId] || {
      study_type: keyStage === 'KS3' ? 'ks3_enquiry' : 'period',
      start: 1700,
      end: 1950,
      span: 100,
    };
    const unitCounts = {
      government_law: 0,
      official_elite: 0,
      propaganda_satire: 0,
      map_data: 0,
      ordinary_eyewitness: 0,
      dissent_resistance: 0,
    };
    let unitTotal = 0;

    (unitData.lessons || []).forEach((lesson, lessonIdx) => {
      const lessonId = lesson.id || `lesson_${lessonIdx + 1}`;
      const lessonTitle = stripHtml(lesson.title || `Lesson ${lessonIdx + 1}`);
      const lCounts = {
        government_law: 0,
        official_elite: 0,
        propaganda_satire: 0,
        map_data: 0,
        ordinary_eyewitness: 0,
        dissent_resistance: 0,
      };
      const sources = lesson.sources || [];

      sources.forEach((src, srcIdx) => {
        const rawLetter = String(src.letter || '').trim().replace(/^(?:source|map|diagram)\s+/i, '');
        const letter = (rawLetter || String.fromCharCode(65 + srcIdx)).trim().toUpperCase().slice(0, 1);
        const uid = `${unitId}::${lessonIdx}::${letter}`;
        const title = stripHtml(src.title || src.caption || `Source ${letter}`);
        const caption = stripHtml(src.caption || '');
        const extract = extractSourceText(src);
        const context = stripHtml(src.source_context || src.context || src.intro || '');
        const provenance = stripHtml(src.provenance || src.attribution || src.citation || '');
        const imgPath = extractSourceImage(src);
        const resolvedImg = resolveImageFile(imgPath);

        const vc = classifyVoice(src, unitId);
        const vg = VOICE_TAXONOMY[vc].group;
        const themes = assignThemes(src, unitId, lessonTitle);
        const { yr, yd, era } = extractYearAndDisplay(src, lessonTitle, tsMeta);
        const { med, mc } = classifyMedium(src, vc);

        unitCounts[vc]++;
        lCounts[vc]++;
        unitTotal++;

        const snippet = truncateText(extract || caption || context || title, 190);
        const embedText = [
          `Historical Source: ${title}`,
          `Unit: ${unitTitle} (${keyStage}) — Lesson: ${lessonTitle}`,
          `Voice Category: ${VOICE_TAXONOMY[vc].label} | Themes: ${themes.join(', ')}`,
          provenance ? `Provenance: ${provenance.slice(0, 220)}` : '',
          caption ? `Caption: ${caption.slice(0, 320)}` : '',
          extract ? `Extract: ${extract.slice(0, 900)}` : '',
          context ? `Historical Context: ${context.slice(0, 420)}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const hash = crypto
          .createHash('sha256')
          .update(`${EMBED_MODEL}|${EMBED_DIMS}|${embedText}|${resolvedImg ? fs.statSync(resolvedImg).size : 0}`)
          .digest('hex')
          .slice(0, 16);

        records.push({
          uid,
          id: src.id || uid,
          u: unitId,
          ut: cleanTitle,
          ks: keyStage,
          li: lessonIdx,
          lid: lessonId,
          lt: lessonTitle,
          ltr: letter,
          t: title,
          sn: snippet,
          img: imgPath || '',
          vc,
          vg,
          th: themes,
          yr,
          yd,
          era,
          med,
          mc,
          _embedText: embedText,
          _imgFile: resolvedImg,
          _hash: hash,
          _family: getBoardFamily(unitId),
        });
      });

      lessonVoiceStats[`${unitId}::${lessonIdx}`] = {
        total: sources.length,
        counts: lCounts,
        note: buildMissingVoiceSummary(lCounts, sources.length),
      };
    });

    const authTotal = unitCounts.government_law + unitCounts.official_elite;
    const belowTotal = unitCounts.ordinary_eyewitness + unitCounts.dissent_resistance;
    unitSummaries[unitId] = {
      id: unitId,
      title: cleanTitle,
      raw_title: unitTitle,
      ks: keyStage,
      study_type: tsMeta.study_type,
      start: tsMeta.start,
      end: tsMeta.end,
      span: tsMeta.span,
      family: getBoardFamily(unitId),
      total: unitTotal,
      counts: unitCounts,
      auth_pct: unitTotal ? Math.round((authTotal / unitTotal) * 100) : 0,
      below_pct: unitTotal ? Math.round((belowTotal / unitTotal) * 100) : 0,
      note: buildMissingVoiceSummary(unitCounts, unitTotal),
    };
  }

  console.log(`✅ Collected ${records.length} KS3 & GCSE sources (${records.filter((r) => r._imgFile).length} with archival images).`);

  // Print Missing-Voices preview for key units
  console.log('\n📊 Missing-Voices Snapshot:');
  for (const u of ['edexcel_medicine', 'weimar_nazi_germany', 'eee', 'cme_new', 'first_british_empire', 'the_shoah']) {
    if (unitSummaries[u]) {
      const s = unitSummaries[u];
      console.log(`  - ${u} (${s.total} sources): Authority ${s.auth_pct}% | From Below ${s.below_pct}% | ${JSON.stringify(s.counts)}`);
    }
  }

  if (DRY_RUN) {
    console.log('\n[dry-run] Skipping Gemini Embedding 2 calls ($0.00 spent).');
    return;
  }

  // Load cache
  let cache = {};
  if (fs.existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    } catch {
      cache = {};
    }
  }

  const todo = REUSE_CACHE
    ? []
    : records.filter((r) => !cache[r.uid] || cache[r.uid].hash !== r._hash);

  if (REUSE_CACHE) {
    const cachedCount = records.filter((r) => cache[r.uid]?.vec).length;
    console.log(`\n✅ [--reuse-cache] Rebuilding enriched metadata & matches from ${cachedCount}/${records.length} cached embeddings ($0.00).`);
  } else if (todo.length > 0 && !apiKey && IF_KEY) {
    console.log(
      `\nℹ️  GEMINI_API_KEY unavailable — rebuilding Cross-Archive metadata & Missing-Voices stats from ${records.length - todo.length} cached embeddings ($0.00).`,
    );
  } else if (todo.length === 0) {
    console.log(`\n✅ All ${records.length} sources cached — skipping Gemini API calls ($0.00).`);
  } else {
    console.log(`\n🚀 Embedding ${todo.length} new/changed sources via ${EMBED_MODEL} (${records.length - todo.length} cached)...`);

    let completed = 0;
    let imgEmbedded = 0;
    let failed = 0;
    const startTs = Date.now();

    let cursor = 0;
    let billingCapHit = false;
    async function worker() {
      while (cursor < todo.length && !billingCapHit) {
        const idx = cursor++;
        const rec = todo[idx];
        try {
          let imgB64 = null;
          if (rec._imgFile) {
            imgB64 = await prepareImageBase64(rec._imgFile);
            if (imgB64) imgEmbedded++;
          }
          const vec = await embedMultimodal(apiKey, rec._embedText, imgB64);
          cache[rec.uid] = { hash: rec._hash, vec: normalizeVec(vec) };
          completed++;
          if (completed % 50 === 0 || completed === todo.length) {
            const elapsed = ((Date.now() - startTs) / 1000).toFixed(1);
            process.stdout.write(`\r   Progress: ${completed}/${todo.length} (${imgEmbedded} images) — ${elapsed}s elapsed`);
            fs.writeFileSync(CACHE_PATH, JSON.stringify(cache));
          }
        } catch (err) {
          failed++;
          if (err.isBillingCap) {
            if (!billingCapHit) {
              billingCapHit = true;
              console.warn(`\n   [warn] ${err.message} — aborting remaining embeddings and reusing cached vectors.`);
            }
            break;
          }
          console.warn(`\n   [error] ${rec.uid}: ${err.message}`);
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    console.log(`\n✅ Embedding pass complete: ${completed} embedded (${imgEmbedded} with images), ${failed} failed.`);
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache));
  }

  // Compute exact cosine similarity matches across all KS3 & GCSE sources
  console.log('\n🔗 Computing Cross-Archive & Change-Over-Time similarity matches...');
  const vecs = records.map((r) => cache[r.uid]?.vec || null);

  for (let i = 0; i < records.length; i++) {
    const vi = vecs[i];
    if (!vi) {
      records[i].xm = [];
      records[i].sm = [];
      continue;
    }

    const crossCandidates = [];
    const sameUnitCandidates = [];
    const sisterUnitCandidates = [];

    for (let j = 0; j < records.length; j++) {
      if (i === j) continue;
      const vj = vecs[j];
      if (!vj) continue;
      const score = dot(vi, vj);
      if (records[j].u === records[i].u) {
        if (records[j].li !== records[i].li && !isLikelySameArtifact(records[i], records[j])) {
          sameUnitCandidates.push([j, score]);
        }
      } else if (records[j]._family === records[i]._family) {
        // Sister-period unit (e.g. Edexcel vs AQA Elizabethan): enrich Tab 2 (Change Over Time / Within This Era)
        // with non-duplicate complementary sources, while keeping Tab 1 strictly cross-era
        if (!isLikelySameArtifact(records[i], records[j])) {
          sisterUnitCandidates.push([j, score]);
        }
      } else {
        if (isLikelySameArtifact(records[i], records[j])) {
          continue;
        }
        crossCandidates.push([j, score]);
      }
    }

    crossCandidates.sort((a, b) => b[1] - a[1]);
    sameUnitCandidates.sort((a, b) => b[1] - a[1]);
    sisterUnitCandidates.sort((a, b) => b[1] - a[1]);

    // Tab 1 (Across History): strictly cross-family, max 2 from any single target unit
    const chosenCross = [];
    const unitCap = {};
    for (const [j, sc] of crossCandidates) {
      if (chosenCross.length >= 6) break;
      const target = records[j];
      unitCap[target.u] = (unitCap[target.u] || 0) + 1;
      if (unitCap[target.u] > 2) continue;
      chosenCross.push([target.uid, Number(sc.toFixed(3))]);
    }

    // Tab 2 (Within This Era / Change Over Time): up to 3 from home unit + up to 2 complementary sister-unit sources
    const chosenSame = [];
    const usedLessonKeys = new Set();
    for (const [j, sc] of sameUnitCandidates) {
      if (chosenSame.length >= 3) break;
      const target = records[j];
      const lKey = `${target.u}::${target.li}`;
      if (usedLessonKeys.has(lKey) && sameUnitCandidates.length > 4) continue;
      usedLessonKeys.add(lKey);
      chosenSame.push([target.uid, Number(sc.toFixed(3))]);
    }
    let sisterAdded = 0;
    for (const [j, sc] of sisterUnitCandidates) {
      if (chosenSame.length >= 5 || sisterAdded >= 2) break;
      const target = records[j];
      const alreadyDup = chosenSame.some(([uid]) => {
        const prev = records.find((r) => r.uid === uid);
        return prev && isLikelySameArtifact(prev, target);
      });
      if (alreadyDup) continue;
      chosenSame.push([target.uid, Number(sc.toFixed(3))]);
      sisterAdded++;
    }
    if (sisterAdded === 0 && chosenSame.length < 4) {
      for (const [j, sc] of sameUnitCandidates) {
        if (chosenSame.length >= 4) break;
        const target = records[j];
        if (chosenSame.some(([uid]) => uid === target.uid)) continue;
        chosenSame.push([target.uid, Number(sc.toFixed(3))]);
      }
    }

    records[i].xm = chosenCross;
    records[i].sm = chosenSame;
  }

  // Strip internal fields before writing public static file
  const cleanSources = records.map(({ _embedText, _imgFile, _hash, _family, ...pub }) => pub);

  const output = {
    meta: {
      generated_at: new Date().toISOString(),
      model: EMBED_MODEL,
      dimensions: EMBED_DIMS,
      total_units: Object.keys(unitSummaries).length,
      total_sources: cleanSources.length,
      ks2_excluded: true,
    },
    voice_taxonomy: VOICE_TAXONOMY,
    units: unitSummaries,
    lesson_voice_stats: lessonVoiceStats,
    sources: cleanSources,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output));
  const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
  console.log(`\n🎉 Saved ${OUT_PATH} (${kb} KB) — ${cleanSources.length} sources across ${Object.keys(unitSummaries).length} KS3 & GCSE units!`);

  // Print sample real matches for verification
  const byUid = new Map(cleanSources.map((s) => [s.uid, s]));
  for (const sampleUid of [
    'edexcel_medicine::14::B',
    'edexcel_medicine::14::D',
    'weimar_nazi_germany::8::A',
    'weimar_nazi_germany::11::B',
    'eee::9::D',
    'cme_new::11::B',
  ]) {
    const s = byUid.get(sampleUid);
    if (!s) continue;
    console.log(`\n🔎 Sample Matches for [${s.u} L${s.li + 1} ${s.ltr}] ${s.t} (${VOICE_TAXONOMY[s.vc].label}):`);
    for (const [mUid, sc] of s.xm.slice(0, 4)) {
      const m = byUid.get(mUid);
      if (m) console.log(`   -> (${sc}) [${m.u} L${m.li + 1} ${m.ltr}] ${m.t} (${VOICE_TAXONOMY[m.vc].label})`);
    }
  }
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
