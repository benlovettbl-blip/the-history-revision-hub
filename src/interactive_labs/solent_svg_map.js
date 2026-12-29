/**
 * Museum-Grade Archival Cartographic SVG Map of the 1086 Solent,
 * Fareham Creek, Portsmouth Harbour, Gosport Peninsula, Titchfield Haven,
 * Portsea Island, Hayling Shore, Northern Isle of Wight & Portsdown Chalk Ridge.
 *
 * ViewBox: 0 0 900 540
 * Zero label collisions across 'swamp', 'xray', and 'spyglass' modes.
 * Uses per-element fill-opacity/stroke-opacity (never <g opacity>) for print safety.
 */

export function renderSolentGisSvgHTML({
  data,
  mode = 'swamp',
  rewound1086 = false,
  selectedPinId = null,
  testedPinIds = new Set(),
  xraySplitPct = 43,
  selectedManorId = 'stubbington',
  targetTapManorMode = false,
  showModernGhost = false,
  spyglassPos = { x: 58, y: 74 },
  foundBlindSpots = new Set(),
  svgUid = 'sol0',
}) {
  const pins = data?.modernPins || [];
  const manors = data?.manors || [];

  // Smooth organically curved Hampshire mainland coastline (cubic/quadratic Beziers)
  // Framing Southampton Water -> Titchfield Haven -> Hill Head/Lee/Stokes Bay -> Gilkicker ->
  // Blockhouse/Haslar -> Portsmouth Harbour -> Fareham Creek -> Portchester Peninsula ->
  // Tipner Lake / Portsbridge Channel -> Langstone Harbour.
  const mainlandPath = `
    M 0,0 L 900,0 L 900,248
    C 872,256 842,262 812,254
    C 792,248 778,242 754,244
    C 726,246 704,242 686,250
    C 674,256 672,272 658,280
    C 644,288 626,282 622,268
    C 618,254 606,250 588,248
    C 566,246 544,238 526,226
    C 514,218 500,218 494,232
    C 488,246 502,266 516,286
    C 530,306 542,328 548,350
    C 554,368 566,382 574,398
    C 584,418 602,434 614,452
    C 622,464 616,478 602,488
    C 588,498 568,504 544,498
    C 518,492 492,484 464,478
    C 434,472 406,466 376,458
    C 344,448 312,436 286,416
    C 272,406 266,392 256,398
    C 246,404 244,418 232,414
    C 214,408 198,384 176,360
    C 146,326 112,288 78,248
    C 48,214 22,188 0,164 Z
  `;

  // Portsea Island: authentic narrow Portsbridge Channel below mainland, Old Portsmouth mouth, Southsea & Eastney
  const portseaIslandPath = `
    M 684,254
    C 716,246 752,248 774,264
    C 792,278 798,308 802,342
    C 806,380 808,422 794,462
    C 784,484 748,488 712,484
    C 684,480 658,474 648,456
    C 640,442 648,418 654,392
    C 660,362 662,320 670,290
    C 674,274 678,258 684,254 Z
  `;

  // Whale Island inside upper Portsmouth Harbour
  const whaleIslandPath = `
    M 672,348 C 680,344 689,349 688,358 C 687,366 677,369 670,364 C 665,360 666,351 672,348 Z
  `;

  // West edge of Hayling Island framing Langstone Harbour on east margin
  const haylingPath = `
    M 900,298 C 882,306 866,328 860,362 C 854,398 854,442 868,472 C 878,486 890,488 900,484 Z
  `;

  // Northern Isle of Wight: Gurnard -> West Cowes -> Medina Estuary -> East Cowes/Osborne -> Wootton -> Ryde
  const wightPath = `
    M 0,488
    C 34,482 72,474 102,478
    C 110,479 112,494 118,500
    C 124,504 126,482 134,480
    C 162,474 202,486 238,498
    C 246,501 252,508 260,504
    C 292,500 330,512 368,524
    C 396,532 418,536 436,540
    L 0,540 Z
  `;

  // Organic tapering estuaries & river channels
  const riverMeonOuter = `M 382,0 C 372,48 358,104 342,158 C 324,218 304,268 288,308 C 274,344 264,376 256,404`;
  const riverMeonEstuary = `M 284,316 C 272,350 264,378 256,404 C 249,408 242,414 236,416`;
  const riverWallingtonOuter = `M 560,36 C 556,92 544,142 528,184 C 518,208 510,224 504,242`;

  // Forest of Bere & Valley Woodcut Tree-Cluster Coordinates
  const woodcutClusters = [
    // Forest of Bere (north of Portsdown Ridge)
    { x: 616, y: 82 }, { x: 632, y: 78 }, { x: 648, y: 84 }, { x: 664, y: 80 }, { x: 680, y: 88 },
    { x: 626, y: 96 }, { x: 642, y: 98 }, { x: 658, y: 100 }, { x: 674, y: 104 },
    { x: 706, y: 92 }, { x: 722, y: 88 }, { x: 738, y: 96 }, { x: 716, y: 106 },
    // Mid-Meon valley woods
    { x: 224, y: 214 }, { x: 238, y: 208 }, { x: 252, y: 216 }, { x: 234, y: 226 },
    { x: 468, y: 162 }, { x: 484, y: 158 }, { x: 498, y: 164 },
    // West Meon & Botley fringe
    { x: 142, y: 148 }, { x: 158, y: 144 }, { x: 152, y: 160 },
  ];

  function renderWoodcutTree(cx, cy, strokeCol, fillCol) {
    return `
      <g transform="translate(${cx},${cy})" pointer-events="none">
        <path d="M -5,3 C -6,-2 -3,-6 0,-6 C 3,-6 6,-2 5,3 C 3,4 -3,4 -5,3 Z"
              fill="${fillCol}" fill-opacity="0.48" stroke="${strokeCol}" stroke-width="0.9" stroke-opacity="0.72"/>
        <line x1="0" y1="3" x2="0" y2="6.5" stroke="${strokeCol}" stroke-width="0.9" stroke-opacity="0.65"/>
      </g>
    `;
  }

  // Engraved radiating hachures along Portsdown Chalk Ridge (replaces dashed brown line!)
  function renderPortsdownHachures(strokeCol, tintCol) {
    const ridgeCurve = 'M 556,174 C 632,160 726,156 804,164 C 836,168 858,172 872,175';
    const strokes = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = 564 + t * 298;
      // Approximate arch y matching ridgeCurve
      const y = 174 - Math.sin(t * Math.PI) * 14.5;
      const lenN = 6.5 + Math.sin(t * Math.PI) * 6;
      const lenS = 7.5 + Math.sin(t * Math.PI) * 7.5;
      strokes.push(`<line x1="${x.toFixed(1)}" y1="${(y - 1.5).toFixed(1)}" x2="${(x - 1.5).toFixed(1)}" y2="${(y - lenN).toFixed(1)}"/>`);
      strokes.push(`<line x1="${x.toFixed(1)}" y1="${(y + 1.5).toFixed(1)}" x2="${(x + 1.5).toFixed(1)}" y2="${(y + lenS).toFixed(1)}"/>`);
    }
    return `
      <g pointer-events="none">
        <path d="${ridgeCurve}" fill="none" stroke="${tintCol}" stroke-width="18" stroke-linecap="round" stroke-opacity="0.22"/>
        <path d="${ridgeCurve}" fill="none" stroke="${strokeCol}" stroke-width="1.2" stroke-opacity="0.55"/>
        <g stroke="${strokeCol}" stroke-width="0.85" stroke-opacity="0.58" stroke-linecap="round">
          ${strokes.join('')}
        </g>
      </g>
    `;
  }

  // Cartographic reed/marsh hatching on undeveloped 1086 Gosport peninsula & Titchfield Haven
  const marshReeds = [
    [548, 456], [562, 464], [534, 468], [574, 478], [500, 462], [486, 452],
    [248, 376], [236, 386], [260, 388], [394, 444], [408, 450],
  ];

  function renderMarshReeds(strokeCol) {
    return `
      <g stroke="${strokeCol}" stroke-width="0.95" stroke-opacity="0.38" stroke-linecap="round" pointer-events="none">
        ${marshReeds
          .map(
            ([x, y]) =>
              `<line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}"/>` +
              `<line x1="${x - 3}" y1="${y - 3}" x2="${x + 4}" y2="${y - 3}"/>`,
          )
          .join('')}
      </g>
    `;
  }

  // Refined heraldic shield markers for 'xray' and 'spyglass' modes
  function renderManorShield(m, isAfter1066) {
    const isSelected = selectedManorId === m.id;
    const fill = !isAfter1066
      ? m.faction1066 === 'crown_saxon'
        ? '#1f4f8e'
        : '#1e5c3a'
      : m.faction1086 === 'crown_norman'
        ? '#c99422'
        : m.faction1086 === 'norman_church'
          ? '#6a2a7a'
          : '#9e2424';
    const glyphCol = isAfter1066 && m.faction1086 === 'crown_norman' ? '#1c1917' : '#fdf7e7';
    const icon = !isAfter1066
      ? m.faction1066 === 'crown_saxon'
        ? '♛'
        : '◆'
      : m.faction1086 === 'crown_norman'
        ? '♛'
        : m.faction1086 === 'norman_church'
          ? '✝'
          : '⚔';

    const pillW = Math.max(82, m.name.length * 7.6 + 22);
    const valStr = `£${!isAfter1066 ? m.val1066 : m.val1086}`;
    const valFill = !isAfter1066 ? '#e9f0dc' : '#f7e5df';
    const valBorder = !isAfter1066 ? '#3a5f32' : '#7f2424';

    return `
      <g class="solent-manor-node" data-manor-id="${m.id}" transform="translate(${m.x}, ${m.y})" style="cursor:pointer;">
        <rect x="${-pillW / 2 - 4}" y="-34" width="${pillW + 8}" height="78" fill="transparent" />
        <circle r="30" fill="transparent" />
        ${
          targetTapManorMode
            ? `<circle r="27" fill="rgba(229,188,91,0.16)" stroke="#e5bc5b" stroke-width="1.8" stroke-dasharray="4 3"/>`
            : isSelected
              ? `<circle r="25" fill="rgba(229,188,91,0.12)" stroke="#e5bc5b" stroke-width="2.4" stroke-dasharray="4 2.5"/>`
              : ''
        }
        <!-- Shield shadow -->
        <path d="M -14,-13 L 14,-13 L 14,-1 Q 14,12 0,19 Q -14,12 -14,-1 Z"
              transform="translate(0,1.6)" fill="rgba(12,18,28,0.45)" pointer-events="none"/>
        <!-- Outer antique gold rim -->
        <path d="M -15,-14 L 15,-14 L 15,-1 Q 15,13 0,20 Q -15,13 -15,-1 Z"
              fill="${fill}" stroke="#f4e0b0" stroke-width="2.1" />
        <path d="M -12.5,-11.5 L 12.5,-11.5 L 12.5,-1 Q 12.5,10 0,16.5 Q -12.5,10 -12.5,-1 Z"
              fill="none" stroke="rgba(15,23,42,0.4)" stroke-width="1" pointer-events="none"/>
        <text y="3.5" text-anchor="middle" font-family="Georgia, serif" font-size="12.5" font-weight="700" fill="${glyphCol}" pointer-events="none">${icon}</text>

        <!-- Serif dark-slate nameplate (clickable part of manor node!) -->
        <g transform="translate(0, 31)">
          <rect x="${-pillW / 2}" y="-9.5" width="${pillW}" height="18.5" rx="4" fill="#151921" fill-opacity="0.94" stroke="${isSelected ? '#e5bc5b' : '#b89450'}" stroke-width="${isSelected ? '1.6' : '1.1'}"/>
          <text y="3.5" text-anchor="middle" font-family="Georgia, serif" font-size="10.2" font-weight="700" fill="#f7eed8">${m.name}</text>
        </g>

        <!-- Parchment valuation pill -->
        <g transform="translate(0, -24)" pointer-events="none">
          <rect x="-24" y="-8.5" width="48" height="15" rx="3.5" fill="${valFill}" stroke="${valBorder}" stroke-width="1.2"/>
          <text y="2.8" text-anchor="middle" font-family="Georgia, serif" font-size="9.6" font-weight="700" fill="#1c1917">${valStr}</text>
        </g>
      </g>
    `;
  }

  const blindSpotNodes = [
    { id: 'bs_gosport', x: 576, y: 468, label: 'Empty Gosport Marsh', pillY: 32 },
    { id: 'bs_portsmouth', x: 742, y: 422, label: 'Unbuilt Portsmouth', pillY: 32 },
    { id: 'bs_chark', x: 424, y: 472, label: 'Unlisted Chark', pillY: 32 },
    { id: 'bs_portchester', x: 642, y: 244, label: 'Portchester (No Keep!)', pillY: -28 },
  ];

  const splitX = Math.round((xraySplitPct / 100) * 900);
  const clampedLabelX = Math.max(106, Math.min(794, splitX)) - splitX;
  const svgTouchAction = mode === 'xray' ? 'pan-y' : 'manipulation';

  const seaId = `solentSeaGrad-${svgUid}`;
  const land66Id = `sageLand1066-${svgUid}`;
  const land86Id = `vellumLand1086-${svgUid}`;
  const clipLId = `clipLeft1066-${svgUid}`;
  const clipRId = `clipRight1086-${svgUid}`;

  // Engraved neatline border degree ticks
  const borderTicks = [];
  for (let x = 60; x < 860; x += 60) {
    borderTicks.push(`<line x1="${x}" y1="6" x2="${x}" y2="12"/>`);
    borderTicks.push(`<line x1="${x}" y1="528" x2="${x}" y2="534"/>`);
  }
  for (let y = 60; y < 500; y += 60) {
    borderTicks.push(`<line x1="6" y1="${y}" x2="12" y2="${y}"/>`);
    borderTicks.push(`<line x1="888" y1="${y}" x2="894" y2="${y}"/>`);
  }

  function renderBathymetry() {
    return `
      <g fill="none" stroke-linejoin="round" pointer-events="none">
        <path d="${mainlandPath}" stroke="#add8f0" stroke-width="18" stroke-opacity="0.06"/>
        <path d="${mainlandPath}" stroke="#add8f0" stroke-width="10" stroke-opacity="0.11"/>
        <path d="${mainlandPath}" stroke="#d6eaf8" stroke-width="4.5" stroke-opacity="0.17"/>
        <path d="${portseaIslandPath}" stroke="#add8f0" stroke-width="14" stroke-opacity="0.07"/>
        <path d="${portseaIslandPath}" stroke="#d6eaf8" stroke-width="5" stroke-opacity="0.16"/>
        <path d="${haylingPath}" stroke="#add8f0" stroke-width="10" stroke-opacity="0.08"/>
        <path d="${wightPath}" stroke="#add8f0" stroke-width="14" stroke-opacity="0.07"/>
        <path d="${wightPath}" stroke="#d6eaf8" stroke-width="4.5" stroke-opacity="0.16"/>
      </g>
    `;
  }

  function renderLandFeatures(is1066) {
    const landFill = is1066 ? `url(#${land66Id})` : `url(#${land86Id})`;
    const islandFill = is1066 ? '#c8d3ae' : '#e4d2ae';
    const wightFill = is1066 ? '#bdc9a1' : '#d5be92';
    const coastStroke = is1066 ? '#3c5432' : '#5c3a1e';
    const riverStroke = is1066 ? '#2e638c' : '#386592';
    const riverBank = is1066 ? '#99ad87' : '#bfa87f';
    const ridgeStroke = is1066 ? '#4e6340' : '#7a5b38';
    const treeStroke = is1066 ? '#2d4728' : '#4a542d';
    const treeFill = is1066 ? '#5e7d47' : '#858f58';
    return `
      <path d="${mainlandPath}" fill="${landFill}" stroke="${coastStroke}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="${portseaIslandPath}" fill="${islandFill}" stroke="${coastStroke}" stroke-width="2.1" stroke-linejoin="round" stroke-dasharray="${!is1066 && rewound1086 && mode === 'swamp' ? '6 4' : 'none'}"/>
      <path d="${whaleIslandPath}" fill="${islandFill}" stroke="${coastStroke}" stroke-width="1.2"/>
      <path d="${haylingPath}" fill="${islandFill}" stroke="${coastStroke}" stroke-width="2" stroke-linejoin="round"/>
      <path d="${wightPath}" fill="${wightFill}" stroke="${coastStroke}" stroke-width="2.1" stroke-linejoin="round"/>

      <!-- Tapering rivers & estuary mouths -->
      <path d="${riverMeonOuter}" fill="none" stroke="${riverBank}" stroke-width="7.2" stroke-linecap="round" stroke-opacity="0.55"/>
      <path d="${riverMeonOuter}" fill="none" stroke="${riverStroke}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="${riverMeonEstuary}" fill="none" stroke="${riverStroke}" stroke-width="5.6" stroke-linecap="round"/>
      <path d="${riverWallingtonOuter}" fill="none" stroke="${riverBank}" stroke-width="6.2" stroke-linecap="round" stroke-opacity="0.55"/>
      <path d="${riverWallingtonOuter}" fill="none" stroke="${riverStroke}" stroke-width="3.1" stroke-linecap="round"/>

      <!-- Hachured Portsdown Chalk Ridge -->
      ${renderPortsdownHachures(ridgeStroke, ridgeStroke)}

      <!-- Woodcut Forest of Bere & Valley Groves -->
      ${woodcutClusters.map((c) => renderWoodcutTree(c.x, c.y, treeStroke, treeFill)).join('')}

      <!-- Coastal Salt-Marsh Reed Hatching -->
      ${renderMarshReeds(coastStroke)}
    `;
  }

  return `
    <svg viewBox="0 0 900 540" class="solent-gis-svg" style="width:100%;height:100%;display:block;touch-action:${svgTouchAction};user-select:none;">
      <defs>
        <linearGradient id="${seaId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#12273c"/>
          <stop offset="52%" stop-color="#17344d"/>
          <stop offset="100%" stop-color="#0d1e2f"/>
        </linearGradient>
        <linearGradient id="${land66Id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dde4cb"/>
          <stop offset="58%" stop-color="#cbd6b3"/>
          <stop offset="100%" stop-color="#b6c49a"/>
        </linearGradient>
        <linearGradient id="${land86Id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f4ead4"/>
          <stop offset="62%" stop-color="#e6d5b2"/>
          <stop offset="100%" stop-color="#d5be92"/>
        </linearGradient>
        <clipPath id="${clipLId}">
          <rect data-clip-role="left1066" x="0" y="0" width="${splitX}" height="540"/>
        </clipPath>
        <clipPath id="${clipRId}">
          <rect data-clip-role="right1086" x="${splitX}" y="0" width="${900 - splitX}" height="540"/>
        </clipPath>
      </defs>

      <!-- Maritime Slate-Navy Sea -->
      <rect width="900" height="540" fill="url(#${seaId})"/>

      <!-- Subtle Rhumb Lines Radiating from Compass Rose -->
      <g stroke="rgba(214,196,158,0.08)" stroke-width="0.9" fill="none" pointer-events="none">
        <line x1="58" y1="422" x2="900" y2="422"/>
        <line x1="58" y1="422" x2="58" y2="0"/>
        <line x1="58" y1="422" x2="500" y2="0"/>
        <line x1="58" y1="422" x2="900" y2="195"/>
        <line x1="58" y1="422" x2="360" y2="540"/>
        <line x1="58" y1="422" x2="0" y2="340"/>
      </g>

      <!-- Engraved Bathymetry / Coastal Contour Ripples -->
      ${renderBathymetry()}

      <!-- Subtle Engraved Open-Water Wavelets -->
      <g stroke="rgba(195,222,238,0.16)" stroke-width="1.15" fill="none" stroke-linecap="round" pointer-events="none">
        <path d="M 88,354 Q 108,348 128,354 T 168,354"/>
        <path d="M 278,482 Q 302,476 326,482 T 374,482"/>
        <path d="M 608,512 Q 634,506 660,512"/>
        <path d="M 818,396 Q 832,391 846,396"/>
      </g>

      ${
        mode === 'xray'
          ? `
        <g clip-path="url(#${clipLId})">
          ${renderLandFeatures(true)}
          ${manors.map((m) => renderManorShield(m, false)).join('')}
        </g>

        <g clip-path="url(#${clipRId})">
          ${renderLandFeatures(false)}
          ${manors.map((m) => renderManorShield(m, true)).join('')}
        </g>
      `
          : `
        ${renderLandFeatures(false)}
      `
      }

      <!-- Classic Archival Serif Waterway, Forest & Ridge Labels -->
      <g font-family="Georgia, serif" pointer-events="none">
        <text x="176" y="454" fill="#d3e6f2" font-size="13.5" font-style="italic" font-weight="700" letter-spacing="3" text-anchor="middle">THE SOLENT</text>
        <text x="192" y="521" fill="#46301b" font-size="10.2" font-style="italic" font-weight="700" letter-spacing="0.6" text-anchor="middle">Isle of Wight</text>
        <text x="68" y="302" fill="#c7deed" font-size="9.8" font-style="italic" transform="rotate(42 68 302)">Southampton Water</text>
        <text x="618" y="388" fill="#c7deed" font-size="9.5" font-style="italic" font-weight="700" text-anchor="middle">
          <tspan x="618" dy="0">Portsmouth</tspan>
          <tspan x="618" dy="11">Harbour</tspan>
        </text>
        <text x="530" y="294" fill="#b4d3e8" font-size="8.8" font-style="italic" transform="rotate(48 530 294)">Fareham Creek</text>
        <text x="831" y="392" fill="#b4d3e8" font-size="8.5" font-style="italic" text-anchor="middle" transform="rotate(-84 831 392)">Langstone Hbr.</text>
        <text x="319" y="198" fill="#23486b" font-size="9.6" font-style="italic" font-weight="700" transform="rotate(-71 319 198)">River Meon</text>
        <text x="556" y="128" fill="#23486b" font-size="9" font-style="italic" font-weight="700" transform="rotate(-72 556 128)">Wallington R.</text>
        <text x="716" y="142" fill="#5b3e1f" font-size="9.8" font-weight="700" letter-spacing="1.4" text-anchor="middle">PORTSDOWN CHALK RIDGE</text>
        <text x="668" y="72" fill="#415230" font-size="9.2" font-style="italic" font-weight="700" text-anchor="middle">Forest of Bere</text>
      </g>

      <!-- Compact Cartouche (shown in Stage 1 swamp mode so X-Ray era badges stay uncluttered) -->
      ${
        mode === 'swamp'
          ? `
        <g transform="translate(22, 22)" pointer-events="none">
          <rect x="0" y="0" width="218" height="46" rx="3" fill="#f7efe0" fill-opacity="0.93" stroke="#5c3a1e" stroke-width="1.6"/>
          <rect x="3.5" y="3.5" width="211" height="39" rx="2" fill="none" stroke="#b89450" stroke-width="0.9"/>
          <text x="109" y="20" text-anchor="middle" font-family="Georgia, serif" font-size="10.2" font-weight="700" fill="#2e1d0f" letter-spacing="0.8">THE SOLENT &amp; FAREHAM</text>
          <text x="109" y="34.5" text-anchor="middle" font-family="Georgia, serif" font-size="8.6" font-style="italic" fill="#6b4423">1086 Domesday Survey • Hundred Map</text>
        </g>
      `
          : ''
      }

      <!-- Engraved 8-Point Brass Compass Rose -->
      <g transform="translate(58, 422)" pointer-events="none">
        <circle r="24" fill="#0d1e2f" fill-opacity="0.84" stroke="#c59f56" stroke-width="1.5"/>
        <circle r="20.5" fill="none" stroke="#c59f56" stroke-width="0.6" stroke-opacity="0.65"/>
        <!-- Diagonal secondary points -->
        <polygon points="12,-12 3.5,-1.2 1.2,-3.5" fill="#9c8049"/>
        <polygon points="12,12 1.2,3.5 3.5,1.2" fill="#9c8049"/>
        <polygon points="-12,12 -3.5,1.2 -1.2,3.5" fill="#9c8049"/>
        <polygon points="-12,-12 -1.2,-3.5 -3.5,-1.2" fill="#9c8049"/>
        <!-- Cardinal main points -->
        <polygon points="0,-19 4,-3.5 0,-6" fill="#e5bc5b"/>
        <polygon points="0,-19 -4,-3.5 0,-6" fill="#9c752b"/>
        <polygon points="0,19 4,3.5 0,6" fill="#d9cbb0"/>
        <polygon points="0,19 -4,3.5 0,6" fill="#7c8a98"/>
        <polygon points="19,0 3.5,4 6,0" fill="#7c8a98"/>
        <polygon points="19,0 3.5,-4 6,0" fill="#d9cbb0"/>
        <polygon points="-19,0 -3.5,4 -6,0" fill="#7c8a98"/>
        <polygon points="-19,0 -3.5,-4 -6,0" fill="#d9cbb0"/>
        <circle r="2.2" fill="#e5bc5b"/>
        <text y="-28" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="700" fill="#e5bc5b">N</text>
      </g>

      <!-- Archival Scale Bar -->
      <g transform="translate(702, 504)" pointer-events="none">
        <rect x="-12" y="-12" width="180" height="27" rx="3" fill="#0d1e2f" fill-opacity="0.84" stroke="#c59f56" stroke-width="0.9"/>
        <rect x="0" y="2" width="38" height="5" fill="#f4e6c6" stroke="#c59f56" stroke-width="0.7"/>
        <rect x="38" y="2" width="38" height="5" fill="#4f371e" stroke="#c59f56" stroke-width="0.7"/>
        <rect x="76" y="2" width="38" height="5" fill="#f4e6c6" stroke="#c59f56" stroke-width="0.7"/>
        <rect x="114" y="2" width="38" height="5" fill="#4f371e" stroke="#c59f56" stroke-width="0.7"/>
        <g font-family="Georgia, serif" font-size="8.2" fill="#f4e6c6" text-anchor="middle">
          <text x="0" y="-2">0</text>
          <text x="76" y="-2">2</text>
          <text x="150" y="-2">4 mi</text>
        </g>
      </g>

      <!-- Optional Modern Towns Overlay (xray mode only, clean placement) -->
      ${
        showModernGhost && mode === 'xray'
          ? `
        <g pointer-events="none">
          <circle cx="584" cy="462" r="18" fill="rgba(229,188,91,0.16)" stroke="#f5d17a" stroke-width="1.8" stroke-dasharray="4 3"/>
          <rect x="526" y="482" width="116" height="17" rx="3" fill="#151921" fill-opacity="0.92" stroke="#f5d17a" stroke-width="0.9"/>
          <text x="584" y="493.5" text-anchor="middle" font-family="Georgia, serif" font-size="8.7" font-style="italic" fill="#fde9b8">Modern Gosport (12th c.)</text>

          <circle cx="732" cy="420" r="20" fill="rgba(229,188,91,0.16)" stroke="#f5d17a" stroke-width="1.8" stroke-dasharray="4 3"/>
          <rect x="666" y="381" width="132" height="17" rx="3" fill="#151921" fill-opacity="0.92" stroke="#f5d17a" stroke-width="0.9"/>
          <text x="732" y="392.5" text-anchor="middle" font-family="Georgia, serif" font-size="8.7" font-style="italic" fill="#fde9b8">Modern Portsmouth (1180)</text>

          <circle cx="422" cy="468" r="14" fill="rgba(229,188,91,0.14)" stroke="#f5d17a" stroke-width="1.6" stroke-dasharray="4 3"/>
          <rect x="366" y="485" width="112" height="17" rx="3" fill="#151921" fill-opacity="0.92" stroke="#f5d17a" stroke-width="0.9"/>
          <text x="422" y="496.5" text-anchor="middle" font-family="Georgia, serif" font-size="8.6" font-style="italic" fill="#fde9b8">Modern Lee / Chark</text>
        </g>
      `
          : ''
      }

      <!-- STAGE 1 ('swamp'): Refined Cartographic Wax/Brass Seals -->
      ${
        mode === 'swamp'
          ? pins
              .map((p) => {
                const isSel = selectedPinId === p.id;
                const isTested = testedPinIds && testedPinIds.has(p.id);
                const vanished = isTested && !p.existed1086;
                const survived = isTested && p.existed1086;
                const badgeFill = vanished
                  ? '#8c2d2d'
                  : survived
                    ? '#1e5c3a'
                    : isSel
                      ? '#a16c17'
                      : '#151921';
                const symbol = vanished ? '≈' : survived ? '⌂' : '✦';
                const labelText = isTested && p.domesdayName ? p.domesdayName : p.modernName;
                const pillW = Math.max(82, labelText.length * 6.9 + 22);
                const strokeCol = isSel ? '#e5bc5b' : isTested ? (survived ? '#9cc690' : '#df9a9a') : '#c59f56';
                return `
                  <g class="solent-home-pin" data-pin-id="${p.id}" transform="translate(${p.x}, ${p.y})" style="cursor:pointer;">
                    <circle r="30" fill="transparent" />
                    ${isSel ? `<circle r="24" fill="rgba(229,188,91,0.22)" stroke="#e5bc5b" stroke-width="2.2"/>` : ''}
                    <circle r="15.5" fill="rgba(12,18,28,0.42)" transform="translate(0,1.4)" pointer-events="none"/>
                    <circle r="15" fill="${badgeFill}" stroke="#f4e0b0" stroke-width="2.1"/>
                    <text y="5" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="700" fill="#fdf7e7" pointer-events="none">${symbol}</text>
                    <g transform="translate(0, 27)" pointer-events="none">
                      <rect x="${-pillW / 2}" y="-9" width="${pillW}" height="18" rx="4" fill="#151921" fill-opacity="0.93" stroke="${strokeCol}" stroke-width="1.2"/>
                      <text y="3.3" text-anchor="middle" font-family="Georgia, serif" font-size="9.6" font-weight="700" fill="#f7eed8">${isTested ? '✓ ' : ''}${labelText}</text>
                    </g>
                  </g>
                `;
              })
              .join('')
          : ''
      }

      <!-- STAGE 3 ('xray'): Antique Brass 1066 <-> 1086 Divider -->
      ${
        mode === 'xray'
          ? `
        <g id="solent-xray-divider" transform="translate(${splitX}, 0)" pointer-events="none">
          <line x1="0" y1="6" x2="0" y2="534" stroke="#e5bc5b" stroke-width="2.6" pointer-events="none"/>
          <g transform="translate(${clampedLabelX}, 0)" pointer-events="none">
            <rect x="-102" y="14" width="94" height="22" rx="4" fill="#1d462e" stroke="#e5bc5b" stroke-width="1.3"/>
            <text x="-55" y="28.5" text-anchor="middle" font-family="Georgia, serif" font-size="9.6" font-weight="700" fill="#eef4e6" letter-spacing="0.4">◄ 1066 SAXON</text>
            <rect x="8" y="14" width="98" height="22" rx="4" fill="#742020" stroke="#e5bc5b" stroke-width="1.3"/>
            <text x="57" y="28.5" text-anchor="middle" font-family="Georgia, serif" font-size="9.6" font-weight="700" fill="#f8ece8" letter-spacing="0.4">1086 NORMAN ►</text>
          </g>
          <g class="solent-xray-handle" style="cursor:ew-resize;pointer-events:all;">
            <circle cx="0" cy="496" r="30" fill="transparent"/>
            <circle cx="0" cy="496" r="19" fill="rgba(12,18,28,0.45)" transform="translate(0,1.5)" pointer-events="none"/>
            <circle cx="0" cy="496" r="18.5" fill="#d9aa43" stroke="#151921" stroke-width="2.4"/>
            <circle cx="0" cy="496" r="15" fill="none" stroke="#fdf2cc" stroke-width="0.9" pointer-events="none"/>
            <text x="0" y="500.5" text-anchor="middle" font-family="Georgia, serif" font-size="13.5" font-weight="700" fill="#151921" pointer-events="none">⇄</text>
          </g>
        </g>
      `
          : ''
      }

      <!-- STAGE 5 ('spyglass'): Legacy Spyglass Mode Support -->
      ${
        mode === 'spyglass'
          ? `
        ${manors
          .filter((m) => ['stubbington', 'fareham', 'titchfield'].includes(m.id))
          .map((m) => renderManorShield(m, true))
          .join('')}
        <g id="solent-spyglass-ring" transform="translate(${(spyglassPos.x / 100) * 900}, ${(spyglassPos.y / 100) * 540})" pointer-events="none">
          <circle r="34" fill="rgba(229,188,91,0.08)" stroke="#c59f56" stroke-width="3"/>
          <line x1="24" y1="24" x2="46" y2="46" stroke="#5c3a1e" stroke-width="6.5" stroke-linecap="round"/>
        </g>
        ${blindSpotNodes
          .map((bs) => {
            const found = foundBlindSpots.has(bs.id);
            const pillW = Math.max(122, bs.label.length * 6.8 + 18);
            return `
              <g class="solent-blindspot-node" data-bs-id="${bs.id}" transform="translate(${bs.x}, ${bs.y})" style="cursor:pointer;">
                <circle r="30" fill="transparent" />
                <circle r="18" fill="${found ? '#1e5c3a' : 'rgba(217,170,67,0.28)'}" stroke="${found ? '#9cc690' : '#e5bc5b'}" stroke-width="2.2" stroke-dasharray="${found ? 'none' : '4 3'}"/>
                <text y="4.5" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#fdf7e7" pointer-events="none">${found ? '✓' : '?'}</text>
                <g transform="translate(0, ${bs.pillY})" pointer-events="none">
                  <rect x="${-pillW / 2}" y="-9" width="${pillW}" height="18" rx="4" fill="#151921" fill-opacity="0.93" stroke="${found ? '#9cc690' : '#c59f56'}" stroke-width="1.1"/>
                  <text y="3.3" text-anchor="middle" font-family="Georgia, serif" font-size="9.4" font-weight="700" fill="#f7eed8">${bs.label}</text>
                </g>
              </g>
            `;
          })
          .join('')}
      `
          : ''
      }

      <!-- Double-Line Engraved Archival Neatline Border + Degree Ticks -->
      <g pointer-events="none">
        <rect x="6" y="6" width="888" height="528" fill="none" stroke="#c59f56" stroke-width="1.6"/>
        <rect x="11.5" y="11.5" width="877" height="517" fill="none" stroke="#c59f56" stroke-width="0.7" stroke-opacity="0.7"/>
        <g stroke="#c59f56" stroke-width="0.9" stroke-opacity="0.72">
          ${borderTicks.join('')}
        </g>
      </g>
    </svg>
  `;
}
