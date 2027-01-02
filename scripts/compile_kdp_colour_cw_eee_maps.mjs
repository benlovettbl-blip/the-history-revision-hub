#!/usr/bin/env node
/**
 * scripts/compile_kdp_colour_cw_eee_maps.mjs
 *
 * Wave 5 Deterministic GCSE Big-Font Rotated Full-Page Atlas Compiler for:
 *   - Cold War (6 rotated plates -> public/images/gcse_cold_war/maps/)
 *   - Early Elizabethan England (4 rotated plates -> public/images/eee/maps/)
 *
 * Also applies targeted cleanups to:
 *   - Live public/images/gcse_cold_war/kt1/cw_map_l2_iron_curtain_satellites_1948.svg (Albania amber fill + badge)
 *   - Live public/images/cme_gcse_map_1947_partition.svg (Tiberias, Western Galilee, Negev, uniform city dots)
 *
 * Leaves all other live website maps untouched.
 * Crops redundant embedded bottom legend (y=666..740 -> viewBox="0 0 1080 666"),
 * strips lat/lon graticule ticks & gridlines, removes off-spec micro-clutter/rivers,
 * fixes header eyebrows ("HISTORYSTEP • FOR EDEXCEL"), boosts SVG fonts +30-42%,
 * verifies 0 overlaps & 0 clips in Headless Chromium, saves preview PNGs to
 * temp_backups/kdp_wave5_maps/, and registers all 10 KDP SVGs in master_rights_database.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const topojson = require('topojson-client');
const d3Geo = require('d3-geo');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PREVIEW_DIR = path.join(ROOT, 'temp_backups', 'kdp_wave5_maps');
fs.mkdirSync(PREVIEW_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public/images/gcse_cold_war/maps'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public/images/eee/maps'), { recursive: true });

// ---- Utility helpers ----
function stripBottomLegend(svg) {
  // Remove embedded footer rect/line and all <g transform="translate(..., 68x)"> legend groups
  let out = svg;
  out = out.replace(/<rect[^>]*y="666"[^>]*\/>\s*/g, '');
  out = out.replace(/<line[^>]*y1="666"[^>]*y2="666"[^>]*\/>\s*/g, '');
  // Remove everything from the first footer legend group up to </svg>
  out = out.replace(/\s*<g transform="translate\([^"]*,\s*6[789]\d\)"[\s\S]*?(?=<\/svg>)/, '\n');
  // Adjust outer viewBox & clip paths from 740 -> 666
  out = out.replace(/viewBox="0 0 1080 740"/, 'viewBox="0 0 1080 666"');
  out = out.replace(/(<svg[^>]*height=")[0-9.]+(")/, '$1666$2');
  return out;
}

function stripGraticules(svg) {
  let out = svg;
  // Remove graticule gridline paths (dashed subtle slate strokes with very low opacity)
  out = out.replace(/<path[^>]*stroke="#475569"[^>]*stroke-opacity="0\.1[0-9]"[^>]*\/>\s*/g, '');
  out = out.replace(/<path[^>]*stroke="#64748b"[^>]*stroke-opacity="0\.1[0-9]"[^>]*\/>\s*/g, '');
  out = out.replace(/<path[^>]*stroke="#0369a1"[^>]*stroke-opacity="0\.1[0-9]"[^>]*\/>\s*/g, '');
  out = out.replace(/<line[^>]*stroke="#475569"[^>]*stroke-opacity="0\.1[0-9]"[^>]*\/>\s*/g, '');
  // Remove any <g class="grat-lbl">...</g>
  out = out.replace(/<g[^>]*class="grat-lbl"[^>]*>[\s\S]*?<\/g>\s*/g, '');
  // Remove individual degree tick <text> tags (e.g., 12°W, 56°N, 0°, 0° Equator)
  out = out.replace(/<text[^>]*>(?:\s*|\s*<tspan[^>]*>)\s*(?:\d+(?:\.\d+)?°\s*[NSEW]|0°|0° Equator)\s*(?:<\/tspan>\s*)?<\/text>\s*/g, '');
  // Remove thin white pill rects sitting behind grat labels if any
  out = out.replace(/<rect[^>]*class="grat-bg"[^>]*\/>\s*/g, '');
  return out;
}

function boostCssFonts(svg, scaleMap = {}, globalMin = 10.2, defaultScale = 1.26) {
  return svg.replace(/<style([^>]*)>([\s\S]*?)<\/style>/, (_, attrs, rawCss) => {
    const hasCdata = rawCss.includes('<![CDATA[');
    const css = rawCss.replace(/<!\[CDATA\[/, '').replace(/\]\]>/, '');
    const updated = css.replace(/(\.[a-z0-9_-]+(?:\s*,\s*\.[a-z0-9_-]+)*(?:\s+[a-z0-9_-]+)?\s*\{[^}]*?\})/gi, (rule) => {
      const selMatch = rule.match(/^\s*([^{]+)\{/);
      const sel = selMatch ? selMatch[1].trim() : '';
      // Keep header crisp and readable (bright white / gold on dark navy)
      if (/\.hdr-title/.test(sel)) return rule.replace(/font-size:\s*[0-9.]+px/, 'font-size: 19.5px');
      if (/\.hdr-eyebrow/.test(sel)) return rule.replace(/font-size:\s*[0-9.]+px/, 'font-size: 11px');
      if (/\.hdr-sub/.test(sel)) return rule.replace(/font-size:\s*[0-9.]+px/, 'font-size: 10.5px');
      if (/\.hdr-pill/.test(sel)) return rule.replace(/font-size:\s*[0-9.]+px/, 'font-size: 11px');
      if (/\.leg-/.test(sel)) return rule;
      let sc = defaultScale;
      for (const [k, v] of Object.entries(scaleMap)) {
        if (sel.includes(k)) { sc = v; break; }
      }
      let outRule = rule.replace(/font-size:\s*([0-9.]+)px/g, (__, pxStr) => {
        const px = Number(pxStr);
        const next = Math.max(globalMin, Math.round(px * sc * 10) / 10);
        return `font-size: ${next}px`;
      });
      // Boost halo stroke width slightly for crisp print separation over borders/coasts
      outRule = outRule.replace(/stroke-width:\s*([0-9.]+)px/g, (__, swStr) => {
        const sw = Number(swStr);
        if (sw >= 2.0 && sw <= 4.0) return `stroke-width: ${Math.min(4.6, Math.round(sw * 1.18 * 10) / 10)}px`;
        return `stroke-width: ${swStr}px`;
      });
      return outRule;
    });
    return hasCdata ? `<style${attrs}><![CDATA[\n${updated}\n]]></style>` : `<style${attrs}>${updated}</style>`;
  });
}

function replaceTextContent(svg, pattern, replacement) {
  return svg.replace(pattern, replacement);
}

function removeTextMatching(svg, substr, exact = false) {
  const esc = substr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = exact
    ? new RegExp(`<text\\b[^>]*>\\s*${esc}\\s*<\\/text>\\s*`, 'g')
    : new RegExp(`<text\\b[^>]*>(?:(?!<\\/text>)[\\s\\S])*?${esc}(?:(?!<\\/text>)[\\s\\S])*?<\\/text>\\s*`, 'g');
  return svg.replace(rx, '');
}

function addWhiteHaloStyle(svg) {
  return svg.replace(
    'svg, svg g { opacity: 1 !important; }',
    'svg, svg g { opacity: 1 !important; }\n      .kdp-halo { paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 4.4px; stroke-linejoin: round; }'
  );
}

function fixHeaderIp(svg, eyebrow) {
  let out = svg;
  const safeEye = eyebrow.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#)/g, '&amp;');
  out = out.replace(
    /(<text[^>]*class="hdr-eyebrow"[^>]*>)[\s\S]*?(<\/text>)/,
    `$1${safeEye}$2`
  );
  // Ensure clean white/gold contrast & strip any "EDEXCEL GCSE HISTORY"
  out = out.replace(/EDEXCEL GCSE HISTORY/g, 'HISTORYSTEP · FOR EDEXCEL');
  return out;
}

// =========================================================================
// 1. LIVE SVG FIXES (Cold War Map 2 Albania & CME Map 1 Tiberias/Galilee/Negev)
// =========================================================================
function patchLiveColdWarMap2() {
  const p = path.join(ROOT, 'public/images/gcse_cold_war/kt1/cw_map_l2_iron_curtain_satellites_1948.svg');
  let svg = fs.readFileSync(p, 'utf8');
  const orig = svg;
  // Make Albania (M597.5,529.2) unmistakably vivid amber so it doesn't visually blend with the red dashed border
  svg = svg.replace(
    /(<path d="M597\.5,529\.2[^"]*" fill=")#fde68a(" stroke=")#b45309(" stroke-width=")1\.15(")/,
    '$1#fcd34d$2#b45309$31.1$4'
  );
  svg = svg.replace('1946 – JAN 1949', '1946–1949');
  if (svg !== orig) {
    fs.writeFileSync(p, svg);
    console.log('[LIVE-FIX] Updated cw_map_l2_iron_curtain_satellites_1948.svg (Albania vivid amber + badge 1946–1949)');
  } else {
    console.log('[LIVE-FIX] cw_map_l2_iron_curtain_satellites_1948.svg already updated');
  }
}

function patchLiveCmeMap1() {
  const p = path.join(ROOT, 'public/images/cme_gcse_map_1947_partition.svg');
  let svg = fs.readFileSync(p, 'utf8');
  const orig = svg;
  // Move Tiberias leader & label south-west into open space off the Syria-Transjordan border
  svg = svg.replace(
    '<line x1="552.0" y1="221.5" x2="569.5" y2="243.5" />',
    '<line x1="549.5" y1="221.5" x2="561.5" y2="255.0" />'
  );
  svg = svg.replace(
    '<text x="572.5" y="247.5" text-anchor="start" class="city-lbl">Tiberias</text>',
    '<text x="565.5" y="259.5" text-anchor="start" class="city-lbl">Tiberias</text>'
  );
  // Shrink & nudge WESTERN GALILEE inside green polygon
  svg = svg.replace(
    '<text x="504" y="176" text-anchor="middle" class="zone-lbl" font-size="9.4" letter-spacing="0.4" fill="#065f46">WESTERN</text>\r\n    <text x="504" y="187" text-anchor="middle" class="zone-lbl" font-size="9.4" letter-spacing="0.4" fill="#065f46">GALILEE</text>',
    '<text x="503" y="175" text-anchor="middle" class="zone-lbl" font-size="8.4" letter-spacing="0.2" fill="#065f46">WESTERN</text>\r\n    <text x="503" y="185" text-anchor="middle" class="zone-lbl" font-size="8.4" letter-spacing="0.2" fill="#065f46">GALILEE</text>'
  );
  svg = svg.replace(
    '<text x="504" y="176" text-anchor="middle" class="zone-lbl" font-size="9.4" letter-spacing="0.4" fill="#065f46">WESTERN</text>\n    <text x="504" y="187" text-anchor="middle" class="zone-lbl" font-size="9.4" letter-spacing="0.4" fill="#065f46">GALILEE</text>',
    '<text x="503" y="175" text-anchor="middle" class="zone-lbl" font-size="8.4" letter-spacing="0.2" fill="#065f46">WESTERN</text>\n    <text x="503" y="185" text-anchor="middle" class="zone-lbl" font-size="8.4" letter-spacing="0.2" fill="#065f46">GALILEE</text>'
  );
  // Nudge NEGEV DESERT (Jewish State · 56%) left off eastern Mandate border
  svg = svg.replace(
    '<text x="466" y="568" text-anchor="middle" class="zone-lbl" fill="#92400e" letter-spacing="2.2">NEGEV</text>',
    '<text x="454" y="568" text-anchor="middle" class="zone-lbl" fill="#92400e" letter-spacing="1.6">NEGEV</text>'
  );
  svg = svg.replace(
    '<text x="466" y="583" text-anchor="middle" class="zone-lbl" fill="#92400e" letter-spacing="2.2">DESERT</text>',
    '<text x="454" y="583" text-anchor="middle" class="zone-lbl" fill="#92400e" letter-spacing="1.6">DESERT</text>'
  );
  svg = svg.replace(
    '<text x="466" y="597" text-anchor="middle" class="city-sub" fill="#92400e">(Jewish State · 56%)</text>',
    '<text x="454" y="597" text-anchor="middle" class="city-sub" fill="#92400e">(Jewish State · 56%)</text>'
  );
  // Make Bethlehem leader line solid (matching all other cities)
  svg = svg.replace(
    '<polyline points="504,443 578,448 602,448" stroke="#5b21b6" stroke-width="1.1" stroke-dasharray="3,2" />',
    '<polyline points="504,443 578,448 602,448" stroke="#5b21b6" stroke-width="1.25" />'
  );
  // Unify regular city dot fills to solid dark slate #0f172a matching legend (keep Jerusalem/Damascus/Amman double-ring capitals)
  svg = svg.replace(
    /(<circle cx="(?:470\.1|464\.5|508\.5|417\.6|412\.8|497\.5|359\.3|424\.0|444\.5)"[^>]*fill=")(?:#047857|#0284c7|#b45309|#5b21b6)(")/g,
    '$1#0f172a$2'
  );
  if (svg !== orig) {
    fs.writeFileSync(p, svg);
    console.log('[LIVE-FIX] Updated cme_gcse_map_1947_partition.svg (Tiberias, W. Galilee, Negev, Bethlehem, unified dots)');
  } else {
    console.log('[LIVE-FIX] cme_gcse_map_1947_partition.svg already updated');
  }
}

function buildPortugalPathForEeeL1() {
  const countries = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
  const fc = topojson.feature(countries, countries.objects.countries);
  const rawPt = fc.features.find((f) => f.properties && f.properties.name === 'Portugal');
  if (!rawPt) throw new Error('Portugal polygon missing from world-atlas/countries-10m.json');
  const rawPolys = rawPt.geometry.type === 'Polygon' ? [rawPt.geometry.coordinates] : rawPt.geometry.coordinates;
  const mainlandPolys = rawPolys.filter((poly) => {
    const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
    return lon >= -10 && lon <= -5 && lat >= 36 && lat <= 43;
  }).map((poly) => {
    const pf = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: poly } };
    return d3Geo.geoArea(pf) > Math.PI * 2 ? poly.map((r) => r.slice().reverse()) : poly;
  });
  const portugalFeat = {
    type: 'Feature',
    properties: { name: 'Portugal' },
    geometry: mainlandPolys.length === 1
      ? { type: 'Polygon', coordinates: mainlandPolys[0] }
      : { type: 'MultiPolygon', coordinates: mainlandPolys },
  };
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push([-11.2 + (20.4 * i) / 24, 40.2]);
  for (let i = 0; i <= 24; i++) pts.push([9.2, 40.2 + (18.45 * i) / 24]);
  for (let i = 24; i >= 0; i--) pts.push([-11.2 + (20.4 * i) / 24, 58.65]);
  for (let i = 24; i >= 0; i--) pts.push([-11.2, 40.2 + (18.45 * i) / 24]);
  const rawProj = d3Geo.geoConicConformal()
    .rotate([1.2, 0])
    .parallels([45.0, 56.0])
    .fitExtent([[145, 72], [935, 652]], { type: 'MultiPoint', coordinates: pts });
  const clippedProj = d3Geo.geoConicConformal()
    .rotate([1.2, 0])
    .parallels([45.0, 56.0])
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([[-24, 34], [1104, 690]]);
  const d = d3Geo.geoPath(clippedProj)(portugalFeat);
  if (!d) throw new Error('Projected Portugal path empty');
  return d.replace(/(-?\d+\.\d)\d+/g, '$1');
}

function injectPortugalSvg(svg, ptPath) {
  if (svg.includes('data-kdp-portugal="1"')) return svg;
  const tag = `    <path data-kdp-portugal="1" d="${ptPath}" fill="#ece7dc" stroke="#94a3b8" stroke-width="0.9" stroke-linejoin="round" />\n`;
  const idx = svg.search(/<path[^>]*fill="#fed7aa"/);
  if (idx < 0) throw new Error('Spain #fed7aa path not found in EEE Map 1');
  return svg.slice(0, idx) + tag + svg.slice(idx);
}

function patchLiveEeeMap1Portugal() {
  const ptPath = buildPortugalPathForEeeL1();
  const p = path.join(ROOT, 'public/images/eee/kt1/eee_map_l1_england_foreign_threats_1558.svg');
  const orig = fs.readFileSync(p, 'utf8');
  const next = injectPortugalSvg(orig, ptPath);
  if (next !== orig) {
    fs.writeFileSync(p, next);
    console.log('[LIVE-FIX] Restored mainland Portugal polygon in eee_map_l1_england_foreign_threats_1558.svg');
  } else {
    console.log('[LIVE-FIX] eee_map_l1_england_foreign_threats_1558.svg already has Portugal');
  }
  return ptPath;
}

// =========================================================================
// 2. THE 10 ROTATED FULL-PAGE KDP PLATES
// =========================================================================
const JOBS = [
  // ---- COLD WAR (6) ----
  {
    id: 'kdp_cw_map1',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map1_germany_1945_rotated.svg',
    title: 'Allied Division of Germany & Four-Sector Berlin (1945)',
    accId: 'HRH-GIS-CW-KDP-M1',
    date: '2027 (Historical GIS Atlas: 1945)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: ORIGINS OF THE COLD WAR');
      // Differentiate 3 Western zone fills clearly for matte uncoated KDP print
      // British = pale blue (#bfdbfe), US = pale sage (#bbf7d0), French = soft lilac (#e9d5ff)
      s = s.replace(/fill="#dbeafe"/g, 'fill="#bbf7d0"'); // US Zone + US Sector Berlin
      s = s.replace(/fill="#e0e7ff"/g, 'fill="#ddd6fe"'); // French Zone + French Sector
      // Strip minor river labels
      s = removeTextMatching(s, 'R. Rhine');
      s = removeTextMatching(s, 'R. Elbe');
      s = removeTextMatching(s, 'R. Oder');
      // Remove confusing N. BW & SBZ abbreviations
      s = s.replace('(Bavaria, Hesse &amp; N. BW)', '(Bavaria, Hesse &amp; Stuttgart area)');
      s = s.replace('(SBZ • Eastern Germany)', '(Eastern Germany)');
      s = s.replace('SOVIET ZONE (SBZ)', 'SOVIET ZONE');
      s = s.replace('100 MI INSIDE SBZ', '100 MI IN SOVIET ZONE');
      // Fix Stuttgart straddling French-US border -> move inside US Zone below Frankfurt, clear of AMERICAN ZONE text
      s = s.replace(
        '<text data-check-box="1" x="199.6" y="503.4" text-anchor="end" class="city-lbl">Stuttgart</text>',
        '<text data-check-box="1" x="200" y="482" text-anchor="end" class="city-lbl kdp-halo">Stuttgart</text>'
      );
      // Shift Czechoslovakia, Poland, Hanover corridor slightly clear of city labels
      s = s.replace('x="478.6" y="449.6" text-anchor="middle" class="lbl-ctx-sm" transform="rotate(16 478.6 449.6)">CZECHOSLOVAKIA', 'x="505" y="465" text-anchor="middle" class="lbl-ctx-sm" transform="rotate(16 505 465)">CZECHOSLOVAKIA');
      s = s.replace('x="565.6" y="268.8"', 'x="554" y="276"');
      s = s.replace(/<tspan x="565\.6"/g, '<tspan x="554"');
      // Shorten inset header bars & drop redundant Hanover/Helmstedt clash
      s = s.replace('FOUR-SECTOR BERLIN (1945) • ALLIED KOMMANDATURA', 'FOUR-SECTOR BERLIN (1945)');
      s = s.replace('THREE WESTERN AIR CORRIDORS (100 MI IN SOVIET ZONE)', 'WESTERN AIR CORRIDORS (1948–49)');
      s = s.replace('x="897.1" y="535.7" text-anchor="middle" class="lbl-sub" transform="rotate(-4 897.1 535.7)">Hanover / Helmstedt</text>', 'x="894" y="534" text-anchor="middle" class="lbl-sub" transform="rotate(-4 894 534)">Central Corridor</text>');
      s = s.replace('x="905.8" y="507.6" text-anchor="middle" class="lbl-sub" transform="rotate(23 905.8 507.6)">Hamburg Air Corridor</text>', 'x="906" y="505" text-anchor="middle" class="lbl-sub" transform="rotate(15 906 505)">Hamburg Corridor</text>');
      s = s.replace('x="843.6" y="490.8"', 'x="834" y="490"');
      // Nudge BRITISH SECTOR cleanly right & down inside the blue Berlin sector
      s = s.replace(
        '<text data-check-box="1" x="783.6" y="265.2" text-anchor="middle" class="sec-lbl" fill="#1e3a8a">BRITISH SECTOR</text>',
        '<text data-check-box="1" x="797" y="274" text-anchor="middle" class="sec-lbl kdp-halo" fill="#1e3a8a">BRITISH SECTOR</text>'
      );
      // Also bump American Sector label contrast for new pale sage tint
      s = s.replace(
        'class="sec-lbl" fill="#0c4a6e">AMERICAN SECTOR',
        'class="sec-lbl kdp-halo" fill="#14532d">AMERICAN SECTOR'
      );
      s = s.replace(
        'class="zone-lbl-us"',
        'class="zone-lbl-us" fill="#14532d"'
      );
      s = s.replace(/\.zone-lbl-us\s*\{([^}]*)fill:\s*#[0-9a-fA-F]+;/, '.zone-lbl-us {$1fill: #14532d;');
      // Remove duplicate tiny cities that crowd West Germany (keep major anchors)
      for (const drop of ['Bremen (US Port)', 'Saarbrücken', 'Freiburg', 'Nuremberg', 'Stettin (Szczecin)', 'Wrocław (Breslau)']) {
        s = removeTextMatching(s, drop);
      }
      // Adjust Hamburg/Hanover corridor labels to avoid clipping
      s = s.replace(
        'x="905.8" y="507.6" text-anchor="middle" class="lbl-sub" transform="rotate(23 905.8 507.6)">Hamburg Air Corridor</text>',
        'x="918" y="508" text-anchor="middle" class="lbl-sub" transform="rotate(24 918 508)">Hamburg Corridor</text>'
      );
      s = s.replace(
        'x="866.5" y="607.5" text-anchor="middle" class="lbl-sub" transform="rotate(-31 866.5 607.5)">Frankfurt Air Corridor</text>',
        'x="874" y="605" text-anchor="middle" class="lbl-sub" transform="rotate(-30 874 605)">Frankfurt Corridor</text>'
      );
      // Keep font sizes readable at 946×545 print (~0.65pt per SVG px -> 12px = 7.8pt, 14px = 9.1pt)
      s = boostCssFonts(s, {
        '.zone-lbl': 1.28, '.sec-lbl': 1.18, '.pol-lbl': 1.25,
        '.city-lbl-maj': 1.28, '.city-lbl': 1.26, '.inset-city': 1.18,
        '.inset-hdr': 1.15, '.lbl-sub': 1.22, '.lbl-ctx': 1.2, '.curtain-lbl': 1.2,
      }, 10.4, 1.22);
      // Nudge inset labels slightly if needed
      s = s.replace('x="868.1" y="266.4" text-anchor="start" class="inset-city">Brandenburg Gate', 'x="870" y="262" text-anchor="start" class="inset-city kdp-halo">Brandenburg Gate');
      s = s.replace('x="364.4" y="255.39999999999998" text-anchor="end" class="city-lbl-maj">BERLIN (4-Power)', 'x="358" y="254" text-anchor="end" class="city-lbl-maj kdp-halo">BERLIN (4-Power)');
      // Nudge zone titles slightly for clean breathing room
      s = s.replace(
        '<tspan x="209" dy="10" class="lbl-sub">',
        '<tspan x="209" dy="13" class="lbl-sub">'
      );
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.5|10|10\.5)"/g, '<tspan x="$1" dy="13"');
      return s;
    },
  },
  {
    id: 'kdp_cw_map2',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt1/cw_map_l2_iron_curtain_satellites_1948.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map2_iron_curtain_1948_rotated.svg',
    title: 'The Iron Curtain, Truman Doctrine & Marshall Plan (1946–49)',
    accId: 'HRH-GIS-CW-KDP-M2',
    date: '2027 (Historical GIS Atlas: 1946–1949)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: CONTAINMENT & SATELLITE BLOC');
      s = s.replace('1946 – JAN 1949', '1946–1949');
      // Vivid amber Albania matching satellites unmistakably
      s = s.replace(
        /(<path d="M597\.5,529\.2[^"]*" fill=")#(?:fde68a|fcd34d)(" stroke=")#b45309(" stroke-width=")[0-9.]+(")/,
        '$1#fcd34d$2#b45309$31.1$4'
      );
      // Clear border touches on WEST GERMANY, Belgrade, IRON CURTAIN vs Paris, Czechoslovakia, Yugoslavia
      s = s.replace(
        '<text data-check-box="1" x="463.7" y="350.9" text-anchor="end" class="curtain-lbl">IRON CURTAIN</text>',
        '<text data-check-box="1" x="466" y="342" text-anchor="end" class="curtain-lbl kdp-halo"><tspan x="466" dy="0">IRON</tspan><tspan x="466" dy="14.5">CURTAIN</tspan></text>'
      );
      s = s.replace(
        '<text data-check-box="1" x="333.2" y="352" text-anchor="start" class="city-lbl-maj">Paris</text>',
        '<text data-check-box="1" x="324" y="352" text-anchor="end" class="city-lbl-maj kdp-halo">Paris</text>'
      );
      s = s.replace(
        '<tspan x="430.8" dy="0">WEST</tspan><tspan x="430.8" dy="10">GERMANY</tspan>',
        '<tspan x="415" dy="0">WEST</tspan><tspan x="415" dy="12">GERMANY</tspan>'
      );
      s = s.replace('x="430.8" y="316.7"', 'x="415" y="316"');
      s = s.replace('SBZ / GDR', 'GDR');
      s = s.replace(
        '<text data-check-box="1" x="617.7" y="461.9" text-anchor="start" class="city-lbl">Belgrade</text>',
        '<text data-check-box="1" x="603" y="454" text-anchor="end" class="city-lbl kdp-halo">Belgrade</text>'
      );
      s = s.replace('class="lbl-yugo"', 'class="lbl-yugo kdp-halo"');
      // Remove redundant tiny city labels that clutter central Europe
      for (const drop of ['Stettin', 'Trieste', 'Budapest', 'Bucharest', 'Ankara']) {
        s = removeTextMatching(s, drop, true);
      }
      // Nudge Czechoslovakia label slightly north-east clear of Austria & Prague
      s = s.replace('x="565.2" y="356.9" text-anchor="middle" class="lbl-sat-sm" transform="rotate(16 565.2 356.9)"', 'x="584" y="362" text-anchor="middle" class="lbl-sat-sm kdp-halo" transform="rotate(14 584 362)"');
      s = s.replace(/<tspan x="565\.2"/g, '<tspan x="584"');
      // Nudge Prague slightly north-west with white halo
      s = s.replace('x="518.8" y="334.9" text-anchor="start" class="city-lbl-maj"', 'x="514" y="338" text-anchor="start" class="city-lbl-maj kdp-halo"');
      s = s.replace('x="580.6" y="567.2" text-anchor="end" class="lbl-sat-sm">ALBANIA', 'x="574" y="569" text-anchor="end" class="lbl-sat-sm kdp-halo">ALBANIA');
      // Boost line spacing in multiline tspans
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.3|10|13)"/g, '<tspan x="$1" dy="13"');
      s = boostCssFonts(s, {
        '.lbl-ussr': 1.25, '.curtain-lbl': 1.28, '.lbl-sat': 1.22,
        '.lbl-truman': 1.22, '.lbl-west': 1.22, '.lbl-yugo': 1.2,
        '.city-lbl-maj': 1.26, '.city-lbl': 1.24, '.lbl-sub': 1.26,
      }, 10.6, 1.24);
      // Clean Mediterranean Sea y so it stays inside 666 viewBox
      s = s.replace('y="647.1"', 'y="640"');
      return s;
    },
  },
  {
    id: 'kdp_cw_map4',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map4_berlin_wall_1961_rotated.svg',
    title: 'Divided Berlin & 155 km Berlin Wall Ring (1961)',
    accId: 'HRH-GIS-CW-KDP-M4',
    date: '2027 (Historical GIS Atlas: 1961)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: THE BERLIN CRISIS (1958–63)');
      // Drop tiny water labels
      s = removeTextMatching(s, 'Müggelsee');
      s = removeTextMatching(s, 'R. Spree');
      // Clean up long label parentheses slightly so scaled text breathes
      s = s.replace('Checkpoint Charlie (Friedrichstr.)', 'Checkpoint Charlie');
      s = s.replace('US–Soviet Tank Standoff • 27 Oct 1961', 'Tank Standoff · 27 Oct 1961');
      s = s.replace('JFK &quot;Ich bin ein Berliner&quot; • Jun 1963', 'JFK Speech · Jun 1963');
      s = s.replace('(2.7m–3m Fled GDR, 1949–61)', '2.7–3m fled GDR, 1949–61');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.5|11\.5)"/g, '<tspan x="$1" dy="14"');
      s = boostCssFonts(s, {
        '.sec-maj': 1.28, '.curtain-lbl': 1.28, '.poi-flash': 1.28,
        '.poi-air': 1.28, '.gdr-surround-lbl': 1.25, '.drain-lbl': 1.26,
        '.city-lbl-maj': 1.26, '.lbl-sub': 1.32,
      }, 10.8, 1.28);
      // Adjust Checkpoint Charlie, Soviet Sector, GDR surround, Wannsee & landmark halos
      s = s.replace(/x="566\.3" y="356\.4"/g, 'x="572" y="358"');
      s = s.replace(/<tspan x="566\.3"/g, '<tspan x="572"');
      s = s.replace('x="714.1" y="293"', 'x="738" y="286"');
      s = s.replace(/<tspan x="714\.1"/g, '<tspan x="738"');
      s = s.replace('x="594.6" y="245"', 'x="588" y="220"');
      s = s.replace(/<tspan x="594\.6"/g, '<tspan x="588"');
      s = s.replace(
        'x="775.2" y="122.6" text-anchor="middle" class="gdr-surround-lbl">SURROUNDING EAST GERMANY (GDR)',
        'x="775.2" y="104" text-anchor="middle" class="gdr-surround-lbl kdp-halo">SURROUNDING EAST GERMANY (GDR)'
      );
      s = s.replace(
        'x="297.3" y="493.9" text-anchor="middle" class="sea-lbl-xs" transform="rotate(-54 297.3 493.9)">Wannsee / Havel',
        'x="306" y="458" text-anchor="middle" class="sea-lbl-xs kdp-halo" transform="rotate(-55 306 458)">Wannsee'
      );
      s = s.replace('class="poi-flash"><tspan x="474.1"', 'class="poi-flash kdp-halo"><tspan x="474.1"');
      s = s.replace('class="poi-flash"><tspan x="489.2"', 'class="poi-flash kdp-halo"><tspan x="489.2"');
      return s;
    },
  },
  {
    id: 'kdp_cw_map5',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt2/cw_map_l6_cuban_missile_crisis_ranges_1962.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map5_cuba_1962_rotated.svg',
    title: 'Cuban Missile Crisis: Strike Ranges & Quarantine (Oct 1962)',
    accId: 'HRH-GIS-CW-KDP-M5',
    date: '2027 (Historical GIS Atlas: Oct 1962)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: COLD WAR CRISES, 1958–70');
      // Trim minor non-examined US cities so range arcs dominate
      for (const drop of ['Denver', 'Houston', 'New Orleans', 'Cape Canaveral']) {
        s = removeTextMatching(s, drop, true);
      }
      s = s.replace('Encompasses Miami, Atlanta &amp; Washington, D.C.', 'Hits Miami, Atlanta &amp; Washington');
      s = s.replace('Sweeps New York, Chicago, Omaha SAC &amp; Canada', 'Hits NY, Chicago &amp; Omaha SAC');
      s = s.replace('(24 Oct 1962 • 500 Nautical Miles)', '24 Oct 1962 · 500 NM');
      s = s.replace('(24 Oct 1962 • Khrushchev Halts Convoy)', '24 Oct · Convoy Halted');
      s = s.replace('San Cristóbal (Missile Sites)', 'San Cristóbal');
      s = s.replace('Guantánamo Bay (US Base)', 'Guantánamo');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(10\.5|11\.5)"/g, '<tspan x="$1" dy="14.5"');
      s = boostCssFonts(s, {
        '.act-red': 1.26, '.act-amber': 1.26, '.act-blue': 1.26,
        '.lbl-nato': 1.24, '.lbl-cuba': 1.32, '.sea-lbl': 1.22,
        '.city-lbl-maj': 1.26, '.city-lbl': 1.24, '.lbl-sub': 1.34,
      }, 10.8, 1.25);
      // Keep Caribbean Sea label comfortably inside 666 viewBox
      s = s.replace('y="619.3"', 'y="625"');
      // Ensure Chicago & Omaha sit cleanly next to their dots (Omaha dot: 338, 218.4)
      s = s.replace('x="344" y="211.4" text-anchor="middle" class="city-lbl">Omaha (SAC HQ)', 'x="338" y="207" text-anchor="middle" class="city-lbl kdp-halo">Omaha (SAC HQ)');
      s = s.replace('x="425.6" y="212.6"', 'x="442" y="214"');
      // Nudge Washington, USA & Mexico clear of inner SS-4 red dashed arc
      s = s.replace(
        '<text data-check-box="1" x="558.5" y="266.7" text-anchor="start" class="city-lbl-maj">Washington, D.C.</text>',
        '<text data-check-box="1" x="572" y="254" text-anchor="start" class="city-lbl-maj kdp-halo">Washington, D.C.</text>'
      );
      s = s.replace('x="211.5" y="278.8" text-anchor="middle" class="lbl-nato"', 'x="198" y="258" text-anchor="middle" class="lbl-nato kdp-halo"');
      s = s.replace(/<tspan x="211\.5"/g, '<tspan x="198"');
      s = s.replace(
        '<text data-check-box="1" x="197" y="447.1" text-anchor="middle" class="lbl-ctx">MEXICO</text>',
        '<text data-check-box="1" x="180" y="454" text-anchor="middle" class="lbl-ctx kdp-halo">MEXICO</text>'
      );
      // Place SS-4 cleanly beside the INNER red dashed arc (x~728) & Soviet Ships clear of OUTER SS-5 arc
      s = s.replace('x="710.4" y="338.1" text-anchor="start" class="act-red"', 'x="728" y="318" text-anchor="middle" class="act-red kdp-halo"');
      s = s.replace(/<tspan x="710\.4"/g, '<tspan x="728"');
      s = s.replace('x="796" y="412.4" text-anchor="start" class="act-red"', 'x="1058" y="468" text-anchor="end" class="act-red kdp-halo"');
      s = s.replace(/<tspan x="796"/g, '<tspan x="1058"');
      return s;
    },
  },
  {
    id: 'kdp_cw_map7',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt3/cw_map_l10_soviet_invasion_afghanistan_1979.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map7_afghanistan_1979_rotated.svg',
    title: 'Soviet Invasion of Afghanistan & Carter Doctrine (1979–80)',
    accId: 'HRH-GIS-CW-KDP-M7',
    date: '2027 (Historical GIS Atlas: 1979–1980)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: END OF THE COLD WAR, 1970–91');
      // Strip minor unexamined rivers & sea labels
      for (const drop of ['Amu Darya', 'Indus R.', 'Helmand R.', 'Aral Sea', 'U.A.E.', 'OMAN', 'Baghdad', 'Bagram Airbase', 'Kushka']) {
        s = removeTextMatching(s, drop, true);
      }
      // Remove cluttery sub-labels & simplify
      s = s.replace('40th Army Invasion • Fears Central Asian Islamism', 'Fears Islamist Spread · Dec 1979');
      s = s.replace('PDPA Crisis • Karmal Installed', 'Karmal Installed');
      s = s.replace('Mujahideen Bases &amp; CIA Supply', 'CIA / Mujahideen Bases');
      s = s.replace('Carter Doctrine (Jan 1980 • US Gulf Force)', 'Carter Doctrine · Jan 1980');
      s = s.replace('Peshawar (Khyber Pass)', 'Peshawar');
      s = s.replace('Karachi (CIA Port)', 'Karachi');
      // Fix upside-down Caspian Sea label (rotate +62 deg so right-side up when book turns 90 deg CW)
      s = s.replace(
        'transform="rotate(-65 309.7 147.7)">Caspian Sea</text>',
        'transform="rotate(62 309.7 147.7)">Caspian Sea</text>'
      );
      // Fix Vision-flagged collisions: nudge Kabul east-up, AFGHANISTAN clear of Herat arrow, Hormuz clear of blue arrow
      s = s.replace(
        '<text data-check-box="1" x="692.3" y="385.3" text-anchor="middle" class="city-lbl-maj"><tspan x="692.3" dy="0">Kabul</tspan><tspan x="692.3" dy="9.5" class="lbl-sub">(Amin Killed, 27 Dec)</tspan></text>',
        '<text data-check-box="1" x="720" y="376" text-anchor="start" class="city-lbl-maj kdp-halo"><tspan x="720" dy="0">Kabul</tspan><tspan x="720" dy="13.5" class="lbl-sub">(Amin Killed, 27 Dec)</tspan></text>'
      );
      s = s.replace('x="632.3" y="353.4" text-anchor="middle" class="lbl-amber"', 'x="638" y="352" text-anchor="middle" class="lbl-amber kdp-halo"');
      s = s.replace(/<tspan x="632\.3"/g, '<tspan x="638"');
      s = s.replace('x="549.5" y="348.5"', 'x="534" y="350"');
      s = s.replace('x="629.1" y="411.8"', 'x="612" y="418"');
      s = s.replace(
        '<text data-check-box="1" x="522.7" y="614.8" text-anchor="start" class="act-blue"><tspan x="522.7" dy="0">Strait of Hormuz</tspan><tspan x="522.7" dy="10" class="lbl-sub">Carter Doctrine · Jan 1980</tspan></text>',
        '<text data-check-box="1" x="530" y="608" text-anchor="middle" class="act-blue kdp-halo"><tspan x="530" dy="0">Strait of Hormuz</tspan><tspan x="530" dy="13.5" class="lbl-sub">Carter Doctrine · Jan 1980</tspan></text>'
      );
      // Keep Arabian Sea inside viewBox 666
      s = s.replace('y="660.4"', 'y="646"');
      s = s.replace('x="597.8"', 'x="610"');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.5|10|10\.5)"/g, '<tspan x="$1" dy="14"');
      s = boostCssFonts(s, {
        '.lbl-ussr-lg': 1.28, '.lbl-amber': 1.28, '.lbl-purple': 1.28,
        '.lbl-green': 1.28, '.act-blue': 1.28, '.act-red': 1.28,
        '.city-lbl-maj': 1.28, '.city-lbl': 1.25, '.lbl-sub': 1.38,
      }, 10.8, 1.26);
      return s;
    },
  },
  {
    id: 'kdp_cw_map8',
    unit: 'gcse_cold_war',
    src: 'public/images/gcse_cold_war/kt3/cw_map_l12_collapse_eastern_bloc_ussr_1989_91.svg',
    out: 'public/images/gcse_cold_war/maps/kdp_cw_map8_collapse_1991_rotated.svg',
    title: 'Collapse of the Eastern Bloc & USSR Dissolution (1989–91)',
    accId: 'HRH-GIS-CW-KDP-M8',
    date: '2027 (Historical GIS Atlas: 1989–1991)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL P4: END OF THE COLD WAR');
      // Drop small distracting capitals already redundant with country names
      for (const drop of ['Vilnius', 'Aral Sea', 'MOLDOVA', 'ARMENIA', 'AZERBAIJAN']) {
        s = removeTextMatching(s, drop, true);
      }
      s = s.replace('(USSR Dissolved • 25 Dec 1991)', 'USSR Dissolved · 25 Dec 1991');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.2|10|13\.5)"/g, '<tspan x="$1" dy="13.5"');
      s = boostCssFonts(s, {
        '.lbl-russia': 1.28, '.lbl-ussr-lg': 1.28, '.lbl-bloc': 1.25,
        '.lbl-bloc-xs': 1.26, '.lbl-bloc-sm': 1.24, '.lbl-baltic': 1.24,
        '.city-lbl-maj': 1.26, '.city-lbl': 1.24, '.lbl-sub': 1.32,
      }, 10.6, 1.24);
      // Spread Central & Central Asian labels clear of crimson dashed borders
      s = s.replace('x="111.3" y="384.3"', 'x="78" y="388"');
      s = s.replace('class="lbl-bloc-sm"><tspan x="120.6"', 'class="lbl-bloc-sm kdp-halo"><tspan x="128"');
      s = s.replace('x="120.6" y="308"', 'x="128" y="302"');
      s = s.replace('<tspan x="120.6" dy="13.5"', '<tspan x="128" dy="13.5"');
      s = s.replace(
        'x="975.5" y="418.7" text-anchor="middle" class="lbl-ussr-sm">KYRGYZSTAN',
        'x="944" y="414" text-anchor="middle" class="lbl-ussr-sm kdp-halo">KYRGYZSTAN'
      );
      s = s.replace(
        'x="950.2" y="496.6" text-anchor="middle" class="lbl-ussr-sm">TAJIKISTAN',
        'x="926" y="484" text-anchor="middle" class="lbl-ussr-sm kdp-halo">TAJIKISTAN'
      );
      s = s.replace('x="180.6" y="364.6" text-anchor="middle" class="lbl-bloc-xs" transform="rotate(23 180.6 364.6)"', 'x="186" y="365" text-anchor="middle" class="lbl-bloc-xs" transform="rotate(22 186 365)"');
      s = s.replace(/<tspan x="180\.6"/g, '<tspan x="186"');
      s = s.replace('x="144" y="334"', 'x="142" y="329"');
      s = s.replace('x="189" y="400"', 'x="212" y="415"');
      s = s.replace('x="256.2" y="444.2"', 'x="278" y="448"');
      s = s.replace(/<tspan x="256\.2"/g, '<tspan x="278"');
      s = s.replace('x="189.2" y="424"', 'x="174" y="430"');
      s = s.replace(/<tspan x="189\.2"/g, '<tspan x="174"');
      // Keep Mediterranean Sea inside 666
      s = s.replace('y="618.6"', 'y="622"');
      return s;
    },
  },

  // ---- EARLY ELIZABETHAN ENGLAND (4) ----
  {
    id: 'kdp_eee_map1',
    unit: 'eee',
    src: 'public/images/eee/kt1/eee_map_l1_england_foreign_threats_1558.svg',
    out: 'public/images/eee/maps/kdp_eee_map1_threats_1558_rotated.svg',
    title: 'Foreign Threats in 1558–60: France, Scotland & Catholic Europe',
    accId: 'HRH-GIS-EEE-KDP-M1',
    date: '2027 (Historical GIS Atlas: 1558–1560)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL B4: EARLY ELIZABETHAN ENGLAND');
      // Strip non-examined rivers & peripheral clutter
      for (const drop of ['R. Loire', 'R. Rhine', 'SWISS CONFED.', 'PORTUGAL', 'Santander', 'Dublin (The Pale)', 'MADRID']) {
        s = removeTextMatching(s, drop, true);
      }
      // Restore Portugal polygon if absent from source
      s = injectPortugalSvg(s, buildPortugalPathForEeeL1());
      // Shift IRELAND left, HOLY ROMAN EMPIRE down-right, SPAIN east, LONDON inland, SCOTLAND west, Irish Sea south
      s = s.replace('x="403" y="261.3"', 'x="362" y="260"');
      s = s.replace(/<tspan x="403"/g, '<tspan x="362"');
      s = s.replace('x="774.8" y="278.7"', 'x="805" y="294"');
      s = s.replace(/<tspan x="774\.8"/g, '<tspan x="805"');
      s = s.replace('x="474.2" y="596.5" text-anchor="middle" class="lbl-esp"', 'x="504" y="596" text-anchor="middle" class="lbl-esp kdp-halo"');
      s = s.replace(/<tspan x="474\.2"/g, '<tspan x="504"');
      s = s.replace('x="358" y="112" text-anchor="middle" class="lbl-sct"', 'x="336" y="110" text-anchor="middle" class="lbl-sct kdp-halo"');
      s = s.replace(/<tspan x="358"/g, '<tspan x="336"');
      s = s.replace(
        '<text data-check-box="1" x="467.7" y="223.9" text-anchor="middle" class="sea-lbl-xs">Irish Sea</text>',
        '<text data-check-box="1" x="456" y="229" text-anchor="middle" class="sea-lbl-xs kdp-halo">Irish Sea</text>'
      );
      // Simplify wordy callouts into punchy GCSE phrases
      s = s.replace('French Garrison • Jul 1560 Treaty of Edinburgh', 'French garrison · 1560 Treaty');
      s = s.replace('Philip II • Vital English Wool Trade &amp; 14% Loans', 'Philip II · Wool trade &amp; loans');
      s = s.replace('SPANISH NETHERLANDS • ANTWERP', 'SPANISH NETHERLANDS');
      s = s.replace('&amp; Cateau-Cambrésis (Apr 1559)', 'Cateau-Cambrésis (1559)');
      s = s.replace('(Henry II / Francis II &amp; Guise Faction)', '(Guise faction · Mary’s in-laws)');
      s = s.replace('(King Philip II • Catholic Superpower)', '(Philip II · Catholic rival)');
      s = s.replace('(Elizabeth I, Acc. Nov 1558)', '(Elizabeth I · Nov 1558)');
      // Nudge AULD ALLIANCE cleanly right into North Sea clear of dashed line
      s = s.replace(
        'x="635.1" y="196.3" text-anchor="middle"',
        'x="715" y="192" text-anchor="start"'
      );
      s = s.replace(/<tspan x="635\.1"/g, '<tspan x="715"');
      // Separate ENGLAND & WALES upward slightly from LONDON dot
      s = s.replace('x="526.3" y="269.4"', 'x="520" y="254"');
      s = s.replace(/<tspan x="526\.3"/g, '<tspan x="520"');
      s = s.replace('x="548.9" y="307.4" text-anchor="end" class="city-lbl-maj"', 'x="546" y="308" text-anchor="end" class="city-lbl-maj kdp-halo"');
      // Fix Madrid/Spain inside 666 viewBox
      s = s.replace('y="596.5"', 'y="598"');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(10|10\.2|10\.8|11|11\.2)"/g, '<tspan x="$1" dy="14.5"');
      s = boostCssFonts(s, {
        '.ev-red': 1.28, '.ev-amber': 1.28, '.ev-orange': 1.26,
        '.ev-sub': 1.38, '.lbl-eng': 1.25, '.lbl-sct': 1.25,
        '.lbl-fra': 1.25, '.lbl-esp': 1.25, '.lbl-sub': 1.34,
        '.frontier-lbl': 1.22, '.city-lbl-maj': 1.28,
      }, 10.8, 1.26);
      return s;
    },
  },
  {
    id: 'kdp_eee_map2',
    unit: 'eee',
    src: 'public/images/eee/kt1/eee_map_l3_catholic_strongholds_mary_scots_1569_87.svg',
    out: 'public/images/eee/maps/kdp_eee_map2_catholic_mary_rotated.svg',
    title: 'Catholic Strongholds & Mary’s Captivity Transfers (1568–87)',
    accId: 'HRH-GIS-EEE-KDP-M2',
    date: '2027 (Historical GIS Atlas: 1568–1587)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      // Fix SCOTS'S typo in SVG header title!
      s = s.replace("SCOTS’S", "SCOTS’");
      s = s.replace("SCOTS'S", "SCOTS'");
      s = s.replace('Natural Earth 1:10m Cartography • Contrasting the Protestant South-East with Northern Rebellion Centres (1569) &amp; Mary’s Southward Transfers to Fotheringhay',
        'HistoryStep GIS Atlas · Northern Catholic Strongholds vs Protestant South-East &amp; Mary’s 5 Captivity Sites');
      // Strip minor unexamined ports/details to declutter
      for (const drop of ['Topcliffe (1569)', 'Dover', 'Portsmouth', 'Plymouth']) {
        s = removeTextMatching(s, '>' + drop + '<');
      }
      // Also remove Portsmouth leader line
      s = s.replace('<line x1="586.3" y1="557.5" x2="596" y2="574" stroke="#1e3a8a" stroke-width="1.1" stroke-dasharray="2.5,2" />', '');
      // Route NORTHERN CATHOLIC STRONGHOLDS pointer slightly higher so it never crosses Pin 1 leader
      s = s.replace(
        '<line x1="556.2" y1="179.4" x2="624.5" y2="113.7" stroke="#be123c" stroke-width="1.15" stroke-dasharray="3,2" />',
        '<line x1="556.2" y1="158" x2="624.5" y2="108" stroke="#be123c" stroke-width="1.25" stroke-dasharray="3,2" />'
      );
      // Shorten bottom Spain/France sub-labels? Already crystal clear! Keep Scotland halo on eee2:
      s = s.replace(
        'class="polity-lbl">KINGDOM OF SCOTLAND',
        'class="polity-lbl kdp-halo">KINGDOM OF SCOTLAND'
      );
      s = s.replace('class="frontier-lbl">ANGLO-SCOTTISH BORDER', 'class="frontier-lbl kdp-halo" style="font-size:10.5px;">ANGLO-SCOTTISH BORDER');
      s = s.replace(
        'class="polity-lbl">KINGDOM OF SCOTLAND',
        'class="polity-lbl kdp-halo">KINGDOM OF SCOTLAND'
      );
      // Push ENGLISH CHANNEL comfortably south into open sea
      s = s.replace('x="508.1" y="633.2"', 'x="545" y="628"');
      // Tighten long text slightly without overwriting header title
      s = s.replace('<tspan x="630.5" dy="0">NORTHERN CATHOLIC STRONGHOLDS</tspan>', '<tspan x="630.5" dy="0">NORTHERN CATHOLIC HEARTLANDS</tspan>');
      s = s.replace('class="site-bold"><tspan x="649"', 'class="site-bold kdp-halo"><tspan x="649"');
      s = s.replace('x="440.2" y="421.1" text-anchor="middle" class="polity-lbl">WALES', 'x="424" y="406" text-anchor="middle" class="polity-lbl kdp-halo">WALES');
      s = s.replace('x="366" y="321.1" text-anchor="middle" class="sea-lbl-sm">IRISH SEA', 'x="346" y="324" text-anchor="middle" class="sea-lbl-sm kdp-halo">IRISH SEA');
      s = s.replace('4. Tutbury (1569) &amp; Chartley (1585–86)', '4. Tutbury &amp; Chartley (1569–86)');
      s = s.replace('5. Fotheringhay Castle (Feb 1587)', '5. Fotheringhay (Feb 1587)');
      s = s.replace('3. Sheffield Manor (1570–84)', '3. Sheffield (1570–84)');
      s = s.replace('1. Carlisle Castle (May 1568)', '1. Carlisle (May 1568)');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(10\.2|10\.4|11\.5)"/g, '<tspan x="$1" dy="14"');
      s = boostCssFonts(s, {
        '.zone-title': 1.24, '.zone-sub': 1.32, '.site-mary': 1.24,
        '.site-rebel': 1.22, '.site-bold': 1.22, '.site-sub': 1.46,
        '.polity-lbl': 1.22, '.sea-lbl': 1.18, '.frontier-lbl': 1.32,
      }, 11.2, 1.26);
      // Keep right-hand Fotheringhay & South-East cleanly inside 1080px
      s = s.replace('x="744.2" y="389.8"', 'x="735" y="386"');
      s = s.replace(/<tspan x="744\.2"/g, '<tspan x="735"');
      s = s.replace('x="768" y="446"', 'x="752" y="454"');
      s = s.replace(/<tspan x="768"/g, '<tspan x="752"');
      return s;
    },
  },
  {
    id: 'kdp_eee_map5',
    unit: 'eee',
    src: 'public/images/eee/kt2/eee_map_l8_spanish_armada_campaign_1588.svg',
    out: 'public/images/eee/maps/kdp_eee_map5_armada_1588_rotated.svg',
    title: 'Defeat of the Spanish Armada: Campaign & Retreat (1588)',
    accId: 'HRH-GIS-EEE-KDP-M5',
    date: '2027 (Historical GIS Atlas: 1588)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL B4: THE SPANISH ARMADA');
      // Remove cluttery minor city labels
      s = removeTextMatching(s, 'Santander (~67 Return)');
      s = removeTextMatching(s, 'Dublin', true);
      // Nudge Edinburgh cleanly clear of its dot/coastline
      s = s.replace(
        '<text data-check-box="1" x="529.8" y="239.5" text-anchor="end" class="city-lbl">Edinburgh</text>',
        '<text data-check-box="1" x="518" y="238" text-anchor="end" class="city-lbl kdp-halo">Edinburgh</text>'
      );
      // Punchier GCSE callouts so large text stays crisp and zero-clip
      s = s.replace('1. Corunna Departure (Jul 1588)', '1. Corunna (Jul 1588)');
      s = s.replace('130 Ships &amp; 30,000 Men Sail North', '130 ships · 30,000 men');
      s = s.replace('2. Lizard Point &amp; Plymouth (29–31 Jul)', '2. Plymouth (29–31 Jul)');
      s = s.replace('7-Mile Crescent Sighted; English Seize Wind', 'Crescent sighted; wind seized');
      s = s.replace('3. Portland Bill &amp; Isle of Wight (2–4 Aug)', '3. Isle of Wight (2–4 Aug)');
      s = s.replace('Solent Anchorage Blocked; Herded East', 'Solent blocked; pushed east');
      s = s.replace('4. Calais Fireships (7–8 Aug) &amp; Dunkirk', '4. Calais Fireships (7–8 Aug)');
      s = s.replace('8 Fireships Cut Anchors; Parma Trapped Ashore', '8 fireships scatter fleet');
      s = s.replace('5. Battle of Gravelines (8 Aug 1588)', '5. Gravelines (8 Aug)');
      s = s.replace('Race-Built Broadsides Shatter Scattered Fleet', 'Broadside guns smash Armada');
      s = s.replace('6. “Protestant Wind” Retreat', '6. North Sea Retreat');
      s = s.replace('Blown Around Fair Isle (Aug 1588)', 'Gales drive fleet past Scotland');
      s = s.replace('7. 25+ Shipwrecks: Scotland &amp; Ireland', '7. 25+ Wrecks (Ireland)');
      s = s.replace('Anchorless Galleons Driven Ashore (~65 Lost)', '~65 ships lost total');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(9\.8|10\.6|10\.8|15)"/g, '<tspan x="$1" dy="14.5"');
      s = boostCssFonts(s, {
        '.ev-red': 1.28, '.ev-navy': 1.28, '.ev-amber': 1.28,
        '.ev-sub': 1.38, '.lbl-eng': 1.24, '.lbl-spn': 1.2,
        '.lbl-spn-sm': 1.2, '.lbl-ned': 1.2, '.lbl-sub': 1.3,
        '.city-lbl-maj': 1.26, '.city-lbl': 1.24,
      }, 10.6, 1.25);
      // Adjust Stage 3 & Stage 4 slightly so zero collision around Channel
      s = s.replace('x="579.9" y="469.1"', 'x="570" y="476"');
      s = s.replace(/<tspan x="579\.9"/g, '<tspan x="570"');
      s = s.replace('x="670" y="448"', 'x="694" y="444"');
      s = s.replace(/<tspan x="670"/g, '<tspan x="694"');
      // Nudge English Channel, North Sea, Tilbury Camp & ENGLAND & WALES halo
      s = s.replace('x="530.9" y="421.3" text-anchor="middle" class="sea-lbl-sm" transform="rotate(-12 530.9 421.3)">English Channel', 'x="538" y="438" text-anchor="middle" class="sea-lbl-sm kdp-halo" transform="rotate(-12 538 438)">English Channel');
      s = s.replace('x="608" y="246" text-anchor="middle" class="sea-lbl">North Sea', 'x="634" y="236" text-anchor="middle" class="sea-lbl kdp-halo">North Sea');
      s = s.replace('x="592" y="338" text-anchor="middle" class="city-lbl"', 'x="582" y="336" text-anchor="middle" class="city-lbl kdp-halo"');
      s = s.replace(/<tspan x="592"/g, '<tspan x="582"');
      s = s.replace('class="lbl-eng"><tspan x="558"', 'class="lbl-eng kdp-halo"><tspan x="558"');
      // Shift Stage 7 slightly left inside Atlantic Ocean
      s = s.replace('x="405" y="198.7"', 'x="395" y="194"');
      s = s.replace(/<tspan x="405"/g, '<tspan x="395"');
      return s;
    },
  },
  {
    id: 'kdp_eee_map6',
    unit: 'eee',
    src: 'public/images/eee/kt3/eee_map_l11_drake_circumnavigation_1577_80.svg',
    out: 'public/images/eee/maps/kdp_eee_map6_drake_1580_rotated.svg',
    title: 'Francis Drake’s Circumnavigation of the Globe (1577–80)',
    accId: 'HRH-GIS-EEE-KDP-M6',
    date: '2027 (Historical GIS Atlas: 1577–1580)',
    transform(svg) {
      let s = stripBottomLegend(stripGraticules(addWhiteHaloStyle(svg)));
      s = fixHeaderIp(s, 'HISTORYSTEP · FOR EDEXCEL B4: EXPLORATION & VOYAGES');
      // Strip tiny Portuguese/Spanish colonial port clutter
      for (const drop of ['Lisbon (Port.)', 'Goa (Port.)', 'Malacca (Port.)', 'Spanish Philippines', '← From Nova Albion', '← 68-Day Pacific Crossing to Moluccas', 'Valparaíso (Raided Dec 1578)', 'Callao / Lima (Feb 1579)']) {
        s = removeTextMatching(s, drop);
      }
      // Fix BRAZIL colliding with outbound blue track -> move west + white halo
      s = s.replace(
        '<text data-check-box="1" x="404.1" y="407.5" text-anchor="middle" class="lbl-port"><tspan x="404.1" dy="0">BRAZIL</tspan><tspan x="404.1" dy="10.2" class="pin-sub">(Portuguese)</tspan></text>',
        '<text data-check-box="1" x="380" y="395" text-anchor="middle" class="lbl-port kdp-halo"><tspan x="380" dy="0">BRAZIL</tspan><tspan x="380" dy="14" class="pin-sub">(Port.)</tspan></text>'
      );
      // Nudge Portuguese Cape Spice Route clear of orange dashed line
      s = s.replace(
        '<text data-check-box="1" x="756.5" y="422" text-anchor="middle" class="route-lbl-amber">Portuguese Cape Spice Route</text>',
        '<text data-check-box="1" x="766" y="402" text-anchor="middle" class="route-lbl-amber kdp-halo">Cape Spice Route</text>'
      );
      // Simplify the 6 milestone labels into punchy GCSE lines
      s = s.replace('Pelican Renamed Golden Hind • Pacific Gales', 'Renamed Golden Hind');
      s = s.replace('26 Tons Silver &amp; Gold (£140,000 Prize)', '£140k silver prize');
      s = s.replace('California Claimed for Queen Elizabeth I', 'California claimed');
      s = s.replace('Sultan’s Spice Treaty &amp; 6 Tons of Cloves', 'Clove trade treaty');
      s = s.replace('Rounds Africa → 4,700% Profit &amp; Deptford Knighthood', 'Jun 1580 · Homeward leg');
      s = s.replace('1. Plymouth (England)', '1. Plymouth');
      s = s.replace('2. Strait of Magellan (Aug–Sep 1578)', '2. Magellan Strait (1578)');
      s = s.replace('3. Cacafuego Captured (1 Mar 1579)', '3. Cacafuego (Mar 1579)');
      s = s.replace('4. Nova Albion (Jun 1579)', '4. Nova Albion (Jun 1579)');
      s = s.replace('5. Moluccas / Ternate (Nov 1579)', '5. Ternate (Nov 1579)');
      s = s.replace('6. Cape of Good Hope (Jun 1580)', '6. Cape of Good Hope (1580)');
      s = s.replace('TERRA AUSTRALIS / AUSTRALIA', 'AUSTRALIA');
      s = s.replace(/<tspan x="([0-9.]+)" dy="(10|10\.2|10\.6|13\.5)"/g, '<tspan x="$1" dy="14.5"');
      s = boostCssFonts(s, {
        '.pin-title': 1.28, '.pin-sub': 1.38, '.lbl-spain': 1.24,
        '.lbl-port': 1.24, '.lbl-ctx': 1.22, '.sea-lbl': 1.18,
        '.sea-lbl-sm': 1.25, '.route-lbl-amber': 1.28,
      }, 10.6, 1.25);
      // Keep Nova Albion, Plymouth, North Atlantic & Moluccas cleanly separated
      s = s.replace('x="131.3" y="227.8"', 'x="136" y="225"');
      s = s.replace(/<tspan x="131\.3"/g, '<tspan x="136"');
      s = s.replace('x="452.5" y="221.3"', 'x="442" y="206"');
      s = s.replace(/<tspan x="452\.5"/g, '<tspan x="442"');
      s = s.replace('x="388.4" y="276.8" text-anchor="middle" class="sea-lbl">North Atlantic Ocean', 'x="316" y="294" text-anchor="middle" class="sea-lbl kdp-halo">North Atlantic Ocean');
      s = s.replace('x="927.9" y="434"', 'x="926" y="424"');
      s = s.replace(/<tspan x="927\.9"/g, '<tspan x="926"');
      return s;
    },
  },
];

// =========================================================================
// 3. REGISTER NEW KDP SVGs IN MASTER RIGHTS DB
// =========================================================================
function registerInRightsDb(jobs) {
  const dbPath = path.join(ROOT, 'scripts/master_rights_database.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  let added = 0;
  for (const job of jobs) {
    const assetPath = '/' + job.out.replace(/^public\//, '').replace(/\\/g, '/');
    const unitObj = db.units[job.unit];
    if (!unitObj) {
      console.warn(`[RIGHTS-DB] Unit missing: ${job.unit}`);
      continue;
    }
    const list = unitObj.assets || unitObj.sources || unitObj.images;
    if (!Array.isArray(list)) {
      console.warn(`[RIGHTS-DB] No array found inside unit ${job.unit}`);
      continue;
    }
    const existing = list.find((x) => x && x.asset_path === assetPath);
    const entry = {
      asset_path: assetPath,
      artifact_title: `${job.title} (90°-Rotated KDP Atlas Map)`,
      date: job.date,
      accession_id: job.accId,
      creator: 'HistoryStep Cartographic Studio (Natural Earth 1:10m Public Domain GIS Vectors)',
      repository: 'HistoryStep Original Cartographic Archive',
      source_url: 'https://www.naturalearthdata.com/',
      rights_status: 'Original Hub Cartographic IP (Public Domain Natural Earth GIS Vectors)',
      commercial_use_permitted: true,
    };
    if (existing) {
      Object.assign(existing, entry);
    } else {
      list.push(entry);
      added++;
    }
  }
  if (added > 0) {
    db.total_verified_assets = (db.total_verified_assets || 0) + added;
    db.last_updated = new Date().toISOString().slice(0, 10);
  }
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n');
  console.log(`[RIGHTS-DB] Synced ${jobs.length} KDP SVG entries (${added} newly added)`);
}

// =========================================================================
// 4. RUN COMPILER + HEADLESS CHROMIUM BOUNDING-BOX OVERLAP AUDIT
// =========================================================================
async function main() {
  patchLiveColdWarMap2();
  patchLiveCmeMap1();
  patchLiveEeeMap1Portugal();

  for (const job of JOBS) {
    const raw = fs.readFileSync(path.join(ROOT, job.src), 'utf8');
    const outSvg = job.transform(raw);
    fs.writeFileSync(path.join(ROOT, job.out), outSvg);
    console.log(`[COMPILED] ${job.id} -> ${job.out} (${outSvg.length} bytes)`);
  }

  registerInRightsDb(JOBS);

  // Launch Chromium to verify overlaps, edge clips, and TRUE printed font pt at 946×545px (.rot-box minus legend/takeaway)
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 946, height: 583, deviceScaleFactor: 2 });

  const PT_PER_PX_96 = 72 / 96; // 0.75 pt per CSS px at 96dpi
  let totalIssues = 0;

  for (const job of JOBS) {
    const svgContent = fs.readFileSync(path.join(ROOT, job.out), 'utf8');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      html,body{margin:0;padding:0;background:#fff;width:946px;height:583px;overflow:hidden;display:flex;align-items:center;justify-content:center;}
      svg{width:946px;height:583px;display:block;}
    </style></head><body>${svgContent}</body></html>`;
    await page.setContent(html, { waitUntil: 'load' });
    const report = await page.evaluate((ptPerPx) => {
      const svg = document.querySelector('svg');
      const vb = svg.viewBox.baseVal;
      const svgRect = svg.getBoundingClientRect();
      const scaleX = svgRect.width / vb.width;
      const boxes = [];
      let minPt = 999;
      let minLbl = '';
      for (const t of svg.querySelectorAll('text[data-check-box="1"], text.hdr-title')) {
        const txt = (t.textContent || '').trim().replace(/\s+/g, ' ');
        if (!txt) continue;
        const r = t.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(t);
        const fsSvg = parseFloat(cs.fontSize) || 0;
        const pt = fsSvg * scaleX * ptPerPx;
        // Also check tspans
        let tMinPt = pt;
        for (const sp of t.querySelectorAll('tspan')) {
          const spFs = parseFloat(getComputedStyle(sp).fontSize) || fsSvg;
          const spPt = spFs * scaleX * ptPerPx;
          if (spPt < tMinPt) tMinPt = spPt;
        }
        if (tMinPt < minPt) { minPt = tMinPt; minLbl = txt.slice(0, 32); }
        boxes.push({
          txt: txt.slice(0, 30),
          l: r.left - svgRect.left,
          r: r.right - svgRect.left,
          t: r.top - svgRect.top,
          b: r.bottom - svgRect.top,
        });
      }
      const overlaps = [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
          if (ox > 3 && oy > 3) {
            overlaps.push(`${a.txt} <-> ${b.txt} (${Math.round(ox)}x${Math.round(oy)})`);
          }
        }
      }
      const clips = boxes.filter((b) => b.l < -2 || b.t < -2 || b.r > svgRect.width + 2 || b.b > svgRect.height + 2)
        .map((b) => `${b.txt} [${Math.round(b.l)},${Math.round(b.t)},${Math.round(b.r)},${Math.round(b.b)}]`);
      return { count: boxes.length, minPt: Math.round(minPt * 10) / 10, minLbl, overlaps, clips };
    }, PT_PER_PX_96);

    const status = report.overlaps.length || report.clips.length ? 'WARN' : 'PASS';
    if (status === 'WARN') totalIssues += report.overlaps.length + report.clips.length;
    console.log(`[${status}] ${job.id.padEnd(13)} | labels=${String(report.count).padStart(2)} | minPt=${report.minPt}pt ("${report.minLbl}") | ov=${report.overlaps.length} | clip=${report.clips.length}`);
    if (report.overlaps.length) console.log('   OVERLAPS:', report.overlaps.slice(0, 6).join(' ; '));
    if (report.clips.length) console.log('   CLIPS:   ', report.clips.slice(0, 6).join(' ; '));

    await page.screenshot({ path: path.join(PREVIEW_DIR, `${job.id}.png`), fullPage: false });
  }

  // Also preview patched CME Map 1
  await page.setViewport({ width: 860, height: 980, deviceScaleFactor: 1 });
  const cmeSvg = fs.readFileSync(path.join(ROOT, 'public/images/cme_gcse_map_1947_partition.svg'), 'utf8');
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:#fff;">${cmeSvg}</body></html>`);
  await page.screenshot({ path: path.join(PREVIEW_DIR, 'cme_map1_fixed.png'), fullPage: false });

  await browser.close();
  console.log(`\nDone! Preview PNGs saved to ${PREVIEW_DIR} | total overlap/clip warnings: ${totalIssues}`);
}

main().catch((err) => {
  console.error('❌ MAP COMPILER FAILED:', err);
  process.exit(1);
});
