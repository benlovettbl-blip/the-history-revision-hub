#!/usr/bin/env node
'use strict';

/**
 * Gen-2 Unit Trailer Structural & Creative Variety Auditor
 *
 * Usage:
 *   node scripts/audit_trailer_quality.cjs                   (structural gate on all Gen-2 trailers + Wave 4 variety gate)
 *   node scripts/audit_trailer_quality.cjs <unit_id> --strict (enforces Wave 4 variety & Beat 10 museum gates on that unit)
 *   node scripts/audit_trailer_quality.cjs --wave4-strict    (enforces Wave 4 variety & Beat 10 museum gates on ALL Gen-2 trailers)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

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

const normPath = (p) => String(p || '').replace(/^\/+/, '');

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

    // Filter out Gen-1 short trailers unless explicitly targeted
    if (!targetUnit && beats.length < 10) continue;
    gen2Count += 1;

    // 1. Hard structural checks
    if (beats.length !== 11) {
      hardErrors.push(`[${unitId}] Expected 11 beats for Gen-2 trailer, found ${beats.length}`);
    }

    const diptychCount = beats.filter(
      (b) => Array.isArray(b.compareImages) && b.compareImages.length === 2
    ).length;
    if (diptychCount < 3) {
      hardErrors.push(`[${unitId}] Expected >= 3 Monument-vs-Museum diptychs, found ${diptychCount}`);
    }

    const hasScoreDrop = beats.some((b) => b.scoreDrop === true);
    if (!hasScoreDrop) {
      hardErrors.push(`[${unitId}] Missing Act III scoreDrop: true marker`);
    }

    if (spec.endDilemma?.museumCta?.unitId !== unitId) {
      hardErrors.push(
        `[${unitId}] Missing or mismatched endDilemma.museumCta.unitId (found: ${spec.endDilemma?.museumCta?.unitId || 'none'})`
      );
    }

    const beatImgs = [];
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

    const museumCol = UNIT_RELIC_COLLECTIONS[unitId];
    if (!museumCol || !Array.isArray(museumCol.exhibits) || museumCol.exhibits.length === 0) {
      hardErrors.push(`[${unitId}] Missing Museum v2 collection in src/data/unit_relics.js`);
      continue;
    }

    const museumImgSet = new Set(museumCol.exhibits.map((e) => normPath(e.image)));
    const trailerImgSet = new Set(uniqueImgs);
    const shownMuseumCount = Array.from(museumImgSet).filter((img) => trailerImgSet.has(img)).length;

    if (shownMuseumCount < 4) {
      hardErrors.push(`[${unitId}] Only ${shownMuseumCount}/6 museum objects teased in trailer (min hard floor: 4)`);
    }

    // 2. Creative Variety & Beat 10 checks (strict on targeted unit with --strict, Wave 4+ units, or --wave4-strict)
    const enforceVariety =
      wave4AllStrict ||
      !FROZEN_WAVE_1_TO_3.has(unitId) ||
      (Boolean(targetUnit) && strictFlag);

    const b1Text = String(beats[0]?.text || '').trim();
    const b10Text = String(beats[9]?.text || '').trim();
    const b10Img = normPath(beats[9]?.image);
    const unitVarietyIssues = [];

    if (/^Picture\b/i.test(b1Text) && /right\?$/i.test(b1Text)) {
      unitVarietyIssues.push(`Beat 1 uses over-templated "Picture...right?" formula`);
    }
    if (/simple story/i.test(b10Text)) {
      unitVarietyIssues.push(`Beat 10 uses over-templated "simple story" phrase`);
    }
    if (!museumImgSet.has(b10Img)) {
      unitVarietyIssues.push(`Beat 10 image (${b10Img || 'none'}) is not one of the unit's 6 museum artefacts`);
    }
    if (shownMuseumCount < 5) {
      unitVarietyIssues.push(`Trailer only teases ${shownMuseumCount}/6 museum objects (Wave 4+ target: >= 5/6)`);
    }

    if (unitVarietyIssues.length > 0) {
      if (enforceVariety) {
        unitVarietyIssues.forEach((msg) => wave4Errors.push(`[${unitId}] ${msg}`));
      } else {
        advisories.push(`[${unitId}] (frozen Wave 1–3 advisory) ${unitVarietyIssues.join('; ')}`);
      }
    }
  }

  console.log(`🎬 Audited ${gen2Count} Gen-2 unit trailer spec(s).`);
  if (advisories.length > 0) {
    console.log(`\nℹ️ Frozen Wave 1–3 Variety Scorecard (${advisories.length} units with legacy formula/Beat-10 notes):`);
    advisories.forEach((a) => console.log(`  - ${a}`));
  }

  const allErrors = [...hardErrors, ...wave4Errors];
  if (allErrors.length > 0) {
    console.error(`\n❌ ${allErrors.length} trailer quality violation(s):`);
    allErrors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log('\n✅ Gen-2 trailer structural & Wave 4+ variety gates PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
