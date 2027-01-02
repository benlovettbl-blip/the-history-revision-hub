#!/usr/bin/env node
/**
 * scripts/audit_igcse_ocr_pdfs_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) 50%-off Batch Proofreader
 * covering 100% of core Master Textbooks & Master Pupil Workbooks across:
 *   - Edexcel iGCSE 4HI1 (6 units: 6 Textbooks + 6 Workbooks = 12 PDFs)
 *   - Cambridge CIE 0470/0977 (5 units: 5 Textbooks + 5 Workbooks = 10 PDFs)
 *   - OCR Ancient History J198 (4 units: 4 Textbooks + 4 Master Workbooks = 8 PDFs)
 * Total: 30 PDFs (~964 pages) split into 5 clean waves well under HARD_PAGE_CAP.
 *
 * Modifies ZERO PDFs. Uses Gemini Batch API (50% discount) with 8-page chunks
 * (auto-halved to 4 pages if > 5.5 MB raw) and `--resume` caching.
 * Searches local `public/pdfs`, `temp_backups/igcse_ocr_vision_cache/`,
 * `C:\Projects\historystep\public\pdfs`, and automatically downloads any R2-only
 * PDF from `https://media.historystep.co.uk/pdfs/`.
 *
 * Usage:
 *   node scripts/audit_igcse_ocr_pdfs_vision.mjs --wave=igcse-tb --dry-run
 *   node scripts/audit_igcse_ocr_pdfs_vision.mjs --wave=igcse-tb --resume
 *   node scripts/audit_igcse_ocr_pdfs_vision.mjs --wave=all --aggregate
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const R2_PDF_BASE = 'https://media.historystep.co.uk/pdfs';

const CACHE_DIR = path.join(ROOT, 'temp_backups', 'igcse_ocr_vision_cache');
const PDF_SEARCH_ROOTS = [
  path.join(ROOT, 'public', 'pdfs'),
  CACHE_DIR,
  'C:\\Projects\\historystep\\public\\pdfs',
];

const OUT_DIR = path.join(ROOT, 'audits', 'igcse_ocr_pdfs_vision');
const DRIVE_MIRROR = 'G:\\My Drive\\HistoryStep Exports\\audits\\IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md';

const MAX_BATCH_INLINE_BYTES = 11 * 1024 * 1024;
const MAX_REQUESTS_PER_BATCH = 4;
const HARD_PAGE_CAP = 750;

// Rough GBP pricing for gemini-4-neon Batch API (50% off standard, ~£0.79/USD)
const GBP_PER_M_IN = 0.80;
const GBP_PER_M_OUT = 4.00; // candidates + thoughts

const IGCSE_OCR_ITEMS = [
  // =========================================================================
  // WAVE 1: EDEXCEL iGCSE 4HI1 MASTER TEXTBOOKS (6 PDFs × 28p = 168p)
  // =========================================================================
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_cold_war', slug: 'igcse_edexcel_cold_war_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE A World Divided: Superpower Relations 1943–72 Master Textbook', board: 'Edexcel International GCSE 4HI1/01 Opt 6 (Paper 1 Depth Study)', rel: 'igcse_edexcel_cold_war_textbook.pdf' },
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_germany', slug: 'igcse_edexcel_germany_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE Germany: Development of Dictatorship 1918–45 Master Textbook', board: 'Edexcel International GCSE 4HI1/01 Opt 3 (Paper 1 Depth Study)', rel: 'igcse_edexcel_germany_textbook.pdf' },
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_medicine', slug: 'igcse_edexcel_medicine_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE Changes in Medicine c1848–c1948 Master Textbook', board: 'Edexcel International GCSE 4HI1/02 Opt B2 (Paper 2 Breadth Study in Change)', rel: 'igcse_edexcel_medicine_textbook.pdf' },
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_usa', slug: 'igcse_edexcel_usa_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE The USA 1918–41 Master Textbook', board: 'Edexcel International GCSE 4HI1/02 Opt A3 (Paper 2 Historical Investigation)', rel: 'igcse_edexcel_usa_textbook.pdf' },
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_ussr', slug: 'igcse_edexcel_ussr_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE Dictatorship & Conflict in the USSR 1924–53 Master Textbook', board: 'Edexcel International GCSE 4HI1/01 Opt 5 (Paper 1 Depth Study)', rel: 'igcse_edexcel_ussr_textbook.pdf' },
  { wave: 'igcse-tb', unitId: 'igcse_edexcel_ww1', slug: 'igcse_edexcel_ww1_textbook', kind: 'textbook', family: '4HI1', title: 'Edexcel iGCSE Origins & Course of the First World War 1905–18 Master Textbook', board: 'Edexcel International GCSE 4HI1/02 Opt A1 (Paper 2 Historical Investigation)', rel: 'igcse_edexcel_ww1_textbook.pdf' },

  // =========================================================================
  // WAVE 2: EDEXCEL iGCSE 4HI1 MASTER PUPIL WORKBOOKS (6 PDFs × 32p = 192p)
  // =========================================================================
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_cold_war', slug: 'igcse_edexcel_cold_war_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE Superpower Relations 1943–72 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/01 Opt 6 (Paper 1 Depth Study)', rel: 'igcse_edexcel_cold_war_pupil_workbook.pdf' },
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_germany', slug: 'igcse_edexcel_germany_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE Germany 1918–45 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/01 Opt 3 (Paper 1 Depth Study)', rel: 'igcse_edexcel_germany_pupil_workbook.pdf' },
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_medicine', slug: 'igcse_edexcel_medicine_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE Changes in Medicine c1848–c1948 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/02 Opt B2 (Paper 2 Breadth Study in Change)', rel: 'igcse_edexcel_medicine_pupil_workbook.pdf' },
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_usa', slug: 'igcse_edexcel_usa_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE The USA 1918–41 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/02 Opt A3 (Paper 2 Historical Investigation)', rel: 'igcse_edexcel_usa_pupil_workbook.pdf' },
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_ussr', slug: 'igcse_edexcel_ussr_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE USSR 1924–53 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/01 Opt 5 (Paper 1 Depth Study)', rel: 'igcse_edexcel_ussr_pupil_workbook.pdf' },
  { wave: 'igcse-wb', unitId: 'igcse_edexcel_ww1', slug: 'igcse_edexcel_ww1_pupil_workbook', kind: 'workbook', family: '4HI1', title: 'Edexcel iGCSE First World War 1905–18 Pupil Workbook', board: 'Edexcel International GCSE 4HI1/02 Opt A1 (Paper 2 Historical Investigation)', rel: 'igcse_edexcel_ww1_pupil_workbook.pdf' },

  // =========================================================================
  // WAVE 3: CAMBRIDGE CIE 0470/0977 MASTER TEXTBOOKS (5 PDFs × 28p = 140p)
  // =========================================================================
  { wave: 'cie-tb', unitId: 'cie_20c_core', slug: 'cie_20c_core_textbook', kind: 'textbook', family: 'CIE0470', title: 'Cambridge IGCSE Twentieth Century: International Relations since 1919 Master Textbook', board: 'Cambridge IGCSE 0470/0977 Option B Core', rel: 'cie_20c_core_textbook.pdf' },
  { wave: 'cie-tb', unitId: 'cie_germany', slug: 'cie_germany_textbook', kind: 'textbook', family: 'CIE0470', title: 'Cambridge IGCSE Germany 1918–45 Master Textbook', board: 'Cambridge IGCSE 0470/0977 Depth Study B', rel: 'cie_germany_textbook.pdf' },
  { wave: 'cie-tb', unitId: 'cie_russia', slug: 'cie_russia_textbook', kind: 'textbook', family: 'CIE0470', title: 'Cambridge IGCSE Russia 1905–41 Master Textbook', board: 'Cambridge IGCSE 0470/0977 Depth Study C', rel: 'cie_russia_textbook.pdf' },
  { wave: 'cie-tb', unitId: 'cie_usa', slug: 'cie_usa_textbook', kind: 'textbook', family: 'CIE0470', title: 'Cambridge IGCSE The United States 1919–41 Master Textbook', board: 'Cambridge IGCSE 0470/0977 Depth Study D', rel: 'cie_usa_textbook.pdf' },
  { wave: 'cie-tb', unitId: 'cie_ww1', slug: 'cie_ww1_textbook', kind: 'textbook', family: 'CIE0470', title: 'Cambridge IGCSE The First World War 1914–18 Master Textbook', board: 'Cambridge IGCSE 0470/0977 Depth Study A', rel: 'cie_ww1_textbook.pdf' },

  // =========================================================================
  // WAVE 4: CAMBRIDGE CIE 0470/0977 MASTER PUPIL WORKBOOKS (5 PDFs × 32p = 160p)
  // =========================================================================
  { wave: 'cie-wb', unitId: 'cie_20c_core', slug: 'cie_20c_core_pupil_workbook', kind: 'workbook', family: 'CIE0470', title: 'Cambridge IGCSE Twentieth Century Core Pupil Workbook', board: 'Cambridge IGCSE 0470/0977 Option B Core', rel: 'cie_20c_core_pupil_workbook.pdf' },
  { wave: 'cie-wb', unitId: 'cie_germany', slug: 'cie_germany_pupil_workbook', kind: 'workbook', family: 'CIE0470', title: 'Cambridge IGCSE Germany 1918–45 Pupil Workbook', board: 'Cambridge IGCSE 0470/0977 Depth Study B', rel: 'cie_germany_pupil_workbook.pdf' },
  { wave: 'cie-wb', unitId: 'cie_russia', slug: 'cie_russia_pupil_workbook', kind: 'workbook', family: 'CIE0470', title: 'Cambridge IGCSE Russia 1905–41 Pupil Workbook', board: 'Cambridge IGCSE 0470/0977 Depth Study C', rel: 'cie_russia_pupil_workbook.pdf' },
  { wave: 'cie-wb', unitId: 'cie_usa', slug: 'cie_usa_pupil_workbook', kind: 'workbook', family: 'CIE0470', title: 'Cambridge IGCSE The United States 1919–41 Pupil Workbook', board: 'Cambridge IGCSE 0470/0977 Depth Study D', rel: 'cie_usa_pupil_workbook.pdf' },
  { wave: 'cie-wb', unitId: 'cie_ww1', slug: 'cie_ww1_pupil_workbook', kind: 'workbook', family: 'CIE0470', title: 'Cambridge IGCSE The First World War 1914–18 Pupil Workbook', board: 'Cambridge IGCSE 0470/0977 Depth Study A', rel: 'cie_ww1_pupil_workbook.pdf' },

  // =========================================================================
  // WAVE 5: OCR ANCIENT HISTORY J198 MASTER TEXTBOOKS + WORKBOOKS (8 PDFs = 304p)
  // =========================================================================
  { wave: 'ocr-all', unitId: 'ocr_persian_empire', slug: 'ocr_persian_empire_textbook', kind: 'textbook', family: 'OCR_J198', title: 'OCR Ancient History The Persian Empire 559–465 BC Master Textbook', board: 'OCR GCSE Ancient History J198/01 (Period Study)', rel: 'ocr_persian_empire_textbook.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_alexander', slug: 'ocr_alexander_textbook', kind: 'textbook', family: 'OCR_J198', title: 'OCR Ancient History Alexander the Great 356–323 BC Master Textbook', board: 'OCR GCSE Ancient History J198/01 (Depth Study)', rel: 'ocr_alexander_textbook.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_foundations_of_rome', slug: 'ocr_foundations_of_rome_textbook', kind: 'textbook', family: 'OCR_J198', title: 'OCR Ancient History Foundations of Rome 753–440 BC Master Textbook', board: 'OCR GCSE Ancient History J198/02 (Period Study)', rel: 'ocr_foundations_of_rome_textbook.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_cleopatra', slug: 'ocr_cleopatra_textbook', kind: 'textbook', family: 'OCR_J198', title: 'OCR Ancient History Cleopatra: Rome & Egypt 69–30 BC Master Textbook', board: 'OCR GCSE Ancient History J198/02 (Depth Study)', rel: 'ocr_cleopatra_textbook.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_persian_empire', slug: 'ocr_persian_empire_pupil_workbook_master', kind: 'workbook', family: 'OCR_J198', title: 'OCR Ancient History The Persian Empire 559–465 BC Master Pupil Workbook', board: 'OCR GCSE Ancient History J198/01 (Period Study)', rel: 'ocr_persian_empire_pupil_workbook_master.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_alexander', slug: 'ocr_alexander_pupil_workbook_master', kind: 'workbook', family: 'OCR_J198', title: 'OCR Ancient History Alexander the Great 356–323 BC Master Pupil Workbook', board: 'OCR GCSE Ancient History J198/01 (Depth Study)', rel: 'ocr_alexander_pupil_workbook_master.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_foundations_of_rome', slug: 'ocr_foundations_of_rome_pupil_workbook_master', kind: 'workbook', family: 'OCR_J198', title: 'OCR Ancient History Foundations of Rome 753–440 BC Master Pupil Workbook', board: 'OCR GCSE Ancient History J198/02 (Period Study)', rel: 'ocr_foundations_of_rome_pupil_workbook_master.pdf' },
  { wave: 'ocr-all', unitId: 'ocr_cleopatra', slug: 'ocr_cleopatra_pupil_workbook_master', kind: 'workbook', family: 'OCR_J198', title: 'OCR Ancient History Cleopatra: Rome & Egypt 69–30 BC Master Pupil Workbook', board: 'OCR GCSE Ancient History J198/02 (Depth Study)', rel: 'ocr_cleopatra_pupil_workbook_master.pdf' },
];

function parseArgs(argv) {
  const args = { wave: 'all', chunkPages: 8, dryRun: false, resume: false, aggregate: false };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--wave=')) args.wave = a.slice(7).trim().toLowerCase();
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(2, Number(a.slice(14)) || 8);
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--resume') args.resume = true;
    else if (a === '--aggregate') args.aggregate = true;
  }
  return args;
}

function resolveApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const candidates = [
    path.join(ROOT, '.env.local'),
    path.join(ROOT, '.env'),
    'C:\\Projects\\historystep\\.env.local',
    'C:\\Projects\\historystep\\.env',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (m) return m[1].trim();
    }
  }
  return null;
}

async function resolvePdfPath(item) {
  for (const root of PDF_SEARCH_ROOTS) {
    const flat = path.join(root, item.rel);
    if (fs.existsSync(flat)) return flat;
    const sub = path.join(root, item.unitId, item.rel);
    if (fs.existsSync(sub)) return sub;
  }
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const dest = path.join(CACHE_DIR, item.rel);
  const url = `${R2_PDF_BASE}/${item.rel}`;
  console.log(`   ⬇️ Downloading R2 fallback: ${item.rel}...`);
  const res = await fetch(url);
  if (!res.ok) return null;
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

async function slicePdfPages(srcDoc, oneIndexedPages) {
  const out = await PDFDocument.create();
  const indices = oneIndexedPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < srcDoc.getPageCount());
  const copied = await out.copyPages(srcDoc, indices);
  for (const p of copied) out.addPage(p);
  return Buffer.from(await out.save({ useObjectStreams: true }));
}

function getBoardTariffGuidance(family) {
  if (family === '4HI1') {
    return 'Pearson Edexcel International GCSE 4HI1 rules (ZERO SPaG marks on all papers): Paper 1 Depth Studies (4HI1/01) use 6m (impression of extract) + 8m (two effects) + 16m (essay with 2 stimulus bullets) = 30m; Paper 2 Section A Historical Investigations (4HI1/02 A1/A3) use 6m (two features) + 8m (cross-reference two sources) + 16m (how far sources + knowledge) = 30m; Paper 2 Section B Breadth Study in Change (4HI1/02 B2 Medicine) uses 6m (two similarities/differences) + 8m (two causes) + 16m (essay with 2 stimulus bullets) = 30m. Flag any UK GCSE 1HI0 leakage (e.g. 4m/12m/SPaG/Paper 3) or wrong mark math.';
  }
  if (family === 'CIE0470') {
    return 'Cambridge IGCSE History 0470/0977 rules (ZERO SPaG marks on all papers): Paper 1 uses (a) 4m + (b) 6m + (c) 10m = 20m per question; Paper 2 Document Questions test source skills (e.g. 6m/7m/8m/9m/10m/12m hypothesis); Paper 4 Alternative to Coursework (Depth Studies) uses 15m ("Write an account of...") + 25m ("Discuss the impact/importance/extent...") = 40m. Flag any UK GCSE Edexcel/AQA leakage, SPaG claims, or wrong mark math.';
  }
  return 'OCR GCSE (9–1) Ancient History J198 rules: Period Studies (J198/01 Persian Empire 559–465 BC; J198/02 Foundations of Rome 753–440 BC) use 1–6m knowledge, 10m explain/outline, 15m/20m + 5 SPaG evaluative essays (Foundations of Rome 20m essays require the Two-Era Rule covering both Regal & Early Republican periods where applicable); Depth Studies (J198/01 Alexander 356–323 BC; J198/02 Cleopatra 69–30 BC) use 5m/6m/10m/15m unseen & prescribed ancient source tasks + 20m evaluative essay (AO3 set sources, no +5 SPaG on Depth Study 20m). Note: BC dates count backwards (e.g. 559 BC -> 465 BC is chronological!). Flag wrong BC/AD math, wrong OCR mark totals, or UK Modern History leakage.';
}

function buildSingleDocPrompt(item, realPages) {
  const mapping = realPages.map((p, i) => `PDF slice page ${i + 1} = Document page ${p}`).join(', ');
  const kindNote = item.kind === 'workbook'
    ? 'This is a consumable Pupil Workbook: intentional blank ruled write-in lines, Cornell note boxes, blank outline maps, centrefold mind-map canvases, and drawing grids are EXPECTED — only flag missing/collapsed lines, fact-leaks inside prompts, colliding/overlapping task headers, wrong exam tariffs, or broken chronology.'
    : 'This is a pure-narrative Classroom Master Textbook: flag stray source rubrics, `[1.3]` pill leaks, vocab ribbons, internal production labels, corporate AI phrasing, or spread-header/page mismatches.';

  return `You are a senior UK/International History Examiner (${item.board}), print production proofreader, and safeguarding reviewer inspecting a slice of HistoryStep's commercial school-print PDF: "${item.title}" (${item.board}).

${kindNote}
${getBoardTariffGuidance(item.family)}

EXACT PAGE MAPPING (always cite Document page numbers!):
${mapping}

Inspect EVERY page visually AND read ALL text carefully. Flag ONLY genuine defects (do NOT praise or pad):
1. school_anonymity_leak (HIGH): ANY occurrence of a specific real-world school name, private school email domains, teacher surnames, school phone numbers, school crest, or non-generic school branding.
2. exam_spec_or_mark_math_error (HIGH): Wrong paper/question mark totals for ${item.board}, SPaG errors (SPaG claimed on 4HI1 or CIE 0470, or double-counted on OCR J198), wrong exam stem wording, or legacy/wrong board tariffs.
3. historical_fact_error (HIGH/MED): Wrong dates (including BC/AD errors on OCR Ancient History), misattributed discoveries/treaties/acts/ancient authors, factual errors, anachronisms, or internal contradictions (including between TOC/headers/quizzes and body text).
4. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Caption contradicting photo/engraving/ancient artefact, broken/blank image boxes, severed heads, watermarks, museum colour bars/rulers, colliding SVG/map labels, dropped map polygons.
5. layout_overflow (HIGH/MED): Clipped/truncated paragraphs, overlapping boxes/headers, broken pagination, unintended huge empty voids (>30% non-write-in area), missing write-in lines on workbooks, unrendered glyphs or white-on-white invisible badges.
6. house_style_or_typo (MED/LOW): Visible "Hinge" labels (must be "Class Discussion" / "Quick Check"), US spellings (color, toward, judgment, airplane, -ize, Center-Spine), stray markdown (** or *), typos, placeholder text, broken QR/characters.

Return ONLY valid JSON:
{
  "summary": "1 concise sentence describing slice quality",
  "findings": [
    {
      "sev": "HIGH" | "MED" | "LOW",
      "page": "<integer Document page>",
      "category": "school_anonymity_leak" | "exam_spec_or_mark_math_error" | "historical_fact_error" | "caption_photo_conflict" | "image_crop_or_mismatch" | "layout_overflow" | "house_style_or_typo",
      "finding": "Specific concise defect quoting the text/region",
      "suggested_fix": "Actionable concise fix"
    }
  ]
}`;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error(`Unparseable JSON: ${cleaned.slice(0, 220)}`);
  }
}

async function callDirect(apiKey, job) {
  const parts = job.pdfs.map((p) => ({ inline_data: { mime_type: 'application/pdf', data: p.b64 } }));
  parts.push({ text: job.prompt });
  const res = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 24576,
        thinkingConfig: { thinkingLevel: 'medium' },
      },
    }),
  });
  if (!res.ok) throw new Error(`Direct HTTP ${res.status}: ${(await res.text()).slice(0, 350)}`);
  const json = await res.json();
  const cand = json?.candidates?.[0];
  const txt = (cand?.content?.parts || []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
  if (!txt) throw new Error(`Direct empty (finishReason=${cand?.finishReason || 'unknown'})`);
  return { data: parseJsonSafe(txt), usage: json?.usageMetadata || null };
}

async function runBatchGroup(apiKey, group, label) {
  const inlineRequests = group.map((job) => {
    const parts = job.pdfs.map((p) => ({ inline_data: { mime_type: 'application/pdf', data: p.b64 } }));
    parts.push({ text: job.prompt });
    return {
      request: {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 24576,
          thinkingConfig: { thinkingLevel: 'medium' },
        },
      },
      metadata: { key: job.id },
    };
  });

  const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      batch: {
        display_name: `igcse-ocr-vis-${label}-${Date.now()}`,
        input_config: { requests: { requests: inlineRequests } },
      },
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Batch create HTTP ${createRes.status}: ${(await createRes.text()).slice(0, 450)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`   📦 Submitted ${label}: ${batchName} (${group.length} req, ${(group.reduce((s, j) => s + j.b64Bytes, 0) / 1048576).toFixed(2)} MB b64)`);

  for (let poll = 1; poll <= 480; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`${API_BASE}/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pj = await pollRes.json();
    const state = pj.metadata?.state || '';
    if (poll % 6 === 0) console.log(`      ... polling ${label} (${poll * 5}s): ${state}`);
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
      const out = [];
      for (let i = 0; i < group.length; i++) {
        const job = group[i];
        const entry = responses[i];
        const cand = entry?.response?.candidates?.[0];
        const usage = entry?.response?.usageMetadata || null;
        const txt = (cand?.content?.parts || []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
        if (!txt) {
          console.warn(`      ⚠️ Empty batch entry ${job.id} (${entry?.error?.message || cand?.finishReason || 'unknown'}) — retrying direct...`);
          const fb = await callDirect(apiKey, job);
          out.push({ job, ...fb });
        } else {
          try {
            out.push({ job, data: parseJsonSafe(txt), usage });
          } catch (err) {
            console.warn(`      ⚠️ Parse error ${job.id} (${err.message}) — retrying direct...`);
            const fb = await callDirect(apiKey, job);
            out.push({ job, ...fb });
          }
        }
      }
      return out;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} ${state}: ${JSON.stringify(pj.error || {}).slice(0, 400)}`);
    }
  }
  throw new Error(`Timed out polling ${batchName}`);
}

function packGroups(jobs) {
  const groups = [];
  let cur = [];
  let curBytes = 0;
  for (const j of jobs) {
    if (cur.length > 0 && (cur.length >= MAX_REQUESTS_PER_BATCH || curBytes + j.b64Bytes > MAX_BATCH_INLINE_BYTES)) {
      groups.push(cur);
      cur = [];
      curBytes = 0;
    }
    cur.push(j);
    curBytes += j.b64Bytes;
  }
  if (cur.length > 0) groups.push(cur);
  return groups;
}

async function splitIfHeavy(doc, item, pagesArr, maxRawBytes = 5.5 * 1024 * 1024) {
  const sliceBuf = await slicePdfPages(doc, pagesArr);
  if (sliceBuf.length > maxRawBytes && pagesArr.length > 2) {
    const mid = Math.ceil(pagesArr.length / 2);
    const left = await splitIfHeavy(doc, item, pagesArr.slice(0, mid), maxRawBytes);
    const right = await splitIfHeavy(doc, item, pagesArr.slice(mid), maxRawBytes);
    return [...left, ...right];
  }
  const b64 = sliceBuf.toString('base64');
  return [{
    id: `${item.slug}__p${pagesArr[0]}-${pagesArr[pagesArr.length - 1]}`,
    slug: item.slug,
    pdfs: [{ b64 }],
    b64Bytes: b64.length,
    pages: pagesArr.length,
    prompt: buildSingleDocPrompt(item, pagesArr),
  }];
}

function renderItemReport(item) {
  const sevRank = { HIGH: 0, MED: 1, LOW: 2 };
  const sorted = [...item.findings].sort((a, b) => (sevRank[a.sev] ?? 9) - (sevRank[b.sev] ?? 9) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true }));
  const lines = [
    `# International & Ancient Print Vision Proofread — ${item.title}`,
    '',
    `- **Slug:** \`${item.slug}\``,
    `- **Board / Option:** ${item.board}`,
    `- **Kind:** \`${item.kind}\``,
    `- **Wave:** \`${item.wave}\``,
    `- **Pages Audited:** ${item.totalPages} pp.`,
    `- **Totals:** **${item.counts.HIGH} HIGH** · **${item.counts.MED} MED** · **${item.counts.LOW} LOW** (${sorted.length} total)`,
    `- **Tokens:** In \`${item.usage.promptTokenCount.toLocaleString()}\` · Out \`${item.usage.candidatesTokenCount.toLocaleString()}\` · Thoughts \`${item.usage.thoughtsTokenCount.toLocaleString()}\``,
    '',
    '## Summary',
    item.summaries.join(' ') || 'No summary returned.',
    '',
    `## Findings (${sorted.length})`,
    '',
  ];
  if (sorted.length === 0) {
    lines.push('No genuine defects flagged.');
  } else {
    lines.push('| Sev | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const f of sorted) {
      const clean = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
      lines.push(`| **${clean(f.sev)}** | ${clean(f.page)} | \`${clean(f.category)}\` | ${clean(f.finding)} | ${clean(f.suggested_fix)} |`);
    }
  }
  return lines.join('\n') + '\n';
}

function renderMasterReport(reports, meta) {
  const sorted = [...reports].sort((a, b) => b.counts.HIGH - a.counts.HIGH || b.counts.MED - a.counts.MED || a.slug.localeCompare(b.slug));
  const totals = sorted.reduce((acc, r) => ({
    pages: acc.pages + r.totalPages,
    HIGH: acc.HIGH + r.counts.HIGH,
    MED: acc.MED + r.counts.MED,
    LOW: acc.LOW + r.counts.LOW,
    leaks: acc.leaks + r.findings.filter((f) => f.category === 'school_anonymity_leak').length,
    inTok: acc.inTok + r.usage.promptTokenCount,
    outTok: acc.outTok + r.usage.candidatesTokenCount,
    thTok: acc.thTok + r.usage.thoughtsTokenCount,
  }), { pages: 0, HIGH: 0, MED: 0, LOW: 0, leaks: 0, inTok: 0, outTok: 0, thTok: 0 });
  const estCostGbp = ((totals.inTok / 1e6) * GBP_PER_M_IN + ((totals.outTok + totals.thTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  const lines = [
    '# HistoryStep International & Ancient (Edexcel iGCSE 4HI1 + Cambridge CIE 0470 + OCR J198) Print Vision Proofread — Master Executive Report',
    '',
    `- **Generated:** ${meta.generated_at}`,
    `- **Model:** \`${MODEL}\` (50%-off Batch mode, strictly read-only — 0 PDFs modified)`,
    `- **Scope:** ${sorted.length} core Master Textbook & Master Pupil Workbook PDFs (**${totals.pages} pages**) across all 6 Edexcel iGCSE 4HI1 + 5 Cambridge CIE 0470/0977 + 4 OCR Ancient History J198 units — completes **100% (84/84)** whole-platform Vision PDF proofread coverage!`,
    `- **School Anonymity Leaks:** **${totals.leaks}**`,
    `- **Totals:** **${totals.HIGH} HIGH** · **${totals.MED} MED** · **${totals.LOW} LOW** (${totals.HIGH + totals.MED + totals.LOW} findings)`,
    `- **Tokens:** Input \`${totals.inTok.toLocaleString()}\` · Output \`${totals.outTok.toLocaleString()}\` · Thoughts \`${totals.thTok.toLocaleString()}\` (est. ~£${estCostGbp})`,
    '',
    '## Summary Matrix (Sorted by HIGH Defects)',
    '',
    '| Item | Board | Kind | Pages | HIGH | MED | LOW | Report |',
    '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const r of sorted) {
    lines.push(`| ${r.title} | ${r.board} | \`${r.kind}\` | ${r.totalPages} | **${r.counts.HIGH}** | ${r.counts.MED} | ${r.counts.LOW} | \`${r.slug}_report.md\` |`);
  }

  lines.push('', '## All HIGH-Severity Defects (Action Queue)', '');
  const allHigh = [];
  for (const r of sorted) {
    for (const f of r.findings) {
      if (f.sev === 'HIGH') allHigh.push({ slug: r.slug, title: r.title, board: r.board, ...f });
    }
  }
  if (allHigh.length === 0) {
    lines.push('✅ Zero HIGH-severity defects found across all audited International & Ancient school-print PDFs!');
  } else {
    lines.push('| PDF | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const h of allHigh) {
      const clean = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
      lines.push(`| \`${clean(h.slug)}\` | ${clean(h.page)} | \`${clean(h.category)}\` | ${clean(h.finding)} | ${clean(h.suggested_fix)} |`);
    }
  }

  return lines.join('\n') + '\n';
}

async function main() {
  const args = parseArgs(process.argv);
  const apiKey = resolveApiKey();
  if (!args.dryRun && !args.aggregate && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const selected = IGCSE_OCR_ITEMS.filter((it) => args.wave === 'all' || it.wave === args.wave);
  if (selected.length === 0) {
    console.error(`ERROR: Unknown wave "${args.wave}". Valid: igcse-tb, igcse-wb, cie-tb, cie-wb, ocr-all, all`);
    process.exit(1);
  }

  const cacheDir = path.join(OUT_DIR, '_raw_chunks');
  const jobs = [];
  const itemMetaMap = new Map();
  let totalPages = 0;

  for (const item of selected) {
    const fullPath = await resolvePdfPath(item);
    if (!fullPath) {
      console.error(`MISSING PDF (local + R2): ${item.rel}`);
      process.exit(1);
    }
    const buf = fs.readFileSync(fullPath);
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const pCount = doc.getPageCount();
    totalPages += pCount;
    itemMetaMap.set(item.slug, { ...item, totalPages: pCount, resolvedPath: fullPath });

    if (!args.aggregate) {
      for (let start = 1; start <= pCount; start += args.chunkPages) {
        const end = Math.min(pCount, start + args.chunkPages - 1);
        const pagesArr = [];
        for (let p = start; p <= end; p++) pagesArr.push(p);
        const subJobs = await splitIfHeavy(doc, item, pagesArr);
        jobs.push(...subJobs);
      }
    }
  }

  if (args.aggregate) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    if (!fs.existsSync(cacheDir)) {
      console.error('ERROR: No _raw_chunks cache directory found to aggregate.');
      process.exit(1);
    }
    const allResults = fs.readdirSync(cacheDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(fs.readFileSync(path.join(cacheDir, f), 'utf8')));

    const reports = [];
    for (const item of selected) {
      const meta = itemMetaMap.get(item.slug);
      const recs = allResults.filter((r) => r.slug === item.slug);
      if (recs.length === 0) {
        console.error(`MISSING cached chunks for ${item.slug} — run its wave first!`);
        process.exit(1);
      }
      const findings = [];
      const summaries = [];
      const usage = { promptTokenCount: 0, candidatesTokenCount: 0, thoughtsTokenCount: 0 };
      for (const rec of recs) {
        if (rec.data?.summary) summaries.push(String(rec.data.summary).trim());
        if (Array.isArray(rec.data?.findings)) {
          for (const f of rec.data.findings) {
            findings.push({
              sev: String(f.sev || f.severity || 'LOW').toUpperCase(),
              page: f.page ?? '?',
              category: f.category || 'house_style_or_typo',
              finding: f.finding || '',
              suggested_fix: f.suggested_fix || '',
            });
          }
        }
        if (rec.usage) {
          usage.promptTokenCount += rec.usage.promptTokenCount || 0;
          usage.candidatesTokenCount += rec.usage.candidatesTokenCount || 0;
          usage.thoughtsTokenCount += rec.usage.thoughtsTokenCount || 0;
        }
      }
      const counts = { HIGH: 0, MED: 0, LOW: 0 };
      for (const f of findings) counts[f.sev] = (counts[f.sev] || 0) + 1;
      const rep = {
        wave: meta.wave,
        unitId: meta.unitId,
        slug: meta.slug,
        kind: meta.kind,
        title: meta.title,
        board: meta.board,
        rel: meta.rel,
        totalPages: meta.totalPages,
        summaries,
        findings,
        counts,
        usage,
      };
      reports.push(rep);
      fs.writeFileSync(path.join(OUT_DIR, `${item.slug}_report.md`), renderItemReport(rep), 'utf8');
    }

    const generated_at = new Date().toISOString();
    const masterMd = renderMasterReport(reports, { generated_at });
    const masterPath = path.join(OUT_DIR, 'IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md');
    fs.writeFileSync(masterPath, masterMd, 'utf8');
    fs.writeFileSync(
      path.join(OUT_DIR, 'igcse_ocr_pdfs_vision_summary.json'),
      JSON.stringify({ generated_at, model: MODEL, totalPdfs: reports.length, totalPages, reports }, null, 2) + '\n',
      'utf8'
    );
    try {
      fs.mkdirSync(path.dirname(DRIVE_MIRROR), { recursive: true });
      fs.writeFileSync(DRIVE_MIRROR, masterMd, 'utf8');
      console.log(`   ☁️ Mirrored Master Report to ${DRIVE_MIRROR}`);
    } catch (err) {
      console.warn(`   ⚠️ Could not mirror to Drive: ${err.message}`);
    }
    const hi = reports.reduce((s, r) => s + r.counts.HIGH, 0);
    const md = reports.reduce((s, r) => s + r.counts.MED, 0);
    const lo = reports.reduce((s, r) => s + r.counts.LOW, 0);
    const leaks = reports.reduce((s, r) => s + r.findings.filter((f) => f.category === 'school_anonymity_leak').length, 0);
    console.log(`\n🎉 International & Ancient Vision Proofread AGGREGATED: ${reports.length} PDFs (${totalPages}p) | Anonymity leaks: ${leaks}`);
    console.log(`   Totals: HIGH=${hi} · MED=${md} · LOW=${lo}`);
    console.log(`   Master Report: ${masterPath}`);
    return;
  }

  const groups = packGroups(jobs);
  const estInTok = totalPages * 1450;
  const estOutTok = totalPages * 60;
  const estThTok = totalPages * 650;
  const estGbp = ((estInTok / 1e6) * GBP_PER_M_IN + ((estOutTok + estThTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  console.log(`📚 International & Ancient Vision Manifest (${args.wave}): ${selected.length} PDFs (${totalPages} pages)`);
  console.log(`   Chunks/requests: ${jobs.length} packed into ${groups.length} Batch job(s)`);
  console.log(`   Est. Batch tokens: ~${estInTok.toLocaleString()} in / ~${(estOutTok + estThTok).toLocaleString()} out+thought -> ~£${estGbp}`);

  if (totalPages > HARD_PAGE_CAP) {
    console.error(`ABORT: totalPages=${totalPages} exceeds HARD_PAGE_CAP=${HARD_PAGE_CAP}. Run per-wave (--wave=igcse-tb, igcse-wb, cie-tb, cie-wb, ocr-all) then --wave=all --aggregate.`);
    process.exit(1);
  }
  if (args.dryRun) {
    console.log('   (Dry-run complete — 0 API calls sent.)');
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });

  const pendingGroups = [];
  let cachedCount = 0;

  for (let gi = 0; gi < groups.length; gi++) {
    const grp = groups[gi];
    const remaining = [];
    for (const j of grp) {
      const cf = path.join(cacheDir, `${j.id}.json`);
      if (args.resume && fs.existsSync(cf)) {
        cachedCount++;
      } else {
        remaining.push(j);
      }
    }
    if (remaining.length > 0) pendingGroups.push({ idx: gi + 1, jobs: remaining });
  }

  console.log(`🚀 Running ${pendingGroups.length} Batch group(s) (${cachedCount} cached chunks skipped)...`);
  const CONC = 4;
  for (let i = 0; i < pendingGroups.length; i += CONC) {
    const wave = pendingGroups.slice(i, i + CONC);
    const waveRes = await Promise.all(wave.map((g) => runBatchGroup(apiKey, g.jobs, `${args.wave}-b${g.idx}`)));
    for (const grpRes of waveRes) {
      for (const r of grpRes) {
        const rec = { id: r.job.id, slug: r.job.slug, data: r.data, usage: r.usage };
        fs.writeFileSync(path.join(cacheDir, `${r.job.id}.json`), JSON.stringify(rec), 'utf8');
      }
    }
  }
  console.log(`✅ Wave "${args.wave}" complete (${selected.length} PDFs, ${totalPages} pages cached to ${cacheDir}).`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
