#!/usr/bin/env node
/**
 * scripts/audit_kdp_print_contrast.mjs
 *
 * Uncoated 80 gsm Standard Color print-contrast & resolution preflight
 * across all 5 HistoryStep KDP Full-Colour Revision Guides.
 * Computes greyscale luminance histogram (mean, p05, p50, p95, range,
 * % dark < 35, % washed > 225) and pixel dimensions for every unique raster asset.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const BOOKS = [
  { unitId: 'weimar_nazi_germany', folder: 'weimar_colour_96p_v4', label: 'Weimar & Nazi Germany (96p v4)' },
  { unitId: 'edexcel_medicine', folder: 'medicine_colour_132p_v11', label: 'Medicine in Britain (132p v11)' },
  { unitId: 'eee', folder: 'eee_colour_90p_v2', label: 'Early Elizabethan England (90p v2)' },
  { unitId: 'gcse_cold_war', folder: 'cold_war_colour_90p_v8', label: 'The Cold War (90p v8)' },
  { unitId: 'cme_new', folder: 'cme_colour_90p_v15', label: 'Conflict in the Middle East (90p v15)' },
];

function resolveAssetPath(assetPath) {
  const rel = String(assetPath || '').replace(/^\/+/, '').replace(/\//g, path.sep);
  for (const base of [path.join(ROOT, 'public'), ROOT]) {
    const fp = path.join(base, rel);
    if (fs.existsSync(fp)) return fp;
  }
  return null;
}

function percentile(sorted, p) {
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
}

const outLines = [
  '# KDP Uncoated 80 gsm Print Ink & Contrast Preflight (Wave 5)',
  '',
  `> Generated: ${new Date().toISOString()} · Thresholds: \`DARK_MUDDY\` (mean < 68 or >45% pixels < 35), \`LOW_CONTRAST_FAINT\` (p95−p05 < 95 or p05 > 135), \`LOW_RES\` (max dim < 600 px).`,
  '',
];

let grandChecked = 0;
let grandFlagged = 0;

for (const b of BOOKS) {
  const auditPath = path.join(G_KDP, b.folder, 'COMMERCIAL_RIGHTS_AUDIT.json');
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
  const seen = new Set();
  const rows = [];
  const flagged = [];
  let missing = 0;

  for (const im of audit.images || []) {
    const ap = im.assetPath || '';
    if (!/\.(jpe?g|png|webp)$/i.test(ap)) continue;
    const key = ap.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const fp = resolveAssetPath(ap);
    if (!fp) {
      missing++;
      flagged.push({ role: im.role, ap, flags: ['MISSING_FILE'], dims: '—', mean: 0, p05: 0, p95: 0, range: 0, pctDark: 0, pctWashed: 0 });
      continue;
    }

    const meta = await sharp(fp).metadata();
    const { data } = await sharp(fp)
      .resize({ width: 512, height: 512, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const n = data.length;
    let sum = 0;
    let dark = 0;
    let washed = 0;
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const v = data[i];
      sum += v;
      hist[v]++;
      if (v < 35) dark++;
      if (v > 225) washed++;
    }
    const mean = sum / n;
    const pctDark = (dark / n) * 100;
    const pctWashed = (washed / n) * 100;
    const findPct = (p) => {
      const target = n * p;
      let acc = 0;
      for (let v = 0; v < 256; v++) {
        acc += hist[v];
        if (acc >= target) return v;
      }
      return 255;
    };
    const p05 = findPct(0.05);
    const p50 = findPct(0.5);
    const p95 = findPct(0.95);
    const range = p95 - p05;

    const flags = [];
    if (mean < 68 || pctDark > 45) flags.push('DARK_MUDDY');
    if (range < 95 || p05 > 135) flags.push('LOW_CONTRAST_FAINT');
    if (Math.max(meta.width || 0, meta.height || 0) < 600) flags.push('LOW_RES');

    const row = {
      role: String(im.role || '').slice(0, 42),
      ap,
      flags,
      dims: `${meta.width}×${meta.height}`,
      mean: Math.round(mean),
      p05,
      p50,
      p95,
      range,
      pctDark: Number(pctDark.toFixed(1)),
      pctWashed: Number(pctWashed.toFixed(1)),
    };
    rows.push(row);
    if (flags.length) flagged.push(row);
  }

  grandChecked += rows.length;
  grandFlagged += flagged.length;
  console.log(`${flagged.length === 0 ? '✅' : '⚠️'} ${b.unitId.padEnd(22)} raster=${String(rows.length).padStart(2)} | flagged=${flagged.length} | missing=${missing}`);
  for (const f of flagged) {
    console.log(`   → [${f.flags.join(', ')}] ${f.ap} (${f.dims}, mean=${f.mean}, p05=${f.p05}, p95=${f.p95}, range=${f.range}, dark=${f.pctDark}%)`);
  }

  outLines.push(`## ${b.label} — ${rows.length} raster assets · ${flagged.length} flagged · ${missing} missing`, '');
  if (flagged.length === 0) {
    outLines.push('- ✅ Zero dark/muddy, faint, or low-res raster plates detected.', '');
  } else {
    outLines.push('| Flags | Role | Asset | Dims | Mean | p05–p95 (Range) | Dark `<35` | Washed `>225` |');
    outLines.push('| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |');
    for (const f of flagged) {
      outLines.push(`| \`${f.flags.join(', ')}\` | ${f.role} | \`${f.ap}\` | ${f.dims} | ${f.mean} | ${f.p05}–${f.p95} (${f.range}) | ${f.pctDark}% | ${f.pctWashed}% |`);
    }
    outLines.push('');
  }
}

outLines.push('---', `**Grand Total:** ${grandChecked} unique raster checks across 5 books · **${grandFlagged} flagged** (note: archival dark portraits on black studio backdrops naturally trigger \`DARK_MUDDY\` — judge visually on proof copies).`);
const outPath = path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'kdp_print_contrast_audit_wave5.md');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, outLines.join('\n') + '\n', 'utf8');
console.log(`\nReport written -> ${outPath}`);
