/**
 * scripts/components/ks2_units/ks2_kingdom_of_benin.cjs
 *
 * KS2-04: The Kingdom of Benin — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createBeninBundle({
  esc,
  loadWorldAtlas,
  rewindPolygonRingForD3,
  d3Geo,
  topojson,
}) {
  const BENIN_THEME = {
    primary: '#7c2d12',
    dark: '#1c1917',
    ink: '#0f172a',
    accent: '#15803d',
    tint: '#fff7ed',
    tintBorder: '#fdba74',
    surface: '#fafaf9',
    border: '#d6d3d1',
    muted: '#475569',
  };

  function buildBeninWestAfricaVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();

    const proj = d3Geo.geoMercator()
      .center([5.8, 7.1])
      .scale(1850)
      .translate([345, 138])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);
    const roundSvg = (d) => (d ? d.replace(/(\.\d)\d+/g, '$1') : '');

    const neighborNames = ['Benin', 'Togo', 'Ghana', 'Cameroon', 'Niger', 'Chad'];
    const neighborPaths = neighborNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');

    const nigeriaGeom = byName.get('Nigeria');
    const nigeriaPath = nigeriaGeom ? roundSvg(geoPath(topojson.feature(worldTopo, nigeriaGeom))) : '';

    const rainforestRing = rewindPolygonRingForD3([
      [2.8, 6.5],
      [3.5, 7.6],
      [5.5, 7.7],
      [7.4, 7.1],
      [8.2, 5.8],
      [7.5, 4.6],
      [6.0, 4.3],
      [4.5, 5.4],
      [2.8, 6.5],
    ]);
    const rainforestPath = roundSvg(geoPath({ type: 'Polygon', coordinates: [rainforestRing] }));

    const toLine = (coordsArr) =>
      coordsArr
        .map((c, idx) => {
          const [x, y] = proj(c);
          return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    // River Niger & Benue paths
    const nigerRiverPath = toLine([
      [3.6, 11.7],
      [4.7, 9.8],
      [5.9, 8.7],
      [6.74, 7.80],
      [6.6, 6.2],
      [6.1, 4.7],
    ]);
    const benueRiverPath = toLine([
      [11.8, 9.2],
      [9.4, 8.0],
      [6.74, 7.80],
    ]);

    // Northern Savanna Caravan Route & AD 1485 Atlantic Ship Route to Gwato
    const savannaRoutePath = toLine([
      [5.62, 6.34],
      [5.95, 7.9],
      [6.2, 9.4],
      [6.4, 10.6],
    ]);
    const gwatoSeaRoutePath = toLine([
      [2.4, 4.4],
      [4.2, 4.9],
      [5.1, 5.6],
      [5.32, 6.14],
    ]);

    const leftSites = [
      { name: 'Note: Modern Benin ≠ Old Benin', coords: [2.35, 7.20], lx: 214, ly: 56, boxW: 204, dot: '#64748b' },
      { name: 'Sacred City of Ife', coords: [4.55, 7.48], lx: 222, ly: 108, boxW: 134, dot: '#7c3aed' },
      { name: 'Gwato River Port (AD 1485)', coords: [5.32, 6.14], lx: 242, ly: 184, boxW: 186, dot: '#0369a1' },
      { name: 'Atlantic Trade Ships', coords: [3.2, 4.65], lx: 204, ly: 238, boxW: 152, dot: '#b91c1c' },
    ];

    const rightSites = [
      { name: 'Savanna Caravan Route', coords: [6.3, 10.3], rx: 452, ry: 52, boxW: 168, dot: '#b45309' },
      { name: 'River Niger & Benue', coords: [7.6, 7.9], rx: 452, ry: 98, boxW: 150, dot: '#0284c7' },
      { name: 'Edo / Benin City & Iya Walls', coords: [5.62, 6.34], rx: 452, ry: 158, boxW: 202, dot: '#7c2d12' },
      { name: 'Niger Delta Creeks', coords: [6.05, 4.85], rx: 452, ry: 214, boxW: 148, dot: '#15803d' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#44403c" stroke-width="1.35" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#7c2d12" stroke-width="1.1" />
          <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    const rightSvg = rightSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillY = s.ry - 11;
        return `
          <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#44403c" stroke-width="1.35" />
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#7c2d12" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of the historic Kingdom of Benin in modern southern Nigeria, showing Edo rainforest heartlands, Benin City, Ife, Gwato Port, and the River Niger">
        <defs>
          <clipPath id="beninNigeriaClip">
            <path d="${nigeriaPath}" />
          </clipPath>
        </defs>
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${neighborPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1" />
          <path d="${nigeriaPath}" fill="#fef3c7" stroke="#7c2d12" stroke-width="1.5" />
          <path d="${rainforestPath}" clip-path="url(#beninNigeriaClip)" fill="#bbf7d0" fill-opacity="0.72" stroke="#15803d" stroke-width="1.4" stroke-dasharray="5,3" />
          <path d="${nigerRiverPath}" fill="none" stroke="#0284c7" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${benueRiverPath}" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round" />
          <path d="${savannaRoutePath}" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="5,3" />
          <path d="${gwatoSeaRoutePath}" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5,3" />
        </g>
        <g>
          <text x="118" y="264" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Bight of Benin (Atlantic Ocean)</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  const BENIN_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Ogiso Earthworks & Towns',
      dates: 'c. AD 900–1180',
      color: '#15803d',
      image: '/units/ks2_kingdom_of_benin/assets/benin_red_earth_moat_iya.jpg',
      imagePos: 'center 50%',
      bullets: [
        { label: 'Rainforest', text: 'Edo farmers grew yams and oil palms across dense southern Nigerian forests.' },
        { label: 'Great Iya', text: 'Over 500 communities dug 16,000 km of steep red laterite walls and moats.' },
        { label: 'World Scale', text: 'Guinness Book noted four times more earthworks than Great Britain’s ditches.' },
      ],
    },
    {
      num: 2,
      title: '2. Oba Dynasty & Golden City',
      dates: 'c. AD 1180–1500',
      color: '#7c2d12',
      image: '/units/ks2_kingdom_of_benin/assets/benin_palace_oba_dignitaries_plaque.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Sacred Rule', text: 'Prince Oranmiyan from sacred Ife founded Benin’s new line of Oba kings.' },
        { label: 'Ewuare', text: 'Built wide avenues lit by tall palm-oil lamps and nine strongly guarded gates.' },
        { label: 'Guilds', text: 'Organised Igun Street metalworkers, ivory carvers, and leather artisans.' },
      ],
    },
    {
      num: 3,
      title: '3. Lost-Wax Art & Global Trade',
      dates: 'c. AD 1400–1850',
      color: '#b45309',
      image: '/units/ks2_kingdom_of_benin/assets/benin_portuguese_soldier_musket_plaque.jpg',
      imagePos: 'center 25%',
      bullets: [
        { label: 'Bronzes', text: 'Guild artists sculpted beeswax, packed red clay, and poured molten brass.' },
        { label: 'Queen Idia', text: 'First Iyoba Queen Mother advised Oba Esigie; carved in crisp white ivory.' },
        { label: 'Gwato Port', text: 'Traded pepper, ivory, and cloth for copper manillas and white cowries.' },
      ],
    },
    {
      num: 4,
      title: '4. 1897 Loot & Living Culture',
      dates: '1897–Present',
      color: '#991b1b',
      image: '/units/ks2_kingdom_of_benin/assets/modern_benin_city_national_museum_edo.jpg',
      imagePos: 'center 50%',
      bullets: [
        { label: 'Invasion', text: 'After an 1897 trade clash, British forces burned the palace and exiled the Oba.' },
        { label: 'Dispersal', text: 'Roughly 4,000 brass plaques and ivories were auctioned to global museums.' },
        { label: 'Restitution', text: 'Some museums now return bronzes while Oba Ewuare II leads Edo festivals.' },
      ],
    },
  ];

  const BENIN_PARTNER_CHECKS = [
    { q: 'What did digging 16,000 km of red-clay iya walls prove about Edo villages?', page: 'p. 2' },
    { q: 'How did Oba Ewuare the Great transform Benin City into a capital?', page: 'p. 5' },
    { q: 'Explain the three steps of lost-wax brass casting on Igun Street.', page: 'p. 7' },
    { q: 'Why did Queen Mother Idia earn her own ivory mask and high respect?', page: 'p. 9' },
    { q: 'Why did Dutch writer Olfert Dapper compare Benin’s palace to Haarlem and praise its streets?', page: 'p. 11' },
    { q: 'Why do people debate where looted 1897 Benin Bronzes belong today?', page: 'p. 13' },
  ];

  const BENIN_PICTURE_WORD_BANK = [
    {
      term: 'Edo',
      helper: 'Eh-doh',
      def: 'The people, language, and historic kingdom in today’s southern Nigeria.',
      image: '/units/ks2_kingdom_of_benin/assets/benin_terracotta_head_early.jpg',
      imgStyle: 'object-fit: contain; background: #292524;',
    },
    {
      term: 'Ogiso',
      helper: 'Oh-gee-soh',
      def: 'Benin’s earliest "kings of the sky" who guided early forest towns.',
      image: '/units/ks2_kingdom_of_benin/assets/benin_ceremonial_eben_swords.jpg',
      imgStyle: 'object-fit: contain; background: #44403c;',
    },
    {
      term: 'Laterite',
      helper: 'Lat-er-ite',
      def: 'Rich red rainforest clay packed solid into Benin’s huge ramparts.',
      image: '/units/ks2_kingdom_of_benin/assets/oil_palm_fruit_west_africa.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Oba',
      helper: 'Oh-bah',
      def: 'Sacred ruler of Benin from c. AD 1180, descended from Oranmiyan of Ife.',
      image: '/units/ks2_kingdom_of_benin/assets/ife_brass_royal_head_nigeria.jpg',
      imgStyle: 'object-fit: contain; background: #fef9c3;',
    },
    {
      term: 'Coral Beads',
      helper: 'Cor-al Beads',
      def: 'Bright red sea-coral collars & crowns worn exclusively by royal chiefs.',
      image: '/units/ks2_kingdom_of_benin/assets/benin_coral_bead_crown_collar.jpg',
      imgStyle: 'object-fit: contain; background: #b8b8ba;',
    },
    {
      term: 'Lost-Wax Casting',
      helper: 'Lost-Wax Cast-ing',
      def: 'Clever method replacing melted beeswax shapes with glowing liquid brass.',
      image: '/units/ks2_kingdom_of_benin/assets/benin_brass_commemorative_oba_head.jpg',
      imgStyle: 'object-fit: contain; background: #d6d3d1;',
    },
    {
      term: 'Iyoba',
      helper: 'Ee-yo-bah',
      def: 'Queen Mother title created by Oba Esigie to honour wise Queen Idia.',
      image: '/units/ks2_kingdom_of_benin/assets/queen_mother_idia_ivory_mask_bm.jpg',
      imgStyle: 'object-fit: contain; background: #d6d3d1;',
    },
    {
      term: 'Olokun',
      helper: 'Oh-loh-kun',
      def: 'God of the great sea and wealth, symbolised by riverbank mudfish.',
      image: '/units/ks2_kingdom_of_benin/assets/benin_oba_mudfish_legs_plaque.jpg',
      imgStyle: 'object-fit: contain; background: #a8a29e;',
    },
    {
      term: 'Manillas',
      helper: 'Ma-nil-las',
      def: 'Heavy horseshoe brass rings traded with Europe and melted down for art.',
      image: '/units/ks2_kingdom_of_benin/assets/west_african_brass_manillas_ring.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Cowrie Shells',
      helper: 'Cow-rie Shells',
      def: 'Glossy white sea shells strung together as everyday market money.',
      image: '/units/ks2_kingdom_of_benin/assets/monetaria_moneta_cowrie_shells.jpg',
      imgStyle: 'object-fit: contain; background: #e5e7eb;',
    },
    {
      term: 'Looting',
      helper: 'Loot-ing',
      def: 'Taking treasures by force during war, as happened in 1897 Benin City.',
      image: '/units/ks2_kingdom_of_benin/assets/british_officers_looted_benin_bronzes_1897.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Benin Bronzes',
      helper: 'Be-nin Bron-zes',
      def: 'Cast brass plaques, ivory masks & royal heads recording Benin’s story.',
      image: '/units/ks2_kingdom_of_benin/assets/horniman_cambridge_benin_bronzes_museum.jpg',
      imgStyle: 'object-fit: contain; background: #44403c;',
    },
  ];

  const BENIN_MILESTONES = [
    {
      date: 'c. AD 900–1180',
      title: 'Ogiso Rulers & 16,000 km Red-Earth Iya',
      pages: 'pp. 2–3',
      desc: 'Edo communities built farm clearings inside Nigeria’s rainforest and dug vast laterite earthwork boundaries while Anglo-Saxon England lived in timber halls.',
    },
    {
      date: 'c. AD 1180',
      title: 'Sacred Ife & Founding of the Oba Dynasty',
      pages: 'pp. 4–5',
      desc: 'Edo chiefs invited Prince Oranmiyan from Ife; his son Oba Eweka I began an unbroken royal line backed by master metalcasters.',
    },
    {
      date: 'c. AD 1440–1500',
      title: 'Oba Ewuare’s Golden Capital & Craft Guilds',
      pages: 'pp. 4–7',
      desc: 'Oba Ewuare rebuilt Benin City with nine guarded gates, wide lamp-lit avenues, royal craft guilds on Igun Street, and lost-wax brass plaques.',
    },
    {
      date: 'c. AD 1485–1668',
      title: 'Gwato Port, Brass Manillas & Wide Streets',
      pages: 'pp. 8–11',
      desc: 'Queen Mother Idia guided royal councils while Portuguese ships traded manillas and cowries at Gwato and Olfert Dapper praised Benin’s clean avenues.',
    },
    {
      date: 'February 1897',
      title: 'British Invasion, Exile & Looted Palace Art',
      pages: 'pp. 12–13',
      desc: 'British naval troops captured and burned Benin City, exiled Oba Ovonramwen to Calabar, and shipped nearly 4,000 royal bronzes and ivories to Europe.',
    },
    {
      date: '1914–Present',
      title: 'Living Edo Monarchy & Bronze Restitution',
      pages: 'pp. 12–13',
      desc: 'The palace restored its Igue heritage under Oba Ewuare II today as universities and museums debate and return looted works back to Nigeria.',
    },
  ];

  const BENIN_BIG_IDEAS = [
    {
      label: '1. History Written in Metal & Earth:',
      text: 'Benin did not write long paper books before 1897—instead, Igun Street brass plaques, carved ivory tusks, and 16,000 km of earthen iya walls preserved laws, battles, and kings for centuries.',
    },
    {
      label: '2. Power, Loot & Who Owns the Past:',
      text: 'When British troops auctioned Benin’s artworks in 1897, they scattered Edo heritage across world museums. Should museums return them home, share them on loan, or display them globally?',
    },
  ];

  return {
    unitId: 'ks2_kingdom_of_benin',
    unitConfig: {
      theme: BENIN_THEME,
      unitTitle: 'The Kingdom of Benin',
      unitHeaderTitle: 'Kingdom of Benin',
      unitSubtitle: 'Rainforest Walls, Royal Court & Bronzes • c. AD 900 – 1897',
      periodLabel: 'c. AD 900 – 1897',
      coverImagePosition: 'center 25%',
      lessonDateFallbacks: {},
      containImages: ['benin_coral_bead_crown_collar.jpg', 'ife_brass_royal_head_nigeria.jpg',
        'benin_brass_commemorative_oba_head.jpg',
        'benin_oba_mudfish_legs_plaque.jpg',
        'benin_portuguese_soldier_musket_plaque.jpg',
        'horniman_cambridge_benin_bronzes_museum.jpg',
        'west_african_brass_manillas_ring.jpg',
        'monetaria_moneta_cowrie_shells.jpg',
        'british_punitive_expedition_1897_troops.jpg',],
      containBgColors: {
        'ife_brass_royal_head_nigeria.jpg': '#f2f2b8',
        'benin_brass_commemorative_oba_head.jpg': '#d6d3d1',
        'benin_oba_mudfish_legs_plaque.jpg': '#a8a29e',
        'benin_portuguese_soldier_musket_plaque.jpg': '#78716c',
        'horniman_cambridge_benin_bronzes_museum.jpg': '#44403c',
        'west_african_brass_manillas_ring.jpg': '#ffffff',
        'monetaria_moneta_cowrie_shells.jpg': '#eaecee',
        'british_punitive_expedition_1897_troops.jpg': '#f5f5f4',
      },
      imagePositions: {
        'benin_red_earth_moat_iya.jpg': 'center 50%',
        'anglo_saxon_west_stow_contrast.jpg': 'center 52%',
        'benin_palace_oba_dignitaries_plaque.jpg': 'center 42%',
        'benin_coral_bead_crown_collar.jpg': 'center 46%',
        'beeswax_honeycomb_lost_wax.jpg': 'center 50%',
        'benin_carved_altar_ivory_tusk.jpg': 'center 42%',
        'benin_ancestral_altar_shrine_1891.jpg': 'center 46%',
        'west_african_yams_harvest.jpg': 'center 50%',
        'modern_benin_city_national_museum_edo.jpg': 'center 52%',
      },
      refStripPage14Label: 'Page 14: How Benin Changed',
      page14: {
        headLeft: 'The Big Picture • Earthworks to Restitution',
        headRight: 'How Benin Changed',
        title: 'How the Kingdom of Benin Changed',
        subtitle: 'Trace Benin’s journey from Ogiso rainforest earthworks and Igun Street bronzes to 1897 and today.',
        eras: BENIN_FOUR_ERAS,
        partnerChecks: BENIN_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each Kingdom of Benin word with its primary artefact or place, and clap the syllables aloud.',
        cards: BENIN_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Kingdom of Benin Timeline',
        title: 'Kingdom of Benin Timeline',
        subtitle: 'Six Turning Points From Ogiso Moats to Bronze Restitution',
        milestones: BENIN_MILESTONES,
        bigIdeas: BENIN_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'benin_west_africa_edo_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-benin-map">
          <div class="d3-map-svg-wrap">
            ${buildBeninWestAfricaVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-benin-rain"></span>Edo Rainforest Belt</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-benin-ng"></span>Modern Nigeria</span>
            <span class="d3-key-item"><span class="d3-key-line" style="border-top:2px dashed #b45309"></span>Savanna Trail</span>
            <span class="d3-key-item"><span class="d3-key-line" style="border-top:2px dashed #b91c1c"></span>Gwato Sea Route</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
    },
    extraCss: `
    .d3-swatch-benin-rain {
      background: #bbf7d0;
      border: 1.4px dashed #15803d;
    }
    .d3-swatch-benin-ng {
      background: #fef3c7;
      border: 1.2px solid #7c2d12;
    }
    .d3-key-line {
      display: inline-block;
      width: 5mm;
      height: 0;
      vertical-align: middle;
    }
    .unit-ks2_kingdom_of_benin #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_kingdom_of_benin #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_kingdom_of_benin #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_kingdom_of_benin .words-spot-strip {
      gap: 1.4mm;
      padding: 1.35mm 2mm;
    }
    .unit-ks2_kingdom_of_benin .words-spot-hdr {
      font-size: 8.2pt;
    }
    .unit-ks2_kingdom_of_benin .words-spot-ref {
      font-size: 7.5pt;
    }
    .unit-ks2_kingdom_of_benin .words-spot-list {
      gap: 0.9mm;
      font-size: 7.9pt;
    }
    .unit-ks2_kingdom_of_benin .spot-pill {
      padding: 0.65mm 1.3mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .story-p {
      font-size: 12.55pt;
      line-height: 1.47;
      margin-bottom: 1.6mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .recto-body {
      gap: 2.3mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .part-block {
      gap: 1.4mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .landscape-media .side-img-wrap {
      height: 52mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .portrait-media .side-img-wrap {
      height: 60mm;
    }
    .unit-ks2_kingdom_of_benin .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 51mm;
    }
    `,
  };
};
