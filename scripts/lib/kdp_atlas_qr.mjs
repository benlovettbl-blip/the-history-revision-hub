/**
 * scripts/lib/kdp_atlas_qr.mjs
 * Shared Option A compact Colour-Atlas QR badge helper for all 6 map-bearing KDP books.
 * Renders a crisp 13.5 mm × 13.5 mm inline QR SVG (EC level M) + positive bonus framing
 * ("FREE COLOUR ATLAS · Scan to zoom in colour") linking straight to:
 *   https://historystep.co.uk/atlas.html?u=<unit>&m=<map>
 */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');

export function buildAtlasUrl(unitKey, mapKey) {
  return `https://historystep.co.uk/atlas.html?u=${encodeURIComponent(unitKey)}&m=${encodeURIComponent(mapKey)}`;
}

export function buildAtlasQrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code to full-colour interactive atlas"><rect width="${size}" height="${size}" fill="#ffffff"/><path d="${d}" fill="#000000"/></svg>`;
}

export function renderAtlasQrBadge(unitKey, mapKey, { sub = 'Scan to zoom in colour' } = {}) {
  const url = buildAtlasUrl(unitKey, mapKey);
  return `<div class="hs-atlas-qr" data-atlas-url="${url}">
    <div class="hs-atlas-qr-code">${buildAtlasQrSvg(url)}</div>
    <div class="hs-atlas-qr-txt"><b>FREE COLOUR ATLAS</b><span>${sub}</span><span class="hs-atlas-qr-url">historystep.co.uk/atlas</span></div>
  </div>`;
}

export const KDP_ATLAS_QR_CSS = `
  .hs-atlas-qr {
    display: inline-flex;
    align-items: center;
    gap: 2mm;
    flex-shrink: 0;
    background: #ffffff;
    border: 0.75pt solid #111111;
    border-radius: 1.2mm;
    padding: 1mm 1.8mm 1mm 1mm;
    box-sizing: border-box;
    min-height: 15.8mm;
  }
  .hs-atlas-qr-code {
    width: 13.5mm;
    height: 13.5mm;
    flex-shrink: 0;
    background: #ffffff;
    padding: 0.4mm;
    box-sizing: border-box;
  }
  .hs-atlas-qr-code svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .hs-atlas-qr-txt {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.45mm;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    line-height: 1.15;
    color: #111111;
    text-align: left;
    white-space: nowrap;
  }
  .hs-atlas-qr-txt b {
    font-size: 6.4pt;
    font-weight: 800;
    letter-spacing: 0.35pt;
    text-transform: uppercase;
  }
  .hs-atlas-qr-txt span {
    font-size: 6.2pt;
    font-weight: 500;
    color: #374151;
  }
  .hs-atlas-qr-txt .hs-atlas-qr-url {
    font-size: 5.8pt;
    font-weight: 700;
    color: #111111;
  }
  .hs-atlas-foot-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3mm;
  }
  .hs-atlas-foot-row > .hs-atlas-foot-copy {
    flex: 1;
    min-width: 0;
  }
`;
