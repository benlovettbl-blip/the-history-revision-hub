/**
 * scripts/components/ks2_units/ks2_maya_civilisation.cjs
 *
 * KS2-03: The Ancient Maya — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createMayaBundle({
  esc,
  loadWorldAtlas,
  rewindPolygonRingForD3,
  d3Geo,
  topojson,
}) {
  const MAYA_THEME = {
    primary: '#15803d',
    dark: '#14532d',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#f0fdf4',
    tintBorder: '#86efac',
    surface: '#fafaf9',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildMayaMesoamericaVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();

    const proj = d3Geo.geoMercator().center([-89.0, 17.7]).scale(1360).translate([340, 146]).clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);
    const roundSvg = (d) => (d ? d.replace(/(\.\d)\d+/g, '$1') : '');

    const countryNames = [
      'Mexico', 'Guatemala', 'Belize', 'Honduras', 'El Salvador',
      'Nicaragua', 'Costa Rica', 'Cuba', 'United States of America',
    ];
    const landPaths = countryNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');

    const heartlandRing = rewindPolygonRingForD3([
      [-92.9, 18.6],
      [-90.4, 21.1],
      [-87.1, 21.6],
      [-87.4, 19.3],
      [-88.2, 16.0],
      [-88.9, 14.3],
      [-90.4, 13.8],
      [-92.2, 14.5],
      [-92.9, 18.6],
    ]);
    const heartlandPath = roundSvg(geoPath({ type: 'Polygon', coordinates: [heartlandRing] }));

    const leftSites = [
      { name: 'Uxmal (Yucatán)', coords: [-89.77, 20.36], lx: 224, ly: 66, boxW: 126, dot: '#1d4ed8' },
      { name: 'Calakmul', coords: [-89.81, 18.10], lx: 224, ly: 104, boxW: 80, dot: '#15803d' },
      { name: 'Palenque (Pakal)', coords: [-92.05, 17.48], lx: 214, ly: 148, boxW: 128, dot: '#15803d' },
      { name: 'Highlands (Obsidian & Jade)', coords: [-90.53, 14.62], lx: 238, ly: 226, boxW: 204, dot: '#b45309' },
    ];

    const rightSites = [
      { name: 'Chichén Itzá (El Castillo)', coords: [-88.57, 20.68], rx: 452, ry: 52, boxW: 194, dot: '#1d4ed8' },
      { name: 'Tulum (Caribbean Coast)', coords: [-87.43, 20.21], rx: 452, ry: 90, boxW: 186, dot: '#1d4ed8' },
      { name: 'Tikal (Rainforest)', coords: [-89.62, 17.22], rx: 452, ry: 146, boxW: 138, dot: '#15803d' },
      { name: 'Copán (Glyph Stairway)', coords: [-89.14, 14.84], rx: 452, ry: 214, boxW: 176, dot: '#b45309' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#14532d" stroke-width="1.35" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#14532d" stroke-width="1.1" />
          <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    const rightSvg = rightSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillY = s.ry - 11;
        return `
          <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#14532d" stroke-width="1.35" />
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#14532d" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Mesoamerica showing the three Ancient Maya zones across Yucatán, the Central Rainforest, and the Southern Highlands">
        <defs>
          <clipPath id="mayaLandClip">
            <path d="${landPaths}" />
          </clipPath>
        </defs>
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${landPaths}" fill="#fef3c7" stroke="#78350f" stroke-width="1.2" />
          <g clip-path="url(#mayaLandClip)">
            <path d="${heartlandPath}" fill="#bbf7d0" fill-opacity="0.72" />
          </g>
          <path d="${heartlandPath}" fill="none" stroke="#15803d" stroke-width="2" stroke-dasharray="6,4" />
        </g>
        <g>
          <text x="164" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Gulf of Mexico</text>
          <text x="598" y="182" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Caribbean Sea</text>
          <text x="120" y="262" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Pacific Ocean</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  function renderMayaNumeralSvg(value) {
    const parts = [];
    if (value === 0) {
      parts.push(`<ellipse cx="32" cy="24" rx="18" ry="10" fill="#fef3c7" stroke="#92400e" stroke-width="2.2" />`);
      parts.push(`<line x1="15" y1="24" x2="49" y2="24" stroke="#92400e" stroke-width="1.6" />`);
      parts.push(`<line x1="25" y1="15" x2="25" y2="24" stroke="#92400e" stroke-width="1.5" />`);
      parts.push(`<line x1="32" y1="14" x2="32" y2="24" stroke="#92400e" stroke-width="1.5" />`);
      parts.push(`<line x1="39" y1="15" x2="39" y2="24" stroke="#92400e" stroke-width="1.5" />`);
    } else {
      const bars = Math.floor(value / 5);
      const dots = value % 5;
      const barBaseY = 40;
      for (let b = 0; b < bars; b++) {
        const y = barBaseY - b * 8;
        parts.push(`<rect x="13" y="${y}" width="38" height="5" rx="2.5" fill="#78350f" />`);
      }
      if (dots > 0) {
        const dotY = bars > 0 ? barBaseY - bars * 8 - 4 : 25;
        const startX = 32 - ((dots - 1) * 10.5) / 2;
        for (let d = 0; d < dots; d++) {
          const cx = startX + d * 10.5;
          parts.push(`<circle cx="${cx}" cy="${dotY}" r="3.6" fill="#15803d" />`);
        }
      }
    }
    return `<svg viewBox="0 0 64 48" width="54" height="38" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${parts.join('')}</svg>`;
  }

  function buildMayaNumberCalendarNativeHtml(captionText) {
    const sampleNums = [0, 1, 4, 5, 7, 10, 13, 19];
    const tilesHtml = sampleNums
      .map(
        (n) => `
        <div class="my-num-tile">
          <div class="my-num-val">${n}</div>
          ${renderMayaNumeralSvg(n)}
        </div>`
      )
      .join('\n');

    return `
      <figure class="native-graphic-card ng-maya-card">
        <div class="ng-banner ng-banner-maya">
          <span class="ng-banner-title">Maya Base-20 Maths &amp; Two Calendars</span>
          <span class="ng-banner-sub">Shell = 0 • Dot = 1 • Bar = 5</span>
        </div>
        <div class="my-body">
          <div class="my-tiles-row">
            ${tilesHtml}
          </div>
          <div class="my-info-grid">
            <div class="my-info-box my-box-zero">
              <div class="my-info-hdr">Inventing Zero &amp; Stacking 20s</div>
              <div class="my-info-txt">Maya scribes stacked numbers upward: 1 dot above 1 shell meant one 20 plus zero 1s (= 20), centuries before Europe used zero.</div>
            </div>
            <div class="my-info-box my-box-cal">
              <div class="my-info-hdr">Two Interlocking Cogwheel Calendars</div>
              <div class="my-info-txt">A 260-day sacred Tzolk’in calendar meshed with a 365-day solar Haab’ farming year—meeting on the same day every 52 years.</div>
            </div>
          </div>
        </div>
        <figcaption class="plate-caption">${esc(captionText)}</figcaption>
      </figure>`;
  }

  const MAYA_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Rainforest Villages & Water',
      dates: 'c. 2000 BC–AD 600',
      color: '#15803d',
      image: '/units/ks2_maya_civilisation/assets/tikal_temple_of_the_great_jaguar.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Three Zones', text: 'Highland jade & obsidian, central rainforests, northern limestone lowlands.' },
        { label: 'Water & Food', text: 'Deep cenotes, chultun reservoirs & Three Sisters maize-beans-squash.' },
        { label: 'Stone Builders', text: 'Limestone step-pyramids rose without metal ploughs or wheeled carts.' },
      ],
    },
    {
      num: 2,
      title: '2. Classic City-States & Kings',
      dates: 'c. AD 250–900',
      color: '#b45309',
      image: '/units/ks2_maya_civilisation/assets/bonampak_painted_court_murals.jpg',
      imagePos: 'center 40%',
      bullets: [
        { label: 'Rival States', text: '40+ city-states like Tikal, Calakmul & Palenque ruled by holy Ajaw kings.' },
        { label: 'Great Rulers', text: 'King Pakal built Palenque; queens like Lady Six Sky led royal courts.' },
        { label: 'Science', text: 'Scribes wrote 800+ glyphs on bark books & counted in base-20 with zero.' },
      ],
    },
    {
      num: 3,
      title: '3. Daily Life, Trade & Temples',
      dates: 'c. AD 600–1200',
      color: '#0f766e',
      image: '/images/upgraded/ks2-world/maya_l4_banner_chichen_itza_ball_court.jpg',
      imagePos: 'center 52%',
      bullets: [
        { label: 'Food & Money', text: 'Lime-soaked maize tortillas on metates; cacao beans bought market goods.' },
        { label: 'Ballcourts', text: 'Athletes bounced 4kg rubber balls off padded hips in sacred Pok-ta-Pok.' },
        { label: 'Equinox', text: '365-step El Castillo cast Kukulkan’s sunlit serpent every spring & autumn.' },
      ],
    },
    {
      num: 4,
      title: '4. Postclassic & Living Maya',
      dates: 'AD 900 – Today',
      color: '#1d4ed8',
      image: '/units/ks2_maya_civilisation/assets/guatemala_maya_backstrap_loom_weaver.jpg',
      imagePos: 'center 48%',
      bullets: [
        { label: 'AD 900 Shift', text: 'Drought, deforestation & wars emptied southern Tikal, Palenque & Copán.' },
        { label: 'North Boomed', text: 'Families moved to northern cenote towns & coastal Tulum for centuries.' },
        { label: 'Still Here', text: 'Over 7 million Maya people today speak 30+ languages & weave huipils.' },
      ],
    },
  ];

  const MAYA_PARTNER_CHECKS = [
    { q: 'How did northern Yucatán families fetch fresh water without rivers?', page: 'p. 3' },
    { q: 'What treasures were sealed inside King Pakal’s tomb at Palenque?', page: 'p. 4' },
    { q: 'Which three symbols did Maya scribes use to write any number?', page: 'p. 7' },
    { q: 'How did Maya merchants carry loads without horses or wheels?', page: 'p. 9' },
    { q: 'What happened on El Castillo’s northern steps at each equinox?', page: 'p. 11' },
    { q: 'What three linked causes explain why southern cities emptied?', page: 'p. 12' },
  ];

  const MAYA_PICTURE_WORD_BANK = [
    {
      term: 'Maize',
      helper: 'Lesson 1',
      isLessonTag: true,
      def: 'Sacred Mesoamerican corn grown alongside climbing beans & squash.',
      image: '/units/ks2_maya_civilisation/assets/colourful_mesoamerican_maize_cobs.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Obsidian',
      helper: 'Ob-sid-i-an',
      def: 'Volcanic black glass chipped into sharp cutting blades without metal.',
      image: '/units/ks2_maya_civilisation/assets/volcanic_obsidian_blades_display.jpg',
      cropRegion: { left: 170, top: 45, width: 520, height: 420 },
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Ajaw',
      helper: 'Ah-how',
      def: 'Classic Maya holy king or ruler, like Pakal wearing his jade mask.',
      image: '/units/ks2_maya_civilisation/assets/king_pakal_jade_funerary_mask.jpg',
      cropRegion: { left: 260, top: 20, width: 760, height: 840 },
      imgStyle: 'object-fit: cover; object-position: center 20%;',
    },
    {
      term: 'Jade',
      helper: 'Lesson 2',
      isLessonTag: true,
      def: 'Rare lustrous green stone treasured above gold for royal plaques.',
      image: '/units/ks2_maya_civilisation/assets/carved_green_jade_ajaw_plaque.jpg',
      imgStyle: 'object-fit: cover; object-position: center 20%;',
    },
    {
      term: 'Glyphs',
      helper: 'Lesson 3',
      isLessonTag: true,
      def: 'Over 800 carved word and sound signs recording Maya history.',
      image: '/units/ks2_maya_civilisation/assets/palenque_carved_maya_glyph_blocks.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Codices',
      helper: 'Co-di-ces',
      def: 'Accordion-folded fig-bark paper books painted with bright inks.',
      image: '/units/ks2_maya_civilisation/assets/dresden_codex_bark_paper_numbers.jpg',
      cropRegion: { left: 10, top: 1080, width: 900, height: 860 },
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'El Caracol',
      helper: 'El Ca-ra-col',
      def: 'Round stone observatory at Chichén Itzá tracking Venus & sunsets.',
      image: '/units/ks2_maya_civilisation/assets/el_caracol_observatory_chichen_itza.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Cacao',
      helper: 'Ca-cao',
      def: 'Roasted tropical seeds used for frothy chocolate drinks & coins.',
      image: '/units/ks2_maya_civilisation/assets/ripe_cacao_pods_and_beans.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Pok-ta-Pok',
      helper: 'Pok-tah-Pok',
      def: 'Sacred Maya ballgame where players bounced rubber balls off hips.',
      image: '/units/ks2_maya_civilisation/assets/chichen_itza_stone_ballcourt_ring.jpg',
      cropRegion: { left: 24, top: 82, width: 1012, height: 950 },
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Chaac',
      helper: 'Lesson 5',
      isLessonTag: true,
      def: 'Long-nosed Maya god of rain, thunder & vital maize harvests.',
      image: '/units/ks2_maya_civilisation/assets/palenque_terracotta_god_censer.jpg',
      imgStyle: 'object-fit: cover; object-position: center 48%;',
    },
    {
      term: 'Mesoamerica',
      helper: 'Me-so-a-me-ri-ca',
      def: 'Region from southern Mexico to El Salvador where Maya thrived.',
      image: '/images/upgraded/ks2-world/maya_l6_banner_lake_atitlan_maya_highlands.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Huipil',
      helper: 'Wee-peel',
      def: 'Bright Maya blouse hand-woven on backstrap looms today.',
      image: '/units/ks2_maya_civilisation/assets/chichicastenango_rainbow_maya_threads.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
  ];

  const MAYA_MILESTONES = [
    {
      date: 'c. 2000 BC–AD 600',
      title: 'Three Maya Zones, Cenotes & Maize',
      pages: 'pp. 2–3',
      desc: 'Villages linked volcanic obsidian highlands, rainforests, and Yucatán cenotes—growing Three Sisters crops and raising stone cities without wheels.',
    },
    {
      date: 'c. AD 250–900',
      title: 'Rival City-States, Pakal & Maya Queens',
      pages: 'pp. 4–5',
      desc: 'Over forty rival kingdoms including Tikal, Calakmul, and Palenque crowned holy Ajaw kings like Pakal alongside powerful queens like Lady Six Sky.',
    },
    {
      date: 'c. AD 300–900',
      title: 'Glyphs, Bark Books & Inventing Zero',
      pages: 'pp. 6–7',
      desc: 'Maya scribes carved 800+ glyphs, invented shell-dot-bar place-value zero independently, and linked 260-day and 365-day calendars from El Caracol.',
    },
    {
      date: 'c. AD 600–900',
      title: 'Metates, Cacao Coins & Pok-ta-Pok',
      pages: 'pp. 8–9',
      desc: 'Families ground lime-soaked maize on volcanic metates, used cacao beans for cash, walked goods as porters, and played sacred Pok-ta-Pok.',
    },
    {
      date: 'c. AD 600–1200',
      title: 'Popol Vuh, Chaac & El Castillo',
      pages: 'pp. 10–11',
      desc: 'Builders carved 365-step El Castillo for serpent god Kukulkan so sunlit equinox shadows glided down to meet the carved serpent head.',
    },
    {
      date: 'AD 900 – Today',
      title: 'Southern Exodus & 7 Million Living Maya',
      pages: 'pp. 12–13',
      desc: 'Drought, deforestation, and warfare emptied southern cities—yet northern coastal Tulum boomed and over seven million Maya people thrive today.',
    },
  ];

  const MAYA_BIG_IDEAS = [
    {
      label: '1. Clever Engineering Without Metal or Wheels:',
      text: 'Working with chipped obsidian blades, lime plaster, and human porters, Maya builders solved rainforest farming, stored monsoon rain, and invented place-value zero all on their own.',
    },
    {
      label: '2. Why the Maya Never Vanished:',
      text: 'When drought and war emptied southern cities like Tikal around AD 900, families moved north to Yucatán and coastal Tulum—and over seven million Maya people speak Mayan languages today.',
    },
  ];

  return {
    unitId: 'ks2_maya_civilisation',
    unitConfig: {
      theme: MAYA_THEME,
      unitTitle: 'The Ancient Maya',
      unitHeaderTitle: 'The Ancient Maya',
      unitSubtitle: 'Rainforest Cities, Maths & Living Heritage • c. 2000 BC–AD 1500',
      periodLabel: 'c. 2000 BC – AD 1500',
      coverImagePosition: 'center 24%',
      coverCaptionOverride:
        'The towering limestone step-pyramid of El Castillo (Temple of Kukulkan) at Chichén Itzá in northern Yucatán, Mexico.',
      lessonDateFallbacks: {
        6: 'AD 900 – Today',
      },
      containImages: ['maya_jade_royal_earflares.jpg'],
      containBgColors: {
        'maya_jade_royal_earflares.jpg': '#d8dce0',
        'palenque_four_storey_palace_tower.jpg': '#dbeafe',
        'calakmul_stela_and_jungle_pyramid.jpg': '#d6d3d1',
        'copan_hieroglyphic_stairway_stela.jpg': '#e7e5e4',
      },
      imagePositions: {
        'sacred_cenote_limestone_sinkhole.jpg': 'center 52%',
        'uxmal_pyramid_of_the_magician.jpg': 'center 35%',
        'palenque_temple_of_inscriptions.jpg': 'center 38%',
        'catherwood_copan_jungle_stela_1844.jpg': 'center 48%',
        'stone_metate_maize_grinding_troughs.jpg': 'center 58%',
        'copan_ballcourt_macaw_marker.jpg': 'center 36%',
        'kabah_codz_poop_chaac_rain_masks.jpg': 'center 48%',
        'chichen_itza_equinox_serpent_shadow.jpg': 'center 45%',
        'kukulkan_feathered_serpent_head.jpg': 'center 42%',
        'tikal_north_acropolis_limestone_ruins.jpg': 'center 42%',
        'tikal_temple_ii_great_plaza.jpg': 'center 42%',
        'tulum_cliffside_coastal_maya_temple.jpg': 'center 36%',
      },
      refStripPage14Label: 'Page 14: The Maya World',
      page14: {
        headLeft: 'The Big Picture • Cities to Living Heritage',
        headRight: 'The Maya World',
        title: 'How the Maya World Changed',
        subtitle: 'Compare rainforest farming, Classic kingdoms, calendar maths, and living Maya heritage.',
        eras: MAYA_FOUR_ERAS,
        partnerChecks: MAYA_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each key Ancient Maya word with its real artefact or place, and clap the syllables aloud.',
        cards: MAYA_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Ancient Maya Timeline',
        title: 'Ancient Maya Timeline',
        subtitle: 'Six Big Turning Points from Early Villages to Seven Million Living Maya',
        milestones: MAYA_MILESTONES,
        bigIdeas: MAYA_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'maya_mesoamerica_cities_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-maya-map">
          <div class="d3-map-svg-wrap">
            ${buildMayaMesoamericaVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-maya"></span>Maya Cultural Heartland</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-maya-low"></span>Yucatán Cenotes</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-maya-high"></span>Obsidian &amp; Jade Highlands</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'maya_number_calendar_system_ks2.png': (captionText) => buildMayaNumberCalendarNativeHtml(captionText),
    },
    extraCss: `
    .d3-swatch-maya {
      background: #bbf7d0;
      border: 1.4px dashed #15803d;
    }
    .d3-swatch-maya-low {
      background: #1d4ed8;
      border: 1.2px solid #1e3a8a;
    }
    .d3-swatch-maya-high {
      background: #b45309;
      border: 1.2px solid #78350f;
    }
    .unit-ks2_maya_civilisation #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_maya_civilisation #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_maya_civilisation #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .ng-banner-maya {
      background: linear-gradient(90deg, #14532d 0%, #15803d 58%, #b45309 100%);
    }
    .my-body {
      padding: 2mm 2.4mm;
      background: #f0fdf4;
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }
    .my-tiles-row {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 1.5mm;
    }
    .my-num-tile {
      background: #ffffff;
      border: 1.2px solid #86efac;
      border-radius: 5px;
      padding: 1mm 0.8mm 0.8mm 0.8mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4mm;
    }
    .my-num-val {
      background: #fef3c7;
      border: 1px solid #d97706;
      color: #78350f;
      font-size: 9.8pt;
      font-weight: 700;
      padding: 0.2mm 2mm;
      border-radius: 999px;
      line-height: 1.15;
    }
    .my-info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2mm;
    }
    .my-info-box {
      background: #ffffff;
      border: 1.2px solid #cbd5e1;
      border-left: 4px solid #15803d;
      border-radius: 5px;
      padding: 1.4mm 2mm;
    }
    .my-box-cal { border-left-color: #b45309; }
    .my-info-hdr {
      font-size: 9.8pt;
      font-weight: 700;
      color: #14532d;
      margin-bottom: 0.5mm;
      line-height: 1.2;
    }
    .my-box-cal .my-info-hdr { color: #92400e; }
    .my-info-txt {
      font-size: 9.6pt;
      line-height: 1.25;
      color: #1e293b;
    }
    .unit-ks2_maya_civilisation .words-spot-strip {
      gap: 1.5mm;
      padding: 1.35mm 2mm;
    }
    .unit-ks2_maya_civilisation .words-spot-hdr {
      font-size: 8.3pt;
    }
    .unit-ks2_maya_civilisation .words-spot-ref {
      font-size: 7.6pt;
    }
    .unit-ks2_maya_civilisation .words-spot-list {
      gap: 1mm;
      font-size: 8pt;
    }
    .unit-ks2_maya_civilisation .spot-pill {
      padding: 0.7mm 1.45mm;
    }
    .unit-ks2_maya_civilisation #page-6 .lead-img-wrap {
      height: 92mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .recto-body {
      gap: 2.6mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .part-block {
      gap: 1.6mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .landscape-media .side-img-wrap {
      height: 55mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .portrait-media .side-img-wrap {
      height: 75mm;
    }
    .unit-ks2_maya_civilisation #page-3 .story-p {
      font-size: 12.5pt;
      line-height: 1.45;
      margin-bottom: 1.6mm;
    }
    .unit-ks2_maya_civilisation #page-3 .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_maya_civilisation #page-3 .landscape-media .side-img-wrap {
      height: 48mm;
    }
    .unit-ks2_maya_civilisation #page-3 .showcase-tall .showcase-img-wrap {
      height: 50mm;
    }
    .unit-ks2_maya_civilisation .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 66mm;
    }
    `,
  };
};
