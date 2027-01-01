/**
 * scripts/components/ks2_units/ks2_crime_and_punishment.cjs
 *
 * KS2-06: Crime & Punishment Through Time — Model 1C (ks2-illustrated-v4) Unit Bundle
 */

'use strict';

module.exports = function createCrimeAndPunishmentBundle({
  esc,
  loadWorldAtlas,
  d3Geo,
  topojson,
}) {
  const CRIME_THEME = {
    primary: '#1e3a5f',
    dark: '#0f172a',
    ink: '#0f172a',
    accent: '#991b1b',
    tint: '#f1f5f9',
    tintBorder: '#94a3b8',
    surface: '#f8fafc',
    border: '#cbd5e1',
    muted: '#475569',
  };

  function buildCrimePunishmentVectorMapSvg() {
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

    const leftSites = [
      { name: 'Aquae Sulis / Bath (Roman)', coords: [-2.36, 51.38], lx: 244, ly: 174, boxW: 196, dot: '#0f766e' },
      { name: 'New Forest (1079 Forest Laws)', coords: [-1.63, 50.87], lx: 244, ly: 214, boxW: 212, dot: '#c2410c' },
      { name: 'Polperro (Smugglers’ Coast)', coords: [-4.52, 50.33], lx: 232, ly: 252, boxW: 194, dot: '#7c3aed' },
    ];

    const rightSites = [
      { name: 'Durham (Sanctuary)', coords: [-1.58, 54.78], rx: 446, ry: 74, boxW: 162, dot: '#b91c1c' },
      { name: 'Leicester (1984 DNA Proof)', coords: [-1.13, 52.63], rx: 450, ry: 120, boxW: 184, dot: '#0284c7' },
      { name: 'East Anglia (1645 Trials)', coords: [1.0, 52.25], rx: 452, ry: 164, boxW: 184, dot: '#7c3aed' },
      { name: 'London (Tower & Peelers)', coords: [-0.12, 51.51], rx: 450, ry: 208, boxW: 190, dot: '#1e3a5f' },
      { name: 'Runnymede (1215 Charter)', coords: [-0.56, 51.44], rx: 450, ry: 250, boxW: 198, dot: '#b45309' },
    ];

    const leftSvg = leftSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillX = s.lx - s.boxW;
        const pillY = s.ly - 11;
        return `
          <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.35" />
          <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#1e3a5f" stroke-width="1.1" />
          <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    const rightSvg = rightSites
      .map((s) => {
        const [dx, dy] = proj(s.coords);
        const pillY = s.ry - 11;
        return `
          <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.35" />
          <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.96" stroke="#1e3a5f" stroke-width="1.1" />
          <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5" fill="${s.dot}" stroke="#ffffff" stroke-width="1.5" />`;
      })
      .join('\n');

    return `
      <svg viewBox="0 0 700 278" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of key sites in British Crime and Punishment history from Roman Aquae Sulis and medieval Runnymede to 1829 Scotland Yard and 1984 Leicester DNA profiling">
        <rect x="0" y="0" width="700" height="278" fill="#dbeafe" />
        <g>
          <path d="${bgPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1" />
          <path d="${ukPath}" fill="#fef3c7" stroke="#1e3a5f" stroke-width="1.5" />
        </g>
        <g>
          <text x="122" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">Atlantic Ocean</text>
          <text x="580" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e40af">North Sea</text>
          ${leftSvg}
          ${rightSvg}
        </g>
      </svg>`;
  }

  const CRIME_FOUR_ERAS = [
    {
      num: 1,
      title: '1. Roman & Saxon Community Law',
      dates: 'AD 43–1066',
      color: '#0f766e',
      image: '/units/ks2_crime_and_punishment/assets/aquae_sulis_great_roman_bath.jpg',
      imagePos: 'center 42%',
      bullets: [
        { label: 'Roman Britain', text: 'Bronze Twelve Tables laws, unfair citizen ranks, and Bath curse tablets.' },
        { label: 'Hue & Cry', text: 'Ten-person tithings chased suspects across Anglo-Saxon fields together.' },
        { label: 'Wergild', text: 'Silver injury fines prevented blood feuds; priests led Trial by Ordeal.' },
      ],
    },
    {
      num: 2,
      title: '2. Normans, Royal Judges & Magna Carta',
      dates: '1066–1485',
      color: '#1e3a5f',
      image: '/units/ks2_crime_and_punishment/assets/whaddon_folio_kings_bench_court.jpg',
      imagePos: 'center 25%',
      bullets: [
        { label: 'Forest Laws', text: 'William I banned peasant hunting inside royal deer parks with harsh fines.' },
        { label: '1215 Charter', text: 'Henry II’s juries & Magna Carta won the right to a fair lawful trial.' },
        { label: 'Sanctuary', text: 'Suspects grasped cathedral knockers for 37 days of safety before exile.' },
      ],
    },
    {
      num: 3,
      title: '3. Tudors, Plotters & Bloody Code',
      dates: '1485–1820',
      color: '#991b1b',
      image: '/units/ks2_crime_and_punishment/assets/tower_of_london_traitors_gate.jpg',
      imagePos: 'center 35%',
      bullets: [
        { label: 'New Crimes', text: 'Rulers feared poor vagrants, 1605 gunpowder plotters & accused witches.' },
        { label: 'Smuggling', text: 'Coastal villages smuggled taxed tea while highwaymen robbed coaches.' },
        { label: '220 Hangings', text: 'Merciful juries under-valued thefts before Hulks, Australia & Elizabeth Fry.' },
      ],
    },
    {
      num: 4,
      title: '4. 1829 Peelers, Prisons & DNA',
      dates: '1829–Present',
      color: '#b45309',
      image: '/units/ks2_crime_and_punishment/assets/dna_forensic_laboratory_pipette.jpg',
      imagePos: 'center 48%',
      bullets: [
        { label: 'Bobbies', text: 'Sir Robert Peel’s unarmed police walked London beats by public consent.' },
        { label: 'Prisons', text: 'Victorian cells swapped hanging (abolished 1965) for reform & work.' },
        { label: 'Science', text: '1901 fingerprints & Sir Alec Jeffreys’s 1984 DNA caught true culprits.' },
      ],
    },
  ];

  const CRIME_PARTNER_CHECKS = [
    { q: 'With no paid police force, how did Anglo-Saxons stop theft?', page: 'p. 4' },
    { q: 'Why did 1215 Magna Carta still protect people centuries later?', page: 'p. 7' },
    { q: 'Why did 17th-century villagers stop believing in witch trials?', page: 'p. 9' },
    { q: 'Why did the Bloody Code’s 220 hanging laws actually fail in court?', page: 'p. 11' },
    { q: 'Why did Robert Peel dress London’s 1829 Bobbies in blue tailcoats?', page: 'p. 12' },
    { q: 'Give one way forensic science protects innocent suspects today.', page: 'p. 13' },
  ];

  const CRIME_PICTURE_WORD_BANK = [
    {
      term: 'Curse Tablet',
      helper: 'Curse Tab-let',
      def: 'Rolled Roman lead strip begging Sulis Minerva to catch cloak thieves.',
      image: '/units/ks2_crime_and_punishment/assets/bath_roman_lead_curse_tablet.jpg',
      imgStyle: 'object-fit: cover; object-position: center 48%;',
    },
    {
      term: 'Wergild',
      helper: 'Wer-gild',
      def: 'Saxon "man-price" paid in silver pennies to settle harm fairly.',
      image: '/units/ks2_crime_and_punishment/assets/alfred_silver_penny_wergild.jpg',
      imgStyle: 'object-fit: cover; object-position: center 15%;',
    },
    {
      term: 'Trial by Ordeal',
      helper: 'Tri-al by Or-deal',
      def: 'Medieval hot-iron or cold-water test asking God to judge guilt.',
      image: '/units/ks2_crime_and_punishment/assets/trial_by_ordeal_medieval_manuscript.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Forest Laws',
      helper: 'For-est Laws',
      def: 'Norman royal rules reserving deer & firewood strictly for the King.',
      image: '/units/ks2_crime_and_punishment/assets/new_forest_royal_deer_oaks.jpg',
      imgStyle: 'object-fit: cover; object-position: center 50%;',
    },
    {
      term: 'Magna Carta',
      helper: 'Mag-na Car-ta',
      def: '1215 Great Charter promising no free citizen is jailed without trial.',
      image: '/units/ks2_crime_and_punishment/assets/magna_carta_1215_british_library.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
    {
      term: 'Sanctuary',
      helper: 'Sanc-tu-ar-y',
      def: 'Thirty-seven days of safety granted to fugitives reaching church doors.',
      image: '/units/ks2_crime_and_punishment/assets/durham_cathedral_sanctuary_knocker.jpg',
      imgStyle: 'object-fit: cover; object-position: center 45%;',
    },
    {
      term: 'Ducking Stool',
      helper: 'Duck-ing Stool',
      def: 'Hinged wooden chair dunked into a river to shame local scolds.',
      image: '/units/ks2_crime_and_punishment/assets/medieval_tudor_ducking_stool.jpg',
      imgStyle: 'object-fit: cover; object-position: center 48%;',
    },
    {
      term: 'Highwayman',
      helper: 'High-way-man',
      def: 'Mounted robber halting coaches along lonely unlit roads for purses.',
      image: '/units/ks2_crime_and_punishment/assets/flintlock_highwayman_pistol.jpg',
      imgStyle: 'object-fit: contain; background: #d6d3d1;',
    },
    {
      term: 'Transportation',
      helper: 'Trans-por-ta-tion',
      def: 'Shipping convicts across oceans on transport ships to work in Australia.',
      image: '/units/ks2_crime_and_punishment/assets/british_convict_prison_hulk_ship.jpg',
      imgStyle: 'object-fit: cover; object-position: center 50%;',
    },
    {
      term: 'Peelers',
      helper: 'Peel-ers',
      def: 'Unarmed London police created by Sir Robert Peel in 1829.',
      image: '/units/ks2_crime_and_punishment/assets/victorian_peeler_top_hat_bobby.jpg',
      imgStyle: 'object-fit: contain; background: #f1f5f9;',
    },
    {
      term: 'Separate System',
      helper: 'Sep-a-rate Sys-tem',
      def: 'Quiet solo Victorian prison cells built for prisoners to reflect.',
      image: '/units/ks2_crime_and_punishment/assets/pentonville_prison_interior_1842.jpg',
      imgStyle: 'object-fit: contain; background: #ffffff;',
    },
    {
      term: 'Forensics',
      helper: 'Fo-ren-sics',
      def: 'Using fingerprints & DNA science in courtrooms to prove guilt or innocence.',
      image: '/units/ks2_crime_and_punishment/assets/fingerprint_whorl_forensic_card.jpg',
      imgStyle: 'object-fit: cover; object-position: center center;',
    },
  ];

  const CRIME_MILESTONES = [
    {
      date: 'AD 43–410',
      title: 'Roman Written Laws & Bath Curse Tablets',
      pages: 'pp. 2–3',
      desc: 'Roman basilica courts judged theft without modern police, while angry victims scratched Bath lead curse tablets asking goddess Sulis Minerva for help.',
    },
    {
      date: 'AD 410–1066',
      title: 'Anglo-Saxon Tithings, Wergild & Ordeals',
      pages: 'pp. 4–5',
      desc: 'Small tithings chased suspects with a Hue and Cry, King Alfred’s codes priced injuries in silver wergild, and priests tested hard cases by ordeal.',
    },
    {
      date: '1066–1215',
      title: 'Norman Forest Laws, Juries & Magna Carta',
      pages: 'pp. 6–7',
      desc: 'Henry II spread travelling royal judges and sworn juries before 1215 Magna Carta promised no free person could be imprisoned without lawful trial.',
    },
    {
      date: '1601–1736',
      title: 'Poor Law, 1605 Plot & End of Witch Trials',
      pages: 'pp. 8–9',
      desc: 'Tudor laws sorted helpless beggars from harsh vagrants, Guy Fawkes faced High Treason, and scientific proof finally halted witchcraft trials by 1736.',
    },
    {
      date: '1750–1829',
      title: 'Bloody Code Reforms & Peel’s First Bobbies',
      pages: 'pp. 10–13',
      desc: 'Merciful juries refused to convict for minor theft, Elizabeth Fry taught Newgate prisoners, and Robert Peel founded uniformed police by consent in 1829.',
    },
    {
      date: '1901–Present',
      title: 'Fingerprints, 1965 Abolition & DNA Profiling',
      pages: 'pp. 12–13',
      desc: 'Scotland Yard adopted fingerprints (1901), Britain ended hanging (1965), and Sir Alec Jeffreys’s 1984 DNA fingerprinting revolutionised British justice.',
    },
  ];

  const CRIME_BIG_IDEAS = [
    {
      label: '1. From Community Vigilance to Science:',
      text: 'Without police or cameras, early Britons relied on neighbours (tithings), silver wergild, or religious ordeals—before uniform policing and DNA evidence changed catching criminals forever.',
    },
    {
      label: '2. What Makes Punishment Fair?',
      text: 'Over 2,000 years, punishments moved from cruel stocks and 220 Bloody Code hangings towards Elizabeth Fry’s rehabilitation and fairer courts under Magna Carta.',
    },
  ];

  return {
    unitId: 'ks2_crime_and_punishment',
    unitConfig: {
      theme: CRIME_THEME,
      unitTitle: 'Crime & Punishment',
      unitHeaderTitle: 'Crime & Punishment',
      unitSubtitle: 'Roman Courts to Modern Forensics • AD 43 – Present',
      periodLabel: 'AD 43 – Present',
      coverImagePosition: '24% 35%',
      lessonDateFallbacks: {},
      containImages: [
        'whaddon_folio_kings_bench_court.jpg',
        'victorian_peeler_top_hat_bobby.jpg',
        'pentonville_prison_interior_1842.jpg',
      ],
      containBgColors: {
        'whaddon_folio_kings_bench_court.jpg': '#faf5ee',
        'victorian_peeler_top_hat_bobby.jpg': '#f1f5f9',
        'pentonville_prison_interior_1842.jpg': '#ffffff',
      },
      imagePositions: {
        'roman_centurion_tombstone_britain.jpg': 'center 25%',
        'aquae_sulis_great_roman_bath.jpg': 'center 42%',
        'west_stow_anglo_saxon_village.jpg': 'center 52%',
        'anglo_saxon_silver_pennies_hoard.jpg': 'center 50%',
        'anglo_saxon_escomb_stone_church.jpg': 'center 42%',
        'new_forest_royal_deer_oaks.jpg': 'center 48%',
        'english_village_wooden_stocks.jpg': 'center 50%',
        'tudor_timber_street_england.jpg': 'center 48%',
        'tower_of_london_traitors_gate.jpg': 'center 35%',
        'medieval_tudor_ducking_stool.jpg': 'center 48%',
        'cornwall_smugglers_cove_coast.jpg': 'center 52%',
        'eighteenth_century_mail_stagecoach.jpg': 'center 50%',
        'british_convict_prison_hulk_ship.jpg': 'center 52%',
        'fingerprint_whorl_forensic_card.jpg': 'center 45%',
      },
      refStripPage14Label: 'Page 14: How Justice Changed',
      page14: {
        headLeft: 'The Big Picture • AD 43 to Today',
        headRight: 'How Justice Changed',
        title: 'How Justice Changed in Britain',
        subtitle: 'Compare Roman and Saxon courts, Magna Carta, Bloody Code hangings, Peelers, and modern DNA science.',
        eras: CRIME_FOUR_ERAS,
        partnerChecks: CRIME_PARTNER_CHECKS,
      },
      page15: {
        headLeft: 'Illustrated Glossary',
        headRight: 'Picture Word Bank',
        title: 'Picture Word Bank',
        subtitle: 'Match each Crime & Punishment word with its primary artefact or place, and clap the syllables aloud.',
        cards: CRIME_PICTURE_WORD_BANK,
      },
      page16: {
        headLeft: 'Crime & Punishment Timeline',
        title: 'Crime & Punishment Timeline',
        subtitle: 'Six Turning Points From Twelve Tables to DNA Forensics',
        milestones: CRIME_MILESTONES,
        bigIdeas: CRIME_BIG_IDEAS,
      },
    },
    nativePrintGraphics: {
      'crime_punishment_britain_map_ks2.png': (captionText) => `
        <figure class="native-graphic-card d3-native-map d3-crime-map">
          <div class="d3-map-svg-wrap">
            ${buildCrimePunishmentVectorMapSvg()}
          </div>
          <div class="d3-map-key">
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-crime"></span>Britain (AD 43–Present)</span>
            <span class="d3-key-item"><span class="d3-swatch d3-swatch-outside"></span>Ireland &amp; Neighbours</span>
            <span class="d3-key-item"><span class="d3-dot-swatch" style="background:#1e3a5f"></span>Courts, Sanctuary, Smugglers &amp; Forensics</span>
          </div>
          <figcaption class="plate-caption">${esc(captionText)}</figcaption>
        </figure>`,
    },
    extraCss: `
    .d3-swatch-crime {
      background: #fef3c7;
      border: 1.2px solid #1e3a5f;
    }
    .unit-ks2_crime_and_punishment #page-2 .d3-map-svg-wrap {
      height: 70mm;
    }
    .unit-ks2_crime_and_punishment #page-2 .lead-prose .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_crime_and_punishment #page-2 .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_crime_and_punishment .words-spot-strip {
      gap: 1.35mm;
      padding: 1.3mm 1.9mm;
    }
    .unit-ks2_crime_and_punishment .words-spot-hdr {
      font-size: 8.2pt;
    }
    .unit-ks2_crime_and_punishment .words-spot-ref {
      font-size: 7.5pt;
    }
    .unit-ks2_crime_and_punishment .words-spot-list {
      gap: 0.85mm;
      font-size: 7.85pt;
    }
    .unit-ks2_crime_and_punishment .spot-pill {
      padding: 0.65mm 1.25mm;
    }
    `,
  };
};
