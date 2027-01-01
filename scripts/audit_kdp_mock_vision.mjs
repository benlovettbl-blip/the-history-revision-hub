#!/usr/bin/env node
/**
 * scripts/audit_kdp_mock_vision.mjs
 *
 * Independent external AI visual & editorial proofreader for HistoryStep KDP Mock Workbooks.
 * Sends every rendered interior page (p01..p96) + wraparound cover in batches of 4 to
 * Google Gemini 4 Neon Vision (Interactions API v1beta, store: false) to catch:
 *   1. Awkward gaps between boxes / floating elements
 *   2. Excessive blank space above the footer
 *   3. Overlaps, cut-offs, clipped text, stretched flex headers, or broken alignment
 *   4. Typos, historical date errors, factual mistakes, inconsistent marks, or poor readability
 *
 * Usage:
 *   node scripts/audit_kdp_mock_vision.mjs \
 *     --dir="temp_backups/kdp_previews_medicine_mock_bw/all_96" \
 *     --cover="temp_backups/kdp_previews_medicine_mock_bw/cover_wrap.png" \
 *     [--pages="5,23,96"] [--include-cover] \
 *     [--out="audits/kdp_prelaunch_qa/medicine_mock_bw_96p_vision_audit.md"]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const out = {
    dir: path.join(ROOT, 'temp_backups', 'kdp_previews_medicine_mock_bw', 'all_96'),
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_medicine_mock_bw', 'cover_wrap.png'),
    pages: null,
    includeCover: true,
    out: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'medicine_mock_bw_96p_vision_audit.md'),
    batchSize: 4,
    concurrency: 3,
    model: 'gemini-4-neon',
  };
  for (const a of argv) {
    if (a.startsWith('--dir=')) out.dir = path.resolve(a.slice('--dir='.length).trim());
    else if (a.startsWith('--cover=')) out.cover = path.resolve(a.slice('--cover='.length).trim());
    else if (a.startsWith('--pages=')) {
      out.pages = a
        .slice('--pages='.length)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      out.includeCover = false;
    } else if (a === '--include-cover') out.includeCover = true;
    else if (a === '--no-cover') out.includeCover = false;
    else if (a.startsWith('--out=')) out.out = path.resolve(a.slice('--out='.length).trim());
    else if (a.startsWith('--batch-size=')) out.batchSize = Math.max(1, Math.min(6, Number(a.slice('--batch-size='.length)) || 4));
    else if (a.startsWith('--concurrency=')) out.concurrency = Math.max(1, Math.min(5, Number(a.slice('--concurrency='.length)) || 3));
    else if (a.startsWith('--model=')) out.model = a.slice('--model='.length).trim();
  }
  return out;
}

function loadGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (!fs.existsSync(p)) continue;
    const raw = fs.readFileSync(p, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  throw new Error('GEMINI_API_KEY not found in environment or .env.local');
}

function extractModelText(json) {
  const fromSteps = (json.steps || [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content || [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text || '')
    .join('\n')
    .trim();
  if (fromSteps) return fromSteps;
  if (typeof json.output_text === 'string' && json.output_text.trim()) return json.output_text.trim();
  return '';
}

function parseJsonLoose(txt) {
  const cleaned = String(txt || '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {}
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {}
  }
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch {}
  }
  return null;
}

async function prepareJpegBase64(filePath, maxW = 1050) {
  const buf = await sharp(filePath)
    .resize({ width: maxW, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return buf.toString('base64');
}

function buildBatchPrompt(items) {
  const labels = items.map((it, idx) => `Image ${idx + 1}: ${it.label}`).join('\n');
  const isCover = items.some((it) => it.label.includes('COVER'));
  return `You are an independent senior UK print book designer (Oxford / Hodder / Pearson Revise standard) and senior Edexcel GCSE History (1HI0/11) examiner performing a strict visual & editorial QA audit of a 96-page A4 monochrome Exam Practice & Unseen Mock Workbook (paired with a colour wraparound cover).

Inspect EVERY attached image carefully:
${labels}

Check EVERY image strictly for these defects:
1. GAP: Any awkward, uneven, or stretched white vertical gap between boxes, headings, cards, or floating elements (including inside back cover panels or between a heading and its content).
2. BOTTOM_VOID: Excessive blank white empty space at the bottom of the page above the footer (more than ~16-18mm on normal text/reference/model/mark-scheme pages; note that ruled exam writing pages ARE expected to be mostly ruled lines down to the bottom, and Title page / Mock covers should still feel balanced).
3. OVERLAP / CLIP: Any overlapping text/lines, clipped descenders, overflow off the box/page edge, cropped photos cutting off heads/key subjects, or text too close to trim/spine/barcode.
4. ALIGNMENT: Stretched flex headers (e.g. checkboxes pushed to opposite ends), uneven grid rows, broken borders, misaligned columns, or inconsistent visual weight.
5. TYPO / FACT: Any spelling error (use UK English: "anaesthetic", "haemorrhage", "organisation", etc.), wrong historical date (e.g. Great Plague is 1665 not 1865; Vesalius 1543; Harvey 1628; Jenner 1796; Simpson 1847; Snow 1854; Pasteur 1861; Lister 1865; Public Health Act 1875; Salvarsan 606 1909; Penicillin 1928–44; NHS 1948; DNA 1953), arithmetic/mark-total mismatch (Paper 1 total = 52 incl. 4 SPaG on Q5/Q6 only; Grade 4: 30–33, Grade 7: 40–42, Grade 8: 42–43, Grade 9: 44–46+), or page-reference contradiction.
6. READABILITY: Body text visibly cramped/tiny, illegible contrast, muddy photo, or overly crowded table cells.${isCover ? '\nFor the WRAPAROUND COVER, also check: barcode box is pure empty white, spine text centered with breathing room, "FOR EDEXCEL" nominative wording, zero truncated text, clean back-cover vertical balance.' : ''}

SEVERITY RULES:
- HIGH: Must fix before printing (broken layout, overlap, clip, date/fact/mark error, large gap > 20mm between boxes or bottom void > 22mm on content page, barcode/spine violation).
- MED: Should fix for commercial polish (noticeable uneven spacing ~13–20mm, bottom void ~17–22mm, minor alignment flaw, awkward phrasing, weak contrast, cramped line spacing).
- LOW: Optional micro-polish (tiny aesthetic suggestion).

Do NOT invent issues where a page looks balanced and publication-grade. Mark clean pages as "PASS" with empty "issues": [].
Return ONLY valid JSON matching this exact schema (no prose outside JSON):
{
  "pages": [
    {
      "page": "<label exactly as listed above>",
      "status": "PASS",
      "issues": [
        {
          "severity": "HIGH",
          "category": "GAP",
          "detail": "Exact location and description of what you see",
          "fix": "Concise actionable fix"
        }
      ]
    }
  ]
}`;
}

async function callGeminiBatch({ apiKey, model, items }) {
  const isCoverBatch = items.some((it) => it.isCover);
  const content = [{ type: 'text', text: buildBatchPrompt(items) }];
  for (const it of items) {
    const data = await prepareJpegBase64(it.filePath, it.isCover ? 1400 : 1050);
    content.push({ type: 'image', data, mime_type: 'image/jpeg' });
  }

  const candidateModels = model === 'gemini-4-neon' ? ['gemini-4-neon', 'gemini-helium'] : [model];
  let lastErr = null;

  for (const m of candidateModels) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          signal: AbortSignal.timeout(90000),
          headers: {
            'x-goog-api-key': apiKey,
            'Content-Type': 'application/json',
            'Api-Revision': '2026-05-20',
          },
          body: JSON.stringify({
            model: m,
            store: false,
            input: [{ type: 'user_input', content }],
          }),
        });
        if (!res.ok) {
          const bodyTxt = await res.text().catch(() => '');
          lastErr = new Error(`HTTP ${res.status} (${m}): ${bodyTxt.slice(0, 260)}`);
          if (res.status === 404 || res.status === 400) break; // try fallback model
          await new Promise((r) => setTimeout(r, 1500 * attempt));
          continue;
        }
        const json = await res.json();
        const text = extractModelText(json);
        const parsed = parseJsonLoose(text);
        if (parsed && Array.isArray(parsed.pages)) {
          return { modelUsed: m, pages: parsed.pages, usage: json.usage || null };
        }
        lastErr = new Error(`Unparseable JSON from ${m}: ${text.slice(0, 240)}`);
      } catch (err) {
        lastErr = err;
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }
  throw lastErr || new Error(`Vision audit failed for batch: ${items.map((x) => x.label).join(', ')}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const apiKey = loadGeminiApiKey();

  const items = [];
  if (fs.existsSync(args.dir)) {
    const files = fs
      .readdirSync(args.dir)
      .filter((f) => /^p\d+\.png$/i.test(f))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
    for (const f of files) {
      const pNo = Number(f.match(/\d+/)[0]);
      if (args.pages && !args.pages.includes(pNo)) continue;
      items.push({ label: `Page ${pNo}`, pageNo: pNo, isCover: false, filePath: path.join(args.dir, f) });
    }
  } else {
    throw new Error(`Previews directory not found: ${args.dir}`);
  }

  const batches = [];
  if (args.includeCover && fs.existsSync(args.cover)) {
    batches.push([{ label: 'WRAPAROUND COVER (Back + Spine + Front)', pageNo: 0, isCover: true, filePath: args.cover }]);
  }
  for (let i = 0; i < items.length; i += args.batchSize) {
    batches.push(items.slice(i, i + args.batchSize));
  }

  console.log(`[VISION] Auditing ${items.length} interior page(s)${args.includeCover ? ' + cover' : ''} across ${batches.length} batch(es) using ${args.model} (concurrency=${args.concurrency})...`);

  const results = new Array(batches.length);
  let nextIdx = 0;
  const modelsUsed = new Set();

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= batches.length) return;
      const batch = batches[idx];
      const lbl = batch.map((x) => x.label).join(', ');
      const res = await callGeminiBatch({ apiKey, model: args.model, items: batch });
      modelsUsed.add(res.modelUsed);
      results[idx] = res;
      const issuesCount = res.pages.reduce((n, p) => n + (p.issues?.length || 0), 0);
      const hiMedCount = res.pages.reduce((n, p) => n + (p.issues || []).filter((i) => i.severity === 'HIGH' || i.severity === 'MED').length, 0);
      console.log(`[VISION] Batch ${idx + 1}/${batches.length} (${lbl}) -> ${res.modelUsed}: ${issuesCount} issue(s) (${hiMedCount} HIGH/MED)`);
    }
  }

  await Promise.all(Array.from({ length: Math.min(args.concurrency, batches.length) }, () => worker()));

  const allPages = results.flatMap((r) => r.pages);
  const allIssues = [];
  for (const p of allPages) {
    for (const iss of p.issues || []) {
      allIssues.push({ page: p.page, ...iss });
    }
  }

  const high = allIssues.filter((i) => i.severity === 'HIGH');
  const med = allIssues.filter((i) => i.severity === 'MED');
  const low = allIssues.filter((i) => i.severity === 'LOW');

  const lines = [
    '# Medicine 96p B&W Exam Practice & Unseen Mock Workbook — External AI Vision Audit',
    '',
    `- **Audited:** ${new Date().toISOString()}`,
    `- **Model(s) Used:** ${[...modelsUsed].join(', ')}`,
    `- **Scope:** ${items.length} interior page(s)${args.includeCover ? ' + Wraparound Cover' : ''}`,
    `- **Summary:** **${high.length} HIGH** · **${med.length} MED** · **${low.length} LOW** (${allPages.filter((p) => (p.issues || []).length === 0).length}/${allPages.length} pages clean PASS)`,
    '',
    '## Findings (Sorted by Severity)',
    '',
  ];

  if (!allIssues.length) {
    lines.push('All audited pages passed with **0 issues**.');
  } else {
    lines.push('| Severity | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    const rank = { HIGH: 0, MED: 1, LOW: 2 };
    const sorted = [...allIssues].sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9));
    for (const it of sorted) {
      const escCell = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
      lines.push(`| **${escCell(it.severity)}** | ${escCell(it.page)} | ${escCell(it.category)} | ${escCell(it.detail)} | ${escCell(it.fix)} |`);
    }
  }

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, lines.join('\n') + '\n', 'utf8');

  console.log(`\n[VISION] DONE — ${high.length} HIGH · ${med.length} MED · ${low.length} LOW | Report: ${args.out}`);
  if (high.length || med.length) {
    console.log('\n--- HIGH & MED ISSUES ---');
    for (const it of [...high, ...med]) {
      console.log(`[${it.severity}] ${it.page} (${it.category}): ${it.detail} -> ${it.fix}`);
    }
  }
}

main().catch((err) => {
  console.error('❌ VISION AUDIT FAILED:', err.message || err);
  process.exit(1);
});
