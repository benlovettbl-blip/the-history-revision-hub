#!/usr/bin/env node
/**
 * scripts/compile_engraved_edexcel_kdp_maps.cjs
 *
 * Compiles ALL 15 unified HistoryStep Real-DEM Engraved Atlas monochrome plates
 * for the 4 Edexcel GCSE KDP Paperbacks (zero live website mutations, $0.00 TTS):
 *   - Crime & Punishment (1):  crime_whitechapel
 *   - Middle East (4):         cme_1947, cme_1949, cme_1967, cme_1995
 *   - Cold War (6):            cw_1945*, cw_1955, cw_1961, cw_1962, cw_1979, cw_1989*
 *   - Early Elizabethan (4):   eee_1558, eee_1569, eee_1588, eee_virginia*
 *   (* = 90° rotated full-page landscape hero plates, 250×172mm, min >= 7.9 pt)
 *
 * Outputs SVG + grayscale PNG into `temp_backups/kdp_engraved_edexcel_maps/`.
 * Usage:
 *   node scripts/compile_engraved_edexcel_kdp_maps.cjs [--book=crime|cme|cw|eee] [--only=<id>]
 */

const puppeteer = require('puppeteer');
const kit = require('./lib/engraved_edexcel_kit.cjs');
const crimeCme = require('./lib/engraved_edexcel_crime_cme.cjs');
const cw = require('./lib/engraved_edexcel_cw.cjs');
const eee = require('./lib/engraved_edexcel_eee.cjs');

const BUILDERS = [
  ['crime', 'crime_whitechapel', crimeCme.buildCrimeWhitechapel],
  ['cme', 'cme_1947', crimeCme.buildCme1947],
  ['cme', 'cme_1949', crimeCme.buildCme1949],
  ['cme', 'cme_1967', crimeCme.buildCme1967],
  ['cme', 'cme_1995', crimeCme.buildCme1995],
  ['cw', 'cw_1945', cw.buildCw1945],
  ['cw', 'cw_1955', cw.buildCw1955],
  ['cw', 'cw_1961', cw.buildCw1961],
  ['cw', 'cw_1962', cw.buildCw1962],
  ['cw', 'cw_1979', cw.buildCw1979],
  ['cw', 'cw_1989', cw.buildCw1989],
  ['eee', 'eee_1558', eee.buildEee1558],
  ['eee', 'eee_1569', eee.buildEee1569],
  ['eee', 'eee_1588', eee.buildEee1588],
  ['eee', 'eee_virginia', eee.buildEeeVirginia],
];

const bookArg = (process.argv.find((a) => a.startsWith('--book=')) || '').split('=')[1] || '';
const onlyArg = (process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '';

(async () => {
  const jobs = BUILDERS.filter(([b, id]) => (!bookArg || b === bookArg) && (!onlyArg || id === onlyArg));
  if (!jobs.length) {
    console.error('No matching plates.');
    process.exit(1);
  }
  console.log(`\n🗺️  Compiling ${jobs.length} Engraved Edexcel KDP Atlas plate(s) -> ${kit.OUT_DIR}\n`);
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const results = [];
  try {
    for (const [, id, fn] of jobs) {
      const spec = await fn();
      const res = await kit.auditAndRenderPlate(browser, spec);
      results.push(res);
    }
  } finally {
    await browser.close();
  }
  const pass = results.filter((r) => r.ok).length;
  const warn = results.length - pass;
  console.log(`\nSummary: ${pass}/${results.length} PASS | ${warn} WARN`);
  if (warn > 0) process.exitCode = 1;
})();
