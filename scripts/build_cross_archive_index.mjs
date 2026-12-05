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
  const text = stripHtml(source.text || source.content || source.extract || '').slice(0, 500);
  const type = String(source.type || '').toLowerCase();
  const img = String(source.image || source.src || '').toLowerCase();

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

  // 6. Official & Elite (monarchs, ministers, generals, doctors, bishops, speeches, portraits, inquiries)
  if (
    type === 'portrait' ||
    /\b(queen|king|emperor|tsar|kaiser|president|prime minister|chancellor|minister|secretary|ambassador|governor|duke|earl|lord|sir |bishop|pope|archbishop|general|admiral|commander|officer|surgeon|physician|doctor|dr\.|professor|royal society|royal college|parliament|house of commons|house of lords|reichstag|knesset|speech|address|dispatch|memorand|minute|report|inquiry|committee|portrait|coronation|cabinet|summit|conference|cecil|walsingham|hitler|goebbels|himmler|stalin|truman|churchill|kennedy|gorbachev|nasser|sadat|rabin|arafat|meir|sharon|kissinger|chadwick|jenner|lister|pasteur|koch|fleming|florey|harvey|vesalius|sydenham|galen|hippocrates|bevan|beveridge|nightingale)\b/i.test(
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
// 2. Plain-English Theme Tagger (for Research Lab browsing)
// ---------------------------------------------------------------------------
function assignThemes(source, unitId, lessonTitle) {
  const blob = `${unitId} ${lessonTitle} ${stripHtml(source.title)} ${stripHtml(source.caption)} ${stripHtml(source.text || source.content || '').slice(0, 400)}`.toLowerCase();
  const themes = [];
  if (/cholera|plague|black death|vaccin|smallpox|germ|sewer|sanitat|hospital|penicillin|surgeon|surgery|nhs|medicine|health|disease|miasma|humour|cancer|trench foot|medical/.test(blob)) {
    themes.push('Public Health & Disease');
  }
  if (/decree|statute|act |parliament|charter|constitution|warrant|police|gestapo|court|trial|law |treaty|monarch|king |queen |dictator|reichstag|enabling|nuremberg|censorship/.test(blob)) {
    themes.push('State Power & Law');
  }
  if (/protest|resist|rebel|uprising|strike|boycott|petition|leaflet|underground|abolition|maroon|intifada|suffrag|chartist|ludd|swing|tolpuddle|white rose|opposition|sopade/.test(blob)) {
    themes.push('Resistance & Protest');
  }
  if (/propaganda|poster|cartoon|punch|radio|newspaper|broadside|leaflet|satire|censorship|rally|emblem|speech/.test(blob)) {
    themes.push('Propaganda & Media');
  }
  if (/empire|colon|slave|plantation|india|africa|australia|migrant|refugee|mandate|partition|windrush|kindertransport|virginia|roanoke|east india|scramble|displaced/.test(blob)) {
    themes.push('Empire, Borders & Migration');
  }
  if (/war|battle|trench|armada|invasion|army|soldier|bomb|nuclear|missile|ghetto|camp|liberation|holocaust|shoah|blitz|suez|sinai|beirut|vietnam|korea/.test(blob)) {
    themes.push('War & Civilians');
  }
  if (/poor|poverty|vagabond|slum|factory|child labour|unemployment|housing|wage|enclosure|welfare|workhouse|bread|grain|living standard/.test(blob)) {
    themes.push('Poverty & Everyday Life');
  }
  if (/science|microscope|dna|x-ray|experiment|printing|royal society|steam|iron|industrial|rail|navigation|astrolabe/.test(blob)) {
    themes.push('Science & Technology');
  }
  if (themes.length === 0) themes.push('Turning Points & Society');
  return themes.slice(0, 3);
}

function getKeyStage(unitId, unitData) {
  const ks = String(unitData.keyStage || unitData.key_stage || '').toUpperCase();
  if (ks === 'KS3' || ks === 'GCSE') return ks;
  const ks3Ids = new Set([
    'medieval_england',
    'monarchy_religion_power',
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
  if (unitId === 'weimar_nazi_germany' || unitId === 'aqa_germany') {
    return 'germany_1918_45';
  }
  if (unitId === 'eee' || unitId === 'aqa_elizabethan_england') {
    return 'elizabethan';
  }
  if (unitId === 'anglo_saxon_norman' || unitId === 'aqa_norman_england') {
    return 'norman';
  }
  if (unitId === 'cold_war' || unitId === 'gcse_cold_war') {
    return 'cold_war';
  }
  return unitId;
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
      if (res.status === 429 || res.status >= 500) {
        const waitMs = Math.min(20000, 1200 * Math.pow(2, attempt - 1));
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      throw new Error(`HTTP ${res.status}: ${errText.slice(0, 300)}`);
    } catch (err) {
      if (attempt >= 6) throw err;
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
  if (!DRY_RUN && !apiKey && !IF_KEY) {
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
    const keyStage = getKeyStage(unitId, unitData);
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
        const extract = stripHtml(src.text || src.content || src.extract || '');
        const context = stripHtml(src.source_context || src.context || src.intro || '');
        const provenance = stripHtml(src.provenance || src.attribution || src.citation || '');
        const imgPath = src.image || src.src || '';
        const resolvedImg = resolveImageFile(imgPath);

        const vc = classifyVoice(src, unitId);
        const vg = VOICE_TAXONOMY[vc].group;
        const themes = assignThemes(src, unitId, lessonTitle);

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
          ut: unitTitle,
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
      title: unitTitle,
      ks: keyStage,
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

  const todo = records.filter((r) => !cache[r.uid] || cache[r.uid].hash !== r._hash);

  if (todo.length > 0 && !apiKey && IF_KEY) {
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
    async function worker() {
      while (cursor < todo.length) {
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

    for (let j = 0; j < records.length; j++) {
      if (i === j) continue;
      const vj = vecs[j];
      if (!vj) continue;
      const score = dot(vi, vj);
      if (records[j].u === records[i].u) {
        if (records[j].li !== records[i].li) {
          sameUnitCandidates.push([j, score]);
        }
      } else {
        // Avoid trivial exact duplicate image across sibling exam boards (e.g. Edexcel vs AQA)
        if (records[i].img && records[j].img && path.basename(records[i].img) === path.basename(records[j].img)) {
          continue;
        }
        crossCandidates.push([j, score]);
      }
    }

    crossCandidates.sort((a, b) => b[1] - a[1]);
    sameUnitCandidates.sort((a, b) => b[1] - a[1]);

    // Enforce rich cross-era diversity: max 1 from same syllabus family, max 2 from any single target unit
    const chosenCross = [];
    const unitCap = {};
    let sameFamilyUsed = 0;
    for (const [j, sc] of crossCandidates) {
      if (chosenCross.length >= 6) break;
      const target = records[j];
      if (target._family === records[i]._family) {
        if (sameFamilyUsed >= 1) continue;
        sameFamilyUsed++;
      }
      unitCap[target.u] = (unitCap[target.u] || 0) + 1;
      if (unitCap[target.u] > 2) continue;
      chosenCross.push([target.uid, Number(sc.toFixed(3))]);
    }

    const chosenSame = sameUnitCandidates.slice(0, 3).map(([j, sc]) => [records[j].uid, Number(sc.toFixed(3))]);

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
