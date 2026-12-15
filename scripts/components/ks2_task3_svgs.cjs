/**
 * scripts/components/ks2_task3_svgs.cjs
 *
 * Central aggregator + SVG exporter for Wave 2 KS2 Task 3 Carbon SVGs & Thinking Head starters
 * across the 11 six-lesson KS2 units (66 lessons).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

const KS2_TASK3_SVGS = {};
const KS2_HEAD_STARTERS = {};

for (const waveFile of ['./ks2_svgs_wave2a.cjs', './ks2_svgs_wave2b.cjs', './ks2_svgs_wave2c.cjs']) {
  const full = path.join(__dirname, waveFile);
  if (!fs.existsSync(full)) continue;
  const mod = require(full);
  if (mod && mod.SVGS) Object.assign(KS2_TASK3_SVGS, mod.SVGS);
  if (mod && mod.HEAD_STARTERS) Object.assign(KS2_HEAD_STARTERS, mod.HEAD_STARTERS);
}

function withLexendSvgFont(svgMarkup, standalone = false) {
  let out = String(svgMarkup || '').trim();
  if (!out) return '';
  if (!/font-family=/i.test(out)) {
    out = out.replace(/<svg\b/i, '<svg font-family="Lexend, Segoe UI, Arial, sans-serif"');
  }
  if (standalone) {
    if (/width="100%"/i.test(out)) {
      out = out.replace(/width="100%"\s+height="100%"/i, 'width="440" height="490"');
    } else if (!/\bwidth=/i.test(out)) {
      out = out.replace(/<svg\b/i, '<svg width="440" height="490"');
    }
  }
  return out;
}

function exportUnitTask3Svgs(unitId) {
  const entries = KS2_TASK3_SVGS[unitId];
  if (!Array.isArray(entries) || entries.length === 0) return 0;
  const pubDir = path.join(ROOT, 'public', 'units', unitId, 'assets');
  const srcDir = path.join(ROOT, 'units', unitId, 'assets');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });

  let written = 0;
  entries.forEach((entry, idx) => {
    if (!entry || !entry.svg) return;
    const pad = String(idx + 1).padStart(2, '0');
    const fname = `task3_svg_l${pad}.svg`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${withLexendSvgFont(entry.svg, true)}\n`;
    fs.writeFileSync(path.join(pubDir, fname), xml, 'utf8');
    fs.writeFileSync(path.join(srcDir, fname), xml, 'utf8');
    written++;
  });
  return written;
}

module.exports = {
  KS2_TASK3_SVGS,
  KS2_HEAD_STARTERS,
  withLexendSvgFont,
  exportUnitTask3Svgs,
};
