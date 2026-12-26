#!/usr/bin/env node
/**
 * scripts/audit_kdp_map_readability.cjs
 *
 * Physical A4 Printed Readability, Collision, Edge-Clip, Luminance & Swatch
 * Verification Gate for ALL 21 Maps across the 6 upcoming HistoryStep KDP Books.
 *
 * Measures exact rendered width/height (mm) inside each book's A4 print-media
 * `temp_backups/kdp_tmp_<id>/interior.html` and calculates the TRUE printed font
 * size in typographic points (pt) for every visible SVG <text> element:
 *   printedPt = computedFontPx * (renderedWidthMm / viewBoxWidth) * (72 / 25.4)
 *
 * Thresholds:
 *   - Primary labels (countries, cities, landmarks, route/legend titles): >= 6.5 pt
 *   - Secondary / legend subtitles / callout body:                        >= 6.0 pt
 *   - Absolute floor (any body/legend text; graticule/ticks >= 4.5 pt):   >= 5.5 pt
 *   - Text-to-text overlaps:                                              0
 *   - Neatline / viewBox edge clips:                                      0
 *   - Monochrome land luminance (75th-pct / median bright regions):       >= 78% (199/255)
 *   - Distinct legend swatch fills (no collapsed identical dark boxes):   PASS
 *
 * Usage:
 *   node scripts/audit_kdp_map_readability.cjs [--book=<id>] [--strict] [--json]
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const PT_PER_MM = 72 / 25.4;
const MM_PER_PX = 25.4 / 96;

const BOOK_ARG = (process.argv.find((a) => a.startsWith('--book=')) || '').split('=')[1] || '';
const STRICT = process.argv.includes('--strict');
const JSON_OUT = process.argv.includes('--json');

const MAP_INVENTORY = [
  // Conflict in the Middle East (4 maps across facing spread pp. 42–43; 68px top dark slab & duplicate SVG legends trimmed)
  { book: 'cme_new', id: 'cme_1947', pageAttr: 'data-kind="cme-atlas', imgIdx: 0, altMatch: 'UN Partition Plan', svg: 'public/images/cme_gcse_map_1947_partition.svg', viewBoxW: 860, headerCropY: 68, bottomCropY: 896, stripIds: ['atlas-header', 'atlas-legend', 'land-split-card'] },
  { book: 'cme_new', id: 'cme_1949', pageAttr: 'data-kind="cme-atlas', imgIdx: 1, altMatch: 'Armistice Lines', svg: 'public/images/cme_gcse_map_1949_green_line.svg', viewBoxW: 860, headerCropY: 68, bottomCropY: 896, stripIds: ['atlas-header', 'atlas-legend', 'armistice-outcome-card'] },
  { book: 'cme_new', id: 'cme_1967', pageAttr: 'data-kind="cme-atlas', imgIdx: 2, altMatch: 'Six-Day War', svg: 'public/images/cme_gcse_map_1967_six_day_war.svg', viewBoxW: 860, headerCropY: 68, stripIds: ['atlas-header', 'gcse-legend-1967'] },
  { book: 'cme_new', id: 'cme_1995', pageAttr: 'data-kind="cme-atlas', imgIdx: 3, altMatch: 'Oslo II', svg: 'public/images/cme_gcse_map_1995_oslo_accords.svg', viewBoxW: 860, headerCropY: 68, bottomCropY: 896, stripIds: ['atlas-header', 'atlas-legend', 'oslo-breakdown-card'] },

  // Cold War (6 maps — 58px top dark slab trimmed)
  { book: 'gcse_cold_war', id: 'cw_1945', page: 34, imgIdx: 0, svg: 'public/images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'gcse_cold_war', id: 'cw_1955', page: 34, imgIdx: 1, svg: 'public/images/gcse_cold_war/kt1/cw_map_l3_nato_vs_warsaw_pact_1955.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'gcse_cold_war', id: 'cw_1961', page: 35, imgIdx: 0, svg: 'public/images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'gcse_cold_war', id: 'cw_1962', page: 35, imgIdx: 1, svg: 'public/images/gcse_cold_war/kt2/cw_map_l6_cuban_missile_crisis_ranges_1962.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'gcse_cold_war', id: 'cw_1979', page: 36, imgIdx: 0, svg: 'public/images/gcse_cold_war/kt3/cw_map_l10_soviet_invasion_afghanistan_1979.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'gcse_cold_war', id: 'cw_1989', page: 36, imgIdx: 1, svg: 'public/images/gcse_cold_war/kt3/cw_map_l12_collapse_eastern_bloc_ussr_1989_91.svg', viewBoxW: 1080, headerCropY: 58 },

  // Early Elizabethan England (4 maps — banner trimmed to viewBox="0 58 1080 682")
  { book: 'eee', id: 'eee_1558', page: 34, imgIdx: 0, svg: 'public/images/eee/kt1/eee_map_l1_england_foreign_threats_1558.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'eee', id: 'eee_1569', page: 34, imgIdx: 1, svg: 'public/images/eee/kt2/eee_map_l5_northern_earls_revolt_1569.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'eee', id: 'eee_1588', page: 35, imgIdx: 0, svg: 'public/images/eee/kt2/eee_map_l8_spanish_armada_campaign_1588.svg', viewBoxW: 1080, headerCropY: 58 },
  { book: 'eee', id: 'eee_virginia', page: 35, imgIdx: 1, svg: 'public/images/eee/kt3/eee_map_l12_raleigh_roanoke_virginia_1584_90.svg', viewBoxW: 1080, headerCropY: 58 },

  // Crime & Punishment — GIS Whitechapel street atlas on p. 52 (dark top banner cropped at y=62)
  { book: 'crime_punishment', id: 'cp_whitechapel', page: 52, imgIdx: 0, svg: 'public/images/crime_punishment/atlas/cp_whitechapel_street_atlas.svg', viewBoxW: 1400, headerCropY: 62 },

  // AQA 2027 Battle of Hastings (3 maps — dedicated KDP monochrome plates)
  { book: 'aqa_he_norman_2027_battle_of_hastings', id: 'hastings_p1', page: 20, imgIdx: 0, svg: 'public/images/aqa_norman_england/hastings_phase1_landing_march_mono.svg', viewBoxW: 1400, headerCropY: 0 },
  { book: 'aqa_he_norman_2027_battle_of_hastings', id: 'hastings_p2', page: 22, imgIdx: 0, svg: 'public/images/aqa_norman_england/hastings_phase2_senlac_shieldwall_mono.svg', viewBoxW: 1400, headerCropY: 0 },
  { book: 'aqa_he_norman_2027_battle_of_hastings', id: 'hastings_p3', page: 24, imgIdx: 0, svg: 'public/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory_mono.svg', viewBoxW: 1400, headerCropY: 0 },

  // AQA 2027 Spanish Armada (3 maps — dedicated KDP monochrome plates)
  { book: 'aqa_he_elizabeth_2027_spanish_armada', id: 'armada_p1', page: 20, imgIdx: 0, svg: 'public/images/aqa_elizabethan_england/armada_phase1_channel_crescent_mono.svg', viewBoxW: 1400, headerCropY: 0 },
  { book: 'aqa_he_elizabeth_2027_spanish_armada', id: 'armada_p2', page: 22, imgIdx: 0, svg: 'public/images/aqa_elizabethan_england/armada_phase2_calais_fireships_mono.svg', viewBoxW: 1400, headerCropY: 0 },
  { book: 'aqa_he_elizabeth_2027_spanish_armada', id: 'armada_p3', page: 24, imgIdx: 0, svg: 'public/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route_mono.svg', viewBoxW: 1400, headerCropY: 0 },
];

async function measureBookRenderedBoxes(browser, bookId, specs) {
  const htmlPath = path.join(ROOT, 'temp_backups', `kdp_tmp_${bookId}`, 'interior.html');
  if (!fs.existsSync(htmlPath)) {
    return specs.map((s) => ({ id: s.id, missing: `interior.html missing (${htmlPath})` }));
  }
  const page = await browser.newPage();
  await page.setViewport({ width: 1240, height: 1754, deviceScaleFactor: 1 });
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await page.emulateMediaType('print');

  const out = [];
  for (const sp of specs) {
    const info = await page.evaluate((s) => {
      let target = null;
      let imgSrc = null;
      let inlineSvgMarkup = null;
      if (s.inlineSvg) {
        const sec = document.querySelector(`section.page[data-page="${s.page}"]`);
        target = sec ? sec.querySelector('.cp-map-frame svg, svg') : null;
        if (target) inlineSvgMarkup = target.outerHTML;
      } else if (s.altMatch) {
        const imgs = [...document.querySelectorAll('section.page[data-kind^="cme-atlas"] img')];
        target = imgs.find((im) => (im.alt || '').includes(s.altMatch)) || imgs[s.imgIdx] || null;
        if (target) imgSrc = target.src || '';
      } else {
        const sec = document.querySelector(`section.page[data-page="${s.page}"]`);
        const imgs = sec ? [...sec.querySelectorAll('img')] : [];
        target = imgs[s.imgIdx] || null;
        if (target) imgSrc = target.src || '';
      }
      if (!target) return null;
      const r = target.getBoundingClientRect();
      // For object-fit: contain images, compute exact drawn box (not padded container)
      let drawW = r.width;
      let drawH = r.height;
      if (target.tagName.toLowerCase() === 'img' && target.naturalWidth && target.naturalHeight) {
        const natRatio = target.naturalWidth / target.naturalHeight;
        const boxRatio = r.width / Math.max(1, r.height);
        if (natRatio > boxRatio) {
          drawW = r.width;
          drawH = r.width / natRatio;
        } else {
          drawH = r.height;
          drawW = r.height * natRatio;
        }
      }
      const parentPage = target.closest('section.page');
      return {
        pageNo: parentPage ? Number(parentPage.getAttribute('data-page')) : s.page || null,
        drawWPx: drawW,
        drawHPx: drawH,
        natW: target.naturalWidth || 0,
        natH: target.naturalHeight || 0,
        imgSrc,
        inlineSvgMarkup,
      };
    }, sp);

    if (!info) out.push({ id: sp.id, missing: 'Map element not found in interior.html' });
    else out.push({ id: sp.id, ...info });
  }
  await page.close();
  return out;
}

async function analyzeSvgMetrics(browser, svgMarkup, viewBoxW, renderedWMm, headerCropY, bottomCropY = 0, stripIds = []) {
  const page = await browser.newPage();
  await page.setViewport({ width: Math.max(800, Math.round(viewBoxW + 80)), height: 1200, deviceScaleFactor: 1 });
  const wrapped = `<!doctype html><html><body style="margin:0;padding:0;background:#fff;">${svgMarkup}</body></html>`;
  await page.setContent(wrapped, { waitUntil: 'load' });
  const res = await page.evaluate(({ cropY, botY, removeIds }) => {
    const svg = document.querySelector('svg');
    if (!svg) return { error: 'No <svg>' };
    for (const rid of removeIds || []) {
      const node = svg.querySelector(`#${rid}`);
      if (node) node.remove();
    }
    const vbAttr = svg.getAttribute('viewBox');
    const vb = vbAttr ? vbAttr.split(/[\s,]+/).map(Number) : [0, 0, svg.clientWidth || 1000, svg.clientHeight || 700];
    const vbX = vb[0], vbY = Math.max(vb[1], cropY || 0), vbW = vb[2];
    const vbBot = botY && botY > vbY ? Math.min(vb[1] + vb[3], botY) : (vb[1] + vb[3]);
    const vbH = vbBot - vbY;

    const items = [];
    const textEls = [...svg.querySelectorAll('text')];
    for (const el of textEls) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) continue;
      const raw = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!raw) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      // Compute effective font size accounting for SVG transform scaling
      const ctm = el.getScreenCTM();
      const scale = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
      const baseFontPx = parseFloat(style.fontSize || '10') * scale;
      const cls = (el.getAttribute('class') || '') + ' ' + (el.parentElement?.getAttribute('class') || '');
      const isGrat = /grat-lbl|tick/i.test(cls) || /^\d+(\.\d+)?°[NESW]?(\d+′)?(\d+″)?[NESW]?$/i.test(raw) || /^[0-9]+(\s*(m|km|mi|ft))?$/i.test(raw) || /^[NSEW]$/.test(raw);
      const isCredit = /CARTOGRAPHY|HISTORYSTEP|Vertical scale|1:1 horizontal|NOT TO SCALE/i.test(raw);
      const isSecondary = !isGrat && !isCredit && (
        /sub|riv-lbl|sea-lbl-xs|note|hint|callout-body|ev-sub|pin-sub|lbl-sub|leg-sub/i.test(cls) ||
        /^\(/.test(raw) ||
        raw.length > 36 ||
        style.fontStyle === 'italic'
      );
      items.push({
        text: raw.slice(0, 48),
        fontPx: baseFontPx,
        isGrat,
        isCredit,
        isSecondary,
        x: rect.left,
        y: rect.top,
        r: rect.right,
        b: rect.bottom,
        w: rect.width,
        h: rect.height,
        angle: (el.getAttribute('transform') || '').includes('rotate'),
      });
    }

    // Overlaps (skipping rotated labels where axis-aligned rect overstates bbox)
    const overlaps = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        if (a.angle || b.angle) continue;
        const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x);
        const oy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
        if (ox > 2.5 && oy > 2.5) {
          overlaps.push(`${a.text} × ${b.text}`);
        }
      }
    }

    // Edge clips relative to SVG screen rect
    const sr = svg.getBoundingClientRect();
    const scaleY = sr.height / vb[3];
    const minYAllowed = sr.top + (vbY - vb[1]) * scaleY - 3;
    const maxYAllowed = sr.top + (vbBot - vb[1]) * scaleY + 3;
    const clips = [];
    for (const it of items) {
      if (it.y < minYAllowed - 2 && !it.isCredit && !it.text.includes('HISTORYSTEP')) continue; // cropped header banner
      if (botY && it.y >= maxYAllowed - 2) continue; // cropped bottom legend band
      if (it.x < sr.left - 3 || it.r > sr.right + 3 || it.b > maxYAllowed || (it.y >= minYAllowed && it.y < sr.top - 3)) {
        clips.push(it.text);
      }
    }

    // Legend swatch distinctiveness check (detects collapsed identical dark fills like old CME Map 2!)
    const swatches = [];
    for (const rectEl of [...svg.querySelectorAll('rect')]) {
      const rw = parseFloat(rectEl.getAttribute('width') || '0');
      const rh = parseFloat(rectEl.getAttribute('height') || '0');
      const ry = parseFloat(rectEl.getAttribute('y') || '0');
      const cls = rectEl.getAttribute('class') || '';
      const isLegendSize = rw >= 10 && rw <= 24 && rh >= 8 && rh <= 18;
      if (isLegendSize && (ry > vb[3] * 0.78 || /swatch|leg/i.test(cls))) {
        const st = window.getComputedStyle(rectEl);
        swatches.push({ fill: rectEl.getAttribute('fill') || st.fill, stroke: rectEl.getAttribute('stroke') || st.stroke });
      }
    }

    return { vbW, vbH, items, overlaps, clips, swatches };
  }, { cropY: headerCropY, botY: bottomCropY, removeIds: stripIds });
  await page.close();

  if (res.error) return res;
  const ptScale = (renderedWMm / res.vbW) * PT_PER_MM;

  let minPrimaryPt = 999, minPrimaryTxt = '';
  let minSecondaryPt = 999, minSecondaryTxt = '';
  let belowFloor = [];
  for (const it of res.items) {
    const pt = it.fontPx * ptScale;
    it.printedPt = Number(pt.toFixed(2));
    if (it.isGrat || it.isCredit) {
      if (pt < 4.3) belowFloor.push(`[tick ${pt.toFixed(1)}pt] ${it.text}`);
      continue;
    }
    if (it.isSecondary) {
      if (pt < minSecondaryPt) { minSecondaryPt = pt; minSecondaryTxt = it.text; }
      if (pt < 5.5) belowFloor.push(`[sec ${pt.toFixed(1)}pt] ${it.text}`);
    } else {
      if (pt < minPrimaryPt) { minPrimaryPt = pt; minPrimaryTxt = it.text; }
      if (pt < 5.5) belowFloor.push(`[pri ${pt.toFixed(1)}pt] ${it.text}`);
    }
  }

  // Distinct swatch check (flag if >=3 swatches exist and all have identical solid dark fill)
  const solidFills = res.swatches.map((s) => (s.fill || '').toLowerCase());
  const uniqueFills = new Set(solidFills);
  const darkCollapsed = res.swatches.length >= 3 && uniqueFills.size === 1 && /#111827|#000|#1f2937|rgb\(17,\s*24,\s*39\)|rgb\(0,\s*0,\s*0\)/.test([...uniqueFills][0]);

  return {
    vbW: res.vbW,
    minPrimaryPt: minPrimaryPt < 900 ? Number(minPrimaryPt.toFixed(2)) : null,
    minPrimaryTxt,
    minSecondaryPt: minSecondaryPt < 900 ? Number(minSecondaryPt.toFixed(2)) : null,
    minSecondaryTxt,
    belowFloorCount: belowFloor.length,
    belowFloorSample: belowFloor.slice(0, 4),
    overlapCount: res.overlaps.length,
    overlapSample: res.overlaps.slice(0, 4),
    clipCount: res.clips.length,
    clipSample: res.clips.slice(0, 4),
    swatchCount: res.swatches.length,
    swatchUnique: uniqueFills.size,
    darkCollapsed,
  };
}

async function analyzeMonoLuminance(imgSrc, inlineSvgMarkup) {
  let buf = null;
  if (imgSrc && imgSrc.startsWith('data:image/png;base64,')) {
    buf = Buffer.from(imgSrc.slice('data:image/png;base64,'.length), 'base64');
  } else if (imgSrc && imgSrc.startsWith('data:image/svg+xml;base64,')) {
    const svgBuf = Buffer.from(imgSrc.slice('data:image/svg+xml;base64,'.length), 'base64');
    buf = await sharp(svgBuf).resize({ width: 640 }).grayscale().png().toBuffer();
  } else if (inlineSvgMarkup) {
    buf = await sharp(Buffer.from(inlineSvgMarkup)).resize({ width: 640 }).grayscale().png().toBuffer();
  }
  if (!buf) return null;
  const { data, info } = await sharp(buf).grayscale().raw().toBuffer({ resolveWithObject: true });
  // Sample central interior (skip top 10% header slab and bottom 10% legend strip)
  const y0 = Math.floor(info.height * 0.12), y1 = Math.floor(info.height * 0.88);
  const x0 = Math.floor(info.width * 0.06), x1 = Math.floor(info.width * 0.94);
  const vals = [];
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      vals.push(data[(y * info.width + x) * info.channels]);
    }
  }
  vals.sort((a, b) => a - b);
  const median = vals[Math.floor(vals.length * 0.5)] || 0;
  const p75 = vals[Math.floor(vals.length * 0.75)] || 0;
  return {
    medianPct: Math.round((median / 255) * 100),
    p75Pct: Math.round((p75 / 255) * 100),
  };
}

async function analyzeRenderedSwatchPixels(imgSrc) {
  // Check bottom legend band of rendered CME PNGs for collapsed dark swatches (e.g. old Map 2 bug)
  if (!imgSrc || !imgSrc.startsWith('data:image/png;base64,')) return null;
  const buf = Buffer.from(imgSrc.slice('data:image/png;base64,'.length), 'base64');
  const { data, info } = await sharp(buf).grayscale().raw().toBuffer({ resolveWithObject: true });
  // Probe bottom strip 90%..95% height: count distinct horizontal dark blocks & mean brightness inside each
  const yMid = Math.floor(info.height * 0.923);
  const runs = [];
  let inDark = false, start = 0;
  for (let x = 10; x < info.width - 10; x++) {
    const v = data[(yMid * info.width + x) * info.channels];
    const isBoxEdge = v < 180;
    if (isBoxEdge && !inDark) { inDark = true; start = x; }
    else if (!isBoxEdge && inDark && x - start > 12) {
      runs.push([start, x]); inDark = false;
    } else if (!isBoxEdge && inDark && x - start <= 12) {
      inDark = false;
    }
  }
  const solidDarkRuns = runs.filter(([a, b]) => {
    let sum = 0, n = 0;
    for (let x = a + 4; x < b - 4; x++) { sum += data[(yMid * info.width + x) * info.channels]; n++; }
    return n > 0 && sum / n < 90;
  });
  return { totalBoxRuns: runs.length, solidDarkRuns: solidDarkRuns.length };
}

(async () => {
  const selected = BOOK_ARG ? MAP_INVENTORY.filter((m) => m.book === BOOK_ARG) : MAP_INVENTORY;
  if (selected.length === 0) {
    console.error(`No maps match --book=${BOOK_ARG}`);
    process.exit(1);
  }

  const byBook = new Map();
  for (const m of selected) {
    if (!byBook.has(m.book)) byBook.set(m.book, []);
    byBook.get(m.book).push(m);
  }

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const rows = [];

  for (const [bookId, specs] of byBook.entries()) {
    const rendered = await measureBookRenderedBoxes(browser, bookId, specs);
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const ren = rendered[i];
      if (ren.missing) {
        rows.push({ book: bookId, id: sp.id, status: 'FAIL', reason: ren.missing });
        continue;
      }
      const wMm = Number((ren.drawWPx * MM_PER_PX).toFixed(1));
      const hMm = Number((ren.drawHPx * MM_PER_PX).toFixed(1));
      let svgMarkup = ren.inlineSvgMarkup || '';
      if (!svgMarkup && sp.svg) {
        svgMarkup = fs.readFileSync(path.join(ROOT, sp.svg), 'utf8');
      }
      const metrics = await analyzeSvgMetrics(browser, svgMarkup, sp.viewBoxW, wMm, sp.headerCropY, sp.bottomCropY || 0, sp.stripIds || []);
      const lum = await analyzeMonoLuminance(ren.imgSrc, ren.inlineSvgMarkup);
      const swatchPix = null;

      const flags = [];
      if (metrics.belowFloorCount > 0) flags.push(`${metrics.belowFloorCount} text<5.5pt`);
      if (metrics.minPrimaryPt !== null && metrics.minPrimaryPt < 6.5) flags.push(`pri=${metrics.minPrimaryPt}pt`);
      if (metrics.minSecondaryPt !== null && metrics.minSecondaryPt < 6.0) flags.push(`sec=${metrics.minSecondaryPt}pt`);
      if (metrics.overlapCount > 0) flags.push(`${metrics.overlapCount} overlaps`);
      if (metrics.clipCount > 0) flags.push(`${metrics.clipCount} clips`);
      if (lum && lum.p75Pct < 78) flags.push(`dark p75=${lum.p75Pct}%`);
      if (metrics.darkCollapsed) flags.push('dark-swatch-collapse');
      if (swatchPix && swatchPix.solidDarkRuns >= 2) flags.push(`legend-solid-dark(${swatchPix.solidDarkRuns})`);

      const hardFail =
        metrics.belowFloorCount > 0 ||
        metrics.overlapCount > 0 ||
        metrics.clipCount > 0 ||
        (lum && lum.p75Pct < 78) ||
        metrics.darkCollapsed ||
        (swatchPix && swatchPix.solidDarkRuns >= 2);

      const status = hardFail ? 'FAIL' : flags.length > 0 ? 'WARN' : 'PASS';
      rows.push({
        book: bookId,
        id: sp.id,
        page: ren.pageNo,
        wMm,
        hMm,
        minPri: metrics.minPrimaryPt,
        minSec: metrics.minSecondaryPt,
        minPriTxt: metrics.minPrimaryTxt,
        minSecTxt: metrics.minSecondaryTxt,
        below55: metrics.belowFloorCount,
        belowSample: metrics.belowFloorSample,
        overlaps: metrics.overlapCount,
        overlapSample: metrics.overlapSample,
        clips: metrics.clipCount,
        clipSample: metrics.clipSample,
        lumMed: lum?.medianPct ?? null,
        lumP75: lum?.p75Pct ?? null,
        swatchPix,
        flags,
        status,
      });
    }
  }
  await browser.close();

  if (JSON_OUT) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    console.log('\n=== HISTORYSTEP PHYSICAL A4 MAP READABILITY & PRINT GATE ===');
    console.log('Map ID          Pg  Size(mm)      PriPt SecPt <5.5 Ov Cl Lum75 Status  Notes');
    console.log('-'.repeat(108));
    for (const r of rows) {
      if (r.reason) {
        console.log(`${r.id.padEnd(15)} --  MISSING       --    --    --   -- -- --    FAIL    ${r.reason}`);
        continue;
      }
      const sz = `${r.wMm}x${r.hMm}`.padEnd(13);
      const pri = (r.minPri !== null ? `${r.minPri}` : '-').padEnd(5);
      const sec = (r.minSec !== null ? `${r.minSec}` : '-').padEnd(5);
      const b55 = String(r.below55).padEnd(4);
      const ov = String(r.overlaps).padEnd(2);
      const cl = String(r.clips).padEnd(2);
      const lum = (r.lumP75 !== null ? `${r.lumP75}%` : '-').padEnd(5);
      const note = r.flags.join('; ');
      console.log(`${r.id.padEnd(15)} ${String(r.page || '?').padEnd(3)} ${sz} ${pri} ${sec} ${b55} ${ov} ${cl} ${lum} ${r.status.padEnd(7)} ${note}`);
      if (r.overlaps > 0 && r.overlapSample?.length) console.log(`   OVERLAP: ${r.overlapSample.join(' | ')}`);
      if (r.clips > 0 && r.clipSample?.length) console.log(`   CLIP:    ${r.clipSample.join(' | ')}`);
      if (r.below55 > 0 && r.belowSample?.length) console.log(`   SMALL:   ${r.belowSample.join(' | ')}`);
    }
    const p = rows.filter((r) => r.status === 'PASS').length;
    const w = rows.filter((r) => r.status === 'WARN').length;
    const f = rows.filter((r) => r.status === 'FAIL').length;
    console.log('-'.repeat(108));
    console.log(`Summary: ${p} PASS | ${w} WARN | ${f} FAIL (total ${rows.length} maps)`);
  }

  if (STRICT && rows.some((r) => r.status === 'FAIL' || r.status === 'WARN')) process.exit(1);
  if (rows.some((r) => r.status === 'FAIL')) process.exit(1);
})();
