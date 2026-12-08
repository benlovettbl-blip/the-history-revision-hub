#!/usr/bin/env node
/**
 * scripts/audit_card_image_ratios.cjs
 *
 * Flags any homepage lesson card image in `src/data/iconic_lesson_visuals.js` whose
 * natural aspect ratio (`width / height`) is < 1.15 (portrait or square) unless
 * `cardFit: 'contain'` is explicitly configured so portraits never get head-cropped
 * inside wide `object-fit: cover` card banners.
 *
 * Usage:
 *   node scripts/audit_card_image_ratios.cjs [unit_id] [--strict]
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const VISUALS_PATH = path.join(ROOT, 'src', 'data', 'iconic_lesson_visuals.js');
const PUBLIC_DIR = path.join(ROOT, 'public');

function getImageDims(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  // PNG
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  // JPEG
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      const len = buf.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
  }
  // WebP (VP8 / VP8L / VP8X)
  if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { w, h };
    }
    if (chunk === 'VP8L') {
      const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
      const w = 1 + (b0 | ((b1 & 0x3f) << 8));
      const h = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
      return { w, h };
    }
    if (chunk === 'VP8 ') {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { w, h };
    }
  }
  return null;
}

function loadVisuals() {
  const code = fs
    .readFileSync(VISUALS_PATH, 'utf8')
    .replace(/export\s+const\s+ICONIC_LESSON_VISUALS/, 'const ICONIC_LESSON_VISUALS')
    .replace(/export\s+function[\s\S]*$/m, '');
  return new Function(`${code}; return ICONIC_LESSON_VISUALS;`)();
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const unitArg = args.find((a) => !a.startsWith('--'));
  const visuals = loadVisuals();

  const unitIds = unitArg ? [unitArg].filter((u) => visuals[u]) : Object.keys(visuals);
  if (unitArg && unitIds.length === 0) {
    console.log(`ℹ️ No ICONIC_LESSON_VISUALS entry for "${unitArg}".`);
    process.exit(0);
  }

  let flagged = 0;
  for (const uid of unitIds) {
    const bad = [];
    for (const [lid, cfg] of Object.entries(visuals[uid] || {})) {
      if (!cfg || !cfg.cardImage || cfg.cardFit === 'contain') continue;
      const abs = path.join(PUBLIC_DIR, cfg.cardImage.replace(/^\//, ''));
      const dims = getImageDims(abs);
      if (!dims) {
        bad.push(`${lid}: missing/unreadable (${cfg.cardImage})`);
        continue;
      }
      const ratio = dims.w / dims.h;
      if (ratio < 1.15) {
        bad.push(`${lid}: ${dims.w}x${dims.h} (ratio ${ratio.toFixed(2)} < 1.15) -> ${cfg.cardImage}`);
      }
    }
    flagged += bad.length;
    if (bad.length === 0) {
      console.log(`✅ ${uid} — 0 cropped portrait/square cardImages`);
    } else {
      console.log(`⚠️  ${uid} — ${bad.length} portrait/square cardImage(s) in cover slot:`);
      bad.forEach((b) => console.log(`   - ${b}`));
    }
  }

  if (strict && flagged > 0) {
    console.error(`\n❌ Card Image Ratio Gate FAILED (${flagged} cropped portrait/square cardImage(s)).`);
    process.exit(1);
  }
}

main();
