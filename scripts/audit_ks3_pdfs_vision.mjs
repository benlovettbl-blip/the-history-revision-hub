#!/usr/bin/env node
/**
 * scripts/audit_ks3_pdfs_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) 50%-off Batch Proofreader
 * covering ALL remaining unaudited KS3 Master Textbooks (19) and Pupil Workbooks (20)
 * across the 23 KS3 units (complementing the 7 KS3 PDFs already audited in the
 * Flagship School-Print wave).
 *
 * Modifies ZERO PDFs. Uses Gemini Batch API (50% discount) with 8-page chunks
 * (auto-halved to 4 pages if a chunk exceeds 5.5 MB raw) and `--resume` caching.
 *
 * Usage:
 *   node scripts/audit_ks3_pdfs_vision.mjs --dry-run
 *   node scripts/audit_ks3_pdfs_vision.mjs [--kind=all|textbook|workbook] [--resume]
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const PDF_SEARCH_ROOTS = [
  path.join(ROOT, 'public', 'pdfs'),
  path.join(ROOT, 'temp_backups', 'ks3_vision_cache'),
  'C:\\Projects\\historystep\\public\\pdfs',
];

const OUT_DIR = path.join(ROOT, 'audits', 'ks3_pdfs_vision');
const DRIVE_MIRROR = 'G:\\My Drive\\HistoryStep Exports\\audits\\KS3_PRINT_VISION_PROOFREAD_MASTER.md';

const MAX_BATCH_INLINE_BYTES = 11 * 1024 * 1024;
const MAX_REQUESTS_PER_BATCH = 4;
const HARD_PAGE_CAP = 750;

// Rough GBP pricing for gemini-4-neon Batch API (50% off standard, ~£0.79/USD)
const GBP_PER_M_IN = 0.80;
const GBP_PER_M_OUT = 4.00; // candidates + thoughts

const KS3_UNAUDITED_UNITS = [
  { id: 'pre_1066_britain', title: 'Pre-1066 Britain', year: 'KS3 (Y7)' },
  { id: 'medieval_lives_and_wars', title: 'Medieval Lives & Wars', year: 'KS3 (Y7)' },
  { id: 'medieval_world_connected', title: 'The Medieval World Connected', year: 'KS3 (Y7)' },
  { id: 'monarchy_religion_power', title: 'Monarchy, Religion & Power', year: 'KS3 (Y8)' },
  { id: 'stuarts_civil_war', title: 'The Stuarts & Civil War', year: 'KS3 (Y8)' },
  { id: 'early_modern_empires', title: 'Early Modern Empires', year: 'KS3 (Y8)' },
  { id: 'second_british_empire', title: 'The Second British Empire', year: 'KS3 (Y8)' },
  { id: 'age_of_revolutions', title: 'Age of Revolutions', year: 'KS3 (Y8)' },
  { id: 'industrialisation_and_empire', title: 'Industrialisation & Empire', year: 'KS3 (Y8)' },
  { id: 'australia', title: 'Colonial Australia', year: 'KS3 (Y8)' },
  { id: 'great_war', title: 'The Great War (Part 1)', year: 'KS3 (Y9)' },
  { id: 'great_war_part2', title: 'The Great War (Part 2)', year: 'KS3 (Y9)' },
  { id: 'interwar_ww2', title: 'Interwar & Second World War', year: 'KS3 (Y9)', skipTextbook: true },
  { id: 'cold_war', title: 'KS3 Cold War', year: 'KS3 (Y9)' },
  { id: 'us_civil_rights', title: 'US Civil Rights Movement', year: 'KS3 (Y9)' },
  { id: 'post_war_britain', title: 'Post-War Britain', year: 'KS3 (Y9)' },
  { id: 'russia_china_revolutions', title: 'Russia & China Revolutions', year: 'KS3 (Y9)' },
  { id: 'water_and_sanitation', title: 'Water & Sanitation', year: 'KS3' },
  { id: 'ks3_migration_britain', title: 'Migration to Britain', year: 'KS3' },
  { id: 'ks3_local_history_detective', title: 'KS3 Local History Detective', year: 'KS3' },
];

const KS3_ITEMS = [];
for (const u of KS3_UNAUDITED_UNITS) {
  if (!u.skipTextbook) {
    KS3_ITEMS.push({
      unitId: u.id,
      slug: `${u.id}_textbook`,
      kind: 'textbook',
      title: `${u.title} Master Textbook`,
      board: u.year,
      rel: `${u.id}_textbook.pdf`,
    });
  }
  KS3_ITEMS.push({
    unitId: u.id,
    slug: `${u.id}_pupil_workbook`,
    kind: 'workbook',
    title: `${u.title} Pupil Workbook`,
    board: u.year,
    rel: `${u.id}_pupil_workbook.pdf`,
  });
}

function parseArgs(argv) {
  const args = { kind: 'all', chunkPages: 8, dryRun: false, resume: false };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--kind=')) args.kind = a.slice(7).trim().toLowerCase();
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(2, Number(a.slice(14)) || 8);
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--resume') args.resume = true;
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

function resolvePdfPath(item) {
  for (const root of PDF_SEARCH_ROOTS) {
    const flat = path.join(root, item.rel);
    if (fs.existsSync(flat)) return flat;
    const sub = path.join(root, item.unitId, item.rel);
    if (fs.existsSync(sub)) return sub;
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
    ? 'This is a consumable KS3 Pupil Workbook: intentional blank ruled write-in lines, Cornell note boxes, blank outline maps, and drawing grids are EXPECTED — only flag missing/collapsed lines, fact-leaks inside prompts, colliding/overlapping task headers, or broken chronology.'
    : 'This is a pure-narrative KS3 Classroom Master Textbook: flag stray source rubrics, `[1.3]` pill leaks, vocab ribbons, internal production labels, or corporate AI phrasing.';

  return `You are a senior UK print production proofreader, safeguarding reviewer, and History Head of Department inspecting a slice of HistoryStep's commercial KS3 school-print PDF: "${item.title}" (${item.board}).

${kindNote}

EXACT PAGE MAPPING (always cite Document page numbers!):
${mapping}

Inspect EVERY page visually AND read ALL text carefully. Flag ONLY genuine defects (do NOT praise or pad):
1. school_anonymity_leak (HIGH): ANY occurrence of a specific real-world school name, private school email domains, teacher surnames, school phone numbers, school crest, or non-generic school branding.
2. historical_fact_error (HIGH/MED): Wrong dates, misattributed discoveries/treaties, factual errors, anachronisms, or internal contradictions (including multi-perspective accuracy and respecting colonised/Indigenous/working-class voices).
3. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Caption contradicting photo/engraving, broken/blank image boxes, severed heads, watermarks, museum colour bars/rulers, colliding SVG/map labels, dropped map polygons.
4. layout_overflow (HIGH/MED): Clipped/truncated paragraphs, overlapping boxes/headers, broken pagination, unintended huge empty voids (>30% non-write-in area), missing write-in lines on workbooks, unrendered glyphs.
5. house_style_or_typo (MED/LOW): Visible "Hinge" labels (must be "Class Discussion" / "Quick Check"), US spellings (color, toward, judgment, airplane, -ize, Center-Spine), stray markdown (** or *), typos, placeholder text, broken QR/characters.

Return ONLY valid JSON:
{
  "summary": "1 concise sentence describing slice quality",
  "findings": [
    {
      "sev": "HIGH" | "MED" | "LOW",
      "page": "<integer Document page>",
      "category": "school_anonymity_leak" | "historical_fact_error" | "caption_photo_conflict" | "image_crop_or_mismatch" | "layout_overflow" | "house_style_or_typo",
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
        display_name: `ks3-vis-${label}-${Date.now()}`,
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

  for (let poll = 1; poll <= 360; poll++) {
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
    `# KS3 Print Vision Proofread — ${item.title}`,
    '',
    `- **Slug:** \`${item.slug}\``,
    `- **Stage:** ${item.board}`,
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
    leaks: acc.leaks + r.findings.filter((f) => f.category === 'school_anonymity_leak').length,
    inTok: acc.inTok + r.usage.promptTokenCount,
    outTok: acc.outTok + r.usage.candidatesTokenCount,
    thTok: acc.thTok + r.usage.thoughtsTokenCount,
  }), { pages: 0, HIGH: 0, MED: 0, LOW: 0, leaks: 0, inTok: 0, outTok: 0, thTok: 0 });
  const estCostGbp = ((totals.inTok / 1e6) * GBP_PER_M_IN + ((totals.outTok + totals.thTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  const lines = [
    '# HistoryStep KS3 School-Print PDF Vision Proofread — Master Executive Report',
    '',
    `- **Generated:** ${meta.generated_at}`,
    `- **Model:** \`${MODEL}\` (50%-off Batch mode, strictly read-only — 0 PDFs modified)`,
    `- **Scope:** ${sorted.length} remaining KS3 PDFs (**${totals.pages} pages**) — completes **100% (23/23)** KS3 unit coverage alongside the 7 KS3 PDFs audited in the Flagship wave`,
    `- **School Anonymity Leaks:** **${totals.leaks}**`,
    `- **Totals:** **${totals.HIGH} HIGH** · **${totals.MED} MED** · **${totals.LOW} LOW** (${totals.HIGH + totals.MED + totals.LOW} findings)`,
    `- **Tokens:** Input \`${totals.inTok.toLocaleString()}\` · Output \`${totals.outTok.toLocaleString()}\` · Thoughts \`${totals.thTok.toLocaleString()}\` (est. ~£${estCostGbp})`,
    '',
    '## Summary Matrix (Sorted by HIGH Defects)',
    '',
    '| Item | Stage | Kind | Pages | HIGH | MED | LOW | Report |',
    '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const r of sorted) {
    lines.push(`| ${r.title} | ${r.board} | \`${r.kind}\` | ${r.totalPages} | **${r.counts.HIGH}** | ${r.counts.MED} | ${r.counts.LOW} | \`${r.slug}_report.md\` |`);
  }

  lines.push('', '## All HIGH-Severity Defects (Action Queue)', '');
  const allHigh = [];
  for (const r of sorted) {
    for (const f of r.findings) {
      if (f.sev === 'HIGH') allHigh.push({ slug: r.slug, title: r.title, ...f });
    }
  }
  if (allHigh.length === 0) {
    lines.push('✅ Zero HIGH-severity defects found across all audited KS3 school-print PDFs!');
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

  const selected = KS3_ITEMS.filter((it) => args.kind === 'all' || it.kind === args.kind);
  const jobs = [];
  const itemMetaMap = new Map();
  let totalPages = 0;

  for (const item of selected) {
    const fullPath = resolvePdfPath(item);
    if (!fullPath) {
      console.error(`MISSING PDF: ${item.rel}`);
      process.exit(1);
    }
    const buf = fs.readFileSync(fullPath);
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const pCount = doc.getPageCount();
    totalPages += pCount;
    itemMetaMap.set(item.slug, { ...item, totalPages: pCount, resolvedPath: fullPath });

    for (let start = 1; start <= pCount; start += args.chunkPages) {
      const end = Math.min(pCount, start + args.chunkPages - 1);
      const pagesArr = [];
      for (let p = start; p <= end; p++) pagesArr.push(p);
      let sliceBuf = await slicePdfPages(doc, pagesArr);
      if (sliceBuf.length > 5.5 * 1024 * 1024 && pagesArr.length > 4) {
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

  const groups = packGroups(jobs);
  const estInTok = totalPages * 1450;
  const estOutTok = totalPages * 60;
  const estThTok = totalPages * 650;
  const estGbp = ((estInTok / 1e6) * GBP_PER_M_IN + ((estOutTok + estThTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  console.log(`📚 KS3 School-Print Manifest (${args.kind}): ${selected.length} PDFs (${totalPages} pages)`);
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
  const CONC = 3;
  for (let i = 0; i < pendingGroups.length; i += CONC) {
    const wave = pendingGroups.slice(i, i + CONC);
    const waveRes = await Promise.all(wave.map((g) => runBatchGroup(apiKey, g.jobs, `${args.kind}-b${g.idx}`)));
    for (const grpRes of waveRes) {
      for (const r of grpRes) {
        const rec = { id: r.job.id, slug: r.job.slug, data: r.data, usage: r.usage };
        fs.writeFileSync(path.join(cacheDir, `${r.job.id}.json`), JSON.stringify(rec), 'utf8');
        allResults.push(rec);
      }
    }
  }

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
    const rep = { unitId: meta.unitId, slug: meta.slug, kind: meta.kind, title: meta.title, board: meta.board, rel: meta.rel, totalPages: meta.totalPages, summaries, findings, counts, usage };
    reports.push(rep);
    fs.writeFileSync(path.join(OUT_DIR, `${item.slug}_report.md`), renderItemReport(rep), 'utf8');
  }

  const generated_at = new Date().toISOString();
  const masterMd = renderMasterReport(reports, { generated_at });
  const masterPath = path.join(OUT_DIR, 'KS3_PRINT_VISION_PROOFREAD_MASTER.md');
  fs.writeFileSync(masterPath, masterMd, 'utf8');
  fs.writeFileSync(
    path.join(OUT_DIR, 'ks3_pdfs_vision_summary.json'),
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
  console.log(`\n🎉 KS3 Vision Proofread DONE: ${reports.length} PDFs (${totalPages}p) | Anonymity leaks: ${leaks}`);
  console.log(`   Totals: HIGH=${hi} · MED=${md} · LOW=${lo}`);
  console.log(`   Master Report: ${masterPath}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
