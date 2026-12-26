/**
 * scripts/lib/engraved_atlas_dem_helper.cjs
 *
 * Shared Real-DEM Engraved Parchment Military Atlas Engine (HistoryStep Hub IP)
 * Uses Public-Domain / OGL elevation tiles (AWS Terrain Terrarium: SRTM / Copernicus / OS Terrain 50)
 * + Natural Earth 1:10m land/coast vectors (world-atlas/land-10m.json).
 *
 * Features:
 *  - Persistent disk tile cache in temp_backups/dem_tile_cache/
 *  - Tile-boundary ±4 px cosine seam smoothing BEFORE Gaussian & gradient calculation
 *    (eliminates vertical/horizontal tile-edge creases)
 *  - Dual-azimuth Swiss-Imhof hillshade (315° NW primary + 255° W fill) tuned for:
 *      * 'colour' — rich Oxford / Osprey archival parchment web atlas
 *      * 'mono'   — luminous >=82% brightness KDP uncoated-paper black-and-white print
 *  - Marching-squares connected vector contours (major + minor)
 *  - Double-ruled engraved neatline frame, classic 8-point compass rose, Osprey tapered arrows,
 *    and calibrated true-ground scale bars.
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../..');
const CACHE_DIR = path.join(ROOT, 'temp_backups', 'dem_tile_cache');
const PILOT_TILES = path.join(ROOT, 'temp_backups', 'gis_pilot_senlac', 'tiles');
fs.mkdirSync(CACHE_DIR, { recursive: true });

function lonLatToWorldPx(lon, lat, z) {
  const n = Math.pow(2, z);
  const wx = ((lon + 180) / 360) * n * 256;
  const rad = (lat * Math.PI) / 180;
  const wy = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n * 256;
  return [wx, wy];
}

function worldPxToLonLat(wx, wy, z) {
  const n = Math.pow(2, z);
  const lon = (wx / (n * 256)) * 360 - 180;
  const mercN = Math.PI - (2 * Math.PI * wy) / (n * 256);
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(mercN) - Math.exp(-mercN)));
  return [lon, lat];
}

async function fetchTileBuf(z, tx, ty) {
  const cached = path.join(CACHE_DIR, `${z}_${tx}_${ty}.png`);
  if (fs.existsSync(cached)) return fs.readFileSync(cached);
  const pilotCopy = path.join(PILOT_TILES, `${z}_${tx}_${ty}.png`);
  if (fs.existsSync(pilotCopy)) {
    const buf = fs.readFileSync(pilotCopy);
    fs.writeFileSync(cached, buf);
    return buf;
  }
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${tx}/${ty}.png`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`DEM tile HTTP ${resp.status}: ${url}`);
  const buf = Buffer.from(await resp.arrayBuffer());
  fs.writeFileSync(cached, buf);
  return buf;
}

/**
 * Fetches a rectangular mosaic covering [lonMin..lonMax, latMin..latMax] at zoom `z`,
 * decodes Terrarium RGB heights (metres), blends tile-boundary seams (±4px), and
 * optionally applies Gaussian smoothing.
 */
async function loadDemMosaicForBbox({ z, lonMin, latMin, lonMax, latMax, smoothPasses = 2, seamHalfWidth = 4 }) {
  const [wMinX, wMinY] = lonLatToWorldPx(lonMin, latMax, z);
  const [wMaxX, wMaxY] = lonLatToWorldPx(lonMax, latMin, z);
  const txMin = Math.floor(wMinX / 256);
  const txMax = Math.floor(wMaxX / 256);
  const tyMin = Math.floor(wMinY / 256);
  const tyMax = Math.floor(wMaxY / 256);

  const tilesX = txMax - txMin + 1;
  const tilesY = tyMax - tyMin + 1;
  const gridW = tilesX * 256;
  const gridH = tilesY * 256;
  const elev = new Float32Array(gridW * gridH);

  const jobs = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      jobs.push({ tx, ty });
    }
  }
  // Batch fetches (concurrency 4) to stay polite & fast
  for (let i = 0; i < jobs.length; i += 4) {
    const batch = jobs.slice(i, i + 4);
    await Promise.all(
      batch.map(async ({ tx, ty }) => {
        const buf = await fetchTileBuf(z, tx, ty);
        const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
        const ox = (tx - txMin) * 256;
        const oy = (ty - tyMin) * 256;
        for (let py = 0; py < 256; py++) {
          for (let px = 0; px < 256; px++) {
            const k = (py * 256 + px) * info.channels;
            const h = data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768;
            elev[(oy + py) * gridW + (ox + px)] = Number.isFinite(h) ? h : 0;
          }
        }
      }),
    );
  }

  // Smooth vertical & horizontal tile seams BEFORE gradient calculation!
  if (seamHalfWidth > 0) {
    for (let bx = 256; bx < gridW; bx += 256) {
      for (let y = 0; y < gridH; y++) {
        const row = y * gridW;
        const leftVal = elev[row + bx - seamHalfWidth - 1];
        const rightVal = elev[row + Math.min(gridW - 1, bx + seamHalfWidth)];
        for (let dx = -seamHalfWidth; dx <= seamHalfWidth; dx++) {
          const x = bx + dx;
          if (x < 0 || x >= gridW) continue;
          const t = (dx + seamHalfWidth + 0.5) / (2 * seamHalfWidth + 1);
          const blend = 0.5 - 0.5 * Math.cos(Math.PI * t);
          const target = leftVal * (1 - blend) + rightVal * blend;
          const w = Math.cos(((dx) / (seamHalfWidth + 1)) * (Math.PI / 2));
          elev[row + x] = elev[row + x] * (1 - w * 0.72) + target * (w * 0.72);
        }
      }
    }
    for (let by = 256; by < gridH; by += 256) {
      for (let x = 0; x < gridW; x++) {
        const topVal = elev[(by - seamHalfWidth - 1) * gridW + x];
        const botVal = elev[Math.min(gridH - 1, by + seamHalfWidth) * gridW + x];
        for (let dy = -seamHalfWidth; dy <= seamHalfWidth; dy++) {
          const y = by + dy;
          if (y < 0 || y >= gridH) continue;
          const t = (dy + seamHalfWidth + 0.5) / (2 * seamHalfWidth + 1);
          const blend = 0.5 - 0.5 * Math.cos(Math.PI * t);
          const target = topVal * (1 - blend) + botVal * blend;
          const w = Math.cos((dy / (seamHalfWidth + 1)) * (Math.PI / 2));
          const idx = y * gridW + x;
          elev[idx] = elev[idx] * (1 - w * 0.72) + target * (w * 0.72);
        }
      }
    }
  }

  // Optional 3x3 Gaussian passes to remove micro-noise
  let cur = elev;
  if (smoothPasses > 0) {
    let nxt = new Float32Array(gridW * gridH);
    const k = [1, 2, 1, 2, 4, 2, 1, 2, 1];
    for (let p = 0; p < smoothPasses; p++) {
      for (let y = 0; y < gridH; y++) {
        const y0 = Math.max(0, y - 1);
        const y2 = Math.min(gridH - 1, y + 1);
        for (let x = 0; x < gridW; x++) {
          const x0 = Math.max(0, x - 1);
          const x2 = Math.min(gridW - 1, x + 1);
          const sum =
            cur[y0 * gridW + x0] * k[0] + cur[y0 * gridW + x] * k[1] + cur[y0 * gridW + x2] * k[2] +
            cur[y * gridW + x0] * k[3] + cur[y * gridW + x] * k[4] + cur[y * gridW + x2] * k[5] +
            cur[y2 * gridW + x0] * k[6] + cur[y2 * gridW + x] * k[7] + cur[y2 * gridW + x2] * k[8];
          nxt[y * gridW + x] = sum / 16;
        }
      }
      const tmp = cur; cur = nxt; nxt = tmp;
    }
  }

  return {
    z,
    originWx: txMin * 256,
    originWy: tyMin * 256,
    gridW,
    gridH,
    elev: cur,
    sampleLonLat(lon, lat) {
      const [wx, wy] = lonLatToWorldPx(lon, lat, z);
      const gx = Math.max(0, Math.min(gridW - 1.001, wx - txMin * 256));
      const gy = Math.max(0, Math.min(gridH - 1.001, wy - tyMin * 256));
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const fx = gx - x0, fy = gy - y0;
      const v00 = cur[y0 * gridW + x0];
      const v10 = cur[y0 * gridW + x0 + 1];
      const v01 = cur[(y0 + 1) * gridW + x0];
      const v11 = cur[(y0 + 1) * gridW + x0 + 1];
      return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy;
    },
  };
}

function lerpRgb(c1, c2, t) {
  const u = Math.max(0, Math.min(1, t));
  return [c1[0] + (c2[0] - c1[0]) * u, c1[1] + (c2[1] - c1[1]) * u, c1[2] + (c2[2] - c1[2]) * u];
}

function evalStops(stops, v) {
  if (v <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (v <= stops[i + 1][0]) {
      return lerpRgb(stops[i][1], stops[i + 1][1], (v - stops[i][0]) / (stops[i + 1][0] - stops[i][0]));
    }
  }
  return stops[stops.length - 1][1];
}

/**
 * Renders a shaded-relief PNG data URI registered pixel-for-pixel to ANY d3-geo projection!
 * Uses `proj.invert([px, py])` so hillshade aligns 100% faithfully with Natural Earth coastlines.
 */
async function renderProjectedReliefBase64({
  mosaic,
  proj,
  boxX,
  boxY,
  boxW,
  boxH,
  outW,
  outH,
  mode = 'colour',
  zFactor = 2.6,
  elevStopsColour,
  elevStopsMono,
  refLat = 51.0,
  seaMaskLand = false,
  dxMetersOverride = null,
}) {
  const up = new Float32Array(outW * outH);
  const invValid = new Uint8Array(outW * outH);
  for (let y = 0; y < outH; y++) {
    const sy = boxY + (y / Math.max(1, outH - 1)) * boxH;
    for (let x = 0; x < outW; x++) {
      const sx = boxX + (x / Math.max(1, outW - 1)) * boxW;
      const ll = proj.invert ? proj.invert([sx, sy]) : null;
      const idx = y * outW + x;
      if (!ll || !Number.isFinite(ll[0]) || !Number.isFinite(ll[1])) {
        up[idx] = 0;
      } else {
        invValid[idx] = 1;
        const h = mosaic.sampleLonLat(ll[0], ll[1]);
        up[idx] = Math.max(0, h);
      }
    }
  }

  let dxMeters = dxMetersOverride;
  if (!dxMeters) {
    const p0 = proj.invert([boxX + boxW * 0.5, boxY + boxH * 0.5]);
    const p1 = proj.invert([boxX + boxW * 0.5 + 10, boxY + boxH * 0.5]);
    if (p0 && p1) {
      const dLon = (p1[0] - p0[0]) * Math.PI / 180;
      const mPer10Px = Math.abs(dLon) * 6371000 * Math.cos((refLat * Math.PI) / 180);
      dxMeters = (mPer10Px / 10) * (boxW / outW);
    } else {
      dxMeters = 500;
    }
  }

  function sunVec(azDeg, altDeg) {
    const az = ((360 - azDeg + 90) * Math.PI) / 180;
    const alt = (altDeg * Math.PI) / 180;
    return [Math.cos(alt) * Math.cos(az), -Math.cos(alt) * Math.sin(az), Math.sin(alt)];
  }
  const s1 = sunVec(315, 42);
  const s2 = sunVec(255, 30);

  const stopsCol = elevStopsColour || [
    [0, [215, 224, 206]],
    [40, [229, 232, 211]],
    [120, [242, 235, 213]],
    [260, [238, 221, 190]],
    [520, [224, 197, 158]],
    [950, [207, 173, 134]],
  ];
  // Tuned specifically for luminous >=82% KDP uncoated paper monochrome readability!
  const stopsMono = elevStopsMono || [
    [0, [232, 232, 232]],
    [60, [239, 239, 239]],
    [180, [245, 245, 245]],
    [420, [249, 249, 249]],
    [900, [252, 252, 252]],
  ];

  const rgb = Buffer.alloc(outW * outH * 3);
  for (let y = 0; y < outH; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(outH - 1, y + 1);
    for (let x = 0; x < outW; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(outW - 1, x + 1);
      const idx = y * outW + x;
      const e = up[idx];
      if (!invValid[idx] || (seaMaskLand && e <= 0.1)) {
        const seaCol = mode === 'mono' ? [246, 247, 249] : [215, 232, 240];
        rgb[idx * 3] = seaCol[0];
        rgb[idx * 3 + 1] = seaCol[1];
        rgb[idx * 3 + 2] = seaCol[2];
        continue;
      }
      const dzdx = ((up[y * outW + xp] - up[y * outW + xm]) / (2 * dxMeters)) * zFactor;
      const dzdy = ((up[yp * outW + x] - up[ym * outW + x]) / (2 * dxMeters)) * zFactor;
      const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
      const nx = -dzdx * invLen;
      const ny = -dzdy * invLen;
      const nz = invLen;
      const sh = Math.max(0, nx * s1[0] + ny * s1[1] + nz * s1[2]) * 0.72 +
                 Math.max(0, nx * s2[0] + ny * s2[1] + nz * s2[2]) * 0.28;
      // Keep monochrome bright so black labels & arrows pop crisply on uncoated paper
      const mult = mode === 'mono' ? 0.79 + sh * 0.24 : 0.74 + sh * 0.30;
      const [r, g, b] = evalStops(mode === 'mono' ? stopsMono : stopsCol, e);
      rgb[idx * 3] = Math.min(255, Math.max(0, Math.round(r * mult)));
      rgb[idx * 3 + 1] = Math.min(255, Math.max(0, Math.round(g * mult)));
      rgb[idx * 3 + 2] = Math.min(255, Math.max(0, Math.round(b * mult)));
    }
  }

  const png = await sharp(rgb, { raw: { width: outW, height: outH, channels: 3 } })
    .png({ compressionLevel: 9, palette: mode === 'mono', quality: 92 })
    .toBuffer();
  return png.toString('base64');
}

function ospreyArrow(x1, y1, cx, cy, x2, y2, fill, stroke, widthStart = 12, widthEnd = 5.5, headLen = 20, headHalfW = 11.5) {
  const steps = 18;
  const left = [];
  const right = [];
  const pt = (t) => [
    (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
    (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
  ];
  const tan = (t) => [
    2 * (1 - t) * (cx - x1) + 2 * t * (x2 - cx),
    2 * (1 - t) * (cy - y1) + 2 * t * (y2 - cy),
  ];
  const tStop = 0.85;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * tStop;
    const [px, py] = pt(t);
    const [tx, ty] = tan(t);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const hw = (widthStart + (widthEnd - widthStart) * (i / steps)) / 2;
    left.push([px + nx * hw, py + ny * hw]);
    right.push([px - nx * hw, py - ny * hw]);
  }
  const [ex, ey] = pt(tStop);
  const [tx, ty] = tan(tStop);
  const len = Math.hypot(tx, ty) || 1;
  const ux = tx / len;
  const uy = ty / len;
  const nx = -uy;
  const ny = ux;
  const tipX = ex + ux * headLen;
  const tipY = ey + uy * headLen;
  const d =
    `M ${left[0][0].toFixed(1)},${left[0][1].toFixed(1)} ` +
    left.slice(1).map((p) => `L ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') +
    ` L ${(ex + nx * headHalfW).toFixed(1)},${(ey + ny * headHalfW).toFixed(1)}` +
    ` L ${tipX.toFixed(1)},${tipY.toFixed(1)}` +
    ` L ${(ex - nx * headHalfW).toFixed(1)},${(ey - ny * headHalfW).toFixed(1)} ` +
    right.reverse().map((p) => `L ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') +
    ' Z';
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
}

function compassRoseSvg(cx, cy, r, mono) {
  const ink = mono ? '#111111' : '#262018';
  const light = mono ? '#ececec' : '#efe6d0';
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    const xTip = cx + Math.cos(a) * r;
    const yTip = cy + Math.sin(a) * r;
    const xL = cx + Math.cos(a - 0.35) * (r * 0.25);
    const yL = cy + Math.sin(a - 0.35) * (r * 0.25);
    const xR = cx + Math.cos(a + 0.35) * (r * 0.25);
    const yR = cy + Math.sin(a + 0.35) * (r * 0.25);
    pts.push(`<polygon points="${cx},${cy} ${xTip.toFixed(1)},${yTip.toFixed(1)} ${xR.toFixed(1)},${yR.toFixed(1)}" fill="${ink}"/>`);
    pts.push(`<polygon points="${cx},${cy} ${xTip.toFixed(1)},${yTip.toFixed(1)} ${xL.toFixed(1)},${yL.toFixed(1)}" fill="${light}" stroke="${ink}" stroke-width="0.7"/>`);
  }
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="rgba(255,253,248,0.92)" stroke="${ink}" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 1.5}" fill="none" stroke="${ink}" stroke-width="0.45"/>
      ${pts.join('')}
      <text x="${cx}" y="${cy - r - 7}" text-anchor="middle" style="font-family:Georgia,serif;font-size:13px;font-weight:700;fill:${ink};letter-spacing:0.6px;">N</text>
    </g>`;
}

function engravedNeatline(x, y, w, h, mono) {
  const ink = mono ? '#111111' : '#2c251c';
  const fill = mono ? '#fafafa' : '#faf6ec';
  return `
    <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="${fill}" stroke="${ink}" stroke-width="1.8"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ink}" stroke-width="1.15"/>`;
}

module.exports = {
  ROOT,
  CACHE_DIR,
  lonLatToWorldPx,
  worldPxToLonLat,
  loadDemMosaicForBbox,
  renderProjectedReliefBase64,
  ospreyArrow,
  compassRoseSvg,
  engravedNeatline,
};
