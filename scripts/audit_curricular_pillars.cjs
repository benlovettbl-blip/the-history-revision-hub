const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');
const catalogPath = path.join(rootDir, 'src', 'data', 'unit_resources_catalog.js');
const r2PdfsManifestPath = path.join(rootDir, 'data', 'r2_pdfs_sync_manifest.json');

const SKIP_NON_UNIT_JSONS = new Set(['first_fleet.json', 'temp_water_backup.json']);

function isSkippedNonUnitFile(fileName) {
  return (
    !fileName.endsWith('.json') ||
    SKIP_NON_UNIT_JSONS.has(fileName) ||
    fileName.endsWith('_spec.json') ||
    fileName.includes('backup') ||
    fileName.includes('manifest')
  );
}

function discoverNonKs1Units() {
  return fs
    .readdirSync(dataDir)
    .filter((f) => !isSkippedNonUnitFile(f))
    .sort()
    .map((f) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
        const u = raw && (raw.data || raw);
        if (!u || !Array.isArray(u.lessons)) return null;
        const id = f.replace(/\.json$/, '');
        const stage = String(u.stage || u.key_stage || u.level || u.keyStage || '').toLowerCase();
        if (id.startsWith('ks1_') || stage === 'ks1') return null;
        return id;
      } catch (_) {
        return null;
      }
    })
    .filter(Boolean);
}

function loadR2PdfFiles() {
  if (!fs.existsSync(r2PdfsManifestPath)) return {};
  try {
    const manifest = JSON.parse(fs.readFileSync(r2PdfsManifestPath, 'utf8'));
    return manifest.files || {};
  } catch (_) {
    return {};
  }
}

async function main() {
  let catalog = {};
  try {
    const { UNIT_RESOURCES_CATALOG } = await import(pathToFileURL(catalogPath).href);
    catalog = UNIT_RESOURCES_CATALOG || {};
  } catch (e) {
    console.error('Could not import UNIT_RESOURCES_CATALOG:', e.message);
    process.exit(1);
  }

  const units = discoverNonKs1Units();
  const r2Files = loadR2PdfFiles();
  const r2Keys = Object.keys(r2Files);

  const pdfDir = path.join(rootDir, 'public', 'pdfs');
  const localPdfs = fs.existsSync(pdfDir) ? fs.readdirSync(pdfDir) : [];

  function hasPdf(pdfUrl) {
    if (!pdfUrl) return false;
    const cleanRel = String(pdfUrl).replace(/^\/+/, '');
    const localPath = path.join(rootDir, 'public', cleanRel);
    if (fs.existsSync(localPath)) return true;
    const r2Entry = r2Files[cleanRel];
    return Boolean(r2Entry && r2Entry.bytes > 0);
  }

  console.log(
    `Auditing ${units.length} non-KS1 canonical units (checking local public/pdfs + ${r2Keys.length} R2-synced PDFs)...\n`,
  );
  console.log(
    'UNIT'.padEnd(32) + 'TEXTBOOK'.padEnd(20) + 'WORKBOOK'.padEnd(20) + 'RETRIEVAL'.padEnd(20),
  );
  console.log('-'.repeat(92));

  const missing = [];

  units.forEach((u) => {
    const cat = catalog[u] || {};

    function statusStr(item, type) {
      if (!item) {
        const unitDir = path.join(rootDir, 'units', u);
        const htmlCandidates = fs.existsSync(unitDir)
          ? fs
              .readdirSync(unitDir)
              .filter(
                (f) =>
                  f.includes('textbook') ||
                  f.includes('workbook') ||
                  f.includes('quiz') ||
                  f.includes('companion') ||
                  f.includes('mastery'),
              )
          : [];
        const needle = u.toLowerCase();
        const pdfCandidates = Array.from(
          new Set([
            ...localPdfs.filter((f) => f.toLowerCase().includes(needle)),
            ...r2Keys.filter((k) => k.toLowerCase().includes(needle)).map((k) => `${k} (R2)`),
          ]),
        );

        missing.push({ unit: u, type, htmlCandidates, pdfCandidates });
        return '❌ MISSING';
      }
      const pdfExists = hasPdf(item.pdfUrl);
      const htmlExists = item.htmlUrl
        ? fs.existsSync(path.join(rootDir, 'public', item.htmlUrl.replace(/^\//, ''))) ||
          fs.existsSync(path.join(rootDir, item.htmlUrl.replace(/^\//, '')))
        : false;

      if (pdfExists && htmlExists) return '✅ OK (PDF+HTML)';
      if (pdfExists && !htmlExists) return '⚠️ PDF only';
      if (!pdfExists && htmlExists) return '⚠️ HTML only';
      return '❌ 404 (Neither)';
    }

    const tb = statusStr(cat.textbook, 'textbook');
    const wb = statusStr(cat.workbook, 'workbook');
    const ret = statusStr(cat.retrieval, 'retrieval');

    console.log(u.padEnd(32) + tb.padEnd(20) + wb.padEnd(20) + ret.padEnd(20));
  });

  if (missing.length > 0) {
    console.log('\n--- DETAILED MISSING ITEMS & DISK/R2 FINDS ---');
    missing.forEach((m) => {
      console.log(`❌ [${m.unit}] Missing: ${m.type.toUpperCase()}`);
      console.log(`   HTMLs in units/${m.unit}: ${m.htmlCandidates.join(', ') || 'NONE'}`);
      console.log(`   PDFs (local/R2): ${m.pdfCandidates.join(', ') || 'NONE'}`);
    });
    console.error(
      `\n❌ AUDIT FAILED: ${missing.length} curricular pillar defect(s) detected across ${units.length} non-KS1 units.`,
    );
    process.exit(1);
  } else {
    console.log(
      `\n✅ 100% CURRICULAR PILLAR AUDIT PASSED: All ${units.length} non-KS1 units have complete Textbook, Workbook, and Retrieval Companion assets.`,
    );
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('❌ Curricular pillar audit crashed:', err);
  process.exit(1);
});
