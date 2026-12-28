/**
 * scripts/audit_all_retrieval_companions.cjs
 *
 * Master Knowledge Retrieval Companion — Physical Print & Publishing Gate (Gen-2)
 *
 * Covers EVERY unit in data/*.json that has lessons with quiz banks (52 units)
 * plus the 4 Edexcel Historic Environment packs, driven by the manifest written by
 * the unified engine (`scripts/generate_retrieval_companion.cjs`).
 *
 * Gates (any failure exits 1):
 *   1. Coverage — every quiz-bearing unit (and every Historic Environment pack) has a manifest entry + PDF + Answer Key PDF + Web Answer Key HTML.
 *   2. Physical pages via `pdf-parse` === manifest pages (zero Skia spillover) and a multiple of 4 (slim booklet) + exact Answer Key pages.
 *   3. Stage page budgets — slim booklet: KS2 4–8p, KS3 8–12p, GCSE 8–24p.
 *   4. Typography floors recorded at compile time — questions >= 9pt, answers >= 8pt.
 *   5. Content hygiene in slim & Answer Key PDF/HTML — no "…" truncation, no legacy netlify domain,
 *      no school name, no "Key Term Vault" answer giveaways, no "Hinge" labels.
 *   6. Freshness — every PDF is newer than its unit JSON (warning only).
 *
 * Usage:
 *   node scripts/audit_all_retrieval_companions.cjs
 */

'use strict';

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const MANIFEST = path.join(ROOT, 'scripts', 'retrieval_companion_manifest.json');
const R2_PDFS_MANIFEST = path.join(ROOT, 'data', 'r2_pdfs_sync_manifest.json');
const { HISTORIC_ENVIRONMENT_PACKS } = require('./lib/retrieval_companion_units.cjs');

const BUDGET = { ks2: [4, 8], ks3: [8, 12], gcse: [8, 24] };
const BANNED_SCHOOL = new RegExp(['meon', 'cross'].join('\\s*'), 'i');

function quizUnits() {
  return fs
    .readdirSync(path.join(ROOT, 'data'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .filter((id) => {
      // KS1 infant-primary units (Ages 5–7) use Storybooks & Floorbook Topic Packs rather than Gen-2 KS2–GCSE Retrieval Companions
      if (id.startsWith('ks1_')) return false;
      try {
        const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${id}.json`), 'utf8'));
        return (
          Array.isArray(d.lessons) && d.lessons.some((l) => Array.isArray(l.quiz) && l.quiz.length)
        );
      } catch (e) {
        return false;
      }
    })
    .sort();
}

(async () => {
  console.log('==========================================================================');
  console.log('📚 MASTER KNOWLEDGE RETRIEVAL COMPANION — GEN-2 PUBLISHING GATE');
  console.log('==========================================================================\n');

  if (!fs.existsSync(MANIFEST)) {
    console.error(
      '❌ Missing scripts/retrieval_companion_manifest.json — run: node scripts/generate_retrieval_companion.cjs --all',
    );
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const entries = manifest.companions || {};
  const r2Files = fs.existsSync(R2_PDFS_MANIFEST)
    ? JSON.parse(fs.readFileSync(R2_PDFS_MANIFEST, 'utf8')).files || {}
    : {};
  const failures = [];
  const warnings = [];

  // 1. Coverage
  const units = quizUnits();
  const expected = [...units];
  for (const [unit, he] of Object.entries(HISTORIC_ENVIRONMENT_PACKS))
    if (units.includes(unit)) expected.push(he.outName);
  for (const name of expected)
    if (!entries[name]) failures.push(`${name}: no Gen-2 companion in manifest`);

  const counts = { ks2: 0, ks3: 0, gcse: 0 };
  let totalPages = 0;
  let totalAkPages = 0;
  let totalQs = 0;

  for (const name of Object.keys(entries).sort()) {
    const e = entries[name];
    const pdfKey = String(e.pdf || '').replace(/^\/+/, '');
    const pdfPath = path.join(ROOT, 'public', pdfKey);
    const hasLocalPdf = Boolean(pdfKey && fs.existsSync(pdfPath));
    const hasR2Pdf = Boolean(pdfKey && r2Files[pdfKey] && r2Files[pdfKey].bytes > 0);
    const tag = `${e.stage.toUpperCase().padEnd(4)} ${name.padEnd(42)}`;
    if (!hasLocalPdf && !hasR2Pdf) {
      failures.push(`${name}: PDF missing locally and in R2 sync manifest (${e.pdf})`);
      console.log(`❌ ${tag} PDF missing`);
      continue;
    }

    const problems = [];
    let numpages = Number(e.pages) || 0;
    if (hasLocalPdf) {
      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      const text = parsed.text || '';
      numpages = parsed.numpages;
      if (parsed.numpages !== e.pages) problems.push(`${parsed.numpages}p != manifest ${e.pages}p`);
      if (text.includes('…')) problems.push('truncation ellipsis "…" found');
      if (/netlify\.app/i.test(text)) problems.push('legacy netlify domain');
      if (BANNED_SCHOOL.test(text)) problems.push('school name present');
      if (/key\s*term\s*vault/i.test(text)) problems.push('Key Term Vault giveaway');
      if (/\bhinge\b/i.test(text)) problems.push('"Hinge" label in print');
    }
    if (!numpages || numpages % 4 !== 0) problems.push(`${numpages}p not a multiple of 4`);
    const [lo, hi] = BUDGET[e.stage] || [4, 40];
    if (numpages < lo || numpages > hi)
      problems.push(`${numpages}p outside ${e.stage} budget ${lo}–${hi}p`);
    if (e.minQuestionPt !== null && e.minQuestionPt < 8.95)
      problems.push(`question type ${e.minQuestionPt}pt < 9pt`);
    if (e.minAnswerPt !== null && e.minAnswerPt < 7.95)
      problems.push(`answer type ${e.minAnswerPt}pt < 8pt`);
    for (const h of e.html || [])
      if (!fs.existsSync(path.join(ROOT, h))) problems.push(`HTML missing: ${h}`);

    let akPagesActual = Number(e.answerKeyPages) || 0;
    const akKey = e.answerKeyPdf ? String(e.answerKeyPdf).replace(/^\/+/, '') : '';
    const akPdfPath = akKey ? path.join(ROOT, 'public', akKey) : '';
    const hasLocalAk = Boolean(akKey && fs.existsSync(akPdfPath));
    const hasR2Ak = Boolean(akKey && r2Files[akKey] && r2Files[akKey].bytes > 0);
    if (!akKey || (!hasLocalAk && !hasR2Ak)) {
      problems.push(
        `Answer Key PDF missing locally and in R2 sync manifest (${e.answerKeyPdf || 'unset'})`,
      );
    } else if (hasLocalAk) {
      const akParsed = await pdfParse(fs.readFileSync(akPdfPath));
      const akText = akParsed.text || '';
      akPagesActual = akParsed.numpages;
      if (akParsed.numpages !== e.answerKeyPages)
        problems.push(`AK ${akParsed.numpages}p != manifest ${e.answerKeyPages}p`);
      if (akText.includes('…')) problems.push('AK truncation ellipsis "…" found');
      if (/netlify\.app/i.test(akText)) problems.push('AK legacy netlify domain');
      if (BANNED_SCHOOL.test(akText)) problems.push('AK school name present');
      if (/\bhinge\b/i.test(akText)) problems.push('AK "Hinge" label in print');
    }

    const akWebPath = e.answerKeyWebHtml ? path.join(ROOT, e.answerKeyWebHtml) : '';
    if (!e.answerKeyWebHtml || !fs.existsSync(akWebPath)) {
      problems.push(`Answer Key Web HTML missing (${e.answerKeyWebHtml || 'unset'})`);
    } else {
      const akWebText = fs.readFileSync(akWebPath, 'utf8');
      if (/netlify\.app/i.test(akWebText)) problems.push('Web AK legacy netlify domain');
      if (BANNED_SCHOOL.test(akWebText)) problems.push('Web AK school name present');
    }

    const unitJson = path.join(ROOT, 'data', `${e.unit}.json`);
    if (
      hasLocalPdf &&
      fs.existsSync(unitJson) &&
      fs.statSync(unitJson).mtimeMs > fs.statSync(pdfPath).mtimeMs + 1000
    ) {
      warnings.push(
        `${name}: data/${e.unit}.json is newer than the PDF — recompile with: node scripts/generate_retrieval_companion.cjs ${e.unit}`,
      );
    }

    if (problems.length) {
      failures.push(`${name}: ${problems.join('; ')}`);
      console.log(`❌ ${tag} ${problems.join('; ')}`);
    } else {
      counts[e.stage] = (counts[e.stage] || 0) + 1;
      totalPages += numpages;
      totalAkPages += akPagesActual;
      totalQs += e.questions || 0;
      const srcBadge = hasLocalPdf ? 'local+pdf-parse' : 'R2+manifest';
      console.log(
        `✅ ${tag} ${String(numpages).padStart(2)}p + AK ${String(akPagesActual).padStart(2)}p · ${String(e.questions).padStart(3)} Qs · Q≥${e.minQuestionPt}pt · A≥${e.minAnswerPt}pt [${srcBadge}]`,
      );
    }
  }

  console.log('\n--------------------------------------------------------------------------');
  console.log(
    `Coverage: ${units.length} quiz units + ${Object.keys(HISTORIC_ENVIRONMENT_PACKS).length} Historic Environment packs = ${expected.length} expected · ${Object.keys(entries).length} in manifest`,
  );
  console.log(
    `Passed: KS2 ${counts.ks2} · KS3 ${counts.ks3} · GCSE ${counts.gcse} · ${totalPages} slim pages (+ ${totalAkPages} Answer Key pages) · ${totalQs} questions`,
  );
  if (warnings.length) {
    console.log(`\n⚠️  ${warnings.length} freshness warning(s):`);
    warnings.forEach((w) => console.log(`   - ${w}`));
  }
  if (failures.length) {
    console.log(`\n🚨 ${failures.length} FAILURE(S):`);
    failures.forEach((f) => console.log(`   - ${f}`));
    process.exit(1);
  }
  console.log('\n🎉 ALL RETRIEVAL COMPANIONS PASS THE GEN-2 PUBLISHING GATE');
})();
