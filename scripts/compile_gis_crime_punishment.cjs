/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 1 Option 10 (1HI0/10): Historic Environment — Whitechapel, c1870–c1900
 *
 * Compiles one high-detail 1400x840 Whitechapel Historic Environment Street & Policing Atlas SVG
 * using Official London Boroughs GIS boundaries + dense Victorian Whitechapel street centrelines,
 * St Katharine & London Docks basins, Great Eastern Railway viaduct, and 10 exam-anchored callouts,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate.
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  loadLondonBoroughs,
  cleanPath,
  verifyAndScreenshotSvg,
} = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public/images/crime_punishment/atlas');
const RENDERS_DIR = path.join(ROOT, 'temp_backups/gis_renders_crime_punishment');
fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const londonBoroughs = loadLondonBoroughs();

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeWhitechapelProjection(W, H, mapTop, footerH) {
  const mapBot = H - footerH;
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-0.0845, 51.5230],
        [-0.0565, 51.5230],
        [-0.0845, 51.5062],
        [-0.0565, 51.5062],
      ],
    },
  };
  const proj = d3Geo
    .geoMercator()
    .fitExtent(
      [
        [24, mapTop + 12],
        [W - 24, mapBot - 12],
      ],
      focusBox,
    );
  proj.clipWidth = W;
  proj.mapTop = mapTop;
  proj.mapBot = mapBot;
  return proj;
}

function renderPolyLine(proj, coords, color, width = 2.8, dash = '', opacity = 1) {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }), 0.15);
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${opacity < 1 ? `stroke-opacity="${opacity}"` : ''} ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderGeoPolygon(proj, ringCoords, fill, stroke, width = 1.4, dash = '', opacity = 1) {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const pathGen = d3Geo.geoPath(proj);
  const geom = h.rewindForD3({ type: 'Polygon', coordinates: [closed] });
  const d = cleanPath(pathGen(geom), 0.15);
  if (!d) return '';
  return `<path d="${d}" fill="${fill}" ${opacity < 1 ? `fill-opacity="${opacity}"` : ''} stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderStreet(proj, coords, casingW, coreW, casingColor = '#94a3b8', coreColor = '#ffffff') {
  return (
    renderPolyLine(proj, coords, casingColor, casingW) +
    renderPolyLine(proj, coords, coreColor, coreW)
  );
}

function renderCallouts(proj, pins) {
  let lines = '';
  let dots = '';
  let pills = '';

  const titleFs = 10.2;
  const subFs = 8.9;
  const charTitleW = 6.1;
  const charSubW = 5.15;

  for (const p of pins) {
    const pt = proj([p.lon, p.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const bx = px + (p.dx || 0);
    const by = py + (p.dy || 0);
    const titleLen = p.title.length * charTitleW;
    const subLen = p.sub ? p.sub.length * charSubW : 0;
    const w = Math.max(134, Math.ceil(Math.max(titleLen, subLen) + 22));
    const hgt = p.sub ? 35 : 22;
    const rx = Math.max(14, Math.min((proj.clipWidth || 1400) - w - 14, bx - w / 2));
    const minY = (proj.mapTop || 62) + 8;
    const maxY = (proj.mapBot || 788) - hgt - 8;
    const ry = Math.max(minY, Math.min(maxY, by - hgt / 2));
    const cx = rx + w / 2;
    const cy = ry + hgt / 2;

    lines += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${p.color}" stroke-width="1.65" stroke-dasharray="3 2"/>`;
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="${p.color}" stroke="#ffffff" stroke-width="2"/>`;
    pills += `
      <g data-check-box="1">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${hgt}" rx="5" fill="#ffffff" fill-opacity="0.97" stroke="${p.color}" stroke-width="1.7"/>
        <text x="${cx.toFixed(1)}" y="${(ry + 13.8).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${titleFs}" font-weight="800" fill="#0f172a">${esc(p.title)}</text>
        ${p.sub ? `<text x="${cx.toFixed(1)}" y="${(ry + 27.4).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${subFs}" font-weight="700" fill="#334155">${esc(p.sub)}</text>` : ''}
      </g>
    `;
  }
  return lines + dots + pills;
}

function renderHeaderAndFooter(W, H, badge, badgeColor, title, subtitle, footerLeft, legendItems) {
  const badgeW = Math.max(150, badge.length * 7.6 + 18);
  const legendHtml = legendItems
    .map((it) => {
      const sw =
        it.type === 'line'
          ? `<line x1="0" y1="-3.5" x2="20" y2="-3.5" stroke="${it.color}" stroke-width="2.8" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
          : it.type === 'box'
            ? `<rect x="1" y="-9" width="12" height="11" rx="2" fill="${it.fill || it.color}" stroke="${it.color}" stroke-width="1.4"/>`
            : `<circle cx="8" cy="-3.5" r="4.5" fill="${it.color}" stroke="#fff" stroke-width="1.4"/>`;
      return `<g transform="translate(${it.x}, ${H - 14})">${sw}<text x="24" y="0" font-family="Inter, Segoe UI, sans-serif" font-size="10.2" font-weight="700" fill="#e2e8f0">${esc(it.label)}</text></g>`;
    })
    .join('');

  return `
    <rect x="0" y="0" width="${W}" height="62" fill="#0f172a"/>
    <rect x="18" y="14" width="${badgeW}" height="34" rx="5" fill="${badgeColor}"/>
    <text x="${18 + badgeW / 2}" y="35.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11.6" font-weight="900" fill="#ffffff">${esc(badge)}</text>
    <text x="${28 + badgeW}" y="29" font-family="Inter, Segoe UI, sans-serif" font-size="16.0" font-weight="900" fill="#ffffff">${esc(title)}</text>
    <text x="${28 + badgeW}" y="47" font-family="Inter, Segoe UI, sans-serif" font-size="11.0" font-weight="600" fill="#cbd5e1">${esc(subtitle)}</text>

    <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f172a"/>
    <text x="18" y="${H - 34}" font-family="Inter, Segoe UI, sans-serif" font-size="9.8" font-weight="800" fill="#94a3b8" letter-spacing="0.3">${esc(footerLeft)}</text>
    ${legendHtml}
  `;
}

function buildWhitechapelStreetAtlasSvg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const proj = makeWhitechapelProjection(W, H, mapTop, 52);
  const pathGen = d3Geo.geoPath(proj);
  const clipId = `clip_wc_${W}_${H}`;

  const boroughSvg = (londonBoroughs.features || [])
    .map((f) => {
      const name = f.properties?.name || '';
      const isCity = /City of London/i.test(name);
      const isTower = /Tower Hamlets/i.test(name);
      const fill = isCity ? '#eef2ff' : isTower ? '#f7f1e3' : '#f1f5f9';
      const stroke = isCity ? '#dc2626' : '#94a3b8';
      const sw = isCity ? 3.2 : 1.1;
      const dash = isCity ? '8 5' : '';
      const d = cleanPath(pathGen(f), 0.15);
      return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` : '';
    })
    .join('');

  // Subtle Victorian urban block footprints to anchor the street grid visually
  const urbanBlocks = [
    // Spitalfields / Rookery blocks
    [[-0.0754, 51.5202], [-0.0720, 51.5202], [-0.0720, 51.5186], [-0.0754, 51.5186]],
    [[-0.0746, 51.5183], [-0.0716, 51.5183], [-0.0716, 51.5169], [-0.0746, 51.5169]],
    [[-0.0762, 51.5174], [-0.0748, 51.5174], [-0.0748, 51.5156], [-0.0762, 51.5156]],
    // North of Whitechapel Rd / East of Brick Lane
    [[-0.0712, 51.5218], [-0.0665, 51.5218], [-0.0665, 51.5194], [-0.0712, 51.5194]],
    [[-0.0712, 51.5188], [-0.0662, 51.5188], [-0.0662, 51.5172], [-0.0712, 51.5172]],
    [[-0.0658, 51.5216], [-0.0598, 51.5216], [-0.0598, 51.5196], [-0.0658, 51.5196]],
    [[-0.0652, 51.5190], [-0.0585, 51.5190], [-0.0585, 51.5174], [-0.0652, 51.5174]],
    // South of Whitechapel High St / Commercial Rd corridor
    [[-0.0725, 51.5152], [-0.0668, 51.5152], [-0.0668, 51.5138], [-0.0725, 51.5138]],
    [[-0.0722, 51.5134], [-0.0665, 51.5134], [-0.0665, 51.5112], [-0.0722, 51.5112]],
    [[-0.0660, 51.5165], [-0.0595, 51.5165], [-0.0595, 51.5145], [-0.0660, 51.5145]],
    [[-0.0658, 51.5136], [-0.0595, 51.5136], [-0.0595, 51.5114], [-0.0658, 51.5114]],
    // Aldgate / City edge blocks
    [[-0.0808, 51.5168], [-0.0774, 51.5168], [-0.0774, 51.5146], [-0.0808, 51.5146]],
    [[-0.0815, 51.5140], [-0.0776, 51.5140], [-0.0776, 51.5116], [-0.0815, 51.5116]],
  ];

  // River Thames natural curve + St Katharine & London Docks basins
  const thamesPoly = [
    [-0.0865, 51.5086],
    [-0.0825, 51.5082],
    [-0.0775, 51.5076],
    [-0.0735, 51.5067],
    [-0.0680, 51.5056],
    [-0.0615, 51.5048],
    [-0.0545, 51.5044],
    [-0.0545, 51.5020],
    [-0.0865, 51.5020],
  ];
  const stKatharineBasins = [
    [[-0.0736, 51.5089], [-0.0706, 51.5089], [-0.0706, 51.5073], [-0.0736, 51.5073]],
  ];
  const londonDocksBasins = [
    [[-0.0694, 51.5094], [-0.0638, 51.5094], [-0.0638, 51.5076], [-0.0694, 51.5076]],
    [[-0.0632, 51.5092], [-0.0585, 51.5092], [-0.0585, 51.5078], [-0.0632, 51.5078]],
  ];

  // Shaded Flower & Dean St / Dorset St Rookery Quarter
  const rookeryQuarter = [
    [-0.0748, 51.5191],
    [-0.0715, 51.5191],
    [-0.0715, 51.5169],
    [-0.0748, 51.5169],
  ];

  // Major arteries (WGS84 centrelines)
  const majorStreets = [
    // Aldgate High St -> Whitechapel High St -> Whitechapel Rd -> Mile End Rd
    [[-0.0815, 51.5136], [-0.0772, 51.5142], [-0.0725, 51.5156], [-0.0660, 51.5178], [-0.0560, 51.5208]],
    // Commercial Street
    [[-0.0758, 51.5232], [-0.0748, 51.5195], [-0.0728, 51.5157]],
    // Leman Street
    [[-0.0728, 51.5157], [-0.0706, 51.5132], [-0.0695, 51.5105]],
    // Commercial Road
    [[-0.0715, 51.5151], [-0.0642, 51.5140], [-0.0560, 51.5128]],
    // Bishopsgate
    [[-0.0816, 51.5138], [-0.0796, 51.5188], [-0.0780, 51.5234]],
    // Houndsditch
    [[-0.0812, 51.5172], [-0.0772, 51.5142]],
    // Royal Mint St -> Cable St
    [[-0.0758, 51.5104], [-0.0695, 51.5105], [-0.0620, 51.5107], [-0.0560, 51.5110]],
  ];

  // Secondary Whitechapel rookery, migrant & workhouse streets
  const minorStreets = [
    // Brick Lane
    [[-0.0712, 51.5160], [-0.0716, 51.5196], [-0.0718, 51.5234]],
    // Osborn St
    [[-0.0715, 51.5159], [-0.0713, 51.5172]],
    // Middlesex St (Petticoat Lane)
    [[-0.0770, 51.5145], [-0.0761, 51.5174], [-0.0775, 51.5198]],
    // Goulston St
    [[-0.0750, 51.5152], [-0.0755, 51.5175]],
    // Wentworth St
    [[-0.0764, 51.5166], [-0.0735, 51.5168], [-0.0713, 51.5170]],
    // Fashion St
    [[-0.0743, 51.5173], [-0.0714, 51.5173]],
    // Flower & Dean St
    [[-0.0745, 51.5178], [-0.0715, 51.5178]],
    // Thrawl St
    [[-0.0746, 51.5184], [-0.0715, 51.5184]],
    // Dorset St
    [[-0.0749, 51.5190], [-0.0722, 51.5190]],
    // Brushfield St (Spitalfields Market)
    [[-0.0785, 51.5192], [-0.0748, 51.5193]],
    // Hanbury St
    [[-0.0749, 51.5204], [-0.0710, 51.5204], [-0.0665, 51.5204]],
    // Chicksand St
    [[-0.0716, 51.5183], [-0.0665, 51.5189]],
    // Old Montague St
    [[-0.0713, 51.5170], [-0.0655, 51.5181]],
    // Vallance Rd / Baker's Row
    [[-0.0642, 51.5181], [-0.0630, 51.5220]],
    // Buck's Row (Durward St)
    [[-0.0640, 51.5201], [-0.0596, 51.5204]],
    // South Grove (Workhouse approach)
    [[-0.0616, 51.5185], [-0.0578, 51.5189]],
    // Berner St (Henriques St)
    [[-0.0642, 51.5140], [-0.0642, 51.5112]],
    // Minories (Aldgate to Tower)
    [[-0.0772, 51.5142], [-0.0762, 51.5116], [-0.0758, 51.5096]],
    // Mansell St
    [[-0.0756, 51.5145], [-0.0744, 51.5114]],
  ];

  // Great Eastern Railway viaduct
  const railwayLine = [
    [-0.0818, 51.5186],
    [-0.0760, 51.5210],
    [-0.0705, 51.5222],
    [-0.0620, 51.5226],
    [-0.0560, 51.5228],
  ];

  const [cityLblX, cityLblY] = proj([-0.0826, 51.5150]);
  const [whLblX, whLblY] = proj([-0.0660, 51.5168]);
  const [thLblX, thLblY] = proj([-0.0768, 51.5070]);
  const [dockLblX, dockLblY] = proj([-0.0645, 51.5085]);

  // 10 accurately plotted, non-colliding callout pins
  const pins = [
    { lon: -0.0734, lat: 51.5180, dx: -255, dy: -138, color: '#991b1b', title: 'Flower & Dean St / Dorset St Rookeries', sub: '4d Doss-Houses, Narrow Courts & Booth Black Blocks' },
    { lon: -0.0717, lat: 51.5198, dx: 65, dy: -140, color: '#7e22ce', title: 'Brick Lane & Spitalfields', sub: '1880s Russian/Polish Jewish Refugees & Sweatshops' },
    { lon: -0.0708, lat: 51.5204, dx: 365, dy: -140, color: '#b45309', title: 'Hanbury Street (8 Sept 1888)', sub: 'Overcrowded Lodging Quarter Off Brick Lane' },
    { lon: -0.0616, lat: 51.5202, dx: 210, dy: -42, color: '#b45309', title: 'Buck’s Row (31 Aug 1888)', sub: 'Vigilance Committee & Whitechapel Patrols' },
    { lon: -0.0602, lat: 51.5186, dx: 135, dy: 42, color: '#475569', title: 'Whitechapel Workhouse & Infirmary', sub: 'Casual Wards, Oakum-Picking & 11 a.m. Lock-In' },
    { lon: -0.0706, lat: 51.5136, dx: 195, dy: -34, color: '#1d4ed8', title: 'Leman Street Station (H Division HQ)', sub: '~575 Constables, Insp. Abberline & 80,000 Leaflets' },
    { lon: -0.0642, lat: 51.5125, dx: 185, dy: 64, color: '#be123c', title: 'Berner St Socialist Club & Sweatshops', sub: 'Anarchist/SDF Meetings, Rumours & Ethnic Tension' },
    { lon: -0.0750, lat: 51.5155, dx: -255, dy: -82, color: '#dc2626', title: 'Goulston Street Graffito (30 Sept 1888)', sub: 'Inside Met H Division • Erased on Warren’s Orders' },
    { lon: -0.0781, lat: 51.5139, dx: -195, dy: 34, color: '#dc2626', title: 'Mitre Square (30 Sept 1888)', sub: 'Inside City Police Border • Met vs City Force Rivalry' },
    { lon: -0.0710, lat: 51.5105, dx: -160, dy: 28, color: '#059669', title: 'Peabody Estate, Royal Mint St (1881)', sub: '286 Artisans’ Flats (3s–6s Rent Too High for Casual Poor)' },
  ];

  const streetLabels = [
    { lon: -0.0642, lat: 51.5181, rot: -20, text: 'WHITECHAPEL ROAD', size: 9.2 },
    { lon: -0.0748, lat: 51.5150, rot: -20, text: 'WHITECHAPEL HIGH ST', size: 8.2 },
    { lon: -0.0752, lat: 51.5212, rot: 78, text: 'COMMERCIAL ST', size: 8.6 },
    { lon: -0.0598, lat: 51.5133, rot: 8, text: 'COMMERCIAL ROAD', size: 8.6 },
    { lon: -0.0714, lat: 51.5180, rot: 88, text: 'BRICK LANE', size: 7.8 },
    { lon: -0.0700, lat: 51.5117, rot: 74, text: 'LEMAN ST', size: 7.8 },
  ]
    .map((s) => {
      const [sx, sy] = proj([s.lon, s.lat]);
      return `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" transform="rotate(${s.rot} ${sx.toFixed(1)} ${sy.toFixed(1)})" font-family="Inter, Segoe UI, sans-serif" font-size="${s.size}" font-weight="900" fill="#334155" stroke="#f7f1e3" stroke-width="3.2" paint-order="stroke" letter-spacing="1.4">${esc(s.text)}</text>`;
    })
    .join('');

  const legend = [
    { x: 18, type: 'line', color: '#dc2626', dash: '6 4', label: 'City of London Police vs Met (H Division) Border' },
    { x: 350, type: 'box', color: '#991b1b', fill: 'rgba(153,27,27,0.22)', label: 'Flower & Dean St / Dorset St Rookery' },
    { x: 615, type: 'pin', color: '#1d4ed8', label: 'H Division HQ (Leman St) & 1888 Sites' },
    { x: 895, type: 'pin', color: '#059669', label: '1881 Peabody Estate, Workhouse & Migrant Quarter' },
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
      ${urbanBlocks.map((b) => renderGeoPolygon(proj, b, '#ebe2ce', '#dcd0b8', 0.8)).join('')}
      ${renderGeoPolygon(proj, rookeryQuarter, 'rgba(153,27,27,0.17)', '#991b1b', 1.8, '5 3')}
      ${renderGeoPolygon(proj, thamesPoly, '#bfdbfe', '#60a5fa', 1.5)}
      ${stKatharineBasins.map((b) => renderGeoPolygon(proj, b, '#bfdbfe', '#60a5fa', 1.2)).join('')}
      ${londonDocksBasins.map((b) => renderGeoPolygon(proj, b, '#bfdbfe', '#60a5fa', 1.2)).join('')}
      ${minorStreets.map((st) => renderStreet(proj, st, 4.6, 2.2, '#b8b09c', '#fffdf7')).join('')}
      ${majorStreets.map((st) => renderStreet(proj, st, 8.6, 4.8, '#64748b', '#ffffff')).join('')}
      ${renderPolyLine(proj, railwayLine, '#475569', 3.4)}
      ${renderPolyLine(proj, railwayLine, '#f8fafc', 1.6, '6 6')}
      ${streetLabels}
      <text x="${cityLblX.toFixed(1)}" y="${cityLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11.5" font-weight="900" fill="#1e3a8a" fill-opacity="0.35" letter-spacing="2">CITY OF LONDON</text>
      <text x="${cityLblX.toFixed(1)}" y="${(cityLblY + 14).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.0" font-weight="800" fill="#dc2626" fill-opacity="0.58">(SEPARATE CITY POLICE)</text>
      <text x="${whLblX.toFixed(1)}" y="${whLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" font-weight="900" fill="#7c2d12" fill-opacity="0.28" letter-spacing="3">WHITECHAPEL (H DIVISION)</text>
      <text x="${thLblX.toFixed(1)}" y="${thLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.0" font-weight="900" fill="#1e40af" fill-opacity="0.65" letter-spacing="1.8">RIVER THAMES</text>
      <text x="${dockLblX.toFixed(1)}" y="${dockLblY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.5" font-weight="900" fill="#1e40af" fill-opacity="0.68" letter-spacing="1.6">LONDON DOCKS</text>
    </g>
    ${renderCallouts(proj, pins)}
    ${renderHeaderAndFooter(W, H, 'SECTION A • WHITECHAPEL (c1870–c1900)', '#4338ca', 'Historic Environment Street Atlas: Whitechapel, H Division & The City Boundary', 'Rookery Alleys, 4d Lodging Houses, Peabody Estate (1881), Workhouse, Migrant Quarter, Leman St HQ & 1888 Jurisdiction Border', 'THE HISTORY REVISION HUB • LONDON BOROUGH GIS & HISTORIC STREET GRID (EDEXCEL PAPER 1 • 1HI0/10)', legend)}
  </svg>`;
}

async function main() {
  const outName = 'cp_whitechapel_street_atlas.svg';
  const svgPath = path.join(OUT_ATLAS_DIR, outName);
  const pngPath = path.join(RENDERS_DIR, outName.replace(/\.svg$/, '.png'));
  fs.writeFileSync(svgPath, buildWhitechapelStreetAtlasSvg(1400, 840), 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, 1400);
  console.log(`✅ VERIFIED 0-OVERLAP / 0-CLIP: ${outName}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
