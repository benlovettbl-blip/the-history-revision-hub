/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 1 Option 10 (1HI0/10): Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900
 *
 * Compiles 5 1400x840 Chronological & Historic Environment Atlas SVGs + 5 1080x740 Lesson Stage Hook SVGs
 * using Natural Earth 10m UK Subunits & Official London Boroughs GIS boundaries,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate.
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  loadSubunits10m,
  loadLakes10m,
  loadRivers10m,
  loadLondonBoroughs,
  cleanPath,
  verifyAndScreenshotSvg,
} = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public/images/crime_punishment/atlas');
const RENDERS_DIR = path.join(ROOT, 'temp_backups/gis_renders_crime_punishment');
fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const subunits10m = loadSubunits10m();
const lakes10m = loadLakes10m();
const rivers10m = loadRivers10m();
const londonBoroughs = loadLondonBoroughs();

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBritainProjection(W, H, mapTop, footerH) {
  const mapBot = H - footerH;
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-5.8, 56.1],
        [2.1, 56.1],
        [-5.8, 49.9],
        [2.1, 49.9],
      ],
    },
  };
  const proj = d3Geo
    .geoConicEqualArea()
    .parallels([51, 55])
    .rotate([2.2, 0])
    .fitExtent(
      [
        [40, mapTop + 16],
        [W - 40, mapBot - 16],
      ],
      focusBox,
    );
  proj.clipWidth = W;
  proj.mapTop = mapTop;
  proj.mapBot = mapBot;
  return proj;
}

function makeWhitechapelProjection(W, H, mapTop, footerH) {
  const mapBot = H - footerH;
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-0.0865, 51.5238],
        [-0.0555, 51.5238],
        [-0.0865, 51.5078],
        [-0.0555, 51.5078],
      ],
    },
  };
  const proj = d3Geo
    .geoMercator()
    .fitExtent(
      [
        [36, mapTop + 16],
        [W - 36, mapBot - 16],
      ],
      focusBox,
    );
  proj.clipWidth = W;
  proj.mapTop = mapTop;
  proj.mapBot = mapBot;
  return proj;
}

function renderPolyLine(proj, coords, color, width = 2.8, dash = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }), 0.25);
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderGeoPolygon(proj, ringCoords, fill, stroke, width = 1.8, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const pathGen = d3Geo.geoPath(proj);
  const geom = h.rewindForD3({ type: 'Polygon', coordinates: [closed] });
  const d = cleanPath(pathGen(geom), 0.25);
  if (!d) return '';
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderBritainBase(proj, W, H, mapTop, mapBot) {
  const pathGen = d3Geo.geoPath(proj);
  const clipId = `clip_uk_${W}_${H}`;

  const landSvg = (subunits10m.features || [])
    .filter((f) => {
      const n = f.properties?.NAME || f.properties?.SUBUNIT || '';
      const adm = f.properties?.ADMIN || '';
      return /England|Wales|Scotland|N\. Ireland|Ireland|France|Belgium|Netherlands|Isle of Man|Jersey|Guernsey/i.test(
        `${n} ${adm}`,
      );
    })
    .map((f) => {
      const n = f.properties?.NAME || f.properties?.SUBUNIT || '';
      const isEnglandWales = /^(England|Wales)$/i.test(n);
      const isScot = /^Scotland$/i.test(n);
      const fill = isEnglandWales ? '#f6f2e4' : isScot ? '#eef2e6' : '#e2e8f0';
      const stroke = isEnglandWales || isScot ? '#94a3b8' : '#cbd5e1';
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.05"/>` : '';
    })
    .join('');

  const riversSvg = (rivers10m.features || [])
    .map((f) => {
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="none" stroke="#60a5fa" stroke-width="1.05" stroke-opacity="0.72"/>` : '';
    })
    .join('');

  const lakesSvg = (lakes10m.features || [])
    .map((f) => {
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="#bfdbfe" stroke="#60a5fa" stroke-width="0.7"/>` : '';
    })
    .join('');

  const [nsX, nsY] = proj([1.35, 54.4]);
  const [ecX, ecY] = proj([-1.2, 50.22]);

  return `
    <style>svg g { opacity: 1 !important; }</style>
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}"/>
      </clipPath>
    </defs>
    <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}" fill="#dbeafe"/>
    <g clip-path="url(#${clipId})">
      ${landSvg}
      ${riversSvg}
      ${lakesSvg}
      <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="12" font-weight="900" fill="#1e3a8a" fill-opacity="0.22" letter-spacing="3.5">NORTH SEA</text>
      <text x="${ecX.toFixed(1)}" y="${ecY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11" font-weight="900" fill="#1e3a8a" fill-opacity="0.22" letter-spacing="3">ENGLISH CHANNEL</text>
    </g>
  `;
}

function renderCallouts(proj, pins, isCompact = false) {
  let lines = '';
  let dots = '';
  let pills = '';

  const scaleX = isCompact ? 0.8 : 1;
  const scaleY = isCompact ? 0.86 : 1;
  const titleFs = isCompact ? 9.7 : 10.6;
  const subFs = isCompact ? 8.5 : 9.2;
  const charTitleW = isCompact ? 5.8 : 6.35;
  const charSubW = isCompact ? 4.9 : 5.35;

  for (const p of pins) {
    const pt = proj([p.lon, p.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const bx = px + (p.dx || 0) * scaleX;
    const by = py + (p.dy || 0) * scaleY;
    const titleLen = p.title.length * charTitleW;
    const subLen = p.sub ? p.sub.length * charSubW : 0;
    const w = Math.max(isCompact ? 112 : 124, Math.ceil(Math.max(titleLen, subLen) + 20));
    const hgt = p.sub ? (isCompact ? 32 : 35) : 22;
    const rx = Math.max(12, Math.min(proj.clipWidth ? proj.clipWidth - w - 12 : 9999, bx - w / 2));
    const minY = (proj.mapTop || 62) + 8;
    const maxY = (proj.mapBot || 788) - hgt - 8;
    const ry = Math.max(minY, Math.min(maxY, by - hgt / 2));
    const cx = rx + w / 2;
    const cy = ry + hgt / 2;

    lines += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${p.color}" stroke-width="1.6" stroke-dasharray="2.5 2"/>`;
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.2" fill="${p.color}" stroke="#ffffff" stroke-width="1.9"/>`;
    pills += `
      <g data-check-box="1">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${hgt}" rx="5" fill="#ffffff" fill-opacity="0.97" stroke="${p.color}" stroke-width="1.6"/>
        <text x="${cx.toFixed(1)}" y="${(ry + (isCompact ? 12.8 : 13.8)).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${titleFs}" font-weight="800" fill="#0f172a">${esc(p.title)}</text>
        ${p.sub ? `<text x="${cx.toFixed(1)}" y="${(ry + (isCompact ? 25.2 : 27.4)).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${subFs}" font-weight="700" fill="#334155">${esc(p.sub)}</text>` : ''}
      </g>
    `;
  }
  return lines + dots + pills;
}

function renderHeaderAndFooter(W, H, badge, badgeColor, title, subtitle, footerLeft, legendItems) {
  const isCompact = W < 1200;
  const badgeW = Math.max(132, badge.length * (isCompact ? 7.2 : 7.8) + 18);
  const legendFont = isCompact ? '9.0' : '10.4';
  const legendHtml = legendItems
    .map((it) => {
      const lx = isCompact ? Math.max(16, Math.round(it.x * (W / 1400))) : it.x;
      const sw =
        it.type === 'line'
          ? `<line x1="0" y1="-3.5" x2="${isCompact ? 15 : 20}" y2="-3.5" stroke="${it.color}" stroke-width="2.8" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
          : `<circle cx="${isCompact ? 6 : 8}" cy="-3.5" r="4.5" fill="${it.color}" stroke="#fff" stroke-width="1.4"/>`;
      return `<g transform="translate(${lx}, ${H - 14})">${sw}<text x="${isCompact ? 19 : 25}" y="0" font-family="Inter, Segoe UI, sans-serif" font-size="${legendFont}" font-weight="700" fill="#e2e8f0">${esc(it.label)}</text></g>`;
    })
    .join('');

  return `
    <rect x="0" y="0" width="${W}" height="62" fill="#0f172a"/>
    <rect x="18" y="14" width="${badgeW}" height="34" rx="5" fill="${badgeColor}"/>
    <text x="${18 + badgeW / 2}" y="35.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '11.0' : '12.0'}" font-weight="900" fill="#ffffff">${esc(badge)}</text>
    <text x="${28 + badgeW}" y="29" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '13.8' : '16.2'}" font-weight="900" fill="#ffffff">${esc(title)}</text>
    <text x="${28 + badgeW}" y="47" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '9.6' : '11.1'}" font-weight="600" fill="#cbd5e1">${esc(subtitle)}</text>

    <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f172a"/>
    <text x="18" y="${H - 34}" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '9.0' : '10.0'}" font-weight="800" fill="#94a3b8" letter-spacing="0.3">${esc(footerLeft)}</text>
    ${legendHtml}
  `;
}

// Era 1: Medieval England (c1000–c1500)
function buildEra1Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const isCompact = W < 1200;
  const proj = makeBritainProjection(W, H, mapTop, 52);

  const royalForestNew = [[-1.82, 50.98], [-1.38, 50.98], [-1.38, 50.76], [-1.82, 50.76]];
  const royalForestSherwood = [[-1.25, 53.32], [-0.90, 53.32], [-0.90, 53.05], [-1.25, 53.05]];
  const circuitRoute = [[-0.12, 51.50], [-1.25, 51.75], [-1.74, 51.07], [-1.08, 53.96]];

  const pins = [
    { lon: -1.57, lat: 54.77, dx: 185, dy: -20, color: '#7e22ce', title: 'Durham Cathedral Sanctuary', sub: '40-Day Church Refuge & Oath to Abjure Realm' },
    { lon: -1.08, lat: 53.96, dx: -215, dy: -26, color: '#dc2626', title: 'York & Northern Rebellions (1069–70)', sub: 'William I’s Harrying of the North Deterrence' },
    { lon: -1.07, lat: 53.20, dx: -235, dy: 8, color: '#15803d', title: 'Sherwood & Royal Forests', sub: 'Forest Laws • ‘Social’ Crime of Poaching' },
    { lon: 1.29, lat: 52.63, dx: 175, dy: -16, color: '#dc2626', title: 'Ely & East Anglia (1070–71)', sub: 'Anglo-Saxon Resistance & Murdrum Fines' },
    { lon: -1.25, lat: 51.75, dx: -240, dy: -8, color: '#0284c7', title: 'Shires, Hundreds & Tithings', sub: 'Hue and Cry • Shire Reeve & Parish Constable' },
    { lon: -0.12, lat: 51.50, dx: 215, dy: -18, color: '#b45309', title: 'Westminster Royal Courts', sub: 'End of Saxon Wergild • 1361 JPs Act' },
    { lon: 1.08, lat: 51.28, dx: 185, dy: 42, color: '#7e22ce', title: 'Canterbury & Church Courts', sub: 'Benefit of Clergy • Ordeal Ended (1215)' },
    { lon: -1.74, lat: 51.07, dx: -235, dy: 34, color: '#0284c7', title: 'Assize of Clarendon (1166)', sub: 'Henry II’s Royal Circuit Judges & Juries' },
    { lon: -1.60, lat: 50.87, dx: -175, dy: 82, color: '#15803d', title: 'New Forest (Created c1079)', sub: 'Foresters • Blinding & Hanging for Deer' },
  ];

  const overlays = `
    ${renderGeoPolygon(proj, royalForestNew, 'rgba(21,128,61,0.22)', '#15803d', 1.8)}
    ${renderGeoPolygon(proj, royalForestSherwood, 'rgba(21,128,61,0.22)', '#15803d', 1.8)}
    ${renderPolyLine(proj, circuitRoute, '#0284c7', 2.6, '6 4')}
    ${renderCallouts(proj, pins, isCompact)}
  `;

  const legend = [
    { x: 18, type: 'pin', color: '#dc2626', label: 'Norman Conquest Rebellions & Murdrum' },
    { x: 315, type: 'pin', color: '#15803d', label: 'William I’s Royal Forests (30% of England)' },
    { x: 630, type: 'line', color: '#0284c7', dash: '5 3', label: 'Royal Assize Circuits & JPs (1166–1361)' },
    { x: 945, type: 'pin', color: '#7e22ce', label: 'Church Sanctuary, Clergy & Ordeal' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBritainBase(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 1 • KT 1 (c1000–c1500)', '#991b1b', 'Medieval Crime & Punishment: Saxon Tithings, Norman Forest Laws & The Church', 'From Anglo-Saxon Wergild and Hue & Cry to William I’s Royal Forests, Henry II’s Assizes, Sanctuary & 1215 End of Ordeal', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m CONIC EQUAL-AREA PROJECTION (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

// Era 2: Early Modern England (c1500–c1700)
function buildEra2Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const isCompact = W < 1200;
  const proj = makeBritainProjection(W, H, mapTop, 52);

  const hopkinsZone = [[0.25, 52.85], [1.78, 52.85], [1.78, 51.68], [0.25, 51.68]];
  const atlanticRoute = [[-2.59, 51.45], [-4.2, 51.1], [-5.6, 50.4]];

  const pins = [
    { lon: -1.08, lat: 53.96, dx: 195, dy: -26, color: '#991b1b', title: 'York & Northern Earls (1569)', sub: 'Tudor Treason & Religious Rebellions' },
    { lon: -2.25, lat: 53.85, dx: -215, dy: -22, color: '#7e22ce', title: 'Lancashire Witch Trials (1612)', sub: 'James I’s 1604 Witchcraft Death Statute' },
    { lon: -1.45, lat: 52.38, dx: -235, dy: 4, color: '#b45309', title: 'Midlands Enclosures & Roads', sub: 'Rising Vagabondage • 1495–1601 Poor Laws' },
    { lon: 1.29, lat: 52.63, dx: 185, dy: -36, color: '#7e22ce', title: 'Norwich & Norfolk Assizes', sub: 'Civil War Upheaval & Puritan Fear (1645–47)' },
    { lon: 0.71, lat: 52.24, dx: 215, dy: 12, color: '#7e22ce', title: 'Bury St Edmunds (Aug 1645)', sub: '18 Hanged in One Day Under Hopkins' },
    { lon: 1.06, lat: 51.94, dx: 205, dy: 62, color: '#7e22ce', title: 'Manningtree & Chelmsford', sub: 'Matthew Hopkins ("Witchfinder General")' },
    { lon: -0.12, lat: 51.50, dx: -175, dy: 56, color: '#dc2626', title: 'Westminster & Tower (5 Nov 1605)', sub: 'Gunpowder Plotters • Hanged, Drawn & Quartered' },
    { lon: -0.09, lat: 51.52, dx: 185, dy: 112, color: '#0284c7', title: 'London Watchmen & Bridewell', sub: 'Heresy Stake • Sanctuary Ended (1623) • Bloody Code' },
    { lon: -2.59, lat: 51.45, dx: -215, dy: -4, color: '#0f766e', title: 'Bristol & Atlantic Ports (c1615)', sub: '50,000–80,000 Transported to North America' },
  ];

  const overlays = `
    ${renderGeoPolygon(proj, hopkinsZone, 'rgba(126,34,206,0.16)', '#7e22ce', 1.8, '5 3')}
    ${renderPolyLine(proj, atlanticRoute, '#0f766e', 3.0, '6 4')}
    ${renderCallouts(proj, pins, isCompact)}
  `;

  const legend = [
    { x: 18, type: 'pin', color: '#dc2626', label: 'Heresy, Treason & 1605 Gunpowder Plot' },
    { x: 315, type: 'pin', color: '#b45309', label: 'Vagabondage & 1597/1601 Poor Laws' },
    { x: 605, type: 'pin', color: '#7e22ce', label: 'Hopkins East Anglian Witch-Hunts (1645–47)' },
    { x: 945, type: 'line', color: '#0f766e', dash: '5 3', label: 'Transportation to North America & Bloody Code' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBritainBase(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 2 • KT 2 (c1500–c1700)', '#b45309', 'Early Modern England: Heresy, Vagabondage, 1605 Plotters & 1645–47 Witch-Hunts', 'Tudor-Stuart Religious Rollercoaster, Poor Law Houses of Correction, North America Transportation & Start of the Bloody Code', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m CONIC EQUAL-AREA PROJECTION (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

// Era 3: 18th & 19th Century Britain (c1700–c1900)
function buildEra3Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const isCompact = W < 1200;
  const proj = makeBritainProjection(W, H, mapTop, 52);

  const greatNorthRoad = [[-0.12, 51.52], [-0.20, 52.57], [-1.08, 53.96]];
  const australiaDeparture = [[-1.09, 50.80], [-2.2, 50.2], [-4.5, 49.95]];

  const pins = [
    { lon: -1.08, lat: 53.96, dx: 195, dy: -26, color: '#b45309', title: 'York Assizes (1739)', sub: 'Highwayman Dick Turpin Executed' },
    { lon: -2.24, lat: 53.48, dx: -215, dy: -24, color: '#0284c7', title: 'Industrial Towns & 1856 Police Act', sub: 'Compulsory County & Borough Police Forces' },
    { lon: -0.25, lat: 52.75, dx: 205, dy: -16, color: '#b45309', title: 'Great North Road Turnpikes', sub: '1772 Highway Robbery Act • Ended by Railways' },
    { lon: -0.46, lat: 52.13, dx: -235, dy: -12, color: '#059669', title: 'Bedford Gaol (John Howard, 1777)', sub: 'State of the Prisons • Clean Water & Fees Ended' },
    { lon: -0.11, lat: 51.54, dx: 225, dy: -24, color: '#059669', title: 'Newgate & Pentonville (1842)', sub: 'Elizabeth Fry (1813) & Separate System Model' },
    { lon: -0.12, lat: 51.50, dx: 225, dy: 28, color: '#0284c7', title: 'Bow St (1749) & Scotland Yard (1829)', sub: 'Fieldings’ Runners • Peel’s Met & 1878 CID' },
    { lon: 0.50, lat: 51.04, dx: 195, dy: 64, color: '#dc2626', title: 'Hawkhurst & Sussex/Kent Coast', sub: 'Armed Smuggling Gangs vs High Import Taxes' },
    { lon: -1.20, lat: 50.93, dx: -205, dy: 36, color: '#dc2626', title: 'Waltham Chase (1723 Black Act)', sub: 'Poaching Made Capital • 222 Bloody Code Crimes' },
    { lon: -2.29, lat: 50.75, dx: -215, dy: 82, color: '#7e22ce', title: 'Tolpuddle, Dorset (1834–36)', sub: 'Six Farmworkers Transported • 200k Petition Pardon' },
    { lon: -1.09, lat: 50.80, dx: 145, dy: 102, color: '#0f766e', title: 'Portsmouth Hulks → Australia', sub: '160,000+ Transported (1787–1868) • Public Executions End' },
  ];

  const overlays = `
    ${renderPolyLine(proj, greatNorthRoad, '#b45309', 3.0, '6 4')}
    ${renderPolyLine(proj, australiaDeparture, '#0f766e', 3.0, '5 3')}
    ${renderCallouts(proj, pins, isCompact)}
  `;

  const legend = [
    { x: 18, type: 'line', color: '#b45309', dash: '5 3', label: 'Highwaymen, Poaching & Smuggling' },
    { x: 300, type: 'pin', color: '#7e22ce', label: '1736 Witchcraft Repeal & Tolpuddle (1834)' },
    { x: 615, type: 'pin', color: '#0284c7', label: 'Bow St (1749), Peel’s Met (1829) & 1856 Act' },
    { x: 955, type: 'pin', color: '#059669', label: 'Howard, Fry, Peel & Pentonville (1842)' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBritainBase(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 3 • KT 3 (c1700–c1900)', '#0f766e', 'Industrial Britain: Highwaymen, Tolpuddle, Peel’s Police & Pentonville Prison', 'End of the Bloody Code & Transportation (1868), Rise of Professional Policing (1829–78) & Separate-System Prisons', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m CONIC EQUAL-AREA PROJECTION (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

// Era 4: Modern Britain (c1900–present)
function buildEra4Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const isCompact = W < 1200;
  const proj = makeBritainProjection(W, H, mapTop, 52);

  const pins = [
    { lon: -4.25, lat: 55.86, dx: 205, dy: 8, color: '#0284c7', title: 'National ANPR, CCTV & Cyber Hubs', sub: 'Digital Fraud, Driving Laws & 1971 Drugs Act' },
    { lon: -1.50, lat: 53.68, dx: 205, dy: -22, color: '#7e22ce', title: 'Wakefield & Wartime Tribunals', sub: '16,000 WWI vs 59,000+ WWII Conscientious Objectors' },
    { lon: -2.92, lat: 53.23, dx: -205, dy: -16, color: '#059669', title: 'Mollington, Cheshire (1982)', sub: 'Britain’s First Neighbourhood Watch Scheme' },
    { lon: -1.13, lat: 52.63, dx: 205, dy: -14, color: '#0284c7', title: 'Leicester University (1984)', sub: 'Sir Alec Jeffreys Pioneers Forensic DNA Profiling' },
    { lon: -0.13, lat: 51.50, dx: -225, dy: 12, color: '#1d4ed8', title: 'Scotland Yard, NCA & London', sub: '1901 Fingerprints • 1968/2005 Hate Laws • 7/7 Response' },
    { lon: 0.48, lat: 51.37, dx: 195, dy: 24, color: '#0f766e', title: 'Borstal, Kent (1902)', sub: 'First Specialist Young Offenders Institution' },
    { lon: -0.10, lat: 51.37, dx: 205, dy: 74, color: '#dc2626', title: 'Croydon & Wandsworth (1952–53)', sub: 'Derek Bentley Case → 1965 Death Penalty Abolished' },
    { lon: -0.58, lat: 50.82, dx: -175, dy: 82, color: '#0f766e', title: 'Ford Open Prison, Sussex (1933)', sub: 'Open Rehabilitation + Tagging & Community Service' },
    { lon: -3.99, lat: 50.55, dx: -165, dy: -36, color: '#7e22ce', title: 'Dartmoor Prison Camp (1917)', sub: 'WWI Alternativist & Absolutist CO Detainees' },
  ];

  const legend = [
    { x: 18, type: 'pin', color: '#0284c7', label: 'Forensic Science, DNA (1984), CCTV & Cyber Units' },
    { x: 360, type: 'pin', color: '#059669', label: 'Prevention: Neighbourhood Watch (1982) & PCSOs' },
    { x: 695, type: 'pin', color: '#7e22ce', label: 'WWI & WWII Conscientious Objectors' },
    { x: 980, type: 'pin', color: '#dc2626', label: 'Bentley (1953), Death Penalty End & Open Prisons' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBritainBase(proj, W, H, mapTop, mapBot)}
    ${renderCallouts(proj, pins, isCompact)}
    ${renderHeaderAndFooter(W, H, 'ERA 4 • KT 4 (c1900–Present)', '#1d4ed8', 'Modern Britain: DNA Forensics, Specialisation, COs & Ending the Death Penalty', 'New Definitions of Crime, High-Tech Policing, Conscientious Objectors, Derek Bentley (1953) & Non-Custodial Sentences', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m CONIC EQUAL-AREA PROJECTION (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

// Era 5: Historic Environment — Whitechapel, c1870–c1900
function buildEra5WhitechapelSvg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const isCompact = W < 1200;
  const proj = makeWhitechapelProjection(W, H, mapTop, 52);
  const pathGen = d3Geo.geoPath(proj);
  const clipId = `clip_wc_${W}_${H}`;

  const boroughSvg = (londonBoroughs.features || [])
    .map((f) => {
      const name = f.properties?.name || '';
      const isCity = /City of London/i.test(name);
      const isTower = /Tower Hamlets/i.test(name);
      const fill = isCity ? '#eef2ff' : isTower ? '#f8f2e4' : '#f1f5f9';
      const stroke = isCity ? '#dc2626' : '#94a3b8';
      const sw = isCity ? 3.0 : 1.2;
      const dash = isCity ? '8 5' : '';
      const d = cleanPath(pathGen(f), 0.2);
      return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` : '';
    })
    .join('');

  // River Thames northern bend & St Katharine Docks polygon
  const thamesPoly = [
    [-0.088, 51.5086],
    [-0.078, 51.5078],
    [-0.068, 51.5060],
    [-0.054, 51.5055],
    [-0.054, 51.5030],
    [-0.088, 51.5030],
  ];

  // Key historic Whitechapel thoroughfares (WGS84 street centrelines)
  const whitechapelHighRd = [
    [-0.0772, 51.5142], // Aldgate
    [-0.0725, 51.5156], // Whitechapel High St
    [-0.0660, 51.5179], // Whitechapel Rd
    [-0.0565, 51.5208], // Mile End gate
  ];
  const commercialSt = [
    [-0.0758, 51.5228], // Shoreditch end
    [-0.0748, 51.5195], // Spitalfields Market
    [-0.0728, 51.5157], // Junction w/ Whitechapel High St
  ];
  const lemanSt = [
    [-0.0728, 51.5157],
    [-0.0704, 51.5128],
    [-0.0695, 51.5103], // Royal Mint St / Docks
  ];
  const commercialRd = [
    [-0.0715, 51.5151],
    [-0.0630, 51.5143],
    [-0.0555, 51.5135],
  ];
  const brickLane = [
    [-0.0718, 51.5235],
    [-0.0716, 51.5198],
    [-0.0712, 51.5163],
  ];
  const bishopsgate = [
    [-0.0815, 51.5145],
    [-0.0796, 51.5188],
    [-0.0782, 51.5232],
  ];
  const rookeryBox = [
    [-0.0748, 51.5189],
    [-0.0716, 51.5189],
    [-0.0716, 51.5167],
    [-0.0748, 51.5167],
  ];

  const [cityLblX, cityLblY] = proj([-0.0825, 51.5168]);
  const [whLblX, whLblY] = proj([-0.0645, 51.5162]);
  const [thLblX, thLblY] = proj([-0.0795, 51.5082]);

  const pins = [
    { lon: -0.0734, lat: 51.5180, dx: -250, dy: -165, color: '#991b1b', title: 'Flower & Dean St / Dorset St Rookeries', sub: '4d Doss-Houses, Narrow Courts & Booth "Vicious" Class' },
    { lon: -0.0750, lat: 51.5155, dx: -250, dy: -120, color: '#dc2626', title: 'Goulston Street Graffito (1888)', sub: 'Chalk Clue Erased on Sir Charles Warren’s Orders' },
    { lon: -0.0781, lat: 51.5139, dx: -215, dy: -15, color: '#dc2626', title: 'Mitre Square (City Police, 30 Sept 1888)', sub: 'Inside City Border • Met vs City Force Rivalry' },
    { lon: -0.0715, lat: 51.5101, dx: -235, dy: 32, color: '#059669', title: 'Peabody Estate, Royal Mint St (1881)', sub: 'George Peabody’s 286 Sanitary Artisans’ Flats' },
    { lon: -0.0717, lat: 51.5196, dx: -25, dy: -145, color: '#7e22ce', title: 'Brick Lane & Spitalfields Synagogue', sub: '1880s Russian/Polish Jewish Refugees & Sweatshops' },
    { lon: -0.0612, lat: 51.5204, dx: 155, dy: -40, color: '#b45309', title: 'Buck’s Row & Hanbury St (Aug–Sept 1888)', sub: 'George Lusk’s Whitechapel Vigilance Committee' },
    { lon: -0.0598, lat: 51.5184, dx: 145, dy: 30, color: '#475569', title: 'Whitechapel Workhouse & Infirmary', sub: 'Casual Wards, Oakum-Picking & Split Families' },
    { lon: -0.0706, lat: 51.5136, dx: 285, dy: -15, color: '#1d4ed8', title: 'Leman Street Station (H Division HQ)', sub: 'Beat Constables, Insp. Abberline & 80,000 Leaflets' },
    { lon: -0.0645, lat: 51.5124, dx: 195, dy: 88, color: '#be123c', title: 'Berner St Socialist Club & Pubs', sub: 'Anarchist/SDF Meetings, Gin Palaces & Rackets' },
  ];

  const streetLabels = [
    { lon: -0.0668, lat: 51.5177, rot: -21, text: 'WHITECHAPEL ROAD' },
    { lon: -0.0749, lat: 51.5208, rot: 82, text: 'COMMERCIAL ST' },
    { lon: -0.0625, lat: 51.5143, rot: 5, text: 'COMMERCIAL ROAD' },
  ]
    .map((s) => {
      const [sx, sy] = proj([s.lon, s.lat]);
      return `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" transform="rotate(${s.rot} ${sx.toFixed(1)} ${sy.toFixed(1)})" font-family="Inter, Segoe UI, sans-serif" font-size="9.5" font-weight="900" fill="#475569" fill-opacity="0.62" letter-spacing="1.8">${esc(s.text)}</text>`;
    })
    .join('');

  const legend = [
    { x: 18, type: 'line', color: '#dc2626', dash: '6 4', label: 'City of London vs Met (H Division) Border' },
    { x: 335, type: 'pin', color: '#1d4ed8', label: 'H Division HQ (Leman St) & Beat Routes' },
    { x: 640, type: 'pin', color: '#991b1b', label: 'Rookeries, Doss-Houses & 1888 Enquiries' },
    { x: 965, type: 'pin', color: '#059669', label: '1881 Peabody Estate & Workhouse Provision' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <style>svg g { opacity: 1 !important; }</style>
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}"/>
      </clipPath>
    </defs>
    <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}" fill="#f1f5f9"/>
    <g clip-path="url(#${clipId})">
      ${boroughSvg}
      ${renderGeoPolygon(proj, thamesPoly, '#bfdbfe', '#60a5fa', 1.4)}
      ${renderGeoPolygon(proj, rookeryBox, 'rgba(153,27,27,0.18)', '#991b1b', 1.8, '4 3')}
      ${renderPolyLine(proj, whitechapelHighRd, '#cbd5e1', 9.5)}
      ${renderPolyLine(proj, whitechapelHighRd, '#64748b', 2.4)}
      ${renderPolyLine(proj, commercialSt, '#cbd5e1', 7.5)}
      ${renderPolyLine(proj, commercialSt, '#64748b', 2.0)}
      ${renderPolyLine(proj, lemanSt, '#cbd5e1', 6.5)}
      ${renderPolyLine(proj, lemanSt, '#64748b', 1.8)}
      ${renderPolyLine(proj, commercialRd, '#cbd5e1', 7.5)}
      ${renderPolyLine(proj, commercialRd, '#64748b', 2.0)}
      ${renderPolyLine(proj, brickLane, '#cbd5e1', 5.5)}
      ${renderPolyLine(proj, brickLane, '#64748b', 1.6)}
      ${renderPolyLine(proj, bishopsgate, '#cbd5e1', 7.5)}
      ${renderPolyLine(proj, bishopsgate, '#64748b', 2.0)}
      ${streetLabels}
      <text x="${cityLblX.toFixed(1)}" y="${cityLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="12" font-weight="900" fill="#1e3a8a" fill-opacity="0.28" letter-spacing="2.5">CITY OF LONDON</text>
      <text x="${cityLblX.toFixed(1)}" y="${(cityLblY + 15).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.5" font-weight="800" fill="#dc2626" fill-opacity="0.45">(SEPARATE CITY POLICE)</text>
      <text x="${whLblX.toFixed(1)}" y="${whLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="900" fill="#7c2d12" fill-opacity="0.22" letter-spacing="3.5">WHITECHAPEL (H DIVISION)</text>
      <text x="${thLblX.toFixed(1)}" y="${thLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="900" fill="#1e40af" fill-opacity="0.45" letter-spacing="2">RIVER THAMES &amp; LONDON DOCKS</text>
    </g>
    ${renderCallouts(proj, pins, isCompact)}
    ${renderHeaderAndFooter(W, H, 'SECTION A • KT 5 (c1870–c1900)', '#475569', 'Historic Environment Street Atlas: Whitechapel, H Division & The City Boundary', 'Rookeries, Lodging Houses, 1881 Peabody Estate, Workhouse, Migrant Settlement, Leman St HQ & 1888 Jurisdictional Rivalry', 'THE HISTORY REVISION HUB • OFFICIAL LONDON BOROUGH & STREET-CENTRELINE MERCATOR GIS (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

async function main() {
  const jobs = [
    { name: 'cp_atlas_era_1_medieval_1000_1500.svg', svg: buildEra1Svg(1400, 840), w: 1400 },
    { name: 'cp_atlas_era_2_early_modern_1500_1700.svg', svg: buildEra2Svg(1400, 840), w: 1400 },
    { name: 'cp_atlas_era_3_industrial_1700_1900.svg', svg: buildEra3Svg(1400, 840), w: 1400 },
    { name: 'cp_atlas_era_4_modern_1900_present.svg', svg: buildEra4Svg(1400, 840), w: 1400 },
    { name: 'cp_atlas_era_5_whitechapel_1870_1900.svg', svg: buildEra5WhitechapelSvg(1400, 840), w: 1400 },
    { name: 'cp_hook_kt1_medieval_1000_1500.svg', svg: buildEra1Svg(1080, 740), w: 1080 },
    { name: 'cp_hook_kt2_early_modern_1500_1700.svg', svg: buildEra2Svg(1080, 740), w: 1080 },
    { name: 'cp_hook_kt3_industrial_1700_1900.svg', svg: buildEra3Svg(1080, 740), w: 1080 },
    { name: 'cp_hook_kt4_modern_1900_present.svg', svg: buildEra4Svg(1080, 740), w: 1080 },
    { name: 'cp_hook_kt5_whitechapel_1870_1900.svg', svg: buildEra5WhitechapelSvg(1080, 740), w: 1080 },
  ];

  for (const j of jobs) {
    const svgPath = path.join(OUT_ATLAS_DIR, j.name);
    const pngPath = path.join(RENDERS_DIR, j.name.replace(/\.svg$/, '.png'));
    fs.writeFileSync(svgPath, j.svg, 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, j.w);
    console.log(`✅ VERIFIED 0-OVERLAP / 0-CLIP: ${j.name}`);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
