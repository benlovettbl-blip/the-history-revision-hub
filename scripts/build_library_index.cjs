#!/usr/bin/env node
/**
 * Build-time lightweight index for HistoryStep's global "The Library" (/library/) hub.
 * Reads live KS2 & KS3 Literary Companions from data/<unitId>.json, editorial metadata,
 * and canonical /reading/<slug>/ routes from src/data/seo_routes.js.
 *
 * Output: public/data/library_index.json (~66-80 KB raw / ~14-18 KB gzipped)
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_PATH = path.join(PUBLIC_DIR, 'data', 'library_index.json');

const ERA_DEFS = [
  { id: 'ancient', label: 'Prehistory & Ancient Worlds', range: 'c. 8000 BC – AD 410', order: 1 },
  { id: 'medieval', label: 'Medieval Britain & Connected Worlds', range: 'AD 410 – 1485', order: 2 },
  { id: 'early_modern', label: 'Early Modern, Empire & Revolution', range: '1485 – 1901', order: 3 },
  { id: 'modern', label: 'The Modern World (20th Century)', range: '1901 – Present', order: 4 },
];

const UNIT_META = {
  ks2_stone_to_iron_age: { era: 'ancient', sort: 10, shortTitle: 'Stone Age to Iron Age', year: 'KS2 · Y3–4', dates: 'c. 8000 BC – AD 43' },
  ks2_ancient_egypt: { era: 'ancient', sort: 20, shortTitle: 'Ancient Egypt', year: 'KS2 · Y3–4', dates: 'c. 3100 – 30 BC' },
  ks2_ancient_greece: { era: 'ancient', sort: 30, shortTitle: 'Ancient Greece', year: 'KS2 · Y4–6', dates: 'c. 800 – 146 BC' },
  ks2_romans: { era: 'ancient', sort: 40, shortTitle: 'The Romans in Britain', year: 'KS2 · Y3–4', dates: 'AD 43 – 410' },
  ks2_maya_civilisation: { era: 'medieval', sort: 110, shortTitle: 'The Maya Civilisation', year: 'KS2 · Y4–6', dates: 'c. AD 250 – 900' },
  ks2_anglo_saxons_vikings: { era: 'medieval', sort: 120, shortTitle: 'Anglo-Saxons & Vikings', year: 'KS2 · Y4–6', dates: 'AD 410 – 1066' },
  ks2_early_islamic_baghdad: { era: 'medieval', sort: 130, shortTitle: 'Early Islamic Baghdad', year: 'KS2 · Y4–6', dates: 'AD 762 – 1258' },
  ks2_kingdom_of_benin: { era: 'medieval', sort: 140, shortTitle: 'Kingdom of Benin', year: 'KS2 · Y4–6', dates: 'c. AD 900 – 1897' },
  pre_1066_britain: { era: 'ancient', sort: 95, shortTitle: 'Before 1066: Early Britain', year: 'KS3 · Y7', dates: 'c. 400 BC – Jan 1066' },
  medieval_england: { era: 'medieval', sort: 150, shortTitle: 'Medieval England', year: 'KS3 · Y7', dates: '1066 – 1485' },
  medieval_lives_and_wars: { era: 'medieval', sort: 152, shortTitle: 'Medieval Lives, Faith & Wars', year: 'KS3 · Y7', dates: '1100 – 1485' },
  ks3_migration_britain: { era: 'medieval', sort: 155, shortTitle: 'Migration to Britain', year: 'KS3 · Y7', dates: 'c. AD 43 – 1905' },
  medieval_world_connected: { era: 'medieval', sort: 160, shortTitle: 'A Connected Medieval World', year: 'KS3 · Y8', dates: 'c. 1000 – 1500' },
  monarchy_religion_power: { era: 'early_modern', sort: 210, shortTitle: 'Monarchy, Religion & Power', year: 'KS3 · Y8', dates: '1509 – 1689' },
  stuarts_civil_war: { era: 'early_modern', sort: 215, shortTitle: 'Stuarts, Civil War & 1689', year: 'KS3 · Y8', dates: '1603 – 1689' },
  early_modern_empires: { era: 'early_modern', sort: 217, shortTitle: 'Gunpowder & Oceanic Empires', year: 'KS3 · Y8', dates: 'c. 1450 – 1750' },
  first_british_empire: { era: 'early_modern', sort: 220, shortTitle: 'First British Empire', year: 'KS3 · Y8', dates: '1607 – 1807' },
  age_of_revolutions: { era: 'early_modern', sort: 230, shortTitle: 'Age of Revolutions', year: 'KS3 · Y8', dates: '1776 – 1848' },
  industrialisation_and_empire: { era: 'early_modern', sort: 240, shortTitle: 'Industrialisation & Empire', year: 'KS3 · Y8', dates: '1750 – 1900' },
  ks2_victorian_britain: { era: 'early_modern', sort: 250, shortTitle: 'Victorian Britain', year: 'KS2 · Y4–6', dates: '1837 – 1901' },
  second_british_empire: { era: 'early_modern', sort: 260, shortTitle: 'Second British Empire', year: 'KS3 · Y8', dates: '1815 – 1947' },
  australia: { era: 'early_modern', sort: 270, shortTitle: 'Australia & First Nations', year: 'KS3 · Y8', dates: '1770 – 1992' },
  water_and_sanitation: { era: 'early_modern', sort: 280, shortTitle: 'Water & Health Through Time', year: 'KS3 · Y7', dates: 'c. 100 BC – 2000' },
  ks2_crime_and_punishment: { era: 'early_modern', sort: 290, shortTitle: 'Crime & Punishment', year: 'KS2 · Y4–6', dates: '1066 – Present' },
  ks2_local_history_detective: { era: 'early_modern', sort: 295, shortTitle: 'Local History Detective', year: 'KS2 · Y4–6', dates: 'Thematic' },
  ks3_local_history_detective: { era: 'early_modern', sort: 296, shortTitle: 'Local History Toolkit', year: 'KS3 · Y7–9', dates: 'AD 43 – Present' },
  great_war: { era: 'modern', sort: 310, shortTitle: 'The Great War (1914–16)', year: 'KS3 · Y9', dates: '1914 – 1916' },
  great_war_part2: { era: 'modern', sort: 320, shortTitle: 'The Great War (1916–18)', year: 'KS3 · Y9', dates: '1916 – 1918' },
  russia_china_revolutions: { era: 'modern', sort: 325, shortTitle: 'Russia & China Revolutions', year: 'KS3 · Y9', dates: '1900 – 1976' },
  interwar_ww2: { era: 'modern', sort: 330, shortTitle: 'Interwar & World War II', year: 'KS3 · Y9', dates: '1919 – 1945' },
  ks2_ww2: { era: 'modern', sort: 340, shortTitle: 'World War II & Home Front', year: 'KS2 · Y5–6', dates: '1939 – 1945' },
  the_shoah: { era: 'modern', sort: 350, shortTitle: 'The Shoah (Holocaust)', year: 'KS3 · Y9', dates: '1933 – 1945' },
  cold_war: { era: 'modern', sort: 360, shortTitle: 'The Cold War', year: 'KS3 · Y9', dates: '1945 – 1991' },
  post_war_britain: { era: 'modern', sort: 370, shortTitle: 'Post-War Britain', year: 'KS3 · Y9', dates: '1945 – 1990s' },
  us_civil_rights: { era: 'modern', sort: 380, shortTitle: 'US Civil Rights Movement', year: 'KS3 · Y9', dates: '1954 – 1968' },
};

const MODE_LABELS = {
  storied_micro_history: { id: 'story', label: 'True Story' },
  verbatim_literature: { id: 'literature', label: 'Literature & Verse' },
  intimate_eyewitness: { id: 'eyewitness', label: 'Eyewitness' },
  adapted_primary: { id: 'eyewitness', label: 'Eyewitness' },
  verbatim_primary: { id: 'eyewitness', label: 'Eyewitness' },
  scholarly_summary: { id: 'literature', label: 'Historian View' },
};

function publicFileExists(webPath) {
  if (!webPath || typeof webPath !== 'string') return false;
  if (/^https?:\/\//i.test(webPath)) return true;
  const rel = webPath.replace(/^\/+/, '').split('?')[0];
  return fs.existsSync(path.join(PUBLIC_DIR, rel));
}

function parseYearCandidate(text) {
  if (!text) return null;
  const s = String(text);

  // BC dates first (e.g. "1200 BC", "c. 3100 BC", "43 BCE")
  const bcMatch = s.match(/\b(\d{3,4})\s*BCE?\b/i);
  if (bcMatch) {
    const yr = parseInt(bcMatch[1], 10);
    return { label: `${yr} BC`, sortYear: -yr };
  }

  // Range like "1085–1086" -> pick the event end year (1086) for Domesday, start year otherwise if long range
  const rangeMatch = s.match(/\b(1[0-9]{3}|20[0-2][0-9]|[4-9][0-9]{2})\s*[–-]\s*(1[0-9]{3}|20[0-2][0-9]|[4-9][0-9]{2})\b/);
  if (rangeMatch) {
    const start = parseInt(rangeMatch[1], 10);
    const end = parseInt(rangeMatch[2], 10);
    const pick = end - start <= 2 ? end : start;
    return { label: String(pick), sortYear: pick };
  }

  // Exact AD year (e.g. "1066", "1170", "1955", "AD 762")
  const adExplicit = s.match(/\bAD\s*(\d{2,4})\b/i);
  if (adExplicit) {
    const yr = parseInt(adExplicit[1], 10);
    return { label: `AD ${yr}`, sortYear: yr };
  }

  const fourDigit = s.match(/\b(1[0-9]{3}|20[0-2][0-9]|[5-9][0-9]{2})\b/);
  if (fourDigit) {
    const yr = parseInt(fourDigit[1], 10);
    return { label: String(yr), sortYear: yr };
  }

  return null;
}

function extractStoryDate(story, stEd, unitDates) {
  // Priority: editorial coverSpeaker (e.g. "Edward Grim · 1170", "Domesday Survey · 1086"),
  // then story author_context, extract opening, book_title, source_type_label, then unit dates.
  const candidates = [
    stEd?.coverSpeaker,
    stEd?.printCredit,
    story?.author_context,
    story?.book_title,
    story?.source_type_label,
    unitDates,
  ];
  for (const c of candidates) {
    const parsed = parseYearCandidate(c);
    if (parsed) return parsed;
  }
  return { label: String(unitDates || '').split(/[–-]/)[0].trim() || 'Archive', sortYear: 0 };
}

(async () => {
  const seoMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'seo_routes.js')).href);
  const { SEO_UNIT_ROUTES, UNIT_TO_ROUTE, getReadingSeoSlugList } = seoMod;

  const dbIdx = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'data', 'database_index.json'), 'utf8'));
  const editorial = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'literary_companion_editorial.json'), 'utf8'));

  // Build deterministic reading slug map matching src/data/seo_routes.js exactly
  const globalUsedSlugs = new Set();
  const orderedUnitIds = [
    ...SEO_UNIT_ROUTES.map((r) => r.unitId),
    ...Object.keys(dbIdx).filter((k) => !(UNIT_TO_ROUTE && UNIT_TO_ROUTE.has(k))),
  ];
  const slugMapByUnit = new Map();
  for (const uid of orderedUnitIds) {
    const jp = path.join(ROOT, 'data', `${uid}.json`);
    if (!fs.existsSync(jp)) continue;
    const raw = JSON.parse(fs.readFileSync(jp, 'utf8'));
    const gr = Array.isArray(raw.guided_reading) ? raw.guided_reading : [];
    if (!gr.length) continue;
    slugMapByUnit.set(uid, {
      slugs: getReadingSeoSlugList(gr, uid, globalUsedSlugs),
      raw,
    });
  }

  const units = [];
  const stories = [];
  const missingImages = [];

  for (const [id, { slugs, raw }] of slugMapByUnit.entries()) {
    const gr = Array.isArray(raw.guided_reading) ? raw.guided_reading : [];
    if (!gr.length) continue;
    const entry = dbIdx[id] || {};
    const d = entry.data || {};
    const ed = editorial[id] || {};
    const meta = UNIT_META[id] || {
      era: 'modern',
      sort: 999,
      shortTitle: d.title || id,
      year: id.startsWith('ks2_') ? 'KS2' : 'KS3',
      dates: '',
    };
    const ks = id.startsWith('ks2_') ? 'KS2' : 'KS3';

    const preferredCover = d.cover_image || gr[0]?.cover_image || '';
    const fallbackCover =
      gr.find((x) => publicFileExists(x.cover_image))?.cover_image || '';
    const unitCover = publicFileExists(preferredCover) ? preferredCover : fallbackCover;
    if (!unitCover) {
      missingImages.push(`unit:${id} (${preferredCover})`);
    }

    const voiceLabelsSet = new Set();
    const voiceIdsSet = new Set();

    gr.forEach((s, arrIdx) => {
      const lessonIndex = typeof s.lesson_index === 'number' ? s.lesson_index : arrIdx;
      const modeInfo = MODE_LABELS[s.literary_mode || s.provenance_tier] || {
        id: 'story',
        label: 'True Story',
      };
      voiceLabelsSet.add(modeInfo.label);
      voiceIdsSet.add(modeInfo.id);

      const words = String(s.extract || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean).length;
      const estMins = Math.max(1, Math.round(words / 130));
      const stEd = Array.isArray(ed.stories) ? ed.stories[lessonIndex] || {} : {};
      const dateInfo = extractStoryDate(s, stEd, meta.dates);
      const imgPath = publicFileExists(s.cover_image) ? s.cover_image : unitCover;
      if (!imgPath) {
        missingImages.push(`story:${id}[${lessonIndex}] (${s.cover_image})`);
      }

      const slug = slugs[arrIdx] || slugs[lessonIndex] || '';
      const cleanPath = slug ? `/reading/${slug}/` : `/?view=reading&unit=${id}&lesson=${lessonIndex + 1}`;

      stories.push({
        u: id,
        ut: meta.shortTitle,
        ks,
        yr: meta.year,
        era: meta.era,
        us: meta.sort,
        li: lessonIndex,
        t: String(s.book_title || '').trim(),
        a: String(s.author || '').trim(),
        p: String(stEd.sceneLead || stEd.teaser || s.author_context || '').trim(),
        dl: dateInfo.label,
        sy: dateInfo.sortYear,
        v: modeInfo.id,
        vl: modeInfo.label,
        m: estMins,
        img: imgPath,
        slug,
        cp: cleanPath,
        aud: String(s.studio_audio || s.audio_file || '').trim(),
      });
    });

    units.push({
      id,
      st: meta.shortTitle,
      ks,
      yr: meta.year,
      era: meta.era,
      sort: meta.sort,
      dates: meta.dates,
      n: gr.length,
      v: Array.from(voiceIdsSet),
      vl: Array.from(voiceLabelsSet),
      hook: String(ed.coverHook || ed.eraSceneSetter || d.enquiry || '').trim(),
      img: unitCover,
      pos: d.cover_image_position || ed.coverFocalPos || 'center 35%',
      pal: ed.coverStyle || 'atlas_teal',
      pdf: `/pdfs/${id}_literary_companion.pdf`,
      html: `/units/${id}/literary_companion.html`,
    });
  }

  if (missingImages.length > 0) {
    console.error('Missing Library cover images:', missingImages);
    process.exit(1);
  }

  units.sort((a, b) => a.sort - b.sort);
  stories.sort((a, b) => a.us - b.us || a.li - b.li);

  const payload = {
    generatedAt: new Date().toISOString().slice(0, 10),
    eras: ERA_DEFS,
    units,
    stories,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload), 'utf8');
  const sizeKb = (Buffer.byteLength(JSON.stringify(payload), 'utf8') / 1024).toFixed(1);
  console.log(
    `[build_library_index] Built public/data/library_index.json: ${units.length} units, ${stories.length} stories, ${sizeKb} KB (0 missing images).`,
  );
})().catch((err) => {
  console.error('[build_library_index] Failed:', err);
  process.exit(1);
});
