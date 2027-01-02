#!/usr/bin/env node
/**
 * scripts/audit_kdp_whole_book_editorial.mjs
 *
 * Paid 50%-off Async Batch Gemini 4 Neon WHOLE-BOOK "Commissioning Editor,
 * Repetition, Double-Blind Senior Examiner & Parent-on-iPhone" Audit.
 *
 * Reads the complete page-by-page text of each compiled KDP Interior PDF
 * (plus verbatim official Edexcel 1HI0 spec JSON, Upload Sheet & A+ Copy)
 * in ONE holistic call per book — catching repetition, low-value pages,
 * unanswerable quiz Qs, subtle spec gaps, and over-marked models that
 * page-by-page layout Vision cannot see.
 *
 * Usage:
 *   node scripts/audit_kdp_whole_book_editorial.mjs --unit=all --dry-run
 *   node scripts/audit_kdp_whole_book_editorial.mjs --unit=all --fresh
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const ROOT = process.cwd();
const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const MODEL = 'gemini-4-neon';
const PRICING = { input: 1.50, cached: 0.075, output: 7.50 }; // 50%-off Batch per 1M tokens
const POLL_INTERVAL_MS = 20_000;
const MAX_POLLS = 180; // 60 mins max
const MAX_EST_COST_USD = 2.50;

const BOOKS = [
  {
    unitId: 'weimar_nazi_germany',
    slug: 'weimar_colour_96p_v4',
    folder: 'weimar_colour_96p_v4',
    title: 'Weimar & Nazi Germany (1918–39) — 96p v4',
    paper: 'Paper 3 Option 31 (1HI0/31, 2026+ Issue 6 Erratum: Concordat & Reich Church in KT 3.3; 1 hr 30 mins, 52 marks = 48 + 4 SPaG on Q3d ONLY; mandatory Q2a OR Q2b choice)',
    specFile: 'public/data/specifications/paper3_31_weimar_nazi_germany.json',
    pages: 96,
    modelPages: [83, 84, 85, 86, 87, 88, 89],
    quizPages: [70, 71, 72, 73, 74, 75, 76, 77],
    answerPages: [78, 79],
    listPrice: '£9.99 launch / £10.99 peak (£3.44 print)',
    expectedStructure: 'pp.1-5 front, pp.6-28 Part 1 (16 topics + 3 rotated maps + 4 VF), pp.29-33 Ref Dossier, pp.34-67 Part 2 Divider/Tracker + 16 Recall spreads, pp.68-79 Part 3 Divider/Log + 80Q Quiz + 2p Key, pp.80-89 Paper 3 Mock + 7 Models, pp.90-93 Fillable Timeline, pp.94-96 Credits/Hub/IBC.',
  },
  {
    unitId: 'edexcel_medicine',
    slug: 'medicine_colour_132p_v11',
    folder: 'medicine_colour_132p_v11',
    title: 'Medicine in Britain (c1250–present + Western Front) — 132p v11',
    paper: 'Paper 1 Option 11 (1HI0/11, 2026+: 1 hr 20 mins, 52 marks = 48 + 4 SPaG on Q5/Q6 ONLY; Section A Western Front Q1a[2]+Q1b[2]+Q2a[8]+Q2b[4], Section B Q3[4]+Q4[12]+Q5 or Q6[16+4])',
    specFile: 'public/data/specifications/paper1_11_medicine_britain.json',
    pages: 132,
    modelPages: [115, 116, 117, 118, 119, 120, 121, 122, 123],
    quizPages: [102, 103, 104, 105, 106, 107, 108, 109],
    answerPages: [110, 111],
    listPrice: '£10.99 launch / £11.99 peak (£4.41 print)',
    expectedStructure: 'pp.1-5 front, pp.6-40 Part 1 (27 topics + 7 VF + Ypres Atlas p.33), pp.41-43 Ref Dossier, pp.44-99 Part 2 Divider/Tracker + 27 Recall spreads, pp.100-111 Part 3 Divider/Log + 80Q Quiz + 2p Key, pp.112-123 Paper 1 Mock + 7 Models, pp.124-128 Fillable Timeline, p.129 Q2b Archive Bank, pp.130-132 Credits/Hub/IBC.',
  },
  {
    unitId: 'eee',
    slug: 'eee_colour_90p_v2',
    folder: 'eee_colour_90p_v2',
    title: 'Early Elizabethan England (1558–88) — 90p v2',
    paper: 'Paper 2B Option B4 (1HI0/B4, 2026+: 55 mins, 32 marks, ZERO SPaG, ZERO sources; Q1a[2]+Q1b[2]+Q2[12]+EITHER Q3 OR Q4[16]; strictly 1558–88 with 1590 Roanoke relief coda only)',
    specFile: 'public/data/specifications/paper2_b4_early_elizabethan_england.json',
    pages: 90,
    modelPages: [78, 79, 80, 81],
    quizPages: [66, 67, 68, 69, 70, 71, 72, 73],
    answerPages: [74, 75],
    listPrice: '£9.99 launch / £10.99 peak (£3.28 print)',
    expectedStructure: 'pp.1-5 front, pp.6-32 Part 1 (12 topics + 4 rotated maps + 10 Focus/Deep Dives), pp.33-37 Ref Dossier, pp.38-63 Part 2 Divider/Tracker + 12 Recall spreads, pp.64-75 Part 3 Divider/Log + 80Q Quiz + 2p Key, pp.76-83 Paper 2B Mock + 4 Models + Clinic + 6 bonus stems, pp.84-87 Fillable Timeline, pp.88-90 Credits/Hub/IBC.',
  },
  {
    unitId: 'gcse_cold_war',
    slug: 'cold_war_colour_90p_v8',
    folder: 'cold_war_colour_90p_v8',
    title: 'Superpower Relations & the Cold War (1941–91) — 90p v8',
    paper: 'Paper 2P Option P4 (1HI0/P4, 2026+: 55 mins, 32 marks, ZERO SPaG, ZERO sources; Q1a[4]+Q1b[4]+Q2[8]+Q3 Pick 2 of 3[8+8]; strictly 1941–25 Dec 1991)',
    specFile: 'public/data/specifications/paper2_p4_superpower_cold_war.json',
    pages: 90,
    modelPages: [78, 79, 80, 81, 82],
    quizPages: [66, 67, 68, 69, 70, 71, 72, 73],
    answerPages: [74, 75],
    listPrice: '£9.99 launch / £10.99 peak (£3.28 print)',
    expectedStructure: 'pp.1-5 front, pp.6-31 Part 1 (12 topics + 6 rotated maps + 7 Deep Dives/VF), pp.32-37 Ref Dossier, pp.38-63 Part 2 Divider/Tracker + 12 Recall spreads, pp.64-75 Part 3 Divider/Log + 80Q Quiz + 2p Key, pp.76-83 Paper 2P Mock + 5 Models + Clinic, pp.84-87 Fillable Timeline, pp.88-90 Credits/Hub/IBC.',
  },
  {
    unitId: 'cme_new',
    slug: 'cme_colour_90p_v15',
    folder: 'cme_colour_90p_v15',
    title: 'Conflict in the Middle East (1945–95) — 90p v15',
    paper: 'Paper 2P Option P5 (1HI0/P5, 2026+: 55 mins, 32 marks, ZERO SPaG, ZERO sources; Q1a[4]+Q1b[4]+Q2[8]+Q3 Pick 2 of 3[8+8]; p.6 non-examined 1915–39 context; Education Act 1996 ss.406–407 impartiality)',
    specFile: 'public/data/specifications/paper2_p5_middle_east.json',
    pages: 90,
    modelPages: [78, 79, 80, 81, 82],
    quizPages: [66, 67, 68, 69, 70, 71, 72, 73],
    answerPages: [74, 75],
    listPrice: '£9.99 launch / £10.99 peak (£3.28 print)',
    expectedStructure: 'pp.1-5 front, pp.6-28 Part 1 (p.6 context + 15 topics + 7 portrait maps), pp.29-31 Ref Dossier, pp.32-63 Part 2 Divider/Tracker + 15 Recall spreads, pp.64-75 Part 3 Divider/Log + 80Q Quiz + 2p Key, pp.76-83 Paper 2P Mock + 5 Models + Clinic, pp.84-87 Fillable Timeline, pp.88-90 Credits/Hub/IBC.',
  },
];

const argv = process.argv.slice(2);
const unitArg = argv.find((a) => a.startsWith('--unit='));
const targetUnit = unitArg ? unitArg.slice(7).trim() : 'all';
const dryRun = argv.includes('--dry-run');
const fresh = argv.includes('--fresh');
const stateArg = argv.find((a) => a.startsWith('--state-file='));
const stateFile = stateArg
  ? path.resolve(ROOT, stateArg.slice(13).trim())
  : path.join(ROOT, 'temp_backups', 'kdp_editorial_batch_wave5.json');

const selected = targetUnit === 'all' ? BOOKS : BOOKS.filter((b) => b.unitId === targetUnit);
if (!selected.length) throw new Error(`Unknown --unit=${targetUnit}`);

function loadGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  throw new Error('GEMINI_API_KEY not found in environment or .env.local');
}

async function extractBookPageText(book) {
  const dir = path.join(G_KDP, book.folder);
  const intFile = fs.readdirSync(dir).find((f) => /Interior.*\.pdf$/i.test(f));
  if (!intFile) throw new Error(`Interior PDF not found in ${dir}`);
  const buf = fs.readFileSync(path.join(dir, intFile));

  const pages = [];
  const options = {
    pagerender: async (pageData) => {
      const textContent = await pageData.getTextContent({ normalizeWhitespace: true });
      let lastY = null;
      let lastX = null;
      let lastRight = null;
      let out = '';
      for (const item of textContent.items) {
        const str = item.str || '';
        if (!str) continue;
        const tr = item.transform || [10, 0, 0, 10, 0, 0];
        const fsPx = Math.hypot(tr[0], tr[1]) || Math.hypot(tr[2], tr[3]) || 10;
        const x = tr[4];
        const y = tr[5];
        const isHorizontal = Math.abs(tr[0]) >= Math.abs(tr[1]);
        if (lastY !== null) {
          if (Math.abs(y - lastY) > Math.max(3, fsPx * 0.45)) {
            out += '\n';
          } else if (!isHorizontal && lastX !== null && Math.abs(x - lastX) > Math.max(3, fsPx * 0.45)) {
            out += '\n';
          } else if (isHorizontal && lastRight !== null && (x - lastRight) > Math.max(1.2, fsPx * 0.16)) {
            if (!out.endsWith(' ') && !out.endsWith('\n') && !str.startsWith(' ')) out += ' ';
          }
        }
        out += str;
        lastY = y;
        lastX = x;
        lastRight = isHorizontal ? (x + (item.width || 0)) : null;
      }
      const pno = pages.length + 1;
      const clean = out.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      pages.push({ page: pno, text: clean });
      return `=== PAGE ${pno} ===\n${clean}`;
    },
  };

  await pdfParse(buf, options);
  if (pages.length !== book.pages) {
    throw new Error(`Extracted ${pages.length} pages for ${book.unitId}, expected ${book.pages}`);
  }

  // Blind self-awarded model score badges on Model Answer pages for genuine cold examiner marking
  const modelSet = new Set(book.modelPages);
  const blindedText = pages
    .map((p) => {
      let body = p.text;
      if (modelSet.has(p.page)) {
        body = body
          .replace(/\b(4\+4|16\+4|12\/12|16\/16|8\/8|4\/4|20\/20|15\/16|11\/12|7\/8)\b/g, '[SCORE BLINDED]')
          .replace(/(\bFULL-MARK MODEL\b|\bGRADE 8[–-]9 WORKED MODEL\b)/gi, '[BLINDED MODEL]')
          .replace(/WHY THIS EARNS [0-9/]+/gi, 'WHY THIS MODEL [BLINDED]');
      }
      return `\n=== PAGE ${p.page} ===\n${body}`;
    })
    .join('\n');

  return { intFile, pageCount: pages.length, text: blindedText };
}

function buildPrompt(book, extractedText, specJsonText, uploadSheetText, aplusText) {
  return `You are a brutally honest **UK GCSE History Commissioning Editor (Hodder/Oxford standard)**, **Senior Pearson Edexcel 1HI0 Examiner**, and **Time-Poor Parent shopping on Amazon.co.uk on an iPhone**.

You have been handed the **COMPLETE page-by-page text** of an entire compiled KDP full-colour revision paperback (${book.title}), plus the **verbatim official Edexcel 1HI0 specification JSON**, the **Amazon Upload Sheet** (title, blurb, price), and the **A+ Content native copy**.

IGNORE visual/pixel layout (margins, fonts, image borders — a separate Vision audit already checked layout). Focus **100% on substance, repetition, exam-mark value per page, spec depth, quiz answerability, double-blind model-answer marking, readability, and commercial competitiveness vs CGP (£6.99 revision guide + £6.99 workbook).**

**IMPORTANT NOTE ON INTENTIONAL PEDAGOGY:**
- Part 2 contains facing Active Recall spreads (Left: 1-Min Recall Key; Right: intentionally ruled write-in Recall Sheet for retrieval practice). Do NOT penalise Part 2 for mirroring Part 1's *topics* — DO flag if Part 2 merely copy-pastes prose instead of distilling recall cues, or if Part 1 Visual Focus/Reference pages unnecessarily duplicate adjacent Topic Pages without adding a fresh angle.
- Self-awarded model score badges on pp. ${book.modelPages.join(', ')} have been replaced with \`[SCORE BLINDED]\`. Mark EVERY worked model answer COLD against 2026+ Edexcel mark schemes — be strict!

**Book Context:**
- Title: ${book.title}
- Exam Paper & Rules: ${book.paper}
- Price: ${book.listPrice}
- Structure: ${book.expectedStructure}

Return a crisp, structured Markdown report with **EXACTLY these 7 sections** (cite exact page numbers and exact question numbers; zero fluff, zero sycophancy — praise only what genuinely earns it, flag real weaknesses ruthlessly):

## 1. Overall Publish-Readiness Verdict & Score (\`/100\`)
Give a concrete score \`XX/100\`, a 1-line verdict (**GO FOR PROOF/PUBLISH** / **GO WITH OPTIONAL POLISH** / **FIX BEFORE UPLOAD**), Top 3 Genuine Strengths, and Top 3 Honest Weaknesses.

## 2. Cross-Book Repetition & Redundancy Audit
- Table of **exact page pairs** where content repeats unnecessarily across Part 1 Topic Pages, Visual Focus/Deep Dives, Reference Dossier, Fillable Timeline, or Exam Quick-Map without adding a new analytical angle (severity: \`HIGH\` / \`MED\` / \`LOW\` + concrete fix).
- **80-Question Quiz Duplicate Check** (pp. ${book.quizPages[0]}–${book.quizPages[book.quizPages.length - 1]}): list EVERY duplicate or near-duplicate question pair (same fact/year tested twice) or over-tested topic vs neglected topic.

## 3. \`£0.027\`/Page Value & Pacing Audit
- Rate overall value density for a tired Year 11 student.
- Flag any **low-ROI / filler pages** (explain why they add weak marginal value) and list the **Top 5 highest-ROI standout pages**.

## 4. Deep Official Edexcel \`1HI0\` Specification Coverage
Check EVERY Key Topic and bullet point in the attached verbatim spec JSON:
- Table of any bullet that is **missing, thinly name-dropped, or under-taught** for writing a Level 3/4 paragraph (cite spec bullet + where it appears + what exact fact/date/link is missing).
- Confirm explicit verdict on any date-window violations or June 2026 Issue 6 rules (for Weimar).

## 5. Quiz ↔ Notes Answerability Audit (All 80 Questions)
Check every single Q1–Q80 against its Answer Key (pp. ${book.answerPages.join('–')}) and Part 1/Reference text:
- List **EVERY question whose exact answer is NOT clearly taught inside Part 1 or the Reference Dossier** (Q# · Answer · Status: \`UNANSWERABLE\` / \`PARTIAL\` / \`AMBIGUOUS\` · Missing fact or suggested fix). If all 80 are cleanly answerable, state that explicitly after checking all 80!
- Also note any wrong/imprecise answer key wording.

## 6. Double-Blind Senior Examiner Marking of Every Model Answer
Mark EVERY worked model answer on pp. ${book.modelPages.join(', ')} COLD (treat \`[SCORE BLINDED]\` as unknown):
- Table: \`| Page & Q# | My Cold Score | Level | Verdict | Exact Mark-Scheme Reasoning (Any Cap / Weakness / What Earns Top Band) |\`
- Verdicts strictly one of: \`GENUINE TOP BAND\`, \`BORDERLINE\`, \`CAPPED\`.

## 7. 15-Year-Old Readability, AI-Sheen & "Parent on an iPhone" Benchmark (vs CGP)
- Flag any robotic/AI-sheen phrasing, repetitive sentence openers, teacher-speak, or jargon teens skip.
- Score the first 6 "Look Inside" pages (\`pp. 1–6\`) as a **10-second purchase hook** (\`/10\`).
- Compare honestly against **CGP (\`£6.99\` guide + \`£6.99\` workbook = \`£13.98\`)**: does the Amazon blurb + A+ native copy immediately justify **${book.listPrice}**? Give 2–3 razor-sharp commercial recommendations (zero fluff).

---
### ATTACHED 1: OFFICIAL VERBATIM EDEXCEL SPECIFICATION JSON
\`\`\`json
${specJsonText}
\`\`\`

---
### ATTACHED 2: AMAZON UPLOAD SHEET (METADATA & BLURB)
\`\`\`markdown
${uploadSheetText}
\`\`\`

---
### ATTACHED 3: A+ CONTENT NATIVE COPY
\`\`\`markdown
${aplusText}
\`\`\`

---
### ATTACHED 4: COMPLETE BOOK TEXT (PAGES 1–${book.pages}, MODEL SCORES BLINDED)
${extractedText}
`;
}

function saveState(state) {
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
}

function extractTextFromResp(resp) {
  const parts = resp?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
}

function normalizeUsage(u) {
  const promptTokens = Number(u?.promptTokenCount || 0);
  const cachedTokens = Number(u?.cachedContentTokenCount || 0);
  const candTokens = Number(u?.candidatesTokenCount || 0);
  const thinkTokens = Number(u?.thoughtsTokenCount || 0);
  return {
    input: promptTokens,
    cached: cachedTokens,
    output: candTokens + thinkTokens,
    thoughts: thinkTokens,
  };
}

function estUsd(usage) {
  const uncached = Math.max(0, usage.input - usage.cached);
  return (uncached / 1e6) * PRICING.input + (usage.cached / 1e6) * PRICING.cached + (usage.output / 1e6) * PRICING.output;
}

async function main() {
  const apiKey = dryRun ? null : loadGeminiApiKey();

  // Extract all books first & verify cost sanity
  const payloads = [];
  let totalEstInputTokens = 0;
  for (const book of selected) {
    const { intFile, pageCount, text } = await extractBookPageText(book);
    const specText = fs.readFileSync(path.join(ROOT, book.specFile), 'utf8');
    const dir = path.join(G_KDP, book.folder);
    const sheetFn = fs.readdirSync(dir).find((f) => /^KDP_UPLOAD_SHEET_.*\.md$/i.test(f));
    const sheetText = sheetFn ? fs.readFileSync(path.join(dir, sheetFn), 'utf8') : '';
    const apPath = path.join(dir, 'aplus', 'APLUS_UPLOAD_GUIDE.md');
    const apText = fs.existsSync(apPath) ? fs.readFileSync(apPath, 'utf8') : '';

    const prompt = buildPrompt(book, text, specText, sheetText, apText);
    const estIn = Math.ceil(prompt.length / 3.8);
    totalEstInputTokens += estIn;
    console.log(`[EXTRACT] ${book.unitId.padEnd(22)} ${pageCount}p (${intFile}) | chars=${prompt.length.toLocaleString()} | estInTok=${estIn.toLocaleString()}`);
    payloads.push({
      book,
      intFile,
      prompt,
      estIn,
    });
  }

  // Rough cost estimate (input + ~12k output+thinking per book)
  const estTotalOut = payloads.length * 12000;
  const estCost = (totalEstInputTokens / 1e6) * PRICING.input + (estTotalOut / 1e6) * PRICING.output;
  console.log(`[COST-CHECK] ${payloads.length} books | estInTok=${totalEstInputTokens.toLocaleString()} | estOutTok~${estTotalOut.toLocaleString()} | EST BATCH COST: $${estCost.toFixed(3)} USD`);
  if (estCost > MAX_EST_COST_USD) {
    throw new Error(`ABORT: estimated cost $${estCost.toFixed(2)} exceeds safety ceiling $${MAX_EST_COST_USD.toFixed(2)}`);
  }
  if (dryRun) {
    const first = payloads[0];
    if (first) {
      const m = first.prompt.match(/=== PAGE 6 ===\n([\s\S]{0,250})/);
      console.log(`[DRY-RUN SAMPLE ${first.book.unitId} p.6]: ${JSON.stringify(m ? m[1] : '(p.6 marker not found)')}`);
    }
    console.log('[DRY-RUN] Complete — zero API calls made.');
    return;
  }

  let state;
  if (!fresh && fs.existsSync(stateFile)) {
    state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    console.log(`[BATCH-EDITORIAL] Resuming ${stateFile} (${state.batchName})`);
  } else {
    if (fresh && fs.existsSync(stateFile)) fs.unlinkSync(stateFile);
    const requests = payloads.map((p) => ({
      metadata: { key: p.book.unitId },
      request: {
        contents: [{ role: 'user', parts: [{ text: p.prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 32768,
          thinkingConfig: {
            thinkingLevel: 'MEDIUM',
          },
        },
      },
    }));
    const bodyStr = JSON.stringify({
      batch: {
        display_name: `hs-editorial-wave5-${Date.now()}`,
        input_config: { requests: { requests } },
      },
    });
    const mb = (Buffer.byteLength(bodyStr, 'utf8') / 1048576).toFixed(2);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:batchGenerateContent`, {
      method: 'POST',
      signal: AbortSignal.timeout(120000),
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: bodyStr,
    });
    if (!res.ok) {
      const errTxt = (await res.text().catch(() => '')).slice(0, 500);
      throw new Error(`Batch create failed (${res.status}): ${errTxt}`);
    }
    const created = await res.json();
    if (!created.name) throw new Error('Batch create returned no name');
    state = {
      model: MODEL,
      batchName: created.name,
      createdAt: new Date().toISOString(),
      state: 'BATCH_STATE_PENDING',
      books: payloads.map((p) => ({ unitId: p.book.unitId, slug: p.book.slug, folder: p.book.folder, title: p.book.title })),
      done: false,
    };
    saveState(state);
    console.log(`[BATCH-EDITORIAL] Submitted ${payloads.length} books -> ${created.name} (${mb} MB)`);
  }

  for (let poll = 1; poll <= MAX_POLLS; poll++) {
    if (state.done) break;
    if (poll > 1) await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${state.batchName}`, {
      signal: AbortSignal.timeout(90000),
      headers: { 'x-goog-api-key': apiKey },
    }).catch((e) => ({ ok: false, status: 'NET', message: String(e) }));

    if (!pollRes || !pollRes.ok) {
      console.warn(`  [POLL ${poll}] transient fetch issue (${pollRes?.status})`);
      continue;
    }
    const pollJson = await pollRes.json();
    const newState = pollJson.metadata?.state || pollJson.state || 'UNKNOWN';
    if (newState !== state.state) {
      console.log(`  [POLL ${poll}] ${state.state} -> ${newState}`);
      state.state = newState;
      saveState(state);
    } else if (poll % 3 === 0) {
      console.log(`  [HEARTBEAT poll ${poll}/${MAX_POLLS}] ${newState}`);
    }

    if (newState === 'BATCH_STATE_SUCCEEDED') {
      const entries =
        pollJson.response?.inlinedResponses?.inlinedResponses ||
        pollJson.response?.inlinedResponses ||
        [];
      const byUnit = new Map(BOOKS.map((b) => [b.unitId, b]));
      let grandCost = 0;
      let grandIn = 0;
      let grandOut = 0;
      let errs = 0;

      entries.forEach((entry, idx) => {
        const unitKey = entry?.metadata?.key || state.books[idx]?.unitId;
        const book = byUnit.get(unitKey);
        if (!book) {
          console.warn(`Unknown key in response: ${unitKey}`);
          errs++;
          return;
        }
        if (entry.error) {
          console.error(`❌ API ERROR for ${unitKey}: ${JSON.stringify(entry.error).slice(0, 300)}`);
          errs++;
          return;
        }
        const resp = entry.response;
        const finishReason = resp?.candidates?.[0]?.finishReason || 'UNKNOWN';
        const usage = normalizeUsage(resp?.usageMetadata);
        const cost = estUsd(usage);
        grandCost += cost;
        grandIn += usage.input;
        grandOut += usage.output;
        const body = extractTextFromResp(resp);
        if (!body) {
          console.error(`❌ EMPTY RESPONSE for ${unitKey} | finish=${finishReason} in=${usage.input} out=${usage.output} think=${usage.thoughts}`);
          errs++;
          return;
        }
        if (finishReason !== 'STOP') {
          console.warn(`⚠️ TRUNCATED (${finishReason}) for ${unitKey} | in=${usage.input} out=${usage.output} think=${usage.thoughts}`);
          if (finishReason === 'MAX_TOKENS') errs++;
        }
        const scoreM = body.match(/(\d{2,3})\s*\/\s*100/);
        const scoreStr = scoreM ? `${scoreM[1]}/100` : 'n/a';
        const header = [
          `# Whole-Book Commissioning Editor, Repetition & Double-Blind Examiner Audit — ${book.title}`,
          '',
          `- **Unit:** \`${book.unitId}\` (\`${book.pages}p\`)`,
          `- **Audited:** ${new Date().toISOString()}`,
          `- **Model & Tier:** \`${MODEL}\` · **\`batch\`** (50%-off Async Batch API)`,
          `- **Finish Reason:** \`${finishReason}\``,
          `- **Token Usage & Cost:** input=\`${usage.input.toLocaleString()}\` (cached=\`${usage.cached.toLocaleString()}\`) · output=\`${usage.output.toLocaleString()}\` (thinking=\`${usage.thoughts.toLocaleString()}\`) · **est. \`$${cost.toFixed(4)}\` USD**`,
          `- **Scope:** Complete page-by-page PDF text (model scores blinded) + verbatim Edexcel \`1HI0\` spec JSON + Upload Sheet + A+ native copy`,
          '',
          '---',
          '',
          body,
          '',
        ].join('\n');

        const repoOut = path.join(ROOT, 'audits', 'kdp_prelaunch_qa', `${book.slug}_whole_book_editorial_audit_wave5.md`);
        const driveOut = path.join(G_KDP, book.folder, 'EDITORIAL_REPETITION_AUDIT_WAVE5.md');
        fs.mkdirSync(path.dirname(repoOut), { recursive: true });
        fs.writeFileSync(repoOut, header, 'utf8');
        fs.writeFileSync(driveOut, header, 'utf8');
        console.log(`✅ ${book.unitId.padEnd(22)} score=${scoreStr.padEnd(7)} finish=${finishReason} | in=${usage.input.toLocaleString()} out=${usage.output.toLocaleString()} (think=${usage.thoughts.toLocaleString()}) | $${cost.toFixed(4)} -> ${repoOut}`);
      });

      state.done = true;
      state.finishedAt = new Date().toISOString();
      state.grandCostUsd = Number(grandCost.toFixed(4));
      state.errors = errs;
      saveState(state);
      console.log(`\n=== WHOLE-BOOK EDITORIAL AUDIT COMPLETE | in=${grandIn.toLocaleString()} out=${grandOut.toLocaleString()} | TOTAL EST. $${grandCost.toFixed(4)} USD | errors=${errs} ===`);
      if (errs > 0) process.exit(1);
      return;
    }

    if (['BATCH_STATE_FAILED', 'BATCH_STATE_CANCELLED', 'BATCH_STATE_EXPIRED'].includes(newState)) {
      throw new Error(`Batch ended with state ${newState}`);
    }
  }
  throw new Error('Batch polling timed out');
}

main().catch((err) => {
  console.error('❌ EDITORIAL AUDIT FAILED:', err);
  process.exit(1);
});
