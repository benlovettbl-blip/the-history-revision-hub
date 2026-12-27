#!/usr/bin/env node
/**
 * scripts/ensure_historical_gis_cache.cjs
 *
 * Bootstraps public-domain Historical GIS & Natural Earth 1:10m vector datasets
 * into `temp_backups/gis_cache/` so `gis_atlas_helper.cjs` and `cinema_map_kit.cjs`
 * run identically on any workstation (Surface Pro 11 or Helios 300).
 *
 * Sources (100% Public Domain / CC0 / MIT):
 *  - aourednik/historical-basemaps (world_1914..1989)
 *  - nvkelso/natural-earth-vector (ne_10m_admin_0_countries, rivers, lakes)
 *  - isellsoap/deutschlandGeoJSON (de_bundeslaender, normalized `properties.id = "DE-*"`)
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GIS_CACHE = path.join(ROOT, 'temp_backups', 'gis_cache');
fs.mkdirSync(GIS_CACHE, { recursive: true });

const DATASETS = [
  {
    file: 'world_bc500.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_bc500.geojson',
  },
  {
    file: 'world_bc323.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_bc323.geojson',
  },
  {
    file: 'world_bc1.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_bc1.geojson',
  },
  {
    file: 'world_1492.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1492.geojson',
  },
  {
    file: 'world_1530.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1530.geojson',
  },
  {
    file: 'world_1715.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1715.geojson',
  },
  {
    file: 'world_1783.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1783.geojson',
  },
  {
    file: 'world_1914.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1914.geojson',
  },
  {
    file: 'world_1920.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1920.geojson',
  },
  {
    file: 'world_1938.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1938.geojson',
  },
  {
    file: 'world_1945.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1945.geojson',
  },
  {
    file: 'world_1960.geojson',
    url: 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1960.geojson',
  },
  {
    file: 'ne_10m_countries.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson',
  },
  {
    file: 'ne_10m_rivers.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson',
  },
  {
    file: 'ne_10m_lakes.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson',
  },
  {
    file: 'ne_50m_admin_1_states_provinces_lakes.geojson',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces_lakes.geojson',
  },
  {
    file: 'de_bundeslaender.geo.json',
    url: 'https://raw.githubusercontent.com/isellsoap/deutschlandGeoJSON/main/2_bundeslaender/2_hoch.geo.json',
    normalize: normalizeBundeslaender,
  },
];

const LAND_ID_MAP = {
  'baden-württemberg': 'DE-BW',
  bayern: 'DE-BY',
  berlin: 'DE-BE',
  brandenburg: 'DE-BB',
  bremen: 'DE-HB',
  hamburg: 'DE-HH',
  hessen: 'DE-HE',
  'mecklenburg-vorpommern': 'DE-MV',
  niedersachsen: 'DE-NI',
  'nordrhein-westfalen': 'DE-NW',
  'rheinland-pfalz': 'DE-RP',
  saarland: 'DE-SL',
  sachsen: 'DE-SN',
  'sachsen-anhalt': 'DE-ST',
  'schleswig-holstein': 'DE-SH',
  thüringen: 'DE-TH',
};

function normalizeBundeslaender(json) {
  if (!json || !Array.isArray(json.features)) return json;
  for (const f of json.features) {
    const p = f.properties || (f.properties = {});
    const nm = String(p.name || p.NAME_1 || p.GEN || '').trim().toLowerCase();
    if (!p.id && LAND_ID_MAP[nm]) {
      p.id = LAND_ID_MAP[nm];
    } else if (typeof p.id === 'string' && !p.id.startsWith('DE-') && LAND_ID_MAP[nm]) {
      p.id = LAND_ID_MAP[nm];
    }
  }
  return json;
}

async function fetchDataset(ds) {
  const outPath = path.join(GIS_CACHE, ds.file);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
    const data = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    const count = Array.isArray(data.features) ? data.features.length : 0;
    const kb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`⚡ Cached ${ds.file} (${count} features, ${kb} KB)`);
    return;
  }
  const resp = await fetch(ds.url, {
    headers: { 'User-Agent': 'HistoryStepBot/1.0 (https://historystep.co.uk; contact@historystep.co.uk)' },
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} downloading ${ds.file} from ${ds.url}`);
  }
  const text = await resp.text();
  let json = JSON.parse(text);
  if (typeof ds.normalize === 'function') {
    json = ds.normalize(json);
  }
  if (!json || !Array.isArray(json.features) || json.features.length === 0) {
    throw new Error(`Invalid GeoJSON received for ${ds.file}`);
  }
  fs.writeFileSync(outPath, typeof ds.normalize === 'function' ? JSON.stringify(json) : text, 'utf8');
  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`✅ Downloaded ${ds.file} (${json.features.length} features, ${kb} KB)`);
}

async function main() {
  const onlyArg = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const targets = onlyArg.length
    ? DATASETS.filter((d) => onlyArg.some((k) => d.file.includes(k)))
    : DATASETS;
  for (const ds of targets) {
    await fetchDataset(ds);
  }
  const dePath = path.join(GIS_CACHE, 'de_bundeslaender.geo.json');
  if (fs.existsSync(dePath)) {
    const de = JSON.parse(fs.readFileSync(dePath, 'utf8'));
    const ids = de.features.map((f) => `${f.properties?.id || '?'}:${f.properties?.name || f.properties?.NAME_1 || '?'}`);
    console.log('🇩🇪 Bundesländer IDs:', ids.join(', '));
  }
}

main().catch((err) => {
  console.error('❌ GIS cache bootstrap failed:', err.message);
  process.exit(1);
});
