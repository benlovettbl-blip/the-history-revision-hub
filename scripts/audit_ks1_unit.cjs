/**
 * scripts/audit_ks1_unit.cjs
 *
 * Automated Round-1 Quality Gate for Key Stage 1 (`ks1-infant-v1`) units.
 * Usage: node scripts/audit_ks1_unit.cjs <unit_id> [--strict]
 *
 * Enforces Gates 1, 2, and 4 from `.agents/skills/ks1-primary-history-engine/SKILL.md`:
 *  - Verified asset manifest completeness, commercial clearance, aspect ratios, banned tokens
 *  - Zero text-heavy / bespoke diagram PNGs inside glossary / timeline thumbnails or hero_image
 *  - Unique beat-specific `talk_prompt`s with zero duplicates within a lesson
 *  - Real `workbook_stages` / `causal_domino_spine` questions (no `!?` or `title + "?"`)
 *  - Distinct lesson-matched `teacher_notes.objectives[0].primer` per lesson
 *  - Varied quiz `correct` indices (not 100% index 0) and exact option match
 *  - Zero `"Hinge"` labels, zero school names, exact carpet slide count (lessons * 8)
 *  - All referenced audio MP3 files exist on disk
 *  - Zero intra-lesson duplicate images (banner + 4 beats + 2 sources)
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const unitId = args.find((a) => !a.startsWith('--')) || 'ks1_great_fire_of_london';
const strict = args.includes('--strict');

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);
const warn = (msg) => (strict ? errors.push(msg) : warnings.push(msg));

const unitPath = path.join(ROOT, 'data', `${unitId}.json`);
const timelinePath = path.join(ROOT, 'data', 'timelines', `${unitId}.json`);
const manifestKey = unitId.replace(/_of_london$/, '') + '_verified_assets.json';
const manifestPath = fs.existsSync(path.join(ROOT, 'scripts', manifestKey))
  ? path.join(ROOT, 'scripts', manifestKey)
  : path.join(ROOT, 'scripts', `${unitId}_verified_assets.json`);

if (!fs.existsSync(unitPath)) {
  console.error(`❌ Missing unit JSON: ${unitPath}`);
  process.exit(1);
}
if (!fs.existsSync(timelinePath)) {
  console.error(`❌ Missing timeline JSON: ${timelinePath}`);
  process.exit(1);
}
if (!fs.existsSync(manifestPath)) {
  console.error(`❌ Missing verified asset manifest: ${manifestPath}`);
  process.exit(1);
}

const unit = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const BANNED_SCHOOL_RE = new RegExp(`\\b${Buffer.from('bWVvbmNyb3Nz', 'base64').toString('utf8')}\\b`, 'i');
const BANNED_META = /\b(xinhai|cc\s*by-nc|non-commercial|nc-sa|nc-nd|iwm non-commercial)\b/i;
const DIAGRAM_PNG_RE = /(diagram|strip|plate|chart|timeline)\.png$/i;

function resolvePublicFile(assetUrl) {
  if (!assetUrl) return null;
  return path.join(ROOT, 'public', String(assetUrl).replace(/^\/+/, ''));
}

async function run() {
  console.log(`\n=== KS1 Round-1 Unit Audit: ${unitId} (${strict ? 'STRICT' : 'STANDARD'}) ===\n`);

  // 1. Asset Manifest Gate (Gate 1)
  const assetByPath = new Map();
  for (const a of manifest.assets || []) {
    assetByPath.set(a.asset_path, a);
    if (a.commercial_use_permitted !== true) {
      fail(`[Gate 1] Asset not commercial-cleared: ${a.file}`);
    }
    if (!a.verified_visual_notes || String(a.verified_visual_notes).trim().length < 15) {
      fail(`[Gate 1] Missing verified_visual_notes (>=15 chars) for: ${a.file}`);
    }
    if (!a.verified_era || String(a.verified_era).trim().length < 3) {
      fail(`[Gate 1] Missing verified_era for: ${a.file}`);
    }
    const blob = `${a.file} ${a.wikimedia_title || ''} ${a.description || ''} ${a.license || ''} ${a.credit || ''} ${a.verified_visual_notes || ''}`;
    if (BANNED_META.test(blob) || BANNED_SCHOOL_RE.test(blob)) {
      fail(`[Gate 1] Banned metadata / licence token found in ${a.file}: ${(blob.match(BANNED_META) || blob.match(BANNED_SCHOOL_RE))?.[0]}`);
    }
    const full = resolvePublicFile(a.asset_path);
    if (!full || !fs.existsSync(full)) {
      fail(`[Gate 1] Missing file on disk: ${a.asset_path}`);
    } else {
      const meta = await sharp(full).metadata();
      a._w = meta.width;
      a._h = meta.height;
      a._ratio = meta.width && meta.height ? meta.width / meta.height : 1;
    }
  }

  // 2. Glossary & Timeline Thumbnail Legibility Gate (Gate 2)
  for (const v of unit.glossary || []) {
    const base = path.basename(v.image || '');
    if (DIAGRAM_PNG_RE.test(base)) {
      fail(`[Gate 2] Diagram PNG banned in glossary thumbnail (${v.term}): ${base}`);
    }
    const info = assetByPath.get(v.image);
    if (!info) fail(`[Gate 1] Unregistered glossary image (${v.term}): ${v.image}`);
    else if (info._ratio > 3.2 || info._ratio < 0.35) {
      fail(`[Gate 2] Aspect ratio out of thumbnail bounds (${info._ratio.toFixed(2)}:1) for glossary "${v.term}": ${base}`);
    }
  }

  for (const m of timeline.milestones || []) {
    const base = path.basename(m.image || '');
    if (DIAGRAM_PNG_RE.test(base)) {
      fail(`[Gate 2] Diagram PNG banned in timeline thumbnail (${m.label}): ${base}`);
    }
    const info = assetByPath.get(m.image);
    if (!info) fail(`[Gate 1] Unregistered timeline image (${m.label}): ${m.image}`);
    else if (info._ratio > 3.2 || info._ratio < 0.35) {
      fail(`[Gate 2] Aspect ratio out of thumbnail bounds (${info._ratio.toFixed(2)}:1) for timeline "${m.label}": ${base}`);
    }
  }

  // 3. Per-Lesson Checks (Gates 1, 2, 4)
  const seenPrimers = new Map();
  let totalQuiz = 0;
  let zeroCorrectCount = 0;
  let totalAudioChecked = 0;

  for (const l of unit.lessons || []) {
    const label = `L${l.num}`;
    if (DIAGRAM_PNG_RE.test(path.basename(l.hero_image || ''))) {
      fail(`[Gate 2] Diagram PNG banned as lesson hero_image (${label}): ${l.hero_image}`);
    }

    // Intra-lesson image uniqueness (banner + beats + sources)
    const used = new Map();
    const registerUse = (role, p) => {
      if (!p) fail(`[Gate 1] Missing image for ${label} ${role}`);
      if (!assetByPath.has(p)) fail(`[Gate 1] Unregistered image in ${label} ${role}: ${p}`);
      if (used.has(p)) fail(`[Gate 1] Intra-lesson duplicate image in ${label}: ${role} & ${used.get(p)} -> ${path.basename(p)}`);
      used.set(p, role);
    };
    registerUse('banner', l.banner_image);

    const beatPrompts = new Set();
    for (const b of l.narrative_blocks || []) {
      registerUse(`beat${b.act}`, b.image);
      const tp = String(b.talk_prompt || '').trim();
      if (!tp || tp.length < 10) {
        fail(`[Gate 4] Missing beat-specific talk_prompt in ${label} Beat ${b.act}`);
      } else if (beatPrompts.has(tp)) {
        fail(`[Gate 4] Duplicate talk_prompt within ${label} Beat ${b.act}: "${tp}"`);
      } else {
        beatPrompts.add(tp);
      }
      if (!b.studio_audio || !fs.existsSync(resolvePublicFile(b.studio_audio))) {
        fail(`[Gate 4] Missing studio_audio MP3 for ${label} Beat ${b.act}: ${b.studio_audio}`);
      } else {
        totalAudioChecked++;
      }
    }

    if (!l.prologue_audio || !fs.existsSync(resolvePublicFile(l.prologue_audio))) {
      fail(`[Gate 4] Missing prologue_audio MP3 for ${label}: ${l.prologue_audio}`);
    } else {
      totalAudioChecked++;
    }

    for (const s of l.sources || []) {
      registerUse(`source${s.letter}`, s.image);
      if (!s.studio_audio || !fs.existsSync(resolvePublicFile(s.studio_audio))) {
        fail(`[Gate 4] Missing source audio MP3 for ${label} Source ${s.letter}: ${s.studio_audio}`);
      } else {
        totalAudioChecked++;
      }
    }

    // Real stage questions (no title + "?", no "!?")
    for (const st of [...(l.workbook_stages || []), ...(l.causal_domino_spine?.stages || [])]) {
      const q = String(st.question || '').trim();
      const t = String(st.title || '').trim();
      if (/\!\?|\?\!/.test(q)) {
        fail(`[Gate 4] Lazy "!?" punctuation in ${label} Stage ${st.stage}: "${q}"`);
      }
      if (q === `${t}?` || q === t) {
        fail(`[Gate 4] Auto-generated title+"?" stage question in ${label} Stage ${st.stage}: "${q}"`);
      }
      if (!q.endsWith('?')) {
        warn(`[Gate 4] Stage question missing "?" in ${label} Stage ${st.stage}: "${q}"`);
      }
    }

    // Unique lesson-matched primer
    const primer = String(l.teacher_notes?.objectives?.[0]?.primer || '').trim();
    if (!primer) {
      fail(`[Gate 4] Missing teacher_notes.objectives[0].primer in ${label}`);
    } else if (seenPrimers.has(primer)) {
      fail(`[Gate 4] Copy-pasted primer shared by ${seenPrimers.get(primer)} and ${label}`);
    } else {
      seenPrimers.set(primer, label);
    }

    // Glossary & Key Individuals audio checks
    // (checked once outside lesson loop below)

    // Oak-benchmarked lesson metadata check
    const tn = l.teacher_notes || {};
    if (!tn.learning_outcome || String(tn.learning_outcome).trim().length < 10) {
      fail(`[Gate 4] Missing teacher_notes.learning_outcome in ${label}`);
    }
    if (!Array.isArray(tn.key_learning_points) || tn.key_learning_points.length < 3) {
      fail(`[Gate 4] Expected >= 3 key_learning_points in ${label}`);
    }
    if (!tn.common_misconception || !tn.common_misconception.myth || !tn.common_misconception.fix) {
      fail(`[Gate 4] Missing common_misconception { myth, fix } in ${label}`);
    }

    // Exact 8 carpet slides per lesson + zero marketing copy + audio on ALL 8 slides
    const slides = l.ks1_pack?.carpet_slides || [];
    if (slides.length !== 8) {
      fail(`[Gate 4] Expected 8 carpet_slides in ${label}, got ${slides.length}`);
    }
    for (const [idx, sl] of slides.entries()) {
      if (/zero student logins|commercial|pricing/i.test(`${sl.prompt || ''} ${sl.text || ''}`)) {
        fail(`[Gate 4] Marketing copy inside pupil slide ${label} #${idx + 1}`);
      }
      if (!sl.audio || !fs.existsSync(resolvePublicFile(sl.audio))) {
        fail(`[Gate 4] Missing audio MP3 on Carpet Slide ${label} #${idx + 1} (${sl.kind}): ${sl.audio}`);
      } else if (sl.kind === 'task' || sl.kind === 'plenary') {
        totalAudioChecked++;
      }
    }

    // Quiz checks
    for (const [qi, q] of (l.quiz || []).entries()) {
      totalQuiz++;
      if (q.correct === 0) zeroCorrectCount++;
      if (!Array.isArray(q.options) || q.options[q.correct] !== q.answer) {
        fail(`[Gate 4] Quiz answer mismatch in ${label}: "${q.question}" (correct=${q.correct}, answer="${q.answer}")`);
      }
      if (!q.audio || !fs.existsSync(resolvePublicFile(q.audio))) {
        fail(`[Gate 4] Missing quiz audio MP3 in ${label} Q${qi + 1}: ${q.audio}`);
      } else {
        totalAudioChecked++;
      }
    }
  }

  // Check glossary & key_individuals MP3s
  for (const v of unit.glossary || []) {
    if (!v.studio_audio || !fs.existsSync(resolvePublicFile(v.studio_audio))) {
      fail(`[Gate 4] Missing glossary audio MP3 for "${v.term}": ${v.studio_audio}`);
    } else {
      totalAudioChecked++;
    }
  }
  for (const p of unit.key_individuals || []) {
    if (!p.studio_audio || !fs.existsSync(resolvePublicFile(p.studio_audio))) {
      fail(`[Gate 4] Missing key_individuals audio MP3 for "${p.id}": ${p.studio_audio}`);
    } else {
      totalAudioChecked++;
    }
  }

  if (totalQuiz > 0 && zeroCorrectCount === totalQuiz) {
    fail(`[Gate 4] ALL ${totalQuiz} quiz questions have correct === 0 (must vary positions!)`);
  } else if (totalQuiz > 0 && zeroCorrectCount / totalQuiz > 0.5) {
    warn(`[Gate 4] ${zeroCorrectCount}/${totalQuiz} quiz questions have correct === 0 (recommend balancing closer to 25-35%)`);
  }

  // 4. Whole-file policy checks (zero "Hinge", zero school names)
  const rawJson = fs.readFileSync(unitPath, 'utf8');
  if (BANNED_SCHOOL_RE.test(rawJson)) {
    fail('[Policy] Forbidden school name detected in unit JSON');
  }
  if (/"[^"]*\bHinge\b[^"]*"/.test(rawJson)) {
    fail('[Policy] Forbidden visible "Hinge" label detected in unit JSON (use "Class Discussion" / "Talk Together")');
  }

  // 5. Check compiled print artefacts if present (49 slides check + .pptx exists)
  const pdfDir = path.join(ROOT, 'public', 'pdfs', unitId);
  const carpetPdf = path.join(pdfDir, `${unitId}_carpet_slides.pdf`);
  if (fs.existsSync(carpetPdf)) {
    const pdfParse = require('pdf-parse');
    const parsed = await pdfParse(fs.readFileSync(carpetPdf));
    const expectedSlides = 1 + (unit.lessons || []).length * 8;
    if (parsed.numpages !== expectedSlides) {
      warn(`[Gate 4] carpet_slides.pdf has ${parsed.numpages} pages; expected ${expectedSlides} (1 cover + ${unit.lessons.length}×8)`);
    }
  }
  const carpetPptx = path.join(pdfDir, `${unitId}_carpet_slides.pptx`);
  if (!fs.existsSync(carpetPptx)) {
    fail(`[Gate 4] Missing editable PowerPoint deck: ${carpetPptx}`);
  }

  console.log(`Checked ${(manifest.assets || []).length} assets, ${(unit.lessons || []).length} lessons, ${totalQuiz} quiz items, ${totalAudioChecked} MP3s.`);
  if (warnings.length) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  ⚠️  ${w}`);
  }
  if (errors.length) {
    console.error(`\n❌ FAILED (${errors.length} violation${errors.length === 1 ? '' : 's'}):`);
    for (const e of errors) console.error(`  • ${e}`);
    process.exit(1);
  }
  console.log(`\n✅ PASS — All KS1 Round-1 quality checks clean (${unitId})!\n`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
