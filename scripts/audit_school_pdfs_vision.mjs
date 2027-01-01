#!/usr/bin/env node
/**
 * scripts/audit_school_pdfs_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) Batch Proofreader for
 * HistoryStep's flagship school-print PDFs (Student Colour Textbook, GCSE & KS3
 * Master Textbooks, Pupil Workbooks, and Paired Mock Paper + Mark Scheme packs).
 *
 * Modifies ZERO PDFs. Uses Gemini Batch API (50% discount) with 8-page chunks
 * (auto-halved to 4 pages if a chunk exceeds 6 MB raw) and paired Paper+MS
 * requests so Gemini checks question-to-mark-scheme alignment directly.
 *
 * Usage:
 *   node scripts/audit_school_pdfs_vision.mjs --dry-run
 *   node scripts/audit_school_pdfs_vision.mjs [--pdf-root="C:\Projects\historystep\public\pdfs"] [--group=textbooks|workbooks|mocks|all]
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_PDF_ROOT = 'C:\\Projects\\historystep\\public\\pdfs';
const OUT_DIR = path.join(ROOT, 'audits', 'school_pdfs_vision');
const DRIVE_MIRROR = 'G:\\My Drive\\HistoryStep Exports\\audits\\SCHOOL_PRINT_VISION_PROOFREAD_MASTER.md';

const MAX_BATCH_INLINE_BYTES = 11 * 1024 * 1024;
const MAX_REQUESTS_PER_BATCH = 4;
const HARD_PAGE_CAP = 750;

// Rough GBP pricing for gemini-4-neon Batch API (50% off standard, ~£0.79/USD)
const GBP_PER_M_IN = 0.80;
const GBP_PER_M_OUT = 4.00; // candidates + thoughts

const FLAGSHIP_ITEMS = [
  // Student Colour Textbook (1)
  { group: 'textbooks', slug: 'eee_student_textbook', kind: 'student_textbook', title: 'Early Elizabethan England 80p Student Colour Textbook', board: 'Edexcel GCSE 1HI0/B4', rel: 'eee_student_textbook.pdf' },
  // GCSE Master Textbooks (9)
  { group: 'textbooks', slug: 'edexcel_medicine_textbook_medieval', kind: 'textbook', title: 'Medicine in Britain — Medieval Master Textbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_textbook_medieval.pdf' },
  { group: 'textbooks', slug: 'edexcel_medicine_textbook_modern', kind: 'textbook', title: 'Medicine in Britain — Modern Master Textbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_textbook_modern.pdf' },
  { group: 'textbooks', slug: 'edexcel_medicine_textbook_western_front', kind: 'textbook', title: 'Medicine — Western Front Master Textbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_textbook_western_front.pdf' },
  { group: 'textbooks', slug: 'weimar_nazi_germany_textbook', kind: 'textbook', title: 'Weimar & Nazi Germany Master Textbook', board: 'Edexcel GCSE 1HI0/31', rel: 'weimar_nazi_germany_textbook.pdf' },
  { group: 'textbooks', slug: 'gcse_cold_war_textbook_kt1', kind: 'textbook', title: 'GCSE Cold War KT1 Master Textbook', board: 'Edexcel GCSE 1HI0/P4', rel: 'gcse_cold_war_textbook_KT1.pdf' },
  { group: 'textbooks', slug: 'cme_new_textbook', kind: 'textbook', title: 'Conflict in the Middle East Master Textbook', board: 'Edexcel GCSE 1HI0/P5', rel: 'cme_new_textbook.pdf' },
  { group: 'textbooks', slug: 'crime_punishment_textbook', kind: 'textbook', title: 'Crime & Punishment Master Textbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_textbook.pdf' },
  { group: 'textbooks', slug: 'aqa_germany_textbook', kind: 'textbook', title: 'AQA Germany 1890–1945 Master Textbook', board: 'AQA GCSE 8145/1A/B', rel: 'aqa_germany_textbook.pdf' },
  { group: 'textbooks', slug: 'aqa_cold_war_textbook', kind: 'textbook', title: 'AQA Cold War Master Textbook', board: 'AQA GCSE 8145/1B/E', rel: 'aqa_cold_war_textbook.pdf' },
  // KS3 Master Textbooks (4)
  { group: 'textbooks', slug: 'interwar_ww2_textbook', kind: 'textbook', title: 'KS3 Interwar & WWII Master Textbook', board: 'KS3 (Y9)', rel: 'interwar_ww2_textbook.pdf' },
  { group: 'textbooks', slug: 'the_shoah_textbook', kind: 'textbook', title: 'KS3 The Shoah Master Textbook', board: 'KS3 (Y9)', rel: 'the_shoah_textbook.pdf' },
  { group: 'textbooks', slug: 'medieval_england_textbook', kind: 'textbook', title: 'KS3 Medieval England Master Textbook', board: 'KS3 (Y7)', rel: 'medieval_england_textbook.pdf' },
  { group: 'textbooks', slug: 'first_british_empire_textbook', kind: 'textbook', title: 'KS3 First British Empire Master Textbook', board: 'KS3 (Y7/Y8)', rel: 'first_british_empire_textbook.pdf' },
  // Flagship Pupil Workbooks (6)
  { group: 'workbooks', slug: 'weimar_nazi_germany_pupil_workbook', kind: 'workbook', title: 'Weimar & Nazi Germany Pupil Workbook', board: 'Edexcel GCSE 1HI0/31', rel: 'weimar_nazi_germany_pupil_workbook.pdf' },
  { group: 'workbooks', slug: 'edexcel_medicine_pupil_workbook_western_front', kind: 'workbook', title: 'Medicine Western Front Pupil Workbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_pupil_workbook_western_front.pdf' },
  { group: 'workbooks', slug: 'crime_punishment_pupil_workbook', kind: 'workbook', title: 'Crime & Punishment Pupil Workbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_pupil_workbook.pdf' },
  { group: 'workbooks', slug: 'the_shoah_pupil_workbook', kind: 'workbook', title: 'KS3 The Shoah Pupil Workbook', board: 'KS3 (Y9)', rel: 'the_shoah_pupil_workbook.pdf' },
  { group: 'workbooks', slug: 'first_british_empire_pupil_workbook', kind: 'workbook', title: 'KS3 First British Empire Pupil Workbook', board: 'KS3 (Y7/Y8)', rel: 'first_british_empire_pupil_workbook.pdf' },
  { group: 'workbooks', slug: 'medieval_england_pupil_workbook', kind: 'workbook', title: 'KS3 Medieval England Pupil Workbook', board: 'KS3 (Y7)', rel: 'medieval_england_pupil_workbook.pdf' },
  // Paired Mock Exam Packs (6 pairs = 12 PDFs)
  {
    group: 'mocks',
    slug: 'mock_pair_edexcel_medicine_a',
    kind: 'mock_pair',
    title: 'Edexcel Medicine Mock A (2026 Predict) Paper + Mark Scheme',
    board: 'Edexcel GCSE 1HI0/11 (52 marks total = 48 + 4 SPaG)',
    relPaper: 'mocks/edexcel_medicine/mock_a_2026_predict.pdf',
    relMs: 'mocks/edexcel_medicine/mock_a_2026_predict_mark_scheme.pdf',
  },
  {
    group: 'mocks',
    slug: 'mock_pair_weimar_nazi_1',
    kind: 'mock_pair',
    title: 'Edexcel Weimar & Nazi Germany Mock 1 Paper + Mark Scheme',
    board: 'Edexcel GCSE 1HI0/31 (52 marks total = 48 + 4 SPaG)',
    relPaper: 'mocks/weimar_nazi_germany/mock_notebook_1.pdf',
    relMs: 'mocks/weimar_nazi_germany/mock_notebook_1_mark_scheme.pdf',
  },
  {
    group: 'mocks',
    slug: 'mock_pair_gcse_cold_war_a',
    kind: 'mock_pair',
    title: 'Edexcel Cold War Mock A Paper + Mark Scheme',
    board: 'Edexcel GCSE 1HI0/P4 (32 marks, 0 SPaG)',
    relPaper: 'mocks/gcse_cold_war/gcse_cold_war_mock_a.pdf',
    relMs: 'mocks/gcse_cold_war/gcse_cold_war_mock_a_mark_scheme.pdf',
  },
  {
    group: 'mocks',
    slug: 'mock_pair_cme_a',
    kind: 'mock_pair',
    title: 'Edexcel Conflict in the Middle East Mock A Paper + Mark Scheme',
    board: 'Edexcel GCSE 1HI0/P5 (32 marks, 0 SPaG)',
    relPaper: 'mocks/cme_new/cme_mock_a.pdf',
    relMs: 'mocks/cme_new/cme_mock_a_mark_scheme.pdf',
  },
  {
    group: 'mocks',
    slug: 'mock_pair_aqa_germany_1',
    kind: 'mock_pair',
    title: 'AQA Germany Mock 1 Paper + Mark Scheme',
    board: 'AQA GCSE 8145/1A/B (40 marks)',
    relPaper: 'mocks/aqa_germany/aqa_germany_mock_1_paper.pdf',
    relMs: 'mocks/aqa_germany/aqa_germany_mock_1_markscheme.pdf',
  },
  {
    group: 'mocks',
    slug: 'mock_pair_aqa_health_1',
    kind: 'mock_pair',
    title: 'AQA Health & the People Mock 1 Paper + Mark Scheme',
    board: 'AQA GCSE 8145/2A/A (44 marks = 40 + 4 SPaG)',
    relPaper: 'mocks/aqa_health_people/aqa_health_people_mock_1_paper.pdf',
    relMs: 'mocks/aqa_health_people/aqa_health_people_mock_1_markscheme.pdf',
  },
];

function parseArgs(argv) {
  const args = { pdfRoot: DEFAULT_PDF_ROOT, group: 'all', chunkPages: 8, dryRun: false, resume: false };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--pdf-root=')) args.pdfRoot = a.slice(11).trim();
    else if (a.startsWith('--group=')) args.group = a.slice(8).trim().toLowerCase();
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(2, Number(a.slice(14)) || 8);
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--resume') args.resume = true;
  }
  return args;
}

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

async function slicePdfPages(srcDoc, oneIndexedPages) {
  const out = await PDFDocument.create();
  const indices = oneIndexedPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < srcDoc.getPageCount());
  const copied = await out.copyPages(srcDoc, indices);
  for (const p of copied) out.addPage(p);
  return Buffer.from(await out.save({ useObjectStreams: true }));
}

function buildSingleDocPrompt(item, realPages) {
  const mapping = realPages.map((p, i) => `PDF slice page ${i + 1} = Document page ${p}`).join(', ');
  const kindNote = item.kind === 'workbook'
    ? 'This is a consumable Pupil Workbook: intentional blank ruled write-in lines, Cornell note boxes, and drawing grids are EXPECTED — only flag missing/collapsed lines or overlapping task headers.'
    : item.kind === 'student_textbook'
      ? 'This is a full-colour 80-page Student Textbook: verify visual polish, margins, source framing, Q1–Q5 labeling, and zero write-in lines.'
      : 'This is a pure-narrative Classroom Master Textbook: flag stray source rubrics, `[1.3]` pill leaks, vocab ribbons, or corporate AI phrasing.';

  return `You are a senior UK print production proofreader, safeguarding reviewer, and History Head of Department inspecting a slice of HistoryStep's commercial school-print PDF: "${item.title}" (${item.board}).

${kindNote}

EXACT PAGE MAPPING (always cite Document page numbers!):
${mapping}

Inspect EVERY page visually AND read ALL text carefully. Flag ONLY genuine defects (do NOT praise or pad):
1. school_anonymity_leak (HIGH): ANY occurrence of a specific real-world school name, private school email domains, teacher surnames, school phone numbers, school crest, or non-generic school branding.
2. exam_spec_or_mark_math_error (HIGH): Wrong paper/question mark totals, SPaG double-counting (e.g. "52 marks + 4 SPaG" when 52 includes SPaG), wrong Edexcel/AQA stem wording.
3. historical_fact_error (HIGH/MED): Wrong dates, misattributed discoveries/treaties, factual errors, or internal contradictions.
4. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Caption contradicting photo/engraving, broken/blank image boxes, severed heads, watermarks, colliding SVG/map labels, dropped map polygons.
5. layout_overflow (HIGH/MED): Clipped/truncated paragraphs, overlapping boxes/headers, broken pagination, unintended huge empty voids (>30% non-write-in area), missing write-in lines on workbooks.
6. house_style_or_typo (MED/LOW): Visible "Hinge" labels (must be "Class Discussion" / "Quick Check"), US spellings (color, toward, judgment, airplane, -ize), stray markdown (** or *), typos, placeholder text, broken QR/characters.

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

function buildMockPairPrompt(item, paperPages, msPages) {
  return `You are a Senior UK GCSE History Examiner & print proofreader auditing a PAIRED Mock Exam Paper (${paperPages} pp.) and its matching Mark Scheme (${msPages} pp.) for HistoryStep: "${item.title}" (${item.board}).

PDF 1 (first attachment) = EXAM PAPER (pp. 1–${paperPages})
PDF 2 (second attachment) = MARK SCHEME (pp. 1–${msPages})

Audit BOTH documents visually AND cross-check 1-to-1 parity between the Paper and Mark Scheme! Flag ONLY genuine defects:
1. school_anonymity_leak (HIGH): ANY occurrence of a specific real-world school name, private school email domains, teacher names/emails, or non-generic school branding.
2. exam_spec_or_mark_math_error (HIGH): Wrong paper total or SPaG double-counting, question numbers/letters missing or mismatched between Paper and Mark Scheme, mark allocations differing between Paper and MS, wrong Edexcel/AQA stem wording, source labels (Source A/B/C/D) disagreeing with MS or missing from Paper.
3. historical_fact_error (HIGH/MED): Factual/date errors in stems, sources, provenance, mark scheme indicative content, or WAGOLL models.
4. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Blurry/blank/cropped visual sources, watermarks, caption-to-image conflicts.
5. layout_overflow (HIGH/MED): Clipped/overlapping text, missing answer lines, cramped boxes, bad pagination.
6. house_style_or_typo (MED/LOW): Visible "Hinge" labels, US spellings, stray markdown (** or *), spelling typos.

Cite pages as "Paper p. X" or "MS p. Y" or "Paper p. X / MS p. Y".

Return ONLY valid JSON:
{
  "summary": "1-2 concise sentences confirming Paper↔MS parity and overall quality",
  "findings": [
    {
      "sev": "HIGH" | "MED" | "LOW",
      "page": "Paper p. X" | "MS p. Y",
      "category": "school_anonymity_leak" | "exam_spec_or_mark_math_error" | "historical_fact_error" | "caption_photo_conflict" | "image_crop_or_mismatch" | "layout_overflow" | "house_style_or_typo",
      "finding": "Specific concise defect quoting exact Q/MS wording",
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
        display_name: `school-vis-${label}-${Date.now()}`,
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

  for (let poll = 1; poll <= 240; poll++) {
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

function renderItemReport(item) {
  const sevRank = { HIGH: 0, MED: 1, LOW: 2 };
  const sorted = [...item.findings].sort((a, b) => (sevRank[a.sev] ?? 9) - (sevRank[b.sev] ?? 9) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true }));
  const lines = [
    `# School-Print Vision Proofread — ${item.title}`,
    '',
    `- **Slug:** \`${item.slug}\``,
    `- **Board / Stage:** ${item.board}`,
    `- **Kind:** \`${item.kind}\``,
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
    inTok: acc.inTok + r.usage.promptTokenCount,
    outTok: acc.outTok + r.usage.candidatesTokenCount,
    thTok: acc.thTok + r.usage.thoughtsTokenCount,
  }), { pages: 0, HIGH: 0, MED: 0, LOW: 0, inTok: 0, outTok: 0, thTok: 0 });
  const estCostGbp = ((totals.inTok / 1e6) * GBP_PER_M_IN + ((totals.outTok + totals.thTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  const lines = [
    '# HistoryStep School-Print PDF Vision Proofread — Master Executive Report',
    '',
    `- **Generated:** ${meta.generated_at}`,
    `- **Model:** \`${MODEL}\` (50%-off Batch mode, strictly read-only — 0 PDFs modified)`,
    `- **Scope:** ${sorted.length} flagship items (${meta.totalPhysicalPdfs} physical PDFs, **${totals.pages} pages**)`,
    `- **Totals:** **${totals.HIGH} HIGH** · **${totals.MED} MED** · **${totals.LOW} LOW** (${totals.HIGH + totals.MED + totals.LOW} findings)`,
    `- **Tokens:** Input \`${totals.inTok.toLocaleString()}\` · Output \`${totals.outTok.toLocaleString()}\` · Thoughts \`${totals.thTok.toLocaleString()}\` (est. ~£${estCostGbp})`,
    '',
    '## Summary Matrix (Sorted by HIGH Defects)',
    '',
    '| Item | Kind | Pages | HIGH | MED | LOW | Report |',
    '| :--- | :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const r of sorted) {
    lines.push(`| ${r.title} | \`${r.kind}\` | ${r.totalPages} | **${r.counts.HIGH}** | ${r.counts.MED} | ${r.counts.LOW} | \`${r.slug}_report.md\` |`);
  }

  lines.push('', '## All HIGH-Severity Defects (Action Queue)', '');
  const allHigh = [];
  for (const r of sorted) {
    for (const f of r.findings) {
      if (f.sev === 'HIGH') allHigh.push({ slug: r.slug, title: r.title, ...f });
    }
  }
  if (allHigh.length === 0) {
    lines.push('✅ Zero HIGH-severity defects found across all audited flagship school-print PDFs!');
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
  if (!args.dryRun && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const selected = FLAGSHIP_ITEMS.filter((it) => args.group === 'all' || it.group === args.group);
  const jobs = [];
  const itemMetaMap = new Map();
  let totalPages = 0;
  let totalPhysicalPdfs = 0;

  for (const item of selected) {
    if (item.kind === 'mock_pair') {
      const paperPath = path.join(args.pdfRoot, item.relPaper);
      const msPath = path.join(args.pdfRoot, item.relMs);
      if (!fs.existsSync(paperPath) || !fs.existsSync(msPath)) {
        console.error(`MISSING mock pair: ${paperPath} or ${msPath}`);
        process.exit(1);
      }
      const paperBuf = fs.readFileSync(paperPath);
      const msBuf = fs.readFileSync(msPath);
      const pDoc = await PDFDocument.load(paperBuf, { ignoreEncryption: true });
      const mDoc = await PDFDocument.load(msBuf, { ignoreEncryption: true });
      const pCount = pDoc.getPageCount();
      const mCount = mDoc.getPageCount();
      totalPages += pCount + mCount;
      totalPhysicalPdfs += 2;
      itemMetaMap.set(item.slug, { ...item, totalPages: pCount + mCount, paperPages: pCount, msPages: mCount });

      const pB64 = paperBuf.toString('base64');
      const mB64 = msBuf.toString('base64');
      jobs.push({
        id: `${item.slug}__pair`,
        slug: item.slug,
        pdfs: [{ b64: pB64 }, { b64: mB64 }],
        b64Bytes: pB64.length + mB64.length,
        pages: pCount + mCount,
        prompt: buildMockPairPrompt(item, pCount, mCount),
      });
    } else {
      const fullPath = path.join(args.pdfRoot, item.rel);
      if (!fs.existsSync(fullPath)) {
        console.error(`MISSING PDF: ${fullPath}`);
        process.exit(1);
      }
      const buf = fs.readFileSync(fullPath);
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const pCount = doc.getPageCount();
      totalPages += pCount;
      totalPhysicalPdfs += 1;
      itemMetaMap.set(item.slug, { ...item, totalPages: pCount });

      for (let start = 1; start <= pCount; start += args.chunkPages) {
        const end = Math.min(pCount, start + args.chunkPages - 1);
        const pagesArr = [];
        for (let p = start; p <= end; p++) pagesArr.push(p);
        let sliceBuf = await slicePdfPages(doc, pagesArr);
        if (sliceBuf.length > 5.5 * 1024 * 1024 && pagesArr.length > 4) {
          // Auto-halve heavy image slices to stay well below Batch inline limits
          const mid = Math.ceil(pagesArr.length / 2);
          for (const sub of [pagesArr.slice(0, mid), pagesArr.slice(mid)]) {
            const sb = await slicePdfPages(doc, sub);
            const b64 = sb.toString('base64');
            jobs.push({
              id: `${item.slug}__p${sub[0]}-${sub[sub.length - 1]}`,
              slug: item.slug,
              pdfs: [{ b64 }],
              b64Bytes: b64.length,
              pages: sub.length,
              prompt: buildSingleDocPrompt(item, sub),
            });
          }
        } else {
          const b64 = sliceBuf.toString('base64');
          jobs.push({
            id: `${item.slug}__p${start}-${end}`,
            slug: item.slug,
            pdfs: [{ b64 }],
            b64Bytes: b64.length,
            pages: pagesArr.length,
            prompt: buildSingleDocPrompt(item, pagesArr),
          });
        }
      }
    }
  }

  const groups = packGroups(jobs);
  const estInTok = totalPages * 1450;
  const estOutTok = totalPages * 60;
  const estThTok = totalPages * 650;
  const estGbp = ((estInTok / 1e6) * GBP_PER_M_IN + ((estOutTok + estThTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  console.log(`📚 Flagship School-Print Manifest (${args.group}): ${selected.length} items (${totalPhysicalPdfs} PDFs, ${totalPages} pages)`);
  console.log(`   Chunks/requests: ${jobs.length} packed into ${groups.length} Batch job(s)`);
  console.log(`   Est. Batch tokens: ~${estInTok.toLocaleString()} in / ~${(estOutTok + estThTok).toLocaleString()} out+thought -> ~£${estGbp}`);

  if (totalPages > HARD_PAGE_CAP) {
    console.error(`ABORT: totalPages=${totalPages} exceeds HARD_PAGE_CAP=${HARD_PAGE_CAP}`);
    process.exit(1);
  }
  if (args.dryRun) {
    console.log('   (Dry-run complete — 0 API calls sent.)');
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const cacheDir = path.join(OUT_DIR, '_raw_chunks');
  fs.mkdirSync(cacheDir, { recursive: true });

  const pendingGroups = [];
  const allResults = [];

  for (let gi = 0; gi < groups.length; gi++) {
    const grp = groups[gi];
    const remaining = [];
    for (const j of grp) {
      const cf = path.join(cacheDir, `${j.id}.json`);
      if (args.resume && fs.existsSync(cf)) {
        allResults.push(JSON.parse(fs.readFileSync(cf, 'utf8')));
      } else {
        remaining.push(j);
      }
    }
    if (remaining.length > 0) pendingGroups.push({ idx: gi + 1, jobs: remaining });
  }

  console.log(`🚀 Running ${pendingGroups.length} Batch group(s) (${allResults.length} cached chunks skipped)...`);
  // Run up to 3 batch groups concurrently to finish quickly while staying gentle on rate limits
  const CONC = 3;
  for (let i = 0; i < pendingGroups.length; i += CONC) {
    const wave = pendingGroups.slice(i, i + CONC);
    const waveRes = await Promise.all(wave.map((g) => runBatchGroup(apiKey, g.jobs, `${args.group}-b${g.idx}`)));
    for (const grpRes of waveRes) {
      for (const r of grpRes) {
        const rec = { id: r.job.id, slug: r.job.slug, data: r.data, usage: r.usage };
        fs.writeFileSync(path.join(cacheDir, `${r.job.id}.json`), JSON.stringify(rec), 'utf8');
        allResults.push(rec);
      }
    }
  }

  // Aggregate per-item reports
  const reports = [];
  for (const item of selected) {
    const meta = itemMetaMap.get(item.slug);
    const recs = allResults.filter((r) => r.slug === item.slug);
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
    const rep = { ...meta, summaries, findings, counts, usage };
    reports.push(rep);
    fs.writeFileSync(path.join(OUT_DIR, `${item.slug}_report.md`), renderItemReport(rep), 'utf8');
  }

  const generated_at = new Date().toISOString();
  const masterMd = renderMasterReport(reports, { generated_at, totalPhysicalPdfs });
  const masterPath = path.join(OUT_DIR, 'SCHOOL_PRINT_VISION_PROOFREAD_MASTER.md');
  fs.writeFileSync(masterPath, masterMd, 'utf8');
  fs.writeFileSync(
    path.join(OUT_DIR, 'school_pdfs_vision_summary.json'),
    JSON.stringify({ generated_at, model: MODEL, totalPhysicalPdfs, totalPages, reports }, null, 2) + '\n',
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
  console.log(`\n🎉 School-Print Vision Proofread DONE: ${reports.length} items (${totalPhysicalPdfs} PDFs, ${totalPages}p)`);
  console.log(`   Totals: HIGH=${hi} · MED=${md} · LOW=${lo}`);
  console.log(`   Master Report: ${masterPath}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
