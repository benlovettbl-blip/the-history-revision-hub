/**
 * scripts/align_london_1666_then_now.mjs
 *
 * Landmark-Locked Zero-Pad Then & Now Registration for `Step Into: 1666 London`
 * Guarantees ZERO flat solid padding bars by extracting the exact valid intersection rectangle.
 *
 * Modes:
 *   node scripts/align_london_1666_then_now.mjs --grids [stPaulsTodayPath]
 *   node scripts/align_london_1666_then_now.mjs   (runs final zero-pad alignment + blend proofs + 3-panel strips)
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'london_1666');
const WORK_DIR = path.join(ROOT, 'temp_backups', 'london_1666_align');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(WORK_DIR, { recursive: true });

async function makeGrid(inPath, outPath) {
  const meta = await sharp(inPath).metadata();
  const w = meta.width;
  const h = meta.height;
  const lines = [];
  for (let x = 0; x <= w; x += 100) {
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="rgba(255,40,40,0.62)" stroke-width="${x % 200 === 0 ? 2 : 1}"/>`);
    if (x > 0 && x < w) {
      lines.push(`<rect x="${x + 2}" y="4" width="38" height="18" fill="rgba(0,0,0,0.68)" rx="3"/>`);
      lines.push(`<text x="${x + 5}" y="17" fill="#fff" font-family="Arial" font-size="12" font-weight="700">${x}</text>`);
    }
  }
  for (let y = 0; y <= h; y += 100) {
    lines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="rgba(40,220,255,0.62)" stroke-width="${y % 200 === 0 ? 2 : 1}"/>`);
    if (y > 0 && y < h) {
      lines.push(`<rect x="4" y="${y + 2}" width="38" height="18" fill="rgba(0,0,0,0.68)" rx="3"/>`);
      lines.push(`<text x="7" y="${y + 15}" fill="#7ff" font-family="Arial" font-size="12" font-weight="700">${y}</text>`);
    }
  }
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${lines.join('')}</svg>`);
  await sharp(inPath).composite([{ input: svg, top: 0, left: 0 }]).jpeg({ quality: 86 }).toFile(outPath);
  console.log(`Grid ${path.basename(outPath)} (${w}x${h})`);
}

async function makeBlend(aPath, bPath, outPath, w, h) {
  const a = await sharp(aPath).resize(w, h).ensureAlpha().raw().toBuffer();
  const b = await sharp(bPath).resize(w, h).ensureAlpha().raw().toBuffer();
  const out = Buffer.alloc(a.length);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = Math.round(a[i] * 0.5 + b[i] * 0.5);
    out[i + 1] = Math.round(a[i + 1] * 0.5 + b[i + 1] * 0.5);
    out[i + 2] = Math.round(a[i + 2] * 0.5 + b[i + 2] * 0.5);
    out[i + 3] = 255;
  }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).jpeg({ quality: 88 }).toFile(outPath);
}

async function makeThreePanelStrip(aPath, blendPath, bPath, outPath, labels) {
  const pW = 540;
  const metaA = await sharp(aPath).metadata();
  const pH = Math.round(pW * (metaA.height / metaA.width));
  const gap = 16;
  const pad = 20;
  const headerH = 44;
  const totalW = pad * 2 + pW * 3 + gap * 2;
  const totalH = pad + headerH + pH + pad;

  const bufA = await sharp(aPath).resize(pW, pH, { fit: 'fill' }).png().toBuffer();
  const bufM = await sharp(blendPath).resize(pW, pH, { fit: 'fill' }).png().toBuffer();
  const bufB = await sharp(bPath).resize(pW, pH, { fit: 'fill' }).png().toBuffer();

  const svgOverlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}">
      <rect width="${totalW}" height="${totalH}" fill="#fdf8ee"/>
      <text x="${pad + pW / 2}" y="38" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#7c2d12">${labels[0]}</text>
      <text x="${pad + pW + gap + pW / 2}" y="38" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#b45309">${labels[1]}</text>
      <text x="${pad + (pW + gap) * 2 + pW / 2}" y="38" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#0f766e">${labels[2]}</text>
    </svg>`,
  );

  await sharp(svgOverlay)
    .composite([
      { input: bufA, left: pad, top: pad + headerH },
      { input: bufM, left: pad + pW + gap, top: pad + headerH },
      { input: bufB, left: pad + (pW + gap) * 2, top: pad + headerH },
    ])
    .png()
    .toFile(outPath);
  console.log(`Strip ${path.basename(outPath)} (${totalW}x${totalH})`);
}

async function alignPairZeroPad({ aPath, bPath, aOut, bOut, blendOut, stripOut, labels, aAnchor, bAnchor, scaleB, extraTrim = {}, outW = null, outH = null }) {
  const am = await sharp(aPath).metadata();
  const bm = await sharp(bPath).metadata();

  const bScaledW = Math.round(bm.width * scaleB);
  const bScaledH = Math.round(bm.height * scaleB);
  const bLeft = Math.round(aAnchor[0] - bAnchor[0] * scaleB);
  const bTop = Math.round(aAnchor[1] - bAnchor[1] * scaleB);

  const x0 = Math.max(0, bLeft) + (extraTrim.left || 0);
  const y0 = Math.max(0, bTop) + (extraTrim.top || 0);
  const x1 = Math.min(am.width, bLeft + bScaledW) - (extraTrim.right || 0);
  const y1 = Math.min(am.height, bTop + bScaledH) - (extraTrim.bottom || 0);

  const w = Math.floor(x1 - x0);
  const h = Math.floor(y1 - y0);
  if (w < 200 || h < 200) throw new Error(`Intersection too small for ${aOut}: ${w}x${h}`);

  const finalW = outW || w;
  const finalH = outH || h;

  await sharp(aPath)
    .extract({ left: x0, top: y0, width: w, height: h })
    .resize(finalW, finalH, { fit: 'fill' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(aOut);

  const bResized = await sharp(bPath).resize(bScaledW, bScaledH).toBuffer();
  await sharp(bResized)
    .extract({ left: x0 - bLeft, top: y0 - bTop, width: w, height: h })
    .resize(finalW, finalH, { fit: 'fill' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(bOut);

  const bW = Math.min(1000, finalW);
  const bH = Math.round(finalH * (bW / finalW));
  await makeBlend(aOut, bOut, blendOut, bW, bH);
  if (stripOut) {
    await makeThreePanelStrip(aOut, blendOut, bOut, stripOut, labels);
  }
  console.log(`Zero-pad locked ${path.basename(aOut)} <-> ${path.basename(bOut)}: overlap=${w}x${h} -> ${finalW}x${finalH} (scaleB=${scaleB.toFixed(3)}, shift=[${bLeft},${bTop}])`);
}

async function run() {
  if (process.argv.includes('--grids')) {
    await makeGrid(path.join(ROOT, 'public/units/ks1_great_fire_of_london/assets/old_london_bridge_1600s.jpg'), path.join(WORK_DIR, 'grid_bridge_1666.jpg'));
    await makeGrid(path.join(ROOT, 'public/images/step_into/london_1666/london_bridge_today.jpg'), path.join(WORK_DIR, 'grid_bridge_today.jpg'));
    await makeGrid(path.join(ROOT, 'public/units/ks1_great_fire_of_london/assets/hollar_burning_old_st_pauls_ycba.jpg'), path.join(WORK_DIR, 'grid_st_pauls_1666.jpg'));
    const extra = process.argv.find((a) => !a.startsWith('-') && /\.(jpg|jpeg|png)$/i.test(a));
    if (extra && fs.existsSync(extra)) {
      await makeGrid(extra, path.join(WORK_DIR, 'grid_st_pauls_today.jpg'));
    }
    return;
  }

  // Calibration placeholders — updated after reading grid PNGs Eyes-First!
  const CFG = JSON.parse(fs.readFileSync(path.join(WORK_DIR, 'alignment_config.json'), 'utf8'));

  await alignPairZeroPad({
    aPath: path.join(ROOT, 'public/units/ks1_great_fire_of_london/assets/old_london_bridge_1600s.jpg'),
    bPath: path.join(ROOT, 'public/images/step_into/london_1666/london_bridge_today.jpg'),
    aOut: path.join(OUT_DIR, 'london_bridge_1666_aligned.jpg'),
    bOut: path.join(OUT_DIR, 'london_bridge_today_aligned.jpg'),
    blendOut: path.join(WORK_DIR, 'verify_blend_london_bridge.jpg'),
    stripOut: path.join(WORK_DIR, 'morph_strip_london_bridge.png'),
    labels: ['Old London Bridge (c. 1650)', '50% Landmark Morph', 'London Bridge Today'],
    ...CFG.london_bridge,
  });

  await alignPairZeroPad({
    aPath: path.join(ROOT, 'public/units/ks1_great_fire_of_london/assets/hollar_burning_old_st_pauls_ycba.jpg'),
    bPath: path.resolve(ROOT, CFG.st_pauls.bSource),
    aOut: path.join(OUT_DIR, 'st_pauls_1666_aligned.jpg'),
    bOut: path.join(OUT_DIR, 'st_pauls_today_aligned.jpg'),
    blendOut: path.join(WORK_DIR, 'verify_blend_st_pauls.jpg'),
    stripOut: path.join(WORK_DIR, 'morph_strip_st_pauls.png'),
    labels: ["Old St Paul's (1666 Etching)", '50% Landmark Morph', "Wren's St Paul's Today"],
    aAnchor: CFG.st_pauls.aAnchor,
    bAnchor: CFG.st_pauls.bAnchor,
    scaleB: CFG.st_pauls.scaleB,
    extraTrim: CFG.st_pauls.extraTrim || {},
    outW: CFG.st_pauls.outW,
    outH: CFG.st_pauls.outH,
  });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
