#!/usr/bin/env node
'use strict';

/**
 * Gen-2 Unit Trailer Structural, Pure-History & Creative Variety Auditor
 *
 * Pure-History Trailer Standard (Commercial & Classroom-First):
 *  - Unit Trailers are timeless BBC-style historical documentary overtures.
 *  - They MAY showcase real artefacts & Monument-vs-Object diptychs, but MUST NEVER
 *    advertise the optional Museum app feature in narration, titles, badges, or Turn & Talk text.
 *  - On units that have a Museum v2 collection, `endDilemma.museumCta` may be included as a
 *    quiet, optional UI button on the end screen only. GCSE Wave 4+ trailers require NO Museum.
 *
 * Usage:
 *   node scripts/audit_trailer_quality.cjs                   (all Gen-2 trailers)
 *   node scripts/audit_trailer_quality.cjs <unit_id> --strict (enforces Wave 4+ variety gates on that unit)
 *   node scripts/audit_trailer_quality.cjs --wave4-strict    (enforces Wave 4+ variety gates on ALL Gen-2 trailers)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const SPECS_DIR = path.join(ROOT, 'data', 'unit_overtures_specs');
const PUBLIC_DIR = path.join(ROOT, 'public');

const FROZEN_WAVE_1_TO_3 = new Set([
  'medieval_world_connected',
  'ks2_ww2',
  'interwar_ww2',
  'age_of_revolutions',
  'us_civil_rights',
  'medieval_england',
  'water_and_sanitation',
  'first_british_empire',
  'second_british_empire',
  'industrialisation_and_empire',
  'australia',
  'cold_war',
  'post_war_britain',
  'great_war',
  'monarchy_religion_power',
  'great_war_part2',
  'edexcel_medicine',
  'eee',
  'weimar_nazi_germany',
  'cme_new',
]);

// Spoken / on-screen Museum app-plug patterns strictly forbidden in Pure-History Trailers
const BANNED_MUSEUM_PLUG_PATTERNS = [
  { re: /\b(unit|classroom)\s+museum\b/i, label: '"unit/classroom museum" app-plug' },
  { re: /\b(inside|in|across)\s+your\s+museum\b/i, label: '"inside/in/across your museum" app-plug' },
  { re: /\bmuseum\s+(myster|clue|find|object|detective)/i, label: '"Museum Mystery/Clue/Find/Detective" branding' },
  { re: /\bunexpected\s+museum\b/i, label: '"Unexpected Museum" feature plug' },
  { re: /\bunlock(able|ing|ed)?\b/i, label: '"unlock / unlockable" gamification plug' },
  { re: /\bsix\s+(real\s+|unseen\s+|mystery\s+|museum\s+)?(objects|clues|mysteries|finds)\b/i, label: '"six objects/clues/mysteries" Museum plug' },
  { re: /\bMuseum\s*#\d+/i, label: '"Museum #N" badge plug' },
];

const normPath = (p) => String(p || '').replace(/^\/+/, '');

function checkPureHistoryText(unitId, fieldName, value, errors) {
  const txt = String(value || '');
  if (!txt) return;
  for (const { re, label } of BANNED_MUSEUM_PLUG_PATTERNS) {
    if (re.test(txt)) {
      errors.push(`[${unitId}] ${fieldName} contains banned ${label}: "${txt}"`);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const strictFlag = args.includes('--strict');
  const wave4AllStrict = args.includes('--wave4-strict');
  const targetUnit = args.find((a) => !a.startsWith('-')) || null;

  const { UNIT_RELIC_COLLECTIONS } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/unit_relics.js')).href
  );

  let files = fs.readdirSync(SPECS_DIR).filter((f) => f.endsWith('.json')).sort();
  if (targetUnit) {
    const targetFile = `${targetUnit}.json`;
    if (!files.includes(targetFile)) {
      console.error(`❌ Trailer spec not found: data/unit_overtures_specs/${targetFile}`);
      process.exit(1);
    }
    files = [targetFile];
  }

  const hardErrors = [];
  const wave4Errors = [];
  const advisories = [];
  let gen2Count = 0;

  for (const file of files) {
    const specPath = path.join(SPECS_DIR, file);
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    const unitId = spec.unitId || path.basename(file, '.json');
    const beats = Array.isArray(spec.beats) ? spec.beats : [];

    // Filter out Gen-1/1.5 short trailers (< 11 beats) unless explicitly targeted
    if (!targetUnit && beats.length < 11) continue;
    gen2Count += 1;

    // 1. Hard structural checks
    if (beats.length !== 11) {
      hardErrors.push(`[${unitId}] Expected 11 beats for Gen-2 trailer, found ${beats.length}`);
    }

    const diptychCount = beats.filter(
      (b) => Array.isArray(b.compareImages) && b.compareImages.length === 2
    ).length;
    if (diptychCount < 3) {
      hardErrors.push(`[${unitId}] Expected >= 3 visual comparison diptychs, found ${diptychCount}`);
    }

    const hasScoreDrop = beats.some((b) => b.scoreDrop === true);
    if (!hasScoreDrop) {
      hardErrors.push(`[${unitId}] Missing Act III scoreDrop: true marker`);
    }

    // Quiet optional Museum CTA check (only validate if present — NOT required!)
    if (spec.endDilemma?.museumCta) {
      const ctaUid = spec.endDilemma.museumCta.unitId;
      if (ctaUid !== unitId) {
        hardErrors.push(`[${unitId}] Mismatched endDilemma.museumCta.unitId (${ctaUid || 'none'})`);
      } else {
        const museumCol = UNIT_RELIC_COLLECTIONS[unitId];
        if (!museumCol || !Array.isArray(museumCol.exhibits) || museumCol.exhibits.length === 0) {
          hardErrors.push(`[${unitId}] endDilemma.museumCta points to missing Museum collection in unit_relics.js`);
        }
      }
    }

    // 2. Verify all image files exist on disk
    const beatImgs = [];
    if (spec.image) beatImgs.push(spec.image);
    for (const b of beats) {
      if (b.image) beatImgs.push(b.image);
      for (const cmp of b.compareImages || []) {
        if (cmp.image) beatImgs.push(cmp.image);
      }
    }
    const uniqueImgs = Array.from(new Set(beatImgs.map(normPath)));
    for (const rel of uniqueImgs) {
      if (!fs.existsSync(path.join(PUBLIC_DIR, rel))) {
        hardErrors.push(`[${unitId}] Missing trailer image under public/: ${rel}`);
      }
    }

    // 3. Pure-History Zero-App-Plug Gate (applies to ALL Gen-2 trailers!)
    checkPureHistoryText(unitId, 'closingTitle.tagline', spec.closingTitle?.tagline, hardErrors);
    checkPureHistoryText(unitId, 'endDilemma.question', spec.endDilemma?.question, hardErrors);
    checkPureHistoryText(unitId, 'endDilemma.tip', spec.endDilemma?.tip, hardErrors);
    checkPureHistoryText(unitId, 'endDilemma.bookendNote', spec.endDilemma?.bookendNote, hardErrors);

    for (const b of beats) {
      checkPureHistoryText(unitId, `${b.id}.label`, b.label, hardErrors);
      checkPureHistoryText(unitId, `${b.id}.eraBadge`, b.eraBadge, hardErrors);
      checkPureHistoryText(unitId, `${b.id}.speaker`, b.speaker, hardErrors);
      checkPureHistoryText(unitId, `${b.id}.text`, b.text, hardErrors);
      if (b.ttsText) checkPureHistoryText(unitId, `${b.id}.ttsText`, b.ttsText, hardErrors);
      (b.compareImages || []).forEach((cmp, idx) => {
        checkPureHistoryText(unitId, `${b.id}.compareImages[${idx}].label`, cmp.label, hardErrors);
      });
    }

    // 4. Creative Variety checks (strict on targeted unit with --strict, Wave 4+ units, or --wave4-strict)
    const enforceVariety =
      wave4AllStrict ||
      !FROZEN_WAVE_1_TO_3.has(unitId) ||
      (Boolean(targetUnit) && strictFlag);

    const b1Text = String(beats[0]?.text || '').trim();
    const b10Text = String(beats[9]?.text || '').trim();
    const unitVarietyIssues = [];

    if (/^Picture\b/i.test(b1Text) && /right\?$/i.test(b1Text)) {
      unitVarietyIssues.push(`Beat 1 uses over-templated "Picture...right?" formula`);
    }
    if (/simple story/i.test(b10Text)) {
      unitVarietyIssues.push(`Beat 10 uses over-templated "simple story" phrase`);
    }

    if (unitVarietyIssues.length > 0) {
      if (enforceVariety) {
        unitVarietyIssues.forEach((msg) => wave4Errors.push(`[${unitId}] ${msg}`));
      } else {
        advisories.push(`[${unitId}] (frozen Wave 1–3 advisory) ${unitVarietyIssues.join('; ')}`);
      }
    }

    // 5. Wave 1+ Visual/Motion Hygiene & Image Aspect/Resolution Gates
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const prev = i > 0 ? beats[i - 1] : null;
      const isDip = Array.isArray(b.compareImages) && b.compareImages.length === 2;
      const prevDip = prev && Array.isArray(prev.compareImages) && prev.compareImages.length === 2;
      if (prev && !isDip && !prevDip && prev.image === b.image) {
        const p1 = prev.objectPosition || '50% 50%';
        const p2 = b.objectPosition || '50% 50%';
        if (p1 !== p2) {
          advisories.push(`[${unitId}] (${prev.id}->${b.id}) same-image objectPosition differs (${p1} vs ${p2}; guarded by engine E1 lock)`);
        }
      }
      if (isDip && b.cutMode === 'dip-black') {
        advisories.push(`[${unitId}] (${b.id}) dip-black diptych (motion kept live by engine E4 fix)`);
      }
      // Check full-bleed single-image beats for portrait crops or microscopic thumbnails
      if (!isDip && b.image && b.fit !== 'contain' && !/\.svg$/i.test(b.image)) {
        const absImg = path.join(PUBLIC_DIR, normPath(b.image));
        if (fs.existsSync(absImg)) {
          try {
            const meta = await sharp(absImg).metadata();
            const w = meta.width || 0;
            const h = meta.height || 0;
            if (w > 0 && h > 0) {
              const ar = w / h;
              if (ar < 0.85) {
                hardErrors.push(`[${unitId}] (${b.id}) portrait full-bleed image (${w}x${h}, ar=${ar.toFixed(2)}) risks cropping heads/text — set fit: "contain" or use landscape plate: ${b.image}`);
              }
              if (w < 400) {
                hardErrors.push(`[${unitId}] (${b.id}) microscopic full-bleed image (${w}x${h}): ${b.image}`);
              } else if (w < 800) {
                advisories.push(`[${unitId}] (${b.id}) low-res full-bleed image (${w}x${h}; zoom capped by engine E7): ${b.image}`);
              }
            }
          } catch (err) {
            advisories.push(`[${unitId}] (${b.id}) could not read image metadata (${err.message}): ${b.image}`);
          }
        }
      }
    }
  }

  console.log(`🎬 Audited ${gen2Count} Gen-2 unit trailer spec(s).`);
  if (advisories.length > 0) {
    console.log(`\nℹ️ Frozen Wave 1–3 Variety Scorecard (${advisories.length} units with legacy Beat-1/10 notes):`);
    advisories.forEach((a) => console.log(`  - ${a}`));
  }

  const allErrors = [...hardErrors, ...wave4Errors];
  if (allErrors.length > 0) {
    console.error(`\n❌ ${allErrors.length} trailer quality violation(s):`);
    allErrors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log('\n✅ Gen-2 Pure-History trailer structural & variety gates PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
