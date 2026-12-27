/**
 * scripts/lib/era_atlas_kit.cjs
 *
 * Shared pure-vector Historical GIS Era Atlas Kit for HistoryStep (1400x840).
 * Replaces hand-coded straight-line polygons, 1:50m coarse coastlines, and anachronistic
 * 2026 borders with real cached Historical GIS (world_1914/1920/1938/1945/1960),
 * German Bundesländer (FRG/GDR/Rhineland), NE 1:10m coastlines/rivers/lakes,
 * and NE 1:50m admin-1 US states.
 *
 * Pure lightweight vector SVG (zero embedded base64 rasters) so desktop SVG stays fast
 * and sharp/librsvg rasterizes mobile .webp companions cleanly.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const puppeteer = require('puppeteer');
const gis = require('../gis_atlas_helper.cjs');

const { ROOT, GIS_CACHE, cleanPath, rewindForD3 } = gis;

const W = 1400;
const H = 840;
const MAP_TOP = 64;
const FOOTER_H = 68;
const MAP_BOT = H - FOOTER_H;

const PAL = {
  ocean0: '#dceaf3',
  ocean1: '#cbe0ee',
  ocean2: '#b8d1e3',
  graticule: '#aac4d7',
  land: '#f2ead9',
  landBorder: '#7c6e58',
  coast: '#5f5340',
  river: '#5280a3',
  lakeFill: '#cbe0ee',
  lakeStroke: '#5d84a0',
  // Historical tints (refined museum-grade archival palette)
  crimson: '#d9786b',
  crimsonFill: '#f1c6be',
  crimsonStroke: '#8a2b20',
  crimsonDark: '#7f1d1d',
  sapphire: '#4a7ab0',
  sapphireFill: '#c9dcf0',
  sapphireStroke: '#1e4670',
  ochre: '#d4a64c',
  ochreFill: '#f4e2b3',
  ochreStroke: '#8c6216',
  sage: '#7d9b6b',
  sageFill: '#d3e4c9',
  sageStroke: '#3f5f30',
  amber: '#d97706',
  amberFill: '#f8d5a8',
  amberStroke: '#9a3412',
  purple: '#7c5394',
  purpleFill: '#dfd0ea',
  purpleStroke: '#5b2d7a',
  slate: '#64748b',
  slateFill: '#dde3ea',
  slateStroke: '#334155',
  gold: '#f59e0b',
  headerBg: '#0f1c2e',
  ink: '#16202e',
  muted: '#425061',
};

const _cache = {};

function loadWorld10m() {
  if (!_cache.world10m) {
    const topo = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8')
    );
    const raw = topojson.feature(topo, topo.objects.countries);
    const fc = rewindForD3({
      type: 'FeatureCollection',
      features: raw.features.filter(
        (f) => f && f.geometry && f.properties?.name !== 'Maldives' && d3Geo.geoArea(f) < 6
      ),
    });
    const landFeats = fc.features;
    const coastMesh = topojson.mesh(
      topo,
      topo.objects.countries,
      (a, b) => a === b && a.properties?.name !== 'Maldives'
    );
    _cache.world10m = { topo, fc, landFeats, coastMesh };
  }
  return _cache.world10m;
}

function loadHistWorld(year) {
  const key = `hist_${year}`;
  if (!_cache[key]) {
    const fp = path.join(GIS_CACHE, `world_${year}.geojson`);
    if (!fs.existsSync(fp)) {
      throw new Error(`Missing ${fp}. Run: node scripts/ensure_historical_gis_cache.cjs`);
    }
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
    _cache[key] = rewindForD3({
      type: 'FeatureCollection',
      features: (raw.features || []).filter((f) => f && f.geometry && d3Geo.geoArea(f) < 6),
    });
  }
  return _cache[key];
}

function loadRivers10m() {
  if (!_cache.rivers10m) {
    _cache.rivers10m = JSON.parse(fs.readFileSync(path.join(GIS_CACHE, 'ne_10m_rivers.geojson'), 'utf8'));
  }
  return _cache.rivers10m;
}

function loadLakes10m() {
  if (!_cache.lakes10m) {
    _cache.lakes10m = rewindForD3(JSON.parse(fs.readFileSync(path.join(GIS_CACHE, 'ne_10m_lakes.geojson'), 'utf8')));
  }
  return _cache.lakes10m;
}

function loadDeLaender() {
  if (!_cache.deLaender) {
    _cache.deLaender = rewindForD3(JSON.parse(fs.readFileSync(path.join(GIS_CACHE, 'de_bundeslaender.geo.json'), 'utf8')));
  }
  return _cache.deLaender;
}

function loadAdmin1States50m() {
  if (!_cache.admin1) {
    _cache.admin1 = rewindForD3(
      JSON.parse(fs.readFileSync(path.join(GIS_CACHE, 'ne_50m_admin_1_states_provinces_lakes.geojson'), 'utf8'))
    );
  }
  return _cache.admin1;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function byNames(fc, names) {
  const set = new Set(Array.isArray(names) ? names : [names]);
  return (fc.features || []).filter((f) => set.has(f.properties?.NAME || f.properties?.name));
}

function bySubject(fc, subjects) {
  const set = new Set(Array.isArray(subjects) ? subjects : [subjects]);
  return (fc.features || []).filter((f) => set.has(f.properties?.SUBJECTO || f.properties?.PARTOF));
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

function filterGeoInBbox(fc, bbox, pad = 2) {
  return (fc.features || []).filter((f) => {
    if (!f || !f.geometry) return false;
    return boundsIntersectsBbox(d3Geo.geoBounds(f), bbox, pad);
  });
}

function smoothClosedRing(coords, iterations = 2) {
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

function smoothOpenLine(coords, iterations = 2) {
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

// Shared Weimar 1919/1920 + German Bundesländer helpers
function getDeLaenderByIds(ids) {
  const set = new Set(ids);
  return loadDeLaender().features.filter((f) => set.has(f.properties?.id));
}

function getWeimar1920Features() {
  const fc1920 = loadHistWorld('1920');
  return fc1920.features.filter((f) => {
    const n = f.properties?.NAME || '';
    if (n === 'Germany' || n === 'East Prussia') return true;
    if (!n && f.geometry) {
      const [lon, lat] = d3Geo.geoCentroid(f);
      if (lon > 13.0 && lon < 13.9 && lat > 54.1 && lat < 54.8) return true;
    }
    return false;
  });
}

function getColdWarGermanStates() {
  const gdrIds = ['DE-MV', 'DE-BB', 'DE-BE', 'DE-ST', 'DE-SN', 'DE-TH'];
  const frgIds = ['DE-SH', 'DE-HH', 'DE-NI', 'DE-HB', 'DE-NW', 'DE-HE', 'DE-RP', 'DE-SL', 'DE-BW', 'DE-BY'];
  return {
    frg: getDeLaenderByIds(frgIds),
    gdr: getDeLaenderByIds(gdrIds),
  };
}

function makeConicProj(lonMin, latMin, lonMax, latMax, centerLon = 13.0, parallels = [46, 54], pad = [28, 16]) {
  const box = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]],
    },
  };
  return d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent([[pad[0], MAP_TOP + pad[1]], [W - pad[0], MAP_BOT - pad[1]]], box)
    .clipExtent([[-14, MAP_TOP - 14], [W + 14, MAP_BOT + 14]]);
}

function makeMercatorProj(lonMin, latMin, lonMax, latMax, pad = [28, 16]) {
  const box = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]],
    },
  };
  return d3Geo
    .geoMercator()
    .fitExtent([[pad[0], MAP_TOP + pad[1]], [W - pad[0], MAP_BOT - pad[1]]], box)
    .clipExtent([[-14, MAP_TOP - 14], [W + 14, MAP_BOT + 14]]);
}

function makeEquirectProj(lonMin, latMin, lonMax, latMax, pad = [22, 14]) {
  const box = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]],
    },
  };
  return d3Geo
    .geoEquirectangular()
    .fitExtent([[pad[0], MAP_TOP + pad[1]], [W - pad[0], MAP_BOT - pad[1]]], box)
    .clipExtent([[-14, MAP_TOP - 14], [W + 14, MAP_BOT + 14]]);
}

function createEraAtlasContext({ mapId, proj, bbox, gratStep = [5, 5] }) {
  const world = loadWorld10m();
  const pg = d3Geo.geoPath(proj);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;
  const landFeats = bbox ? filterGeoInBbox(world.fc, bbox, 10) : world.landFeats;
  const landPaths = landFeats.map((f) => cleanPath(pg(f), 0.65)).filter(Boolean);
  const landClipInner = landPaths.map((d) => `<path d="${d}"/>`).join('');
  const baseLandSvg = landPaths.map((d) => `<path d="${d}" fill="${PAL.land}" stroke="none"/>`).join('');
  const coastD = cleanPath(pg(world.coastMesh), 0.65);
  const coastSvg = coastD
    ? `<path d="${coastD}" fill="none" stroke="${PAL.coast}" stroke-width="1.05" stroke-linejoin="round" opacity="0.9"/>`
    : '';
  const gratD = cleanPath(pg(d3Geo.geoGraticule().step(gratStep)()), 1.0);

  const featurePathD = (feat, minStep = 0.55) => (feat ? cleanPath(pg(feat), minStep) : '');

  const featureFill = (featOrList, fill, opacity = 0.9, stroke = '', strokeWidth = 1.0, dash = '', minStep = 0.55) => {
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

  const featureStroke = (featOrList, stroke = PAL.landBorder, strokeWidth = 0.95, dash = '', opacity = 0.78, minStep = 0.55) => {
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

  const polyTint = (coords, fill, opacity = 0.5, stroke = '', strokeWidth = 1.2, dash = '') => {
    const geo = rewindForD3({ type: 'Polygon', coordinates: [coords] });
    const d = cleanPath(pg(geo), 0.6);
    if (!d) return '';
    const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"` : '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}${da}/>`;
  };

  const neRiversSvg = ({ maxScaleRank = 6, width = 1.35, opacity = 0.74, color = PAL.river } = {}) => {
    const fc = loadRivers10m();
    const feats = (bbox ? filterGeoInBbox(fc, bbox, 4) : fc.features).filter((f) => {
      const sr = Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99);
      return sr <= maxScaleRank;
    });
    return feats
      .map((f) => {
        const d = cleanPath(pg(f), 0.6);
        if (!d) return '';
        const sr = Number(f.properties?.scalerank ?? 5);
        const sw = sr <= 2 ? width * 1.28 : sr <= 4 ? width * 1.0 : width * 0.76;
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
      })
      .join('');
  };

  const neLakesSvg = ({ minAreaDeg = 0.05, fill = PAL.lakeFill, stroke = PAL.lakeStroke, strokeWidth = 0.8 } = {}) => {
    const fc = loadLakes10m();
    const feats = (bbox ? filterGeoInBbox(fc, bbox, 3) : fc.features).filter((f) => {
      const area = d3Geo.geoArea(f) * (180 / Math.PI) * (180 / Math.PI);
      return area >= minAreaDeg;
    });
    return feats
      .map((f) => {
        const d = cleanPath(pg(f), 0.55);
        return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>` : '';
      })
      .join('');
  };

  const usStatesSvg = ({ highlightSet = new Set(), highlightFill = PAL.amberFill, highlightStroke = PAL.amberStroke, baseFill = PAL.land, baseStroke = '#8c7f69', baseWidth = 0.85 } = {}) => {
    const fc = loadAdmin1States50m();
    const excl = new Set(['Alaska', 'Hawaii', 'Puerto Rico']);
    return fc.features
      .filter((f) => (f.properties?.adm0_a3 === 'USA' || f.properties?.iso_a2 === 'US') && !excl.has(f.properties?.name))
      .map((f) => {
        const nm = f.properties?.name || '';
        const d = cleanPath(pg(f), 0.55);
        if (!d) return '';
        const hi = highlightSet.has(nm);
        return `<path d="${d}" fill="${hi ? highlightFill : baseFill}" fill-opacity="${hi ? 0.88 : 1.0}" stroke="${hi ? highlightStroke : baseStroke}" stroke-width="${hi ? 1.25 : baseWidth}" stroke-linejoin="round"/>`;
      })
      .join('');
  };

  const routeLine = (coords, color, width = 2.6, dash = '', markerId = '', smooth = true, halo = false) => {
    const lineCoords = smooth && coords.length >= 3 ? smoothOpenLine(coords, 2) : coords;
    const d = cleanPath(pg({ type: 'LineString', coordinates: lineCoords }), 0.55);
    if (!d) return '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    const mk = markerId ? ` marker-end="url(#${markerId})"` : '';
    const h = halo
      ? `<path d="${d}" fill="none" stroke="rgba(255,252,244,0.88)" stroke-width="${(width + 3.0).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
    return `${h}<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${mk}/>`;
  };

  const seaLabel = (lon, lat, text) => {
    const p = proj([lon, lat]);
    if (!p) return '';
    return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${esc(text)}</text>`;
  };

  const polLabel = (lon, lat, text, fontSize = null) => {
    const p = proj([lon, lat]);
    if (!p) return '';
    const fsAttr = fontSize ? ` font-size="${fontSize}"` : '';
    return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" class="pol-lbl"${fsAttr} data-check-box="1">${esc(text)}</text>`;
  };

  const cityDot = (lon, lat, label, dx = 9, dy = 4, anchor = 'start', r = 4.2, fill = '#0f172a') => {
    const p = proj([lon, lat]);
    if (!p) return '';
    const [x, y] = p;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>` +
      `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl" data-check-box="1">${esc(label)}</text>`;
  };

  const pinOnly = (num, lon, lat, color = PAL.crimsonDark, r = 10.5) => {
    const p = proj([lon, lat]);
    if (!p) return '';
    const [px, py] = p;
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="2" data-check-box="1"/>` +
      `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${esc(num)}</text>`;
  };

  const pinAndCallout = ({ num, lon, lat, boxX, boxY, boxW, boxH = 48, color, title, sub }) => {
    const p = proj([lon, lat]);
    if (!p) return '';
    const [px, py] = p;
    const nearX = Math.max(boxX, Math.min(boxX + boxW, px));
    const nearY = Math.max(boxY, Math.min(boxY + boxH, py));
    return `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="1.9" stroke-dasharray="4,2.5"/>` +
      `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10.8" fill="${color}" stroke="#ffffff" stroke-width="2" data-check-box="1"/>` +
      `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${esc(num)}</text>` +
      `<g data-check-box="1">` +
      `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="rgba(255,253,248,0.97)" stroke="${color}" stroke-width="1.9"/>` +
      `<rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>` +
      `<text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>` +
      `<text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>` +
      `</g>`;
  };

  const legendBox = ({ x = 24, y = 80, w = 330, title, items = [], note = '' }) => {
    const rowH = 20;
    const h = 34 + items.length * rowH + (note ? 20 : 8);
    const rowsSvg = items
      .map((it, idx) => {
        const ry = y + 36 + idx * rowH;
        if (it.type === 'line') {
          const da = it.dash ? ` stroke-dasharray="${it.dash}"` : '';
          return `<line x1="${x + 14}" y1="${ry + 4}" x2="${x + 40}" y2="${ry + 4}" stroke="${it.color}" stroke-width="2.8"${da}/>` +
            `<text x="${x + 48}" y="${ry + 8}" class="leg-item">${esc(it.label)}</text>`;
        }
        if (it.type === 'dot') {
          return `<circle cx="${x + 23}" cy="${ry + 4}" r="5" fill="${it.color}" stroke="#ffffff" stroke-width="1.2"/>` +
            `<text x="${x + 38}" y="${ry + 8}" class="leg-item">${esc(it.label)}</text>`;
        }
        const fillVal = it.pattern ? `url(#${it.pattern})` : it.color;
        return `<rect x="${x + 14}" y="${ry - 1}" width="18" height="11" rx="1.5" fill="${fillVal}" stroke="${it.stroke || '#5a4e3c'}" stroke-width="1"/>` +
          `<text x="${x + 38}" y="${ry + 8}" class="leg-item">${esc(it.label)}</text>`;
      })
      .join('');
    const noteSvg = note
      ? `<text x="${x + 14}" y="${y + 36 + items.length * rowH + 10}" class="leg-note">${esc(note)}</text>`
      : '';
    return `<g data-check-box="1">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(252,249,241,0.96)" stroke="#2e3a4b" stroke-width="1.5"/>
      <text x="${x + 14}" y="${y + 20}" class="leg-hdr">${esc(title)}</text>
      ${rowsSvg}
      ${noteSvg}
    </g>`;
  };

  const render = ({
    eyebrow,
    title,
    pillText,
    footerBadge,
    footerLeft,
    footerSub,
    attribution = 'HistoryStep GIS • Natural Earth 1:10m &amp; Historical-Basemaps (PD)',
    territoriesSvg = '',
    baseLandOverrideSvg = '',
    bordersSvg = '',
    inlandWaterSvg = '',
    riversSvg = '',
    overlaySvg = '',
    legendSvg = '',
    extraDefs = '',
  }) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.3px; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 19.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fef3c7; letter-spacing: 0.9px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 11.8px; font-style: italic; font-weight: 700; fill: #2c5775; letter-spacing: 1.2px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #3a342a; letter-spacing: 1.1px; paint-order: stroke; stroke: rgba(248,242,228,0.88); stroke-width: 3.2px; stroke-linejoin: round; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 800; fill: #16202e; paint-order: stroke; stroke: rgba(255,253,247,0.95); stroke-width: 3.2px; stroke-linejoin: round; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.5px; font-weight: 600; fill: #253344; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 900; fill: #0f1c2e; letter-spacing: 0.8px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.7px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.9px; font-weight: 500; fill: #cbd5e1; }
      .ftr-attr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 500; fill: #94a3b8; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 900; fill: #0f1c2e; letter-spacing: 0.8px; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.6px; font-weight: 700; fill: #1e293b; }
      .leg-note { font-family: Georgia, serif; font-style: italic; font-size: 9.2px; fill: #475569; }
    ]]></style>
    <radialGradient id="ocean_${mapId}" cx="50%" cy="48%" r="72%">
      <stop offset="0%" stop-color="${PAL.ocean0}"/>
      <stop offset="70%" stop-color="${PAL.ocean1}"/>
      <stop offset="100%" stop-color="${PAL.ocean2}"/>
    </radialGradient>
    <pattern id="hatch-lost-${mapId}" width="7" height="7" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#f1c6be" fill-opacity="0.82"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#991b1b" stroke-width="1.9" stroke-opacity="0.65"/>
    </pattern>
    <pattern id="hatch-dmz-${mapId}" width="7" height="7" patternTransform="rotate(-45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#f6d8a6" fill-opacity="0.68"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#9a3412" stroke-width="1.6" stroke-opacity="0.58"/>
    </pattern>
    <pattern id="hatch-ruhr-${mapId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#efc8b1" fill-opacity="0.8"/>
      <line x1="0" y1="0" x2="6" y2="0" stroke="#7f1d1d" stroke-width="1.5" stroke-opacity="0.72"/>
      <line x1="0" y1="0" x2="0" y2="6" stroke="#1e3a8a" stroke-width="1.5" stroke-opacity="0.72"/>
    </pattern>
    <clipPath id="${frameClipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="${landClipId}">${landClipInner}</clipPath>
    <marker id="arr_red_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#991b1b"/>
    </marker>
    <marker id="arr_blue_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr_amber_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <marker id="arr_green_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/>
    </marker>
    ${extraDefs}
  </defs>

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="url(#ocean_${mapId})"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="${PAL.graticule}" stroke-width="0.65" opacity="0.52"/>
    ${baseLandOverrideSvg || baseLandSvg}
    <g clip-path="url(#${landClipId})">
      ${territoriesSvg}
    </g>
    ${bordersSvg}
    ${coastSvg}
    ${inlandWaterSvg}
    ${riversSvg}
    ${overlaySvg}
    ${legendSvg}
  </g>

  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="${PAL.headerBg}"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="${PAL.gold}" stroke-width="2.5"/>
  <text x="24" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="24" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 268}" y="16" width="244" height="32" rx="16" fill="#1b2b42" stroke="${PAL.gold}" stroke-width="1.3" data-pill-rect="1"/>
  <text x="${W - 146}" y="36" text-anchor="middle" class="hdr-pill" data-pill-text="1">${esc(pillText)}</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="${PAL.headerBg}"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="${PAL.gold}" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 18}" width="144" height="26" rx="4" fill="#fbbf24" data-badge-rect="1"/>
  <text x="96" y="${MAP_BOT + 35}" text-anchor="middle" class="ftr-badge" data-badge-text="1">${esc(footerBadge)}</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
  <text x="${W - 22}" y="${MAP_BOT + 54}" text-anchor="end" class="ftr-attr">${attribution}</text>
</svg>`;

  return {
    frameClipId,
    landClipId,
    featurePathD,
    featureFill,
    featureStroke,
    polyTint,
    neRiversSvg,
    neLakesSvg,
    usStatesSvg,
    routeLine,
    seaLabel,
    polLabel,
    cityDot,
    pinOnly,
    pinAndCallout,
    legendBox,
    render,
  };
}

async function verifySvgBatch(items, { qaDir, width = W, height = H, mapTop = MAP_TOP, mapBot = MAP_BOT, savePng = false } = {}) {
  if (qaDir) fs.mkdirSync(qaDir, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  let failures = 0;
  try {
    for (const item of items) {
      fs.mkdirSync(path.dirname(item.outSvg), { recursive: true });
      const svg = await item.build();
      if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/i.test(svg)) {
        throw new Error(`Unescaped '&' in ${path.basename(item.outSvg)}`);
      }
      fs.writeFileSync(item.outSvg, svg, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: width + 40, height: height + 40, deviceScaleFactor: 2 });
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:0;background:#fff;overflow:hidden">${svg}</body></html>`,
        { waitUntil: 'load', timeout: 90000 }
      );
      const issues = await page.evaluate(({ w, top, bot }) => {
        const hits = [];
        const checked = [...document.querySelectorAll('[data-check-box="1"]')];
        const boxes = checked.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            label: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44),
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
          };
        });
        for (const b of boxes) {
          if (b.left < 6 || b.right > w - 6 || b.top < top + 2 || b.bottom > bot - 2) {
            hits.push(`CLIP: "${b.label}" (x=${Math.round(b.left)}..${Math.round(b.right)}, y=${Math.round(b.top)}..${Math.round(b.bottom)})`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            if (a.left + 2 < b.right - 2 && a.right - 2 > b.left + 2 && a.top + 2 < b.bottom - 2 && a.bottom - 2 > b.top + 2) {
              const ox = Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left));
              const oy = Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
              hits.push(`OVERLAP: "${a.label}" x "${b.label}" (${ox}x${oy}px)`);
            }
          }
        }
        // Check pill/badge text stays inside rect
        const pRect = document.querySelector('[data-pill-rect="1"]');
        const pTxt = document.querySelector('[data-pill-text="1"]');
        if (pRect && pTxt) {
          const rr = pRect.getBoundingClientRect();
          const tr = pTxt.getBoundingClientRect();
          if (tr.left < rr.left + 3 || tr.right > rr.right - 3) {
            hits.push(`PILL OVERFLOW: "${pTxt.textContent.trim()}"`);
          }
        }
        const bRect = document.querySelector('[data-badge-rect="1"]');
        const bTxt = document.querySelector('[data-badge-text="1"]');
        if (bRect && bTxt) {
          const rr = bRect.getBoundingClientRect();
          const tr = bTxt.getBoundingClientRect();
          if (tr.left < rr.left + 3 || tr.right > rr.right - 3) {
            hits.push(`BADGE OVERFLOW: "${bTxt.textContent.trim()}"`);
          }
        }
        return hits;
      }, { w: width, top: mapTop, bot: mapBot });

      if (savePng && qaDir) {
        const el = await page.$('svg');
        await el.screenshot({ path: path.join(qaDir, path.basename(item.outSvg).replace(/\.svg$/, '.png')) });
      }
      await page.close();

      const kb = Math.round(Buffer.byteLength(svg) / 1024);
      if (issues.length > 0) {
        failures++;
        console.log(`⚠️ ${path.basename(item.outSvg)} (${kb}KB) — ${issues.length} issue(s):`);
        issues.forEach((it) => console.log(`   - ${it}`));
      } else {
        console.log(`✅ ${path.basename(item.outSvg)} (${kb}KB) — 0 overlaps, 0 clips`);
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
  MAP_TOP,
  FOOTER_H,
  MAP_BOT,
  PAL,
  esc,
  loadWorld10m,
  loadHistWorld,
  loadRivers10m,
  loadLakes10m,
  loadDeLaender,
  loadAdmin1States50m,
  byNames,
  bySubject,
  filterGeoInBbox,
  smoothClosedRing,
  smoothOpenLine,
  getDeLaenderByIds,
  getWeimar1920Features,
  getColdWarGermanStates,
  makeConicProj,
  makeMercatorProj,
  makeEquirectProj,
  createEraAtlasContext,
  verifySvgBatch,
};
