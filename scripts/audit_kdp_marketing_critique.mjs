#!/usr/bin/env node
/**
 * scripts/audit_kdp_marketing_critique.mjs
 *
 * One-shot paid objective marketing, cover & Amazon KDP conversion critique
 * using Gemini 4 Neon (v1beta/interactions, standard tier, ~$0.08–$0.15 USD).
 *
 * Attaches 8 curated images:
 *   1. Current UNMASKED Weimar wraparound cover (front + spine + back)
 *   2. Simulated Amazon UK 180px search-results thumbnail strip + 480px series shelf (all 4 books)
 *   3. Upgraded compliant A+ Modules 1–3 (desktop 970px)
 *   4. Upgraded compliant A+ Modules 4–5 (desktop 970px)
 *   5. Simulated 360px mobile phone view (all 5 A+ modules)
 *   6. Interior sample: p06 (visual topic page)
 *   7. Interior sample: p09 rotated 90° upright (Versailles & Ruhr map)
 *   8. Interior sample: p82 (colour-annotated Grade 8–9 model answer)
 *
 * Saves Markdown critique to audits/kdp_prelaunch_qa/kdp_marketing_critique_2027-01-01.md
 * and the simulated Amazon thumbnail strip to the artifact directory.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const ARTIFACT_DIR = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\5055f59e-5596-4733-867f-b15a022085a1';
const OUT_MD = path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'kdp_marketing_critique_2027-01-01.md');
const THUMBS_ONLY = process.argv.includes('--thumbs-only');
const THUMB_OUT = path.join(ARTIFACT_DIR, THUMBS_ONLY ? 'kdp_amazon_thumbnail_test_5books.png' : 'kdp_amazon_thumbnail_test.png');

const MODEL = 'gemini-4-neon';
const PRICING = { input: 3.00, cached: 0.15, output: 15.00 }; // standard tier per 1M tokens

const SERIES = [
  {
    key: 'weimar',
    title: 'Edexcel GCSE History: Weimar & Nazi Germany 1918–39',
    subtitle: 'Paper 3 (1HI0/31) · 92p Colour',
    price: '£9.99',
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_v3_final', 'kdp_wrap_cover.png'),
    spineIn: 0.20718,
  },
  {
    key: 'medicine',
    title: 'Edexcel GCSE History: Medicine in Britain c1250–present',
    subtitle: 'Paper 1 (1HI0/11) · 128p Colour',
    price: '£10.99',
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_med_v10', 'kdp_wrap_cover.png'),
    spineIn: 0.28826,
  },
  {
    key: 'cold_war',
    title: 'Edexcel GCSE History: The Cold War 1941–91',
    subtitle: 'Paper 2 (1HI0/P4) · 86p Colour',
    price: '£9.99',
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_cw_v7', 'kdp_wrap_cover.png'),
    spineIn: 0.19367,
  },
  {
    key: 'cme',
    title: 'Edexcel GCSE History: Conflict in the Middle East 1945–95',
    subtitle: 'Paper 2 (1HI0/P5) · 86p Colour',
    price: '£9.99',
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_cme_v14', 'kdp_wrap_cover.png'),
    spineIn: 0.19367,
  },
  {
    key: 'eee',
    title: 'Edexcel GCSE History: Early Elizabethan England 1558–88',
    subtitle: 'Paper 2 (1HI0/B4) · 86p Colour',
    price: '£9.99',
    cover: path.join(ROOT, 'temp_backups', 'kdp_previews_eee_colour_v1', 'kdp_wrap_cover.png'),
    spineIn: 0.19367,
  },
];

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

function xmlEsc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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

function normalizeUsage(u) {
  if (!u || typeof u !== 'object') return { input: 0, cached: 0, output: 0, thoughts: 0 };
  return {
    input: Number(u.total_input_tokens ?? u.input_tokens ?? u.prompt_token_count ?? 0) || 0,
    cached: Number(u.total_cached_tokens ?? u.cached_tokens ?? u.cached_content_token_count ?? 0) || 0,
    output: Number(u.total_output_tokens ?? u.output_tokens ?? u.candidates_token_count ?? 0) || 0,
    thoughts: Number(u.total_thought_tokens ?? u.thought_tokens ?? u.thoughts_token_count ?? 0) || 0,
  };
}

async function extractUnmaskedFront(book) {
  const buf = fs.readFileSync(book.cover);
  const meta = await sharp(buf).metadata();
  const bleedIn = 0.125;
  const trimW = 8.5;
  const totalWIn = bleedIn + trimW + book.spineIn + trimW + bleedIn;
  const fx = Math.round(((bleedIn + trimW + book.spineIn) / totalWIn) * meta.width);
  const fy = Math.round((bleedIn / 11.25) * meta.height);
  const fw = Math.min(Math.round((trimW / totalWIn) * meta.width), meta.width - fx);
  const fh = Math.min(Math.round((11.0 / 11.25) * meta.height), meta.height - fy);
  return sharp(buf).extract({ left: fx, top: fy, width: fw, height: fh }).png().toBuffer();
}

async function buildAmazonThumbnailTestPng() {
  const W = 1560;
  const H = 870;
  const fronts = [];
  for (const b of SERIES) fronts.push(await extractUnmaskedFront(b));

  // Top zone: 5 x real 180px-tall Amazon UK search-result cards on #FFFFFF
  const composites = [];
  const labelSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>
      <rect x="0" y="0" width="${W}" height="44" fill="#131921"/>
      <text x="26" y="27" font-family="Arial, sans-serif" font-weight="700" font-size="14" fill="#FFFFFF">SIMULATED AMAZON.CO.UK SEARCH RESULTS (REAL 180 PX THUMBNAIL HEIGHT)</text>
      <line x1="26" y1="308" x2="${W - 26}" y2="308" stroke="#CBD5E1" stroke-width="1.5"/>
      <text x="26" y="338" font-family="Arial, sans-serif" font-weight="700" font-size="14" fill="#0F172A">5-BOOK SERIES SHELF COHESION TEST (ALL 5 GUIDES &#183; 345 PX HEIGHT, UNIFIED COVERS)</text>
      ${SERIES.map((b, i) => {
        const colW = (W - 52) / SERIES.length;
        const x = 26 + i * colW + 8;
        const t1 = b.title.replace(/^Edexcel GCSE History:\s*/i, '');
        const t2 = 'Edexcel GCSE History · Guide &amp; Workbook';
        return `
          <rect x="${x}" y="58" width="${colW - 16}" height="236" rx="4" fill="#FAFAFA" stroke="#E2E8F0" stroke-width="1"/>
          <text x="${x + (colW - 16) / 2}" y="256" font-family="Arial, sans-serif" font-weight="700" font-size="11.2" fill="#0F1111" text-anchor="middle">${xmlEsc(t1)}</text>
          <text x="${x + (colW - 16) / 2}" y="271" font-family="Arial, sans-serif" font-size="9.8" fill="#565959" text-anchor="middle">${t2}</text>
          <text x="${x + (colW - 16) / 2}" y="287" font-family="Arial, sans-serif" font-weight="800" font-size="13.5" fill="#B12704" text-anchor="middle">${xmlEsc(b.price)} <tspan font-weight="400" font-size="10" fill="#565959">Paperback</tspan></text>
          <text x="${x + (colW - 16) / 2}" y="790" font-family="Arial, sans-serif" font-weight="700" font-size="11.2" fill="#334155" text-anchor="middle">${xmlEsc(b.subtitle)}</text>
        `;
      }).join('')}
    </svg>`
  );
  composites.push({ input: labelSvg, left: 0, top: 0 });

  const colW = (W - 52) / SERIES.length;
  for (let i = 0; i < SERIES.length; i++) {
    const cx = Math.round(26 + i * colW + colW / 2);
    // 180px search thumbnail
    const thumb = await sharp(fronts[i]).resize({ height: 180, fit: 'inside' }).png().toBuffer();
    const tm = await sharp(thumb).metadata();
    composites.push({ input: thumb, left: cx - Math.round(tm.width / 2), top: 64 });
    // 345px shelf preview (zero horizontal overlap across 5 covers!)
    const shelf = await sharp(fronts[i]).resize({ height: 345, fit: 'inside' }).png().toBuffer();
    const sm = await sharp(shelf).metadata();
    composites.push({ input: shelf, left: cx - Math.round(sm.width / 2), top: 412 });
  }

  const outBuf = await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite(composites)
    .png()
    .toBuffer();

  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  fs.writeFileSync(THUMB_OUT, outBuf);
  return outBuf;
}

async function stackPngsVertically(paths, gap = 14) {
  const bufs = paths.map((p) => fs.readFileSync(p));
  const metas = await Promise.all(bufs.map((b) => sharp(b).metadata()));
  const maxW = Math.max(...metas.map((m) => m.width));
  const totalH = metas.reduce((s, m) => s + m.height, 0) + gap * (bufs.length - 1);
  let y = 0;
  const comps = [];
  for (let i = 0; i < bufs.length; i++) {
    comps.push({ input: bufs[i], left: 0, top: y });
    y += metas[i].height + gap;
  }
  return sharp({
    create: { width: maxW, height: totalH, channels: 4, background: { r: 241, g: 245, b: 249, alpha: 1 } },
  })
    .composite(comps)
    .png()
    .toBuffer();
}

async function toJpegBase64(input, { maxW = 1200, quality = 86 } = {}) {
  const buf = await sharp(input)
    .resize({ width: maxW, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
  return { base64: buf.toString('base64'), bytes: buf.length };
}

async function main() {
  if (THUMBS_ONLY) {
    await buildAmazonThumbnailTestPng();
    console.log(`✅ THUMBNAILS ONLY ($0.00 API): ${THUMB_OUT}`);
    return;
  }
  const apiKey = loadGeminiApiKey();
  const uploadSheetPath = path.join(G_KDP, 'weimar_colour_v3', 'KDP_UPLOAD_SHEET_WEIMAR_COLOUR_92P_V3.md');
  const uploadSheet = fs.readFileSync(uploadSheetPath, 'utf8');
  const aplusDir = path.join(G_KDP, 'weimar_colour_v3', 'aplus');

  console.log('[MARKETING-CRITIQUE] Building 8 multimodal attachments...');
  const thumbPng = await buildAmazonThumbnailTestPng();
  const mod123Png = await stackPngsVertically([
    path.join(aplusDir, '01_hero_hybrid_system.png'),
    path.join(aplusDir, '02_grade9_models_zoom.png'),
    path.join(aplusDir, '03_facing_recall_parent_check.png'),
  ]);
  const mod45Png = await stackPngsVertically([
    path.join(aplusDir, '04_maps_audio_ecosystem.png'),
    path.join(aplusDir, '05_series_why_historystep.png'),
  ]);
  const p09Upright = await sharp(path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_v3_final', 'p09.png'))
    .rotate(90)
    .png()
    .toBuffer();

  const attachments = [
    ['Image 1: Current UNMASKED Weimar Wraparound Cover (Back + Spine + Front)', await toJpegBase64(path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_v3_final', 'kdp_wrap_cover.png'), { maxW: 1500, quality: 88 })],
    ['Image 2: Simulated Amazon.co.uk 180px Search Thumbnails + 440px 4-Book Series Shelf (UNMASKED)', await toJpegBase64(thumbPng, { maxW: 1320, quality: 88 })],
    ['Image 3: Upgraded Compliant A+ Modules 1–3 (Desktop 970px)', await toJpegBase64(mod123Png, { maxW: 970, quality: 85 })],
    ['Image 4: Upgraded Compliant A+ Modules 4–5 (Desktop 970px)', await toJpegBase64(mod45Png, { maxW: 970, quality: 85 })],
    ['Image 5: Simulated 360px Mobile Phone Viewport (All 5 A+ Modules)', await toJpegBase64(path.join(aplusDir, 'APLUS_MOBILE_PREVIEW_360PX.png'), { maxW: 388, quality: 88 })],
    ['Image 6: Interior Killer Sample — Weimar p. 6 Topic Page', await toJpegBase64(path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_v3_final', 'p06.png'), { maxW: 1000, quality: 85 })],
    ['Image 7: Interior Killer Sample — Weimar p. 9 Versailles & Ruhr Map (rotated upright)', await toJpegBase64(p09Upright, { maxW: 1050, quality: 85 })],
    ['Image 8: Interior Killer Sample — Weimar p. 82 Colour-Annotated Grade 8–9 Model Answer', await toJpegBase64(path.join(ROOT, 'temp_backups', 'kdp_previews_weimar_v3_final', 'p82.png'), { maxW: 1000, quality: 85 })],
  ];

  const totalBytes = attachments.reduce((s, [, a]) => s + a.bytes, 0);
  console.log(`[MARKETING-CRITIQUE] Total JPEG payload: ${(totalBytes / 1048576).toFixed(2)} MB across ${attachments.length} images.`);

  const prompt = `You are playing TWO brutally honest, zero-flattery objective reviewers inspecting HistoryStep's flagship UK Amazon KDP GCSE History paperback series (Weimar & Nazi Germany 92p Colour Edition as lead sample, plus all 4 series covers):

- **Reviewer 1:** Senior UK Amazon KDP Educational Publisher & Conversion Specialist (benchmarking directly against CGP £5.99, Pearson Revise £6.99, and Oxford Revise £9.99).
- **Reviewer 2:** Busy UK Year 11 Parent & GCSE History Teacher shopping on an iPhone at 9 pm Sunday before mock exams.

DO NOT flatter or sugarcoat. Be razor-sharp, concrete, and commercially realistic. Every claim must reference what is ACTUALLY visible in the attached images or listing text.

### Live Product & Ecosystem Features (Included with Purchase)
- 8.5 × 11 in full-colour matte paperback (Weimar 92p £10.99 / Medicine 128p £11.99 / Cold War 86p £9.99 / Middle East 86p £9.99).
- Full-colour visual notes + custom Natural Earth GIS maps + genuine museum photographs (zero AI artwork).
- Facing Active Recall spreads (Left 1-Min Recall Key ↔ Right 8.5 mm write-in Recall Sheet — 5-Minute Parent Check).
- Built-in Mock Exam Paper + colour-annotated Grade 8–9 worked model answers (NO blank ruled exam writing booklets — pupils write in their own exercise book to avoid paying colour print cost for empty lines).
- 80 quick-fire retrieval questions + bolded 2-page Answer Key + Fillable Visual Knowledge Organiser Timeline + Exam Clock.
- Included online companion (historystep.co.uk, linked via QRs INSIDE the physical book): British 2-voice Studio 1-Min Recaps, Guided Source Audio Tours, Interactive 5-Ring Mind Maps, Self-Marking Quizzes, and Free Online Mock Review Studio — zero apps, zero logins, zero subscriptions.

### Amazon KDP A+ Policy Rules (Verify Images 3–5 Strictly!)
- Strictly NO QR codes (even tiny ones inside mockup pages), NO website URLs/domain names, NO promo words ("free", "bonus", "best", "save", "new", "#1", "discount", "sale").

### Current Weimar Upload Sheet (Title, Subtitle, Keywords, Description & Prices)
\`\`\`markdown
${uploadSheet}
\`\`\`

### Attached Images (In Order)
${attachments.map(([lbl]) => `- ${lbl}`).join('\n')}

### Required Markdown Report Structure
1. **Executive Scorecard Table (/10)** with columns: Dimension | Score (/10) | One-Line Honest Verdict — covering:
   - Amazon Search Thumbnail (180px)
   - Current Front Cover Authority & Hierarchy
   - Current Back Cover Conversion
   - 4-Book Series Cohesion
   - Upgraded 5-Module A+ Content Pitch (Desktop)
   - 360px Mobile Readability
   - KDP A+ Policy Compliance Audit (Images 3–5 — flag ANY stray QR pixel, URL, or banned word!)
   - Listing Title, Subtitle, Keywords & Description Copy
   - Price-to-Value Power (£9.99 / £10.99 / £11.99 vs CGP/Pearson/Oxford)
2. **Current Front & Back Cover Deep Critique (Images 1 & 2)** — give explicit PASS / TWEAK / CHANGE verdicts on:
   - (a) \`"2026+ EXAMS"\` top-right yellow pill vs 2027/2028 shoppers
   - (b) \`"HISTORYSTEP.CO.UK"\` bottom-right box on the **front cover** (keep or remove?)
   - (c) \`"AUDIO INCLUDED"\` circular gold seal legibility at real 180px thumbnail size
   - (d) Title contrast, hierarchy & historical photo busyness across ALL 4 covers (Weimar, Medicine, Cold War, Middle East)
   - (e) Back cover density, Look Inside thumbnails, and whether anything important is missing
3. **Upgraded 5-Module A+ Content Critique (Images 3, 4, 5 vs Interior Samples 6, 7, 8)** — what lands well, what killer feature visible in Images 6–8 is STILL under-sold, exact mobile pinch-zoom friction points, and strict pixel-level KDP policy audit verdict.
4. **Listing Copy, Keywords & Pricing Critique** — specific headline/bullet/keyword upgrades and an objective verdict on **£9.99 vs £10.99 vs £11.99** for Weimar (and whether Medicine at £11.99 hits price resistance).
5. **Top 5 Ranked Highest-ROI Actions**, explicitly split into:
   - **(A) Zero-Recompile Storefront Fixes** (A+ / Blurb / Keywords / Native Comparison Chart)
   - **(B) Cover Changes** (requiring wrap-cover PDF re-export)
`;

  const content = [
    { type: 'text', text: prompt },
    ...attachments.map(([, a]) => ({ type: 'image', data: a.base64, mime_type: 'image/jpeg' })),
  ];

  console.log(`[MARKETING-CRITIQUE] Calling ${MODEL} (v1beta/interactions, standard tier, store=false)...`);
  const t0 = Date.now();
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    signal: AbortSignal.timeout(300000),
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
      'Api-Revision': '2026-05-20',
    },
    body: JSON.stringify({ model: MODEL, store: false, input: [{ type: 'user_input', content }] }),
  });

  if (!res.ok) {
    const bodyTxt = await res.text().catch(() => '');
    throw new Error(`Gemini API HTTP ${res.status}: ${bodyTxt.slice(0, 600)}`);
  }

  const json = await res.json();
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  const text = extractModelText(json);
  if (!text) throw new Error('Empty output text returned by Gemini 4 Neon.');

  const u = normalizeUsage(json.usage);
  const uncachedIn = Math.max(0, u.input - u.cached);
  const estUsd = (uncachedIn / 1e6) * PRICING.input + (u.cached / 1e6) * PRICING.cached + (u.output / 1e6) * PRICING.output;

  const header = [
    '# HistoryStep KDP Marketing, Cover & A+ Objective Critique (Gemini 4 Neon)',
    '',
    `- **Date:** \`2027-01-01\``,
    `- **Model:** \`${MODEL}\` (standard tier, \`store: false\`, ${elapsed}s)`,
    `- **Attachments:** \`8\` images (\`${(totalBytes / 1048576).toFixed(2)} MB\` JPEG payload)`,
    `- **Token Usage & Est. Cost:** input=\`${u.input.toLocaleString()}\` (cached=\`${u.cached.toLocaleString()}\`, uncached=\`${uncachedIn.toLocaleString()}\`) · output=\`${u.output.toLocaleString()}\` (thoughts=\`${u.thoughts.toLocaleString()}\`) · **est. \`$${estUsd.toFixed(4)}\` USD**`,
    `- **Thumbnail Sheet:** \`kdp_amazon_thumbnail_test.png\``,
    '',
    '---',
    '',
  ].join('\n');

  fs.mkdirSync(path.dirname(OUT_MD), { recursive: true });
  fs.writeFileSync(OUT_MD, header + text + '\n', 'utf8');
  console.log(`✅ CRITIQUE COMPLETE in ${elapsed}s | in=${u.input} cached=${u.cached} out=${u.output} (think=${u.thoughts}) | est. $${estUsd.toFixed(4)} USD`);
  console.log(`   Report: ${OUT_MD}`);
  console.log(`   Thumbs: ${THUMB_OUT}`);
}

main().catch((err) => {
  console.error('❌ FATAL:', err);
  process.exit(1);
});
