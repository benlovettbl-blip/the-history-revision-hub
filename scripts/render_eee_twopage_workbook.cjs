/**
 * scripts/render_eee_twopage_workbook.cjs
 *
 * GCSE v3 12-Page Skills-First Pupil Workbook Compiler for Early Elizabethan England, 1558–88
 * (Pearson Edexcel GCSE History Paper 2, Option B4 — 1HI0/B4).
 *
 * Compiles:
 *  - KT1: Queen, Government and Religion, 1558–69 (12 Pages)
 *  - KT2: Challenges to Elizabeth at Home and Abroad, 1569–88 (12 Pages)
 *  - KT3: Elizabethan Society in the Age of Exploration, 1558–88 (12 Pages)
 *  - MASTER: Combined 36-Page Course Pupil Workbook (`eee_pupil_workbook_MASTER.pdf`, < 18 MiB)
 *
 * Usage:
 *   node scripts/render_eee_twopage_workbook.cjs KT1
 *   node scripts/render_eee_twopage_workbook.cjs KT2
 *   node scripts/render_eee_twopage_workbook.cjs KT3
 *   node scripts/render_eee_twopage_workbook.cjs all
 */

const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const pdfParse = require('pdf-parse');
const { EEE_BOOKLETS } = require('./eee_workbook_master_data.cjs');
const {
  buildEeeGoldenBookletHtml,
  compileAndVerifyEeeBooklet,
} = require('./components/render_eee_golden_booklet.cjs');

const ROOT = path.resolve(__dirname, '..');

async function mergeMasterPdf() {
  const ktIds = ['KT1', 'KT2', 'KT3'];
  const ktPaths = ktIds.map((id) => path.join(ROOT, 'public', 'pdfs', `eee_pupil_workbook_${id}.pdf`));
  for (const p of ktPaths) {
    if (!fs.existsSync(p)) {
      console.log(`ℹ️ Skipping MASTER merge (missing ${path.basename(p)})`);
      return;
    }
  }

  const merged = await PDFDocument.create();
  for (const p of ktPaths) {
    const srcDoc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await merged.copyPages(srcDoc, srcDoc.getPageIndices());
    copied.forEach((pg) => merged.addPage(pg));
  }

  const outPath = path.join(ROOT, 'public', 'pdfs', 'eee_pupil_workbook_MASTER.pdf');
  const bytes = await merged.save();
  fs.writeFileSync(outPath, bytes);

  const parsed = await pdfParse(Buffer.from(bytes));
  const mib = bytes.length / (1024 * 1024);
  if (parsed.numpages !== 36) {
    throw new Error(`[EEE MASTER] Expected 36 physical pages, got ${parsed.numpages}`);
  }
  if (mib >= 18) {
    throw new Error(`[EEE MASTER] Exceeded 18 MiB limit: ${mib.toFixed(2)} MiB`);
  }
  console.log(`✅ [EEE MASTER] Merged & Verified: 36/36 Skia pages (${mib.toFixed(2)} MiB) -> ${outPath}`);
}

async function run() {
  const arg = (process.argv[2] || 'all').toUpperCase();
  const targets = arg === 'ALL' ? ['KT1', 'KT2', 'KT3'] : [arg];

  for (const ktId of targets) {
    const booklet = EEE_BOOKLETS[ktId];
    if (!booklet) {
      throw new Error(`Unknown EEE Key Topic "${ktId}". Expected KT1, KT2, KT3, or all.`);
    }
    await compileAndVerifyEeeBooklet(ktId, booklet);
  }

  await mergeMasterPdf();
}

if (require.main === module) {
  run().catch((err) => {
    console.error('❌ Failed to compile EEE v3 Skills-First Pupil Workbook:', err);
    process.exit(1);
  });
}

module.exports = {
  KEY_TOPICS_DATA: EEE_BOOKLETS,
  EEE_BOOKLETS,
  buildEeeGoldenBookletHtml,
  compileAndVerifyEeeBooklet,
  mergeMasterPdf,
};
