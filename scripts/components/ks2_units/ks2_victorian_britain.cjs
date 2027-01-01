/**
 * scripts/components/ks2_units/ks2_victorian_britain.cjs
 *
 * KS2-05: Victorian Britain — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createVictorianBundle({
  esc,
  loadWorldAtlas,
  d3Geo,
  topojson,
}) {
  const VICTORIAN_THEME = {
    primary: '#312e81',
    dark: '#1e1b4b',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#eef2ff',
    tintBorder: '#a5b4fc',
    surface: '#f8fafc',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildVictorianBritainVectorMapSvg() {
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

    const toLine = (coordsArr) =>
      coordsArr
        .map((c, idx) => {
          const [x, y] = proj(c);
          return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    // Historic Victorian Mainline Railway Trunk Routes
    const gwrLine = toLine([
      [-0.12, 51.51], // London
      [-2.59, 51.45], // Bristol
      [-3.18, 51.75], // South Wales
    ]);
    const westCoastLine = toLine([
      [-0.12, 51.51],
      [-2.24, 53.48], // Manchester
      [-4.25, 55.86], // Glasgow
    ]);
    const eastCoastLine = toLine([
      [-0.12, 51.51],
      [-1.79, 53.83], // Bradford / Saltaire
      [-3.23, 57.04], // Balmoral
    ]);
    const southCoastLine = toLine([
      [-0.12, 51.51],
      [-1.27, 50.75], // Osborne House (Wight)
    ]);

    const leftSites = [
      { name: 'Glasgow (Iron Ships)', coords: [-4.25, 55.86], lx: 222, ly: 66, boxW: 158, dot: '#0369a1' },
      { name: 'Manchester ("Cottonopolis")', coords: [-2.24, 53.48], lx: 236, ly: 132, boxW: 204, dot: '#7c3aed' },
      { name: 'South Wales Coal Pits', coords: [-3.18, 51.75], lx: 224, ly: 194, boxW: 162, dot: '#1e293b' },
      { name: 'Bristol (Brunel & GWR)', coords: [-2.59, 51.45], lx: 232, ly: 244, boxW: 168, dot: '#c2410c' },
    ];

    const rightSites = [
      { name: 'Balmoral (Royal Train)', coords: [-3.23, 57.04], rx: 454, ry: 42, boxW: 168, dot: '#b91c1c' },
      { name: 'Saltaire & Yorkshire Mills', coords: [-1.79, 53.83], rx: 454, ry: 120, boxW: 184, dot: '#15803d' },
      { name: 'London (1851 Crystal Palace)', coords: [-0.12, 51.51], rx: 454, ry: 186, boxW: 212, dot: '#312e81' },
      { name: 'Osborne House (Wight)', coords: [-1.27, 50.75], rx: 454, ry: 244, boxW: 166, dot: '#b91c1c' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#312e81" stroke-width="1.35" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#312e81" stroke-width="1.1" />
          <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    const rightSvg = rightSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillY = s.ry - 11;
        return `
          <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#312e81" stroke-width="1.35" />
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#312e81" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Victorian Britain (1837–1901) showing main steam railway lines linking London, Bristol, South Wales, Manchester, Yorkshire, Glasgow, and Balmoral">
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${bgPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1" />
          <path d="${ukPath}" fill="#fef3c7" stroke="#312e81" stroke-width="1.5" />
          <path d="${gwrLine}" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5,3" />
          <path d="${westCoastLine}" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5,3" />
          <path d="${eastCoastLine}" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5,3" />
          <path d="${southCoastLine}" fill="none" stroke="#b91c1c" stroke-width="1.8" stroke-dasharray="4,3" />
        </g>
        <g>
          <text x="110" y="25" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">Atlantic Ocean</text>
          <text x="580" y="92" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">North Sea</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  const VICTORIAN_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Steam, Railways & Penny Post',
      dates: '1837–1860',
      color: '#312e81',
      image: '/units/ks2_victorian_britain/assets/brunel_clifton_suspension_bridge_bristol.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Rail Mania', text: 'Over 20,000 miles of iron track linked London, Bristol, Manchester & Scotland.' },
        { label: 'Brunel', text: 'Engineered Clifton Bridge, Box Tunnel, and huge iron steamships.' },
        { label: 'Penny Black', text: '1840 adhesive stamp carried letters anywhere in Britain for just 1d.' },
      ],
    },
    {
      num: 2,
      title: '2. Dark Mills, Mines & Reform',
      dates: '1834–1880',
      color: '#b45309',
      image: '/units/ks2_victorian_britain/assets/industrial_mill_chimneys_lancashire.jpg',
      imagePos: 'center 50%',
      bullets: [
        { label: 'Child Labour', text: 'Piecers, scavengers, trappers & hurriers risked injury in mills and pits.' },
        { label: 'Workhouses', text: 'Harsh barracks separated families over thin gruel and picking oakum.' },
        { label: 'Rescue', text: 'Lord Shaftesbury’s Acts, model Saltaire, and Dr Barnardo’s Ragged Schools.' },
      ],
    },
    {
      num: 3,
      title: '3. Free Classrooms & Inventions',
      dates: '1851–1901',
      color: '#0f766e',
      image: '/units/ks2_victorian_britain/assets/babbage_analytical_engine_science_museum.jpg',
      imagePos: 'center 48%',
      bullets: [
        { label: 'Schools Act', text: '1870 & 1880 laws put every child into Board Schools learning the Three Rs.' },
        { label: '1851 Glass', text: 'Six million visitors saw world inventions beneath Hyde Park’s Crystal Palace.' },
        { label: 'Pioneers', text: 'Telegraphs, electric bulbs, Ada Lovelace’s code & Mary Seacole’s care.' },
      ],
    },
    {
      num: 4,
      title: '4. Rich Streets, Seasides & 1901',
      dates: '1850–1901',
      color: '#7c2d12',
      image: '/units/ks2_victorian_britain/assets/queen_victoria_diamond_jubilee_1897_st_pauls.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Two Britains', text: 'Grand parlours stood streets away from crowded, smoky back-to-back courts.' },
        { label: 'Bank Holidays', text: '1871 holidays & cheap trains filled Blackpool & Margate piers and beaches.' },
        { label: '1901 Close', text: 'By Victoria’s Diamond Jubilee, bicycles, football & trams shaped modern life.' },
      ],
    },
  ];

  const VICTORIAN_PARTNER_CHECKS = [
    { q: 'Why did railways force Britain to adopt one single Greenwich Railway Time?', page: 'p. 3' },
    { q: 'Why were child trappers & piecers used in coal pits and cotton mills?', page: 'p. 5' },
    { q: 'How did Lord Shaftesbury and Dr Barnardo help rescue working children?', page: 'p. 7' },
    { q: 'What would shock a pupil today inside an 1880 Victorian Board School?', page: 'p. 9' },
    { q: 'Name three dazzling Victorian inventions unveiled between 1851 and 1900.', page: 'p. 11' },
    { q: 'How did Bank Holidays & trains change weekends for British families?', page: 'p. 13' },
  ];

  const VICTORIAN_PICTURE_WORD_BANK = [
    {
      term: 'Locomotive',
      helper: 'Lo-co-mo-tive',
      def: 'Steam engine pulling long heavy passenger and coal wagons on iron rails.',
      image: '/units/ks2_victorian_britain/assets/src_l1_a_stephenson_rocket_locomotive.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Penny Black',
      helper: 'Pen-ny Black',
      def: 'World’s first stick-on postage stamp, introduced in Britain in May 1840.',
      image: '/units/ks2_victorian_britain/assets/src_l1_b_penny_black_postage_stamp_1840.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Cottonopolis',
      helper: 'Cot-ton-op-o-lis',
      def: 'Nickname for booming Manchester with hundreds of smoking textile mills.',
      image: '/units/ks2_victorian_britain/assets/quarry_bank_cotton_mill_spinning_mule.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Hurrier',
      helper: 'Hur-ri-er',
      def: 'Child who pushed or dragged heavy coal tubs along pitch-dark mine tunnels.',
      image: '/units/ks2_victorian_britain/assets/src_l2_b_1842_mines_commission_hurrier_woodcut.jpg',
      imgStyle: 'object-fit: contain; background: #f2eac6;',
    },
    {
      term: 'Workhouse',
      helper: 'Work-house',
      def: 'Strict stone building where desperate poor people laboured for basic shelter.',
      image: '/units/ks2_victorian_britain/assets/southwell_workhouse_brick_wings.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Ragged School',
      helper: 'Rag-ged School',
      def: 'Free charity classrooms offering street children lessons, soup & shoes.',
      image: '/units/ks2_victorian_britain/assets/src_l3_c_ragged_school_engraving_london.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Board School',
      helper: 'Board School',
      def: 'Tall brick state primary school built after the 1870 Elementary Education Act.',
      image: '/units/ks2_victorian_britain/assets/london_board_school_building_1870s.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Three Rs',
      helper: 'Three Rs',
      def: 'Core Victorian lessons: Reading, wRiting (copied on slate) & aRithmetic.',
      image: '/units/ks2_victorian_britain/assets/src_l4_a_victorian_writing_slate_pencil.jpg',
      imgStyle: 'object-fit: contain; background: #c87b4a;',
    },
    {
      term: 'Crystal Palace',
      helper: 'Crys-tal Pal-ace',
      def: 'Giant glass-and-iron hall in Hyde Park housing the 1851 Great Exhibition.',
      image: '/units/ks2_victorian_britain/assets/opening_great_exhibition_1851_selous.jpg',
      imgStyle: 'object-fit: cover; object-position: center 42%;',
    },
    {
      term: 'Telegraph',
      helper: 'Tel-e-graph',
      def: 'Electric wires that tapped coded news between towns in mere seconds.',
      image: '/units/ks2_victorian_britain/assets/src_l5_c_cooke_wheatstone_electric_telegraph.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Bathing Machine',
      helper: 'Bath-ing Ma-chine',
      def: 'Horse-pulled wooden hut rolled into sea waves for modest changing.',
      image: '/units/ks2_victorian_britain/assets/victorian_seaside_bathing_machines_beach.jpg',
      imgStyle: 'object-fit: cover; object-position: center 52%;',
    },
    {
      term: 'Penny-Farthing',
      helper: 'Pen-ny-Far-thing',
      def: 'Tall high-wheel bicycle named after the big penny & tiny farthing coin.',
      image: '/units/ks2_victorian_britain/assets/src_l6_a_victorian_penny_farthing_bicycle.jpg',
      imgStyle: 'object-fit: contain; background: #e2e8f0;',
    },
  ];

  const VICTORIAN_MILESTONES = [
    {
      date: '1837–1840',
      title: 'Queen Victoria Crowned & First Penny Black',
      pages: 'pp. 2–3',
      desc: 'Eighteen-year-old Queen Victoria took the throne as Brunel laid Great Western rails and Rowland Hill launched Britain’s 1840 Penny Black postage stamp.',
    },
    {
      date: '1842–1847',
      title: '1842 Mines Act & Ten Hours Factory Reform',
      pages: 'pp. 4–7',
      desc: 'Lord Shaftesbury’s parliamentary reports exposed child trappers and piecers, banning under-tens underground and cutting harsh mill hours.',
    },
    {
      date: '1851',
      title: 'The Great Exhibition Inside Crystal Palace',
      pages: 'pp. 10–11',
      desc: 'Six million visitors walked beneath Hyde Park’s shimmering iron-and-glass hall as Britain showcased locomotives, telegraphs, and machinery.',
    },
    {
      date: '1866–1870',
      title: 'Barnardo’s Homes & Forster’s 1870 School Act',
      pages: 'pp. 6–9',
      desc: 'Dr Barnardo opened East London shelters while Parliament funded local School Boards—before 1880 made schooling compulsory up to age ten.',
    },
    {
      date: '1871–1890',
      title: 'Bank Holidays, Seaside Piers & Electric Light',
      pages: 'pp. 10–13',
      desc: 'Workers won statutory Bank Holidays for coastal train trips as Cragside lit up with hydroelectric bulbs and Ada Lovelace’s code inspired engineers.',
    },
    {
      date: '1897–1901',
      title: 'Diamond Jubilee & End of the Victorian Age',
      pages: 'pp. 12–13',
      desc: 'After 60 years on the throne, Queen Victoria’s 1897 Diamond Jubilee celebrated a transformed nation before her 63-year reign ended in 1901.',
    },
  ];

  const VICTORIAN_BIG_IDEAS = [
    {
      label: '1. Progress Side by Side With Poverty:',
      text: 'Britain became the richest industrial "Workshop of the World," yet wealth depended on hazardous child labour and crowded slums until brave journalists and MPs forced reform laws.',
    },
    {
      label: '2. Blueprint of Modern Everyday Life:',
      text: 'Primary schools for all, posted letters, Bank Holidays, seaside weekends, football leagues, and electric power all grew during Victoria’s 63-year reign.',
    },
  ];

  return {
    unitId: 'ks2_victorian_britain',
    unitConfig: {
      theme: VICTORIAN_THEME,
      unitTitle: 'Victorian Britain',
      unitHeaderTitle: 'Victorian Britain',
      unitSubtitle: 'Steam, Factories, Reform & Schools • 1837 – 1901',
      periodLabel: '1837 – 1901',
      coverImagePosition: 'center 52%',
      lessonDateFallbacks: {},
      containImages: [
        'quarry_bank_cotton_mill_spinning_mule.jpg',
      ],
      containBgColors: {
        'quarry_bank_cotton_mill_spinning_mule.jpg': '#ffffff',
      },
      imagePositions: {
        'queen_victoria_coronation_1838_hayter.jpg': 'center 42%',
        'brunel_clifton_suspension_bridge_bristol.jpg': 'center 48%',
        'industrial_mill_chimneys_lancashire.jpg': 'center 48%',
        'south_wales_pithead_colliery_winding_gear.jpg': 'center 46%',
        'southwell_workhouse_brick_wings.jpg': 'center 45%',
        'saltaire_model_village_yorkshire.jpg': 'center 48%',
        'ragged_school_museum_limehouse_london.jpg': 'center 50%',
        'london_board_school_building_1870s.jpg': 'center 48%',
        'victorian_wooden_school_desks_inkwells.jpg': 'center 50%',
        'victorian_children_drill_playground.jpg': 'center 46%',
        'opening_great_exhibition_1851_selous.jpg': 'center 44%',
        'cragside_northumberland_hydroelectric_house.jpg': 'center 48%',
        'babbage_analytical_engine_science_museum.jpg': 'center 50%',
        'birmingham_back_to_backs_courtyard.jpg': 'center 48%',
        'victorian_seaside_bathing_machines_beach.jpg': 'center 52%',
        'queen_victoria_diamond_jubilee_1897_st_pauls.jpg': 'center 42%',
      },
      refStripPage14Label: 'Page 14: How Britain Changed',
      page14: {
        headLeft: 'The Big Picture • 1837 to 1901',
        headRight: 'How Britain Changed',
        title: 'How Victorian Britain Changed',
        subtitle: 'Compare steam railways, dark mills and reform, free schools, and leisure by Queen Victoria’s 1901 legacy.',
        eras: VICTORIAN_FOUR_ERAS,
        partnerChecks: VICTORIAN_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each Victorian word with its real building, machine, or source, and clap the syllables aloud.',
        cards: VICTORIAN_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Victorian Britain Timeline',
        title: 'Victorian Britain Timeline',
        subtitle: 'Six Turning Points From Queen Victoria’s Coronation to 1901',
        milestones: VICTORIAN_MILESTONES,
        bigIdeas: VICTORIAN_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'victorian_britain_railways_industry_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-victorian-map">
          <div class="d3-map-svg-wrap">
            ${buildVictorianBritainVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-vic"></span>Britain (1837–1901)</span>
            <span class="d3-key-item"><span class="d3-key-line" style="border-top:2px dashed #b91c1c"></span>Steam Rail Trunk Lines</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#312e81"></span>Mills, Pits &amp; Palaces</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
    },
    extraCss: `
    .d3-swatch-vic {
      background: #fef3c7;
      border: 1.2px solid #312e81;
    }
    .unit-ks2_victorian_britain #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_victorian_britain #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_victorian_britain #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_victorian_britain .words-spot-strip {
      gap: 1.2mm;
      padding: 1.25mm 1.8mm;
    }
    .unit-ks2_victorian_britain .words-spot-hdr {
      font-size: 8pt;
    }
    .unit-ks2_victorian_britain .words-spot-ref {
      font-size: 7.3pt;
    }
    .unit-ks2_victorian_britain .words-spot-list {
      gap: 0.75mm;
      font-size: 7.45pt;
    }
    .unit-ks2_victorian_britain .spot-pill {
      padding: 0.55mm 1.05mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .story-p {
      font-size: 12.5pt;
      line-height: 1.45;
      margin-bottom: 1.4mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_victorian_britain .has-two-photos .recto-body {
      gap: 2.1mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .part-block {
      gap: 1.2mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .landscape-media .side-img-wrap {
      height: 49mm;
    }
    .unit-ks2_victorian_britain .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 49mm;
    }
    `,
  };
};
