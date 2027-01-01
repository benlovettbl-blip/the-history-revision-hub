#!/usr/bin/env node
/**
 * scripts/audit_kdp_colour_vision.mjs
 *
 * Independent external AI visual & editorial proofreader for HistoryStep KDP
 * Full-Colour Visual Revision Guide & Active Recall Books (Theme C, 8.5×11 in).
 * Sends every rendered interior page (p01..pN) + wraparound cover in batches of 4 to
 * Google Gemini 4 Neon Vision (Interactions API v1beta, store: false) to catch:
 *   1. Small/cramped fonts or pages with generous space to enlarge text
 *   2. Map clarity, font size, rotation, label collisions, or over-clutter
 *   3. Unreadable scanned documents, watermarks, cropped heads, or tiny QR codes
 *   4. Awkward gaps, bottom voids, overlaps, clipping, spine/barcode defects
 *   5. Historical facts, UK English, 1918–39 window, Issue 6 Erratum, Paper 3 marks,
 *      stale page cross-references (1–94), 0 parens in >=8m models, sober academic tone
 *
 * Usage:
 *   node scripts/audit_kdp_colour_vision.mjs \
 *     --dir="temp_backups/kdp_previews_weimar_colour_v2" \
 *     --cover="temp_backups/kdp_previews_weimar_colour_v2/kdp_wrap_cover.png" \
 *     [--pages="7,12,80"] [--include-cover] [--no-cover] \
 *     [--out="audits/kdp_prelaunch_qa/weimar_colour_94p_v2_vision_audit.md"]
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
    dir: path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_colour_v2'),
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_colour_v2', 'kdp_wrap_cover.png'),
    pages: null,
    includeCover: true,
    out: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'weimar_colour_94p_v2_vision_audit.md'),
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

async function prepareJpegBase64(filePath, maxW = 1080) {
  const buf = await sharp(filePath)
    .resize({ width: maxW, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return buf.toString('base64');
}

function buildBatchPrompt(items) {
  const labels = items.map((it, idx) => `Image ${idx + 1}: ${it.label}`).join('\n');
  const isCover = items.some((it) => it.isCover);
  const hasMap = items.some((it) => [7, 9, 20, 28].includes(it.pageNo));
  return `You are an independent senior UK print book designer (Oxford / Hodder / Pearson Revise standard) and senior Edexcel GCSE History Paper 3 (Option 31: Weimar & Nazi Germany, 1918–39, 1HI0/31, 2026+ Issue 6) examiner performing a strict visual & editorial QA proofread of a 94-page full-colour 8.5×11 in Visual Revision Guide & Active Recall Book (paired with a matte wraparound cover).

Book architecture (for stale-page-reference checking — pages MUST fall within 1–94):
- pp. 1–5: Title, How to Use, Contents & Spec Checklist, Master Timeline, Story Map & Quiz Scoreboard
- pp. 6–29: Part 1 (16 lesson pages + 4 rotated full-page GIS maps on pp. 7, 9, 20, 28 + 4 Visual Focus pages on pp. 12, 17, 23, 29)
- pp. 30–33: Treaties (30), German Terms & Issue 6 Erratum (31), Who's Who 1–8 (32) & 9–16 (33)
- pp. 34–65: 16 facing Active Recall spreads (Left summary / Right 8.5mm write-in sheet — note write-in lines ARE intentional!)
- pp. 66–73: 80-Question Quiz · pp. 74–75: Answer Key
- pp. 76–85: Paper 3 Exam Masterclass (76 Quick-Map, 77 Sec A, 78 Sec B, 79 Q1, 80 Q2a, 81 Q2b, 82 Q3a, 83 Q3b+c, 84–85 Q3d)
- pp. 86–89: 4-page Fillable Visual Knowledge Organiser Timeline (+ 90-Min Exam Clock on p. 89)
- pp. 90–91: Elections Data (90) & Self-Check/SPaG (91)
- p. 92: Provenance & Image Credits · p. 93: Digital Audio Hub · p. 94: Inside Back Cover

Inspect EVERY attached image carefully:
${labels}

Check EVERY image strictly for these 5 pillars:
1. READABILITY / FONT_SIZE: Any text that looks visibly small, cramped, faint, or hard for a 14–16-year-old to read in print — OR any page (especially Model Answers pp. 79–85, Visual Focus pages, Reference tables) with enough spare vertical room that body text/bottom callout boxes could easily be enlarged slightly more.
2. MAP_QUALITY${hasMap ? ' (CRITICAL ON THIS BATCH — rotated 90° maps on pp. 7, 9, 20, 28)' : ''}: Check rotated full-page maps are cleanly rotated (turn book 90° clockwise), labels are large and sharp with zero overlaps/clipping, coastline/border geometry looks clean (no spikes/bowties), Map 3 shows ONLY concentration camps + Berlin HQ (no clutter), and Map 4 shows simple Kristallnacht cities + 3 camps + 1 clean Kindertransport arrow.
3. SOURCES / QR / IMAGES: Flag ANY unreadable photographed document/form, corner copyright watermark (e.g. "© Staatsarchiv"), cropped heads/faces, blurry/muddy archival photo, duplicate photo on same page, or visibly tiny/cramped QR code that might struggle to scan on uncoated KDP paper.
4. LAYOUT / GAP / BOTTOM_VOID / CLIP: Flag awkward vertical gaps between boxes, excessive empty space above the footer (more than ~18mm on non-write-in content pages; note Active Recall write-in sheets pp. 35,37,...65 and Fillable Timeline boxes pp. 86–89 are intentionally ruled write-in space), overlapping text, clipped descenders, bleed/trim issues, or broken alignment.
5. FACTS / UK_ENGLISH / SPEC / CROSS_REFS / TONE: Check UK English spelling ("reorganisation", "favour", "honour", "per cent", etc.), accurate 1918–39 dates (strictly ZERO post-1939 WW2 drift like Auschwitz/D-Day/Stalingrad), June 2026 Issue 6 Erratum (Concordat & Reich Church placed in KT 3.3), Paper 3 marks (1 hr 30 mins, 52 marks = 48 + 4 SPaG on Q3d ONLY; mandatory Q2a OR Q2b choice), ZERO parentheses "(...)" inside >=8-mark model answer essays (pp. 80–85), ZERO stale page cross-references (e.g. referencing p. 95/96 or wrong map/focus/model page), ZERO playful jokes/stamps (strictly sober academic tone), ZERO school-specific names, emails, or domains, and ZERO "Hinge" labels.${isCover ? '\nFor the WRAPAROUND COVER, also check: barcode box on lower-right back is PURE EMPTY WHITE, unlettered navy spine is cleanly centered (no clipped text — 94p = 5.38 mm spine must stay unlettered!), "For Edexcel GCSE" nominative phrasing, zero "6 GIS Maps" / "96p" stale text (must say 4 Giant/Rotated Maps and 94 Full-Colour Pages), balanced back-cover spacing, crisp cover photo.' : ''}

SEVERITY RULES:
- HIGH: Must fix before printing (overlap, clip, illegible scan/watermark, wrong date/fact/mark/stale page ref, post-1939 drift, parentheses in >=8m model essay, barcode/spine violation, school name, map clutter/spike/collision, major empty void > 24mm on non-write-in page).
- MED: Should fix for commercial polish (noticeably small/cramped font, bottom void ~18–24mm where model font or bottom box could grow, slightly small QR code, minor spacing/alignment issue, weak contrast, awkward phrasing).
- LOW: Optional micro-polish (minor aesthetic suggestion only).

Do NOT invent issues where a page looks balanced, accurate, and Oxford/Hodder print-ready. Note that "turn book 90° clockwise" maps are intentionally rotated sideways. Mark clean pages as "PASS" with empty "issues": [].
Return ONLY valid JSON matching this exact schema (no prose outside JSON):
{
  "pages": [
    {
      "page": "<label exactly as listed above>",
      "status": "PASS",
      "issues": [
        {
          "severity": "HIGH",
          "category": "FONT_SIZE",
          "detail": "Exact location and description of what you see",
          "fix": "Concise actionable fix"
        }
      ]
    }
  ]
}`;
}

async function callGeminiBatch({ apiKey, model, items }) {
  const content = [{ type: 'text', text: buildBatchPrompt(items) }];
  for (const it of items) {
    const maxW = it.isCover ? 1500 : ([7, 9, 20, 28].includes(it.pageNo) ? 1300 : 1080);
    const data = await prepareJpegBase64(it.filePath, maxW);
    content.push({ type: 'image', data, mime_type: 'image/jpeg' });
  }

  const candidateModels = model === 'gemini-4-neon' ? ['gemini-4-neon', 'gemini-helium'] : [model];
  let lastErr = null;

  for (const m of candidateModels) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          signal: AbortSignal.timeout(110000),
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
          if (res.status === 404 || res.status === 400) break;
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

  console.log(`[COLOUR-VISION] Auditing ${items.length} interior page(s)${args.includeCover ? ' + cover' : ''} across ${batches.length} batch(es) using ${args.model} (concurrency=${args.concurrency})...`);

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
      console.log(`[COLOUR-VISION] Batch ${idx + 1}/${batches.length} (${lbl}) -> ${res.modelUsed}: ${issuesCount} issue(s) (${hiMedCount} HIGH/MED)`);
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
    '# Weimar & Nazi Germany 94p v2 Full-Colour Visual Revision Guide — External Gemini Vision Proofread',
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

  console.log(`\n[COLOUR-VISION] DONE — ${high.length} HIGH · ${med.length} MED · ${low.length} LOW | Report: ${args.out}`);
  if (high.length || med.length) {
    console.log('\n--- HIGH & MED ISSUES ---');
    for (const it of [...high, ...med]) {
      console.log(`[${it.severity}] ${it.page} (${it.category}): ${it.detail} -> ${it.fix}`);
    }
  }
}

main().catch((err) => {
  console.error('❌ COLOUR VISION AUDIT FAILED:', err.message || err);
  process.exit(1);
});
