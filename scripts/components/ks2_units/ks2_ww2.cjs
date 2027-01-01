/**
 * scripts/components/ks2_units/ks2_ww2.cjs
 *
 * KS2-WW2: World War II & The Home Front (1933–1945) — Model 1C (ks2-illustrated-v4, 28-Page Edition)
 */

'use strict';

module.exports = function createKs2Ww2Bundle({
  esc,
  loadWorldAtlas,
  rewindPolygonRingForD3,
  d3Geo,
  topojson,
}) {
  const WW2_THEME = {
    primary: '#1e3a5f',
    dark: '#0f172a',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#f1f5f9',
    tintBorder: '#94a3b8',
    surface: '#f8fafc',
    border: '#cbd5e1',
    muted: '#475569',
  };

  const roundSvg = (d) => (d ? d.replace(/(\.\d)\d+/g, '$1') : '');

  function renderAllLandBg(topo, geoPath) {
    return roundSvg(geoPath(topojson.feature(topo, topo.objects.countries)));
  }

  function renderPill(x, y, w, text, bgFill, strokeColor, textFill, dotX, dotY, dotColor, alignRight = false) {
    const h = 23;
    const bx = alignRight ? x - w : x;
    const by = y - 12;
    const anchorX = alignRight ? x - 3 : x + 3;
    const lineSvg =
      dotX !== null && dotY !== null
        ? `<line x1="${dotX.toFixed(1)}" y1="${dotY.toFixed(1)}" x2="${anchorX.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${strokeColor}" stroke-width="1.4" stroke-opacity="0.82" />
           <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="4.3" fill="${dotColor}" stroke="#ffffff" stroke-width="1.4" />`
        : '';
    return `
      ${lineSvg}
      <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${w}" height="${h}" rx="4" fill="${bgFill}" fill-opacity="0.96" stroke="${strokeColor}" stroke-width="1.15" />
      <text x="${(bx + w / 2).toFixed(1)}" y="${(by + 15.8).toFixed(1)}" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="${textFill}">${esc(text)}</text>`;
  }

  // 1. Lesson 2 Map: Operation Pied Piper — British Evacuation (1–3 September 1939)
  function buildEvacuationVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();
    const proj = d3Geo
      .geoMercator()
      .center([-2.5, 54.0])
      .scale(1080)
      .translate([345, 134])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);

    const allLandBg = renderAllLandBg(worldTopo, geoPath);
    const ukGeom = byName.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo, ukGeom))) : '';

    const toArrow = (fromCoords, toCoords, curveLift = 8) => {
      const [x1, y1] = proj(fromCoords);
      const [x2, y2] = proj(toCoords);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - curveLift;
      return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
    };

    const routes = [
      toArrow([-4.25, 55.86], [-4.50, 57.15], 8),  // Glasgow -> Highlands
      toArrow([-1.62, 54.97], [-3.05, 54.45], 8),  // Newcastle -> Lake District
      toArrow([-2.99, 53.41], [-3.65, 52.35], 8),  // Liverpool -> Rural Wales
      toArrow([-1.90, 52.49], [-3.55, 52.35], 8),  // Birmingham -> Rural Wales
      toArrow([-0.12, 51.51], [1.05, 52.55], 8),   // London -> East Anglia
      toArrow([-0.12, 51.51], [-3.70, 50.72], 16), // London -> Devon (curved inland above Portsmouth)
      toArrow([-1.09, 50.81], [-2.35, 50.82], 6),  // Portsmouth -> Dorset countryside
    ];

    const leftLabels = [
      { text: 'Scottish Highlands', coords: [-4.50, 57.15], lx: 226, ly: 32, w: 154, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d' },
      { text: 'Glasgow', coords: [-4.25, 55.86], lx: 238, ly: 72, w: 88, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
      { text: 'Lake District', coords: [-3.05, 54.45], lx: 238, ly: 112, w: 118, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d' },
      { text: 'Liverpool', coords: [-2.99, 53.41], lx: 238, ly: 152, w: 94, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
      { text: 'Rural Wales', coords: [-3.65, 52.35], lx: 238, ly: 194, w: 108, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d' },
      { text: 'Devon & Cornwall', coords: [-3.85, 50.72], lx: 232, ly: 244, w: 144, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d' },
    ];

    const rightLabels = [
      { text: 'Newcastle', coords: [-1.62, 54.97], rx: 446, ry: 74, w: 102, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
      { text: 'East Anglia', coords: [1.05, 52.55], rx: 454, ry: 122, w: 108, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d' },
      { text: 'Birmingham', coords: [-1.90, 52.49], rx: 448, ry: 164, w: 114, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
      { text: 'London (600,000+)', coords: [-0.12, 51.51], rx: 448, ry: 204, w: 154, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
      { text: 'Portsmouth', coords: [-1.09, 50.81], rx: 448, ry: 246, w: 110, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c' },
    ];

    const labelsSvg = [
      ...leftLabels.map((s) => {
        const [dx, dy] = proj(s.coords);
        return renderPill(s.lx, s.ly, s.w, s.text, s.bg, s.stroke, s.tf, dx, dy, s.dot, true);
      }),
      ...rightLabels.map((s) => {
        const [dx, dy] = proj(s.coords);
        return renderPill(s.rx, s.ry, s.w, s.text, s.bg, s.stroke, s.tf, dx, dy, s.dot, false);
      }),
    ].join('');

    return `
      <svg viewBox="0 0 700 280" width="700" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Operation Pied Piper British Evacuation Map September 1939">
        <defs>
          <marker id="evacArrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#15803d" />
          </marker>
        </defs>
        <rect width="700" height="280" fill="#dbeafe" />
        <g>
          <path d="${allLandBg}" fill="#e5ebf2" stroke="#cbd5e1" stroke-width="0.85" />
          <path d="${ukPath}" fill="#f5f5f4" stroke="#334155" stroke-width="1.35" />
          ${routes.map((r) => `<path d="${r}" fill="none" stroke="#15803d" stroke-width="2.1" marker-end="url(#evacArrow)" />`).join('')}
        </g>
        <g>
          <text x="565" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">NORTH SEA</text>
          <text x="58" y="218" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">ATLANTIC</text>
          ${labelsSvg}
        </g>
      </svg>`;
  }

  // 2. Lesson 4 Map: Kindertransport Rescue Routes (December 1938 – August 1939)
  function buildKindertransportVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();
    const proj = d3Geo
      .geoMercator()
      .center([8.0, 50.8])
      .scale(1050)
      .translate([360, 152])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);

    const allLandBg = renderAllLandBg(worldTopo, geoPath);

    const dangerPaths = ['Germany', 'Austria']
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');
    const czGeom2 = byName.get('Czechia');
    const czPath2 = czGeom2 ? roundSvg(geoPath(topojson.feature(worldTopo, czGeom2))) : '';

    const ukGeom = byName.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo, ukGeom))) : '';
    const nlGeom = byName.get('Netherlands');
    const nlPath = nlGeom ? roundSvg(geoPath(topojson.feature(worldTopo, nlGeom))) : '';

    const toLine = (coordsArr) =>
      coordsArr
        .map((c, idx) => {
          const [x, y] = proj(c);
          return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const trainBerlin = toLine([[13.40, 52.52], [7.16, 52.30], [4.12, 51.98]]);
    const trainPrague = toLine([[14.42, 50.08], [8.68, 50.11], [4.12, 51.98]]);
    const trainVienna = toLine([[16.37, 48.21], [8.68, 50.11]]);
    const seaFerry = toLine([[4.12, 51.98], [1.29, 51.94]]);
    const trainBritain = toLine([[1.29, 51.94], [-0.08, 51.52]]);

    const pins = [
      { text: 'Berlin (1st Train)', coords: [13.40, 52.52], x: 516, y: 42, w: 146, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c', right: false },
      { text: 'Prague (669 Children)', coords: [14.42, 50.08], x: 506, y: 126, w: 164, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c', right: false },
      { text: 'Vienna Routes', coords: [16.37, 48.21], x: 518, y: 222, w: 128, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c', right: false },
      { text: 'Frankfurt', coords: [8.68, 50.11], x: 266, y: 242, w: 108, bg: '#fef2f2', stroke: '#b91c1c', tf: '#991b1b', dot: '#b91c1c', right: false },
      { text: 'Bentheim Border', coords: [7.16, 52.30], x: 320, y: 30, w: 142, bg: '#fefce8', stroke: '#b45309', tf: '#78350f', dot: '#b45309', right: false },
      { text: 'Hook of Holland', coords: [4.12, 51.98], x: 162, y: 54, w: 140, bg: '#eff6ff', stroke: '#1d4ed8', tf: '#1e3a8a', dot: '#1d4ed8', right: false },
      { text: 'Harwich Port', coords: [1.29, 51.94], x: 14, y: 82, w: 122, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d', right: false },
      { text: 'London (Liverpool St)', coords: [-0.08, 51.52], x: 12, y: 184, w: 162, bg: '#f0fdf4', stroke: '#15803d', tf: '#14532d', dot: '#15803d', right: false },
    ];

    const labelsSvg = pins
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        return renderPill(s.x, s.y, s.w, s.text, s.bg, s.stroke, s.tf, dx, dy, s.dot, s.right);
      })
      .join('');

    return `
      <svg viewBox="0 0 700 280" width="700" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kindertransport Rescue Routes Map 1938 to 1939">
        <rect width="700" height="280" fill="#dbeafe" />
        <g>
          <path d="${allLandBg}" fill="#e5ebf2" stroke="#cbd5e1" stroke-width="0.85" />
          <path d="${dangerPaths}" fill="#fed7aa" stroke="#c2410c" stroke-width="1.2" />
          <path d="${czPath2}" fill="#fde68a" stroke="#b45309" stroke-width="1.15" />
          <path d="${nlPath}" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" />
          <path d="${ukPath}" fill="#dcfce7" stroke="#15803d" stroke-width="1.35" />
          <path d="${trainBerlin}" fill="none" stroke="#b91c1c" stroke-width="2.4" />
          <path d="${trainPrague}" fill="none" stroke="#b91c1c" stroke-width="2.4" />
          <path d="${trainVienna}" fill="none" stroke="#b91c1c" stroke-width="2.2" />
          <path d="${seaFerry}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="6 4" />
          <path d="${trainBritain}" fill="none" stroke="#15803d" stroke-width="2.6" />
        </g>
        <g>
          <text x="252" y="22" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">NORTH SEA</text>
          ${labelsSvg}
        </g>
      </svg>`;
  }

  // 3. Lesson 6 Map: The Blitz Across Britain (September 1940 – May 1941)
  function buildBlitzVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();
    const proj = d3Geo
      .geoMercator()
      .center([-2.5, 53.95])
      .scale(1080)
      .translate([345, 134])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);

    const allLandBg = renderAllLandBg(worldTopo, geoPath);
    const occupiedPaths = ['France', 'Belgium', 'Netherlands']
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');
    const ukGeom = byName.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo, ukGeom))) : '';

    const toRaid = (fromCoords, toCoords) => {
      const [x1, y1] = proj(fromCoords);
      const [x2, y2] = proj(toCoords);
      return `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
    };

    const raids = [
      toRaid([2.1, 50.8], [-0.12, 51.51]),  // France -> London
      toRaid([1.6, 50.6], [-1.51, 52.41]),  // France -> Coventry
      toRaid([-1.5, 48.6], [-1.09, 50.81]), // Normandy -> Portsmouth
      toRaid([-1.8, 48.5], [-4.14, 50.37]), // France -> Plymouth
    ];

    const leftSites = [
      { text: 'Clydebank (Mar 1941)', coords: [-4.40, 55.90], lx: 238, ly: 48, w: 172 },
      { text: 'Belfast (Docks)', coords: [-5.93, 54.60], lx: 224, ly: 96, w: 128 },
      { text: 'Liverpool (Main Port)', coords: [-2.99, 53.41], lx: 242, ly: 142, w: 162 },
      { text: 'Bristol & Cardiff', coords: [-2.85, 51.48], lx: 242, ly: 188, w: 140 },
      { text: 'Plymouth Dockyard', coords: [-4.14, 50.37], lx: 240, ly: 242, w: 152 },
    ];
    const rightSites = [
      { text: 'Newcastle & Tyneside', coords: [-1.62, 54.97], rx: 448, ry: 60, w: 170 },
      { text: 'Hull (City Blitz)', coords: [-0.33, 53.74], rx: 452, ry: 108, w: 132 },
      { text: 'Coventry (14 Nov 1940)', coords: [-1.51, 52.41], rx: 448, ry: 156, w: 176 },
      { text: 'London (57 Nights)', coords: [-0.12, 51.51], rx: 452, ry: 204, w: 148 },
      { text: 'Portsmouth & Southampton', coords: [-1.25, 50.85], rx: 446, ry: 250, w: 196 },
    ];

    const labelsSvg = [
      ...leftSites.map((s) => {
        const [dx, dy] = proj(s.coords);
        return renderPill(s.lx, s.ly, s.w, s.text, '#fff7ed', '#b91c1c', '#991b1b', dx, dy, '#b91c1c', true);
      }),
      ...rightSites.map((s) => {
        const [dx, dy] = proj(s.coords);
        return renderPill(s.rx, s.ry, s.w, s.text, '#fff7ed', '#b91c1c', '#991b1b', dx, dy, '#b91c1c', false);
      }),
    ].join('');

    return `
      <svg viewBox="0 0 700 280" width="700" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Blitz Across Britain Map 1940 to 1941">
        <defs>
          <marker id="blitzArrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#b91c1c" />
          </marker>
        </defs>
        <rect width="700" height="280" fill="#dbeafe" />
        <g>
          <path d="${allLandBg}" fill="#e5ebf2" stroke="#cbd5e1" stroke-width="0.85" />
          <path d="${occupiedPaths}" fill="#fecaca" stroke="#b91c1c" stroke-width="1.15" />
          <path d="${ukPath}" fill="#f8fafc" stroke="#1e293b" stroke-width="1.35" />
          ${raids.map((r) => `<path d="${r}" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#blitzArrow)" />`).join('')}
        </g>
        <g>
          <text x="580" y="28" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">NORTH SEA</text>
          ${labelsSvg}
        </g>
      </svg>`;
  }

  // 4. Lesson 7 Map: Britain’s Atlantic Lifeline (1939–1945)
  function buildAtlanticLifelineVectorMapSvg() {
    const { worldTopo110, byName110 } = loadWorldAtlas();
    const proj = d3Geo
      .geoMercator()
      .center([-32.5, 53.5])
      .scale(295)
      .translate([352, 152])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);

    const allLandBg = renderAllLandBg(worldTopo110, geoPath);
    const axisPaths = ['France', 'Belgium', 'Netherlands', 'Germany', 'Denmark', 'Norway']
      .map((n) => byName110.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo110, g))))
      .filter(Boolean)
      .join(' ');
    const ukGeom = byName110.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo110, ukGeom))) : '';

    const toArc = (coordsArr) =>
      coordsArr
        .map((c, idx) => {
          const [x, y] = proj(c);
          return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const convoyPath = toArc([[-74.0, 40.71], [-63.57, 44.65], [-34.0, 52.0], [-6.0, 55.3], [-2.99, 53.41]]);
    const [gx, gy] = proj([-34.0, 51.5]);
    const [icX, icY] = proj([-19.0, 64.8]);
    const [brestX, brestY] = proj([-4.49, 48.39]);
    const [livX, livY] = proj([-2.99, 53.41]);
    const [bpX, bpY] = proj([-0.74, 52.00]);
    const [halX, halY] = proj([-63.57, 44.65]);
    const [nyX, nyY] = proj([-74.0, 40.71]);

    return `
      <svg viewBox="0 0 700 280" width="700" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Atlantic Convoy Lifeline Map 1939 to 1945">
        <defs>
          <marker id="convoyArrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#15803d" />
          </marker>
        </defs>
        <rect width="700" height="280" fill="#dbeafe" />
        <g>
          <path d="${allLandBg}" fill="#e5ebf2" stroke="#cbd5e1" stroke-width="0.85" />
          <path d="${axisPaths}" fill="#fed7aa" stroke="#c2410c" stroke-width="1.1" />
          <path d="${ukPath}" fill="#dcfce7" stroke="#15803d" stroke-width="1.35" />
          <circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="44" fill="#fecaca" fill-opacity="0.45" stroke="#b91c1c" stroke-width="2" stroke-dasharray="6 4" />
          <path d="${convoyPath}" fill="none" stroke="#15803d" stroke-width="2.8" marker-end="url(#convoyArrow)" />
        </g>
        <g>
          <text x="336" y="266" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">NORTH ATLANTIC OCEAN</text>
          ${renderPill(14, 114, 156, 'Halifax Convoy Port', '#f0fdf4', '#15803d', '#14532d', halX, halY, '#15803d', false)}
          ${renderPill(14, 184, 164, 'New York (Supplies)', '#f0fdf4', '#15803d', '#14532d', nyX, nyY, '#15803d', false)}
          ${renderPill(240, 28, 156, 'Iceland (Air Patrol)', '#eff6ff', '#1d4ed8', '#1e3a8a', icX, icY, '#1d4ed8', false)}
          ${renderPill(246, 222, 186, 'Mid-Atlantic Air Gap', '#fef2f2', '#b91c1c', '#991b1b', gx, gy, '#b91c1c', false)}
          ${renderPill(492, 76, 188, 'Liverpool & Clyde Ports', '#f0fdf4', '#15803d', '#14532d', livX, livY, '#15803d', false)}
          ${renderPill(536, 138, 152, 'Bletchley Park (X)', '#eff6ff', '#1d4ed8', '#1e3a8a', bpX, bpY, '#1d4ed8', false)}
          ${renderPill(494, 218, 184, 'U-Boat Bases (France)', '#fff7ed', '#b91c1c', '#991b1b', brestX, brestY, '#b91c1c', false)}
        </g>
      </svg>`;
  }

  // 5. Lesson 11 Map: The Windermere Children Airlift (August 1945)
  function buildWindermereVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();
    const proj = d3Geo
      .geoMercator()
      .center([6.0, 52.3])
      .scale(1000)
      .translate([352, 144])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);

    const allLandBg = renderAllLandBg(worldTopo, geoPath);
    const czGeom = byName.get('Czechia');
    const czPath = czGeom ? roundSvg(geoPath(topojson.feature(worldTopo, czGeom))) : '';
    const ukGeom = byName.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo, ukGeom))) : '';

    const [pX, pY] = proj([14.26, 50.10]); // Prague Airfield
    const [tX, tY] = proj([14.15, 50.51]); // Theresienstadt (Terezin)
    const [cX, cY] = proj([-2.81, 54.94]); // Carlisle (Crosby-on-Eden)
    const [wX, wY] = proj([-2.94, 54.37]); // Lake Windermere
    const [lX, lY] = proj([-0.12, 51.51]); // London CBF organisers

    const overlandPath = `M${tX.toFixed(1)},${tY.toFixed(1)} L${pX.toFixed(1)},${pY.toFixed(1)}`;
    const flightArc = `M${pX.toFixed(1)},${pY.toFixed(1)} Q${((pX + cX) / 2).toFixed(1)},${(((pY + cY) / 2) - 46).toFixed(1)} ${cX.toFixed(1)},${cY.toFixed(1)}`;
    const coachLeg = `M${cX.toFixed(1)},${cY.toFixed(1)} L${wX.toFixed(1)},${wY.toFixed(1)}`;

    return `
      <svg viewBox="0 0 700 280" width="700" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Windermere Children Airlift Map August 1945">
        <defs>
          <marker id="flightArrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#1d4ed8" />
          </marker>
        </defs>
        <rect width="700" height="280" fill="#dbeafe" />
        <g>
          <path d="${allLandBg}" fill="#e5ebf2" stroke="#cbd5e1" stroke-width="0.85" />
          <path d="${czPath}" fill="#fef3c7" stroke="#b45309" stroke-width="1.2" />
          <path d="${ukPath}" fill="#dcfce7" stroke="#15803d" stroke-width="1.35" />
          <path d="${overlandPath}" fill="none" stroke="#b45309" stroke-width="2.4" />
          <path d="${flightArc}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="7 4" marker-end="url(#flightArrow)" />
          <path d="${coachLeg}" fill="none" stroke="#15803d" stroke-width="2.6" />
        </g>
        <g>
          <text x="306" y="42" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a8a">NORTH SEA</text>
          ${renderPill(20, 44, 152, 'Carlisle Airfield', '#eff6ff', '#1d4ed8', '#1e3a8a', cX, cY, '#1d4ed8', false)}
          ${renderPill(14, 118, 178, 'Lake Windermere', '#f0fdf4', '#15803d', '#14532d', wX, wY, '#15803d', false)}
          ${renderPill(18, 224, 184, 'London (Organisers)', '#f8fafc', '#475569', '#0f172a', lX, lY, '#475569', false)}
          ${renderPill(278, 144, 214, '10 RAF Bombers (~750 mi)', '#1e3a8a', '#1e40af', '#ffffff', null, null, null, false)}
          ${renderPill(488, 134, 198, 'Theresienstadt (1945)', '#fefce8', '#b45309', '#78350f', tX, tY, '#b45309', false)}
          ${renderPill(492, 220, 186, 'Prague Airfield (Take-off)', '#eff6ff', '#1d4ed8', '#1e3a8a', pX, pY, '#1d4ed8', false)}
        </g>
      </svg>`;
  }

  const WW2_PAGE24_STAGES = [
    {
      num: 1,
      title: '1. Preparing & Leaving Cities',
      dates: 'Aug–Sept 1939',
      color: '#1e3a5f',
      image: '/units/ks2_ww2/assets/evacuees_devon_arrival.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Home Front', text: 'Britain issued 38 million gas masks and painted white kerbs for blackouts.' },
        { label: 'Evacuation', text: 'Operation Pied Piper moved 1.5 million children and mothers by steam train.' },
        { label: 'Host Homes', text: 'Country billeting officers placed city pupils with unfamiliar rural families.' },
      ],
    },
    {
      num: 2,
      title: '2. Persecution & Child Rescue',
      dates: '1933–Aug 1939',
      color: '#991b1b',
      image: '/units/ks2_ww2/assets/kristallnacht_berlin_shopfront_1938.jpg',
      imagePos: 'center 35%',
      bullets: [
        { label: 'Lost Rights', text: 'Anti-Jewish laws barred German and Austrian Jewish children from parks and schools.' },
        { label: 'Kindertransport', text: 'Britain opened visas so nearly 10,000 unaccompanied children fled after Nov 1938.' },
        { label: 'Prague Chains', text: 'Doreen Warriner, Nicholas Winton, and volunteers rescued 669 Prague children.' },
      ],
    },
    {
      num: 3,
      title: '3. Blitz, Shelters & Rationing',
      dates: '1940–1944',
      color: '#b45309',
      image: '/units/ks2_ww2/assets/st_pauls_blitz_damage_iwm_tr1693.jpg',
      imagePos: 'center 40%',
      bullets: [
        { label: 'Air Raids', text: 'Families slept in garden Anderson shelters, indoor Morrisons, or Tube tunnels.' },
        { label: 'Food Lifeline', text: 'Convoys sailed past Atlantic U-boats while ration books shared fair portions.' },
        { label: 'Dig for Victory', text: 'Parks and back gardens became vegetable allotments to save ship cargo space.' },
      ],
    },
    {
      num: 4,
      title: '4. VE Day & New Beginnings',
      dates: '1945–1948',
      color: '#15803d',
      image: '/units/ks2_ww2/assets/ve_day_celebrations_london_1945.jpg',
      imagePos: 'center 40%',
      bullets: [
        { label: 'VE Day', text: 'Crowds cheered peace in Europe on 8 May 1945 while grieving the fallen.' },
        { label: 'Rebuilding', text: 'Parliament founded the free National Health Service across Britain in July 1948.' },
        { label: 'Windermere', text: 'Three months after VE Day, 300 orphan child survivors flew safely to Cumbria.' },
      ],
    },
  ];

  const WW2_PAGE24_CHECKS = [
    { q: 'Why did Britain give out gas masks and paint kerbs in September 1939?', page: 'p. 3' },
    { q: 'Why were city pupils sent by steam train to rural host villages?', page: 'p. 4' },
    { q: 'Give two ways Nazi laws changed daily life for Jewish children.', page: 'p. 7' },
    { q: 'Why did Kindertransport children travel alone to Harwich Port?', page: 'p. 9' },
    { q: 'How did Doreen Warriner and Nicholas Winton work as a rescue team?', page: 'p. 11' },
    { q: 'Compare an Anderson shelter in a garden with a Tube station platform.', page: 'p. 13' },
  ];

  const WW2_PAGE25_COURAGE = [
    {
      num: 1,
      title: '1. Young Evacuees & Rural Hosts',
      dates: 'Lessons 1–2',
      color: '#1e3a5f',
      image: '/units/ks2_ww2/assets/evacuee_feeding_farm_pigs_devon_1941.jpg',
      imagePos: 'center 24%',
      bullets: [
        { label: 'New Worlds', text: 'City pupils saw farm pigs, fresh milk, and quiet country lanes for the first time.' },
        { label: 'Hardship', text: 'Many missed Mum and Dad deeply; some host homes welcomed them warmly, others did not.' },
        { label: 'Civil Defence', text: 'ARP wardens, firefighters, and teachers kept blackout patrols and lessons running.' },
      ],
    },
    {
      num: 2,
      title: '2. Upstanders in Occupied Europe',
      dates: 'Lessons 3–5',
      color: '#991b1b',
      image: '/units/ks2_ww2/assets/doreen_warriner_prague_plaque.jpg',
      imagePos: 'center center',
      bullets: [
        { label: 'Moral Choice', text: 'Upstanders refused to stay silent bystanders when innocent families faced danger.' },
        { label: 'Teamwork', text: 'Warriner, Martin Blake, Chadwick, Bill Barazetti, and Winton forged permits and found hosts.' },
        { label: 'Memorials', text: 'Statues in Prague and Liverpool Street honour both rescuers and brave children.' },
      ],
    },
    {
      num: 3,
      title: '3. Women’s Work & Secret Ciphers',
      dates: 'Lessons 8–9',
      color: '#b45309',
      image: '/units/ks2_ww2/assets/ata_women_pilots_1942.jpg',
      imagePos: 'center 32%',
      bullets: [
        { label: 'Home War', text: 'Millions joined the Land Army, ATA ferry squadrons, and shell factories.' },
        { label: 'Bletchley', text: 'Alan Turing and codebreakers in wooden huts cracked U-boat Enigma messages.' },
        { label: 'Early Tech', text: 'Tommy Flowers built Colossus while three-quarters of Station X staff were women.' },
      ],
    },
    {
      num: 4,
      title: '4. The Windermere Children',
      dates: 'Lessons 10–11',
      color: '#0f766e',
      image: '/units/ks2_ww2/assets/lake_windermere_cumbria.jpg',
      imagePos: 'center 48%',
      bullets: [
        { label: 'Calgarth', text: 'Converted RAF Stirling bombers carried 300 child survivors from Prague to Cumbria.' },
        { label: 'Healing', text: 'Carers offered warm meals, football, bikes, art rooms, and patient kindness.' },
        { label: 'Legacy', text: 'Survivors stayed lifelong friends, founding the ’45 Aid Society to share witness testimony.' },
      ],
    },
  ];

  const WW2_PAGE25_CHECKS = [
    { q: 'Why were U-boats in the Mid-Atlantic a danger to British kitchen tables?', page: 'p. 14' },
    { q: 'Name two wartime jobs carried out by women across Britain.', page: 'p. 17' },
    { q: 'How did Bombe and Colossus machines help save lives at sea?', page: 'p. 19' },
    { q: 'Why did VE Day celebrations in 1945 sit beside quiet remembrance?', page: 'p. 21' },
    { q: 'What helped the 300 Windermere children feel safe beside Calgarth Estate?', page: 'p. 23' },
  ];

  const WW2_WORD_BANK_PART1 = [
    {
      term: 'Air Raid Siren',
      helper: 'Air Raid Si-ren',
      def: 'Loud rooftop horn warning streets that enemy bombers were approaching.',
      image: '/units/ks2_ww2/assets/ww2_air_raid_siren.jpg',
      imgStyle: 'object-fit: contain; background: #f8fafc;',
    },
    {
      term: 'Gas Mask',
      helper: 'Gas Mask',
      def: 'Rubber breathing mask carried daily in a brown card box after 1939.',
      image: '/units/ks2_ww2/assets/gas_mask_box_1939.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Blackout',
      helper: 'Black-out',
      def: 'Law forcing families to hang thick dark curtains so bombers saw no lights.',
      image: '/units/ks2_ww2/assets/blackout_kerb_precautions_london_1941.jpg',
      imgStyle: 'object-fit: contain; background: #d6d3d1;',
    },
    {
      term: 'ARP Warden',
      helper: 'Lesson 1',
      isLessonTag: true,
      def: 'Trained neighbourhood volunteer patrolling streets and checking shelters.',
      image: '/units/ks2_ww2/assets/arp_warden_duty_1941.jpg',
      imgStyle: 'object-fit: cover; object-position: center 15%;',
    },
    {
      term: 'Evacuee',
      helper: 'E-vac-u-ee',
      def: 'Child or mother sent from risky cities to safer countryside villages.',
      image: '/units/ks2_ww2/assets/evacuee_luggage_tag.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Schultüte',
      helper: 'Lesson 3',
      isLessonTag: true,
      def: 'Colourful sweet cone gifted to German children on their first school day.',
      image: '/units/ks2_ww2/assets/kracowski_family_bialystok_1935.jpg',
      imgStyle: 'object-fit: contain; background: #292524;',
    },
    {
      term: 'Discrimination',
      helper: 'Dis-crim-i-na-tion',
      def: 'Treating a group unfairly simply because of who they are or believe.',
      image: '/units/ks2_ww2/assets/anti_jewish_sign_germany_1935.jpg',
      imgStyle: 'object-fit: contain; background: #1e293b;',
    },
    {
      term: 'Persecution',
      helper: 'Per-se-cu-tion',
      def: 'Cruel, organised mistreatment of people, like Nazi boycotts and attacks.',
      image: '/units/ks2_ww2/assets/nazi_boycott_jewish_shops_berlin_1933.jpg',
      imgStyle: 'object-fit: cover; object-position: center 25%;',
    },
    {
      term: 'Kindertransport',
      helper: 'Kin-der-trans-port',
      def: '1938–39 train and boat rescue saving 10,000 mostly Jewish children.',
      image: '/units/ks2_ww2/assets/kindertransport_harwich_dec1938.jpg',
      imgStyle: 'object-fit: contain; background: #e2e8f0;',
    },
    {
      term: 'Refugee',
      helper: 'Ref-u-gee',
      def: 'Person forced to leave their home country to escape danger or war.',
      image: '/units/ks2_ww2/assets/reisepass_leo_ermann_j_stamp_1938.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Upstander',
      helper: 'Up-stan-der',
      def: 'Someone who chooses courageously to protect others instead of looking away.',
      image: '/units/ks2_ww2/assets/sir_nicholas_winton_portrait_2007.jpg',
      imgStyle: 'object-fit: contain; background: #0f172a;',
    },
    {
      term: 'Anderson Shelter',
      helper: 'Lesson 6',
      isLessonTag: true,
      def: 'Curved corrugated steel garden shelter covered thickly with earth.',
      image: '/units/ks2_ww2/assets/anderson_shelter_family.jpg',
      imgStyle: 'object-fit: cover; object-position: center 22%;',
    },
  ];

  const WW2_WORD_BANK_PART2 = [
    {
      term: 'The Blitz',
      helper: 'Lesson 6',
      isLessonTag: true,
      def: 'Sustained night-time bombing raids across British ports and cities in 1940–41.',
      image: '/units/ks2_ww2/assets/tube_station_shelter_1940.jpg',
      imgStyle: 'object-fit: cover; object-position: center 30%;',
    },
    {
      term: 'Morrison Shelter',
      helper: 'Mor-ri-son Shel-ter',
      def: 'Heavy steel table cage built inside homes so families stayed warm indoors.',
      image: '/units/ks2_ww2/assets/morrison_shelter_indoor_1941.jpg',
      imgStyle: 'object-fit: contain; background: #f1f5f9;',
    },
    {
      term: 'Rationing',
      helper: 'Ra-tion-ing',
      def: 'System limiting everyone to fair fixed amounts of food, soap, and clothes.',
      image: '/units/ks2_ww2/assets/housewife_ration_book_grocer_1941.jpg',
      imgStyle: 'object-fit: cover; object-position: center 18%;',
    },
    {
      term: 'Ration Coupon',
      helper: 'Ra-tion Cou-pon',
      def: 'Stamped paper voucher cut by shopkeepers from a household ration book.',
      image: '/units/ks2_ww2/assets/ration_book_coupons_1940.jpg',
      imgStyle: 'object-fit: contain; background: #0f172a;',
    },
    {
      term: 'Dig for Victory',
      helper: 'Lesson 7',
      isLessonTag: true,
      def: 'Campaign turning lawns and parks into allotments growing home vegetables.',
      image: '/units/ks2_ww2/assets/dig_for_victory_poster.jpg',
      imgStyle: 'object-fit: contain; background: #e7e5e4;',
    },
    {
      term: 'Atlantic Convoy',
      helper: 'At-lan-tic Con-voy',
      def: 'Merchant cargo ships sailing closely guarded by Royal Navy warships.',
      image: '/units/ks2_ww2/assets/atlantic_convoy_iwm_1943.jpg',
      imgStyle: 'object-fit: cover; object-position: center 60%;',
    },
    {
      term: "Women's Land Army",
      helper: 'Lesson 8',
      isLessonTag: true,
      def: 'Over 80,000 Land Girls working farms to keep British harvests flowing.',
      image: '/units/ks2_ww2/assets/land_girl_tractor_ww2.jpg',
      imgStyle: 'object-fit: cover; object-position: center 18%;',
    },
    {
      term: 'Munitions',
      helper: 'Mu-ni-tions',
      def: 'Shells, bullets, aircraft parts, and equipment manufactured in war factories.',
      image: '/units/ks2_ww2/assets/women_munitions_workers_inspecting_shells_1942.jpg',
      imgStyle: 'object-fit: cover; object-position: center 30%;',
    },
    {
      term: 'Enigma Machine',
      helper: 'E-nig-ma Ma-chine',
      def: 'Spinning-rotor cipher machine used to scramble secret German messages.',
      image: '/units/ks2_ww2/assets/enigma_machine_bletchley.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Colossus',
      helper: 'Co-los-sus',
      def: 'World’s first programmable electronic computer built for Bletchley Park.',
      image: '/units/ks2_ww2/assets/colossus_computer_bletchley.jpg',
      imgStyle: 'object-fit: cover; object-position: center 22%;',
    },
    {
      term: 'The Cenotaph',
      helper: 'Cen-o-taph',
      def: 'White stone war memorial on London’s Whitehall honouring those who died.',
      image: '/units/ks2_ww2/assets/cenotaph_whitehall_remembrance.jpg',
      imgStyle: 'object-fit: cover; object-position: center 22%;',
    },
    {
      term: 'Windermere Children',
      helper: 'Lesson 11',
      isLessonTag: true,
      def: '300 orphaned child survivors flown to recover beside Lake Windermere in 1945.',
      image: '/units/ks2_ww2/assets/windermere_raf_orphans_arrival_ch15903.jpg',
      imgStyle: 'object-fit: cover; object-position: center 20%;',
    },
  ];

  const WW2_MILESTONES = [
    {
      date: '1933–1938',
      title: 'Lost Rights & November Pogrom',
      pages: 'pp. 6–7',
      desc: 'Anti-Jewish laws barred German and Austrian Jewish families from shops and schools, exploding into broken glass and burned synagogues in November 1938.',
    },
    {
      date: 'Dec 1938–Aug 1939',
      title: 'Kindertransport & Prague Rescues',
      pages: 'pp. 8–11',
      desc: 'Nearly 10,000 children travelled alone to Britain alongside 669 children evacuated from Prague through Doreen Warriner and Nicholas Winton’s chain.',
    },
    {
      date: '1–3 Sept 1939',
      title: 'War Declared & Operation Pied Piper',
      pages: 'pp. 2–5',
      desc: 'Britain declared war on 3 September as gas masks, blackout curtains, and evacuation steam trains carrying 1.5 million people transformed daily life.',
    },
    {
      date: '1940–1943',
      title: 'The Blitz, Shelters & Atlantic Lifeline',
      pages: 'pp. 12–15',
      desc: 'Night bombing battered British cities while families slept in shelters, queued with ration books, dug allotments, and relied on Atlantic convoys.',
    },
    {
      date: '1939–1945',
      title: 'Women at War & Bletchley Park',
      pages: 'pp. 16–19',
      desc: 'Land Girls, ATA pilots, factory workers, Alan Turing, and Bletchley Park codebreakers kept food, planes, and life-saving Ultra intelligence moving.',
    },
    {
      date: 'May–Aug 1945',
      title: 'VE Day, Peace & Windermere Airlift',
      pages: 'pp. 20–23',
      desc: 'Crowds welcomed peace in May 1945 and founded the NHS in 1948, while RAF Stirling bombers carried 300 orphan child survivors to Lake Windermere.',
    },
  ];

  const WW2_BIG_IDEAS = [
    {
      label: '1. How Did Ordinary People Keep Britain Going?:',
      text: 'World War II was shaped far beyond battlefields. Look back at ARP wardens, rural host families, Dig for Victory gardeners, Land Girls, and Bletchley Park teams—which home-front effort mattered most?',
    },
    {
      label: '2. Why Do Stories of Rescue & Upstanders Still Matter Today?:',
      text: 'Compare Doreen Warriner and Nicholas Winton in Prague with carers waiting beside Lake Windermere in 1945. What can pupils today learn from people who choose to help strangers in dark times?',
    },
  ];

  return {
    unitId: 'ks2_ww2',
    unitConfig: {
      theme: WW2_THEME,
      unitTitle: 'World War II & The Home Front',
      unitHeaderTitle: 'World War II & Home Front',
      unitSubtitle: 'Home Front, Child Rescue, Codebreakers & Remembrance • 1933–1945',
      periodLabel: '1933–1945',
      coverImageOverride: '/units/ks2_ww2/assets/st_pauls_blitz_damage_iwm_tr1693.jpg',
      coverImagePosition: 'center 15%',
      coverCaptionOverride: 'Original wartime colour photograph of St Paul’s Cathedral standing intact above cleared Blitz rubble in London, 1944.',
      lessonDateFallbacks: {
        1: 'Sept 1939',
        2: '1–3 Sept 1939',
      },
      coverChapterTitles: {
        1: 'Outbreak 1939 & Mobilisation',
        2: 'Operation Pied Piper Evacuation',
        3: 'Pre-War Jewish Life & Rights Lost',
        4: 'One Small Suitcase: Kindertransport',
        5: 'Rescuing 669 From Prague',
        6: 'The Blitz & Air Raid Shelters',
        7: 'Dig for Victory & Rationing',
        8: 'Women at War: Land & Skies',
        9: 'Bletchley Park Codebreakers',
        10: 'VE Day, NHS & Remembrance',
        11: 'After the War: Windermere Children',
      },
      containImages: [
        'ww2_air_raid_siren.jpg',
    'women_aircraft_workers_ww2.jpg',
        'l01_blk1_hitler_no_warning_poster_iwmpst13861.jpg',
        'blackout_kerb_precautions_london_1941.jpg',
        'evacuation_poster_inf3_87_1939.jpg',
        'kindertransport_harwich_dec1938.jpg',
        'kindertransport_hilfsverein_tag_pd.jpg',
        'sir_nicholas_winton_portrait_2007.jpg',
        'housewife_ration_book_grocer_1941.jpg',
        'dig_for_victory_allotment_london_1942.jpg',
        'women_aircraft_workers_ww2.jpg',
        'land_girl_tractor_ww2.jpg',
        'alan_turing_portrait.jpg',
      ],
      containBgColors: {
        'ww2_air_raid_siren.jpg': '#f8fafc',
    'women_aircraft_workers_ww2.jpg': '#fdf8ee',
        'l01_blk1_hitler_no_warning_poster_iwmpst13861.jpg': '#f5f0e1',
        'blackout_kerb_precautions_london_1941.jpg': '#e2e8f0',
        'evacuation_poster_inf3_87_1939.jpg': '#e7e5e4',
        'kindertransport_harwich_dec1938.jpg': '#e2e8f0',
        'kindertransport_hilfsverein_tag_pd.jpg': '#f8fafc',
        'sir_nicholas_winton_portrait_2007.jpg': '#0f172a',
        'housewife_ration_book_grocer_1941.jpg': '#e2e8f0',
        'dig_for_victory_allotment_london_1942.jpg': '#f1f5f9',
        'women_aircraft_workers_ww2.jpg': '#0a0a0c',
        'land_girl_tractor_ww2.jpg': '#8aaad0',
        'alan_turing_portrait.jpg': '#f1ead7',
      },
      alternateSideBySideRightPages: true,
      leftCallouts: {
        1: { badge: 'Did You Know?', text: 'Britain also built 1.5 million baby gas-mask helmets with hand pumps and red-and-blue "Mickey Mouse" masks so toddlers felt less frightened.' },
        2: { badge: 'Read the Map:', text: 'Follow two green evacuation arrows from London and Liverpool. Why were rural counties in Wales, Devon, and Scotland chosen as safe zones?' },
        3: { badge: 'Look Closely:', text: 'Three generations of the Kracowski family smile outdoors in 1935 — showing the happy, everyday European Jewish life shattered by Nazi laws.' },
        4: { badge: 'Read the Map:', text: 'Trace the train route from Prague across Frankfurt and the Dutch border. Why did children need to cross into the Netherlands to reach Britain?' },
        5: { badge: 'Look Closely:', text: 'Notice the single suitcase and the two children in bronze on Platform 1 — memorials now honour the Kindertransport in both Prague and London.' },
        6: { badge: 'Read the Map:', text: 'Spot six bombed towns outside London — from Clydebank and Belfast to Coventry and Plymouth. What wartime work did these cities share?' },
        7: { badge: 'Read the Map:', text: 'Look at the red dashed Mid-Atlantic Air Gap. How did Bletchley Park codebreakers help Allied supply ships cross that ocean danger zone?' },
        8: { badge: 'Did You Know?', text: 'In 1941 Britain became the first country to call up unmarried women for war work — and from 1943 women ATA ferry pilots won equal pay.' },
        9: { badge: 'Did You Know?', text: 'Staff signed the Official Secrets Act to protect Station X — many Bletchley workers never told their own families what they did until the 1970s.' },
        10: { badge: 'Did You Know?', text: 'Even after VE Day peace in Europe on 8 May 1945, war continued in Asia until August 1945, and food rationing lasted until 1954.' },
        11: { badge: 'Read the Map:', text: 'Trace the 750-mile route from Prague to Carlisle in Cumbria. How were wartime heavy bombers turned into transports of peace in August 1945?' },
      },
      rightVoices: {
        1: { speaker: 'Home Office Leaflet (July 1939)', quote: 'Take care of your gas mask and know how to put it on quickly. Carry it with you wherever you go.' },
        2: { speaker: 'Ministry of Health Poster (1939)', quote: "Don't do it, Mother — leave the children where they are in the safer countryside." },
        3: { speaker: 'Bertha Leverton MBE (Munich, 1938)', quote: 'Until 1933 we lived a happy, ordinary family life. Then unfair laws shut us out of parks and pools.' },
        4: { speaker: 'Vera Schaufeld MBE (aged 9, Prague 1939)', quote: 'All the parents were standing on the platform crying and waving. Mine told me to be brave.' },
        5: { speaker: 'Hanna Strasser (1939 Scrapbook)', quote: 'On the train journey the children sang songs they could not sing in their own country.' },
        6: { speaker: 'Home Office Shelter Guide (1939)', quote: 'Dig a pit in your garden four feet deep, bolt the steel arch together, and pile earth on top.' },
        7: { speaker: 'Ministry of Food Ration Book (1940)', quote: 'Every family must register their ration book with one chosen grocer, butcher, and dairy.' },
        8: { speaker: 'Lettice Curtis, ATA Ferry Pilot', quote: 'Once in the cockpit, an aeroplane did not know whether the hands on the controls belonged to a man or a woman.' },
        9: { speaker: 'Dorothy Du Boisson, Bletchley WRNS (1944)', quote: 'Before stepping inside Bletchley Park, we promised never to breathe a word—not even to our parents—for thirty years.' },
        10: { speaker: 'Laurence Binyon, Cenotaph Words', quote: 'At the going down of the sun and in the morning, we will remember them.' },
        11: { speaker: 'Sir Ben Helfgott MBE (Windermere, 1945)', quote: 'When our coaches drove us through the green hills to Lake Windermere, we could hardly believe we were free.' },
      },
      imagePositions: {
        'evacuee_feeding_farm_pigs_devon_1941.jpg': 'center 58%',
        'kracowski_family_bialystok_1935.jpg': 'center 28%',
        'nazi_boycott_jewish_shops_berlin_1933.jpg': 'center 28%',
        'kristallnacht_berlin_shopfront_1938.jpg': 'center 35%',
        'kindertransport_liverpool_street_memorial.jpg': 'center 18%',
        'nicholas_winton_memorial_prague_station.jpg': 'center 42%',
        'morrison_shelter_indoor_1941.jpg': 'center 52%',
        'st_pauls_blitz_damage_iwm_tr1693.jpg': 'center 42%',
        'women_munitions_workers_inspecting_shells_1942.jpg': 'center 30%',
        'bletchley_park_mansion.jpg': 'center 45%',
        'bletchley_park_hut_8_office.jpg': 'center 45%',
        'churchill_ve_day_whitehall_1945.jpg': 'center 26%',
        'bevan_first_day_nhs_1948.jpg': 'center 32%',
        've_day_celebrations_london_1945.jpg': 'center 40%',
        'raf_short_stirling_in_flight_1942.jpg': 'center 52%',
        'lake_windermere_cumbria.jpg': 'center 48%',
      },
      refStripPage14Label: 'pp. 24–25: Wartime Stages & Courage',
      page14: {
        headLeft: 'The Big Picture • Lessons 1–11',
        headRight: 'How Wartime Britain Changed',
        title: 'Four Wartime Stages at a Glance',
        subtitle: 'Trace Britain and Europe from 1939 preparation and Kindertransport rescue to Blitz, rationing, and 1945 peace.',
        partnerChecksTitle: '6 Quick Partner Checks • Lessons 1–6 (Talk Together — Do Not Write Inside)',
        eras: WW2_PAGE24_STAGES,
        partnerChecks: WW2_PAGE24_CHECKS,
      },
      page25: {
        headLeft: 'Home Front, Upstanders & Survivors',
        headRight: 'Ordinary People, Extraordinary Courage',
        title: 'Ordinary People, Extraordinary Courage',
        subtitle: 'Compare city evacuees, Prague rescue chains, wartime women, codebreakers, and the Windermere survivors.',
        partnerChecksTitle: '5 More Partner Checks • Lessons 7–11 (Talk Together — Do Not Write Inside)',
        eras: WW2_PAGE25_COURAGE,
        partnerChecks: WW2_PAGE25_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary • Part 1',
        headRight: 'Lessons 1–6 Words',
        title: 'Picture Word Bank (Part 1)',
        subtitle: 'Match each Lessons 1–6 key word with its photograph or artefact, and clap the syllables aloud.',
        cards: WW2_WORD_BANK_PART1,
      },
      page27: {
        headLeft: 'Illustrated Glossary • Part 2',
        headRight: 'Lessons 7–11 Words',
        title: 'Picture Word Bank (Part 2)',
        subtitle: 'Match each Lessons 7–11 key word with its Home Front, Bletchley Park, or Windermere clue.',
        cards: WW2_WORD_BANK_PART2,
      },
      page16: {
        headLeft: 'World War II & Home Front Timeline',
        title: 'World War II & Home Front Timeline',
        subtitle: 'Six Turning Points Across Britain and Europe (1933–1945)',
        milestones: WW2_MILESTONES,
        bigIdeas: WW2_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'evacuation_map_ks2_pupil.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-ww2-map">
          <div class="d3-map-svg-wrap">
            ${buildEvacuationVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#b91c1c;"></span>At-risk city ports &amp; factories</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#15803d;"></span>Safer countryside reception zones</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'kindertransport_route_map.jpg': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-ww2-map">
          <div class="d3-map-svg-wrap">
            ${buildKindertransportVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#b91c1c;"></span>Sealed train from Central Europe</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#1d4ed8;"></span>North Sea ferry</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#15803d;"></span>British arrival</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'uk_blitz_cities_map_1940.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-ww2-map">
          <div class="d3-map-svg-wrap">
            ${buildBlitzVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#b91c1c;"></span>Bombed port, dock, or factory city</span>
            <span class="d3-key-item"><span class="d3-swatch" style="background:#fecaca;border-color:#b91c1c;"></span>Occupied Europe airfields</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'atlantic_lifeline_map.jpg': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-ww2-map">
          <div class="d3-map-svg-wrap">
            ${buildAtlanticLifelineVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#15803d;"></span>Allied food &amp; fuel convoys</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#b91c1c;"></span>Mid-Atlantic U-boat gap</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'windermere_rescue_flight_map_1945.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-ww2-map">
          <div class="d3-map-svg-wrap">
            ${buildWindermereVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#1d4ed8;"></span>RAF bomber flight (~750 mi)</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#15803d;"></span>Windermere sanctuary</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
    },
    extraCss: `
      .unit-ks2_ww2 .cover-title-block h1 { font-size: 22pt; }
      .unit-ks2_ww2 .cover-subtitle { font-size: 11.4pt; }
      .unit-ks2_ww2 .cover-hero-figure { overflow: hidden; }
      .unit-ks2_ww2 .cover-hero-figure img { height: 55mm; transform: scale(1.04); transform-origin: center 55%; }
      .unit-ks2_ww2 .cover-hero-cap { padding: 1.5mm 3mm; font-size: 9pt; }
      .unit-ks2_ww2 .cover-enquiry-box { padding: 2mm 3.2mm; }
      .unit-ks2_ww2 .cover-enquiry-label { font-size: 9.2pt; }
      .unit-ks2_ww2 .cover-enquiry-text { font-size: 9.8pt; line-height: 1.3; }
      .unit-ks2_ww2 .cover-toc-wrap { gap: 1.3mm; }
      .unit-ks2_ww2 .toc-grid { grid-template-columns: repeat(3, 1fr); gap: 1.7mm; }
      .unit-ks2_ww2 .toc-card { padding: 1.45mm 2.1mm; border-left-width: 3.5px; }
      .unit-ks2_ww2 .toc-num { font-size: 8.2pt; }
      .unit-ks2_ww2 .toc-pages { font-size: 8pt; padding: 0.5px 5px; }
      .unit-ks2_ww2 .toc-title { font-size: 8.7pt; line-height: 1.18; }
      .unit-ks2_ww2 .toc-date { font-size: 7.8pt; margin-top: 0.3mm; }
      .unit-ks2_ww2 .toc-card-ref { background: var(--tb-tint); border-left-color: var(--tb-primary); }
      .unit-ks2_ww2 .cover-ref-strip { padding: 1.4mm 2.8mm; font-size: 8.4pt; }
      .unit-ks2_ww2 .part-block-lead { gap: 2.4mm; justify-content: space-between; }
      .unit-ks2_ww2 .lead-feature, .unit-ks2_ww2 .lead-native-wrap { margin: 0; }
      .unit-ks2_ww2 .lead-native-wrap .d3-map-svg-wrap { height: 73mm; }
      .unit-ks2_ww2 .lead-img-wrap { height: 88mm; }
      .unit-ks2_ww2 .lead-img-wrap.lead-img-contain { height: 82mm; }
      .unit-ks2_ww2 .words-spot-strip { gap: 1.4mm; padding: 1.3mm 2mm; }
      .unit-ks2_ww2 .words-spot-hdr { font-size: 8.3pt; }
      .unit-ks2_ww2 .words-spot-ref { font-size: 7.7pt; }
      .unit-ks2_ww2 .words-spot-list { gap: 1mm; font-size: 8.2pt; }
      .unit-ks2_ww2 .spot-pill { padding: 0.7mm 1.5mm; }
      .unit-ks2_ww2 .has-two-photos .recto-body { justify-content: space-between; gap: 2.8mm; }
      .unit-ks2_ww2 .big-q-bridge { margin-top: 0; }
      .unit-ks2_ww2 .split-row { align-items: center; }
      .unit-ks2_ww2 .split-row-portrait { grid-template-columns: 112.5mm 68mm; }
      .unit-ks2_ww2 .split-row-portrait-left { grid-template-columns: 68mm 112.5mm; }
      .unit-ks2_ww2 .has-two-photos .portrait-media .side-img-wrap { height: 65mm; }
      .unit-ks2_ww2 .has-two-photos .landscape-media .side-img-wrap { height: 63mm; }
      .unit-ks2_ww2 .has-two-photos .showcase-tall .showcase-img-wrap { height: 64mm; }
      .unit-ks2_ww2 #page-9 .split-row-img-left .side-img-wrap img {
        object-position: 100% 38%;
        transform: scale(1.22);
        transform-origin: right center;
      }
    `,
  };
};
