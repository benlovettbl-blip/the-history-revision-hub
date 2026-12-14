/**
 * scripts/components/ks2_units/ks2_ancient_greece.cjs
 *
 * KS2-01: Ancient Greece — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createAncientGreeceBundle({
  esc,
  loadWorldAtlas,
  d3Geo,
  topojson,
}) {
  const ANCIENT_GREECE_THEME = {
    primary: '#1d4ed8',
    dark: '#0f172a',
    ink: '#0f172a',
    accent: '#b45309',
    tint: '#eff6ff',
    tintBorder: '#93c5fd',
    surface: '#f8fafc',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildAncientGreeceVectorMapSvg() {
    const { worldTopo, byName } = loadWorldAtlas();

    // Scale 1420 inside 700x278 frames Macedon/Mount Olympus at top down to Crete at bottom cleanly
    const proj = d3Geo.geoMercator().center([23.6, 38.05]).scale(1420).translate([360, 140]);
    const geoPath = d3Geo.geoPath(proj);

    const neighborNames = ['Turkey', 'Albania', 'Macedonia', 'Bulgaria', 'Italy', 'Cyprus'];
    const neighborPaths = neighborNames
      .map((n) => byName.get(n))
      .filter(Boolean)
      .map((g) => geoPath(topojson.feature(worldTopo, g)))
      .filter(Boolean)
      .join(' ');

    const greeceGeom = byName.get('Greece');
    const greecePath = greeceGeom ? geoPath(topojson.feature(worldTopo, greeceGeom)) : '';

    // Verified non-overlapping left & right callouts with >= 13px SVG text
    const leftSites = [
      { name: 'Mount Olympus', coords: [22.35, 40.08], lx: 222, ly: 58, boxW: 118, dot: '#7c3aed' },
      { name: 'Thermopylae (480 BC)', coords: [22.54, 38.80], lx: 214, ly: 100, boxW: 158, dot: '#b91c1c' },
      { name: 'Delphi (Oracle)', coords: [22.50, 38.48], lx: 214, ly: 134, boxW: 116, dot: '#7c3aed' },
      { name: 'Olympia (776 BC)', coords: [21.63, 37.64], lx: 224, ly: 170, boxW: 132, dot: '#15803d' },
      { name: 'Sparta (Warrior Polis)', coords: [22.43, 37.07], lx: 244, ly: 206, boxW: 156, dot: '#b91c1c' },
    ];

    const rightSites = [
      { name: 'Pella (Macedon)', coords: [22.52, 40.76], rx: 468, ry: 38, boxW: 122, dot: '#1d4ed8' },
      { name: 'Troy', coords: [26.24, 39.96], rx: 516, ry: 74, boxW: 52, dot: '#b45309' },
      { name: 'Marathon (490 BC)', coords: [23.96, 38.15], rx: 478, ry: 112, boxW: 142, dot: '#b91c1c' },
      { name: 'Athens & Salamis', coords: [23.62, 37.96], rx: 478, ry: 148, boxW: 132, dot: '#1d4ed8' },
      { name: 'Kos (Hippocrates)', coords: [27.15, 36.85], rx: 500, ry: 186, boxW: 134, dot: '#0f766e' },
      { name: 'Knossos (Crete)', coords: [25.16, 35.30], rx: 476, ry: 228, boxW: 124, dot: '#b45309' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#1e3a8a" stroke-width="1.4" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#1e3a8a" stroke-width="1.1" />
          <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    const rightSvg = rightSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillY = s.ry - 11;
        return `
          <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#1e3a8a" stroke-width="1.4" />
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#1e3a8a" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Ancient Greece and the Aegean Sea showing steep mainland valleys, Crete, Athens, Sparta, Mount Olympus, Delphi, Olympia, Marathon, and Thermopylae">
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${neighborPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1" />
          <path d="${greecePath}" fill="#fef3c7" stroke="#1d4ed8" stroke-width="1.5" />
        </g>
        <g>
          <text x="112" y="256" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Ionian Sea</text>
          <text x="646" y="46" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#64748b">Persia</text>
          <text x="352" y="264" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Mediterranean Sea</text>
          <text x="580" y="264" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af" style="paint-order: stroke; stroke: rgba(219,234,254,0.92); stroke-width: 3px;">Aegean Sea</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  function buildAthensVsSpartaNativeHtml(captionText) {
    return `
      <figure class="native-graphic-card ng-greece-card">
        <div class="ng-banner ng-banner-greece">
          <span class="ng-banner-title">Athens vs Sparta</span>
          <span class="ng-banner-sub">Two Rival Greek City-States • 5th Century BC</span>
        </div>
        <div class="gr-comp-grid">
          <div class="gr-col gr-col-athens">
            <div class="gr-col-hdr">Athens • Direct Democracy &amp; Trade</div>
            <div class="gr-rows">
              <div class="gr-row"><strong>Rulers:</strong> Male citizens voted directly on Pnyx hill; women, metics &amp; enslaved shut out.</div>
              <div class="gr-row"><strong>Boys &amp; School:</strong> Paid tutors taught reading, geometry, poetry, music &amp; sports.</div>
              <div class="gr-row"><strong>Girls &amp; Women:</strong> Rarely attended school; spun wool and managed homes indoors.</div>
              <div class="gr-row"><strong>Fleet &amp; Coins:</strong> Minted silver owl coins; built 300 fast trireme warships.</div>
            </div>
          </div>
          <div class="gr-col gr-col-sparta">
            <div class="gr-col-hdr">Sparta • Two Kings &amp; Warrior Barracks</div>
            <div class="gr-rows">
              <div class="gr-row"><strong>Rulers:</strong> Two kings &amp; elder council; conquered helots grew all the food.</div>
              <div class="gr-row"><strong>Boys &amp; School:</strong> Entered tough agoge barracks at age seven; trained barefoot.</div>
              <div class="gr-row"><strong>Girls &amp; Women:</strong> Ran, threw javelins, spoke boldly in public &amp; owned land.</div>
              <div class="gr-row"><strong>Army &amp; Wealth:</strong> Fierce hoplite soldiers; discouraged gold luxury and silver coins.</div>
            </div>
          </div>
        </div>
        <figcaption class="plate-caption">${esc(captionText)}</figcaption>
      </figure>`;
  }

  const ANCIENT_GREECE_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Mountains & Early Poleis',
      dates: 'c. 800–500 BC',
      color: '#1d4ed8',
      image: '/units/ks2_ancient_greece/assets/knossos_minoan_palace_crete.jpg',
      imagePos: 'center 35%',
      bullets: [
        { label: 'Places', text: 'Steep mountains & islands split Greeks into rival poleis like Athens & Sparta.' },
        { label: 'Polis Heart', text: 'Walled hilltop Acropolis held temples; flat Agora buzzed with markets.' },
        { label: 'Shared Ties', text: '24-letter Greek alphabet, shared Olympian gods & sea trade in olive oil.' },
      ],
    },
    {
      num: 2,
      title: '2. Athens & Sparta Compared',
      dates: 'c. 508–430 BC',
      color: '#b91c1c',
      image: '/units/ks2_ancient_greece/assets/pnyx_speakers_platform_athens.jpg',
      imagePos: 'center 52%',
      bullets: [
        { label: 'Athens', text: 'Male citizens voted directly on Pnyx hill; women & enslaved shut out.' },
        { label: 'Sparta', text: 'Two kings ruled; boys entered tough agoge barracks at age seven.' },
        { label: 'Daily Life', text: 'Athenian women stayed indoors; Spartan girls exercised & owned land.' },
      ],
    },
    {
      num: 3,
      title: '3. Gods, Games & Persian Wars',
      dates: '776–479 BC',
      color: '#b45309',
      image: '/units/ks2_ancient_greece/assets/hoplite_warriors_clashing_vase.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Beliefs', text: 'Twelve gods on Mount Olympus, Delphi Oracle & Sacred Truce Olympics.' },
        { label: 'On Land', text: 'Athenian hoplites charged at Marathon; Leonidas held narrow Thermopylae.' },
        { label: 'At Sea', text: 'Themistocles lured Persia’s fleet into Salamis strait for trireme victory.' },
      ],
    },
    {
      num: 4,
      title: '4. Golden Age, Alexander & Legacy',
      dates: 'c. 460–146 BC',
      color: '#0f766e',
      image: '/images/upgraded/ks2-world/greece_l6_banner_library_of_celsus_ephesus.jpg',
      imagePos: 'center 48%',
      bullets: [
        { label: 'Thinkers', text: 'Epidaurus theatre; Socrates, Plato, Aristotle, Hippocrates & Euclid.' },
        { label: 'Empire', text: 'Alexander spread Greek speech to Egypt, Persia & northern India.' },
        { label: 'Today', text: '146 BC Roman conquest kept Greek art alive; democracy & Olympics endure.' },
      ],
    },
  ];

  const ANCIENT_GREECE_PARTNER_CHECKS = [
    { q: 'Why did mountains & islands stop Greece uniting under one king?', page: 'p. 2' },
    { q: 'How did boys’ & girls’ lives differ in Athens vs Sparta?', page: 'p. 5' },
    { q: 'What did the Sacred Truce let Greek athletes do every four years?', page: 'p. 7' },
    { q: 'How did clever geography help tiny fleets win at Salamis?', page: 'p. 9' },
    { q: 'How did Hippocrates change doctors’ view of human illness?', page: 'p. 11' },
    { q: 'Name two Ancient Greek ideas or words still used today.', page: 'p. 13' },
  ];

  const ANCIENT_GREECE_PICTURE_WORD_BANK = [
    {
      term: 'Polis',
      helper: 'Poh-liss',
      def: 'An independent Greek city-state with its own laws, walls & farmland.',
      image: '/units/ks2_ancient_greece/assets/mycenae_bronze_age_lion_gate.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Alphabet',
      helper: 'Al-pha-bet',
      def: '24 Greek letters with vowels adapted from sea traders around 800 BC.',
      image: '/units/ks2_ancient_greece/assets/carved_greek_alphabet_stone.jpg',
      imgStyle: 'object-fit: cover; object-position: center 35%;',
    },
    {
      term: 'Ostrakon',
      helper: 'Os-tra-kon',
      def: 'Broken pottery shard scratched to vote a bossy leader out for ten years.',
      image: '/units/ks2_ancient_greece/assets/athenian_ostrakon_cimon_shard.jpg',
      imgStyle: 'object-fit: contain; background: #cfc695;',
    },
    {
      term: 'Kleroterion',
      helper: 'Kler-oh-teer-ee-on',
      def: 'Slotted marble machine that picked 500 Athenian jurors fairly by chance.',
      image: '/units/ks2_ancient_greece/assets/kleroterion_stone_jury_machine.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Oracle',
      helper: 'Or-a-cle',
      def: 'Sacred shrine at mountain Delphi where a priestess shared riddles.',
      image: '/images/upgraded/ks2-world/greece_l5_banner_delphi_athena_pronaia.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Sacred Truce',
      helper: 'Sa-cred Truce',
      def: 'Peace agreed across Greece so crowds travelled safely to Olympia.',
      image: '/units/ks2_ancient_greece/assets/olympia_ancient_running_track.jpg',
      imgStyle: 'object-fit: cover; object-position: center 55%;',
    },
    {
      term: 'Hoplite',
      helper: 'Hop-lite',
      def: 'Heavy Greek citizen-soldier with round bronze shield & long spear.',
      image: '/units/ks2_ancient_greece/assets/bronze_corinthian_hoplite_helmet.jpg',
      imgStyle: 'object-fit: contain; background: #6d7b74;',
    },
    {
      term: 'Trireme',
      helper: 'Tri-reme',
      def: 'Fast wooden Greek warship with 170 rowers & a heavy bronze ram.',
      image: '/units/ks2_ancient_greece/assets/olympias_wooden_greek_trireme.jpg',
      imgStyle: 'object-fit: cover; object-position: center 52%;',
    },
    {
      term: 'Tragedy',
      helper: 'Tra-ge-dy',
      def: 'Serious Greek play about pride, fate & hard choices by masked actors.',
      image: '/units/ks2_ancient_greece/assets/greek_terracotta_theatre_mask.jpg',
      imgStyle: 'object-fit: contain; background: #d4d6d8;',
    },
    {
      term: 'Philosopher',
      helper: 'Phi-los-o-pher',
      def: 'Lover of wisdom like Socrates, Plato or Aristotle seeking truth.',
      image: '/units/ks2_ancient_greece/assets/socrates_marble_portrait_louvre.jpg',
      imgStyle: 'object-fit: cover; object-position: center 22%;',
    },
    {
      term: 'Column',
      helper: 'Col-umn',
      def: 'Stone temple pillar carved in plain Doric, scrolled Ionic or leafy style.',
      image: '/units/ks2_ancient_greece/assets/doric_ionic_corinthian_capitals.png',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Hellenistic',
      helper: 'Hel-len-is-tic',
      def: 'Blended Greek, Egyptian & Asian culture spread across Alexander’s empire.',
      image: '/units/ks2_ancient_greece/assets/alexander_heracles_silver_coin.jpg',
      imgStyle: 'object-fit: contain; background: #c5c6c8;',
    },
  ];

  const ANCIENT_GREECE_MILESTONES = [
    {
      date: 'c. 800–500 BC',
      title: 'Mountain Poleis & the Greek Alphabet',
      pages: 'pp. 2–3',
      desc: 'Mountains and islands formed rival city-states sharing the Acropolis, Agora, olive oil trade, Olympian gods, and 24 vowel-and-consonant letters.',
    },
    {
      date: 'c. 508–430 BC',
      title: 'Democracy in Athens vs Warrior Sparta',
      pages: 'pp. 4–5',
      desc: 'Athens let male citizens vote on Pnyx hill and banished rivals with ostraka, while Sparta raised boys in harsh barracks and gave women land rights.',
    },
    {
      date: '776–400 BC',
      title: 'Twelve Gods, Delphi & First Olympics',
      pages: 'pp. 6–7',
      desc: 'Greeks crowned hilltops with Parthenon temples, consulted Apollo’s Oracle at Delphi, and paused wars under a Sacred Truce to race for olive wreaths.',
    },
    {
      date: '490–479 BC',
      title: 'Victories Over Persia at Marathon & Salamis',
      pages: 'pp. 8–9',
      desc: 'Hoplite phalanxes beat Darius at Marathon, Leonidas held Thermopylae in 480 BC, and nimble wooden triremes trapped Xerxes’s fleet at Salamis.',
    },
    {
      date: 'c. 460–322 BC',
      title: 'Theatre, Philosophy, Maths & Medicine',
      pages: 'pp. 10–11',
      desc: 'Crowds packed Epidaurus theatre while Socrates, Plato, Aristotle, Hippocrates, Pythagoras, Euclid, and Archimedes shaped science and medicine.',
    },
    {
      date: '336–146 BC & Today',
      title: 'Alexander’s Empire & Living Greek Legacy',
      pages: 'pp. 12–13',
      desc: 'Alexander spread Greek learning to Alexandria before Rome conquered Greece in 146 BC—yet juries, architecture, English words, and Olympics live on.',
    },
  ];

  const ANCIENT_GREECE_BIG_IDEAS = [
    {
      label: '1. Rival City-States, Shared World:',
      text: 'Athens, Sparta, and Corinth argued and fought for centuries, yet shared one alphabet, language, Olympic truce, and family of gods. How can communities be rivals yet connected?',
    },
    {
      label: '2. Ancient Ideas Still Around Us:',
      text: 'Athenian democracy shut out women and enslaved people, yet inspired modern voting and juries—alongside Greek columns, geometry, hospital oaths, and the 1896 Olympic revival.',
    },
  ];

  return {
    unitId: 'ks2_ancient_greece',
    unitConfig: {
      theme: ANCIENT_GREECE_THEME,
      unitTitle: 'Ancient Greece',
      unitHeaderTitle: 'Ancient Greece',
      unitSubtitle: 'City-States, Democracy, Myths & Legacy • c. 800 – 146 BC',
      periodLabel: 'c. 800 – 146 BC',
      coverImagePosition: 'center 22%',
      lessonDateFallbacks: {},
      forcePhotoImages: ['euclid_geometry_papyrus_diagram.jpg'],
      containImages: [
        'euclid_geometry_papyrus_diagram.jpg',
        'salamis_narrow_sea_strait_1910.jpg',
        'death_of_socrates_david_painting.jpg',
      ],
      containBgColors: {
        'euclid_geometry_papyrus_diagram.jpg': '#ffffff',
        'salamis_narrow_sea_strait_1910.jpg': '#f3ead4',
        'death_of_socrates_david_painting.jpg': '#1c1917',
        'erechtheion_caryatid_porch.jpg': '#e7dfd3',
        'parthenon_doric_marble_columns.jpg': '#292524',
        'delphi_mountain_tholos_sanctuary.jpg': '#e2e8f0',
      },
      imagePositions: {
        'athens_acropolis_rock_panorama.jpg': 'center 42%',
        'athenian_agora_hephaestus_temple.jpg': 'center 40%',
        'sparta_valley_mount_taygetos.jpg': 'center 45%',
        'olympia_temple_of_zeus_ruins.jpg': 'left 48%',
        'marathon_athenian_burial_mound.jpg': 'center 52%',
        'olympias_wooden_greek_trireme.jpg': 'center 50%',
        'epidaurus_stone_theatre_bowl.jpg': 'center 48%',
        'kos_asclepieion_healing_terraces.jpg': 'center 48%',
        'alexander_mosaic_bucephalus.jpg': 'center 28%',
        'panathenaic_stadium_1896_athens.jpg': 'center 52%',
      },
      refStripPage14Label: 'Page 14: The Greek World',
      page14: {
        headLeft: 'The Big Picture • Poleis to Legacy',
        headRight: 'How Greece Changed',
        title: 'How the Greek World Changed',
        subtitle: 'Compare rival city-states, democratic Athens & Sparta, the Persian Wars, and Greece’s legacy.',
        eras: ANCIENT_GREECE_FOUR_ERAS,
        partnerChecks: ANCIENT_GREECE_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each key Ancient Greece word with its real artefact or place, and clap the syllables aloud.',
        cards: ANCIENT_GREECE_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Ancient Greece Timeline',
        title: 'Ancient Greece Timeline',
        subtitle: 'Six Big Turning Points from Mountain Poleis to Alexander & 1896',
        milestones: ANCIENT_GREECE_MILESTONES,
        bigIdeas: ANCIENT_GREECE_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'ancient_greece_aegean_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-greece-map">
          <div class="d3-map-svg-wrap">
            ${buildAncientGreeceVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-greece"></span>Greek Mainland &amp; Islands</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-outside"></span>Persia &amp; Neighbours</span>
            <span class="d3-key-item"><span class="d3-dot-swatch"></span>Key City-States, Battles &amp; Sanctuaries</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
      'athens_vs_sparta_comparison_ks2.png': (captionText) => buildAthensVsSpartaNativeHtml(captionText),
    },
    extraCss: `
    .d3-swatch-greece {
      background: #fef3c7;
      border: 1.2px solid #1d4ed8;
    }
    .unit-ks2_ancient_greece #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_ancient_greece #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_ancient_greece #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .ng-banner-greece {
      background: linear-gradient(90deg, #0f172a 0%, #1d4ed8 56%, #b91c1c 100%);
    }
    .gr-comp-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.4mm;
      padding: 2.2mm;
      background: #f8fafc;
    }
    .gr-col {
      background: #ffffff;
      border: 1.3px solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .gr-col-hdr {
      padding: 1.6mm 2.4mm;
      color: #ffffff;
      font-size: 10pt;
      font-weight: 700;
      line-height: 1.2;
    }
    .gr-col-athens .gr-col-hdr { background: #1d4ed8; }
    .gr-col-sparta .gr-col-hdr { background: #b91c1c; }
    .gr-rows {
      padding: 1.8mm 2.2mm;
      display: flex;
      flex-direction: column;
      gap: 1.2mm;
    }
    .gr-row {
      font-size: 9.6pt;
      line-height: 1.26;
      color: #0f172a;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 1mm;
    }
    .gr-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .unit-ks2_ancient_greece .words-spot-strip {
      gap: 1.5mm;
      padding: 1.35mm 2mm;
    }
    .unit-ks2_ancient_greece .words-spot-hdr {
      font-size: 8.3pt;
    }
    .unit-ks2_ancient_greece .words-spot-ref {
      font-size: 7.6pt;
    }
    .unit-ks2_ancient_greece .words-spot-list {
      gap: 1mm;
      font-size: 8pt;
    }
    .unit-ks2_ancient_greece .spot-pill {
      padding: 0.7mm 1.4mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .story-p {
      font-size: 12.55pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_ancient_greece .has-two-photos .recto-body {
      gap: 2.6mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .part-block {
      gap: 1.6mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .landscape-media .side-img-wrap {
      height: 54mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .portrait-media .side-img-wrap {
      height: 62mm;
    }
    .unit-ks2_ancient_greece .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 55mm;
    }
    `,
  };
};
