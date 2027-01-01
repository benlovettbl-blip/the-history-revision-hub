#!/usr/bin/env node
/**
 * scripts/audit_kdp_book_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) Proofreader for HistoryStep
 * Amazon KDP Full-Colour Paperback Editions (Interior PDF + Wrap Cover PDF).
 *
 * Runs three passes via Gemini Batch API (50% discount, <=3 PDF chunks per batch
 * to stay comfortably beneath the 20 MB inline payload limit):
 *   - Pass A: Wrap Cover proofread (front cover, spine, back cover, barcode safe zone)
 *   - Pass B: Page-by-page Interior visual + editorial proofread (chunked slices)
 *   - Pass C: Dedicated Part 3 Quiz <-> Answer Key 1-to-1 parity verification
 *
 * Never modifies any PDF, HTML, or KDP generator script.
 * Outputs `proofread_report.json` + `PROOFREAD_REPORT.md` to `audits/kdp_vision_proofread/<slug>/`
 * and mirrors `PROOFREAD_REPORT.md` into the book's KDP export folder.
 *
 * Usage:
 *   node scripts/audit_kdp_book_vision.mjs --book=cme --dry-run
 *   node scripts/audit_kdp_book_vision.mjs --book=all
 *   node scripts/audit_kdp_book_vision.mjs --interior=<path> [--cover=<path>] [--slug=<name>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PDFDocument } from 'pdf-lib';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MAX_BATCH_INLINE_BYTES = 12 * 1024 * 1024; // safe margin under 20 MB
const MAX_CHUNKS_PER_BATCH = 3;

const BOOK_REGISTRY = {
  cme: {
    slug: 'cme_colour_80p_v10',
    title: 'Conflict in the Middle East, 1945–1995 (80p v10 Theme C)',
    exportDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cme_colour_80p_v10',
    interior: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cme_colour_80p_v10\\HistoryStep-CME-Colour-Active-Recall-KDP-Interior-80p-v10-8.5x11.pdf',
    cover: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cme_colour_80p_v10\\HistoryStep-CME-Colour-Active-Recall-KDP-Wrap-Cover-80p-v10-8.5x11.pdf',
    dateWindow: '1945–1995 (with brief CTX background back to 1915)',
    expectedQuizCount: 80,
  },
  cold_war: {
    slug: 'cold_war_colour_80p_v3',
    title: 'Superpower Relations & the Cold War, 1941–1991 (80p v3 Theme C)',
    exportDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cold_war_colour_80p_v3',
    interior: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cold_war_colour_80p_v3\\HistoryStep-Cold-War-Colour-Active-Recall-KDP-Interior-80p-v3-8.5x11.pdf',
    cover: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cold_war_colour_80p_v3\\HistoryStep-Cold-War-Colour-Active-Recall-KDP-Wrap-Cover-80p-v3-8.5x11.pdf',
    dateWindow: '1941–1991',
    expectedQuizCount: 80,
  },
  medicine: {
    slug: 'medicine_colour_118p_v6',
    title: 'Medicine in Britain, c1250–present & Western Front (118p v6 Theme C)',
    exportDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\medicine_colour_118p_v6',
    interior: 'G:\\My Drive\\HistoryStep Exports\\kdp\\medicine_colour_118p_v6\\HistoryStep-Medicine-Colour-Active-Recall-KDP-Interior-118p-v6-8.5x11.pdf',
    cover: 'G:\\My Drive\\HistoryStep Exports\\kdp\\medicine_colour_118p_v6\\HistoryStep-Medicine-Colour-Active-Recall-KDP-Wrap-Cover-118p-v6-8.5x11.pdf',
    dateWindow: 'c1250–present (plus Western Front 1914–1918)',
    expectedQuizCount: 80,
  },
};

function parseArgs(argv) {
  const args = {
    book: '',
    interior: '',
    cover: '',
    slug: '',
    outDir: '',
    chunkPages: 8,
    mode: 'batch',
    dryRun: false,
    skipPassA: false,
    skipPassB: false,
    skipPassC: false,
  };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--book=')) args.book = a.slice(7).trim().toLowerCase();
    else if (a.startsWith('--interior=')) args.interior = a.slice(11).trim();
    else if (a.startsWith('--cover=')) args.cover = a.slice(8).trim();
    else if (a.startsWith('--slug=')) args.slug = a.slice(7).trim();
    else if (a.startsWith('--out-dir=')) args.outDir = a.slice(10).trim();
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(2, Number(a.slice(14)) || 8);
    else if (a.startsWith('--mode=')) args.mode = a.slice(7).trim().toLowerCase();
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--skip-cover') args.skipPassA = true;
    else if (a === '--skip-interior') args.skipPassB = true;
    else if (a === '--skip-quiz') args.skipPassC = true;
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

async function extractPageTexts(pdfBytes) {
  const pages = [];
  await pdfParse(pdfBytes, {
    pagerender: async (pageData) => {
      const tc = await pageData.getTextContent();
      const text = tc.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
      pages.push(text);
      return text;
    },
  });
  return pages;
}

function detectQuizAndAnswerPages(pageTexts, totalPages) {
  const answerPages = [];
  let explicitQuizStart = null;

  for (let i = 0; i < pageTexts.length; i++) {
    const pNum = i + 1;
    const t = pageTexts[i] || '';
    if (pNum < Math.floor(totalPages * 0.65)) continue;

    const isAnswerKey =
      /Quiz Answer Key|ANSWER KEY\s*[·•-]|Quick-Fire.*Answer Key|Answers?\s*\(Q\s*1/i.test(t) ||
      (/\bAnswer Key\b/i.test(t) && (/\b\d{1,3}\s*[·.)]\s*[A-Z]/.test(t) || /\bAnswers\s+1\b/i.test(t)));

    if (isAnswerKey && pNum < totalPages - 3) {
      answerPages.push(pNum);
      continue;
    }

    if (
      explicitQuizStart === null &&
      answerPages.length === 0 &&
      /PART\s*3\s*[·•\-:]\s*.*(?:Quiz|Retrieval)|Quick-Fire\s+Retrieval\s+Quiz/i.test(t)
    ) {
      explicitQuizStart = pNum;
    }
  }

  let finalAns = answerPages;
  if (finalAns.length === 0 && totalPages === 80) finalAns = [70, 71];
  if (finalAns.length === 0 && totalPages === 118) finalAns = [106, 107];

  const firstAns = finalAns[0];
  let startQuiz = explicitQuizStart;
  if (!startQuiz || (firstAns && firstAns - startQuiz > 12) || (firstAns && firstAns <= startQuiz)) {
    startQuiz = firstAns ? Math.max(1, firstAns - 8) : (totalPages === 80 ? 62 : 98);
  }
  const endAns = finalAns[finalAns.length - 1] || (startQuiz + 9);
  const combined = [];
  for (let p = startQuiz; p <= endAns; p++) combined.push(p);
  const finalQuiz = combined.filter((p) => !finalAns.includes(p));
  return { quizPages: finalQuiz, answerPages: finalAns, combinedPages: combined };
}

async function slicePdfPages(srcDoc, oneIndexedPages) {
  const out = await PDFDocument.create();
  const indices = oneIndexedPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < srcDoc.getPageCount());
  const copied = await out.copyPages(srcDoc, indices);
  for (const page of copied) out.addPage(page);
  const bytes = await out.save({ useObjectStreams: true });
  return Buffer.from(bytes);
}

function buildCoverPrompt(meta) {
  return `You are a senior UK print production proofreader and GCSE History editor checking the FULL-BLEED WRAP COVER PDF for HistoryStep's independent Amazon KDP paperback: "${meta.title}" (${meta.dateWindow}).

Inspect the ENTIRE wrap cover visually (left = back cover, centre = spine, right = front cover) and report ONLY genuine defects. Do NOT praise or pad.

Check strictly for:
1. Front cover: crisp title/subtitle alignment, zero clipped text/badges, nominative "For Edexcel..." phrasing (never "Official Edexcel"), zero forbidden strings (any specific real-world school name, "Blurt", "KT1/KT2/KT3", "The History Department").
2. Spine: if unlettered, confirm clean centred colour strip; if lettered, confirm legible text with safe margins inside the spine fold guides.
3. Back cover: typo/grammar errors, clean readable bullets, pure white empty ISBN barcode box free of overlapping text/borders, disclaimer cleanly above bottom trim margin.
4. Images & colours: no stretched/pixelated/severely cropped faces, zero watermarks, consistent palette.

Return ONLY valid JSON matching this schema:
{
  "pass": "A_COVER",
  "summary": "1-2 concise sentences",
  "findings": [
    {
      "severity": "HIGH" | "MED" | "LOW",
      "page": "Cover (Front)" | "Cover (Spine)" | "Cover (Back)",
      "category": "layout_overflow" | "image_crop_or_mismatch" | "caption_photo_conflict" | "typo_or_grammar" | "historical_fact_error" | "school_brand_leak" | "qr_or_margin",
      "finding": "Specific concise description of the defect",
      "suggested_fix": "Actionable concise fix"
    }
  ]
}`;
}

function buildSlicePrompt(meta, realPages) {
  const mapping = realPages.map((p, idx) => `PDF page ${idx + 1} = Book page ${p}`).join(', ');
  return `You are a senior UK print production proofreader and Pearson Edexcel GCSE History examiner inspecting a slice of HistoryStep's full-colour KDP paperback: "${meta.title}" (${meta.dateWindow}).

EXACT PAGE MAPPING (always cite Book page numbers, NOT PDF slice numbers!):
${mapping}

Inspect EVERY page visually AND read ALL visible text carefully. Ignore intentional blank write-in spaces, ruled Active Recall lines, dot-grid boxes, and empty tick boxes!

Flag ONLY genuine defects across:
1. layout_overflow: text clipped, touching/crossing page edges or footer/margin strips, overlapping boxes/labels, orphaned headings, huge unintended blank gaps (>25% page void outside write-in areas), broken borders or table alignment.
2. image_crop_or_mismatch: pixelated/blurry/distorted photos, severed heads/faces, watermarks, blank/missing image frames, upside-down or broken SVG maps, overlapping map labels, wrong geography.
3. caption_photo_conflict: caption describes a different person, event, location, or year than what the photograph/map visibly shows.
4. typo_or_grammar: genuine spelling typos, British English errors (e.g. US -ize/-or), duplicated words, punctuation errors, broken characters/mojibake, wrong page cross-references (e.g. "see p. 99").
5. historical_fact_error: wrong dates, wrong names, events outside ${meta.dateWindow} mislabelled, wrong treaty/resolution numbers, factual errors in captions/bullets/timelines.
6. school_brand_leak: ANY mention of a specific real-world school name, "The History Department", teacher surnames, private school email domains, or "Official Edexcel".
7. qr_or_margin: blurry/tiny/cropped QR codes, missing captions, illegible tiny font (<6.5pt), misaligned fore-edge strips.

Return ONLY valid JSON matching this schema:
{
  "pass": "B_INTERIOR",
  "book_pages": [${realPages.join(', ')}],
  "findings": [
    {
      "severity": "HIGH" | "MED" | "LOW",
      "page": <integer Book page number>,
      "category": "layout_overflow" | "image_crop_or_mismatch" | "caption_photo_conflict" | "typo_or_grammar" | "historical_fact_error" | "school_brand_leak" | "qr_or_margin",
      "finding": "Specific concise description quoting the exact defect/text",
      "suggested_fix": "Actionable concise fix"
    }
  ]
}`;
}

function buildQuizParityPrompt(meta, quizPages, answerPages, combinedPages) {
  const mapping = combinedPages.map((p, idx) => `PDF page ${idx + 1} = Book page ${p}`).join(', ');
  return `You are a meticulous GCSE History proofreader performing a 100% 1-to-1 audit of Part 3 Quick-Fire Retrieval Quiz questions against the Quiz Answer Key in "${meta.title}" (${meta.dateWindow}).

EXACT PAGE MAPPING:
${mapping}
Quiz pages: Book pp. ${quizPages.join(', ')}
Answer Key pages: Book pp. ${answerPages.join(', ')}

Check EVERY numbered question (expect roughly ${meta.expectedQuizCount || 'all visible'}) against its exact matching numbered Answer Key entry:
1. Total count & numbering: Are any question numbers skipped, duplicated, or misaligned with the Answer Key?
2. Answer correctness & historical accuracy: Does every Answer Key entry accurately, unambiguously answer the exact matching question (dates, names, treaties, percentages, causal links)?
3. Typo / truncation / clipped wording: Any clipped question stem, missing blank, truncated answer key line, or spelling error?
4. Ambiguity / giveaway: Any question with two defensible answers or a stem giving away its own answer?

Report ONLY genuine issues — if all questions match cleanly, return an empty findings array with accurate counts!

Return ONLY valid JSON matching this schema:
{
  "pass": "C_QUIZ_PARITY",
  "quiz_question_count": <integer count seen>,
  "answer_key_count": <integer count seen>,
  "matched_cleanly": <boolean>,
  "summary": "1-2 concise sentences noting exact counts checked",
  "findings": [
    {
      "severity": "HIGH" | "MED" | "LOW",
      "page": <integer Book page number>,
      "question_number": <integer or string>,
      "category": "quiz_numbering_mismatch" | "quiz_answer_error" | "quiz_ambiguous" | "typo_or_grammar" | "layout_overflow",
      "finding": "Quote the Q and matching A showing the exact defect",
      "suggested_fix": "Exact corrected question or answer wording"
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
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error(`Could not parse JSON output: ${cleaned.slice(0, 260)}`);
  }
}

async function callDirect(apiKey, prompt, pdfBase64) {
  const res = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { inline_data: { mime_type: 'application/pdf', data: pdfBase64 } },
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 32768,
        thinkingConfig: { thinkingLevel: 'medium' },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Direct generateContent HTTP ${res.status}: ${(await res.text()).slice(0, 400)}`);
  }
  const json = await res.json();
  const cand = json?.candidates?.[0];
  const txt = cand?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
  if (!txt) {
    throw new Error(`Direct empty output (finishReason=${cand?.finishReason || json?.promptFeedback?.blockReason || 'unknown'}, thoughts=${json?.usageMetadata?.thoughtsTokenCount || 0})`);
  }
  return { data: parseJsonSafe(txt), usage: json?.usageMetadata || null };
}

async function runBatchGroup(apiKey, group, label) {
  const inlineRequests = group.map((job) => ({
    request: {
      contents: [
        {
          role: 'user',
          parts: [
            { inline_data: { mime_type: 'application/pdf', data: job.pdfBase64 } },
            { text: job.prompt },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 32768,
        thinkingConfig: { thinkingLevel: 'medium' },
      },
    },
    metadata: { key: job.id },
  }));

  const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      batch: {
        display_name: `kdp-vis-${label}-${Date.now()}`,
        input_config: { requests: { requests: inlineRequests } },
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Batch create failed (${createRes.status}): ${errText.slice(0, 500)}`);
  }

  const created = await createRes.json();
  const batchName = created.name;
  console.log(`   📦 Submitted Batch ${batchName} (${group.length} PDF request(s), ~${(group.reduce((s, j) => s + j.b64Bytes, 0) / 1048576).toFixed(2)} MB b64)`);

  for (let poll = 1; poll <= 240; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`${API_BASE}/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pollJson = await pollRes.json();
    const state = pollJson.metadata?.state || '';
    if (poll % 6 === 0) {
      console.log(`      ... polling ${batchName} (${poll * 5}s): ${state}`);
    }
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses =
        pollJson.response?.inlinedResponses?.inlinedResponses ||
        pollJson.response?.inlinedResponses ||
        [];
      const results = [];
      for (let i = 0; i < group.length; i++) {
        const job = group[i];
        const entry = responses[i];
        const cand = entry?.response?.candidates?.[0];
        const txt = cand?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
        const usage = entry?.response?.usageMetadata || null;
        if (!txt) {
          console.warn(`      ⚠️ Empty batch entry for ${job.id} (finishReason=${cand?.finishReason || entry?.error?.message || 'unknown'}, thoughts=${usage?.thoughtsTokenCount || 0}) — retrying direct...`);
          const fallback = await callDirect(apiKey, job.prompt, job.pdfBase64);
          results.push({ job, ...fallback });
        } else {
          try {
            results.push({ job, data: parseJsonSafe(txt), usage });
          } catch (err) {
            console.warn(`      ⚠️ JSON parse error on ${job.id} (${err.message}) — retrying direct...`);
            const fallback = await callDirect(apiKey, job.prompt, job.pdfBase64);
            results.push({ job, ...fallback });
          }
        }
      }
      return results;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} ${state}: ${JSON.stringify(pollJson.error || {}).slice(0, 400)}`);
    }
  }
  throw new Error(`Timed out polling Batch ${batchName}`);
}

function packBatchGroups(jobs) {
  const groups = [];
  let current = [];
  let currentBytes = 0;
  for (const j of jobs) {
    if (
      current.length > 0 &&
      (current.length >= MAX_CHUNKS_PER_BATCH || currentBytes + j.b64Bytes > MAX_BATCH_INLINE_BYTES)
    ) {
      groups.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(j);
    currentBytes += j.b64Bytes;
  }
  if (current.length > 0) groups.push(current);
  return groups;
}

function renderMarkdownReport(report) {
  const sevRank = { HIGH: 0, MED: 1, LOW: 2 };
  const sorted = [...report.findings].sort((a, b) => (sevRank[a.severity] ?? 9) - (sevRank[b.severity] ?? 9) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true }));
  const counts = { HIGH: 0, MED: 0, LOW: 0 };
  for (const f of sorted) counts[f.severity] = (counts[f.severity] || 0) + 1;

  const lines = [
    `# KDP Vision Proofread Report — ${report.title}`,
    '',
    `- **Edition Slug:** \`${report.slug}\``,
    `- **Model:** \`${report.model}\` (\`${report.mode}\` mode, strictly read-only)`,
    `- **Generated:** ${report.generated_at}`,
    `- **Interior Pages Checked:** ${report.total_pages} pp. (\`${path.basename(report.interior_path)}\`)`,
    `- **Wrap Cover Checked:** ${report.cover_path ? `Yes (\`${path.basename(report.cover_path)}\`)` : 'No'}`,
    `- **Quiz ↔ Answer Key Check:** ${report.quiz_parity ? `${report.quiz_parity.quiz_question_count ?? '?'} Qs / ${report.quiz_parity.answer_key_count ?? '?'} Ans — ${report.quiz_parity.matched_cleanly ? 'PASS' : 'ISSUES FOUND'}` : 'Skipped'}`,
    `- **Totals:** **${counts.HIGH} HIGH** · **${counts.MED} MED** · **${counts.LOW} LOW** (${sorted.length} total)`,
    `- **Tokens Used:** Input \`${report.usage_totals.promptTokenCount.toLocaleString()}\` · Output \`${report.usage_totals.candidatesTokenCount.toLocaleString()}\` · Thoughts \`${report.usage_totals.thoughtsTokenCount.toLocaleString()}\``,
    '',
  ];

  if (report.cover_summary) {
    lines.push(`## Pass A — Wrap Cover Summary`, report.cover_summary, '');
  }
  if (report.quiz_parity?.summary) {
    lines.push(`## Pass C — Part 3 Quiz ↔ Answer Key Summary`, report.quiz_parity.summary, '');
  }

  lines.push(`## Findings (${sorted.length})`);
  if (sorted.length === 0) {
    lines.push('', '✅ Zero visual, typographical, factual, or quiz-parity defects flagged.');
  } else {
    lines.push('', '| Sev | Page | Category | Finding | Suggested Fix |', '| :--- | :--- | :--- | :--- | :--- |');
    for (const f of sorted) {
      const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
      const qTag = f.question_number ? ` (Q${f.question_number})` : '';
      lines.push(`| **${f.severity}** | ${esc(f.page)}${qTag} | \`${esc(f.category)}\` | ${esc(f.finding)} | ${esc(f.suggested_fix)} |`);
    }
  }
  lines.push('');
  return lines.join('\n');
}

async function auditBook(spec, opts, apiKey) {
  console.log(`\n=========================================================================`);
  console.log(`📖 KDP VISION PROOFREADER: ${spec.title}`);
  console.log(`=========================================================================`);

  if (!fs.existsSync(spec.interior)) {
    throw new Error(`Interior PDF not found: ${spec.interior}`);
  }
  const interiorBytes = fs.readFileSync(spec.interior);
  const srcDoc = await PDFDocument.load(interiorBytes);
  const totalPages = srcDoc.getPageCount();
  const pageTexts = await extractPageTexts(interiorBytes);
  console.log(`   Interior loaded: ${totalPages} pages (${(interiorBytes.length / 1048576).toFixed(2)} MB)`);

  const jobs = [];

  // Pass A: Wrap Cover
  if (!opts.skipPassA && spec.cover && fs.existsSync(spec.cover)) {
    const coverBuf = fs.readFileSync(spec.cover);
    const b64 = coverBuf.toString('base64');
    jobs.push({
      id: `${spec.slug}_passA_cover`,
      pass: 'A_COVER',
      pages: ['Cover'],
      prompt: buildCoverPrompt(spec),
      pdfBase64: b64,
      rawBytes: coverBuf.length,
      b64Bytes: b64.length,
    });
    console.log(`   Pass A (Cover): ${(coverBuf.length / 1048576).toFixed(2)} MB raw / ${(b64.length / 1048576).toFixed(2)} MB b64`);
  }

  // Pass B: Interior slices
  if (!opts.skipPassB) {
    for (let start = 1; start <= totalPages; start += opts.chunkPages) {
      const end = Math.min(totalPages, start + opts.chunkPages - 1);
      const pageList = [];
      for (let p = start; p <= end; p++) pageList.push(p);
      let sliceBuf = await slicePdfPages(srcDoc, pageList);
      // If a single slice is > 4.2 MB raw, split it in half so inline batch stays nimble
      if (sliceBuf.length > 4.2 * 1048576 && pageList.length > 2) {
        const mid = Math.ceil(pageList.length / 2);
        for (const subPages of [pageList.slice(0, mid), pageList.slice(mid)]) {
          const subBuf = await slicePdfPages(srcDoc, subPages);
          const subB64 = subBuf.toString('base64');
          jobs.push({
            id: `${spec.slug}_passB_p${subPages[0]}-${subPages[subPages.length - 1]}`,
            pass: 'B_INTERIOR',
            pages: subPages,
            prompt: buildSlicePrompt(spec, subPages),
            pdfBase64: subB64,
            rawBytes: subBuf.length,
            b64Bytes: subB64.length,
          });
        }
      } else {
        const b64 = sliceBuf.toString('base64');
        jobs.push({
          id: `${spec.slug}_passB_p${start}-${end}`,
          pass: 'B_INTERIOR',
          pages: pageList,
          prompt: buildSlicePrompt(spec, pageList),
          pdfBase64: b64,
          rawBytes: sliceBuf.length,
          b64Bytes: b64.length,
        });
      }
    }
    const passBJobs = jobs.filter((j) => j.pass === 'B_INTERIOR');
    const maxRaw = Math.max(...passBJobs.map((j) => j.rawBytes));
    console.log(`   Pass B (Interior): ${passBJobs.length} slices (max ${(maxRaw / 1048576).toFixed(2)} MB raw)`);
  }

  // Pass C: Quiz <-> Answer Key 1-to-1 parity
  let detectedQuiz = { quizPages: [], answerPages: [], combinedPages: [] };
  if (!opts.skipPassC) {
    detectedQuiz = detectQuizAndAnswerPages(pageTexts, totalPages);
    console.log(`   Pass C (Quiz Parity): detected Quiz pp. [${detectedQuiz.quizPages.join(',')}] | Answer Key pp. [${detectedQuiz.answerPages.join(',')}]`);
    if (detectedQuiz.combinedPages.length >= 2) {
      const qBuf = await slicePdfPages(srcDoc, detectedQuiz.combinedPages);
      const b64 = qBuf.toString('base64');
      jobs.push({
        id: `${spec.slug}_passC_quiz_parity`,
        pass: 'C_QUIZ_PARITY',
        pages: detectedQuiz.combinedPages,
        prompt: buildQuizParityPrompt(spec, detectedQuiz.quizPages, detectedQuiz.answerPages, detectedQuiz.combinedPages),
        pdfBase64: b64,
        rawBytes: qBuf.length,
        b64Bytes: b64.length,
      });
      console.log(`   Pass C slice size: ${(qBuf.length / 1048576).toFixed(2)} MB raw / ${(b64.length / 1048576).toFixed(2)} MB b64`);
    }
  }

  const groups = packBatchGroups(jobs);
  console.log(`   Planned execution: ${jobs.length} PDF requests across ${groups.length} batch group(s) (mode=${opts.mode})`);
  for (let gi = 0; gi < groups.length; gi++) {
    const mb = (groups[gi].reduce((s, j) => s + j.b64Bytes, 0) / 1048576).toFixed(2);
    console.log(`     Group ${gi + 1}: [${groups[gi].map((j) => j.id).join(', ')}] (${mb} MB b64)`);
  }

  if (opts.dryRun) {
    console.log('   [dry-run] Skipping Gemini API calls.');
    return null;
  }

  const allResults = [];
  if (opts.mode === 'direct') {
    for (const job of jobs) {
      console.log(`   → Direct call: ${job.id}...`);
      const res = await callDirect(apiKey, job.prompt, job.pdfBase64);
      allResults.push({ job, ...res });
    }
  } else {
    // Submit all batch groups in parallel (small concurrency <= 3 to be polite)
    const queue = groups.map((g, idx) => ({ g, idx }));
    const groupOutputs = new Array(groups.length);
    const workers = Array.from({ length: Math.min(3, groups.length) }, async () => {
      while (queue.length > 0) {
        const item = queue.shift();
        if (!item) break;
        groupOutputs[item.idx] = await runBatchGroup(apiKey, item.g, `${spec.slug}-g${item.idx + 1}`);
      }
    });
    await Promise.all(workers);
    for (const arr of groupOutputs) allResults.push(...(arr || []));
  }

  const findings = [];
  let coverSummary = '';
  let quizParity = null;
  const usageTotals = { promptTokenCount: 0, candidatesTokenCount: 0, thoughtsTokenCount: 0, totalTokenCount: 0 };

  for (const r of allResults) {
    if (r.usage) {
      usageTotals.promptTokenCount += r.usage.promptTokenCount || 0;
      usageTotals.candidatesTokenCount += r.usage.candidatesTokenCount || 0;
      usageTotals.thoughtsTokenCount += r.usage.thoughtsTokenCount || 0;
      usageTotals.totalTokenCount += r.usage.totalTokenCount || 0;
    }
    const d = r.data || {};
    if (r.job.pass === 'A_COVER') {
      coverSummary = d.summary || '';
    } else if (r.job.pass === 'C_QUIZ_PARITY') {
      quizParity = {
        quiz_pages: detectedQuiz.quizPages,
        answer_pages: detectedQuiz.answerPages,
        quiz_question_count: d.quiz_question_count ?? null,
        answer_key_count: d.answer_key_count ?? null,
        matched_cleanly: Boolean(d.matched_cleanly),
        summary: d.summary || '',
      };
    }
    for (const f of Array.isArray(d.findings) ? d.findings : []) {
      findings.push({
        pass: r.job.pass,
        ...f,
      });
    }
  }

  const report = {
    slug: spec.slug,
    title: spec.title,
    model: MODEL,
    mode: opts.mode,
    generated_at: new Date().toISOString(),
    interior_path: spec.interior,
    cover_path: !opts.skipPassA && spec.cover && fs.existsSync(spec.cover) ? spec.cover : null,
    total_pages: totalPages,
    cover_summary: coverSummary,
    quiz_parity: quizParity,
    usage_totals: usageTotals,
    findings,
  };

  const outDir = opts.outDir || path.join(ROOT, 'audits', 'kdp_vision_proofread', spec.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const jsonPath = path.join(outDir, 'proofread_report.json');
  const mdPath = path.join(outDir, 'PROOFREAD_REPORT.md');
  const md = renderMarkdownReport(report);

  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  fs.writeFileSync(mdPath, md, 'utf8');
  console.log(`   ✅ Saved ${jsonPath}`);
  console.log(`   ✅ Saved ${mdPath}`);

  if (spec.exportDir && fs.existsSync(spec.exportDir)) {
    const mirrorMd = path.join(spec.exportDir, 'PROOFREAD_REPORT.md');
    fs.writeFileSync(mirrorMd, md, 'utf8');
    console.log(`   ✅ Mirrored ${mirrorMd}`);
  }

  const hi = findings.filter((f) => f.severity === 'HIGH').length;
  const mdC = findings.filter((f) => f.severity === 'MED').length;
  const lo = findings.filter((f) => f.severity === 'LOW').length;
  console.log(`   📊 Summary: ${hi} HIGH · ${mdC} MED · ${lo} LOW | tokens in=${usageTotals.promptTokenCount} out=${usageTotals.candidatesTokenCount} thoughts=${usageTotals.thoughtsTokenCount}`);
  return report;
}

async function main() {
  const opts = parseArgs(process.argv);
  const apiKey = resolveApiKey();
  if (!opts.dryRun && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY not found in environment or .env.local/.env');
    process.exit(1);
  }

  let targets = [];
  if (opts.book === 'all') {
    targets = [BOOK_REGISTRY.cme, BOOK_REGISTRY.cold_war, BOOK_REGISTRY.medicine];
  } else if (opts.book && BOOK_REGISTRY[opts.book]) {
    targets = [BOOK_REGISTRY[opts.book]];
  } else if (opts.interior) {
    targets = [
      {
        slug: opts.slug || path.basename(opts.interior, '.pdf').toLowerCase().replace(/[^a-z0-9_-]+/g, '_'),
        title: path.basename(opts.interior, '.pdf'),
        exportDir: path.dirname(opts.interior),
        interior: path.resolve(opts.interior),
        cover: opts.cover ? path.resolve(opts.cover) : '',
        dateWindow: 'specified in interior',
        expectedQuizCount: null,
      },
    ];
  } else {
    console.error('Usage: node scripts/audit_kdp_book_vision.mjs --book=<cme|cold_war|medicine|all> [--dry-run]');
    process.exit(1);
  }

  for (const spec of targets) {
    await auditBook(spec, opts, apiKey);
  }
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
