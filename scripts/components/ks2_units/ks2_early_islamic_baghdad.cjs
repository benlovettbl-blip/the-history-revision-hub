/**
 * scripts/components/ks2_units/ks2_early_islamic_baghdad.cjs
 *
 * KS2-02: Early Islamic Baghdad — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createBaghdadBundle({
  esc,
  loadWorldAtlas,
  d3Geo,
  topojson,
}) {
  const BAGHDAD_THEME = {
    primary: '#065f46',
    dark: '#0f172a',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#ecfdf5',
    tintBorder: '#6ee7b7',
    surface: '#fafaf9',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildBaghdadSilkRoadVectorMapSvg() {
    // Continental Silk Road (UK to China) uses Natural Earth 110m so Web HTML stays << 300 KB
    const worldTopo = require('world-atlas/countries-110m.json');
    const byName = new Map();
    for (const g of worldTopo.objects.countries.geometries) {
      if (g.properties && g.properties.name) byName.set(g.properties.name, g);
    }

    const proj = d3Geo.geoMercator().center([36.0, 34.0]).scale(315).translate([355, 174]).clipExtent([[-20, -20], [720, 368]]);
    const geoPath = d3Geo.geoPath(proj);
    const roundSvg = (d) => (d ? d.replace(/(\.\d)\d+/g, '$1') : '');

    const bgNames = [
      'United Kingdom', 'Ireland', 'France', 'Germany', 'Poland', 'Italy', 'Greece', 'Turkey',
      'Ukraine', 'Russia', 'Norway', 'Sweden', 'Denmark', 'Finland', 'Austria', 'Hungary',
      'Romania', 'Bulgaria', 'Belarus', 'Kazakhstan', 'India', 'Pakistan', 'China',
      'Sudan', 'Ethiopia', 'Somalia', 'Mauritania', 'Mali', 'Niger', 'Chad', 'Georgia',
      'Armenia', 'Azerbaijan', 'Kyrgyzstan', 'Tajikistan', 'Switzerland', 'Netherlands', 'Belgium',
    ];
    const bgPaths = bgNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');

    const caliphateNames = [
      'Iraq', 'Iran', 'Syria', 'Jordan', 'Saudi Arabia', 'Egypt', 'Libya', 'Tunisia',
      'Algeria', 'Morocco', 'Spain', 'Portugal', 'Uzbekistan', 'Turkmenistan',
      'Afghanistan', 'Israel', 'Palestine', 'Lebanon', 'Yemen', 'Oman', 'United Arab Emirates',
      'Kuwait', 'Qatar',
    ];
    const caliphatePaths = caliphateNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => roundSvg(geoPath(topojson.feature(worldTopo, g))))
      .filter(Boolean)
      .join(' ');

    const toLine = (coordsArr) =>
      coordsArr
        .map((c, idx) => {
          const [x, y] = proj(c);
          return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    // Overland Silk Road (Baghdad -> Samarkand -> Tang China border)
    const silkRoadPath = toLine([
      [44.36, 33.31],
      [51.4, 35.7],
      [59.5, 36.3],
      [66.96, 39.65],
      [79.0, 41.0],
    ]);

    // Indian Ocean Maritime Dhow Route (Baghdad -> Basra -> Persian Gulf -> India)
    const dhowRoutePath = toLine([
      [44.36, 33.31],
      [47.78, 30.51],
      [54.0, 26.2],
      [62.0, 23.0],
      [72.8, 19.5],
    ]);

    // Northern River Silver Dirham Trail (Baghdad -> Caspian/Volga -> Viking Jorvik)
    const vikingTrailPath = toLine([
      [44.36, 33.31],
      [48.0, 40.5],
      [44.5, 48.7],
      [31.0, 56.5],
      [18.0, 59.3],
      [-1.08, 53.96],
    ]);

    // Carefully spaced site pins & pills (>= 13px font size, 0 overlaps, 0 edge clips)
    const sites = [
      { name: 'Jorvik (Britain)', coords: [-1.08, 53.96], bx: 184, by: 28, boxW: 124, align: 'start', dot: '#7c3aed' },
      { name: 'Córdoba (Al-Andalus)', coords: [-4.78, 37.88], bx: 162, by: 126, boxW: 158, align: 'start', dot: '#065f46' },
      { name: 'Cairo', coords: [31.24, 30.04], bx: 298, by: 218, boxW: 54, align: 'end', dot: '#065f46' },
      { name: 'Damascus', coords: [36.29, 33.51], bx: 320, by: 156, boxW: 84, align: 'end', dot: '#065f46' },
      { name: 'Mecca & Medina', coords: [39.82, 21.42], bx: 344, by: 264, boxW: 128, align: 'end', dot: '#065f46' },
      { name: 'Baghdad (AD 762)', coords: [44.36, 33.31], bx: 452, by: 162, boxW: 132, align: 'start', dot: '#dc2626' },
      { name: 'Basra Port', coords: [47.78, 30.51], bx: 472, by: 202, boxW: 88, align: 'start', dot: '#1d4ed8' },
      { name: 'Samarkand (Paper)', coords: [66.96, 39.65], bx: 494, by: 126, boxW: 146, align: 'end', dot: '#dc2626' },
      { name: 'India (0–9 & Spices)', coords: [72.8, 19.5], bx: 534, by: 256, boxW: 146, align: 'end', dot: '#1d4ed8' },
    ];

    const sitesSvg = sites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.align === 'start' ? s.bx : s.bx - s.boxW;
        const pillY = s.by - 11;
        const textX = s.align === 'start' ? s.bx + 6 : s.bx - 6;
        return `
          <line x1="${s.bx}" y1="${s.by}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#0f172a" stroke-width="1.3" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#065f46" stroke-width="1.1" />
          <text x="${textX}" y="${s.by + 4}" text-anchor="${s.align}" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 306" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of the Early Islamic World and Silk Roads linking Baghdad to Córdoba, Cairo, Samarkand, India, and Viking Jorvik">
        <rect x="0" y="0" width="700" height="306" fill="#dbeafe" />
        <g>
          <path d="${bgPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.95" />
          <path d="${caliphatePaths}" fill="#bbf7d0" stroke="#065f46" stroke-width="1.2" />
          <path d="${silkRoadPath}" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6,4" stroke-linecap="round" />
          <path d="${dhowRoutePath}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6,4" stroke-linecap="round" />
          <path d="${vikingTrailPath}" fill="none" stroke="#7c3aed" stroke-width="2.3" stroke-dasharray="5,4" stroke-linecap="round" />
        </g>

        <!-- Inset: Circular Round City Plan (Top Right) -->
        <g>
          <rect x="530" y="10" width="160" height="102" rx="7" fill="#ffffff" fill-opacity="0.96" stroke="#065f46" stroke-width="1.3" />
          <text x="610" y="27" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#065f46">Round City Plan</text>
          <circle cx="610" cy="64" r="28" fill="#fef3c7" stroke="#92400e" stroke-width="2.6" />
          <circle cx="610" cy="64" r="19" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3,2" />
          <line x1="578" y1="64" x2="642" y2="64" stroke="#92400e" stroke-width="1.5" />
          <line x1="610" y1="32" x2="610" y2="96" stroke="#92400e" stroke-width="1.5" />
          <circle cx="610" cy="64" r="9" fill="#065f46" stroke="#ffffff" stroke-width="1.3" />
          <text x="610" y="106" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#92400e">4 Iron Gates</text>
        </g>

        <g>
          ${sitesSvg}
        </g>
      </svg>`;
  }

  function buildHouseOfWisdomNativeHtml(captionText) {
    const cards = [
      {
        num: '1',
        cls: 'bg-card-books',
        title: 'Paper & Book Translation',
        body: 'Cheap Samarkand cotton paper filled 100+ bookshops. Scholars like Hunayn ibn Ishaq translated Greek, Persian & Indian books into Arabic.',
      },
      {
        num: '2',
        cls: 'bg-card-maths',
        title: 'Zero (0–9) & Algebra',
        body: 'Al-Khwarizmi championed Hindu-Arabic numbers with zero (sifr). His work gave English the words "algebra" and computer "algorithm".',
      },
      {
        num: '3',
        cls: 'bg-card-stars',
        title: 'Astrolabes & Human Sight',
        body: 'Mariam al-Asturlabi crafted brass star-finders, while Ibn al-Haytham’s dark camera obscura proved light enters human eyes.',
      },
      {
        num: '4',
        cls: 'bg-card-med',
        title: 'Free Bimaristans & Surgery',
        body: 'Free hospitals treated everyone. Al-Razi told measles from smallpox; al-Zahrawi drew 200 surgical tools and dissolving catgut stitches.',
      },
    ];
    const cardsHtml = cards
      .map(
        (c) => `
        <div class="bg-how-card ${c.cls}">
          <div class="bg-how-hdr"><span class="bg-how-num">${c.num}</span> ${esc(c.title)}</div>
          <div class="bg-how-body">${esc(c.body)}</div>
        </div>`
      )
      .join('\n');

    return `
      <figure class="native-graphic-card ng-baghdad-card">
        <div class="ng-banner ng-banner-baghdad">
          <span class="ng-banner-title">Inside Baghdad’s House of Wisdom</span>
          <span class="ng-banner-sub">Four Golden Age Breakthroughs</span>
        </div>
        <div class="bg-how-grid">
          ${cardsHtml}
        </div>
        <figcaption class="plate-caption">${esc(captionText)}</figcaption>
      </figure>`;
  }

  const BAGHDAD_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Founding the Round City',
      dates: 'AD 750–900',
      color: '#065f46',
      image: '/images/upgraded/ks2-world/baghdad_l1_banner_samarra_malwiya_minaret.jpg',
      imagePos: 'center 35%',
      bullets: [
        { label: 'River Site', text: 'Caliph al-Mansur built circular Madinat al-Salam on the Tigris in AD 762.' },
        { label: 'Four Gates', text: '100,000 builders raised double mud-brick walls, moat & Palace.' },
        { label: 'Scale', text: 'Nearly 1 million people vs 5,000–10,000 in Anglo-Saxon London.' },
      ],
    },
    {
      num: 2,
      title: '2. Paper & House of Wisdom',
      dates: 'c. AD 800–1000',
      color: '#0f766e',
      image: '/images/upgraded/ks2-world/baghdad_l2_banner_mustansiriya_madrasah.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Paper', text: 'Samarkand rag-paper mills replaced costly European cattle parchment.' },
        { label: 'Scholars', text: 'Muslim, Christian & Jewish thinkers translated world science to Arabic.' },
        { label: 'Patrons', text: 'Fatima al-Fihri founded al-Qarawiyyin; Queen Zubayda dug pilgrim wells.' },
      ],
    },
    {
      num: 3,
      title: '3. Science, Silk Roads & Homes',
      dates: 'c. AD 820–1050',
      color: '#b45309',
      image: '/images/upgraded/ks2-world/baghdad_l4_banner_desert_camel_caravan.jpg',
      imagePos: 'center 52%',
      bullets: [
        { label: 'Discoveries', text: 'Algebra, 0–9 zero, astrolabes, light proofs & free bimaristan wards.' },
        { label: 'World Trade', text: 'Camel caravanserais, dhow ships, paper sakk cheques & Jorvik dirhams.' },
        { label: 'Daily Life', text: 'Badgir windcatchers, hammams, citrus orchards, tiles & shatranj chess.' },
      ],
    },
    {
      num: 4,
      title: '4. 1258 Siege & Living Legacy',
      dates: 'AD 1258 & Beyond',
      color: '#7c2d12',
      image: '/images/upgraded/ks2-world/baghdad_l6_banner_cordoba_bridge_mezquita.jpg',
      imagePos: 'center 55%',
      bullets: [
        { label: 'The Fall', text: 'Hulagu Khan’s Mongol army & trebuchets stormed Baghdad in Feb 1258.' },
        { label: 'Rescued Books', text: 'Cairo, Damascus, Córdoba & Toledo kept copies that sparked Renaissance.' },
        { label: 'Today', text: 'Zero, algebra, algorithm, sugar, sofa, lemon & cotton live in English.' },
      ],
    },
  ];

  const BAGHDAD_PARTNER_CHECKS = [
    { q: 'Why did al-Mansur pick the River Tigris for his Round City?', page: 'p. 2' },
    { q: 'How did Samarkand rag paper help the House of Wisdom grow?', page: 'p. 4' },
    { q: 'What did Ibn al-Haytham prove using a dark camera obscura?', page: 'p. 7' },
    { q: 'What proves Baghdad’s trade coins reached Britain & Vikings?', page: 'p. 9' },
    { q: 'How did badgir rooftop towers cool Baghdad’s brick homes?', page: 'p. 10' },
    { q: 'Why did Golden Age ideas survive Baghdad’s fall in AD 1258?', page: 'p. 13' },
  ];

  const BAGHDAD_PICTURE_WORD_BANK = [
    {
      term: 'Caliph',
      helper: 'Ca-liph',
      def: 'Leader of the Islamic Empire, such as al-Mansur or Harun al-Rashid.',
      image: '/units/ks2_early_islamic_baghdad/assets/harun_al_rashid_gold_dinar.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Madinat al-Salam',
      helper: 'Ma-dee-nat al-Sa-lam',
      def: '"City of Peace", the official name for the Round City of Baghdad.',
      image: '/units/ks2_early_islamic_baghdad/assets/bab_al_wastani_medieval_baghdad_gate.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Samarkand',
      helper: 'Sa-mar-kand',
      def: 'Silk Road oasis city through which paper-making reached Baghdad.',
      image: '/units/ks2_early_islamic_baghdad/assets/samarkand_shah_i_zinda_domes.jpg',
      imgStyle: 'object-fit: cover; object-position: center 40%;',
    },
    {
      term: 'Translation',
      helper: 'Trans-la-tion',
      isLessonTag: true,
      def: 'Baghdad’s scholars turned Greek, Persian & Sanskrit scrolls to Arabic.',
      image: '/units/ks2_early_islamic_baghdad/assets/hunayn_ibn_ishaq_galen_manuscript.jpg',
      imgStyle: 'object-fit: cover; object-position: center 15%;',
    },
    {
      term: 'Algebra',
      helper: 'Al-ge-bra',
      def: 'Maths solving unknown numbers, named after al-Khwarizmi’s book.',
      image: '/units/ks2_early_islamic_baghdad/assets/al_khwarizmi_algebra_manuscript.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Astrolabe',
      helper: 'As-tro-labe',
      def: 'Engraved brass star instrument used to tell time & guide ships.',
      image: '/units/ks2_early_islamic_baghdad/assets/islamic_brass_planispheric_astrolabe.jpg',
      imgStyle: 'object-fit: contain; background: #1e293b;',
    },
    {
      term: 'Bazaar',
      helper: 'Ba-zaar',
      def: 'Shaded market street selling silk, glass, cinnamon & cardamom.',
      image: '/images/upgraded/ks2-world/baghdad_l4_srcc_spices_star_anise_cardamom.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Dhow',
      helper: 'Dhow',
      isLessonTag: true,
      def: 'Stitched wooden ship with triangle sails crossing the Indian Ocean.',
      image: '/units/ks2_early_islamic_baghdad/assets/wasiti_indian_ocean_dhow_ship.jpg',
      imgStyle: 'object-fit: contain; background: #faf7eb;',
    },
    {
      term: 'Dirham',
      helper: 'Dir-ham',
      def: 'Pure Abbasid silver coin found in Viking hoards near Jorvik.',
      image: '/units/ks2_early_islamic_baghdad/assets/abbasid_silver_dirham_coin.jpg',
      imgStyle: 'object-fit: contain; background: #334155;',
    },
    {
      term: 'Calligraphy',
      helper: 'Cal-li-gra-phy',
      def: 'Sacred artistic Arabic handwriting decorating bowls, lamps & walls.',
      image: '/units/ks2_early_islamic_baghdad/assets/nishapur_kufic_calligraphy_bowl.jpg',
      imgStyle: 'object-fit: contain; background: #7f858b;',
    },
    {
      term: 'Trebuchet',
      helper: 'Tre-bu-chet',
      def: 'Heavy counterweight catapult used in the 1258 siege of Baghdad.',
      image: '/units/ks2_early_islamic_baghdad/assets/rashid_al_din_siege_trebuchet.jpg',
      cropRegion: { left: 85, top: 435, width: 580, height: 485 },
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Al-Andalus',
      helper: 'Al-An-da-lus',
      def: 'Islamic Spain (Córdoba & Toledo), where Arabic books passed to Europe.',
      image: '/units/ks2_early_islamic_baghdad/assets/toledo_medieval_bridge_spain.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
  ];

  const BAGHDAD_MILESTONES = [
    {
      date: 'AD 750–900',
      title: 'Building the Circular Round City',
      pages: 'pp. 2–3',
      desc: 'Abbasid Caliph al-Mansur raised Baghdad on a fertile Tigris canal bend; by AD 900 one million people lived there vs 5,000–10,000 in London.',
    },
    {
      date: 'c. AD 800–1000',
      title: 'Paper Mills & the House of Wisdom',
      pages: 'pp. 4–5',
      desc: 'Samarkand paper fuelled 100+ bookshops while scholars like Hunayn ibn Ishaq translated ancient books and women patrons founded colleges and wells.',
    },
    {
      date: 'c. AD 820–1050',
      title: 'Zero, Astrolabes & Free Bimaristans',
      pages: 'pp. 6–7',
      desc: 'Al-Khwarizmi wrote algebra, Mariam al-Asturlabi shaped astrolabes, Ibn al-Haytham tested light, and doctors built free wards and catgut stitches.',
    },
    {
      date: 'c. AD 850–1000',
      title: 'Silk Roads, Dhows & Jorvik Dirhams',
      pages: 'pp. 8–9',
      desc: 'Walled caravanserais, Indian Ocean dhows, and paper sakk cheques carried goods far afield, leaving Arabic dirhams in Viking York and Offa’s gold coin.',
    },
    {
      date: 'c. AD 900',
      title: 'Cool Courtyards, Tiles & Shatranj',
      pages: 'pp. 10–11',
      desc: 'Baghdad families stayed cool under badgir windcatchers, washed in hammams, grew oranges and cane sugar, tiled geometric stars, and played chess.',
    },
    {
      date: 'AD 1258 & Today',
      title: 'Mongol Siege & Global Legacy',
      pages: 'pp. 12–13',
      desc: 'Hulagu Khan destroyed Baghdad’s walls in 1258, yet books survived in Cairo, Córdoba, and Toledo—sparking Europe’s Renaissance and modern maths.',
    },
  ];

  const BAGHDAD_BIG_IDEAS = [
    {
      label: '1. Baghdad & Britain in AD 900:',
      text: 'While English towns held a few thousand people in timber houses, million-strong Baghdad boasted free hospitals, paved streets, and bookshops. Comparing places at the same moment shows how connected the world already was.',
    },
    {
      label: '2. Ideas Outlive Brick Walls:',
      text: 'Although the 1258 Mongol siege burned Baghdad’s Round City libraries, copies preserved in Cairo, Córdoba, and Toledo survived—giving us 0–9 numerals, algorithms, optics, and dozens of everyday words.',
    },
  ];

  return {
    unitId: 'ks2_early_islamic_baghdad',
    unitConfig: {
      theme: BAGHDAD_THEME,
      unitTitle: 'Early Islamic Baghdad',
      unitHeaderTitle: 'Baghdad c. AD 900',
      unitSubtitle: 'Round City, Silk Roads & House of Wisdom • c. AD 750 – 1258',
      periodLabel: 'c. AD 750 – 1258',
      coverImagePosition: 'center 38%',
      lessonDateFallbacks: {
        6: 'AD 1258 & Beyond',
      },
      forcePhotoImages: ['viking_europe_dirham_hoard_map.jpg'],
      containImages: [
        'viking_europe_dirham_hoard_map.jpg',
        'hulagu_mongol_siege_baghdad_1258.jpg',
      ],
      containBgColors: {
        'viking_europe_dirham_hoard_map.jpg': '#f8fafc',
        'hulagu_mongol_siege_baghdad_1258.jpg': '#ede6d3',
        'abbasid_palace_muqarnas_arch_baghdad.jpg': '#e5dccb',
        'yahya_al_wasiti_baghdad_library.jpg': '#efe6d2',
        'qarawiyyin_courtyard_fountain_fez.jpg': '#f5f2eb',
        'al_jazari_elephant_water_clock.jpg': '#e6d9c2',
        'nuri_bimaristan_hospital_portal.jpg': '#e2e8f0',
        'dioscorides_honey_medicine_baghdad.jpg': '#e7dfcf',
        'gilded_enameled_mosque_lamp_met.jpg': '#9ca3af',
        'alhambra_carved_stucco_courtyard.jpg': '#cbd5e1',
      },
      imagePositions: {
        'quffa_round_boats_tigris_baghdad.jpg': 'center 42%',
        'wasiti_camel_caravan_silk_road.jpg': 'center 48%',
        'brick_silk_road_caravanserai.jpg': 'center 52%',
        'courtyard_house_windcatcher_tower.jpg': 'center 38%',
        'islamic_geometric_star_tilework.jpg': 'center center',
        'cordoba_great_mosque_gold_arches.jpg': 'center 45%',
      },
      refStripPage14Label: 'Page 14: Baghdad’s Golden Age',
      page14: {
        headLeft: 'The Big Picture • AD 750 to 1258',
        headRight: 'Baghdad’s Golden Age',
        title: 'Baghdad’s Golden Age',
        subtitle: 'Compare the Round City, House of Wisdom, global trade, daily life, and surviving legacy.',
        eras: BAGHDAD_FOUR_ERAS,
        partnerChecks: BAGHDAD_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each key Early Islamic Baghdad word with its real artefact or place, and clap the syllables aloud.',
        cards: BAGHDAD_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Early Islamic Baghdad Timeline',
        title: 'Early Islamic Baghdad Timeline',
        subtitle: 'Six Big Turning Points from the Round City to the 1258 Siege & Legacy',
        milestones: BAGHDAD_MILESTONES,
        bigIdeas: BAGHDAD_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'baghdad_round_city_silk_road_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-baghdad-map">
          <div class="d3-map-svg-wrap">
            ${buildBaghdadSilkRoadVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-caliphate"></span>Islamic Caliphate Heartlands</span>
            <span class="d3-key-item"><span class="d3-line-swatch d3-line-silk"></span>Silk Road (Land)</span>
            <span class="d3-key-item"><span class="d3-line-swatch d3-line-dhow"></span>Dhow Spice Route</span>
            <span class="d3-key-item"><span class="d3-line-swatch d3-line-dirham"></span>Dirhams to Jorvik</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'house_of_wisdom_inventions_ks2.png': (captionText) => buildHouseOfWisdomNativeHtml(captionText),
    },
    extraCss: `
    .d3-swatch-caliphate {
      background: #bbf7d0;
      border: 1.2px solid #065f46;
    }
    .d3-line-silk { background: #dc2626 !important; }
    .d3-line-dhow { background: #1d4ed8 !important; }
    .d3-line-dirham { background: #7c3aed !important; }
    .ng-banner-baghdad {
      background: linear-gradient(90deg, #0f172a 0%, #065f46 62%, #b45309 100%);
    }
    .bg-how-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2mm;
      padding: 2mm 2.4mm;
      background: #fafaf9;
    }
    .bg-how-card {
      background: #ffffff;
      border: 1.3px solid #cbd5e1;
      border-left: 4px solid #065f46;
      border-radius: 6px;
      padding: 1.5mm 2.1mm;
      display: flex;
      flex-direction: column;
      gap: 0.7mm;
    }
    .bg-card-books { border-left-color: #b45309; }
    .bg-card-maths { border-left-color: #1d4ed8; }
    .bg-card-stars { border-left-color: #7c3aed; }
    .bg-card-med { border-left-color: #065f46; }
    .bg-how-hdr {
      display: flex;
      align-items: center;
      gap: 1.5mm;
      font-size: 9.8pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.2;
    }
    .bg-how-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 4.4mm;
      height: 4.4mm;
      border-radius: 999px;
      background: #065f46;
      color: #ffffff;
      font-size: 9.6pt;
      font-weight: 700;
      flex-shrink: 0;
    }
    .bg-card-books .bg-how-num { background: #b45309; }
    .bg-card-maths .bg-how-num { background: #1d4ed8; }
    .bg-card-stars .bg-how-num { background: #7c3aed; }
    .bg-how-body {
      font-size: 9.6pt;
      line-height: 1.26;
      color: #1e293b;
    }
    .unit-ks2_early_islamic_baghdad .words-spot-strip {
      gap: 1.3mm;
      padding: 1.3mm 1.8mm;
    }
    .unit-ks2_early_islamic_baghdad .words-spot-hdr {
      font-size: 8.1pt;
    }
    .unit-ks2_early_islamic_baghdad .words-spot-ref {
      font-size: 7.4pt;
    }
    .unit-ks2_early_islamic_baghdad .words-spot-list {
      gap: 0.9mm;
      font-size: 7.7pt;
    }
    .unit-ks2_early_islamic_baghdad .spot-pill {
      padding: 0.65mm 1.25mm;
    }
    .unit-ks2_early_islamic_baghdad #page-4 .lead-img-wrap {
      height: 92mm;
    }
    .unit-ks2_early_islamic_baghdad #page-6 .lead-img-wrap {
      height: 92mm;
    }
    .unit-ks2_early_islamic_baghdad .d3-baghdad-map .d3-map-key {
      gap: 3mm;
      font-size: 9.5pt;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .recto-body {
      gap: 1.5mm;
      margin: 2mm 0 2mm 0;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .part-block {
      gap: 1.4mm;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .d3-map-svg-wrap {
      height: 62mm;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .story-p {
      font-size: 12.5pt;
      line-height: 1.44;
      margin-bottom: 1.5mm;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_early_islamic_baghdad #page-3 .portrait-media .side-img-wrap {
      height: 58mm;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .recto-body {
      gap: 2.5mm;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .part-block {
      gap: 1.5mm;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .landscape-media .side-img-wrap {
      height: 54mm;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .portrait-media .side-img-wrap {
      height: 70mm;
    }
    .unit-ks2_early_islamic_baghdad #page-9 .showcase-feature {
      width: 112mm;
      margin: 0 auto;
    }
    .unit-ks2_early_islamic_baghdad .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 58mm;
    }
    .unit-ks2_early_islamic_baghdad .has-map-bottom .landscape-media .side-img-wrap {
      height: 40mm;
    }
    `,
  };
};
