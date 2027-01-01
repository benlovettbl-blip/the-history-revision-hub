#!/usr/bin/env node
/**
 * scripts/audit_primary_pdfs_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) 50%-off Batch Proofreader
 * covering ALL 12 KS2 units (24 PDFs: 12 Illustrated Textbooks + 12 Pupil Workbooks = 408p)
 * and ALL 6 KS1 units (30 core print PDFs: Storybook, Floorbook Pack, KO & Working Wall,
 * Table Cards, Teacher Quick-Card = 216p; plus Carpet Slides with `--include-slides`).
 *
 * Default total: 54 PDFs (624 pages). Modifies ZERO PDFs or unit JSON files.
 *
 * Usage:
 *   node scripts/audit_primary_pdfs_vision.mjs --dry-run
 *   node scripts/audit_primary_pdfs_vision.mjs [--stage=all|ks2|ks1] [--include-slides] [--resume]
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const OUT_DIR = path.join(ROOT, 'audits', 'primary_pdfs_vision');
const RAW_CACHE_DIR = path.join(ROOT, 'temp_backups', 'primary_vision_raw_chunks');
const DRIVE_MIRROR = 'G:\\My Drive\\HistoryStep Exports\\audits\\PRIMARY_PRINT_VISION_PROOFREAD_MASTER.md';

const MAX_RAW_SLICE_BYTES = 5.5 * 1024 * 1024;
const MAX_BATCH_INLINE_BYTES = 11 * 1024 * 1024;
const MAX_REQUESTS_PER_BATCH = 4;
const CONC = 3;

// Rough GBP pricing for gemini-4-neon Batch API (50% off standard, ~£0.79/USD)
const GBP_PER_M_IN = 0.80;
const GBP_PER_M_OUT = 4.00; // candidates + thoughts

const KS2_UNITS = [
  { id: 'ks2_stone_to_iron_age', title: 'Stone Age to Iron Age', year: 'KS2 (Lower, Y3–4)' },
  { id: 'ks2_romans', title: 'The Romans in Britain', year: 'KS2 (Lower, Y3–4)' },
  { id: 'ks2_anglo_saxons_vikings', title: 'Anglo-Saxons & Vikings', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_ancient_egypt', title: 'Ancient Egypt', year: 'KS2 (Lower, Y3–4)' },
  { id: 'ks2_ancient_greece', title: 'Ancient Greece', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_early_islamic_baghdad', title: 'Early Islamic Baghdad', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_maya_civilisation', title: 'Maya Civilisation', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_crime_and_punishment', title: 'Crime & Punishment', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_kingdom_of_benin', title: 'Kingdom of Benin', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_victorian_britain', title: 'Victorian Britain', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_local_history_detective', title: 'KS2 Local History Detective', year: 'KS2 (Upper, Y4–6)' },
  { id: 'ks2_ww2', title: 'World War II & The Home Front', year: 'KS2 (Upper, Y5–6)' },
];

const KS1_UNITS = [
  { id: 'ks1_castles_and_monarchs', title: 'Castles & Monarchs', year: 'KS1 (Ages 5–7)' },
  { id: 'ks1_great_fire_of_london', title: 'Great Fire of London', year: 'KS1 (Ages 5–7)' },
  { id: 'ks1_local_history_doorstep', title: 'Local History on Our Doorstep', year: 'KS1 (Ages 5–7)' },
  { id: 'ks1_nurses_who_changed_history', title: 'Nurses Who Changed History', year: 'KS1 (Ages 5–7)' },
  { id: 'ks1_pioneers_flight_exploration', title: 'Pioneers of Flight & Exploration', year: 'KS1 (Ages 5–7)' },
  { id: 'ks1_toys_homes_seaside', title: 'Toys, Homes & the Seaside', year: 'KS1 (Ages 5–7)' },
];

function buildManifest({ stage, includeSlides }) {
  const items = [];
  if (stage === 'all' || stage === 'ks2') {
    for (const u of KS2_UNITS) {
      items.push({
        stage: 'KS2',
        unitId: u.id,
        slug: `${u.id}_textbook`,
        kind: 'ks2_textbook',
        title: `${u.title} Illustrated Textbook`,
        year: u.year,
        rel: `${u.id}_textbook.pdf`,
      });
      items.push({
        stage: 'KS2',
        unitId: u.id,
        slug: `${u.id}_pupil_workbook`,
        kind: 'ks2_workbook',
        title: `${u.title} Pupil Workbook`,
        year: u.year,
        rel: `${u.id}_pupil_workbook.pdf`,
      });
    }
  }
  if (stage === 'all' || stage === 'ks1') {
    const ks1Packs = [
      { kind: 'ks1_storybook', suffix: 'storybook', label: 'Class Storybook' },
      { kind: 'ks1_floorbook', suffix: 'floorbook_topic_pack', label: 'Floorbook Topic Pack' },
      { kind: 'ks1_ko_wall', suffix: 'ko_and_working_wall', label: 'KO & Working Wall' },
      { kind: 'ks1_table_cards', suffix: 'table_cards', label: 'Table Cards Pack' },
      { kind: 'ks1_quick_card', suffix: 'teacher_quick_card', label: 'Teacher Quick-Card' },
    ];
    if (includeSlides) {
      ks1Packs.push({ kind: 'ks1_carpet_slides', suffix: 'carpet_slides', label: 'Carpet Slides Deck' });
    }
    for (const u of KS1_UNITS) {
      for (const pk of ks1Packs) {
        items.push({
          stage: 'KS1',
          unitId: u.id,
          slug: `${u.id}_${pk.suffix}`,
          kind: pk.kind,
          title: `${u.title} — ${pk.label}`,
          year: u.year,
          rel: path.join(u.id, `${u.id}_${pk.suffix}.pdf`),
        });
      }
    }
  }
  return items;
}

function parseArgs(argv) {
  const args = { stage: 'all', includeSlides: false, chunkPages: 8, dryRun: false, resume: false, slugs: null, mergePrev: false };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--stage=')) args.stage = a.slice(8).trim().toLowerCase();
    else if (a === '--include-slides') args.includeSlides = true;
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(1, Number(a.slice(14)) || 8);
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--resume') args.resume = true;
    else if (a.startsWith('--slugs=')) args.slugs = new Set(a.slice(8).split(',').map((s) => s.trim()).filter(Boolean));
    else if (a === '--merge-prev') args.mergePrev = true;
  }
  if (!['all', 'ks2', 'ks1'].includes(args.stage)) {
    throw new Error(`Invalid --stage=${args.stage} (expected all|ks2|ks1)`);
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
  const flat = path.join(ROOT, 'public', 'pdfs', item.rel);
  if (fs.existsSync(flat)) return flat;
  const sub = path.join(ROOT, 'public', 'pdfs', item.unitId, path.basename(item.rel));
  if (fs.existsSync(sub)) return sub;
  return null;
}

async function slicePdfPages(srcDoc, oneIndexedPages) {
  const out = await PDFDocument.create();
  const indices = oneIndexedPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < srcDoc.getPageCount());
  const copied = await out.copyPages(srcDoc, indices);
  for (const p of copied) out.addPage(p);
  return Buffer.from(await out.save({ useObjectStreams: true }));
}

async function splitSliceToJobs(srcDoc, item, pagesArr) {
  const sliceBuf = await slicePdfPages(srcDoc, pagesArr);
  if (sliceBuf.length > MAX_RAW_SLICE_BYTES && pagesArr.length > 1) {
    const mid = Math.ceil(pagesArr.length / 2);
    const left = await splitSliceToJobs(srcDoc, item, pagesArr.slice(0, mid));
    const right = await splitSliceToJobs(srcDoc, item, pagesArr.slice(mid));
    return [...left, ...right];
  }
  const b64 = sliceBuf.toString('base64');
  if (b64.length > MAX_BATCH_INLINE_BYTES) {
    console.warn(`   ⚠️ Single/atomic slice ${item.slug} p${pagesArr[0]}-${pagesArr[pagesArr.length - 1]} is ${(b64.length / 1048576).toFixed(2)} MB b64 (>11 MB target)`);
  }
  const rangeLabel = pagesArr.length === 1 ? `p${pagesArr[0]}` : `p${pagesArr[0]}-${pagesArr[pagesArr.length - 1]}`;
  return [
    {
      id: `${item.slug}__${rangeLabel}`,
      slug: item.slug,
      pdfs: [{ b64 }],
      b64Bytes: b64.length,
      rawBytes: sliceBuf.length,
      pages: pagesArr.length,
      prompt: buildSingleDocPrompt(item, pagesArr),
    },
  ];
}

function getKindNote(kind) {
  switch (kind) {
    case 'ks2_textbook':
      return 'This is an Illustrated Key Stage 2 Classroom Textbook (`ks2-illustrated-v4` / 28p WW2): pure reading anthology using single-storey Lexend (no Cinzel, no italics, no all-caps headings). Check single-row `Words to Spot`, `>= 10pt` reference pages, crisp `d3-geo` maps, unique reference thumbnails, full-colour heritage plates, and ZERO answer worksheets or exam rubrics.';
    case 'ks2_workbook':
      return 'This is a consumable Key Stage 2 Illustrated Pupil Workbook: intentional blank ruled writing lines, drawing frames, cut-out/labelling spaces, and check boxes are EXPECTED — flag only collapsed/missing lines, answer giveaways in task stems, colliding/overlapping boxes, broken SVGs/maps, truncated text, or raw archive shelfmarks.';
    case 'ks1_storybook':
      return 'This is a KS1 (ages 5–7) Shared Class Reading-Corner Storybook (16p): full warm colour heritage photographs (NO forced grayscale), single-storey Lexend font, large clear Picture Word Bank photos that literally depict each word, balanced facing spreads, and gentle age-appropriate storytelling.';
    case 'ks1_floorbook':
      return 'This is a KS1 (ages 5–7) Floorbook Topic Pack (8p: 6 low-write glue-in sheets + 2p class Floorbook): intentional blank drawing boxes and grown-up scribe writing lines are EXPECTED. Strictly check child-desk logic: cut-out cards must fit inside target glue boxes, zero answer giveaways on the same sheet as a question, "Draw a picture" frames must be empty (not filled by photos), "Draw a line to match" must have picture-to-word dot anchors, full warm colour photographs.';
    case 'ks1_ko_wall':
      return 'This is a KS1 (ages 5–7) Knowledge Organiser & Working Wall Pack (6p): Star Words photos must literally depict each word and stay large/legible for Year 1–2 eyes (no tiny postage-stamp thumbnails), timeline cards must be chronologically accurate with honest dates for later engravings, full warm colour photographs, zero clip-art slop.';
    case 'ks1_table_cards':
      return 'This is a KS1 (ages 5–7) Laminated Table Cards Pack (4p A4 landscape): check sequencing cards contain NO giveaway 4-day/summary strips on a single card, aspect ratios aren’t squashed/panoramic slivers, images literally depict labels, full warm colour, clean cut lines.';
    case 'ks1_quick_card':
      return 'This is a KS1 (ages 5–7) Double-Sided Teacher Quick-Card (2p A4): check practical classroom readability, factual myth-busting accuracy, complete observation Look-Fors (WT/EXS/GDS), gentle safeguarding reassurance script, and ZERO school-specific names or internal jargon.';
    case 'ks1_carpet_slides':
      return 'This is a KS1 (ages 5–7) Carpet Story Slides PDF (A4 landscape): check large carpet-legible text, bolded Star Words (no raw `**`), full warm colour plates, zero marketing copy inside `Talk Together:` bars, and zero clipped text/images.';
    default:
      return 'Inspect carefully as a UK primary school print publication.';
  }
}

function buildSingleDocPrompt(item, realPages) {
  const mapping = realPages.map((p, i) => `PDF slice page ${i + 1} = Document page ${p}`).join(', ');
  const kindNote = getKindNote(item.kind);

  return `You are a senior UK primary print production proofreader, safeguarding reviewer, and Primary History Subject Lead inspecting a slice of HistoryStep's commercial ${item.stage} PDF: "${item.title}" (${item.year}).

${kindNote}

NOTE: Generic white-label placeholders such as "Our School", "Our Town", "HistoryStep", "historystep.co.uk", "The History Department", and blank "Name: ____" lines are INTENTIONAL commercial branding — do NOT flag them as leaks.

EXACT PAGE MAPPING (always cite Document page numbers!):
${mapping}

Inspect EVERY page visually AND read ALL text carefully. Flag ONLY genuine defects (do NOT praise or pad):
1. school_anonymity_leak (HIGH): ANY real-world school name (a specific named school instead of generic white-label branding), private school email domains, teacher surnames, school phone numbers, or school crest.
2. safeguarding_or_age_appropriateness (HIGH): ANY KS3/GCSE atrocity/exam leak (e.g. graphic violence, adult exam rubrics/AO codes), frightening/unsuitable imagery for ages 5–11, or stigma labels like "SEN" / "Overlay" (must use "Easy Read" / "Page Tint" / "grown-up can help").
3. historical_fact_error (HIGH/MED): Wrong dates, anachronisms, chronology errors, myths stated as fact (e.g. 1666 thatch roof myth, enslaved pyramid builders myth), later engravings falsely labelled as contemporary eyewitnesses, or internal contradictions.
4. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Caption contradicting photo/engraving, broken/blank image boxes, severed heads/clipped portraits, watermarks, museum colour bars/rulers, distracting foreign background signage/modern exhibit boards, crude clip-art, Word Bank picture not depicting the word, colliding SVG/map labels, or dropped map polygons.
5. primary_desk_or_giveaway_defect (HIGH/MED): Answer giveaway on the same sheet as a question, cut-out cards larger than target glue boxes, "Draw a picture" box occupied by a photo instead of an empty drawing frame, missing/collapsed writing lines, broken "Draw a line" matching widget, or stray markdown (** or *).
6. layout_overflow (HIGH/MED): Clipped/truncated text, overlapping boxes/headers, unintended >30% empty voids (excluding intentional writing/drawing frames), multi-row Words to Spot, forced grayscale on KS1 photos, Cinzel/italics/all-caps leaking into Lexend primary layouts, or unrendered glyphs.
7. house_style_or_typo (MED/LOW): Visible "Hinge" labels (must be "Class Discussion" / "Quick Check"), US spellings (color, toward, judgment, airplane, -ize, Center), typos, [1.3] pill leaks, raw archive shelfmarks (e.g. IWM CH 15903), or broken QR/characters.

Return ONLY valid JSON:
{
  "summary": "1 concise sentence describing slice quality",
  "findings": [
    {
      "sev": "HIGH" | "MED" | "LOW",
      "page": "<integer Document page>",
      "category": "school_anonymity_leak" | "safeguarding_or_age_appropriateness" | "historical_fact_error" | "caption_photo_conflict" | "image_crop_or_mismatch" | "primary_desk_or_giveaway_defect" | "layout_overflow" | "house_style_or_typo",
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
        display_name: `primary-vis-${label}-${Date.now()}`,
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
      const byKey = new Map();
      for (const r of responses) {
        const k = r?.metadata?.key;
        if (k) byKey.set(k, r);
      }
      const out = [];
      for (let i = 0; i < group.length; i++) {
        const job = group[i];
        const entry = byKey.get(job.id) || responses[i];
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

function cleanCell(s) {
  return String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function renderItemReport(item) {
  const sevRank = { HIGH: 0, MED: 1, LOW: 2 };
  const sorted = [...item.findings].sort(
    (a, b) => (sevRank[a.sev] ?? 9) - (sevRank[b.sev] ?? 9) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true })
  );
  const lines = [
    `# ${item.stage} Print Vision Proofread — ${item.title}`,
    '',
    `- **Slug:** \`${item.slug}\``,
    `- **Stage:** ${item.year}`,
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
      lines.push(`| **${cleanCell(f.sev)}** | ${cleanCell(f.page)} | \`${cleanCell(f.category)}\` | ${cleanCell(f.finding)} | ${cleanCell(f.suggested_fix)} |`);
    }
  }
  return lines.join('\n') + '\n';
}

function sumReports(list) {
  return list.reduce(
    (acc, r) => ({
      pdfs: acc.pdfs + 1,
      pages: acc.pages + r.totalPages,
      HIGH: acc.HIGH + r.counts.HIGH,
      MED: acc.MED + r.counts.MED,
      LOW: acc.LOW + r.counts.LOW,
      leaks: acc.leaks + r.findings.filter((f) => f.category === 'school_anonymity_leak').length,
      safeguarding: acc.safeguarding + r.findings.filter((f) => f.category === 'safeguarding_or_age_appropriateness').length,
      inTok: acc.inTok + r.usage.promptTokenCount,
      outTok: acc.outTok + r.usage.candidatesTokenCount,
      thTok: acc.thTok + r.usage.thoughtsTokenCount,
    }),
    { pdfs: 0, pages: 0, HIGH: 0, MED: 0, LOW: 0, leaks: 0, safeguarding: 0, inTok: 0, outTok: 0, thTok: 0 }
  );
}

function estCost(stats) {
  return ((stats.inTok / 1e6) * GBP_PER_M_IN + ((stats.outTok + stats.thTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);
}

function renderMatrix(title, list) {
  const sorted = [...list].sort((a, b) => b.counts.HIGH - a.counts.HIGH || b.counts.MED - a.counts.MED || a.slug.localeCompare(b.slug));
  const lines = [
    `## ${title}`,
    '',
    '| Item | Year | Kind | Pages | HIGH | MED | LOW | Report |',
    '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const r of sorted) {
    lines.push(`| ${cleanCell(r.title)} | ${cleanCell(r.year)} | \`${r.kind}\` | ${r.totalPages} | **${r.counts.HIGH}** | ${r.counts.MED} | ${r.counts.LOW} | \`${r.slug}_report.md\` |`);
  }
  return lines;
}

function renderMasterReport(reports, meta) {
  const ks2 = reports.filter((r) => r.stage === 'KS2');
  const ks1 = reports.filter((r) => r.stage === 'KS1');
  const allStats = sumReports(reports);
  const ks2Stats = sumReports(ks2);
  const ks1Stats = sumReports(ks1);

  const lines = [
    '# HistoryStep Primary (KS2 & KS1) School-Print PDF Vision Proofread — Master Executive Report',
    '',
    `- **Generated:** ${meta.generated_at}`,
    `- **Model:** \`${MODEL}\` (50%-off Batch mode, strictly read-only — 0 PDFs or unit JSONs modified)`,
    `- **Scope:** **${allStats.pdfs} PDFs (${allStats.pages} pages)** — KS2: ${ks2Stats.pdfs} PDFs (${ks2Stats.pages}p) · KS1: ${ks1Stats.pdfs} PDFs (${ks1Stats.pages}p)`,
    `- **School Anonymity Leaks:** **${allStats.leaks}** · **Safeguarding Flags:** **${allStats.safeguarding}**`,
    `- **Totals:** **${allStats.HIGH} HIGH** · **${allStats.MED} MED** · **${allStats.LOW} LOW** (${allStats.HIGH + allStats.MED + allStats.LOW} findings)`,
    `- **KS2 Breakdown:** ${ks2Stats.HIGH} HIGH · ${ks2Stats.MED} MED · ${ks2Stats.LOW} LOW (est. ~£${estCost(ks2Stats)})`,
    `- **KS1 Breakdown:** ${ks1Stats.HIGH} HIGH · ${ks1Stats.MED} MED · ${ks1Stats.LOW} LOW (est. ~£${estCost(ks1Stats)})`,
    `- **Tokens Total:** Input \`${allStats.inTok.toLocaleString()}\` · Output \`${allStats.outTok.toLocaleString()}\` · Thoughts \`${allStats.thTok.toLocaleString()}\` (est. ~£${estCost(allStats)})`,
    '',
  ];

  if (ks2.length > 0) lines.push(...renderMatrix('KS2 Summary Matrix (12 Units — Sorted by HIGH Defects)', ks2), '');
  if (ks1.length > 0) lines.push(...renderMatrix('KS1 Summary Matrix (6 Units — Sorted by HIGH Defects)', ks1), '');

  lines.push('## All HIGH-Severity Defects (Unified Action Queue)', '');
  const allHigh = [];
  for (const r of [...ks2, ...ks1]) {
    for (const f of r.findings) {
      if (f.sev === 'HIGH') allHigh.push({ stage: r.stage, slug: r.slug, ...f });
    }
  }
  allHigh.sort((a, b) => a.stage.localeCompare(b.stage) || a.slug.localeCompare(b.slug) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true }));
  if (allHigh.length === 0) {
    lines.push('✅ Zero HIGH-severity defects found across all audited primary PDFs!');
  } else {
    lines.push('| Stage | PDF | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
    for (const h of allHigh) {
      lines.push(`| ${h.stage} | \`${cleanCell(h.slug)}\` | ${cleanCell(h.page)} | \`${cleanCell(h.category)}\` | ${cleanCell(h.finding)} | ${cleanCell(h.suggested_fix)} |`);
    }
  }

  return lines.join('\n') + '\n';
}

async function main() {
  const args = parseArgs(process.argv);
  const HARD_PAGE_CAP = args.includeSlides ? 1050 : 700;
  const apiKey = resolveApiKey();
  if (!args.dryRun && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const fullManifest = buildManifest(args);
  let selected = fullManifest;
  if (args.slugs && args.slugs.size > 0) {
    const valid = new Set(fullManifest.map((i) => i.slug));
    const unknown = [...args.slugs].filter((s) => !valid.has(s));
    if (unknown.length > 0) {
      throw new Error(`Unknown --slugs entry(ies): ${unknown.join(', ')}`);
    }
    selected = fullManifest.filter((item) => args.slugs.has(item.slug));
  }
  const jobs = [];
  const itemMetaMap = new Map();
  let totalPages = 0;
  const missing = [];

  for (const item of selected) {
    const fullPath = resolvePdfPath(item);
    if (!fullPath) {
      missing.push(item.rel);
      continue;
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
      const sliceJobs = await splitSliceToJobs(doc, item, pagesArr);
      jobs.push(...sliceJobs);
    }
  }

  if (missing.length > 0) {
    console.error(`MISSING ${missing.length} PDF(s):\n  ${missing.join('\n  ')}`);
    process.exit(1);
  }

  const groups = packGroups(jobs);
  const estInTok = totalPages * 1450;
  const estOutTok = totalPages * 60;
  const estThTok = totalPages * 650;
  const estGbp = ((estInTok / 1e6) * GBP_PER_M_IN + ((estOutTok + estThTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);
  const splitCount = jobs.filter((j) => j.pages < args.chunkPages).length;

  console.log(`📚 Primary School-Print Manifest (stage=${args.stage}, includeSlides=${args.includeSlides}): ${selected.length} PDFs (${totalPages} pages)`);
  console.log(`   Chunks/requests: ${jobs.length} (recursively sub-split slices: ${splitCount}) packed into ${groups.length} Batch job(s)`);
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
  fs.mkdirSync(RAW_CACHE_DIR, { recursive: true });

  const pendingGroups = [];
  const allResults = [];
  for (let gi = 0; gi < groups.length; gi++) {
    const grp = groups[gi];
    const remaining = [];
    for (const j of grp) {
      const cf = path.join(RAW_CACHE_DIR, `${j.id}.json`);
      if (args.resume && fs.existsSync(cf)) {
        allResults.push(JSON.parse(fs.readFileSync(cf, 'utf8')));
      } else {
        remaining.push(j);
      }
    }
    if (remaining.length > 0) pendingGroups.push({ idx: gi + 1, jobs: remaining });
  }

  console.log(`🚀 Running ${pendingGroups.length} Batch group(s) (${allResults.length} cached chunks skipped)...`);
  for (let i = 0; i < pendingGroups.length; i += CONC) {
    const wave = pendingGroups.slice(i, i + CONC);
    const waveRes = await Promise.all(wave.map((g) => runBatchGroup(apiKey, g.jobs, `${args.stage}-b${g.idx}`)));
    for (const grpRes of waveRes) {
      for (const r of grpRes) {
        const rec = { id: r.job.id, slug: r.job.slug, data: r.data, usage: r.usage };
        fs.writeFileSync(path.join(RAW_CACHE_DIR, `${r.job.id}.json`), JSON.stringify(rec), 'utf8');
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
    const rep = {
      stage: meta.stage,
      unitId: meta.unitId,
      slug: meta.slug,
      kind: meta.kind,
      title: meta.title,
      year: meta.year,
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
  const freshStats = sumReports(reports);
  console.log(`\n💸 Fresh Batch Spend (${freshStats.pdfs} PDFs, ${freshStats.pages}p): in=${freshStats.inTok.toLocaleString()} out=${freshStats.outTok.toLocaleString()} thought=${freshStats.thTok.toLocaleString()} -> Est. ~£${estCost(freshStats)}`);
  console.log(`   Fresh Slice Findings: HIGH=${freshStats.HIGH} · MED=${freshStats.MED} · LOW=${freshStats.LOW} | Leaks=${freshStats.leaks} | Safeguarding=${freshStats.safeguarding}`);

  let finalReports = reports;
  let totalMergedPages = totalPages;
  const summaryPath = path.join(OUT_DIR, 'primary_pdfs_vision_summary.json');
  let extraMeta = { rechecked_slugs: reports.map((r) => r.slug), fresh_batch_usage: freshStats };
  if (args.mergePrev && fs.existsSync(summaryPath)) {
    const prevSummary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
    const bySlug = new Map((prevSummary.reports || []).map((r) => [r.slug, r]));
    for (const r of reports) bySlug.set(r.slug, r);
    finalReports = fullManifest.map((item) => bySlug.get(item.slug)).filter(Boolean);
    totalMergedPages = finalReports.reduce((acc, r) => acc + (r.totalPages || 0), 0);
    console.log(`   🔁 Merged ${reports.length} freshly audited PDF(s) into ${finalReports.length}-PDF (${totalMergedPages}p) Master Report.`);
  }

  const masterMd = renderMasterReport(finalReports, { generated_at });
  const masterPath = path.join(OUT_DIR, 'PRIMARY_PRINT_VISION_PROOFREAD_MASTER.md');
  fs.writeFileSync(masterPath, masterMd, 'utf8');
  fs.writeFileSync(
    summaryPath,
    JSON.stringify({ generated_at, model: MODEL, totalPdfs: finalReports.length, totalPages: totalMergedPages, ...extraMeta, reports: finalReports }, null, 2) + '\n',
    'utf8'
  );

  try {
    fs.mkdirSync(path.dirname(DRIVE_MIRROR), { recursive: true });
    fs.writeFileSync(DRIVE_MIRROR, masterMd, 'utf8');
    console.log(`   ☁️ Mirrored Master Report to ${DRIVE_MIRROR}`);
  } catch (err) {
    console.warn(`   ⚠️ Could not mirror to Drive: ${err.message}`);
  }

  const allStats = sumReports(finalReports);
  console.log(`\n🎉 Primary Vision Proofread DONE: ${allStats.pdfs} PDFs (${allStats.pages}p) | Anonymity leaks: ${allStats.leaks} | Safeguarding: ${allStats.safeguarding}`);
  console.log(`   Totals: HIGH=${allStats.HIGH} · MED=${allStats.MED} · LOW=${allStats.LOW} | Est. ~£${estCost(allStats)}`);
  console.log(`   Master Report: ${masterPath}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
