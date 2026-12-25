#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'public', 'data', 'database_index.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'thumbs');

function resolveImageSource(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  const cleaned = rawPath.split(/[?#]/)[0].trim().replace(/^\/+/, '');
  if (!cleaned) return null;

  const candidates = [
    path.join(ROOT, 'public', cleaned),
    path.join(ROOT, cleaned),
    path.join(ROOT, 'public', 'units', cleaned.replace(/^units\//, '')),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

async function main() {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error(`Missing index file: ${INDEX_PATH}`);
  }
  const indexJson = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const entries = Array.isArray(indexJson)
    ? indexJson.map((entry) => {
        const d = entry?.data || entry || {};
        return [d.id, d];
      })
    : Object.entries(indexJson).map(([k, entry]) => {
        const d = entry?.data || entry || {};
        return [d.id || k, d];
      });

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const missingOnly = process.argv.includes('--missing-only');

  let totalBeforeBytes = 0;
  let totalAfterBytes = 0;
  let generated = 0;
  let skipped = 0;
  const missing = [];

  for (const [unitId, data] of entries) {
    if (!unitId) continue;
    const outPath = path.join(OUT_DIR, `${unitId}.webp`);
    if (missingOnly && fs.existsSync(outPath) && fs.statSync(outPath).size > 500) {
      skipped++;
      continue;
    }
    const rawImg = data.homepage_background || data.cover_image;
    if (!rawImg) {
      skipped++;
      continue;
    }

    const srcPath = resolveImageSource(rawImg);
    if (!srcPath) {
      missing.push({ unitId, rawImg });
      continue;
    }

    const beforeSize = fs.statSync(srcPath).size;
    await sharp(srcPath)
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(outPath);

    const afterSize = fs.statSync(outPath).size;
    totalBeforeBytes += beforeSize;
    totalAfterBytes += afterSize;
    generated++;
  }

  const kbBefore = (totalBeforeBytes / 1024).toFixed(1);
  const kbAfter = (totalAfterBytes / 1024).toFixed(1);
  const savingsPct = totalBeforeBytes > 0
    ? (((totalBeforeBytes - totalAfterBytes) / totalBeforeBytes) * 100).toFixed(1)
    : '0.0';

  console.log(
    `[thumbs] Generated ${generated} WebP thumbnails (${skipped} skipped, ${missing.length} missing).`,
  );
  console.log(
    `[thumbs] Total source size: ${kbBefore} KB -> WebP thumbs: ${kbAfter} KB (-${savingsPct}%)`,
  );
  if (missing.length > 0) {
    console.warn('[thumbs] Missing source files:', missing);
  }
}

main().catch((err) => {
  console.error('[thumbs] Failed:', err);
  process.exit(1);
});
