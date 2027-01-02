/**
 * Landmark-Locked Then & Now Registration Script for Step Into: Ypres (v2.2)
 * Guarantees ZERO flat solid padding bars on every aligned plate by cropping
 * each pair to the exact valid intersection rectangle where both photos contain real pixels.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.join(process.cwd(), 'public', 'images', 'step_into', 'ypres');
const CAND = path.join(process.cwd(), 'temp_backups', 'ypres_candidates');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CAND, { recursive: true });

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
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).jpeg({ quality: 86 }).toFile(outPath);
}

/**
 * Scales image B uniformly by `scaleB` relative to image A's pixel space,
 * translates B so that point `bAnchor` lands directly on `aAnchor`,
 * computes the EXACT zero-padding overlapping rectangle, extracts it from both,
 * and saves both resized to `outW x outH` (or natural overlap aspect if omitted).
 */
async function alignPairZeroPad({ aPath, bPath, aOut, bOut, blendOut, aAnchor, bAnchor, scaleB, extraTrim = {}, outW = null, outH = null }) {
  const am = await sharp(aPath).metadata();
  const bm = await sharp(bPath).metadata();

  const bScaledW = Math.round(bm.width * scaleB);
  const bScaledH = Math.round(bm.height * scaleB);
  const bLeft = Math.round(aAnchor[0] - bAnchor[0] * scaleB);
  const bTop = Math.round(aAnchor[1] - bAnchor[1] * scaleB);

  // Intersection in A's coordinate frame
  let x0 = Math.max(0, bLeft) + (extraTrim.left || 0);
  let y0 = Math.max(0, bTop) + (extraTrim.top || 0);
  let x1 = Math.min(am.width, bLeft + bScaledW) - (extraTrim.right || 0);
  let y1 = Math.min(am.height, bTop + bScaledH) - (extraTrim.bottom || 0);

  const w = Math.floor(x1 - x0);
  const h = Math.floor(y1 - y0);
  if (w < 200 || h < 200) throw new Error(`Intersection too small for ${aOut}: ${w}x${h}`);

  const finalW = outW || w;
  const finalH = outH || h;

  // Extract from A
  await sharp(aPath)
    .extract({ left: x0, top: y0, width: w, height: h })
    .resize(finalW, finalH, { fit: 'fill' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(aOut);

  // Extract matching rectangle from scaled B
  const bResized = await sharp(bPath).resize(bScaledW, bScaledH).toBuffer();
  const bx0 = x0 - bLeft;
  const by0 = y0 - bTop;
  await sharp(bResized)
    .extract({ left: bx0, top: by0, width: w, height: h })
    .resize(finalW, finalH, { fit: 'fill' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(bOut);

  const bW = Math.min(1000, finalW);
  const bH = Math.round(finalH * (bW / finalW));
  await makeBlend(aOut, bOut, blendOut, bW, bH);
  console.log(`Zero-pad locked ${path.basename(aOut)} <-> ${path.basename(bOut)}: overlap=${w}x${h} -> ${finalW}x${finalH} (scaleB=${scaleB.toFixed(3)}, shift=[${bLeft},${bTop}])`);
}

async function run() {
  // 1. SITE 1: Cloth Hall (1914 <-> Today)
  // Verified from grids:
  //   1914  (1600x1100): belfry center x=426, base y=836, spire y=22 (height=814), Nieuwerck x=720
  //   today (1600x1100): belfry center x=448, base y=803, spire y=187 (height=616), Nieuwerck x=763
  //   True vertical belfry height ratio = 814 / 616 = 1.321 (camera focal/distance match!)
  await alignPairZeroPad({
    aPath: path.join(OUT, 'cloth_hall_1914_aligned.jpg'),
    bPath: path.join(OUT, 'cloth_hall_today.jpg'),
    aOut: path.join(OUT, 'cloth_hall_1914_v2_aligned.jpg'),
    bOut: path.join(OUT, 'cloth_hall_today_v2_aligned.jpg'),
    blendOut: path.join(CAND, 'verify_blend_cloth_hall.jpg'),
    aAnchor: [426, 836],
    bAnchor: [448, 803],
    scaleB: 1.24,
    extraTrim: { left: 10, right: 10, top: 8, bottom: 8 },
    outW: 1500,
    outH: 1000,
  });

  // Clean borderless crop of 1919 ruined belfry
  const m19 = await sharp(path.join(CAND, 'cand_cloth_1919_19893.jpg')).metadata();
  await sharp(path.join(CAND, 'cand_cloth_1919_19893.jpg'))
    .extract({ left: 32, top: 68, width: m19.width - 78, height: m19.height - 118 })
    .resize(1500, 1000, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(OUT, 'cloth_hall_1919_v2.jpg'));
  console.log('Saved cloth_hall_1919_v2.jpg (1500x1000)');

  // 2. SITE 2: Lille Gate / Vauban Ramparts (Sept 1917 AWM <-> Modern Rijselpoort)
  // Verified from grids:
  //   1917  (1400x969): right bastion left corner x=735, round tower outer edge x=1197, waterline y=368 (span=462)
  //   today (1920x1276): right bastion left corner x=653, round tower outer edge x=1238, waterline y=555 (span=585)
  //   Exact scale ratio = 462 / 585 = 0.7897
  await alignPairZeroPad({
    aPath: path.join(CAND, 'cand_lille_gate_awm_1917.jpg'),
    bPath: path.join(CAND, 'cand_lille_gate_today_1.jpg'),
    aOut: path.join(OUT, 'lille_gate_ramparts_1917_aligned.jpg'),
    bOut: path.join(OUT, 'lille_gate_ramparts_today_aligned.jpg'),
    blendOut: path.join(CAND, 'verify_blend_lille_gate.jpg'),
    aAnchor: [735, 368],
    bAnchor: [653, 555],
    scaleB: 0.79,
    extraTrim: { left: 10, right: 10, top: 8, bottom: 8 },
    outW: 1400,
    outH: 920,
  });

  // 3. SITE 6: Menin Gate (April 1919 Menin Road gap <-> Modern Menin Gate Arch)
  // Scale 1919 slightly UP around the ruined Cloth Hall belfry so BOTH frames are 100% real pixels,
  // with zero gray border bars and the Lion statue on top of Menin Gate intact!
  //   today (1600x1024): Cloth Hall belfry centerline x=840, belfry mid-height y=690
  //   1919  (1000x715):  Ruined Cloth Hall belfry centerline x=485, belfry base/horizon y=329
  await alignPairZeroPad({
    aPath: path.join(OUT, 'menin_gate_arch_today.jpg'),
    bPath: path.join(CAND, 'cand_menin_1919_a004618.jpg'),
    aOut: path.join(OUT, 'menin_gate_arch_today_aligned.jpg'),
    bOut: path.join(OUT, 'menin_gate_1919_gap_aligned.jpg'),
    blendOut: path.join(CAND, 'verify_blend_menin_gate.jpg'),
    aAnchor: [840, 680],
    bAnchor: [485, 329],
    scaleB: 2.08, // expands 1919 (1000x715 -> 2080x1487) so it fully covers today (1600x1024) with 0 padding!
    extraTrim: { left: 0, right: 0, top: 0, bottom: 0 },
    outW: 1500,
    outH: 960,
  });

  // 4. SITE 2B: Real Ridge Sightline Panorama (Kemmelberg summit looking out & down over the flat Ypres plain)
  const kmMeta = await sharp(path.join(CAND, 'cand_kemmel_sommet.jpg')).metadata();
  const cropW = Math.round(kmMeta.width * 0.84);
  const cropLeft = Math.round(kmMeta.width * 0.14);
  await sharp(path.join(CAND, 'cand_kemmel_sommet.jpg'))
    .extract({ left: cropLeft, top: 0, width: cropW, height: kmMeta.height })
    .resize(1600, 860, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.03, saturation: 1.08 })
    .sharpen({ sigma: 0.7 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(OUT, 'ypres_ridges_sightline_view.jpg'));
  console.log('Saved ypres_ridges_sightline_view.jpg (1600x860)');

  // 5. EPILOGUE: Flanders Red Poppies Sunset Peace Photo (watermark-free CC BY-SA 2.0)
  await sharp(path.join(CAND, 'cand_poppy_6.jpg'))
    .resize(1600, 960, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(OUT, 'ypres_flanders_poppies_peace.jpg'));
  console.log('Saved ypres_flanders_poppies_peace.jpg (1600x960)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
