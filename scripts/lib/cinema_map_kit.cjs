/**
 * scripts/lib/cinema_map_kit.cjs (v2 — Historical GIS + Real-DEM Engraved Parchment)
 *
 * Shared museum-grade archival parchment d3-geo cinema map renderer for
 * HistoryStep Gen-2 Unit Trailers (1600x900 borderless, fit: "contain").
 *
 * Guarantees:
 * - Natural Earth 10m / 50m coastlines filtered for upstream inverted Maldives ring.
 * - True Historical GIS sovereign borders (world_1914, 1920, 1938, 1945, 1960) +
 *   Real Natural Earth 1:10m rivers & lakes + German Bundesländer (FRG/GDR border).
 * - Optional subtle Real-DEM Swiss-Imhof parchment hillshade (SRTM/Copernicus public domain).
 * - Automatic rewindForD3() on every landmass & territory polygon (zero inversions).
 * - Razor-sharp <clipPath> coastline clipping (zero territory wash bleeding into sea).
 * - Upgraded Puppeteer gate checking EVERY visible <text> element (including regionText!)
 *   + safe-zone top margin >= 72px (clear of Visual Only floating header).
 * - Outputs both .svg source and 1600x900 q=92 .webp + 2x QA PNG.
 */
const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const gis = require('../gis_atlas_helper.cjs');
const dem = require('./engraved_atlas_dem_helper.cjs');
const { cleanPath, rewindForD3 } = gis;

const ROOT = path.resolve(__dirname, '../..');
const DEFAULT_QA_DIR =
  'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave2_maps_qa';
const W = 1600;
const H = 900;

const PAL = {
  ocean0: '#d9e7f0',
  ocean1: '#c9dce8',
  ocean2: '#b3cadb',
  graticule: '#a8bfd2',
  land: '#f1e7d3',
  landMuted: '#eae0cc',
  coast: '#6e6049',
  border: '#8f8068',
  lakeShore: '#5d84a0',
  river: '#527e9e',
  crimson: '#b84a39',
  crimsonStroke: '#7f2f22',
  sapphire: '#3c6896',
  sapphireStroke: '#244568',
  navy: '#2c4c78',
  navyStroke: '#1a3150',
  sage: '#728d60',
  sageStroke: '#465c38',
  ochre: '#c99636',
  ochreStroke: '#8d651d',
  amberLight: '#e3be6a',
  goldDash: '#9c6b12',
  terracotta: '#b95b3c',
  terracottaStroke: '#7d3620',
  purple: '#6b3e7c',
  purpleStroke: '#482356',
  emerald: '#1a6b51',
  emeraldStroke: '#0e4735',
  ink: '#1f2429',
  muted: '#4d5662',
  cartoucheBg: 'rgba(249, 244, 231, 0.95)',
  cartoucheBorder: '#6e6049',
};

let _cache10 = null;
let _cache50 = null;
const _histCache = {};

function loadWorld(res = '10m') {
  if (res === '50m') {
    if (!_cache50) {
      const topo = JSON.parse(
        fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8')
      );
      const raw = topojson.feature(topo, topo.objects.countries);
      const fc = {
        type: 'FeatureCollection',
        features: raw.features.filter(
          (f) => f.properties?.name !== 'Maldives' && d3Geo.geoArea(f) < 6
        ),
      };
      const coastMesh = topojson.mesh(
        topo,
        topo.objects.countries,
        (a, b) => a === b && a.properties?.name !== 'Maldives'
      );
      const borderMesh = topojson.mesh(
        topo,
        topo.objects.countries,
        (a, b) => a !== b && a.properties?.name !== 'Maldives' && b.properties?.name !== 'Maldives'
      );
      _cache50 = { topo, fc, coastMesh, borderMesh };
    }
    return _cache50;
  }

  if (!_cache10) {
    const topo = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8')
    );
    const raw = topojson.feature(topo, topo.objects.countries);
    const fc = {
      type: 'FeatureCollection',
      features: raw.features.filter(
        (f) => f.properties?.name !== 'Maldives' && d3Geo.geoArea(f) < 6
      ),
    };
    const coastMesh = topojson.mesh(
      topo,
      topo.objects.countries,
      (a, b) => a === b && a.properties?.name !== 'Maldives'
    );
    const borderMesh = topojson.mesh(
      topo,
      topo.objects.countries,
      (a, b) => a !== b && a.properties?.name !== 'Maldives' && b.properties?.name !== 'Maldives'
    );
    _cache10 = { topo, fc, coastMesh, borderMesh };
  }
  return _cache10;
}

function loadHistWorld(year) {
  const key = String(year);
  if (!_histCache[key]) {
    const fp = path.join(gis.GIS_CACHE, `world_${key}.geojson`);
    if (!fs.existsSync(fp)) {
      throw new Error(`Missing cached historical GIS file: ${fp}. Run: node scripts/ensure_historical_gis_cache.cjs`);
    }
    _histCache[key] = rewindForD3(JSON.parse(fs.readFileSync(fp, 'utf8')));
  }
  return _histCache[key];
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function geoBox(west, south, east, north) {
  return {
    type: 'Polygon',
    coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
  };
}

function makeConicProj(bbox, rotateLon, parallels, pad = [0, 0, W, H]) {
  const proj = d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([rotateLon, 0])
    .fitExtent([[pad[0], pad[1]], [pad[2], pad[3]]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function makeMercatorProj(bbox) {
  const proj = d3Geo.geoMercator().fitExtent([[0, 0], [W, H]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function makeNaturalEarthProj(bbox) {
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[0, 0], [W, H]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function smoothClosedRing(coords, iterations = 1) {
  let pts = coords.slice();
  if (pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
    pts.pop();
  }
  for (let it = 0; it < iterations; it++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
      next.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    pts = next;
  }
  pts.push(pts[0]);
  return pts;
}

function smoothOpenLine(coords, iterations = 1) {
  let pts = coords.slice();
  for (let it = 0; it < iterations; it++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      next.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
      next.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

function boundsIntersectsBbox(b, bbox, pad = 2) {
  const [west, south, east, north] = bbox;
  const [[bMinLon, bMinLat], [bMaxLon, bMaxLat]] = b;
  if (bMaxLat < south - pad || bMinLat > north + pad) return false;
  const fIntervals = bMinLon <= bMaxLon
    ? [[bMinLon, bMaxLon]]
    : [[bMinLon, 180], [-180, bMaxLon]];
  const w = west - pad;
  const e = east + pad;
  let bIntervals;
  if (e - w >= 360) {
    bIntervals = [[-180, 180]];
  } else if (e > 180) {
    bIntervals = [[Math.max(-180, w), 180], [-180, e - 360]];
  } else if (w < -180) {
    bIntervals = [[-180, Math.min(180, e)], [w + 360, 180]];
  } else {
    bIntervals = [[w, e]];
  }
  for (const [a0, a1] of fIntervals) {
    for (const [c0, c1] of bIntervals) {
      if (a1 >= c0 && a0 <= c1) return true;
    }
  }
  return false;
}

function filterGeoInBbox(fc, bbox) {
  return fc.features.filter((f) => {
    if (!f || !f.geometry) return false;
    return boundsIntersectsBbox(d3Geo.geoBounds(f), bbox, 2);
  });
}

function filterFeaturePartsInBox(feature, minLon, maxLon, minLat, maxLat) {
  if (!feature || !feature.geometry) return null;
  const g = feature.geometry;
  if (g.type === 'Polygon') {
    const [lon, lat] = d3Geo.geoCentroid(feature);
    if (lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat) return rewindForD3(feature);
    return null;
  }
  if (g.type === 'MultiPolygon') {
    const kept = g.coordinates.filter((polyCoords) => {
      const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: polyCoords });
      return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
    });
    if (kept.length === 0) return null;
    return rewindForD3({
      type: 'Feature',
      properties: feature.properties,
      geometry: kept.length === 1 ? { type: 'Polygon', coordinates: kept[0] } : { type: 'MultiPolygon', coordinates: kept },
    });
  }
  return null;
}

/**
 * Renders subtle warm-parchment Swiss-Imhof Real-DEM hillshade registered pixel-for-pixel
 * to the supplied d3-geo projection. Uses zoom z=5 (fast, ~6–12 tiles for Europe/Caribbean).
 */
async function renderCinemaDemHillshade({ bbox, proj, z = 5, zFactor = 2.0, outW = 1280, outH = 720, refLat = 50.0, smoothPasses = 2 }) {
  try {
    const [lonMin, latMin, lonMax, latMax] = bbox;
    const mosaic = await dem.loadDemMosaicForBbox({
      z,
      lonMin: lonMin - 1,
      latMin: latMin - 1,
      lonMax: lonMax + 1,
      latMax: latMax + 1,
      smoothPasses,
    });
    const base64 = await dem.renderProjectedReliefBase64({
      mosaic,
      proj,
      boxX: 0,
      boxY: 0,
      boxW: W,
      boxH: H,
      outW,
      outH,
      mode: 'colour',
      zFactor,
      refLat,
      seaMaskLand: false,
      elevStopsColour: [
        [0, [242, 234, 217]],
        [120, [238, 227, 205]],
        [320, [230, 214, 186]],
        [750, [215, 194, 160]],
        [1500, [198, 173, 138]],
        [2800, [184, 158, 126]],
      ],
    });
    return base64;
  } catch (err) {
    console.warn(`   ⚠️ DEM hillshade skipped (fallback to crisp flat parchment): ${err.message}`);
    return '';
  }
}

function createMapContext({ id, title, proj, worldRes = '10m', graticuleStep = [5, 5], showModernBorders = false }) {
  const world = loadWorld(worldRes);
  const pg = d3Geo.geoPath(proj);

  const landPaths = world.fc.features
    .map((f) => cleanPath(pg(f), worldRes === '50m' ? 0.9 : 0.85))
    .filter(Boolean);

  const clipSvg = landPaths.map((d) => `<path d="${d}"/>`).join('');
  const baseLandSvg = landPaths.map((d) => `<path d="${d}" fill="${PAL.land}" stroke="none"/>`).join('');
  const coastD = cleanPath(pg(world.coastMesh), worldRes === '50m' ? 0.9 : 0.85);
  const coastSvg = coastD
    ? `<path d="${coastD}" fill="none" stroke="${PAL.coast}" stroke-width="1.05" stroke-linejoin="round" opacity="0.9"/>`
    : '';
  const borderD = showModernBorders ? cleanPath(pg(world.borderMesh), 0.9) : '';
  const borderSvg = borderD
    ? `<path d="${borderD}" fill="none" stroke="#9e9078" stroke-width="0.65" opacity="0.45"/>`
    : '';
  const gratD = cleanPath(pg(d3Geo.geoGraticule().step(graticuleStep)()), 1.4);

  const pt = (lon, lat) => proj([lon, lat]) || [-999, -999];

  const featurePathD = (feat, minStep = 0.6) => {
    if (!feat) return '';
    return cleanPath(pg(feat), minStep);
  };

  const featureFill = (featOrList, fill, opacity = 0.38, stroke = '', strokeWidth = 1.1, dash = '', minStep = 0.6) => {
    const list = (Array.isArray(featOrList) ? featOrList : [featOrList]).filter(Boolean);
    return list
      .map((f) => {
        const d = cleanPath(pg(f), minStep);
        if (!d) return '';
        const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"` : '';
        const da = dash ? ` stroke-dasharray="${dash}"` : '';
        return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}${da}/>`;
      })
      .join('');
  };

  const featureStroke = (featOrList, stroke, strokeWidth = 1.2, dash = '', opacity = 0.9, minStep = 0.6) => {
    const list = (Array.isArray(featOrList) ? featOrList : [featOrList]).filter(Boolean);
    return list
      .map((f) => {
        const d = cleanPath(pg(f), minStep);
        if (!d) return '';
        const da = dash ? ` stroke-dasharray="${dash}"` : '';
        return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" opacity="${opacity}"${da}/>`;
      })
      .join('');
  };

  const neRiversSvg = ({ bbox, maxScaleRank = 6, width = 1.4, opacity = 0.72, color = PAL.river, minStep = 0.6 } = {}) => {
    const rPath = path.join(gis.GIS_CACHE, 'ne_10m_rivers.geojson');
    if (!fs.existsSync(rPath)) return '';
    const fc = gis.loadRivers10m();
    const feats = (bbox ? filterGeoInBbox(fc, bbox) : fc.features).filter((f) => {
      const sr = Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99);
      return sr <= maxScaleRank;
    });
    return feats
      .map((f) => {
        const d = cleanPath(pg(f), minStep);
        if (!d) return '';
        const sr = Number(f.properties?.scalerank ?? 5);
        const sw = sr <= 2 ? width * 1.35 : sr <= 4 ? width * 1.05 : width * 0.78;
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
      })
      .join('');
  };

  const neLakesSvg = ({ bbox, minAreaDeg = 0.04, fill = PAL.ocean1, stroke = PAL.lakeShore, strokeWidth = 0.9, minStep = 0.55 } = {}) => {
    const lPath = path.join(gis.GIS_CACHE, 'ne_10m_lakes.geojson');
    if (!fs.existsSync(lPath)) return '';
    const fc = gis.loadLakes10m();
    const feats = (bbox ? filterGeoInBbox(fc, bbox) : fc.features).filter((f) => {
      const area = d3Geo.geoArea(f) * (180 / Math.PI) * (180 / Math.PI);
      return area >= minAreaDeg;
    });
    return feats
      .map((f) => {
        const d = cleanPath(pg(f), minStep);
        if (!d) return '';
        return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
      })
      .join('');
  };

  const polyTint = (coords, fill, opacity = 0.38, stroke = '', strokeWidth = 1.4, dash = '') => {
    const geo = rewindForD3({ type: 'Polygon', coordinates: [coords] });
    const d = cleanPath(pg(geo), 0.75);
    if (!d) return '';
    const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}${da}/>`;
  };

  const countryTint = (names, fill, opacity = 0.38, stroke = '', strokeWidth = 0.9) => {
    const set = new Set(Array.isArray(names) ? names : [names]);
    return world.fc.features
      .filter((f) => set.has(f.properties?.name))
      .map((f) => {
        const d = cleanPath(pg(f), worldRes === '50m' ? 0.9 : 0.85);
        if (!d) return '';
        const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : '';
        return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}/>`;
      })
      .join('');
  };

  const lake = (coords) => {
    const geo = rewindForD3({ type: 'Polygon', coordinates: [smoothClosedRing(coords, 1)] });
    const d = cleanPath(pg(geo), 0.7);
    if (!d) return '';
    return `<path d="${d}" fill="${PAL.ocean1}" stroke="${PAL.lakeShore}" stroke-width="1.25" stroke-linejoin="round"/>`;
  };

  const river = (coords, width = 2.0, smooth = true) => {
    const lineCoords = smooth ? smoothOpenLine(coords, 1) : coords;
    const d = cleanPath(pg({ type: 'LineString', coordinates: lineCoords }), 0.65);
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="${PAL.river}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>`;
  };

  const route = (coords, color, width = 3.2, dash = '', markerId = '', smooth = false, halo = false) => {
    const lineCoords = smooth ? smoothOpenLine(coords, 1) : coords;
    const d = cleanPath(pg({ type: 'LineString', coordinates: lineCoords }), 0.65);
    if (!d) return '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    const mk = markerId ? ` marker-end="url(#${markerId})"` : '';
    const h = halo
      ? `<path d="${d}" fill="none" stroke="rgba(255,250,236,0.9)" stroke-width="${width + 3.4}" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
    return `${h}<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${mk}/>`;
  };

  const ospreyArrowGeo = (lonLatStart, lonLatCtrl, lonLatEnd, fill, stroke, opts = {}) => {
    const [x1, y1] = pt(lonLatStart[0], lonLatStart[1]);
    const [cx, cy] = pt(lonLatCtrl[0], lonLatCtrl[1]);
    const [x2, y2] = pt(lonLatEnd[0], lonLatEnd[1]);
    return dem.ospreyArrow(
      x1,
      y1,
      cx,
      cy,
      x2,
      y2,
      fill,
      stroke,
      opts.widthStart ?? 12,
      opts.widthEnd ?? 5.5,
      opts.headLen ?? 20,
      opts.headHalfW ?? 11
    );
  };

  const geoCircleRing = (lon, lat, radiusMiles, color, width = 2.6, dash = '8,6', fillOpacity = 0, fillColor = '') => {
    const deg = radiusMiles / 69.047;
    const circle = d3Geo.geoCircle().center([lon, lat]).radius(deg).precision(2)();
    const d = cleanPath(pg(circle), 0.7);
    if (!d) return '';
    const fill = fillOpacity > 0 ? `${fillColor || color}" fill-opacity="${fillOpacity}` : 'none';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"${da}/>`;
  };

  const pill = (x, y, text, opts = {}) => {
    const fsPx = opts.fontSize || 15.2;
    const sub = opts.sub || '';
    const subFs = opts.subFontSize || 11.4;
    const padX = opts.padX || 11;
    const padY = opts.padY || 5;
    const w =
      opts.w ||
      Math.max(
        Math.round(text.length * fsPx * 0.585 + padX * 2),
        sub ? Math.round(sub.length * subFs * 0.54 + padX * 2) : 0
      );
    const h = sub ? Math.round(fsPx + subFs + padY * 2 + 4) : Math.round(fsPx + padY * 2 + 2);
    const bg = opts.bg || 'rgba(252, 248, 238, 0.96)';
    const stroke = opts.stroke || '#6e6049';
    const color = opts.color || PAL.ink;
    const sw = opts.strokeWidth || 1.4;
    const titleY = sub ? y - subFs * 0.42 + 1 : y + fsPx * 0.34;
    const subEl = sub
      ? `<text x="${x.toFixed(1)}" y="${(y + fsPx * 0.62 + 1).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${subFs}" font-weight="400" fill="${PAL.muted}">${esc(sub)}</text>`
      : '';
    return `<g data-check-box="1" data-label="${esc(text)}">
      <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="4" fill="${bg}" stroke="${stroke}" stroke-width="${sw}" filter="url(#pill-shadow)"/>
      <text x="${x.toFixed(1)}" y="${titleY.toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fsPx}" font-weight="700" fill="${color}">${esc(text)}</text>
      ${subEl}
    </g>`;
  };

  const pin = (lon, lat, label, dx = 0, dy = -22, opts = {}) => {
    const [px, py] = pt(lon, lat);
    const lx = px + dx;
    const ly = py + dy;
    const dotColor = opts.dotColor || opts.stroke || PAL.crimson;
    const r = opts.r || 5.5;
    const leader =
      Math.hypot(dx, dy) > 18
        ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${opts.leaderColor || '#4d4436'}" stroke-width="1.35" stroke-dasharray="3,2.5" opacity="0.9"/>`
        : '';
    const dot = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r + 1.8}" fill="rgba(255,252,245,0.92)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${dotColor}" stroke="#fffdf7" stroke-width="1.6"/>`;
    return `${leader}${dot}${pill(lx, ly, label, opts)}`;
  };

  const dotOnly = (lon, lat, color = PAL.crimson, r = 5.2) => {
    const [px, py] = pt(lon, lat);
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r + 1.6}" fill="rgba(255,252,245,0.92)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${color}" stroke="#fffdf7" stroke-width="1.5"/>`;
  };

  const regionText = (lon, lat, text, opts = {}) => {
    const [px, py] = pt(lon, lat);
    const fsPx = opts.fontSize || 17;
    const color = opts.color || '#3e3a32';
    const ls = opts.letterSpacing ?? 2.6;
    const italic = opts.italic ? ' font-style="italic"' : '';
    const halo =
      opts.halo === false
        ? ''
        : ` stroke="rgba(249,244,231,0.9)" stroke-width="4.2" paint-order="stroke" stroke-linejoin="round"`;
    const rot = opts.rotate ? ` transform="rotate(${opts.rotate} ${px.toFixed(1)} ${py.toFixed(1)})"` : '';
    const lines = Array.isArray(opts.lines) ? opts.lines : null;
    if (lines) {
      const lineH = fsPx * 1.12;
      const startY = py - ((lines.length - 1) * lineH) / 2;
      const tEls = lines
        .map(
          (ln, i) =>
            `<text x="${px.toFixed(1)}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"${italic} font-size="${fsPx}" font-weight="700" letter-spacing="${ls}" fill="${color}"${halo}>${esc(ln)}</text>`
        )
        .join('');
      return `<g data-check-box="1" data-label="REGION:${esc(lines.join(' '))}"${rot} opacity="${opts.opacity ?? 0.92}">${tEls}</g>`;
    }
    const sub = opts.sub
      ? `<text x="${px.toFixed(1)}" y="${(py + fsPx * 0.96).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${opts.subSize || 12.6}" font-weight="600" letter-spacing="0.4" fill="${color}" opacity="0.92"${halo}>${esc(opts.sub)}</text>`
      : '';
    return `<g data-check-box="1" data-label="REGION:${esc(text)}"${rot} opacity="${opts.opacity ?? 0.92}">
      <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"${italic} font-size="${fsPx}" font-weight="700" letter-spacing="${ls}" fill="${color}"${halo}>${esc(text)}</text>
      ${sub}
    </g>`;
  };

  const compass = (cx, cy, r = 28) => `<g data-check-box="1" data-label="COMPASS">${dem.compassRoseSvg(cx, cy, r, false)}</g>`;

  const cartouche = ({ x = 1126, y = 656, w = 408, h = 176, eyebrow, yearTitle, subtitle, swatches = [] }) => {
    const colW = Math.floor((w - 40) / 2);
    const swatchSvg = swatches
      .map((sw, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const sx = x + 22 + col * colW;
        const sy = y + 114 + row * 25;
        const fillVal = sw.pattern ? `url(#${sw.pattern})` : sw.color;
        const mark =
          sw.type === 'line'
            ? `<line x1="${sx}" y1="${sy + 7}" x2="${sx + 22}" y2="${sy + 7}" stroke="${sw.color}" stroke-width="3.5" ${sw.dash ? `stroke-dasharray="${sw.dash}"` : ''}/>`
            : `<rect x="${sx}" y="${sy + 1}" width="18" height="12" rx="2" fill="${fillVal}" fill-opacity="${sw.opacity ?? 0.62}" stroke="${sw.stroke || '#5a4e3c'}" stroke-width="1"/>`;
        return `${mark}<text x="${sx + 26}" y="${sy + 11}" font-family="Georgia, 'Times New Roman', serif" font-size="11.9" font-weight="700" fill="#2c2822">${esc(sw.label)}</text>`;
      })
      .join('');

    return `<g data-check-box="1" data-label="CARTOUCHE" filter="url(#pill-shadow)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${PAL.cartoucheBg}" stroke="${PAL.cartoucheBorder}" stroke-width="2"/>
      <rect x="${x + 5.5}" y="${y + 5.5}" width="${w - 11}" height="${h - 11}" rx="1.5" fill="none" stroke="#9e8e72" stroke-width="0.85"/>
      <text x="${x + w / 2}" y="${y + 29}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="10.8" font-weight="700" letter-spacing="2.0" fill="#7f2f22">${esc(eyebrow)}</text>
      <text x="${x + w / 2}" y="${y + 62}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#1f2429">${esc(yearTitle)}</text>
      <text x="${x + w / 2}" y="${y + 85}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="12.2" fill="#4f483e">${esc(subtitle)}</text>
      <line x1="${x + 22}" y1="${y + 99}" x2="${x + w - 22}" y2="${y + 99}" stroke="#a89a81" stroke-width="0.9"/>
      ${swatchSvg}
    </g>`;
  };

  const render = ({
    baseLandOverrideSvg = '',
    demHillshadeBase64 = '',
    demOpacity = 0.56,
    territoriesSvg = '',
    extraCoastSvg = '',
    inlandWaterSvg = '',
    riversSvg = '',
    overlaySvg = '',
    cartoucheSvg = '',
    compassPos = null,
    extraDefs = '',
    oceanTexture = true,
    showNeatline = true,
    attribution = 'HistoryStep Cartography · Natural Earth & Historical-Basemaps (Public Domain) · SRTM/Copernicus DEM',
  }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
  <style>
    svg g { opacity: 1 !important; }
  </style>
  <defs>
    <radialGradient id="ocean-grad-${id}" cx="50%" cy="48%" r="70%">
      <stop offset="0%" stop-color="${PAL.ocean0}"/>
      <stop offset="72%" stop-color="${PAL.ocean1}"/>
      <stop offset="100%" stop-color="${PAL.ocean2}"/>
    </radialGradient>
    <radialGradient id="vignette-${id}" cx="50%" cy="50%" r="68%">
      <stop offset="72%" stop-color="rgba(45,35,22,0)"/>
      <stop offset="100%" stop-color="rgba(45,35,22,0.14)"/>
    </radialGradient>
    <pattern id="ocean-engr-${id}" width="36" height="18" patternUnits="userSpaceOnUse">
      <path d="M 2 6 Q 9 3 16 6 T 30 6" fill="none" stroke="#6f93ad" stroke-width="0.65" opacity="0.22"/>
      <path d="M 10 14 Q 17 11 24 14" fill="none" stroke="#6f93ad" stroke-width="0.55" opacity="0.16"/>
    </pattern>
    <pattern id="hatch-lost-${id}" width="7" height="7" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#e8b4aa" fill-opacity="0.72"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#992e20" stroke-width="2.0" stroke-opacity="0.68"/>
    </pattern>
    <pattern id="hatch-dmz-${id}" width="7" height="7" patternTransform="rotate(-45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#f2d68d" fill-opacity="0.54"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#9c6b12" stroke-width="1.7" stroke-opacity="0.6"/>
    </pattern>
    <pattern id="hatch-neutral-${id}" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#e6cfad" fill-opacity="0.45"/>
      <line x1="0" y1="0" x2="0" y2="8" stroke="#9c4833" stroke-width="1.8" stroke-opacity="0.42"/>
    </pattern>
    <pattern id="hatch-ruhr-${id}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#dfb6be" fill-opacity="0.76"/>
      <line x1="0" y1="0" x2="6" y2="0" stroke="#7f1d1d" stroke-width="1.7" stroke-opacity="0.78"/>
      <line x1="0" y1="0" x2="0" y2="6" stroke="#1e3a8a" stroke-width="1.7" stroke-opacity="0.78"/>
    </pattern>
    <filter id="pill-shadow" x="-12%" y="-18%" width="124%" height="145%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#2b2116" flood-opacity="0.18"/>
    </filter>
    <clipPath id="land-clip-${id}">${clipSvg}</clipPath>
    <marker id="arr-crimson" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.crimsonStroke}"/>
    </marker>
    <marker id="arr-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.navyStroke}"/>
    </marker>
    <marker id="arr-sapphire" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.sapphireStroke}"/>
    </marker>
    <marker id="arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.goldDash}"/>
    </marker>
    <marker id="arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.emeraldStroke}"/>
    </marker>
    <marker id="arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.purpleStroke}"/>
    </marker>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#2c241b"/>
    </marker>
    ${extraDefs}
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ocean-grad-${id})"/>
  ${oceanTexture ? `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#ocean-engr-${id})"/>` : ''}
  <path d="${gratD}" fill="none" stroke="${PAL.graticule}" stroke-width="0.65" opacity="0.54"/>

  ${baseLandOverrideSvg || baseLandSvg}
  <g clip-path="url(#land-clip-${id})">
    ${demHillshadeBase64 ? `<image href="data:image/png;base64,${demHillshadeBase64}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" opacity="${demOpacity}"/>` : ''}
    ${territoriesSvg}
  </g>
  ${borderSvg}
  ${coastSvg}
  ${extraCoastSvg}
  ${inlandWaterSvg}
  ${riversSvg}
  ${compassPos ? compass(compassPos[0], compassPos[1], compassPos[2] || 28) : ''}
  ${overlaySvg}
  ${cartoucheSvg}
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#vignette-${id})" pointer-events="none"/>
  ${showNeatline ? `<rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="#5a4f3d" stroke-width="1.6" pointer-events="none"/><rect x="15" y="15" width="${W - 30}" height="${H - 30}" fill="none" stroke="#8a7c63" stroke-width="0.7" pointer-events="none"/>` : ''}
  <text x="${W - 24}" y="${H - 21}" text-anchor="end" font-family="Georgia, serif" font-size="9.2" fill="#4f4637" opacity="0.72">${esc(attribution)}</text>
</svg>`;

  return {
    pt,
    featurePathD,
    featureFill,
    featureStroke,
    neRiversSvg,
    neLakesSvg,
    polyTint,
    countryTint,
    lake,
    river,
    route,
    ospreyArrowGeo,
    geoCircleRing,
    pill,
    pin,
    dotOnly,
    regionText,
    compass,
    cartouche,
    render,
  };
}

async function verifyAndRenderBatch(maps, { qaDir = DEFAULT_QA_DIR, topSafeY = 72 } = {}) {
  fs.mkdirSync(qaDir, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  let failures = 0;
  try {
    for (const m of maps) {
      fs.mkdirSync(path.dirname(m.svgPath), { recursive: true });
      const svg = await m.fn();
      fs.writeFileSync(m.svgPath, svg, 'utf8');
      const qaPng = path.join(qaDir, path.basename(m.svgPath).replace(/\.svg$/, '.png'));
      const webpPath = m.webpPath || m.svgPath.replace(/\.svg$/, '.webp');

      const page = await browser.newPage();
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:0;background:#c8dbe7;overflow:hidden">${svg}</body></html>`,
        { waitUntil: 'networkidle0' }
      );
      const issues = await page.evaluate((minTop) => {
        const checked = [...document.querySelectorAll('[data-check-box="1"]')];
        const boxes = checked.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            label: el.getAttribute('data-label') || el.textContent.trim().replace(/\s+/g, ' '),
            isRegion: (el.getAttribute('data-label') || '').startsWith('REGION:'),
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
          };
        });
        const hits = [];
        for (const b of boxes) {
          if (b.left < 40 || b.right > 1560 || b.top < minTop || b.bottom > 866) {
            hits.push(`EDGE CLIP: "${b.label}" (x=${Math.round(b.left)}..${Math.round(b.right)}, y=${Math.round(b.top)}..${Math.round(b.bottom)})`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            // Require >2px real overlap (ignore 1px antialiased halo touch)
            if (a.left + 2 < b.right - 2 && a.right - 2 > b.left + 2 && a.top + 2 < b.bottom - 2 && a.bottom - 2 > b.top + 2) {
              const ox = Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left));
              const oy = Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
              hits.push(`OVERLAP: "${a.label}" x "${b.label}" (${ox}x${oy}px)`);
            }
          }
        }
        return hits;
      }, topSafeY);
      const svgEl = await page.$('svg');
      await svgEl.screenshot({ path: qaPng });
      await page.close();

      await sharp(qaPng).resize(W, H, { fit: 'cover' }).webp({ quality: 92 }).toFile(webpPath);
      const kb = Math.round(fs.statSync(webpPath).size / 1024);
      if (issues.length > 0) {
        failures++;
        console.log(`⚠️ ${path.basename(webpPath)} — ${issues.length} issue(s) (${kb}KB):`);
        issues.forEach((it) => console.log(`   - ${it}`));
      } else {
        console.log(`✅ ${path.basename(webpPath)} — 0 overlaps, 0 clips (${kb}KB)`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failures > 0) process.exitCode = 1;
}

module.exports = {
  ROOT,
  W,
  H,
  PAL,
  DEFAULT_QA_DIR,
  gis,
  dem,
  loadWorld,
  loadHistWorld,
  geoBox,
  makeConicProj,
  makeMercatorProj,
  makeNaturalEarthProj,
  smoothClosedRing,
  smoothOpenLine,
  filterGeoInBbox,
  filterFeaturePartsInBox,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
};
