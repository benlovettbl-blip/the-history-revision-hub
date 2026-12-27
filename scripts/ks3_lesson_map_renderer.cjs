/**
 * scripts/ks3_lesson_map_renderer.cjs
 *
 * Shared Natural Earth / US Census d3-geo 1080x740 SVG map renderer for KS3 unit
 * lesson maps (`age_of_revolutions`, `interwar_ww2`, `us_civil_rights`).
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

let _topo10m = null;
let _topo50m = null;
let _land50m = null;
let _neRivers10m = null;
const _histBordersCache = {};

function loadHistBordersGeo(year) {
  const key = String(year);
  if (!_histBordersCache[key]) {
    const fp = path.join(ROOT, 'temp_backups/gis_cache', `world_${key}.geojson`);
    if (fs.existsSync(fp)) {
      const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
      _histBordersCache[key] = rewindForD3({
        type: 'FeatureCollection',
        features: (raw.features || []).filter((f) => f && f.geometry && d3Geo.geoArea(f) < 6),
      });
    } else {
      _histBordersCache[key] = null;
    }
  }
  return _histBordersCache[key];
}

function getNeRivers10m() {
  if (!_neRivers10m) {
    const fp = path.join(ROOT, 'temp_backups/gis_cache/ne_10m_rivers.geojson');
    _neRivers10m = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : null;
  }
  return _neRivers10m;
}

function getTopo10m() {
  if (!_topo10m) {
    _topo10m = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
    );
  }
  return _topo10m;
}

function getTopo50m() {
  if (!_topo50m) {
    _topo50m = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'),
    );
  }
  return _topo50m;
}

function getLand50m() {
  if (!_land50m) {
    const t = getTopo50m();
    _land50m = rewindForD3(topojson.feature(t, t.objects.land));
  }
  return _land50m;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function geoBoxFeature(minLon, minLat, maxLon, maxLat, wrap360 = false) {
  const pts = [];
  const normLon = (l) => (wrap360 && l < 0 ? l + 360 : l);
  const aLon = normLon(minLon);
  const bLon = normLon(maxLon);
  const stepLon = Math.max(0.4, (bLon - aLon) / 12);
  const stepLat = Math.max(0.4, (maxLat - minLat) / 12);
  for (let lon = aLon; lon <= bLon + 1e-6; lon += stepLon) {
    const raw = lon > 180 ? lon - 360 : lon;
    pts.push([raw, minLat], [raw, maxLat]);
  }
  for (let lat = minLat; lat <= maxLat + 1e-6; lat += stepLat) {
    pts.push([minLon, lat], [maxLon, lat]);
  }
  return { type: 'MultiPoint', coordinates: pts };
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

function getSeamlessRegionLand(detail, bounds, pad = 12) {
  const topo = detail === '50m' ? getTopo50m() : getTopo10m();
  const geoms = topo.objects.countries.geometries.filter((g) => {
    const feat = topojson.feature(topo, g);
    return boundsIntersectsBbox(d3Geo.geoBounds(feat), bounds, pad);
  });
  return rewindForD3(topojson.merge(topo, geoms));
}

function getCountryBordersSubset(detail, bounds, pad = 12) {
  const topo = detail === '50m' ? getTopo50m() : getTopo10m();
  const keepSet = new Set();
  for (const g of topo.objects.countries.geometries) {
    const feat = topojson.feature(topo, g);
    if (boundsIntersectsBbox(d3Geo.geoBounds(feat), bounds, pad)) {
      keepSet.add(g);
    }
  }
  return topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b && (keepSet.has(a) || keepSet.has(b)));
}

function renderStyledLessonMap(cfg, outDir) {
  const W = 1080;
  const H = 740;
  const MAP_TOP = 56;
  const MAP_BOT = 688;

  let proj = d3Geo.geoNaturalEarth1();
  if (cfg.rotate) proj = proj.rotate(cfg.rotate);

  if (cfg.fitFeature) {
    proj = proj.fitExtent(
      [
        [24, MAP_TOP + 14],
        [W - 24, MAP_BOT - 14],
      ],
      cfg.fitFeature,
    );
  } else {
    const [minLon, minLat, maxLon, maxLat] = cfg.bounds;
    proj = proj.fitExtent(
      [
        [24, MAP_TOP + 12],
        [W - 24, MAP_BOT - 12],
      ],
      geoBoxFeature(minLon, minLat, maxLon, maxLat, Boolean(cfg.wrap360)),
    );
  }

  const pathGen = d3Geo.geoPath(proj);
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()), 1.0);

  let landD = '';
  if (cfg.useGlobalLand50m) {
    landD = cleanPath(pathGen(getLand50m()), cfg.minStep || 0.7);
  } else if (cfg.customLandFeature) {
    landD = cleanPath(pathGen(cfg.customLandFeature), cfg.minStep || 0.6);
  } else {
    const landSubset = getSeamlessRegionLand(cfg.detail || '10m', cfg.bounds, cfg.pad || 12);
    landD = cleanPath(pathGen(landSubset), cfg.minStep || 0.65);
  }

  let bordersSvg = '';
  if (cfg.historicalBordersYear) {
    const histFc = loadHistBordersGeo(cfg.historicalBordersYear);
    if (histFc) {
      const feats = cfg.bounds
        ? histFc.features.filter((f) => boundsIntersectsBbox(d3Geo.geoBounds(f), cfg.bounds, 8))
        : histFc.features;
      const paths = feats
        .map((f) => cleanPath(pathGen(f), cfg.minStep || 0.65))
        .filter(Boolean)
        .map((d) => `<path d="${d}" fill="none" stroke="#7c6e58" stroke-width="0.8" opacity="0.72"/>`)
        .join('');
      bordersSvg = paths;
    }
  } else if (cfg.showBorders) {
    const mesh = cfg.useGlobalLand50m
      ? topojson.mesh(getTopo50m(), getTopo50m().objects.countries, (a, b) => a !== b)
      : getCountryBordersSubset(cfg.detail || '10m', cfg.bounds, cfg.pad || 12);
    const bD = cleanPath(pathGen(mesh), cfg.minStep || 0.65);
    if (bD) {
      bordersSvg = `<path d="${bD}" fill="none" stroke="#94a3b8" stroke-width="0.7" opacity="0.8"/>`;
    }
  }

  let neRiversSvg = '';
  if (cfg.showNeRivers) {
    const rFc = getNeRivers10m();
    if (rFc) {
      const maxRank = cfg.neRiverMaxRank || 5;
      const feats = rFc.features.filter((f) => {
        const sr = Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99);
        if (sr > maxRank) return false;
        if (!cfg.bounds) return true;
        return boundsIntersectsBbox(d3Geo.geoBounds(f), cfg.bounds, 3);
      });
      neRiversSvg = feats
        .map((f) => {
          const d = cleanPath(pathGen(f), 0.6);
          return d ? `<path d="${d}" fill="none" stroke="#60a5fa" stroke-width="1.05" opacity="0.72"/>` : '';
        })
        .join('');
    }
  }

  let usStatesSvg = '';
  if (cfg.usStates) {
    const excluded = new Set([
      'Alaska',
      'Hawaii',
      'Puerto Rico',
      'United States Virgin Islands',
      'Guam',
      'American Samoa',
      'Commonwealth of the Northern Mariana Islands',
    ]);
    const highlightSet = new Set(cfg.highlightStates || []);
    const highlightFill = cfg.highlightFill || '#fee2e2';
    const baseFill = cfg.baseStateFill || '#f8f4ea';
    const statePaths = [];
    for (const f of cfg.usStates.features) {
      const sName = f.properties && (f.properties.name || f.properties.NAME);
      if (excluded.has(sName)) continue;
      if (cfg.stateFilter && !cfg.stateFilter(sName, f)) continue;
      const d = cleanPath(pathGen(f), cfg.minStep || 0.55);
      if (!d) continue;
      const fill = highlightSet.has(sName) ? highlightFill : baseFill;
      statePaths.push(`<path d="${d}" fill="${fill}" stroke="#64748b" stroke-width="0.85"/>`);
    }
    usStatesSvg = statePaths.join('\n');
  }

  const stateLabelsSvg = (cfg.stateLabels || [])
    .map((sl) => {
      const p = proj([sl.lon, sl.lat]);
      if (!p) return '';
      return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${sl.size || 9.5}" font-weight="800" fill="${sl.fill || '#64748b'}" opacity="0.8">${esc(sl.txt)}</text>`;
    })
    .join('\n');

  const regionZonesSvg = (cfg.zones || [])
    .map((z) => {
      const pts = z.coords.map((c) => proj(c)).filter(Boolean);
      if (pts.length < 3) return '';
      const d = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}Z`;
      const lx = z.labelLonLat ? proj(z.labelLonLat) : null;
      return `
        <path d="${d}" fill="${z.fill}" fill-opacity="${z.opacity ?? 0.22}" stroke="${z.stroke || z.fill}" stroke-width="1.5" stroke-dasharray="${z.dash || '4 3'}" ${landD ? `clip-path="url(#land-clip-${cfg.id})"` : ''}/>
        ${lx ? `<text x="${lx[0].toFixed(1)}" y="${lx[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${z.fontSize || 10}" font-weight="800" fill="${z.textFill || z.stroke || '#0f172a'}" letter-spacing="0.4">${esc(z.label)}</text>` : ''}`;
    })
    .join('\n');

  const riversSvg = (cfg.rivers || [])
    .map((r) => {
      const d = cleanPath(pathGen({ type: 'LineString', coordinates: r.coords }), 0.3);
      if (!d) return '';
      const lp = r.labelAt ? proj(r.labelAt) : null;
      return `
        <path d="${d}" fill="none" stroke="#60a5fa" stroke-width="${r.width || 2.1}" stroke-linecap="round" opacity="0.85"/>
        ${lp ? `<text x="${lp[0].toFixed(1)}" y="${lp[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" font-style="italic" font-weight="700" fill="#1d4ed8">${esc(r.name)}</text>` : ''}`;
    })
    .join('\n');

  const seaLabelsSvg = (cfg.seaLabels || [])
    .map((s) => {
      const p = proj([s.lon, s.lat]);
      if (!p) return '';
      return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-size="${s.size || 11}" font-style="italic" font-weight="700" fill="#1e40af" opacity="0.72" letter-spacing="1">${esc(s.label)}</text>`;
    })
    .join('\n');

  const routesSvg = (cfg.routes || [])
    .map((rt) => {
      const d = cleanPath(pathGen({ type: 'LineString', coordinates: rt.coords }), 0.3);
      if (!d) return '';
      return `<path d="${d}" fill="none" stroke="${rt.color}" stroke-width="${rt.width || 2.8}" stroke-dasharray="${rt.dash || '7 4'}" stroke-linecap="round" opacity="0.92"/>`;
    })
    .join('\n');

  const secondaryCitiesSvg = (cfg.secondaryCities || [])
    .map((c) => {
      const p = proj([c.lon, c.lat]);
      if (!p) return '';
      const dx = c.dx ?? 8;
      const dy = c.dy ?? 4;
      const anchor = c.anchor || (dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start');
      return `
        <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#ffffff" stroke="#334155" stroke-width="1.8"/>
        <g data-check-box="1">
          <rect x="${(p[0] + dx - (anchor === 'end' ? c.w || 84 : anchor === 'middle' ? (c.w || 84) / 2 : 2)).toFixed(1)}" y="${(p[1] + dy - 11).toFixed(1)}" width="${c.w || 84}" height="15" rx="3" fill="#ffffff" fill-opacity="0.90" stroke="#cbd5e1" stroke-width="0.8"/>
          <text x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" text-anchor="${anchor}" font-family="Inter, Arial, sans-serif" font-size="10.2" font-weight="700" fill="#1e293b">${esc(c.name)}</text>
        </g>`;
    })
    .join('\n');

  const exportedPins = [];
  const pinsSvg = (cfg.pins || [])
    .map((p, idx) => {
      const n = idx + 1;
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;

      exportedPins.push({
        num: n,
        id: `spot-${n}`,
        x: Number(((px / W) * 100).toFixed(1)),
        y: Number(((py / H) * 100).toFixed(1)),
        color: p.color || '#b45309',
        title: p.title,
      });

      return `
        <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${p.color || '#1e3a8a'}" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="${p.color || '#b45309'}" stroke="#ffffff" stroke-width="2.2"/>
        <text x="${px.toFixed(1)}" y="${(py + 3.8).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="900" fill="#ffffff">${n}</text>
        <g data-check-box="1">
          <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" fill-opacity="0.96" stroke="${p.color || '#1e3a8a'}" stroke-width="1.8"/>
          <text x="${p.bx + 9}" y="${p.by + 18}" font-family="Inter, Arial, sans-serif" font-size="11.0" font-weight="900" fill="#0f172a">${n}. ${esc(p.title)}</text>
          <text x="${p.bx + 9}" y="${p.by + 34}" font-family="Inter, Arial, sans-serif" font-size="9.6" font-weight="600" fill="#334155">${esc(p.sub)}</text>
        </g>`;
    })
    .join('\n');

  const legendItems = cfg.legend || [];
  const legendBoxW = cfg.legendW || 246;
  const legendBoxH = 26 + legendItems.length * 18;
  const legendX = cfg.legendX ?? 18;
  const legendY = cfg.legendY ?? MAP_BOT - legendBoxH - 12;
  const legendSvg = legendItems.length
    ? `
      <g data-check-box="1">
        <rect x="${legendX}" y="${legendY}" width="${legendBoxW}" height="${legendBoxH}" rx="7" fill="#ffffff" fill-opacity="0.95" stroke="#94a3b8" stroke-width="1.4"/>
        <text x="${legendX + 10}" y="${legendY + 17}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="900" fill="#0f172a" letter-spacing="0.6">MAP KEY</text>
        ${legendItems
          .map((item, li) => {
            const iy = legendY + 32 + li * 18;
            if (item.kind === 'zone') {
              return `
                <rect x="${legendX + 10}" y="${iy - 9}" width="16" height="10" rx="2" fill="${item.color}" fill-opacity="0.45" stroke="${item.stroke || item.color}" stroke-width="1.2"/>
                <text x="${legendX + 32}" y="${iy}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="700" fill="#1e293b">${esc(item.label)}</text>`;
            }
            return `
              <line x1="${legendX + 10}" y1="${iy - 4}" x2="${legendX + 28}" y2="${iy - 4}" stroke="${item.color}" stroke-width="3" stroke-dasharray="${item.dash || '6 3'}"/>
              <text x="${legendX + 34}" y="${iy}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="700" fill="#1e293b">${esc(item.label)}</text>`;
          })
          .join('\n')}
      </g>`
    : '';

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <defs>
    <clipPath id="canvas-clip-${cfg.id}">
      <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/>
    </clipPath>
    ${landD ? `<clipPath id="land-clip-${cfg.id}"><path d="${landD}"/></clipPath>` : ''}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#dbeafe"/>
  <g clip-path="url(#canvas-clip-${cfg.id})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.75"/>
    ${landD ? `<path d="${landD}" fill="${cfg.landFill || '#f8f4ea'}" stroke="#475569" stroke-width="1.2"/>` : ''}
    ${bordersSvg}
    ${usStatesSvg}
    ${stateLabelsSvg}
    ${regionZonesSvg}
    ${neRiversSvg}
    ${riversSvg}
    ${seaLabelsSvg}
    ${routesSvg}
    ${secondaryCitiesSvg}
    ${legendSvg}
    ${pinsSvg}
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f2440"/>
  <text x="24" y="22" font-family="Inter, Arial, sans-serif" font-size="10.8" font-weight="800" fill="#fbbf24" letter-spacing="1.1">${esc(cfg.eyebrow)}</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="17.8" font-weight="900" fill="#ffffff">${esc(cfg.title)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${H - MAP_BOT}" fill="#0f2440"/>
  <text x="24" y="${MAP_BOT + 31}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="700" fill="#f8fafc">${esc(cfg.footer)}</text>
</svg>`;

  const outPath = path.join(outDir, cfg.filename);
  fs.writeFileSync(outPath, svg, 'utf8');
  return { outPath, exportedPins };
}

async function compileLessonMapBatch(configs, outDir, shotDir, pinsOutPath, unitIdPrefix) {
  const exportedAllPins = {};
  const failures = [];
  for (const cfg of configs) {
    const { outPath, exportedPins } = renderStyledLessonMap(cfg, outDir);
    const pngPath = path.join(shotDir, cfg.filename.replace(/\.svg$/i, '.png'));
    try {
      await verifyAndScreenshotSvg(outPath, pngPath, 1080);
      console.log(`✅ Verified ${cfg.filename} (0 overlaps / 0 clips)`);
    } catch (err) {
      failures.push(err.message);
      console.error(`❌ ${err.message}`);
    }
    exportedAllPins[cfg.lessonKey] = {
      svgUrl: `/images/${unitIdPrefix}/maps/${cfg.filename}`,
      pins: exportedPins,
    };
  }
  fs.writeFileSync(pinsOutPath, JSON.stringify(exportedAllPins, null, 2), 'utf8');
  console.log(`✅ Exported pin coordinates -> ${path.relative(ROOT, pinsOutPath)}`);
  if (failures.length > 0) {
    throw new Error(`${failures.length} map(s) failed collision/clip checks`);
  }
}

module.exports = {
  ROOT,
  d3Geo,
  topojson,
  rewindForD3,
  cleanPath,
  getTopo50m,
  geoBoxFeature,
  renderStyledLessonMap,
  compileLessonMapBatch,
};
