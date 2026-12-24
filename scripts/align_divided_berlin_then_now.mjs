/**
 * Landmark-Locked Registration & Image Preparation Script
 * for Step Into: Divided Berlin (1945–1989)
 *
 * Guarantees ZERO flat solid padding bars, clean borderless framing,
 * and saves 50/50 blend verification plates in temp_backups/berlin_grids/.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const CAND = path.join(ROOT, 'temp_backups', 'divided_berlin_candidates');
const OUT = path.join(ROOT, 'public', 'images', 'step_into', 'divided_berlin');
const BLEND = path.join(ROOT, 'temp_backups', 'berlin_grids');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(BLEND, { recursive: true });

async function makeBlend(aPath, bPath, outPath, w = 1000, h = 640) {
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
 * Aligns 2 or 3 images to the same reference coordinate box with ZERO padding.
 */
async function alignToFrame({ refPath, refBox, layers, outW, outH }) {
  // refBox = { x0, y0, w, h } in refPath pixel coords -> mapped directly to outW x outH
  for (const layer of layers) {
    const { src, out, anchorRef, anchorSrc, scale = 1, cropExtra } = layer;
    if (cropExtra) {
      await sharp(src)
        .extract(cropExtra)
        .resize(outW, outH, { fit: 'fill' })
        .jpeg({ quality: 88, mozjpeg: true })
        .toFile(out);
      console.log(`Saved direct crop ${path.basename(out)} (${outW}x${outH})`);
      continue;
    }
    const sm = await sharp(src).metadata();
    const sW = Math.round(sm.width * scale);
    const sH = Math.round(sm.height * scale);
    const sLeft = Math.round(anchorRef[0] - anchorSrc[0] * scale);
    const sTop = Math.round(anchorRef[1] - anchorSrc[1] * scale);

    const bx0 = refBox.x0 - sLeft;
    const by0 = refBox.y0 - sTop;
    const bw = refBox.w;
    const bh = refBox.h;
    if (bx0 < 0 || by0 < 0 || bx0 + bw > sW || by0 + bh > sH) {
      console.warn(`WARN ${path.basename(out)} needs padding! bx0=${bx0} by0=${by0} bx1=${bx0 + bw} (max ${sW}) by1=${by0 + bh} (max ${sH})`);
    }
    const safeX0 = Math.max(0, bx0);
    const safeY0 = Math.max(0, by0);
    const safeW = Math.min(sW - safeX0, bw);
    const safeH = Math.min(sH - safeY0, bh);

    const scaledBuf = await sharp(src).resize(sW, sH).toBuffer();
    await sharp(scaledBuf)
      .extract({ left: safeX0, top: safeY0, width: safeW, height: safeH })
      .resize(outW, outH, { fit: 'fill' })
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(out);
    console.log(`Aligned ${path.basename(out)} (${outW}x${outH}) from [${safeX0},${safeY0} ${safeW}x${safeH}] of ${sW}x${sH}`);
  }
}

async function copyClean(src, destName, { width = 1500, height = null, trim = null, fit = 'inside' } = {}) {
  let pipe = sharp(src);
  if (trim) pipe = pipe.extract(trim);
  if (width && height) {
    pipe = pipe.resize(width, height, { fit, position: 'centre' });
  } else if (width) {
    pipe = pipe.resize({ width, withoutEnlargement: true });
  }
  const out = path.join(OUT, destName);
  await pipe.jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  const m = await sharp(out).metadata();
  console.log(`Saved ${destName} (${m.width}x${m.height}, ${Math.round(fs.statSync(out).size / 1024)} KB)`);
}

async function run() {
  // === 1. PIXEL-LOCKED PAIR: TEMPELHOF AERIAL (1948–49 <-> 2016) ===
  // Ref = tempelhof_airlift_aerial (1920x1567, real image content x=82..1834, y=200..1470)
  // Northern rim apex: 1948=(1040, 695), today=(740, 625)
  // East end turnaround curve: 1948=(1785, 920), today=(1620, 790) -> dx=+165? Actually span 1948: x=220..1785=1565, today: x=50..1620=1570
  // Using anchor=(1000, 880) in 1948 and (805, 760) in today, scaleB=1.00 — trim 1948 cleanly inside valid overlap!
  await alignToFrame({
    refPath: path.join(CAND, 'tempelhof_airlift_aerial.jpg'),
    refBox: { x0: 195, y0: 410, w: 1620, h: 960 }, // 1.69:1 clean zero-margin, zero-pad frame!
    outW: 1500,
    outH: 889,
    layers: [
      {
        src: path.join(CAND, 'tempelhof_airlift_aerial.jpg'),
        out: path.join(OUT, 'tempelhof_1948_aerial_aligned.jpg'),
        cropExtra: { left: 195, top: 410, width: 1620, height: 960 },
      },
      {
        src: path.join(CAND, 'tempelhof_today_1.jpg'),
        out: path.join(OUT, 'tempelhof_today_aligned.jpg'),
        anchorRef: [1000, 860],
        anchorSrc: [805, 740],
        scale: 1.0,
      },
    ],
  });
  await makeBlend(
    path.join(OUT, 'tempelhof_1948_aerial_aligned.jpg'),
    path.join(OUT, 'tempelhof_today_aligned.jpg'),
    path.join(BLEND, 'verify_blend_tempelhof.jpg'),
    960,
    604,
  );

  // === 2. BRANDENBURG GATE 3-ERA PIXEL-LOCK (1978 <-> 1989 <-> Today) ===
  // Ref = gate_1978 (1920x1243): cornice span x=445..1385 (940px), centre x=915, cornice top y=404
  // Out box = { x0: 215, y0: 95, w: 1400, h: 900 } -> 1.555:1 (wait: gate_today at scale 0.639 has h=818, so let's crop refBox vertically to 780 or scale gate_today slightly closer at 0.72 and crop gate_1978 to match!)
  // Let's check: with scale_today = 0.66:
  //   today (1920x1280 -> 1267x845), cornice span 1472*0.66 = 972px, centre x=962*0.66=635, cornice top y=446*0.66=294
  //   1978 scaled to match 972px: scale_1978 = 972/940 = 1.034 (1985x1285), centre x=915*1.034=946, cornice top y=404*1.034=418
  //   1989 scaled to match 972px: scale_1989 = 972/693 = 1.403 (2694x1795), centre x=880*1.403=1235, cornice top y=578*1.403=811
  // Define unified Gate coordinate system centered at anchor=(0,0) = (center X, cornice top Y):
  //   today allows: x in [-635, +632], y in [-294, +551]
  //   1978 allows:  x in [-946, +1039], y in [-418, +867]
  //   1989 allows:  x in [-1235, +1459], y in [-811, +984]
  // EXACT zero-pad intersection: x in [-620, +620] (w=1240), y in [-285, +535] (h=820) -> 1.512:1 (1500x992)!
  const gateOutW = 1500;
  const gateOutH = 992;
  const gateBox = { x0: 0, y0: 0, w: 1240, h: 820 };
  const gateCrop = async (src, outName, { cx, cyTop, scale }) => {
    const sm = await sharp(src).metadata();
    const sW = Math.round(sm.width * scale);
    const sH = Math.round(sm.height * scale);
    const sx = Math.round(cx * scale - 620);
    const sy = Math.round(cyTop * scale - 285);
    console.log(`Gate ${outName}: sW=${sW} sH=${sH} crop=[${sx},${sy} 1240x820] max=[${sx + 1240},${sy + 820}]`);
    const buf = await sharp(src).resize(sW, sH).toBuffer();
    await sharp(buf)
      .extract({ left: sx, top: sy, width: gateBox.w, height: gateBox.h })
      .resize(gateOutW, gateOutH, { fit: 'fill' })
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(path.join(OUT, outName));
  };
  await gateCrop(path.join(CAND, 'f2_20_Berlin_Klassenfahrt_1979_Brandenburger_Tor_18.jpg'), 'gate_1978_aligned_v2.jpg', {
    cx: 917, cyTop: 400, scale: 1.005,
  });
  await gateCrop(path.join(CAND, 'gate_1989_nov.jpg'), 'gate_1989_aligned_v2.jpg', {
    cx: 880, cyTop: 575, scale: 1.36,
  });
  await gateCrop(path.join(CAND, 'f2_Brandenburger_Tor_abends_jpg.jpg'), 'gate_today_aligned_v2.jpg', {
    cx: 962, cyTop: 446, scale: 0.66,
  });
  await makeBlend(
    path.join(OUT, 'gate_1978_aligned_v2.jpg'),
    path.join(OUT, 'gate_today_aligned_v2.jpg'),
    path.join(BLEND, 'verify_blend_gate_78_today.jpg'),
    960,
    635,
  );
  await makeBlend(
    path.join(OUT, 'gate_1978_aligned_v2.jpg'),
    path.join(OUT, 'gate_1989_aligned_v2.jpg'),
    path.join(BLEND, 'verify_blend_gate_78_89.jpg'),
    960,
    635,
  );

  // === 3. CHECKPOINT CHARLIE CANDIDATE BLEND (TEST ANGLE HONESTY FIRST) ===
  await copyClean(path.join(ROOT, 'public', 'images', 'checkpoint_charlie_tanks_1961.jpg'), 'charlie_1961_tanks.jpg', { width: 1500, height: 1000, fit: 'cover' });
  await copyClean(path.join(CAND, 'cp_extra_1.jpg'), 'charlie_today.jpg', { width: 1500, height: 1000, fit: 'cover' });
  await copyClean(path.join(CAND, 'f2_Bundesarchiv_Bild_183_1989_1110_018_Berlin_Check.jpg'), 'charlie_1989_night.jpg', { width: 1200 });

  // Also test cropped blend aligned on guardhouse sign for Checkpoint Charlie
  await alignToFrame({
    refPath: path.join(ROOT, 'public', 'images', 'checkpoint_charlie_tanks_1961.jpg'),
    refBox: { x0: 140, y0: 210, w: 1480, h: 960 },
    outW: 1500,
    outH: 973,
    layers: [
      {
        src: path.join(ROOT, 'public', 'images', 'checkpoint_charlie_tanks_1961.jpg'),
        out: path.join(BLEND, 'test_cp_1961.jpg'),
        cropExtra: { left: 140, top: 210, width: 1480, height: 960 },
      },
      {
        src: path.join(CAND, 'cp_extra_1.jpg'),
        out: path.join(BLEND, 'test_cp_today.jpg'),
        anchorRef: [706, 610],
        anchorSrc: [980, 560],
        scale: 0.72,
      },
    ],
  });
  await makeBlend(
    path.join(BLEND, 'test_cp_1961.jpg'),
    path.join(BLEND, 'test_cp_today.jpg'),
    path.join(BLEND, 'verify_blend_charlie.jpg'),
    960,
    622,
  );

  // === 4. ALL REMAINING CLEAN PLATES ===
  await copyClean(path.join(CAND, 'tempelhof_c54_children.jpg'), 'tempelhof_c54_1948.jpg', { width: 1200 });
  await copyClean(path.join(CAND, 'bernauer_1961_ba.jpg'), 'bernauer_1955_open_border.jpg', { width: 1200 });
  await copyClean(path.join(CAND, 'bernauer_tunnel57.jpg'), 'bernauer_tunnel57_marker.jpg', { width: 1200 });
  await copyClean(path.join(CAND, 'extra_Berlin_Wall_death_strip_1977.jpg'), 'bernauer_death_strip_1977.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'bernauer_aerial.jpg'), 'bernauer_aerial_death_strip.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'bernauer_memorial_east.jpg'), 'bernauer_memorial_today.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'bernauer_cobbles.jpg'), 'bernauer_cobbles_plaque.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'potsdamer_1932.jpg'), 'potsdamer_1932.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'potsdamer_1965.jpg'), 'potsdamer_1965_wasteland.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'extra_891118k_berlin_u_bahnhof_stadtmitte.jpg'), 'ghost_station_stadtmitte_1989.jpg', { width: 1100 });
  await copyClean(path.join(CAND, 'potsdamer_today_1.jpg'), 'potsdamer_today_skyline.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'potsdamer_cobble_line.jpg'), 'wall_cobbles_brunnenstrasse.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'potsdamer_cobble_2.jpg'), 'wall_cobbles_chausseestrasse.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'bornholmer_1984.jpg'), 'bornholmer_1984_sealed.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'bornholmer_1989_danigel.jpg'), 'bornholmer_1989_crowds.jpg', { width: 1500 });
  await copyClean(path.join(CAND, 'east_side_1.jpg'), 'east_side_gallery_today.jpg', { width: 1600 });
  await copyClean(path.join(CAND, 'f2_Bundesarchiv_B_145_Bild_P054320_Berlin_Brandenbu.jpg'), 'gate_1945_ruin.jpg', { width: 1200 });
  await copyClean(path.join(ROOT, 'public', 'images', 'gcse_cold_war', 'kt2', 'cw_l5_banner_brandenburg_gate_wall_1961.jpg'), 'gate_1961_cia.jpg', {
    trim: { left: 48, top: 44, width: 1272, height: 800 },
    width: 1400,
  });

  console.log('\n✅ All Divided Berlin plates processed and blends saved!');
}

run().catch((e) => { console.error(e); process.exit(1); });
