#!/usr/bin/env node
/**
 * HistoryStep — Profile-Aware Unit Completeness & Wiring Health Check (Read-Only)
 *
 * Strictly read-only inspector across all live units (or a single `<unit_id>`).
 * Respects `.agents/classroom_freeze.json` so units actively being taught are
 * clearly badged FROZEN and never flagged as urgent edit work.
 *
 * Usage:
 *   node scripts/audit_new_unit_completeness.cjs --all
 *   node scripts/audit_new_unit_completeness.cjs <unit_id>
 *   node scripts/audit_new_unit_completeness.cjs <unit_id> --diff-against=<sibling_unit_id>
 *   node scripts/audit_new_unit_completeness.cjs --all --json
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

function readJsonSafe(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return null;
  }
}

async function importEsm(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return {};
  return import(pathToFileURL(full).href);
}

function classifyUnitProfile(unitId, indexEntry) {
  if (unitId.startsWith('ks1_')) return { profile: 'ks1', group: 'KS1 (Years 1–2)', isExam: false };
  if (unitId.startsWith('ks2_')) return { profile: 'ks2', group: 'KS2 (Years 3–6)', isExam: false };
  if (unitId === 'the_shoah') return { profile: 'ks3_shoah', group: 'KS3 (Years 7–9)', isExam: false };
  if (unitId.startsWith('aqa_')) return { profile: 'gcse_aqa', group: 'GCSE — AQA 8145', isExam: true };
  if (unitId.startsWith('ocr_')) return { profile: 'gcse_ocr', group: 'GCSE — OCR J198 Ancient', isExam: true };
  if (unitId.startsWith('cie_')) return { profile: 'igcse_cie', group: 'IGCSE — Cambridge CIE 0470', isExam: true };
  if (unitId.startsWith('igcse_edexcel_')) return { profile: 'igcse_edexcel', group: 'IGCSE — Edexcel 4HI1', isExam: true };
  if (unitId.startsWith('alevel_') || /^ks5|a-?level/i.test(String(indexEntry?.key_stage || ''))) {
    return { profile: 'alevel', group: 'A-Level (KS5)', isExam: true };
  }

  const EDEXCEL_GCSE_IDS = new Set([
    'american_west',
    'spain_new_world',
    'british_america',
    'anglo_saxon_norman',
    'cme_new',
    'crime_punishment',
    'edexcel_medicine',
    'eee',
    'gcse_cold_war',
    'henry_viii_ministers',
    'maos_china',
    'migrants_britain',
    'richard_and_john',
    'russia_soviet_union',
    'usa',
    'warfare_british_society',
    'weimar_nazi_germany',
  ]);
  if (EDEXCEL_GCSE_IDS.has(unitId)) {
    return { profile: 'gcse_edexcel', group: 'GCSE — Edexcel 1HI0', isExam: true };
  }
  return { profile: 'ks3', group: 'KS3 (Years 7–9)', isExam: false };
}

function collectCatalogPdfUrls(catalogEntry) {
  const urls = [];
  function walk(node, keyPath) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${keyPath}[${i}]`));
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string' && /pdfUrl/i.test(k) && v.trim()) {
        urls.push({ field: keyPath ? `${keyPath}.${k}` : k, url: v.trim() });
      } else if (v && typeof v === 'object') {
        walk(v, keyPath ? `${keyPath}.${k}` : k);
      }
    }
  }
  walk(catalogEntry, '');
  return urls;
}

function hasUnitToken(text, unitId) {
  if (!text || !unitId) return false;
  const escaped = unitId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:'${escaped}'|"${escaped}"|\\b${escaped}\\s*:|/${escaped}(?:[/"'\\.]|$))`).test(text);
}

function collectRegistryFilesForDiff() {
  const results = [];
  const skipDirs = new Set([
    'node_modules',
    'dist',
    'temp_backups',
    'archive',
    'audits',
    '.git',
    'pdfs',
    'audio',
    'images',
    'mock_review_index',
    'rapid_recap',
    'quick_story_cinema',
    'source_tours',
    'stage_answers',
    'mindmaps',
    'timelines',
    'spec_trees',
    'ks3_scaffolding',
    'teacher_guidance',
  ]);
  const roots = ['src', 'scripts'];
  function walk(absDir, relDir) {
    if (!fs.existsSync(absDir)) return;
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (skipDirs.has(entry.name)) continue;
      const abs = path.join(absDir, entry.name);
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) {
        // Skip per-unit subfolders containing standalone unit files
        if (rel === 'src/data/museum_v2/units') continue;
        walk(abs, rel);
      } else if (/\.(js|mjs|cjs|json)$/.test(entry.name)) {
        // Skip huge auto-generated dumps or per-unit data files
        if (/^(master_rights_database|r2_.*_sync_manifest)\.json$/.test(entry.name)) continue;
        if (/^(audit_|verify_|test_|e2e_|tmp_|debug_|inspect_|fix_|patch_|migrate_)/.test(entry.name)) continue;
        const stat = fs.statSync(abs);
        if (stat.size > 1_500_000) continue;
        results.push(rel);
      }
    }
  }
  for (const r of roots) walk(path.join(ROOT, r), r);
  return results.sort();
}

async function main() {
  const args = process.argv.slice(2);
  const runAll = args.includes('--all') || args.length === 0;
  const jsonOut = args.includes('--json');
  const diffFlag = args.find((a) => a.startsWith('--diff-against='));
  const diffAgainst = diffFlag ? diffFlag.split('=')[1].trim() : '';
  const targetUnits = args.filter((a) => !a.startsWith('--'));

  // Load Classroom Freeze list
  const freezeDoc = readJsonSafe('.agents/classroom_freeze.json') || { frozen_units: {} };
  const frozenUnits = freezeDoc.frozen_units || {};

  // Discover all live units from units/*/data.js
  const allUnitIds = fs
    .readdirSync(path.join(ROOT, 'units'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'trip_ypres' && exists(`units/${d.name}/data.js`))
    .map((d) => d.name)
    .sort();

  const unitIds = runAll ? allUnitIds : targetUnits;
  if (!unitIds.length) {
    console.error('No unit IDs provided. Use --all or specify <unit_id>.');
    process.exit(1);
  }

  // Load shared indexes & registries (read-only)
  const dbIndex = readJsonSafe('public/data/database_index.json') || {};
  const specRegistry = readJsonSafe('data/specifications/spec_unit_registry.json')?.units || {};
  const mrd = readJsonSafe('scripts/master_rights_database.json') || { units: {} };
  const mrdUnits = mrd.units || {};
  const r2AudioFiles = Object.keys(readJsonSafe('data/r2_audio_sync_manifest.json')?.files || {});
  const r2PdfFiles = new Set(Object.keys(readJsonSafe('data/r2_pdfs_sync_manifest.json')?.files || {}));
  const retrievalManifest = readJsonSafe('scripts/retrieval_companion_manifest.json')?.companions || {};

  const [
    titlesMod,
    seoMod,
    catalogMod,
    synopsesMod,
    sowMod,
    voiceMod,
    vpmMod,
    relicsMod,
    museumBridgesMod,
    stepIntoMod,
    rapidMod,
    mockBankMod,
  ] = await Promise.all([
    importEsm('src/data/unit_titles.js'),
    importEsm('src/data/seo_routes.js'),
    importEsm('src/data/unit_resources_catalog.js'),
    importEsm('src/unit_synopses.js'),
    importEsm('src/scheme_of_work_data.js'),
    importEsm('scripts/studio_voice_registry.mjs'),
    importEsm('src/verified_pdf_manifest.js'),
    importEsm('src/data/unit_relics.js'),
    importEsm('src/data/museum_v2/cross_board_bridges.js'),
    importEsm('src/data/step_into_catalog.js'),
    importEsm('src/rapid_map_player.js'),
    importEsm('src/engine/mock_exam_bank_data.js'),
  ]);

  const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
  const textbookRegUnitIds = new Set(Object.values(TEXTBOOK_UNIT_REGISTRY).map((x) => x.unitId));

  const titleReg = titlesMod.UNIT_TITLE_REGISTRY || {};
  const seoRoutesByUnit = new Set((seoMod.SEO_UNIT_ROUTES || []).map((r) => r.unitId));
  const resourceCatalog = catalogMod.UNIT_RESOURCES_CATALOG || {};
  const synopsesMap = synopsesMod.unitSynopses || {};
  const sowMap = sowMod.SCHEMES_OF_WORK_DATA || {};
  const voiceMap = voiceMod.UNIT_VOICE_ASSIGNMENTS || {};
  const verifiedPdfs = vpmMod.VERIFIED_PDFS || new Set();
  const relicCollections = relicsMod.UNIT_RELIC_COLLECTIONS || {};
  const museumBridges = museumBridgesMod.CROSS_BOARD_MUSEUM_BRIDGES || {};
  const stepIntoCatalog = stepIntoMod.STEP_INTO_CATALOG || [];
  const rapidMapUnits = rapidMod.RAPID_MAP_UNITS || new Set();

  // Build set of unit IDs that have a mock exam bank (eager + lazy loaders in mock_exam_bank_data.js)
  const mockBankUnitIds = new Set(Object.keys(mockBankMod.UNIT_LESSON_MOCK_QUESTIONS || {}));
  const mockBankSource = fs.readFileSync(path.join(ROOT, 'src/engine/mock_exam_bank_data.js'), 'utf8');
  for (const m of mockBankSource.matchAll(/uid\s*===\s*'([^']+)'/g)) {
    mockBankUnitIds.add(m[1]);
  }
  if (exists('src/engine/mock_exam_bank_ocr.js')) {
    const ocrBankMod = await importEsm('src/engine/mock_exam_bank_ocr.js');
    for (const k of Object.keys(ocrBankMod.MOCK_BANK_OCR || {})) mockBankUnitIds.add(k);
  }

  // Index R2 audio by unitId for O(1) lookup
  const r2LessonAudioCount = new Map();
  const r2ReadingAudioCount = new Map();
  for (const key of r2AudioFiles) {
    let m = key.match(/^audio\/lessons\/([^/]+)\//);
    if (m) r2LessonAudioCount.set(m[1], (r2LessonAudioCount.get(m[1]) || 0) + 1);
    m = key.match(/^audio\/reading\/([^/]+)\//);
    if (m) r2ReadingAudioCount.set(m[1], (r2ReadingAudioCount.get(m[1]) || 0) + 1);
  }

  // Index museum_v2 units
  const museumV2UnitFiles = new Set(
    exists('src/data/museum_v2/units')
      ? fs.readdirSync(path.join(ROOT, 'src/data/museum_v2/units')).map((f) => f.replace(/\.js$/, ''))
      : [],
  );

  // Index Step Into linked units
  const stepIntoByUnit = new Set();
  for (const entry of stepIntoCatalog) {
    if (entry.unitId) stepIntoByUnit.add(entry.unitId);
    if (Array.isArray(entry.unitIds)) entry.unitIds.forEach((u) => stepIntoByUnit.add(u));
    if (Array.isArray(entry.linkedUnits)) entry.linkedUnits.forEach((u) => stepIntoByUnit.add(u));
  }

  // Index sync_unit.cjs hardcoded branches for visibility
  const syncUnitSrc = fs.readFileSync(path.join(ROOT, 'scripts/sync_unit.cjs'), 'utf8');

  // Load stage-aware Deep-Wiring registry sources once (read-only)
  const readTextSafe = (relPath) => {
    const full = path.join(ROOT, relPath);
    return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
  };
  const dwSources = {
    people_v2: readTextSafe('src/people_v2_data.js'),
    iconic_visuals: readTextSafe('src/data/iconic_lesson_visuals.js'),
    workbook_page_map: readTextSafe('src/engine/workbook_page_map.json'),
    rights_pdf_loop: readTextSafe('scripts/generate_rights_register_pdf.cjs'),
    catch_the_ai_map: readTextSafe('src/data/catch_the_ai_lesson_map.js'),
    cross_archive: readTextSafe('scripts/build_cross_archive_index.mjs'),
    arena_corners: readTextSafe('src/engine/arena_corners_registry.js'),
    arena_standoffs: readTextSafe('src/engine/arena_standoff_registry.js'),
    causal_bridge: readTextSafe('src/engine/causal_bridge_engine.js'),
    narrative_annotator: readTextSafe('src/engine/narrative_annotator.js'),
    mock_review_index: readTextSafe('scripts/build_mock_review_question_index.cjs'),
    mock_review_studio: readTextSafe('src/mock_review_studio.js'),
  };
  const narrPrefixMatch = dwSources.narrative_annotator.match(
    /isGcseDossierUnit[\s\S]{0,400}\/\^\((?:\?:)?([^)]+)\)\//,
  );
  const narrPrefixRe = narrPrefixMatch ? new RegExp(`^(?:${narrPrefixMatch[1]})`) : null;

  const DEEP_WIRING_CHECKS = [
    {
      key: 'people_v2_data.js',
      applies: (p) => p !== 'ks1',
      check: (u) => hasUnitToken(dwSources.people_v2, u),
    },
    {
      key: 'iconic_lesson_visuals.js',
      applies: (p) => p !== 'ks1',
      check: (u) => hasUnitToken(dwSources.iconic_visuals, u),
    },
    {
      key: 'workbook_page_map.json',
      applies: (p) => p !== 'ks1',
      check: (u) => hasUnitToken(dwSources.workbook_page_map, u),
    },
    {
      key: 'generate_rights_register_pdf.cjs (bibliography)',
      applies: (p) => p !== 'ks1' && p !== 'ks2',
      check: (u) => hasUnitToken(dwSources.rights_pdf_loop, u),
    },
    {
      key: 'catch_the_ai_lesson_map.js',
      applies: (p) => p !== 'ks1' && p !== 'ks2',
      check: (u) => hasUnitToken(dwSources.catch_the_ai_map, u),
    },
    {
      key: 'build_cross_archive_index.mjs',
      applies: (p) => p !== 'ks1' && p !== 'ks2',
      check: (u) => hasUnitToken(dwSources.cross_archive, u),
    },
    {
      key: 'arena_corners_registry.js',
      applies: (p) => p !== 'ks1' && p !== 'alevel',
      check: (u) => hasUnitToken(dwSources.arena_corners, u),
    },
    {
      key: 'arena_standoff_registry.js',
      applies: (p) => p !== 'ks1' && p !== 'alevel',
      check: (u) => hasUnitToken(dwSources.arena_standoffs, u),
    },
    {
      key: 'causal_bridge_engine.js',
      applies: (p) => p === 'gcse_edexcel' || p === 'gcse_aqa' || p === 'gcse_ocr' || p === 'alevel',
      check: (u) => hasUnitToken(dwSources.causal_bridge, u),
    },
    {
      key: 'narrative_annotator.js (isGcseDossierUnit)',
      applies: (p, _isExam) =>
        p === 'gcse_edexcel' || p === 'gcse_aqa' || p === 'gcse_ocr' || p === 'igcse_cie' || p === 'igcse_edexcel' || p === 'alevel',
      check: (u) => hasUnitToken(dwSources.narrative_annotator, u) || Boolean(narrPrefixRe && narrPrefixRe.test(u)),
    },
    {
      key: 'build_mock_review_question_index.cjs',
      applies: (p) => p === 'gcse_edexcel',
      check: (u) => hasUnitToken(dwSources.mock_review_index, u),
    },
    {
      key: 'src/mock_review_studio.js (hasFullUnit)',
      applies: (p) => p === 'gcse_edexcel',
      check: (u) => hasUnitToken(dwSources.mock_review_studio, u),
    },
  ];

  const results = [];

  for (const unitId of unitIds) {
    const indexEntry = dbIndex[unitId]?.data || null;
    const { profile, group, isExam } = classifyUnitProfile(unitId, indexEntry);
    const freezeInfo = frozenUnits[unitId] || null;

    const tier1Fails = [];
    const tier2Warns = [];
    const tier3Active = [];
    const tier3NotYet = [];

    // --- TIER 1: CORE WIRING & DATA ---
    const canonicalJson = readJsonSafe(`data/${unitId}.json`);
    const unitPayload = canonicalJson ? canonicalJson.data || canonicalJson : null;
    const lessons = Array.isArray(unitPayload?.lessons) ? unitPayload.lessons : [];

    if (!canonicalJson || lessons.length === 0) {
      tier1Fails.push('Missing or empty canonical data/<unit>.json');
    }
    if (!exists(`units/${unitId}/data.js`)) {
      tier1Fails.push('Missing units/<unit>/data.js');
    }
    if (!exists(`public/data/${unitId}.json`)) {
      tier1Fails.push('Missing public/data/<unit>.json');
    }
    if (!indexEntry) {
      tier1Fails.push('Missing from public/data/database_index.json');
    } else if (!indexEntry.key_stage || !String(indexEntry.key_stage).trim()) {
      tier1Fails.push('Blank key_stage in database_index.json (data/<unit>.json missing key_stage)');
    }
    if (!titleReg[unitId]) tier1Fails.push('Missing from UNIT_TITLE_REGISTRY (src/data/unit_titles.js)');
    if (!seoRoutesByUnit.has(unitId)) tier1Fails.push('Missing from SEO_UNIT_ROUTES (src/data/seo_routes.js)');
    if (!resourceCatalog[unitId]) tier1Fails.push('Missing from UNIT_RESOURCES_CATALOG (src/data/unit_resources_catalog.js)');
    if (!synopsesMap[unitId]) tier1Fails.push('Missing from unitSynopses (src/unit_synopses.js)');
    if (!voiceMap[unitId]) tier1Fails.push('Missing from UNIT_VOICE_ASSIGNMENTS (scripts/studio_voice_registry.mjs)');
    if (!mrdUnits[unitId]) tier1Fails.push('Missing from scripts/master_rights_database.json');

    if (isExam) {
      const specEntry = specRegistry[unitId];
      if (!specEntry) {
        tier1Fails.push('Missing from data/specifications/spec_unit_registry.json');
      } else if (!exists(`public/data/specifications/${specEntry.specFile}`)) {
        tier1Fails.push(`Missing spec file public/data/specifications/${specEntry.specFile}`);
      }
    }

    const r2AudioCount = r2LessonAudioCount.get(unitId) || 0;
    if (r2AudioCount === 0) {
      tier1Fails.push('0 lesson audio MP3s synced in data/r2_audio_sync_manifest.json');
    }

    // Check every PDF URL advertised in UNIT_RESOURCES_CATALOG exists in local public/ OR R2 manifest OR VERIFIED_PDFS
    const catalogEntry = resourceCatalog[unitId];
    let catalogPdfCount = 0;
    const missingCatalogPdfs = [];
    if (catalogEntry) {
      const pdfUrls = collectCatalogPdfUrls(catalogEntry);
      catalogPdfCount = pdfUrls.length;
      for (const { field, url } of pdfUrls) {
        const cleanUrl = url.replace(/^https?:\/\/[^/]+/i, '');
        const relPublic = cleanUrl.replace(/^\/+/, '');
        const hasLocal = exists(`public/${relPublic}`);
        const hasR2 = r2PdfFiles.has(relPublic);
        const hasVerified = verifiedPdfs.has(cleanUrl);
        if (!hasLocal && !hasR2 && !hasVerified) {
          missingCatalogPdfs.push(`${field} (${cleanUrl})`);
        } else if (!hasLocal && !hasR2) {
          // Listed in VERIFIED_PDFS manifest, but neither on disk nor in R2 manifest
          missingCatalogPdfs.push(`${field} (${cleanUrl} — not local or in R2 manifest)`);
        }
      }
      if (missingCatalogPdfs.length > 0) {
        tier1Fails.push(`Broken/unsynced catalog PDFs (${missingCatalogPdfs.length}): ${missingCatalogPdfs.slice(0, 3).join('; ')}`);
      }
    }

    // --- TIER 2: CORE TEACHING PILLARS (PROFILE-AWARE) ---
    if (!exists(`data/glossary/${unitId}.json`)) {
      tier2Warns.push('Missing data/glossary/<unit>.json');
    }
    if (!exists(`public/data/timelines/${unitId}.json`)) {
      tier2Warns.push('Missing Living Timeline (public/data/timelines/<unit>.json)');
    }

    // Teacher guidance modal sidecar (KS3 + Exam units; KS1/KS2 use dedicated JS guidance modules)
    if (profile !== 'ks1' && profile !== 'ks2') {
      const hasDataTg = exists(`data/teacher_guidance/${unitId}.json`);
      const hasPubTg = exists(`public/data/teacher_guidance/${unitId}.json`);
      if (!hasDataTg && !hasPubTg) {
        tier2Warns.push('Missing Teacher Guidance JSON (data/ & public/data/teacher_guidance/)');
      } else if (hasDataTg && !hasPubTg) {
        tier2Warns.push('Teacher Guidance in data/ not mirrored to public/data/teacher_guidance/');
      }
    }

    // Scheme of work entry (KS2, KS3, GCSE/IGCSE/OCR)
    if (profile !== 'ks1' && !sowMap[unitId]) {
      tier2Warns.push('Missing from SCHEMES_OF_WORK_DATA (src/scheme_of_work_data.js)');
    }

    // Mind maps, stage answers, retrieval companion (KS2, KS3, GCSE/IGCSE/OCR — not KS1)
    if (profile !== 'ks1') {
      if (!exists(`public/data/mindmaps/${unitId}.json`)) {
        tier2Warns.push('Missing Mind Map (public/data/mindmaps/<unit>.json)');
      }
      if (!exists(`public/data/stage_answers/${unitId}.json`)) {
        tier2Warns.push('Missing Classroom Spotlight Stage Answers (public/data/stage_answers/<unit>.json)');
      }
      const hasRetrievalManifest =
        Boolean(retrievalManifest[unitId]) ||
        Object.values(retrievalManifest).some((c) => c && c.unit === unitId);
      const hasRetrievalR2 =
        r2PdfFiles.has(`pdfs/${unitId}_retrieval_companion.pdf`) ||
        r2PdfFiles.has(`pdfs/${unitId}/${unitId}_retrieval_companion.pdf`) ||
        Boolean(catalogEntry?.retrieval?.pdfUrl || catalogEntry?.quizPack?.pdfUrl);
      if (!hasRetrievalManifest && !hasRetrievalR2) {
        tier2Warns.push('Missing Retrieval Companion ("Quiz Pack") PDF');
      } else if (!hasRetrievalManifest && hasRetrievalR2) {
        tier2Warns.push('Retrieval Companion PDF is live, but missing entry in retrieval_companion_manifest.json');
      }
    }

    // Exam-unit specific pillars
    if (isExam) {
      if (!exists(`public/data/spec_trees/${unitId}.json`)) {
        tier2Warns.push('Missing Spec Tree (public/data/spec_trees/<unit>.json)');
      }
      if (!mockBankUnitIds.has(unitId)) {
        tier2Warns.push('Missing Unseen Mock Exam Bank in src/engine/mock_exam_bank_data.js');
      }
    }

    // KS2 & KS3 Home Read-Aloud Literary Companion
    if (profile === 'ks2' || profile === 'ks3' || profile === 'ks3_shoah') {
      if (!exists(`data/literary_companions/${unitId}.json`)) {
        tier2Warns.push('Missing Literary Companion (data/literary_companions/<unit>.json)');
      }
      if ((r2ReadingAudioCount.get(unitId) || 0) === 0) {
        tier2Warns.push('Missing Literary Companion reading audio in R2 manifest (audio/reading/<unit>/)');
      }
    }

    // KS3 Core v2 Interactive Workbook Scaffolding (not applicable to solemn bespoke the_shoah)
    if (profile === 'ks3') {
      if (!exists(`public/data/ks3_scaffolding/${unitId}.json`)) {
        tier2Warns.push('Not yet upgraded to Core KS3 v2 Interactive Scaffolding (public/data/ks3_scaffolding/)');
      }
    }

    // Internal lesson completeness snapshot (read-only)
    if (lessons.length > 0 && profile !== 'ks1') {
      const missingTeacherNotes = lessons.filter((l) => !l.teacher_notes || !l.teacher_notes.primer).length;
      if (missingTeacherNotes > 0) {
        tier2Warns.push(`${missingTeacherNotes}/${lessons.length} lessons missing root teacher_notes.primer`);
      }
      const missingQuiz = lessons.filter((l) => !Array.isArray(l.quiz) || l.quiz.length === 0).length;
      if (missingQuiz > 0) {
        tier2Warns.push(`${missingQuiz}/${lessons.length} lessons missing quiz questions`);
      }
      if (profile !== 'ks2') {
        const missingWidgets = lessons.filter(
          (l) => !l.concept_widget && !(Array.isArray(l.narrative_blocks) && l.narrative_blocks.some((b) => b && b.concept_widget)),
        ).length;
        if (missingWidgets > 0) {
          tier2Warns.push(`${missingWidgets}/${lessons.length} lessons missing visual organiser diagram (concept_widget)`);
        }
        const missingDoNow = lessons.filter((l) => !l.do_now).length;
        if (missingDoNow > 0) {
          tier2Warns.push(`${missingDoNow}/${lessons.length} lessons missing Do Now retrieval`);
        }
      }
      if (isExam) {
        const skipL0 = Boolean(specRegistry[unitId]?.skipLesson0);
        const examLessons = skipL0 ? lessons.slice(1) : lessons;
        const missingExamPractice = examLessons.filter(
          (l) => !l.exam_practice && !(Array.isArray(l.tasks) && l.tasks.length > 0),
        ).length;
        if (missingExamPractice > 0) {
          tier2Warns.push(`${missingExamPractice}/${examLessons.length} lessons missing exam_practice / tasks`);
        }
        const isGcseExam = profile === 'gcse_edexcel' || profile === 'gcse_aqa' || profile === 'gcse_ocr';
        if (isGcseExam) {
          let totalQs = 0;
          let unscaffoldedQs = 0;
          for (const l of examLessons) {
            const qs = l.exam_practice && Array.isArray(l.exam_practice.questions) ? l.exam_practice.questions : [];
            for (const q of qs) {
              totalQs++;
              if (!q || !q.scaffolding || typeof q.scaffolding !== 'object') {
                unscaffoldedQs++;
              }
            }
          }
          if (totalQs > 0 && unscaffoldedQs > 0) {
            tier2Warns.push(`${unscaffoldedQs}/${totalQs} GCSE exam_practice questions missing interactive scaffolding`);
          }
        }
      }
    }

    // --- TIER 3: OPTIONAL / STAGED ROLLOUT FEATURES (INFO ONLY) ---
    const hasRapidRecapData =
      exists(`data/rapid_recap/${unitId}.json`) &&
      exists(`public/data/rapid_recap/${unitId}.json`) &&
      rapidMapUnits.has(unitId);
    const hasRapidCardBacks = exists(`data/rapid_recap/card_backs_${unitId}.json`);
    const hasRapidPackPdf =
      r2PdfFiles.has(`pdfs/${unitId}_1min_revision_pack.pdf`) ||
      exists(`public/pdfs/${unitId}_1min_revision_pack.pdf`) ||
      verifiedPdfs.has(`/pdfs/${unitId}_1min_revision_pack.pdf`);
    const hasRapidCardsPdf =
      r2PdfFiles.has(`pdfs/${unitId}_1min_revision_cards.pdf`) ||
      exists(`public/pdfs/${unitId}_1min_revision_cards.pdf`) ||
      verifiedPdfs.has(`/pdfs/${unitId}_1min_revision_cards.pdf`);
    const hasRapidTrio = hasRapidRecapData && hasRapidCardBacks && hasRapidPackPdf && hasRapidCardsPdf;
    const hasCinema = exists(`public/data/quick_story_cinema/${unitId}.json`);
    const hasSourceTour = exists(`public/data/source_tours/${unitId}.json`);
    const sourceTourDoc = hasSourceTour ? readJsonSafe(`public/data/source_tours/${unitId}.json`) : null;
    const tourEntries = sourceTourDoc && sourceTourDoc.tours && typeof sourceTourDoc.tours === 'object'
      ? (Array.isArray(sourceTourDoc.tours) ? sourceTourDoc.tours.map((t, i) => [String(t?.id || i), t]) : Object.entries(sourceTourDoc.tours))
      : [];
    const hasUnitTrailer = tourEntries.some(
      ([k, t]) =>
        /unit_cover|overture|trailer/i.test(String(k)) ||
        (t && typeof t === 'object' && (t.isUnitCover || t.type === 'unit_cover' || /unit_cover|overture|trailer/i.test(String(t.id || t.kind || t.targetType || '')))),
    );
    const hasMuseum = museumV2UnitFiles.has(unitId) || Boolean(museumBridges[unitId]) || Boolean(relicCollections[unitId]);
    const hasStepInto = stepIntoByUnit.has(unitId);
    const hasOcrAtlas = exists(`public/data/ocr_atlas_tours/${unitId}.json`);
    const hasMasterTbReg = textbookRegUnitIds.has(unitId);
    const inSyncUnit = syncUnitSrc.includes(`'${unitId}'`);

    const flagshipMissing = [];
    if (profile !== 'ks1') {
      if (isExam && !hasRapidTrio) flagshipMissing.push('1-Min Revision Trio (Recaps + Pack + A5 Cards)');
      if (!hasCinema) flagshipMissing.push('Cinema Quick Stories (2-Min Stories)');
      if (!hasSourceTour) flagshipMissing.push('Guided Source Tours + Unit Trailer');
      else if (!hasUnitTrailer) flagshipMissing.push('Unit Trailer (unitCoverTour in source_tours JSON)');
      if (!hasMuseum) flagshipMissing.push('Unexpected Museum Objects (museum_v2 / unit_relics)');
    }
    const fmLabel = profile === 'ks1'
      ? '—'
      : [
          isExam ? (hasRapidTrio ? 'Trio✅' : hasRapidRecapData ? 'Trio◐' : 'Trio❌') : 'Trio—',
          hasCinema ? 'Cin✅' : 'Cin❌',
          hasSourceTour ? (hasUnitTrailer ? 'Tour+Tr✅' : 'Tour◐') : 'Tour❌',
          hasMuseum ? 'Mus✅' : 'Mus❌',
        ].join(' ');

    if (hasRapidTrio) tier3Active.push('1-Min Revision Trio (Player + Pack + A5 Cards)');
    else if (hasRapidRecapData) tier3Active.push('1-Min Recaps (Partial Trio)');
    else if (isExam) tier3NotYet.push('1-Min Revision Trio');

    if (hasCinema) tier3Active.push('Cinema Quick Story');
    else if (profile !== 'ks1') tier3NotYet.push('Cinema Quick Story');

    if (hasSourceTour) tier3Active.push(hasUnitTrailer ? 'Guided Source Tour + Unit Trailer' : 'Guided Source Tour');
    else if (profile !== 'ks1') tier3NotYet.push('Guided Source Tour');

    if (hasMuseum) tier3Active.push('Unexpected Museum');
    if (hasStepInto) tier3Active.push('Step Into');
    if (hasOcrAtlas) tier3Active.push('OCR Ancient Atlas Tour');
    if (hasMasterTbReg) tier3Active.push('Unified Textbook Registry');

    // Stage-aware Deep-Wiring (DW) scorecard — zero false alarms on non-applicable stages
    const dwApplicable = DEEP_WIRING_CHECKS.filter((c) => c.applies(profile, isExam));
    const dwMissing = dwApplicable.filter((c) => !c.check(unitId)).map((c) => c.key);
    const dwPassed = dwApplicable.length - dwMissing.length;
    const dwLabel =
      dwApplicable.length === 0
        ? '—'
        : dwMissing.length === 0
          ? `${dwPassed}/${dwApplicable.length}✅`
          : `${dwPassed}/${dwApplicable.length}◐`;

    results.push({
      unitId,
      title: titleReg[unitId]?.title || indexEntry?.title || unitId,
      profile,
      group,
      isExam,
      lessonsCount: lessons.length,
      r2AudioCount,
      catalogPdfCount,
      frozen: Boolean(freezeInfo),
      freezeReason: freezeInfo?.reason || null,
      inSyncUnit,
      fmLabel,
      flagshipMissing,
      dwPassed,
      dwTotal: dwApplicable.length,
      dwMissing,
      dwLabel,
      tier1Fails,
      tier2Warns,
      tier3Active,
      tier3NotYet,
    });
  }

  if (jsonOut) {
    console.log(JSON.stringify({ generatedAt: new Date().toISOString(), count: results.length, results }, null, 2));
    return;
  }

  // Pretty console output grouped by Key Stage / Exam Board
  const groups = new Map();
  for (const r of results) {
    if (!groups.has(r.group)) groups.set(r.group, []);
    groups.get(r.group).push(r);
  }

  console.log('========================================================================');
  console.log(`HistoryStep — Read-Only Unit Completeness Health Check (${results.length} units)`);
  console.log('========================================================================\n');

  let cleanCount = 0;
  let frozenCount = 0;
  let failUnits = 0;
  let warnOnlyUnits = 0;
  let flagshipFullUnits = 0;
  let flagshipGapUnits = 0;

  for (const [groupName, items] of groups.entries()) {
    console.log(`\n### ${groupName} (${items.length} units)`);
    console.log('------------------------------------------------------------------------');
    for (const r of items) {
      let badge = '✅ COMPLETE';
      if (r.frozen) {
        badge = '🔒 FROZEN  ';
        frozenCount++;
      } else if (r.tier1Fails.length > 0) {
        badge = '❌ WIRING  ';
        failUnits++;
      } else if (r.tier2Warns.length > 0) {
        badge = '⚠️  PILLARS ';
        warnOnlyUnits++;
      } else {
        cleanCount++;
      }

      if (r.profile !== 'ks1') {
        if (r.flagshipMissing.length === 0) flagshipFullUnits++;
        else flagshipGapUnits++;
      }

      console.log(
        `${badge} | ${r.unitId.padEnd(28)} | ${String(r.lessonsCount).padStart(2)}L | R2 Audio:${String(r.r2AudioCount).padStart(3)} | PDFs:${String(r.catalogPdfCount).padStart(2)} | T1:${r.tier1Fails.length} T2:${r.tier2Warns.length} | DW:${r.dwLabel.padEnd(6)} | FM: ${r.fmLabel}`,
      );
      for (const f of r.tier1Fails) console.log(`    [T1 FAIL] ${f}`);
      for (const w of r.tier2Warns) console.log(`    [T2 WARN] ${w}`);
      if (!runAll && r.dwMissing.length > 0) {
        for (const m of r.dwMissing) console.log(`    [DW MISSING] ${m}`);
      }
      if (!runAll && r.flagshipMissing.length > 0) {
        for (const m of r.flagshipMissing) console.log(`    [FLAGSHIP MISSING] ${m}`);
      }
    }
  }

  // Optional dynamic --diff-against=<sibling_unit_id> registry parity check
  if (diffAgainst) {
    console.log(`\n========================================================================`);
    console.log(`REGISTRY DIFF: Files mentioning "${diffAgainst}" but missing target unit`);
    console.log(`========================================================================`);
    const candidateFiles = collectRegistryFilesForDiff();
    for (const target of unitIds) {
      const missingIn = [];
      for (const rel of candidateFiles) {
        const txt = readTextSafe(rel);
        if (hasUnitToken(txt, diffAgainst) && !hasUnitToken(txt, target)) {
          missingIn.push(rel);
        }
      }
      if (missingIn.length === 0) {
        console.log(`  ✅ ${target}: 0 registry gaps vs "${diffAgainst}" (scanned ${candidateFiles.length} files).`);
      } else {
        console.log(`  ⚠️  ${target}: missing in ${missingIn.length} file(s) that reference "${diffAgainst}":`);
        for (const rel of missingIn) console.log(`      - ${rel}`);
      }
    }
  }

  console.log('\n========================================================================');
  console.log('SUMMARY');
  console.log(`  Total units scanned:      ${results.length}`);
  console.log(`  ✅ 100% Core-Complete:    ${cleanCount}`);
  console.log(`  🔒 Classroom Frozen:      ${frozenCount} (${Object.keys(frozenUnits).join(', ')})`);
  console.log(`  ❌ Tier 1 Wiring Issues:  ${failUnits} units`);
  console.log(`  ⚠️  Tier 2 Pillar Gaps:   ${warnOnlyUnits} units`);
  console.log(`  🎬 Flagship Media Full:   ${flagshipFullUnits} units | Missing >=1 pillar: ${flagshipGapUnits} units`);
  console.log('========================================================================');
}

main().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
