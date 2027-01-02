const fs = require('fs');
const path = require('path');

function getPdfs(dir) {
  let res = [];
  fs.readdirSync(dir).forEach(f => {
    if (f === 'past_papers' || f === 'cme_workbooks' || (dir === 'public' && (f === 'units' || f === 'docs'))) return;
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      res = res.concat(getPdfs(full));
    } else if (f.endsWith('.pdf')) {
      const rel = '/' + full.split(path.sep).join('/').replace(/^public\//, '');
      res.push(rel);
    }
  });
  return res;
}

const localList = getPdfs('public');
const merged = new Set(localList);

const r2ManifestPath = path.join('data', 'r2_pdfs_sync_manifest.json');
if (fs.existsSync(r2ManifestPath)) {
  try {
    const r2 = JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8'));
    for (const key of Object.keys((r2 && r2.files) || {})) {
      const cleanKey = String(key).replace(/^\/+/, '');
      if (!cleanKey.endsWith('.pdf')) continue;
      if (cleanKey.includes('/past_papers/') || cleanKey.includes('/cme_workbooks/')) continue;
      if (cleanKey.startsWith('past_papers/') || cleanKey.startsWith('cme_workbooks/')) continue;
      merged.add('/' + cleanKey);
    }
  } catch (e) {
    console.warn('⚠️ Failed to read data/r2_pdfs_sync_manifest.json:', e.message);
  }
}

const list = Array.from(merged).sort();
console.log('Total verified PDFs (local + R2 manifest):', list.length);

const code = `// Auto-generated verified static PDF manifest
export const VERIFIED_PDFS = new Set(${JSON.stringify(list, null, 2)});

export function isVerifiedPdf(url) {
  if (!url || typeof url !== 'string' || url.endsWith('.html') || url === '#') return false;
  const clean = '/' + url.replace(/^\\//, '').split('?')[0].split('#')[0];
  return VERIFIED_PDFS.has(clean);
}
`;

fs.writeFileSync('src/verified_pdf_manifest.js', code);
console.log('Successfully written src/verified_pdf_manifest.js');

