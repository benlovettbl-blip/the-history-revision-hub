/**
 * scripts/components/ks2_units/ks2_local_history_detective.cjs
 *
 * KS2-07: History on Our Doorstep (Local History Detective) — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createLocalHistoryBundle({
  esc,
  loadWorldAtlas,
  rewindPolygonRingForD3,
  d3Geo,
  topojson,
}) {
  const LOCAL_THEME = {
    primary: '#166534',
    dark: '#14532d',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#f0fdf4',
    tintBorder: '#86efac',
    surface: '#f8fafc',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildLocalHistoryVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();

    const proj = d3Geo.geoMercator()
      .center([-2.5, 53.95])
      .scale(1160)
      .translate([345, 134])
      .clipExtent([[-20, -20], [720, 298]]);
    const geoPath = d3Geo.geoPath(proj);
    const roundSvg = (d) => (d ? d.replace(/(\.\d)\d+/g, '$1') : '');

    const bgNames = ['Ireland', 'France'];
    const bgPaths = bgNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');

    const ukGeom = byName.get('United Kingdom');
    const ukPath = ukGeom ? roundSvg(geoPath(topojson.feature(worldTopo, ukGeom))) : '';

    const danelawRing = rewindPolygonRingForD3([
      [-1.7, 54.6],
      [-0.5, 54.5],
      [0.3, 53.5],
      [1.8, 52.5],
      [1.2, 51.9],
      [0.0, 51.6],
      [-1.3, 52.3],
      [-1.9, 53.3],
      [-1.7, 54.6],
    ]);
    const danelawPath = roundSvg(geoPath({ type: 'Polygon', coordinates: [danelawRing] }));

    const leftSites = [
      { name: 'Roman: -chester, -caster', coords: [-2.89, 53.19], lx: 244, ly: 102, boxW: 186, dot: '#b91c1c' },
      { name: 'Celtic: Aber-, Llan-, Avon', coords: [-4.08, 52.41], lx: 244, ly: 150, boxW: 192, dot: '#0f766e' },
      { name: 'Saxon: -ford, -bridge', coords: [-1.26, 51.75], lx: 244, ly: 196, boxW: 168, dot: '#1d4ed8' },
      { name: 'Saxon: -ley, -hurst', coords: [-0.90, 51.05], lx: 244, ly: 242, boxW: 160, dot: '#166534' },
    ];

    const rightSites = [
      { name: 'Norman: Castle-, Abbey-', coords: [-1.61, 54.97], rx: 450, ry: 82, boxW: 194, dot: '#1e293b' },
      { name: 'Viking Danelaw: -by, -thorpe', coords: [-0.61, 54.49], rx: 450, ry: 138, boxW: 212, dot: '#7c3aed' },
      { name: 'Saxon Farms: -ham, -ton', coords: [-1.15, 52.95], rx: 450, ry: 198, boxW: 188, dot: '#b45309' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#14532d" stroke-width="1.35" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#166534" stroke-width="1.1" />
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
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#166534" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Britain Place-Name Detective Map highlighting Celtic, Roman, Anglo-Saxon, Viking Danelaw, and Norman town endings">
        <defs>
          <clipPath id="localUkClip">
            <path d="${ukPath}" />
          </clipPath>
        </defs>
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${bgPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1" />
          <path d="${ukPath}" fill="#ecfdf5" stroke="#166534" stroke-width="1.5" />
          <path d="${danelawPath}" clip-path="url(#localUkClip)" fill="#ede9fe" fill-opacity="0.82" stroke="#7c3aed" stroke-width="1.3" stroke-dasharray="4,3" />
        </g>
        <g>
          <text x="122" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">Atlantic Ocean</text>
          <text x="580" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">North Sea</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  const LOCAL_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Names & Old Maps on Our Street',
      dates: 'AD 43–1936',
      color: '#166534',
      image: '/units/ks2_local_history_detective/assets/l1_p2_chester_roman_fortress_wall.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Place-Names', text: 'Split names to spot Celtic river roots, Roman -chester & Saxon -ton.' },
        { label: '1086 Book', text: 'Domesday surveyors listed local ploughs, watermills & woodland pigs.' },
        { label: 'Survey Clues', text: 'OS maps, carved wall benchmarks & hilltop trig pillars mapped Britain.' },
      ],
    },
    {
      num: 2,
      title: '2. Reading Buildings & Records',
      dates: '1485–1901',
      color: '#b45309',
      image: '/units/ks2_local_history_detective/assets/l2_p2_georgian_sash_terrace_bath.jpg',
      imagePos: 'center 45%',
      bullets: [
        { label: 'Facades', text: 'Spot Tudor timber jetties, Georgian sash windows & machine-cut brick.' },
        { label: 'Street Clues', text: 'Check royal postbox cyphers (VR/ER), datestones & faded ghost signs.' },
        { label: 'Written Clues', text: 'Census sheets, parish registers & school logbooks reveal local families.' },
      ],
    },
    {
      num: 3,
      title: '3. Local Work, Canals & Railways',
      dates: '1600–1965',
      color: '#0369a1',
      image: '/units/ks2_local_history_detective/assets/l4_p3_preserved_british_steam_station.jpg',
      imagePos: 'center 50%',
      bullets: [
        { label: 'Market Roads', text: 'Turnpike stone milestones measured coaches; market crosses sheltered stalls.' },
        { label: 'Water & Steam', text: 'Narrowboat locks, millraces & local branch railways changed town jobs.' },
        { label: 'Street Clues', text: 'Names like Tannery Row, Station Road & Mill Lane recall vanished trades.' },
      ],
    },
    {
      num: 4,
      title: '4. War Memorials & Living Heritage',
      dates: '1914–Present',
      color: '#7c2d12',
      image: '/units/ks2_local_history_detective/assets/l6_p2_traditional_british_high_street_shops.jpg',
      imagePos: 'center 50%',
      bullets: [
        { label: 'Remembrance', text: 'Every village stone war memorial & CWGC register traces real residents.' },
        { label: 'Oral History', text: 'Elders’ interviews recall 1971 Decimal Day shillings and old high streets.' },
        { label: 'Protection', text: 'Octavia Hill’s National Trust, Blue Plaques & trails guard local treasures.' },
      ],
    },
  ];

  const LOCAL_PARTNER_CHECKS = [
    { q: 'Split a town name with -chester, -by, or -ham to name its settlers.', page: 'p. 2' },
    { q: 'How can one red Royal Mail postbox help date a British street?', page: 'p. 5' },
    { q: 'Name two everyday facts historians find inside an 1881 Census sheet.', page: 'p. 6' },
    { q: 'Give two street-name clues that show how an old British town worked.', page: 'p. 9' },
    { q: 'Why do CWGC war headstones look equal for every rank and soldier?', page: 'p. 11' },
    { q: 'Why is recording oral history from grandparents urgent detective work?', page: 'p. 12' },
  ];

  const LOCAL_PICTURE_WORD_BANK = [
    {
      term: 'Domesday Book',
      helper: 'Domes-day Book',
      def: '1086 survey listing England’s villages, watermills, churches, and farms.',
      image: '/units/ks2_local_history_detective/assets/l1_src_c_domesday_book_place_names_folio.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Ordnance Survey',
      helper: 'Ord-nance Sur-vey',
      def: 'Britain’s detailed mapping agency begun in 1791 for national defence.',
      image: '/units/ks2_local_history_detective/assets/l1_src_a_ordnance_survey_19th_century_map.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Benchmark',
      helper: 'Bench-mark',
      def: 'Carved three-line broad arrow cut into stone walls to record height.',
      image: '/units/ks2_local_history_detective/assets/l1_src_b_os_carved_benchmark_stone_arrow.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Trig Pillar',
      helper: 'Trig Pil-lar',
      def: 'White concrete hilltop column used from 1936 to triangulate UK maps.',
      image: '/units/ks2_local_history_detective/assets/trig_pillar_closeup_uk.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Jetty',
      helper: 'Jet-ty',
      def: 'Overhanging oak upper storey built on Tudor timber-framed town houses.',
      image: '/units/ks2_local_history_detective/assets/l2_p1_tudor_timber_jetty_house.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Royal Cypher',
      helper: 'Roy-al Cy-pher',
      def: 'Monarch’s initials cast onto red postboxes, dating the box to their reign.',
      image: '/units/ks2_local_history_detective/assets/l2_src_a_victorian_vr_pillar_postbox.jpg',
      imgStyle: 'object-fit: contain; background: #e2e8f0;',
    },
    {
      term: 'Ghost Sign',
      helper: 'Ghost Sign',
      def: 'Faded vintage shop advert painted directly onto an old brick side wall.',
      image: '/units/ks2_local_history_detective/assets/l2_src_c_faded_brick_ghost_sign_uk.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Census',
      helper: 'Cen-sus',
      def: 'Household count taken every ten years listing ages, birthplaces & jobs.',
      image: '/units/ks2_local_history_detective/assets/l3_src_a_uk_census_household_schedule_page.jpg',
      imgStyle: 'object-fit: cover; object-position: center top;',
    },
    {
      term: 'Parish Register',
      helper: 'Par-ish Reg-is-ter',
      def: 'Church book recording baptisms, weddings & burials from 1538 onwards.',
      image: '/units/ks2_local_history_detective/assets/l3_src_b_parish_register_baptisms_marriages.jpg',
      imgStyle: 'object-fit: cover; object-position: left center;',
    },
    {
      term: 'Turnpike',
      helper: 'Turn-pike',
      def: 'Toll road lined with carved stone milestones telling stagecoach distances.',
      image: '/units/ks2_local_history_detective/assets/l4_src_a_turnpike_roadside_stone_milestone.jpg',
      imgStyle: 'object-fit: cover; object-position: center 50%;',
    },
    {
      term: 'Cenotaph',
      helper: 'Cen-o-taph',
      def: '"Empty tomb" war memorial honouring fallen neighbours whose graves lay overseas.',
      image: '/units/ks2_local_history_detective/assets/l5_src_a_village_war_memorial_carved_names.jpg',
      imgStyle: 'object-fit: contain; background: #f8fafc;',
    },
    {
      term: 'Blue Plaque',
      helper: 'Blue Plaque',
      def: 'Round ceramic wall sign marking where notable people once lived or worked.',
      image: '/units/ks2_local_history_detective/assets/l6_src_a_ceramic_blue_plaque_london.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
  ];

  const LOCAL_MILESTONES = [
    {
      date: 'AD 43–1086',
      title: 'Place-Name Layers & the 1086 Domesday Book',
      pages: 'pp. 2–3',
      desc: 'Celtic rivers, Roman forts (-chester), Saxon villages (-ton/-ham) and Viking Danelaw farms (-by) shaped British towns long before Domesday clerks visited.',
    },
    {
      date: '1485–1890',
      title: 'Tudor Timber, Georgian Stone & Postbox Clues',
      pages: 'pp. 4–5',
      desc: 'High streets stacked overhanging Tudor jetties beside symmetrical Georgian terraces, Victorian red-brick town halls, datestones, and VR postboxes.',
    },
    {
      date: '1538–1901',
      title: 'Parish Books, Decennial Censuses & Logbooks',
      pages: 'pp. 6–7',
      desc: 'From 1538 parish fonts to 1841 censuses and Victorian school logbooks, written local archives let pupils rebuild real families on their own street.',
    },
    {
      date: '1760–1965',
      title: 'Turnpikes, Canal Locks & Local Steam Stations',
      pages: 'pp. 8–9',
      desc: 'Turnpike milestones, waterwheels, canal locks, and branch-line railways transformed local farming villages into connected workshop towns.',
    },
    {
      date: '1914–1925',
      title: 'Village War Memorials & Sir Fabian Ware',
      pages: 'pp. 10–11',
      desc: 'Nearly every UK parish raised a stone War Memorial while Sir Fabian Ware’s War Graves Commission designed equal Portland stone headstones.',
    },
    {
      date: '1895–Present',
      title: 'Octavia Hill, Blue Plaques & Oral History',
      pages: 'pp. 12–13',
      desc: 'The National Trust, Blue Plaques, Listed Buildings, and modern audio oral histories help young detectives save doorstep stories for the future.',
    },
  ];

  const LOCAL_BIG_IDEAS = [
    {
      label: '1. Every Street Is a Primary Archive:',
      text: 'You do not need a grand castle to study British history—one walk past a town name, brick wall, postbox cypher, milestone, or parish church tells 2,000 years of change.',
    },
    {
      label: '2. Linking Local Clues to National Stories:',
      text: 'Checking Census sheets against War Memorials and Ordnance Survey maps shows how national moments like railways, Board Schools, and the World Wars touched ordinary families.',
    },
  ];

  return {
    unitId: 'ks2_local_history_detective',
    unitConfig: {
      theme: LOCAL_THEME,
      unitTitle: 'Local History Detective',
      unitHeaderTitle: 'Local History Detective',
      unitSubtitle: 'Place-Names, Buildings, Records & Trails • AD 43 – Present',
      periodLabel: 'AD 43 – Present',
      coverImagePosition: 'center 45%',
      lessonDateFallbacks: {},
      containImages: [],
      containBgColors: {},
      imagePositions: {
        'l1_p2_chester_roman_fortress_wall.jpg': 'center 42%',
        'l1_p3_os_trig_pillar_hilltop.jpg': 'center 48%',
        'l2_p1_tudor_timber_jetty_house.jpg': 'center 45%',
        'l2_p2_georgian_sash_terrace_bath.jpg': 'center 46%',
        'l2_p3_victorian_red_brick_town_hall.jpg': 'center 42%',
        'l3_p1_victorian_terraced_street_houses.jpg': 'center 42%',
        'l3_p2_parish_church_font_interior.jpg': 'center 40%',
        'l3_p3_victorian_schoolroom_desks_slates.jpg': 'center 48%',
        'l4_p1_historic_market_cross_hall.jpg': 'center 45%',
        'l4_p2_textile_watermill_wheel_britain.jpg': 'center 45%',
        'l4_p3_preserved_british_steam_station.jpg': 'center 48%',
        'l5_p1_poppy_wreaths_cenotaph_remembrance.jpg': 'center 42%',
        'l5_p2_cwgc_cemetery_portland_headstones.jpg': 'center 52%',
        'l5_p3_ww1_british_war_victory_medals.jpg': '15% 48%',
        'l6_p1_british_pre_decimal_coins_shilling.jpg': 'center 50%',
        'l6_p2_traditional_british_high_street_shops.jpg': 'center 50%',
        'l6_p3_local_heritage_trail_information_board.jpg': 'center 46%',
      },
      refStripPage14Label: 'Page 14: Doorstep Detective Clues',
      page14: {
        headLeft: 'The Big Picture • Four Clues Layers',
        headRight: 'Four Layers of Local Clues',
        title: 'Four Layers of Local Clues',
        subtitle: 'Put together place-names, High Street buildings, written archives, and heritage trails on your own street.',
        eras: LOCAL_FOUR_ERAS,
        partnerChecks: LOCAL_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each Local History word with its real signpost, record, or monument, and clap the syllables aloud.',
        cards: LOCAL_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Local History Timeline',
        title: 'Doorstep History Timeline',
        subtitle: 'Six Turning Points From Place-Names to Heritage Trails',
        milestones: LOCAL_MILESTONES,
        bigIdeas: LOCAL_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'local_history_place_names_detective_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-local-map">
          <div class="d3-map-svg-wrap">
            ${buildLocalHistoryVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-local"></span>Britain’s Place-Name Mix</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-danelaw"></span>Viking Danelaw (-by / -thorpe)</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#166534"></span>Example Settlement Roots</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
    },
    extraCss: `
    .d3-swatch-local {
      background: #ecfdf5;
      border: 1.2px solid #166534;
    }
    .d3-swatch-danelaw {
      background: #ede9fe;
      border: 1.3px dashed #7c3aed;
    }
    .unit-ks2_local_history_detective #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_local_history_detective #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_local_history_detective #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_local_history_detective .words-spot-strip {
      gap: 1.35mm;
      padding: 1.3mm 1.9mm;
    }
    .unit-ks2_local_history_detective .words-spot-hdr {
      font-size: 8.2pt;
    }
    .unit-ks2_local_history_detective .words-spot-ref {
      font-size: 7.5pt;
    }
    .unit-ks2_local_history_detective .words-spot-list {
      gap: 0.85mm;
      font-size: 7.85pt;
    }
    .unit-ks2_local_history_detective .spot-pill {
      padding: 0.65mm 1.25mm;
    }
    `,
  };
};
