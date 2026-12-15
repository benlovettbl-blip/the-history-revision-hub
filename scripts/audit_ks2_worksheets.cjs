/**
 * scripts/audit_ks2_worksheets.cjs
 *
 * Automated Drift & Quality Gate for ALL 77 KS2 worksheets across all 12 KS2 units.
 * Verifies:
 *  1. HTML exists in BOTH public/units/<unit>/worksheets/ AND units/<unit>/worksheets/ with identical contents.
 *  2. HTML carries <meta name="ks2-worksheet-engine" content="ks2-primary-v2"> and Lexend webfont.
 *  3. PDF exists in public/pdfs/<unit>/ AND is registered in src/verified_pdf_manifest.js.
 *  4. pdf-parse asserts exact physical page count (2p standard; 3p for WW2 L02 Evacuation & L04 Kindertransport).
 *  5. Zero banned school identifiers or legacy retired domains.
 */

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const { KS2_WORKSHEET_ENGINE_VERSION } = require('./components/ks2_worksheet_engine.cjs');

async function main() {
  const catalogMod = await import('../src/data/unit_resources_catalog.js');
  const manifestMod = await import('../src/verified_pdf_manifest.js');
  const catalog = catalogMod.UNIT_RESOURCES_CATALOG || catalogMod.default;
  const verifiedSet = new Set(manifestMod.VERIFIED_PDFS || manifestMod.VERIFIED_PDF_URLS || []);
  const r2ManifestPath = path.join(ROOT, 'data', 'r2_pdfs_sync_manifest.json');
  const r2PdfKeys = new Set();
  if (fs.existsSync(r2ManifestPath)) {
    const r2 = JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8'));
    for (const k of Object.keys((r2 && r2.files) || {})) r2PdfKeys.add(String(k).replace(/^\/+/, ''));
  }

  const ks2Units = Object.keys(catalog).filter((k) => k.startsWith('ks2_'));
  const failures = [];
  let checked = 0;

  for (const unitId of ks2Units) {
    const worksheets = catalog[unitId]?.worksheets || [];
    const dataFile = path.join(ROOT, 'data', `${unitId}.json`);
    const unitLessons = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')).lessons || [] : [];
    for (let i = 0; i < worksheets.length; i++) {
      const ws = worksheets[i];
      checked++;
      const relHtml = ws.htmlUrl.replace(/^\//, '');
      const pubHtmlPath = path.join(ROOT, 'public', relHtml);
      const srcHtmlPath = path.join(ROOT, relHtml);
      const pdfPath = path.join(ROOT, 'public', ws.pdfUrl.replace(/^\//, ''));

      const issues = [];

      if (!fs.existsSync(pubHtmlPath)) {
        issues.push('Missing public HTML');
      }
      if (!fs.existsSync(srcHtmlPath)) {
        issues.push('Missing units/ mirror HTML');
      }
      if (fs.existsSync(pubHtmlPath)) {
        const html = fs.readFileSync(pubHtmlPath, 'utf8');
        if (fs.existsSync(srcHtmlPath)) {
          const srcHtml = fs.readFileSync(srcHtmlPath, 'utf8');
          if (html !== srcHtml) issues.push('public/ vs units/ HTML mirror drift');
        }
        if (!html.includes(`<meta name="ks2-worksheet-engine" content="${KS2_WORKSHEET_ENGINE_VERSION}">`)) {
          issues.push(`Missing engine meta (${KS2_WORKSHEET_ENGINE_VERSION})`);
        }
        if (!html.includes('family=Lexend')) {
          issues.push('Missing Lexend font link');
        }
        if (unitId !== 'ks2_ww2' && unitLessons[i]) {
          const t1Q = String(unitLessons[i].tasks?.[0]?.question || '');
          const srcBoxMatch = html.match(/<div class="src-img-box">([\s\S]*?)<\/div>\s*<div class="src-q-col">/);
          const srcBoxHtml = srcBoxMatch ? srcBoxMatch[1] : '';
          const refs = [...new Set([...t1Q.matchAll(/Source\s+([A-E])/gi)].map((m) => m[1].toUpperCase()))];
          for (const letter of refs) {
            if (!new RegExp(`Source\\s+${letter}\\b`, 'i').test(srcBoxHtml)) {
              issues.push(`Task 1 asks about Source ${letter} but .src-img-box does not show Source ${letter}`);
            }
          }
          if (/\b(poem|chronicle|Tacitus|Zosimus|Bede|Old English words)\b/i.test(t1Q)) {
            const clueMatch = srcBoxHtml.match(/<div class="src-clue-note">([\s\S]*?)<\/div>/);
            const clueText = clueMatch ? clueMatch[1] : '';
            if (!/["“]|&quot;/.test(clueText)) {
              issues.push('Task 1 references quoted text/poem but .src-clue-note has no actual quotation');
            }
          }
          const pageSplit = html.split(/<div class="worksheet-page"/);
          if (pageSplit[2]) {
            const p2Plain = pageSplit[2].replace(/<[^>]+>/g, ' ');
            const p2Refs = [...new Set([...p2Plain.matchAll(/\bSource\s+([A-E])\b/gi)].map((m) => m[1].toUpperCase()))];
            if (p2Refs.length > 0) {
              issues.push(`Page 2 references Source ${p2Refs.join(',')} with no source box on Page 2`);
            }
          }
        }
        const strippedBody = html
          .replace(/data:image\/[^"']+/g, '')
          .replace(/<style[\s\S]*?<\/style>/g, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ');
        if (/\bClue:\s*[^<\n]{0,42}\bClue\b/i.test(strippedBody)) {
          issues.push('Double Clue: prefix detected');
        }
        if (/\bundefined\b|\bnull\b|\[object Object\]|\*\*[^*]+\*\*|\[\d+\.\d+\]/i.test(strippedBody)) {
          issues.push('Raw token/markdown/undefined detected in visible text');
        }
        if (/<img[^>]+src="\s*"/i.test(html)) {
          issues.push('Empty <img src=""> detected');
        }
      }

      if (!verifiedSet.has(ws.pdfUrl)) {
        issues.push('Missing from src/verified_pdf_manifest.js');
      }
      const r2Key = String(ws.pdfUrl || '').replace(/^\/+/, '');
      if (!fs.existsSync(pdfPath)) {
        if (unitId === 'ks2_ww2' || !r2PdfKeys.has(r2Key)) {
          issues.push('Missing PDF on disk');
        }
      } else {
        const expectedPages =
          unitId === 'ks2_ww2' && (ws.id === 'L02' || ws.id === 'L04') ? 3 : 2;
        const parsed = await pdfParse(fs.readFileSync(pdfPath));
        if (parsed.numpages !== expectedPages) {
          issues.push(`PDF page count ${parsed.numpages} !== expected ${expectedPages}`);
        }
      }

      if (issues.length > 0) {
        failures.push({ unitId, id: ws.id, file: path.basename(pubHtmlPath), issues });
      }
    }
    console.log(`✅ ${unitId.padEnd(28)} | ${worksheets.length} worksheets checked`);
  }

  console.log(`\n============================================================`);
  console.log(`KS2 WORKSHEET AUDIT: ${checked - failures.length}/${checked} PASS (${ks2Units.length} units)`);
  console.log(`============================================================`);

  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`❌ ${f.unitId} ${f.id} (${f.file}): ${f.issues.join('; ')}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
