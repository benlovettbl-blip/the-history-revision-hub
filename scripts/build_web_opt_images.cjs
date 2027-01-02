#!/usr/bin/env node
/**
 * Build Web-Optimized WebP Variants for Oversized (>400 KB) Hero/Banner/Spotlight Images
 * (`scripts/build_web_opt_images.cjs`)
 *
 * Preserves 100% of untouched high-resolution original `.jpg`/`.png` assets in `public/`
 * for print PDF compilers, `verify_images.cjs`, and `master_rights_database.json`, while
 * generating crisp WebP variants under `public/images/web_opt/` + manifest
 * `src/data/web_opt_images_manifest.js` consumed automatically by `getAssetUrl()` in browsers.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const OUT_DIR = path.join(PUBLIC_DIR, 'images', 'web_opt');
const MANIFEST_OUT = path.join(ROOT_DIR, 'src', 'data', 'web_opt_images_manifest.js');

const SIZE_THRESHOLD_BYTES = 400 * 1024; // 400 KB

// Explicitly include key traced lesson/hub/home plates that exceed 350 KB
const EXTRA_TRACED_IMAGES = [
  '/images/weimar_abdication_decree_1918.jpg',
  '/images/weimar_nazi_germany/kt1/wng_l01_b1_wilhelm_ii_eijsden_exile_1918.jpg',
  '/images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg',
  '/images/weimar_spartacist_barricades_rolls_1919.jpg',
  '/images/weimar_scheidemann_proclamation_1918.jpg',
  '/images/weimar_assembly_1919.jpg',
  '/images/med_stage_medieval_leper_bell.jpg',
  '/images/medieval_church_interior.jpg',
  '/images/med_banner_kt1_1_supernatural_belief.jpg',
  '/units/ks2_ancient_egypt/assets/nile_black_red_land_luxor.jpg',
  '/units/ks2_ancient_egypt/assets/sennedjem_fields_colour_met.jpg',
  '/units/ks2_ancient_egypt/assets/sumer_clay_cuneiform_tablet.jpg',
  '/units/ks2_ancient_egypt/assets/nile_delta_satellite_space.jpg',
];

function normalizePublicPath(raw, uid = '') {
  if (!raw || typeof raw !== 'string') return '';
  let clean = raw.trim().split('?')[0].split('#')[0];
  if (!clean || /^https?:\/\//i.test(clean) || !/\.(jpg|jpeg|png)$/i.test(clean)) return '';
  if (!clean.startsWith('/')) {
    if (clean.startsWith('images/') || clean.startsWith('units/') || clean.startsWith('assets/')) {
      clean = '/' + clean;
    } else if (uid) {
      clean = `/units/${uid}/${clean}`;
    } else {
      clean = '/' + clean;
    }
  }
  return clean;
}

async function main() {
  const candidates = new Map(); // publicPath -> { maxWidth }

  const register = (raw, uid = '', maxWidth = 1400, force = false) => {
    const pubPath = normalizePublicPath(raw, uid);
    if (!pubPath) return;
    const diskPath = path.join(PUBLIC_DIR, pubPath.replace(/^\/+/, ''));
    if (!fs.existsSync(diskPath) || !fs.statSync(diskPath).isFile()) return;
    const sz = fs.statSync(diskPath).size;
    if (!force && sz < SIZE_THRESHOLD_BYTES) return;
    if (!candidates.has(pubPath)) {
      candidates.set(pubPath, { diskPath, origBytes: sz, maxWidth });
    }
  };

  // 1. Scan lesson heroes, banners, and unit covers across data/*.json
  if (fs.existsSync(DATA_DIR)) {
    for (const file of fs.readdirSync(DATA_DIR)) {
      if (!file.endsWith('.json')) continue;
      const uid = file.replace(/\.json$/, '');
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
        const u = raw.data || raw;
        register(u.cover_image, uid, 1400);
        register(u.homepage_background, uid, 1400);
        for (const l of u.lessons || u.subtopics || []) {
          const hero =
            l.hero_image ||
            l.card_image ||
            (typeof l.banner === 'string' ? l.banner : l.banner?.image);
          if (hero) register(hero, uid, 1400);
        }
      } catch (_) {}
    }
  }

  // 2. Scan Museum Spotlight hero images (> 400 KB) so Home never downloads 2 MB JPEGs
  try {
    const spotMod = await import(
      pathToFileURL(path.join(ROOT_DIR, 'src', 'data', 'museum_v2', 'spotlight_meta.js')).href
    );
    for (const unit of spotMod.MUSEUM_SPOTLIGHT_UNITS || []) {
      for (const ex of unit.exhibits || []) {
        if (ex.image) register(ex.image, unit.unitId, 1100);
      }
    }
  } catch (err) {
    console.warn('⚠️  Could not scan spotlight_meta.js:', err.message);
  }

  // 3. Register explicit traced heavy lesson/hub images (tighter box for plates & banners)
  for (const p of EXTRA_TRACED_IMAGES) {
    const isBanner = /banner|assembly|nile_black_red_land|nile_delta/i.test(p);
    register(p, '', isBanner ? 1100 : 900, true);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const forceRebuild = process.argv.includes('--force');

  const mapping = {};
  const keepFiles = new Set();
  let totalOrig = 0;
  let totalWebp = 0;
  let generated = 0;
  let skipped = 0;

  for (const [pubPath, info] of [...candidates.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const hash8 = crypto.createHash('sha1').update(pubPath).digest('hex').slice(0, 8);
    const baseClean = path
      .basename(pubPath, path.extname(pubPath))
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 48);
    const outName = `${baseClean}_${hash8}.webp`;
    const outDisk = path.join(OUT_DIR, outName);
    const outPub = `/images/web_opt/${outName}`;

    try {
      let needBuild = true;
      if (!forceRebuild && fs.existsSync(outDisk)) {
        const srcMtime = fs.statSync(info.diskPath).mtimeMs;
        const dstMtime = fs.statSync(outDisk).mtimeMs;
        if (dstMtime >= srcMtime) needBuild = false;
      }
      if (needBuild) {
        const maxDim = Math.min(info.maxWidth, 1100);
        await sharp(info.diskPath)
          .rotate()
          .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 72, effort: 5 })
          .toFile(outDisk);
        generated++;
      } else {
        skipped++;
      }
      const webpSz = fs.statSync(outDisk).size;
      // Only map if WebP actually saves at least 20%
      if (webpSz < info.origBytes * 0.8) {
        mapping[pubPath] = outPub;
        keepFiles.add(outName);
        totalOrig += info.origBytes;
        totalWebp += webpSz;
      } else if (fs.existsSync(outDisk)) {
        fs.unlinkSync(outDisk);
      }
    } catch (err) {
      console.warn(`⚠️  WebP failed for ${pubPath}: ${err.message}`);
    }
  }

  // Clean stale files in web_opt
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith('.webp') && !keepFiles.has(f)) {
      fs.unlinkSync(path.join(OUT_DIR, f));
    }
  }

  const manifestSrc = `/**
 * Auto-generated by scripts/build_web_opt_images.cjs — do not edit by hand.
 * Maps oversized (>400 KB) lesson hero/banner & museum spotlight JPEGs/PNGs
 * to crisp browser-only WebP variants while preserving untouched print originals.
 */
export const WEB_OPT_IMAGE_MAP = ${JSON.stringify(mapping, null, 2)};
`;
  fs.writeFileSync(MANIFEST_OUT, manifestSrc, 'utf8');

  const count = Object.keys(mapping).length;
  console.log(
    `✅ Web-opt WebP variants ready: ${count} images (${generated} built, ${skipped} cached) — ${(totalOrig / 1024 / 1024).toFixed(1)} MB → ${(totalWebp / 1024 / 1024).toFixed(1)} MB (-${Math.round((1 - totalWebp / Math.max(1, totalOrig)) * 100)}%).`,
  );
}

main().catch((err) => {
  console.error('❌ build_web_opt_images.cjs failed:', err);
  process.exit(1);
});
