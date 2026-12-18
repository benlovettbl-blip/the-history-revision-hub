#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { registerHooks } = require('node:module');
const { pathToFileURL } = require('url');

async function main() {
  registerHooks({
    load(url, context, nextLoad) {
      if (url.endsWith('.css')) {
        return { format: 'module', source: 'export default {};', shortCircuit: true };
      }
      return nextLoad(url, context);
    },
  });

  const engineUrl = pathToFileURL(
    path.resolve(__dirname, '../src/arcade/games/lexicon_forge_engine.js'),
  ).href;
  const engine = await import(engineUrl);

  const {
    CURATED_HISTORY_WORDS,
    SAFE_AFFIX_FOILS,
    analyzeSpellingTerm,
    validateSpellingWord,
    getCohortConfig,
    applyWordAttemptResult,
    assembleForgeBurst,
    computeUnitSpagReadiness,
    getWordProgressKey,
  } = engine;

  let passed = 0;

  // 1. Validate 100% of CURATED_HISTORY_WORDS
  const curatedKeys = Object.keys(CURATED_HISTORY_WORDS);
  assert(curatedKeys.length >= 60, `Expected >= 60 curated words, found ${curatedKeys.length}`);
  for (const key of curatedKeys) {
    const entry = CURATED_HISTORY_WORDS[key];
    const item = analyzeSpellingTerm({
      term: entry.term,
      coreTerm: entry.term,
      definition: entry.default_def || `Historical key term: ${entry.term}.`,
      lessonTitle: 'Curated Check',
    });
    assert(item, `Curated word failed eligibility: ${entry.term}`);
    const res = validateSpellingWord(item);
    assert(res.ok, `Curated CI guardrail failed for ${entry.term}: ${res.errors.join('; ')}`);
    passed += 1;
  }

  // 2. Validate ALL real unit glossary pools in data/glossary/*.json (KS2 + GCSE)
  const glossaryDir = path.resolve(__dirname, '../data/glossary');
  const glossaryFiles = fs.readdirSync(glossaryDir).filter((f) => f.endsWith('.json'));
  assert(glossaryFiles.length >= 20, `Expected >= 20 glossary files, found ${glossaryFiles.length}`);

  for (const fname of glossaryFiles) {
    const unitId = fname.replace(/\.json$/, '');
    const glossaryPath = path.join(glossaryDir, fname);
    const parsedJson = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
    const rawList = Array.isArray(parsedJson)
      ? parsedJson
      : Array.isArray(parsedJson?.terms)
        ? parsedJson.terms
        : Array.isArray(parsedJson?.glossary)
          ? parsedJson.glossary
          : Object.values(parsedJson || {}).flat();
    const unitPool = [];

    for (const entry of rawList) {
      const rawTerm = String(entry.term || '').trim();
      const coreTerm = rawTerm.replace(/\s*\([^)]*\)/g, '').replace(/^(?:The|A|An)\s+/i, '').trim();
      const item = analyzeSpellingTerm({
        term: rawTerm,
        coreTerm,
        definition: entry.definition || '',
        lessonTitle: unitId,
      });
      if (!item) continue;
      const check = validateSpellingWord(item);
      assert(check.ok, `Unit ${unitId} failed CI guardrail for ${item.term}: ${check.errors.join('; ')}`);
      if (item.word_class === 'opaque_proper_noun') {
        assert.strictEqual(item.chunk_foils.length, 0, `${item.term} must have 0 foils`);
      } else {
        for (const f of item.chunk_foils) {
          assert(SAFE_AFFIX_FOILS.includes(f), `Unsafe foil "${f}" on ${item.term}`);
        }
      }
      unitPool.push(item);
      passed += 1;
    }
    assert(unitPool.length >= 6, `Expected >= 6 spellable terms in ${unitId}, found ${unitPool.length}`);
  }

  // 2b. Validate full adapter pool on data/medieval_england.json
  const adapterUrl = pathToFileURL(
    path.resolve(__dirname, '../src/arcade/arcade_data_adapter.js'),
  ).href;
  const adapter = await import(adapterUrl);
  const medievalData = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../data/medieval_england.json'), 'utf8'),
  );
  const medievalPools = adapter.buildArcadePools(medievalData, 'medieval_england', 'all');
  const medForge = medievalPools.lexiconForgePool || [];
  assert(medForge.length >= 15, `Expected >= 15 terms in medieval_england, found ${medForge.length}`);
  let authenticClozeCount = 0;
  for (const w of medForge) {
    assert(w.chunks.length >= 3, `${w.term}: expected >= 3 chunks, got ${w.chunks.length}`);
    assert(!/\s/.test(w.tricky_span.text) && w.tricky_span.text.length >= 2, `${w.term}: invalid tricky_span "${w.tricky_span.text}"`);
    if (!w.context_cloze.startsWith('Key term:')) authenticClozeCount += 1;
    passed += 1;
  }
  const clozePct = Math.round((authenticClozeCount / medForge.length) * 100);
  assert(clozePct >= 70, `Expected >= 70% authentic context clozes in medieval_england, got ${clozePct}%`);

  // 2c. Validate age_of_revolutions pool quality (chunks 3..6, zero everyday leaks, authentic clozes)
  const aorData = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../data/age_of_revolutions.json'), 'utf8'),
  );
  const aorForge = adapter.buildArcadePools(aorData, 'age_of_revolutions', 'all').lexiconForgePool || [];
  assert(aorForge.length >= 15, `Expected >= 15 terms in age_of_revolutions, found ${aorForge.length}`);
  const bannedLeaks = new Set(['friday', 'hunger', 'canary', 'national']);
  for (const w of aorForge) {
    assert(
      !bannedLeaks.has(w.term.toLowerCase()),
      `age_of_revolutions leaked everyday word "${w.term}"`,
    );
    assert(
      w.chunks.length >= 3 && w.chunks.length <= 6,
      `age_of_revolutions ${w.term}: expected 3..6 chunks, got ${w.chunks.length}`,
    );
    if (!CURATED_HISTORY_WORDS[w.term.toLowerCase()] && w.term.length >= 6) {
      const singleConsonant = w.chunks.find(
        (c) => c.text.replace(/-/g, '').length === 1 && !/[aeiouy]/i.test(c.text),
      );
      assert(
        !singleConsonant,
        `age_of_revolutions ${w.term}: unexpected 1-letter consonant shard "${singleConsonant?.text}" in [${w.chunks.map((c) => c.text).join('·')}]`,
      );
    }
    assert(
      !w.context_cloze.startsWith('Key term'),
      `age_of_revolutions ${w.term}: unexpected fallback cloze "${w.context_cloze}"`,
    );
    passed += 1;
  }

  // 2d. Validate 58-unit audio manifest coverage (100% of lexiconForgePool terms resolved)
  if (!process.argv.includes('--skip-audio')) {
    const catalogSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/data/unit_resources_catalog.js'),
      'utf8',
    );
    const catalogUnitIds = [
      ...new Set([...catalogSrc.matchAll(/^\s{2}([a-z0-9_]+):\s*\{/gm)].map((m) => m[1])),
    ];
    assert(catalogUnitIds.length >= 58, `Expected >= 58 catalog units, found ${catalogUnitIds.length}`);
    for (const uid of catalogUnitIds) {
      const manifestPath = path.resolve(__dirname, `../public/data/lexicon_audio/${uid}.json`);
      assert(fs.existsSync(manifestPath), `Missing lexicon audio manifest: ${manifestPath}`);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const termsMap = manifest?.terms || {};
      const uData = JSON.parse(
        fs.readFileSync(path.resolve(__dirname, `../data/${uid}.json`), 'utf8'),
      );
      const uPool = adapter.buildArcadePools(uData, uid, 'all').lexiconForgePool || [];
      assert(uPool.length >= 6, `Expected >= 6 terms in ${uid}, found ${uPool.length}`);
      for (const w of uPool) {
        const entry = termsMap[w.term.toLowerCase()];
        assert(
          entry && entry.word_url && entry.slow_url && entry.sentence_url && entry.def_url,
          `${uid} missing audio manifest URLs for "${w.term}"`,
        );
      }
    }
  }

  // 3. Spaced-Mastery Scheduler Tests (KS2 / KS3 / GCSE)
  const gcseCfg = getCohortConfig('weimar_nazi_germany');
  assert.strictEqual(gcseCfg.defaultStartStage, 4, 'GCSE starts at Diagnostic Pre-Check Stage 4');
  assert.strictEqual(gcseCfg.strictCaps, true, 'GCSE enforces strict proper-noun capitalisation');

  const ks2Cfg = getCohortConfig('ks2_ancient_egypt');
  assert.strictEqual(ks2Cfg.defaultStartStage, 1, 'KS2 starts at Stage 1');
  assert.strictEqual(ks2Cfg.allowFoils, false, 'KS2 disables decoy foils');
  assert.strictEqual(ks2Cfg.autoReadSentence, true, 'KS2 auto-reads sentence');
  assert.strictEqual(ks2Cfg.defaultTracking, '0.15em', 'KS2 widens letter tracking');

  const DAY = 24 * 60 * 60 * 1000;
  let now = 1_700_000_000_000;
  const ks3Cfg = getCohortConfig('monarchy_religion_power');
  assert.strictEqual(ks3Cfg.defaultStartStage, 1, 'KS3 starts at Stage 1');
  assert.strictEqual(ks3Cfg.maxFoils, 1, 'KS3 allows at most 1 affix foil');
  for (const ks3Uid of ['age_of_revolutions', 'interwar_ww2', 'medieval_world_connected', 'us_civil_rights']) {
    const cfg = getCohortConfig(ks3Uid);
    assert.strictEqual(cfg.keyStage, 'KS3', `${ks3Uid} should resolve to KS3`);
    assert.strictEqual(cfg.defaultStartStage, 1, `${ks3Uid} should start at Stage 1`);
  }
  assert.strictEqual(engine.getEffectiveWordStage(null, gcseCfg, 'guided'), 1, 'Guided override starts GCSE at Stage 1');
  assert.strictEqual(engine.getEffectiveWordStage(null, ks3Cfg, 'direct'), 4, 'Direct override starts KS3 at Stage 4');
  assert.strictEqual(
    applyWordAttemptResult(null, { cleanFirstTry: true, chunksLength: 4, activeStage: 4 }, ks3Cfg, now).status,
    'tempered',
    'Direct Stage 4 pass promotes KS3 unmapped word directly to Tempered',
  );
  assert.strictEqual(
    applyWordAttemptResult(null, { cleanFirstTry: true, chunksLength: 4, skipStage2: true, activeStage: 1 }, gcseCfg, now).stage,
    3,
    'Guided Stage 1b pass advances GCSE unmapped word to Stage 3 (not Stage 5)',
  );

  // Progress S1 -> S2 -> S3 -> S4 -> S5 (tempered) -> Day 2 pass -> Day 9 pass (mastered)
  let rec = null;
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.stage, 2);
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.stage, 3);
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.stage, 4);
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.stage, 5);
  assert.strictEqual(rec.status, 'tempered');
  assert(rec.nextReviewAt >= now + DAY, 'Stage 4 pass schedules >= 24h review');

  // Same-session Stage 5 attempt before due lag does not prematurely master
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now + 1000);
  assert.strictEqual(rec.status, 'tempered', 'Cannot bypass expanding lag within same session');

  // Day 2 spaced verification pass
  now += DAY + 60_000;
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.delayedPasses, 1);
  assert.strictEqual(rec.status, 'tempered');

  // Day 9 spaced verification pass -> Mastered
  now += 7 * DAY + 60_000;
  rec = applyWordAttemptResult(rec, { cleanFirstTry: true, chunksLength: 3 }, ks3Cfg, now);
  assert.strictEqual(rec.delayedPasses, 2);
  assert.strictEqual(rec.status, 'mastered');

  // Stage 5 slip drops cleanly back to Stage 3 for targeted repair
  rec = applyWordAttemptResult(rec, { cleanFirstTry: false, chunksLength: 3 }, ks3Cfg, now + 5000);
  assert.strictEqual(rec.stage, 3);
  assert.strictEqual(rec.status, 'forging');
  assert.strictEqual(rec.delayedPasses, 0);

  // Burst scheduler + SPaG readiness
  const mockPool = ['Weimar', 'Appeasement', 'Versailles', 'Propaganda', 'Armistice', 'Reparations'].map((t) =>
    analyzeSpellingTerm({ term: t, coreTerm: t, definition: `Test definition for ${t}.` }),
  );
  const progress = {};
  progress[getWordProgressKey('weimar_nazi_germany', mockPool[0])] = { status: 'mastered', stage: 5, attempts: 4, nextReviewAt: now + 9999999 };
  const burst = assembleForgeBurst(mockPool, progress, 'weimar_nazi_germany', gcseCfg, now);
  assert(burst.length > 0 && burst.length <= 6);
  const readiness = computeUnitSpagReadiness(mockPool, progress, 'weimar_nazi_germany');
  assert(readiness.mastered >= 1 && readiness.readinessPct > 0);

  console.log(`✅ Lexicon Forge CI Audit PASSED (${passed} terms validated across curated + 6 unit glossaries + scheduler invariants).`);
}

main().catch((err) => {
  console.error('❌ Lexicon Forge Audit FAILED:', err);
  process.exit(1);
});
