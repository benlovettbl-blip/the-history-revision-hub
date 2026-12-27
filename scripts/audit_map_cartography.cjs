#!/usr/bin/env node
'use strict';

/**
 * Permanent Site-Wide Map & Cartography Anti-Regression Gate
 *
 * Scans public/images/*\/atlas/*.svg, public/images/*\/maps/*.svg, and
 * public/images/unit_overtures/*map*.svg for:
 *   1. Banned / corrupted exam-board badge & title strings
 *   2. Unescaped XML '&' characters
 *   3. Stale "Natural Earth 1:50m" captions in upgraded Wave 4/5 regional Era Atlases
 *   4. Missing print-opacity rule (`opacity: 1 !important`) in Wave 4/5 Era Atlases
 *      (advisory for untouched legacy SVGs)
 *   5. Missing mobile `.webp` companion for every SVG in `src/data/mobile_webp_maps_manifest.js`
 *
 * Optional:
 *   node scripts/audit_map_cartography.cjs --puppeteer <path/to/map.svg>
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const IMG_ROOT = path.join(PUB, 'images');

const UPGRADED_UNITS = new Set([
  // Wave 4 (16 units)
  'cie_20c_core',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'igcse_edexcel_cold_war',
  'aqa_germany',
  'cie_germany',
  'igcse_edexcel_germany',
  'aqa_conflict_ww1',
  'aqa_conflict_asia',
  'cie_ww1',
  'igcse_edexcel_ww1',
  'cie_russia',
  'igcse_edexcel_ussr',
  'cie_usa',
  'igcse_edexcel_usa',
  'interwar_ww2',
  // Wave 5 (5 units)
  'henry_viii_ministers',
  'anglo_saxon_norman',
  'richard_and_john',
  'medieval_world_connected',
  'aqa_migration_empires',
]);

const BANNED_PATTERNS = [
  { re: /4HI1\s+4HI1/i, label: 'duplicate "4HI1 4HI1" badge typo' },
  { re: /OPT\s+6\/1B/i, label: 'clipped "OPT 6/1B" badge typo' },
  { re: /EDEXCEL\s+GCSE\s+OPTION\s+P4/i, label: 'wrong "EDEXCEL GCSE OPTION P4" badge' },
  { re: /From\s+Weimar\s+Germany\s+to\s+the\s+Weimar\s+Republic/i, label: 'duplicate Weimar title typo' },
  { re: /CAMBRIDGE\s+IGCSE\s+\(4HI1/i, label: 'mismatched "CAMBRIDGE IGCSE (4HI1" badge' },
  { re: /CIE\s+4HI1/i, label: 'mismatched "CIE 4HI1" badge' },
];

function collectMapSvgs() {
  const results = [];
  if (!fs.existsSync(IMG_ROOT)) return results;

  for (const unit of fs.readdirSync(IMG_ROOT)) {
    if (unit === 'unit_overtures') {
      const ovDir = path.join(IMG_ROOT, unit);
      if (fs.statSync(ovDir).isDirectory()) {
        for (const f of fs.readdirSync(ovDir)) {
          if (f.endsWith('.svg') && /map/i.test(f)) {
            results.push({ unit, abs: path.join(ovDir, f), upgraded: false });
          }
        }
      }
      continue;
    }
    const unitDir = path.join(IMG_ROOT, unit);
    if (!fs.statSync(unitDir).isDirectory()) continue;
    for (const sub of ['atlas', 'maps']) {
      const subDir = path.join(unitDir, sub);
      if (!fs.existsSync(subDir) || !fs.statSync(subDir).isDirectory()) continue;
      for (const f of fs.readdirSync(subDir)) {
        if (f.endsWith('.svg')) {
          results.push({ unit, abs: path.join(subDir, f), upgraded: UPGRADED_UNITS.has(unit) });
        }
      }
    }
  }
  return results;
}

async function runPuppeteerCheck(svgArg) {
  const abs = path.resolve(svgArg);
  if (!fs.existsSync(abs)) {
    console.error(`❌ SVG not found: ${abs}`);
    process.exit(1);
  }
  const { verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
  const svgTxt = fs.readFileSync(abs, 'utf8');
  const vb = svgTxt.match(/viewBox="\s*0\s+0\s+(\d+)\s+(\d+)\s*"/i);
  const width = vb ? Number(vb[1]) : 1400;
  const height = vb ? Number(vb[2]) : 840;
  await verifySvgBatch(
    [{ outSvg: abs, build: () => svgTxt }],
    { width, height, mapTop: 64, mapBot: height - 68, savePng: false }
  );
}

async function main() {
  const pupIdx = process.argv.indexOf('--puppeteer');
  if (pupIdx !== -1 && process.argv[pupIdx + 1]) {
    await runPuppeteerCheck(process.argv[pupIdx + 1]);
    return;
  }

  const svgs = collectMapSvgs();
  const hardErrors = [];
  const advisories = [];

  for (const { unit, abs, upgraded } of svgs) {
    const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
    const txt = fs.readFileSync(abs, 'utf8');

    for (const { re, label } of BANNED_PATTERNS) {
      if (re.test(txt)) {
        hardErrors.push(`[${rel}] Contains banned ${label}`);
      }
    }

    // Strip XML comments & CDATA blocks before checking for unescaped XML '&'
    const xmlContent = txt.replace(/<!--[\s\S]*?-->/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '');
    const rawAmp = xmlContent.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g);
    if (rawAmp) {
      hardErrors.push(`[${rel}] Contains ${rawAmp.length} unescaped XML '&' character(s)`);
    }

    if (upgraded && /Natural\s+Earth\s+1:50m/i.test(txt)) {
      hardErrors.push(`[${rel}] Upgraded Wave 4/5 atlas still references "Natural Earth 1:50m"`);
    }

    if (!/opacity:\s*1\s*!important/i.test(txt)) {
      if (upgraded) {
        hardErrors.push(`[${rel}] Missing print-opacity rule (opacity: 1 !important)`);
      } else {
        advisories.push(`[${rel}] Legacy map missing opacity: 1 !important`);
      }
    }
  }

  // Verify every SVG listed in mobile_webp_maps_manifest.js has a .webp companion on disk
  const manifestPath = path.join(ROOT, 'src', 'data', 'mobile_webp_maps_manifest.js');
  let manifestChecked = 0;
  if (fs.existsSync(manifestPath)) {
    const mTxt = fs.readFileSync(manifestPath, 'utf8');
    const entries = mTxt.match(/"\/images\/[^"]+\.svg"/g) || [];
    for (const raw of entries) {
      const relSvg = raw.slice(1, -1);
      const absWebp = path.join(PUB, relSvg.replace(/^\/+/, '').replace(/\.svg$/i, '.webp'));
      manifestChecked++;
      if (!fs.existsSync(absWebp)) {
        hardErrors.push(`[mobile_webp_maps_manifest] Missing .webp companion for ${relSvg}`);
      }
    }
  }

  console.log(`🗺️ Audited ${svgs.length} map SVG(s) + ${manifestChecked} mobile WebP manifest entries.`);
  if (advisories.length > 0) {
    console.log(`ℹ️ Legacy advisories: ${advisories.length} pre-Wave-4 map(s) without opacity: 1 !important.`);
  }
  if (hardErrors.length > 0) {
    console.error(`\n❌ ${hardErrors.length} cartography gate failure(s):`);
    hardErrors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log('✅ Map cartography & mobile WebP integrity gate PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
