#!/usr/bin/env node
/**
 * scripts/generate_retrieval_companion.cjs
 *
 * HISTORYSTEP — Unified Gen-2 Master Knowledge Retrieval Companion compiler.
 * Replaces every legacy per-unit companion / quiz-booklet script.
 *
 * Usage:
 *   node scripts/generate_retrieval_companion.cjs aqa_germany            # one unit (+ its Historic Environment pack)
 *   node scripts/generate_retrieval_companion.cjs ks2_romans the_shoah    # several units
 *   node scripts/generate_retrieval_companion.cjs --all                   # all 52 units + 4 Historic Environment packs
 *   node scripts/generate_retrieval_companion.cjs --all --preview=<dir>   # also save PNG previews of key pages
 *   node scripts/generate_retrieval_companion.cjs aqa_germany --dry       # compile + gate, write nothing
 *
 * Outputs (per unit):
 *   public/pdfs/<unit>_retrieval_companion.pdf      (Slim Pupil Booklet + legacy aliases)
 *   public/pdfs/<unit>_retrieval_answer_key.pdf     (Separate Printable Answer Key)
 *   public/units/<unit>/quiz_pack.html               (+ catalog htmlUrl path, + /units mirror)
 *   public/units/<unit>/retrieval_answers.html       (QR-linked Interactive Web Answer Key)
 *   scripts/retrieval_companion_manifest.json        (expected page counts for the audit gate)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const {
  ROOT,
  buildCompanion,
  buildWebAnswerKeyHtml,
  compileCompanion,
  compileAnswerKey,
  resolveChromePath,
  listCompanionUnits,
  HISTORIC_ENVIRONMENT_PACKS,
} = require('./lib/retrieval_companion_engine.cjs');
const { PDF_ALIASES } = require('./lib/retrieval_companion_units.cjs');

const MANIFEST = path.join(ROOT, 'scripts', 'retrieval_companion_manifest.json');

function parseArgs(argv) {
  const out = { units: [], all: false, dry: false, preview: null, heOnly: false, noHe: false };
  for (const a of argv) {
    if (a === '--all') out.all = true;
    else if (a === '--dry') out.dry = true;
    else if (a === '--he-only') out.heOnly = true;
    else if (a === '--no-he') out.noHe = true;
    else if (a === '--all-pages') out.allPages = true;
    else if (a.startsWith('--preview')) out.preview = a.includes('=') ? a.split('=').slice(1).join('=') : path.join(ROOT, 'temp_previews', 'retrieval_companions');
    else if (!a.startsWith('--')) out.units.push(a);
  }
  return out;
}

async function loadCatalogHtmlUrls() {
  try {
    const mod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js')).href);
    const map = {};
    for (const [id, entry] of Object.entries(mod.UNIT_RESOURCES_CATALOG || {})) {
      if (entry && entry.retrieval && entry.retrieval.htmlUrl) map[id] = entry.retrieval.htmlUrl;
    }
    return map;
  } catch (e) {
    console.warn('⚠ Could not read unit_resources_catalog.js htmlUrl map:', e.message);
    return {};
  }
}

function htmlTargets(unitId, outName, variant, catalogUrls) {
  const targets = new Set();
  const pub = (rel) => path.join(ROOT, 'public', rel.replace(/^\//, ''));
  if (variant === 'main') {
    targets.add(pub(`/units/${unitId}/quiz_pack.html`));
    if (catalogUrls[unitId]) targets.add(pub(catalogUrls[unitId]));
  } else {
    targets.add(pub(`/units/${unitId}/${outName}_retrieval_companion.html`));
  }
  // Root /units mirror (tracked legacy copies) — keep them identical when the folder exists.
  const mirrorDir = path.join(ROOT, 'units', unitId);
  if (fs.existsSync(mirrorDir)) {
    for (const t of [...targets]) {
      const rel = path.relative(path.join(ROOT, 'public', 'units', unitId), t);
      if (!rel.startsWith('..') && fs.existsSync(path.join(mirrorDir, rel))) targets.add(path.join(mirrorDir, rel));
    }
  }
  return [...targets];
}

function readManifest() {
  try {
    return JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  } catch (e) {
    return { engine: 'scripts/lib/retrieval_companion_engine.cjs', companions: {} };
  }
}

function webAnswerTargets(unitId, answerWebRel) {
  const pubPath = path.join(ROOT, 'public', answerWebRel.replace(/^\//, ''));
  const targets = [pubPath];
  const mirrorDir = path.join(ROOT, 'units', unitId);
  if (fs.existsSync(mirrorDir)) {
    const file = path.basename(pubPath);
    if (fs.existsSync(path.join(mirrorDir, file))) targets.push(path.join(mirrorDir, file));
  }
  return targets;
}

async function compileOne(browser, unitId, variantKind, opts, catalogUrls) {
  const built = await buildCompanion(unitId, { kind: variantKind });
  const outPdf = path.join(ROOT, 'public', 'pdfs', `${built.outName}_retrieval_companion.pdf`);
  const akPdf = path.join(ROOT, 'public', 'pdfs', `${built.outName}_retrieval_answer_key.pdf`);
  const htmlPaths = htmlTargets(unitId, built.outName, variantKind, catalogUrls);
  const webAnsPaths = webAnswerTargets(unitId, built.meta.answerWebRel);
  const write = !opts.dry;
  const previewDir = opts.preview || null;
  const previewPages = opts.allPages ? Array.from({ length: built.plan.total }, (_, i) => i + 1) : null;

  const result = await compileCompanion(browser, built, { outPdf: write ? outPdf : null, outHtmlPaths: htmlPaths, previewDir, previewPages });
  const akResult = await compileAnswerKey(browser, built, { outPdf: write ? akPdf : null, previewDir });
  const ok = result.ok && akResult.ok;
  const combined = {
    ...result,
    ok,
    problems: [...result.problems, ...akResult.problems],
    akPages: akResult.pages,
    akBytes: akResult.bytes,
    akPerPage: akResult.perPage,
    minAnswerPt: akResult.minAnswerPt,
  };

  if (ok && write) {
    const aliases = new Set(PDF_ALIASES[built.outName] || []);
    // Per-unit folder copies used by older links (e.g. /pdfs/ks2_romans/ks2_romans_quiz_pack.pdf).
    for (const rel of [`${built.outName}/${built.outName}_quiz_pack.pdf`, `${built.outName}/${built.outName}_retrieval_companion.pdf`]) {
      if (fs.existsSync(path.join(ROOT, 'public', 'pdfs', rel))) aliases.add(rel);
    }
    for (const alias of aliases) {
      const dest = path.join(ROOT, 'public', 'pdfs', alias);
      if (fs.existsSync(path.dirname(dest))) fs.copyFileSync(outPdf, dest);
    }
    combined.aliases = [...aliases];
    const webHtml = buildWebAnswerKeyHtml(built);
    for (const wp of webAnsPaths) {
      fs.mkdirSync(path.dirname(wp), { recursive: true });
      fs.writeFileSync(wp, webHtml, 'utf8');
    }
  }
  return { built, result: combined, outPdf, akPdf, htmlPaths, webAnsPaths };
}

(async () => {
  const opts = parseArgs(process.argv.slice(2));
  let units = opts.all ? listCompanionUnits() : opts.units;
  if (!units.length) {
    console.error('Usage: node scripts/generate_retrieval_companion.cjs <unit...> | --all [--preview[=dir]] [--dry]');
    process.exit(1);
  }
  const known = new Set(listCompanionUnits());
  const unknown = units.filter((u) => !known.has(u));
  if (unknown.length) {
    console.error(`Unknown unit(s): ${unknown.join(', ')}`);
    process.exit(1);
  }

  const catalogUrls = await loadCatalogHtmlUrls();
  const updatedCompanions = {};
  const browser = await puppeteer.launch({ headless: 'new', executablePath: resolveChromePath(), args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'] });
  const failures = [];
  const rows = [];
  try {
    for (const unitId of units) {
      const variants = [];
      if (!opts.heOnly) variants.push('main');
      if (HISTORIC_ENVIRONMENT_PACKS[unitId] && !opts.noHe) variants.push('he');
      for (const v of variants) {
        const t0 = Date.now();
        try {
          const { built, result, outPdf, akPdf, htmlPaths, webAnsPaths } = await compileOne(browser, unitId, v, opts, catalogUrls);
          const label = `${built.outName}`.padEnd(40);
          if (result.ok) {
            console.log(
              `✅ ${label} ${String(result.pages).padStart(2)}p + AK ${String(result.akPages).padStart(2)}p · ${String(built.totalQuestions).padStart(3)} Qs · ${built.sets.length}L · min Q ${result.minQuestionPt}pt · min A ${result.minAnswerPt}pt · fit L${result.maxLevel} · ${(result.bytes / 1024 / 1024).toFixed(2)} MB · ${((Date.now() - t0) / 1000).toFixed(1)}s`,
            );
            if (!opts.dry) {
              updatedCompanions[built.outName] = {
                unit: unitId,
                variant: v,
                stage: built.meta.stage,
                title: built.meta.title,
                pdf: path.relative(path.join(ROOT, 'public'), outPdf).replace(/\\/g, '/'),
                answerKeyPdf: path.relative(path.join(ROOT, 'public'), akPdf).replace(/\\/g, '/'),
                html: htmlPaths.map((p) => path.relative(ROOT, p).replace(/\\/g, '/')),
                answerKeyWebHtml: path.relative(ROOT, webAnsPaths[0]).replace(/\\/g, '/'),
                pages: result.pages,
                answerKeyPages: result.akPages,
                lessons: built.sets.length,
                questions: built.totalQuestions,
                throwbacks: built.sets.reduce((a, s) => a + s.throwbacks.length, 0),
                schemaQuestions: built.sets.reduce((a, s) => a + s.items.filter((i) => i.band === 2).length, 0),
                answerBankLessonsPerPage: result.akPerPage,
                minQuestionPt: result.minQuestionPt,
                minAnswerPt: result.minAnswerPt,
              };
            }
            rows.push({ name: built.outName, pages: result.pages, ok: true });
          } else {
            console.log(`❌ ${label} ${result.problems.join(' | ')}`);
            failures.push({ name: built.outName, problems: result.problems });
          }
        } catch (err) {
          console.log(`❌ ${unitId} (${v}) ${err.stack || err.message}`);
          failures.push({ name: `${unitId}:${v}`, problems: [err.message] });
        }
      }
    }
  } finally {
    await browser.close();
  }

  if (!opts.dry) {
    const manifest = readManifest();
    manifest.engine = 'scripts/lib/retrieval_companion_engine.cjs';
    manifest.generatedAt = new Date().toISOString();
    Object.assign(manifest.companions, updatedCompanions);
    manifest.companions = Object.fromEntries(Object.entries(manifest.companions).sort(([a], [b]) => a.localeCompare(b)));
    const payload = JSON.stringify(manifest, null, 2) + '\n';
    const tmp = `${MANIFEST}.tmp.${process.pid}`;
    const waitBuf = new Int32Array(new SharedArrayBuffer(4));
    try {
      fs.writeFileSync(tmp, payload, 'utf8');
      let lastErr = null;
      for (let attempt = 0; attempt < 8; attempt++) {
        try {
          fs.renameSync(tmp, MANIFEST);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          if (!['EBUSY', 'EPERM', 'UNKNOWN', 'EACCES'].includes(err.code) || attempt === 7) throw err;
          Atomics.wait(waitBuf, 0, 0, 300);
        }
      }
      if (lastErr) throw lastErr;
    } catch (err) {
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) {}
      throw err;
    }
  }

  console.log(`\n${rows.length} compiled · ${failures.length} failed`);
  if (failures.length) {
    failures.forEach((f) => console.log(`   ✗ ${f.name}: ${f.problems.join(' | ')}`));
    process.exit(1);
  }
})();
