#!/usr/bin/env node
/**
 * scripts/render_literary_companion_booklets.cjs
 *
 * HISTORYSTEP — EDITORIAL SADDLE-STITCH LITERARY COMPANION ENGINE (v3)
 * Compiles Magazine-Grade Home Reading & Tutor-Time Anthologies + A3 Saddle-Stitch PDFs
 * across all 26 KS2 & KS3 units (159 authentic stories, poems, myths & eyewitness voices).
 *
 * v3 Pupil-First Editorial Architecture:
 *   - Magazine/keepsake Front Cover (zero Step 1/2/3 admin clutter or front-cover forms)
 *   - "Step Into [Era]" Editorial Opener on 12p & 16p (replaces dry Part A bibliography & Part B 14-term wall)
 *   - Two-Zone Narrative-First Story Spreads:
 *       * 126mm main reading column (~58–64 chars/line BDA measure, warm #fdfaf3 cream wash, 3-line Drop Cap)
 *       * 55mm outer companion margin (artwork plate + borderless "Word Whispers" + Listen Aloud QR)
 *       * Relaxed conversational "After You Read · Spark a Chat" footer (zero compliance initials strips)
 *   - Playful "Story Detective" back-page puzzles (or dignified "Reflect & Remember" on `the_shoah`)
 *   - Concise Family & Tutor Talking Sparks + Answer Key + discreet 7.5pt Archival Colophon + Back Nameplate
 *   - Self-hosted offline fonts served over ephemeral 127.0.0.1 HTTP server (zero Google Fonts CDN calls)
 *   - 0 active classroom freezes (all KS3 desk-copy freezes lifted 26 Dec 2026)
 *   - `pdf-parse` physical page count assertion (`8p`, `12p`, `16p`) + `0px` DOM overflow gate
 *
 * Usage:
 *   node scripts/render_literary_companion_booklets.cjs            # Compiles all KS2 & KS3 units
 *   node scripts/render_literary_companion_booklets.cjs <unit_id>  # Compiles specific unit(s)
 *   node scripts/render_literary_companion_booklets.cjs --include-frozen
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');
const sharp = require('sharp');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const LC_DIR = path.join(DATA_DIR, 'literary_companions');
const EDITORIAL_PATH = path.join(DATA_DIR, 'literary_companion_editorial.json');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PUB_PDF_DIR = path.join(PUBLIC_DIR, 'pdfs');

fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

// Active classroom desk-copy freezes (all KS3 freezes lifted 26 Dec 2026)
const FROZEN_UNITS = new Set();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function startLocalStaticServer(publicDir) {
  return new Promise((resolve, reject) => {
    const resolvedRoot = path.resolve(publicDir);
    const server = http.createServer((req, res) => {
      try {
        const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        let rel = urlPath.replace(/^\/+/, '');
        if (!rel) rel = 'index.html';
        const filePath = path.resolve(resolvedRoot, rel);
        if (!filePath.startsWith(resolvedRoot)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(err.message);
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

// Canonical 26 KS2 & KS3 units with era palettes & Eyes-First verified cover plates
const UNIT_ANTHOLOGY_CONFIG = {
  // --- KEY STAGE 2 (12 Units) ---
  ks2_stone_to_iron_age: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Stone Age to Iron Age Britain',
    dates: 'c. 800,000 BC – AD 43',
    subtitle: 'Hunter-Gatherers, Skara Brae, Stonehenge, Bronze Age & Celtic Hillforts',
    accent: '#b45309',
    accentDark: '#92400e',
    accentSoft: '#fef3c7',
    accentTint: '#fffbeb',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_stone_to_iron_age/assets/banner_unit_hero.jpg',
    heroCaption: 'Solstice sunrise shining between the giant sarsen trilithons at Stonehenge on Salisbury Plain.',
    expectedPages: 8,
  },
  ks2_ancient_egypt: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Ancient Egypt',
    dates: 'c. 3100 – 30 BC',
    subtitle: 'The River Nile, Great Pyramids, Hieroglyphs, Pharaohs & The Afterlife',
    accent: '#1d4ed8',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_ancient_egypt/assets/banner_unit_hero.jpg',
    heroCaption: 'The three Great Pyramids of Giza rising beside smaller queens’ pyramids on the desert plateau.',
    expectedPages: 8,
  },
  ks2_ancient_greece: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Ancient Greece',
    dates: 'c. 800 – 146 BC',
    subtitle: 'City-States, Athenian Democracy, Myths, Persian Wars & Lasting Legacy',
    accent: '#0369a1',
    accentDark: '#075985',
    accentSoft: '#e0f2fe',
    accentTint: '#f0f9ff',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_ancient_greece/assets/banner_unit_hero.jpg',
    heroCaption: 'Marble Doric columns of the Parthenon crowning the Acropolis hill above Athens.',
    expectedPages: 8,
  },
  ks2_early_islamic_baghdad: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Early Islamic Civilisation',
    dates: 'c. AD 750 – 1258',
    subtitle: 'The Round City of Baghdad, House of Wisdom, Silk Roads & Science',
    accent: '#047857',
    accentDark: '#065f46',
    accentSoft: '#d1fae5',
    accentTint: '#ecfdf5',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_early_islamic_baghdad/assets/banner_unit_hero.jpg',
    heroCaption: 'Carved arches and gold-leaf floral mosaics from the Early Islamic Golden Age.',
    expectedPages: 8,
  },
  ks2_maya_civilisation: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'The Ancient Maya',
    dates: 'c. 2000 BC – AD 1500',
    subtitle: 'Rainforest Cities, Step Pyramids, Calendar Maths, Cacao & Living Maya',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_maya_civilisation/assets/banner_unit_hero.jpg',
    heroCaption: 'The stepped limestone pyramid of El Castillo with carved serpent balustrades at Chichén Itzá.',
    expectedPages: 8,
  },
  ks2_crime_and_punishment: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Crime & Punishment Through Time',
    dates: 'AD 43 – Present',
    subtitle: 'Roman Curse Tablets, Saxon Wergild, Robin Hood, 1605 Plot, Newgate & Forensics',
    accent: '#1d4ed8',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_crime_and_punishment/assets/banner_unit_hero.jpg',
    heroCaption: 'Gilded statue of Lady Justice atop the Old Bailey Central Criminal Court in London.',
    expectedPages: 8,
  },
  ks2_kingdom_of_benin: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'The Kingdom of Benin',
    dates: 'c. AD 900 – 1897',
    subtitle: 'Rainforest Earthworks, Oba Ewuare, Igun Brass Casters, Queen Idia & 1897 Voices',
    accent: '#9a3412',
    accentDark: '#7c2d12',
    accentSoft: '#ffedd5',
    accentTint: '#fff7ed',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_kingdom_of_benin/assets/banner_unit_hero.jpg',
    heroCaption: 'Sixteenth-century royal Benin cast brass plaque showing Edo chiefs in coral regalia.',
    expectedPages: 8,
  },
  ks2_victorian_britain: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 4 to 6 Literary Anthology',
    cleanTitle: 'Victorian Britain',
    dates: '1837 – 1901',
    subtitle: 'Queen Victoria’s Train, Sarah Gooder’s Pit Testimony, Oliver Twist, Schools & 1851',
    accent: '#3730a3',
    accentDark: '#312e81',
    accentSoft: '#e0e7ff',
    accentTint: '#eef2ff',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_victorian_britain/assets/banner_unit_hero.jpg',
    heroCaption: 'William Powell Frith’s The Railway Station (1862), capturing Victorian families at Paddington.',
    expectedPages: 8,
  },
  ks2_local_history_detective: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Primary Literary Anthology',
    cleanTitle: 'History on Our Doorstep',
    dates: 'AD 43 – Present',
    subtitle: 'Steel Survey Chains, Red Postboxes, 1876 Logbooks, Adlestrop & Memorials',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_local_history_detective/assets/banner_unit_hero.jpg',
    heroCaption: 'Historic stone packhorse bridge and limestone cottages showing layered local heritage.',
    expectedPages: 8,
  },
  ks2_romans: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'The Romans in Britain',
    dates: '55 BC – AD 410',
    subtitle: 'Invasion, Queen Boudicca, Hadrian’s Wall, Roman Towns & Legacy',
    accent: '#b91c1c',
    accentDark: '#991b1b',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_romans/assets/banner_unit_hero.jpg',
    heroCaption: 'Roman legionaries in segmented iron armour locking curved rectangular shields.',
    expectedPages: 8,
  },
  ks2_anglo_saxons_vikings: {
    stage: 'KS2',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'Anglo-Saxons & Vikings',
    dates: 'AD 410 – 1066',
    subtitle: 'Mead-Halls, Sutton Hoo, Lindisfarne, Alfred the Great, Jorvik & Maldon',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_anglo_saxons_vikings/assets/banner_unit_hero.jpg',
    heroCaption: 'Reconstructed clinker-built oak Viking longship beneath a square red woollen sail.',
    expectedPages: 8,
  },
  ks2_ww2: {
    stage: 'KS2',
    unitWord: 'Lesson',
    stageLabel: 'Key Stage 2 · Years 5 & 6 Literary Anthology',
    cleanTitle: 'World War II & The Home Front',
    dates: '1933 – 1945',
    subtitle: 'Evacuation, Kindertransport, The Blitz, Rationing, Bletchley Park & Peace',
    accent: '#1d4ed8',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#0f172a',
    heroImage: '/units/ks2_ww2/assets/banner_unit_hero.jpg',
    heroCaption: 'Operation Pied Piper (September 1939) — children carrying satchels and gas-mask boxes to evacuation trains.',
    expectedPages: 16,
  },

  // --- KEY STAGE 3 (14 Units) ---
  water_and_sanitation: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7 Literary & Eyewitness Anthology',
    cleanTitle: 'Water & Sanitation Through Time',
    dates: 'c. AD 43 – 1900',
    subtitle: 'Roman Aqueducts, Medieval Conduits, King Cholera, John Snow & Bazalgette',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    heroBg: '#f8fafc',
    heroImage: '/images/ks3_was/was_l5_s0_snow_cholera_spot_map_1854.jpg',
    heroCaption: 'Dr John Snow’s 1854 Soho spot map plotting cholera deaths clustered around the Broad Street pump.',
    expectedPages: 8,
  },
  medieval_england: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7 Literary & Eyewitness Anthology',
    cleanTitle: 'Medieval England',
    dates: '1066 – 1485',
    subtitle: 'Hastings, Domesday Book, Thomas Becket, Magna Carta & 1381 Peasants’ Revolt',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#f5efe6',
    heroImage: '/images/ks3_med7/med7_l1_s4_bayeux_harold_death_scene57.jpg',
    heroCaption: 'Scene 57 of the 11th-century Bayeux Tapestry depicting the climax of the Battle of Hastings (1066).',
    expectedPages: 8,
  },
  monarchy_religion_power: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'Crown, Church & Parliament',
    dates: '1517 – 1689',
    subtitle: 'Tudor Reformation, Spanish Armada, Civil War, Republic & 1689 Bill of Rights',
    accent: '#9a3412',
    accentDark: '#7c2d12',
    accentSoft: '#ffedd5',
    accentTint: '#fff7ed',
    heroBg: '#1c1917',
    heroImage: '/images/family_of_henry_viii_c1545.jpg',
    heroCaption: 'The Family of Henry VIII (c. 1545, Royal Collection).',
    expectedPages: 8,
  },
  first_british_empire: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'The First British Empire',
    dates: '1600 – 1838',
    subtitle: 'Mughal India, Equiano, Queen Nanny’s Maroons, Boston 1773 & 1838 Emancipation',
    accent: '#1e40af',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#f3ebdc',
    heroImage: '/images/first_british_empire/battle_of_plassey_1757.jpg',
    heroCaption: 'Eighteenth-century engraved plan of the Battle of Plassey along the Bhagirathi River (1757).',
    expectedPages: 12,
  },
  age_of_revolutions: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Years 8 & 9 Literary & Eyewitness Anthology',
    cleanTitle: 'Age of Revolutions & Votes for Women',
    dates: '1789 – 1928',
    subtitle: 'Versailles, Dickens, Moscow 1812, Shelley, Princess Sophia, Jane Warton & Canary Girls',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#1c1917',
    heroImage: '/images/age_of_revolutions/l01_banner_bastille_1789.jpg',
    heroCaption: 'Jean-Pierre Houël, The Storming of the Bastille, 14 July 1789 (Bibliothèque nationale de France).',
    expectedPages: 12,
  },
  industrialisation_and_empire: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'Industrialisation, Power & Protest',
    dates: '1750 – 1900',
    subtitle: 'Blake’s London, Mill Orphans, Dickens’s Coketown, Peterloo & Chartism',
    accent: '#b45309',
    accentDark: '#92400e',
    accentSoft: '#fef3c7',
    accentTint: '#fffbeb',
    heroBg: '#0f172a',
    heroImage: '/images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg',
    heroCaption: 'Philipp Jakob Loutherbourg, Coalbrookdale by Night (1801), blast furnaces lighting Ironbridge Gorge.',
    expectedPages: 8,
  },
  second_british_empire: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'The Second British Empire & Decolonisation',
    dates: '1783 – 1965',
    subtitle: 'Steam & Suez, Indian Weavers, 1857, Kipling vs Labouchère, Congo Ledgers & 1947–57 Independence',
    accent: '#881337',
    accentDark: '#4c0519',
    accentSoft: '#ffe4e6',
    accentTint: '#fff1f2',
    heroBg: '#f5efe2',
    heroImage: '/images/imperial_federation_map.jpg',
    heroCaption: 'Walter Crane’s 1886 Graphic map showing the extent of the Victorian British Empire.',
    expectedPages: 8,
  },
  australia: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'Invasion & Survival in Australia',
    dates: '1768 – 1901',
    subtitle: 'Kamay 1770, First Fleet, Pemulwuy’s Resistance, Bush Ballads & Eureka Stockade',
    accent: '#0369a1',
    accentDark: '#075985',
    accentSoft: '#e0f2fe',
    accentTint: '#f0f9ff',
    heroBg: '#0f172a',
    heroImage: '/images/prison_hulks.jpg',
    heroCaption: 'Late 18th-century painting of British naval prison hulks moored prior to transportation.',
    expectedPages: 8,
  },
  great_war: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'Causes of the Great War',
    dates: '1871 – 1914',
    subtitle: 'Sleepwalkers, Congo Greed, North Sea Fog, Sarajevo’s Wrong Turn & August 1914',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    heroBg: '#f1f5f9',
    heroImage: '/images/great_war_cover.jpg',
    heroCaption: 'Royal Navy turbine battleship HMS Dreadnought (1906) steaming at sea during the naval race.',
    expectedPages: 8,
  },
  great_war_part2: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'The Course of the Great War',
    dates: '1914 – 1919',
    subtitle: 'Recruitment, Western Front Trenches, Empire Troops, Home Front & Versailles',
    accent: '#b91c1c',
    accentDark: '#991b1b',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#1c1917',
    heroImage: '/images/sargent_gassed_1919.jpg',
    heroCaption: 'John Singer Sargent’s 1919 canvas Gassed (Imperial War Museum).',
    expectedPages: 8,
  },
  the_shoah: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Eyewitness & Testimony Anthology',
    cleanTitle: 'The Shoah',
    dates: '1933 – 1945',
    subtitle: 'Pre-War Jewish Life, Dresden Diaries, Oyneg Shabes, Resistance & Survivor Memory',
    accent: '#1e3a8a',
    accentDark: '#172554',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#1c1917',
    heroImage: '/images/the_shoah/shoah_gr0_vilna_yiddish_youth_journal_1926.jpg',
    heroCaption: 'October 1926 cover of the Vilna Yiddish youth magazine Grininke beymelekh ("Little Green Trees").',
    expectedPages: 12,
  },
  cold_war: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'The Cold War & Global Flashpoints',
    dates: '1945 – 1991',
    subtitle: 'Long Telegram, Potsdam, Candy Parachutes, Submarine B-59, Vietnam & 1989',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    heroBg: '#0f172a',
    heroImage: '/images/cold_war_cover.jpg',
    heroCaption: 'The Berlin Wall in 1986: graffiti on the western face beside East German border patrols.',
    expectedPages: 12,
  },
  post_war_britain: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'Rights, Protest & Post-War Britain',
    dates: '1897 – 1995',
    subtitle: 'Holloway Boots, NHS Midnight, Windrush, Bristol Buses, Aldermaston & Grunwick',
    accent: '#1d4ed8',
    accentDark: '#1e3a8a',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#f5efe2',
    heroImage: '/images/post_war_britain_cover.jpg',
    heroCaption: 'Abram Games’s 1951 South Bank Exhibition guide cover for the Festival of Britain.',
    expectedPages: 8,
  },
  us_civil_rights: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'US Civil Rights & Global Protest',
    dates: '1954 – 1968',
    subtitle: 'Emmett Till, Montgomery, Woolworth’s, Birmingham, Selma, Harlem & Bristol 1963',
    accent: '#1e3a8a',
    accentDark: '#172554',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#0f172a',
    heroImage: '/images/usa_march_on_washington_leaders.jpg',
    heroCaption: 'Civil rights leaders linking arms at the 28 August 1963 March on Washington (NARA).',
    expectedPages: 12,
  },
  interwar_ww2: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'Interwar Europe & World War II',
    dates: '1919 – 1945',
    subtitle: 'Rome 1922, Haile Selassie, Blitz Tube Shelters, Henry V & D-Day, Burma & Hiroshima',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#1c1917',
    heroImage: '/images/interwar_ww2/l03_banner_tube_shelter_1940.jpg',
    heroCaption: 'Londoners sheltering overnight on an Underground platform during the 1940 Blitz (Imperial War Museum).',
    expectedPages: 8,
  },
  medieval_world_connected: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7/8 Literary & Eyewitness Anthology',
    cleanTitle: 'The Medieval World Connected',
    dates: 'c. 900 – 1500',
    subtitle: 'Lubna of Córdoba, Sindbad, Anna Komnene, Usama in Outremer, Mansa Musa & Kilwa',
    accent: '#92400e',
    accentDark: '#78350f',
    accentSoft: '#fef3c7',
    accentTint: '#fffbeb',
    heroBg: '#1c1917',
    heroImage: '/images/medieval_world_connected/l02_banner_maqamat_dhow_ship.jpg',
    heroCaption: 'Medieval Arabic manuscript illustration showing sailors steering a stitched-plank dhow across the Indian Ocean.',
    expectedPages: 8,
  },
  pre_1066_britain: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7 Literary & Eyewitness Anthology',
    cleanTitle: 'Before 1066: Early Britain',
    dates: 'c. 400 BC – Jan 1066',
    subtitle: 'Bath Curse Tablets, Exeter Book Riddles, Alfred’s Letter, Cnut & the Sea, and Queen Emma’s Book',
    accent: '#7c2d12',
    accentDark: '#431407',
    accentSoft: '#ffedd5',
    accentTint: '#fff7ed',
    heroBg: '#1c1917',
    heroImage: '/images/pre_1066_britain/pre1066_cover_hero.jpg',
    heroCaption: 'The Roman Baths at Aquae Sulis, Bath (Diego Delso, CC BY-SA 4.0).',
    expectedPages: 8,
  },
  medieval_lives_and_wars: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7 Literary & Eyewitness Anthology',
    cleanTitle: 'Medieval Lives, Faith, Women & Divided Kingdoms',
    dates: '1100 – 1485',
    subtitle: 'Salisbury Doom Paintings, Paston Family Letters, Bruce & Bannockburn, Joan of Arc, and Bosworth 1485',
    accent: '#7f1d1d',
    accentDark: '#450a0a',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#1c1917',
    heroImage: '/images/medieval_lives_and_wars/mlw_cover_hero.jpg',
    heroCaption: 'Conwy Castle, built under King Edward I’s Iron Ring in North Wales (CC BY-SA).',
    expectedPages: 8,
  },
  ks3_migration_britain: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 7 Literary & Eyewitness Anthology',
    cleanTitle: 'Migration to Britain Through Time',
    dates: 'c. AD 43 – 1905',
    subtitle: 'Regina & Barates, John Kempe, John Blanke, Ignatius Sancho, Israel Zangwill & Daniel Defoe',
    accent: '#1e3a5f',
    accentDark: '#0f284e',
    accentSoft: '#dbeafe',
    accentTint: '#eff6ff',
    heroBg: '#0f172a',
    heroImage: '/images/migrants_britain/l05_banner_visscher_london_bridge_1616.jpg',
    heroCaption: 'Claes Jansz. Visscher’s 1616 panoramic engraving of London Bridge and the River Thames (Public Domain).',
    expectedPages: 8,
  },
  stuarts_civil_war: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'A World Turned Upside Down',
    dates: '1603 – 1689',
    subtitle: 'Gunpowder Plot, St Giles’ Stool, Putney Voices, John Gaule, Milton’s Sonnet & Pepys’s Fire',
    accent: '#7f1d1d',
    accentDark: '#450a0a',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#1c1917',
    heroImage: '/images/stuarts_civil_war/scw_great_fire_london_1666.jpg',
    heroCaption: 'The Great Fire of London, 1666 (Dutch School, Museum of London, Public Domain).',
    expectedPages: 8,
  },
  early_modern_empires: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 8 Literary & Eyewitness Anthology',
    cleanTitle: 'Gunpowder & Oceanic Empires',
    dates: 'c. 1450 – 1750',
    subtitle: 'Hurrem Sultan’s Letters, Nur Jahan’s Hunt, Malindi’s Giraffe, Galileo’s Moons, Guaman Poma & Marvell’s Bermudas',
    accent: '#9a3412',
    accentDark: '#7c2d12',
    accentSoft: '#ffedd5',
    accentTint: '#fff7ed',
    heroBg: '#1c1917',
    heroImage: '/images/early_modern_empires/eme_l1_constantinople_1453.jpg',
    heroCaption: 'Fausto Zonaro, Sultan Mehmed II advancing toward Constantinople in 1453 (Public Domain).',
    expectedPages: 8,
  },
  russia_china_revolutions: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Year 9 Literary & Eyewitness Anthology',
    cleanTitle: 'Revolutions of the East: Russia & China',
    dates: '1900 – 1976',
    subtitle: '1905 Workers’ Petition, Akhmatova’s Prison Queue, Lu Xun’s Rickshaw, 1950s Night Classes, Sent-Down Youth & John Reed',
    accent: '#991b1b',
    accentDark: '#7f1d1d',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    heroBg: '#18181b',
    heroImage: '/images/russia_china_revolutions/rcr_l1_petrograd_feb_1917.jpg',
    heroCaption: 'Crowds gathered beside snow-covered street barricades in Petrograd during February 1917 (Public Domain).',
    expectedPages: 8,
  },
  ks3_local_history_detective: {
    stage: 'KS3',
    unitWord: 'Enquiry',
    stageLabel: 'Key Stage 3 · Local History Anthology',
    cleanTitle: 'Local History Detective Toolkit',
    dates: 'AD 43 – Present',
    subtitle: 'Milton Keynes Fields, Dundee Mills, Belfast Fire Engines, Tiger Bay Tapes & Two Contested Plinths',
    accent: '#0369a1',
    accentDark: '#0c4a6e',
    accentSoft: '#e0f2fe',
    accentTint: '#f0f9ff',
    heroBg: '#0f172a',
    heroImage: '/images/ks3_local_history_detective/lhd_l1_bradwell_abbey.jpg',
    heroCaption: 'St Mary’s Chapel at Bradwell Abbey, preserved inside Milton Keynes parkland (CC BY-SA 3.0).',
    expectedPages: 8,
  },
};

const ALL_UNIT_IDS = Object.keys(UNIT_ANTHOLOGY_CONFIG);
const EDITORIAL_BANK = fs.existsSync(EDITORIAL_PATH)
  ? JSON.parse(fs.readFileSync(EDITORIAL_PATH, 'utf8'))
  : {};

const imageCache = new Map();
async function getOptimizedBase64Asset(relUrl, maxWidth = 760) {
  if (!relUrl) return { dataUri: '', aspectRatio: 1.5 };
  const cacheKey = `${relUrl}::${maxWidth}`;
  if (imageCache.has(cacheKey)) return imageCache.get(cacheKey);

  const clean = String(relUrl).replace(/^\//, '');
  let p = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(p)) p = path.join(ROOT_DIR, clean);
  if (!fs.existsSync(p)) throw new Error(`Missing visual asset on disk: ${relUrl}`);

  try {
    const meta = await sharp(p).metadata();
    const aspectRatio = meta.width && meta.height ? +(meta.width / meta.height).toFixed(3) : 1.5;
    const buf = await sharp(p)
      .flatten({ background: '#ffffff' })
      .resize({ width: maxWidth, withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    const res = { dataUri: `data:image/jpeg;base64,${buf.toString('base64')}`, aspectRatio };
    imageCache.set(cacheKey, res);
    return res;
  } catch (_) {
    const ext = path.extname(p).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    const res = {
      dataUri: `data:${mime};base64,${fs.readFileSync(p).toString('base64')}`,
      aspectRatio: 1.5,
    };
    imageCache.set(cacheKey, res);
    return res;
  }
}

async function generateQrDataUri(url) {
  return QRCode.toDataURL(url, {
    width: 168,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0f172a', light: '#ffffff' },
  });
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/&lt;(\/?(?:strong|em|i|b))&gt;/gi, '<$1>')
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
}

function formatInlineHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .trim();
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely bolds the first occurrence of each vocab term inside HTML text nodes only,
 * linking the narrative text lightly to the margin "Word Whispers".
 */
function highlightVocabInHtml(html, vocabList) {
  if (!html || !Array.isArray(vocabList) || vocabList.length === 0) return html;
  const searchTargets = [];
  for (const v of vocabList) {
    const raw = String(v.term || '').trim();
    if (!raw) continue;
    // Strip parenthetical dates/clarifiers like "(1948–49)" or "('Uncle Wiggly Wings')" for matching
    const cleanTerm = raw.replace(/\s*\([^)]*\)/g, '').trim();
    if (cleanTerm.length >= 3) searchTargets.push(cleanTerm);
    // Also allow matching short secondary term after '&' or '/'
    const parts = cleanTerm.split(/\s*(?:&|\/|vs)\s*/i).map((p) => p.trim()).filter((p) => p.length >= 4);
    if (parts.length > 1) searchTargets.push(...parts);
  }
  const seenTerms = new Set();
  const segments = html.split(/(<[^>]+>)/g);

  for (const term of searchTargets) {
    const normKey = term.toLowerCase();
    if (seenTerms.has(normKey)) continue;
    const rx = new RegExp(`\\b(${escapeRegex(term)})\\b`, 'i');
    let insideStrong = false;
    let replaced = false;
    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      const seg = segments[sIdx];
      if (seg.startsWith('<')) {
        if (/^<strong\b/i.test(seg)) insideStrong = true;
        else if (/^<\/strong>/i.test(seg)) insideStrong = false;
        continue;
      }
      if (insideStrong || replaced) continue;
      if (rx.test(seg)) {
        segments[sIdx] = seg.replace(rx, '<strong class="whisper-anchor">$1</strong>');
        replaced = true;
        seenTerms.add(normKey);
        break;
      }
    }
  }
  return segments.join('');
}

function formatExtractHtml(rawExtract, vocabList) {
  const cleaned = String(rawExtract || '')
    .replace(/<div class="reading-glossary"[\s\S]*?<\/div>/gi, '')
    .replace(/<div style="background: #f8fafc;[\s\S]*?<\/div>/gi, '')
    .trim();
  const normalized = formatInlineHtml(cleaned);
  const chunks = normalized
    .split(/(?:<br\s*\/?>\s*){2,}|\n\n+/)
    .map((c) => c.trim())
    .filter(Boolean);

  let appliedDropCap = false;
  return chunks
    .map((chunk) => {
      if (/^<div\s+class=["']reading-stanza["']/i.test(chunk)) {
        return highlightVocabInHtml(chunk, vocabList);
      }
      let inner = highlightVocabInHtml(chunk, vocabList);
      // Only add drop cap on the first narrative paragraph when it starts cleanly with an ASCII letter A-Z
      if (!appliedDropCap) {
        appliedDropCap = true;
        const plainStart = inner.replace(/<[^>]+>/g, '').trimStart();
        if (/^[A-Za-z]/.test(plainStart)) {
          inner = inner.replace(/^(\s*(?:<[^>]+>\s*)*)([A-Za-z])/, '$1<span class="drop-cap">$2</span>');
          return `<p class="story-para has-drop-cap">${inner}</p>`;
        }
      }
      return `<p class="story-para">${inner}</p>`;
    })
    .join('\n');
}

function resolveVoiceBadge(item) {
  const mode = item.literary_mode || item.provenance_tier || '';
  if (mode === 'storied_micro_history') {
    return { short: 'True Story', medium: 'True Story', full: 'True Historical Story' };
  }
  if (mode === 'verbatim_literature') {
    return { short: 'Classic Verse', medium: 'Literature & Verse', full: 'Classic Literature & Verse' };
  }
  if (mode === 'scholarly_summary') {
    return { short: 'Historical Lens', medium: 'Historical Lens', full: 'Historical Perspective' };
  }
  return { short: 'Eyewitness', medium: 'Eyewitness Voice', full: 'Eyewitness Voice' };
}

function cleanTabLabel(item, idx) {
  return String(item.short_tab_title || item.book_title || `Story ${idx + 1}`)
    .replace(/^\d+\.\s*/, '')
    .replace(/^(?:Enquiry|Lesson)\s*\d+\s*[:\-–—.]\s*/i, '')
    .trim();
}

function sanitizeDisplayCredit(item, edStory) {
  if (edStory && edStory.printCredit) return edStory.printCredit;
  return String(item.author || '')
    .replace(/The History Revision Hub\s*[·•-]?\s*/gi, '')
    .replace(/HistoryStep\s*[·•-]?\s*/gi, '')
    .replace(/\(Grounded in ([^)]+)\)/gi, '$1')
    .replace(/^\(([^)]+)\)$/, '$1')
    .replace(/\s+/g, ' ')
    .trim() || 'Historical Archive';
}

function trimToClause(text, maxChars = 88) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const sub = s.slice(0, maxChars);
  const punct = Math.max(sub.lastIndexOf('—'), sub.lastIndexOf(';'), sub.lastIndexOf(','), sub.lastIndexOf(' '));
  const cut = punct > Math.floor(maxChars * 0.52) ? sub.slice(0, punct) : sub;
  return cut.replace(/[—;,\s]+$/, '') + '.';
}

function trimSentence(text, maxChars = 155) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const firstSent = s.split(/(?<=[.!?])\s+/)[0] || s;
  if (firstSent.length <= maxChars && firstSent.length >= 45) return firstSent;
  return trimToClause(s, maxChars);
}

const OBVIOUS_ENGLISH_NAMES = new Set([
  'james weldon johnson',
  'paul laurence dunbar',
  'constance lytton',
  'percy bysshe shelley',
  'john lewis gaddis',
  'bertrand russell',
  'winston churchill',
  'harry s truman',
  'charles dickens',
  'william blake',
  'elizabeth fry',
  'sherlock holmes',
  'julius caesar',
  'florence nightingale',
  'colour bar',
  'double standard',
  'tax resistance',
  'black power',
  'sharecropper',
]);

function shouldShowPronunciation(vocabItem, stage) {
  if (!vocabItem || !vocabItem.pronunciation) return false;
  if (stage === 'KS2') return true;
  const termLow = String(vocabItem.term || '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim()
    .toLowerCase();
  if (OBVIOUS_ENGLISH_NAMES.has(termLow)) return false;
  // Omit obvious ASCII plain-English two-word terms with identical simple phonetics at KS3
  if (/^[a-z\s-]+$/.test(termLow) && termLow.split(/\s+/).length >= 2 && !/[^aeiou]{3}|ough|ae|oe|chateau|gaol|suez|stettin|dresden|aldermaston|guillotine/i.test(termLow)) {
    const pron = String(vocabItem.pronunciation || '');
    if (/^(?:[A-Z]+-[a-z]+\s+){1,}/.test(pron) && !/[āēīōū]|AHL|SYE|ZHOH|AYN|GRAH|OY-|SHAH|WOO|DOO|GIL|TUM|KOR|NYOOR/i.test(pron)) {
      return false;
    }
  }
  return true;
}

function resolveVoiceYearTag(item, voice) {
  const raw = String(item.source_type_label || '').trim();
  const yr = raw.match(/\(([^)]+)\)/);
  if (yr && yr[1].length <= 28) {
    return `${voice.short} · ${yr[1]}`;
  }
  const dotParts = raw.split('·').map((s) => s.trim());
  if (dotParts.length > 1 && dotParts[1].length <= 32) {
    return `${voice.short} · ${dotParts[1]}`;
  }
  return voice.short;
}

function buildCompactColophon(items, unitWord) {
  return items
    .map((it, idx) => {
      let cleanNote = String(it.author || '')
        .replace(/The History Revision Hub\s*[·•-]?\s*/gi, '')
        .replace(/HistoryStep\s*[·•-]?\s*/gi, '')
        .replace(/^\s*[·•-]\s*/, '')
        .trim();
      if (/^\([^)]+\)$/.test(cleanNote)) {
        cleanNote = cleanNote.slice(1, -1).trim();
      }
      cleanNote = cleanNote.replace(/^(?:Grounded in|from)\s+/i, '').trim();
      if (!cleanNote || /narrative archive/i.test(cleanNote)) {
        const pNote = String(it.provenance_note || '').replace(/The History Revision Hub/gi, 'HistoryStep').trim();
        const firstSent = pNote.split(/(?<=[.!?])\s+/)[0] || pNote;
        cleanNote = firstSent.replace(/\.$/, '');
      }
      if (cleanNote.length > 105) {
        const paren = cleanNote.match(/^([^(]+\([^)]+\))/);
        if (paren && paren[1].length <= 105) cleanNote = paren[1];
        else cleanNote = cleanNote.split(/[.;]/)[0].trim();
      }
      return `<span><strong>S${idx + 1}:</strong> ${escapeHtml(cleanNote)}</span>`;
    })
    .join(' &nbsp;&middot;&nbsp; ');
}

function buildSharedCss(cfg, tone) {
  const isSolemn = tone === 'solemn';
  return `
    :root {
      --acc: ${cfg.accent};
      --acc-dark: ${cfg.accentDark};
      --acc-soft: ${cfg.accentSoft};
      --acc-tint: ${cfg.accentTint};
      --navy: #0f172a;
      --ink: #1e293b;
      --muted: #475569;
      --parchment: #fdfaf3;
      --parchment-border: #e7decb;
      --rule: #cbd5e1;
      --hero-bg: ${cfg.heroBg || '#0f172a'};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: 210mm 297mm; margin: 0; }
    html, body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: var(--navy);
      background: #cbd5e1;
    }
    body {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .screen-toolbar {
      width: 100%;
      background: var(--navy);
      color: #ffffff;
      padding: 9px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      border-bottom: 3px solid var(--acc);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .screen-toolbar-actions { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }
    .screen-toolbar a, .screen-toolbar button {
      background: #1e293b;
      color: #ffffff;
      border: 1px solid #64748b;
      padding: 5px 11px;
      border-radius: 5px;
      font-size: 8.2pt;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .screen-toolbar a.primary-dl, .screen-toolbar button.primary-print {
      background: var(--acc);
      border-color: rgba(255,255,255,0.35);
    }

    .page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      color: var(--navy);
      margin: 7mm auto;
      padding: 9mm 11mm 8mm 11mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-shadow: 0 8px 26px rgba(15, 23, 42, 0.18);
      position: relative;
    }
    .page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .screen-toolbar { display: none !important; }
      .page {
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
      }
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
      .whisper-item, .teaser-card, .quiz-story-block, .spark-card {
        page-break-inside: avoid;
        break-inside: avoid;
      }
    }

    /* Universal Footer & Editorial Header */
    .ftr {
      height: 18px;
      flex: 0 0 18px;
      border-top: 1px solid var(--rule);
      padding-top: 3px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.4pt;
      color: var(--muted);
      font-weight: 600;
    }
    .ftr > span:first-child {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pg-pill {
      background: var(--navy);
      color: #ffffff;
      font-weight: 800;
      font-size: 7.2pt;
      padding: 1.5px 8px;
      border-radius: 999px;
      margin-left: 10px;
      flex-shrink: 0;
    }

    .subpage-hdr {
      display: flex;
      align-items: stretch;
      gap: 9px;
      margin-bottom: 5px;
      flex-shrink: 0;
    }
    .subpage-num {
      width: 54px;
      background: var(--acc);
      color: #ffffff;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3px 2px;
      flex-shrink: 0;
    }
    .subpage-num small { font-size: 5.8pt; font-weight: 800; letter-spacing: 0.08em; opacity: 0.92; text-transform: uppercase; }
    .subpage-num span { font-size: 14.5pt; font-weight: 900; line-height: 1.08; }
    .subpage-tt {
      flex: 1;
      min-width: 0;
      border-bottom: 2.5px solid var(--acc);
      padding-bottom: 3px;
    }
    .subpage-kicker {
      font-size: 7.0pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      color: var(--acc-dark);
      text-transform: uppercase;
    }
    .subpage-tt h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 14.2pt;
      font-weight: 900;
      color: var(--navy);
      line-height: 1.14;
      margin-top: 1px;
    }
    .subpage-pill {
      align-self: center;
      background: var(--navy);
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* ================= PAGE 1: MAGAZINE CINEMA COVER & VOICE MOSAIC (v3.2) ================= */
    .cover-main {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 8px;
      --hero-rgb: 15, 23, 42;
      --cover-banner-bg: #0f172a;
      --cover-card-dark: #16243d;
      --cover-card-warm: #fffaf0;
      --cover-card-tint: #eff6ff;
      --cover-quote-accent: #1d4ed8;
    }
    .cover-main[data-cover-style="poster_crimson"] {
      --hero-rgb: 38, 12, 19;
      --cover-banner-bg: #260c13;
      --cover-card-dark: #33101a;
      --cover-card-warm: #fef7ed;
      --cover-card-tint: #fef2f2;
      --cover-quote-accent: #991b1b;
    }
    .cover-main[data-cover-style="museum_gold"] {
      --hero-rgb: 28, 22, 15;
      --cover-banner-bg: #1c160f;
      --cover-card-dark: #2a2115;
      --cover-card-warm: #fffbeb;
      --cover-card-tint: #fef3c7;
      --cover-quote-accent: #b45309;
    }
    .cover-main[data-cover-style="atlas_teal"] {
      --hero-rgb: 11, 34, 41;
      --cover-banner-bg: #0b2229;
      --cover-card-dark: #11323c;
      --cover-card-warm: #fdfaf3;
      --cover-card-tint: #ecfdf5;
      --cover-quote-accent: #0f766e;
    }
    .cover-main[data-cover-style="dispatch_cobalt"] {
      --hero-rgb: 15, 23, 42;
      --cover-banner-bg: #0f172a;
      --cover-card-dark: #172554;
      --cover-card-warm: #fdfaf3;
      --cover-card-tint: #eff6ff;
      --cover-quote-accent: #1d4ed8;
    }
    .cover-main[data-tone="solemn"] {
      --hero-rgb: 17, 24, 39;
      --cover-banner-bg: #111827;
      --cover-card-dark: #1e293b;
      --cover-card-warm: #f8fafc;
      --cover-card-tint: #f1f5f9;
      --cover-quote-accent: #334155;
    }
    .cover-main[data-cover-style="poster_crimson"] .cover-h1,
    .cover-main[data-cover-style="museum_gold"] .cover-h1,
    .cover-main[data-tone="solemn"] .cover-h1 {
      font-family: 'Playfair Display', Georgia, serif;
      letter-spacing: -0.01em;
    }
    .cover-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--acc-dark);
      border-bottom: 2px solid var(--navy);
      padding-bottom: 4px;
      text-transform: uppercase;
      gap: 8px;
      flex-shrink: 0;
    }
    .cover-issue-tag {
      background: var(--cover-banner-bg);
      color: #ffffff;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 6.9pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    /* Seamless Lesson-Banner Cinema Hero */
    .cover-cinema-hero {
      position: relative;
      height: 108mm;
      border-radius: 10px;
      overflow: hidden;
      background: var(--cover-banner-bg);
      border-bottom: 4px solid var(--acc);
      display: flex;
      align-items: stretch;
      flex-shrink: 0;
    }
    .cover-cinema-media {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 65%;
      overflow: hidden;
    }
    .cover-cinema-hero.is-portrait-art .cover-cinema-media {
      width: 53%;
    }
    .cover-cinema-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: var(--hero-pos, 50% 30%);
      display: block;
    }
    .cover-cinema-fade {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: linear-gradient(
        90deg,
        rgb(var(--hero-rgb)) 0%,
        rgb(var(--hero-rgb)) 35%,
        rgba(var(--hero-rgb), 0.90) 46%,
        rgba(var(--hero-rgb), 0.44) 60%,
        rgba(var(--hero-rgb), 0.10) 76%,
        rgba(var(--hero-rgb), 0.0) 100%
      );
    }
    .cover-cinema-hero.is-portrait-art .cover-cinema-fade {
      background: linear-gradient(
        90deg,
        rgb(var(--hero-rgb)) 0%,
        rgb(var(--hero-rgb)) 45%,
        rgba(var(--hero-rgb), 0.88) 55%,
        rgba(var(--hero-rgb), 0.30) 68%,
        rgba(var(--hero-rgb), 0.0) 84%
      );
    }
    .cover-cinema-copy {
      position: relative;
      z-index: 2;
      width: 57%;
      padding: 15px 14px 14px 18px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 13px;
      color: #ffffff;
    }
    .cover-cinema-hero.is-portrait-art .cover-cinema-copy {
      width: 54%;
    }
    .cover-kicker {
      font-size: 7.3pt;
      font-weight: 800;
      letter-spacing: 0.09em;
      color: ${isSolemn ? '#93c5fd' : '#fbbf24'};
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .cover-h1 {
      font-family: 'Outfit', 'Inter', sans-serif;
      font-size: 26pt;
      font-weight: 800;
      line-height: 1.04;
      letter-spacing: -0.015em;
      color: #ffffff;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
    }
    .cover-h1.is-short-title {
      font-size: 33pt;
      line-height: 1.02;
    }
    .cover-dates-pill {
      display: inline-block;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.30);
      border-radius: 999px;
      font-family: 'Inter', sans-serif;
      font-size: 8.2pt;
      font-weight: 800;
      color: #f1f5f9;
      padding: 2.5px 10px;
      margin-top: 7px;
    }
    .cover-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 9.6pt;
      line-height: 1.35;
      color: #e2e8f0;
      margin-top: 7px;
      max-width: 96%;
    }
    .cover-hero-hook {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.8pt;
      line-height: 1.36;
      color: #cbd5e1;
      border-left: 3px solid ${isSolemn ? '#93c5fd' : '#fbbf24'};
      padding-left: 9px;
      margin-top: 2px;
    }
    .cover-stat-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 4px;
    }
    .cover-stat-chip {
      background: rgba(255, 255, 255, 0.13);
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 5px;
      padding: 3px 8.5px;
      font-size: 7.2pt;
      font-weight: 700;
      color: #f8fafc;
      white-space: nowrap;
    }
    .cover-cinema-cap {
      position: absolute;
      right: 9px;
      bottom: 8px;
      z-index: 2;
      max-width: 38%;
      background: rgba(10, 15, 26, 0.76);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 5px;
      color: #f1f5f9;
      font-size: 6.6pt;
      line-height: 1.24;
      padding: 3.5px 7px;
      text-align: right;
    }

    /* Floating Per-Story Quote Mosaic */
    .cover-voices-section {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .cover-voices-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid var(--navy);
      padding-bottom: 3px;
      font-size: 7.6pt;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--acc-dark);
      flex-shrink: 0;
    }
    .cover-voices-sub {
      font-size: 7.2pt;
      font-weight: 700;
      color: var(--muted);
      text-transform: none;
      letter-spacing: 0;
    }
    .cover-quote-mosaic {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      gap: 7.5px;
      align-content: stretch;
    }
    .qcard {
      position: relative;
      border-radius: 7px;
      padding: 8.5px 11.5px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 5px;
      min-width: 0;
      border: 1px solid #cbd5e1;
    }
    .qcard.qcard-dark {
      background: var(--cover-card-dark);
      border-color: var(--cover-card-dark);
      border-left: 4.5px solid ${isSolemn ? '#93c5fd' : '#fbbf24'};
      color: #ffffff;
    }
    .qcard.qcard-warm {
      background: var(--cover-card-warm);
      border-color: var(--parchment-border);
      border-left: 4.5px solid var(--cover-quote-accent);
      color: var(--navy);
    }
    .qcard.qcard-tint {
      background: var(--cover-card-tint);
      border-color: var(--parchment-border);
      border-top: 3.5px solid var(--cover-quote-accent);
      color: var(--navy);
    }
    .qcard.qcard-paper {
      background: #ffffff;
      border-color: #cbd5e1;
      border-left: 4px solid var(--navy);
      color: var(--navy);
    }
    .qcard-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }
    .qcard-story-tag {
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--acc-dark);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .qcard.qcard-dark .qcard-story-tag {
      color: ${isSolemn ? '#93c5fd' : '#fbbf24'};
    }
    .qcard-quote {
      position: relative;
      z-index: 1;
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 9.8pt;
      font-weight: 600;
      line-height: 1.32;
      margin: auto 0;
    }
    .qcard.qstyle-display .qcard-quote {
      font-family: 'Playfair Display', Georgia, serif;
      font-style: normal;
      font-weight: 700;
      font-size: 11.2pt;
      line-height: 1.22;
      letter-spacing: -0.005em;
    }
    .qcard.qstyle-modern .qcard-quote {
      font-family: 'Outfit', 'Inter', sans-serif;
      font-style: normal;
      font-weight: 700;
      font-size: 9.7pt;
      line-height: 1.26;
      letter-spacing: -0.01em;
    }
    .cover-main[data-tone="solemn"] .qcard.qstyle-modern .qcard-quote {
      font-family: 'Lora', Georgia, serif;
      font-style: normal;
      font-weight: 600;
      font-size: 9.8pt;
      line-height: 1.3;
    }
    .qcard.qstyle-diary.has-speech-mark::after {
      content: "\\201C";
      position: absolute;
      right: 11px;
      bottom: 4px;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 38pt;
      line-height: 0.85;
      color: var(--cover-quote-accent);
      opacity: 0.085;
      pointer-events: none;
    }
    .qcard .q-pop {
      font-style: normal;
      font-weight: 900;
      font-size: 1.14em;
      color: var(--cover-quote-accent);
      letter-spacing: -0.01em;
    }
    .qcard.qcard-dark .q-pop {
      color: ${isSolemn ? '#bfdbfe' : '#fbbf24'};
    }
    .cover-main[data-tone="solemn"] .qcard .q-pop {
      font-size: 1.03em;
      font-weight: 800;
      text-decoration: underline;
      text-decoration-thickness: 1.5px;
      text-underline-offset: 2px;
    }
    .cover-main[data-tone="solemn"] .qcard.qcard-dark .q-pop {
      color: #dbeafe;
      text-decoration-color: rgba(147, 197, 253, 0.7);
    }
    .qcard.qcard-dark .qcard-quote {
      color: #f8fafc;
    }
    .qcard-foot {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 5px;
      font-family: 'Inter', sans-serif;
    }
    .qcard-speaker {
      font-size: 7.0pt;
      font-weight: 700;
      color: var(--muted);
      line-height: 1.22;
    }
    .qcard.qcard-dark .qcard-speaker {
      color: #cbd5e1;
    }
    .qcard-pg {
      font-family: 'Inter', sans-serif;
      font-size: 7.0pt;
      font-weight: 900;
      background: rgba(15, 23, 42, 0.08);
      color: var(--navy);
      border-radius: 4px;
      padding: 1.5px 6px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .qcard.qcard-dark .qcard-pg {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
    .cover-invite-ribbon {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 7.9pt;
      line-height: 1.28;
      color: var(--ink);
      flex-shrink: 0;
    }

    /* 8p Cover Lower Band: Era Welcome + Teaser Menu (zero Date/Initials) */
    .cover-welcome-strip {
      background: var(--parchment);
      border: 1px solid var(--parchment-border);
      border-left: 4px solid var(--acc);
      border-radius: 6px;
      padding: 5.5px 10px;
      font-family: 'Lora', Georgia, serif;
      font-size: 8.1pt;
      line-height: 1.32;
      color: var(--navy);
      flex-shrink: 0;
    }
    .cover-menu-wrap {
      flex: 1;
      min-height: 0;
      border: 1.5px solid var(--navy);
      border-radius: 7px;
      overflow: hidden;
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }
    .menu-hdr {
      background: var(--cover-banner-bg);
      color: #ffffff;
      padding: 4.5px 11px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.3pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      flex-shrink: 0;
    }
    .menu-row {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 5px 10px;
      border-bottom: 1px solid #e2e8f0;
    }
    .menu-row:last-child { border-bottom: none; }
    .menu-row:nth-child(even) { background: #fafaf9; }
    .menu-pg {
      font-size: 8.3pt;
      font-weight: 900;
      color: var(--acc-dark);
      white-space: nowrap;
      flex-shrink: 0;
      min-width: 11mm;
      text-align: right;
    }
    .menu-tt {
      font-size: 8.7pt;
      font-weight: 800;
      color: var(--navy);
      line-height: 1.2;
    }
    .menu-teaser {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.8pt;
      color: #334155;
      line-height: 1.25;
      margin-top: 1.5px;
    }

    .voice-pill {
      display: inline-block;
      background: var(--acc-tint);
      color: var(--acc-dark);
      border: 1px solid var(--acc);
      border-radius: 4px;
      padding: 1.5px 6px;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* ================= PAGE 2: "STEP INTO [ERA]" EDITORIAL OPENER (12p & 16p) ================= */
    .ifc-main {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 8px;
    }
    .ifc-scene-band {
      background: var(--parchment);
      border: 1.5px solid var(--parchment-border);
      border-left: 4.5px solid var(--acc);
      border-radius: 7px;
      padding: 10px 13px;
      display: grid;
      grid-template-columns: 1fr 27mm;
      gap: 12px;
      align-items: center;
      flex-shrink: 0;
    }
    .ifc-scene-kicker {
      font-size: 7.3pt;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--acc-dark);
      margin-bottom: 4px;
    }
    .ifc-scene-prose {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.7pt;
      line-height: 1.44;
      color: var(--navy);
    }
    .ifc-qr-card {
      border: 1.5px solid var(--navy);
      background: #ffffff;
      border-radius: 6px;
      padding: 4px;
      text-align: center;
    }
    .ifc-qr-card img { width: 20mm; height: 20mm; display: block; margin: 0 auto; }
    .ifc-qr-cap { font-size: 6.7pt; font-weight: 800; color: var(--navy); line-height: 1.18; margin-top: 2px; }

    .ifc-sec-bar {
      background: var(--navy);
      color: #ffffff;
      font-size: 7.3pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      padding: 4.5px 11px;
      border-radius: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }
    .teaser-list-7 {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .teaser-row-7 {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid var(--acc);
      border-radius: 6px;
      padding: 7px 11px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    .teaser-title {
      font-size: 9.2pt;
      font-weight: 800;
      color: var(--navy);
      line-height: 1.22;
    }
    .teaser-credit {
      display: block;
      font-size: 7.4pt;
      font-weight: 700;
      color: var(--acc-dark);
      margin-left: 0;
      margin-top: 1.5px;
    }
    .teaser-hook {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.5pt;
      line-height: 1.3;
      color: var(--ink);
      margin-top: 2.5px;
    }
    .teaser-right-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 3px;
      flex-shrink: 0;
    }
    .teaser-pg-badge {
      background: var(--acc);
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 900;
      padding: 2px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }

    .teaser-grid-11 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6.5px 9px;
    }
    .teaser-card-11 {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid var(--acc);
      border-radius: 5px;
      padding: 6px 9px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 3px;
    }

    /* ================= STORY PAGES: TWO-ZONE MAGAZINE SPREAD ================= */
    .story-main {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .story-run-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid var(--navy);
      padding-bottom: 3px;
      font-size: 7.2pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--acc-dark);
      flex-shrink: 0;
    }
    .story-spread-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 126mm 55mm;
      gap: 7mm;
      align-items: stretch;
    }
    .story-left-col {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .story-head-block {
      flex-shrink: 0;
      border-bottom: 1.5px solid var(--parchment-border);
      padding-bottom: 5px;
    }
    .story-kicker-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 3px;
    }
    .enq-kicker {
      background: var(--acc);
      color: #ffffff;
      font-size: 6.9pt;
      font-weight: 900;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 1.5px 7px;
      border-radius: 3px;
    }
    .voice-kicker-tag {
      font-size: 7.1pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--acc-dark);
    }
    .story-h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 15.8pt;
      font-weight: 900;
      line-height: 1.14;
      color: var(--navy);
    }
    .story-credit-line {
      font-size: 7.9pt;
      font-weight: 700;
      color: var(--acc-dark);
      margin-top: 2px;
    }
    .story-scene-lead {
      font-size: 8.8pt;
      line-height: 1.32;
      color: var(--muted);
      margin-top: 3.5px;
    }

    /* Warm BDA Cream Narrative Canvas */
    .story-extract-canvas {
      flex: 1;
      min-height: 0;
      background: var(--parchment);
      border-top: 2px solid var(--acc);
      border-bottom: 1px solid var(--parchment-border);
      border-radius: 4px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .story-prose {
      width: 100%;
      font-family: 'Lora', Georgia, Cambria, serif;
      font-size: 11.8pt;
      line-height: 1.50;
      color: #0f172a;
      text-align: left;
      hyphens: none;
      -webkit-hyphens: none;
    }
    .story-prose p.story-para {
      margin: 0 0 8px 0;
    }
    .story-prose p.story-para:last-child {
      margin-bottom: 0;
    }
    .story-prose .drop-cap {
      float: left;
      font-family: 'Outfit', 'Inter', sans-serif;
      font-size: 2.75em;
      line-height: 0.84;
      font-weight: 800;
      color: var(--acc);
      padding: 2px 3.5px 0 0;
    }
    .story-prose strong.whisper-anchor {
      font-weight: 700;
      color: var(--navy);
      text-decoration: underline;
      text-decoration-color: rgba(180, 83, 9, 0.28);
      text-underline-offset: 2px;
    }
    .story-prose .reading-stanza {
      padding: 5px 9px;
      margin: 0 0 6.5px 0;
      border-left: 3px solid var(--acc);
      background: #ffffff;
      border-radius: 0 4px 4px 0;
      font-size: 0.90em;
      font-style: italic;
      line-height: 1.40;
    }
    .story-prose .reading-stanza:last-child {
      margin-bottom: 0;
    }

    /* Right Companion Margin (Artwork + Word Whispers + Audio QR) */
    .story-right-margin {
      border-left: 1.5px solid #e2e8f0;
      padding-left: 4.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
    }
    .margin-art-card {
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid #cbd5e1;
      background: var(--navy);
      flex-shrink: 0;
    }
    .margin-art-frame {
      width: 100%;
      height: 36mm;
      background: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
      overflow: hidden;
    }
    .margin-art-frame img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .margin-art-cap {
      background: var(--navy);
      color: #f1f5f9;
      font-size: 6.9pt;
      line-height: 1.24;
      padding: 4.5px 6.5px;
      border-top: 2px solid var(--acc);
    }

    .whispers-block {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4px;
    }
    .whispers-kicker {
      font-size: 7.2pt;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--acc-dark);
      border-bottom: 1.5px solid var(--acc);
      padding-bottom: 2.5px;
    }
    .whisper-item {
      padding: 3.5px 0;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 8.2pt;
      line-height: 1.26;
      color: var(--ink);
    }
    .whisper-item:last-child { border-bottom: none; }
    .whisper-term {
      font-weight: 800;
      color: var(--navy);
    }
    .pron-tag {
      font-family: 'Inter', sans-serif;
      font-size: 7.0pt;
      font-weight: 700;
      color: var(--acc-dark);
      background: var(--acc-tint);
      border: 1px solid var(--acc-soft);
      border-radius: 3px;
      padding: 0 3.5px;
      margin-left: 3px;
    }

    .margin-qr-card {
      background: #f8fafc;
      border: 1.2px solid var(--navy);
      border-radius: 6px;
      padding: 5px 6px;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .margin-qr-card img {
      width: 16.5mm;
      height: 16.5mm;
      display: block;
      flex-shrink: 0;
    }
    .margin-qr-txt {
      font-size: 7.0pt;
      line-height: 1.22;
      color: var(--navy);
    }
    .margin-qr-txt strong {
      display: block;
      font-size: 7.1pt;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--acc-dark);
      margin-bottom: 1px;
    }

    /* Relaxed Conversational Footer (Zero Compliance Checkboxes) */
    .spark-footer {
      border-top: 2px solid var(--acc);
      padding-top: 5px;
      flex-shrink: 0;
    }
    .spark-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .spark-kicker {
      font-size: 7.2pt;
      font-weight: 900;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: var(--acc-dark);
    }
    .spark-ref {
      font-size: 7.1pt;
      font-weight: 700;
      color: var(--muted);
    }
    .spark-3col {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .spark-prompt {
      font-size: 8.1pt;
      line-height: 1.28;
      color: var(--navy);
      display: flex;
      align-items: flex-start;
      gap: 5px;
    }
    .spark-dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--acc);
      color: #ffffff;
      font-size: 6.7pt;
      font-weight: 900;
      flex-shrink: 0;
      margin-top: 1px;
    }

    /* ================= BACK MATTER: STORY DETECTIVE & FAMILY GUIDE ================= */
    .quiz-main, .guide-main {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 6px;
    }
    .quiz-inst-bar {
      background: var(--parchment);
      border: 1px solid var(--parchment-border);
      border-left: 4px solid var(--acc);
      border-radius: 5px;
      padding: 5.5px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8.0pt;
      color: var(--navy);
      flex-shrink: 0;
    }
    .quiz-stack-1col { display: flex; flex-direction: column; gap: 6.5px; }
    .quiz-grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px 9px;
      align-content: start;
    }
    .quiz-story-block {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid var(--acc);
      border-radius: 6px;
      padding: 6px 9px;
    }
    .quiz-story-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
      margin-bottom: 4.5px;
      font-size: 8.2pt;
      font-weight: 800;
      color: var(--navy);
    }
    .code-pill {
      display: inline-block;
      background: var(--acc);
      color: #ffffff;
      font-size: 7.0pt;
      font-weight: 900;
      letter-spacing: 0.03em;
      padding: 1.5px 6px;
      border-radius: 4px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .mcq-card {
      margin-bottom: 4.5px;
      font-size: 8.0pt;
      line-height: 1.26;
      color: var(--navy);
    }
    .mcq-card:last-child { margin-bottom: 0; }
    .mcq-q-stem { font-weight: 700; margin-bottom: 2px; }
    .mcq-opts-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px 8px;
      padding-left: 2px;
      font-size: 7.6pt;
      color: var(--ink);
    }
    .mcq-opts-stack {
      display: flex;
      flex-direction: column;
      gap: 1.5px;
      padding-left: 2px;
      font-size: 7.6pt;
      color: var(--ink);
    }
    .tick-circle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 12px;
      height: 12px;
      border: 1.2px solid var(--navy);
      border-radius: 50%;
      font-size: 6.3pt;
      font-weight: 800;
      margin-right: 4px;
      background: #ffffff;
      color: var(--navy);
      vertical-align: middle;
      flex-shrink: 0;
    }

    /* Back Cover Sparks, Answer Key, Colophon & Reader Nameplate */
    .guide-tip-banner {
      background: var(--parchment);
      border: 1px solid var(--parchment-border);
      border-left: 4px solid var(--acc);
      border-radius: 5px;
      padding: 5px 10px;
      font-size: 8.0pt;
      line-height: 1.28;
      color: var(--ink);
      flex-shrink: 0;
    }
    .sparks-grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 8px;
      align-content: start;
    }
    .spark-card {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-top: 2.5px solid var(--acc);
      border-radius: 5px;
      padding: 5.5px 8px;
      font-size: 8.0pt;
      line-height: 1.28;
      color: var(--ink);
    }
    .spark-card-title {
      font-size: 8.2pt;
      font-weight: 800;
      color: var(--navy);
      margin-bottom: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4px;
    }
    .ans-key-box {
      background: #f8fafc;
      border: 1.2px solid var(--navy);
      border-radius: 5px;
      padding: 5.5px 9px;
      flex-shrink: 0;
    }
    .ans-key-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2.5px;
      margin-bottom: 4px;
      font-size: 7.4pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--navy);
    }
    .ans-key-grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.5px 10px;
      font-size: 7.6pt;
      line-height: 1.24;
      color: var(--ink);
    }
    .colophon-box {
      background: #fafaf9;
      border-top: 1px solid var(--rule);
      padding: 4px 6px 2px 6px;
      font-size: 7.55pt;
      line-height: 1.26;
      color: #64748b;
      flex-shrink: 0;
    }
    .back-nameplate {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 4.5px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 7.8pt;
      font-weight: 700;
      color: var(--navy);
      flex-shrink: 0;
    }
    .blank-line {
      display: inline-block;
      border-bottom: 1.2px solid #475569;
      min-width: 34mm;
      height: 3.2mm;
    }
  `;
}

function formatCoverQuoteHtml(rawText) {
  return escapeHtml(String(rawText || '')).replace(/\*\*([^*\n]+)\*\*/g, '<span class="q-pop">$1</span>');
}

function renderCoverPageHtml(unitId, cfg, edUnit, items, heroAsset, totalPages) {
  const n = items.length;
  const isLongBooklet = n >= 7;
  const storyStartPage = isLongBooklet ? 3 : 2;
  const isPortraitHero = heroAsset.aspectRatio < 1.0;
  const tone = edUnit?.tone || (cfg.stage === 'KS2' ? 'ks2' : 'ks3');
  const isSolemn = tone === 'solemn';
  const coverStyle = edUnit?.coverStyle || 'dispatch_cobalt';
  const heroPos = edUnit?.coverFocalPos || (isPortraitHero ? '50% 20%' : '50% 30%');
  const edStories = Array.isArray(edUnit?.stories) ? edUnit.stories : [];

  const issueLabel = isSolemn
    ? 'Eyewitness & Testimony Anthology'
    : 'Literary & Story Anthology';

  const rawSetter = String(edUnit?.eraSceneSetter || cfg.subtitle).trim();
  const firstSentence = rawSetter.split(/(?<=[.!?])\s+/)[0] || rawSetter;
  const splitPullText = String(
    edUnit?.coverHook || (firstSentence.length <= 215 ? firstSentence : trimSentence(firstSentence, 215))
  ).trim();
  const isShortTitle = String(cfg.cleanTitle || '').trim().length <= 15;

  // Build selected showcase items (all items for <= 7; 7 picks for 11-story `ks2_ww2`)
  let selectedEntries = items.map((it, idx) => ({ it, idx }));
  if (selectedEntries.length > 7) {
    const picked = selectedEntries.filter(({ idx }) => edStories[idx]?.coverPick);
    selectedEntries = picked.length === 7 ? picked : selectedEntries.filter((_, i) => i % 2 === 0 || i === selectedEntries.length - 1).slice(0, 7);
  }

  // Balanced asymmetric grid spans & varied card tones
  const spanMap7 = [7, 5, 5, 7, 4, 4, 4];
  const spanMap6 = [7, 5, 5, 7, 6, 6];
  const spanMap5 = [7, 5, 4, 4, 4];
  const spans =
    selectedEntries.length === 7
      ? spanMap7
      : selectedEntries.length === 6
        ? spanMap6
        : spanMap5;

  const toneCycle7 = ['qcard-dark', 'qcard-warm', 'qcard-tint', 'qcard-paper', 'qcard-warm', 'qcard-dark', 'qcard-tint'];
  const toneCycle6 = ['qcard-dark', 'qcard-warm', 'qcard-tint', 'qcard-paper', 'qcard-paper', 'qcard-warm'];
  const toneCycle5 = ['qcard-dark', 'qcard-warm', 'qcard-tint', 'qcard-paper', 'qcard-tint'];
  const cardTones =
    selectedEntries.length === 7
      ? toneCycle7
      : selectedEntries.length === 6
        ? toneCycle6
        : toneCycle5;

  const styleMap = {
    'qcard-dark': 'qstyle-display',
    'qcard-tint': 'qstyle-modern',
    'qcard-warm': 'qstyle-diary',
    'qcard-paper': 'qstyle-diary',
  };

  const quoteCardsHtml = selectedEntries
    .map(({ it, idx }, pos) => {
      const edS = edStories[idx] || {};
      const quoteText =
        edS.coverQuote ||
        edS.teaser ||
        trimSentence(it.author_context, 92);
      const speakerText =
        edS.coverSpeaker ||
        sanitizeDisplayCredit(it, edS);
      const pg = storyStartPage + idx;
      const span = spans[pos] || 6;
      const toneCls = cardTones[pos] || 'qcard-paper';
      const styleCls = styleMap[toneCls] || 'qstyle-diary';
      const speechCls = String(quoteText).trim().startsWith('“') ? ' has-speech-mark' : '';
      const shortStoryTag = cleanTabLabel(it, idx);
      return `
        <div class="qcard ${toneCls} ${styleCls}${speechCls}" style="grid-column: span ${span};">
          <div class="qcard-head">
            <span class="qcard-story-tag">${escapeHtml(shortStoryTag)}</span>
            <span class="qcard-pg">p. ${pg}</span>
          </div>
          <div class="qcard-quote">${formatCoverQuoteHtml(quoteText)}</div>
          <div class="qcard-foot">
            <span class="qcard-speaker">&mdash; ${escapeHtml(speakerText)}</span>
          </div>
        </div>`;
    })
    .join('');

  const inviteLine = isSolemn
    ? `Open <strong>Page 2</strong> to meet the seven witnesses &middot; Scan any corner QR to hear the UK Narrator aloud &middot; Reflections on <strong>Pages 10–12</strong>.`
    : isLongBooklet
      ? `Start anywhere in 5 minutes &middot; Meet all ${n} voices on <strong>Page 2</strong> &middot; Scan any corner QR for UK Audio &middot; <strong>Story Detective Quiz pp. ${totalPages - 2}–${totalPages - 1}</strong>!`
      : `Start anywhere in 5 minutes &middot; Stories inside on <strong>pp. ${storyStartPage}–${storyStartPage + n - 1}</strong> &middot; Scan any corner QR for our UK Narrator &middot; Family Sparks on <strong>Page ${totalPages}</strong>!`;

  return `
  <section class="page cover-page" data-page="1" data-page-kind="cover">
    <div class="cover-main" data-cover-style="${escapeHtml(coverStyle)}" data-tone="${escapeHtml(tone)}">
      <div class="cover-top-bar">
        <span>HISTORYSTEP &middot; <span data-department-name="The History Department"><span class="school-brand-target" data-department-name="The History Department">The History Department</span></span></span>
        <span class="cover-issue-tag">${escapeHtml(issueLabel)}</span>
      </div>

      <div class="cover-cinema-hero${isPortraitHero ? ' is-portrait-art' : ''}">
        <div class="cover-cinema-media">
          <img src="${heroAsset.dataUri}" style="--hero-pos:${heroPos};" alt="${escapeHtml(cfg.cleanTitle)}" />
        </div>
        <div class="cover-cinema-fade"></div>

        <div class="cover-cinema-copy">
          <div>
            <div class="cover-kicker">${escapeHtml(cfg.stageLabel)}</div>
            <h1 class="cover-h1${isShortTitle ? ' is-short-title' : ''}">${escapeHtml(cfg.cleanTitle)}</h1>
            <div class="cover-dates-pill">${escapeHtml(cfg.dates)} &middot; ${n} Authentic Voices</div>
            <div class="cover-sub">${escapeHtml(cfg.subtitle)}</div>
          </div>

          <div>
            <div class="cover-hero-hook">${escapeHtml(splitPullText)}</div>
            <div class="cover-stat-row">
              <span class="cover-stat-chip">${n} Stories &amp; Voices</span>
              <span class="cover-stat-chip">UK Narrator QR</span>
              <span class="cover-stat-chip">${totalPages}-Page Issue</span>
            </div>
          </div>
        </div>

        ${
          cfg.heroCaption
            ? `<div class="cover-cinema-cap">${escapeHtml(cfg.heroCaption)}</div>`
            : ''
        }
      </div>

      <div class="cover-voices-section">
        <div class="cover-voices-hdr">
          <span>${isSolemn ? `Seven Witnesses &amp; Accounts Inside (pp. ${storyStartPage}–${storyStartPage + n - 1})` : `${selectedEntries.length} Voices Inside This Issue (pp. ${storyStartPage}–${storyStartPage + n - 1})`}</span>
          <span class="cover-voices-sub">Dip in anywhere &middot; Full audio on every page</span>
        </div>

        <div class="cover-quote-mosaic">
          ${quoteCardsHtml}
        </div>
      </div>

      <div class="cover-invite-ribbon">
        <span>${inviteLine}</span>
      </div>
    </div>

    <footer class="ftr">
      <span>HistoryStep &middot; ${escapeHtml(cfg.cleanTitle)} (${escapeHtml(cfg.dates)}) &middot; ${escapeHtml(issueLabel)}</span>
      <span class="pg-pill">Page 1 / ${totalPages}</span>
    </footer>
  </section>`;
}

function renderInsideCoverEditorialHtml(cfg, edUnit, items, hubQrUri, totalPages) {
  const n = items.length;
  const tone = edUnit?.tone || (cfg.stage === 'KS2' ? 'ks2' : 'ks3');
  const isSolemn = tone === 'solemn';
  const edStories = Array.isArray(edUnit?.stories) ? edUnit.stories : [];
  const sceneSetter = edUnit?.eraSceneSetter || cfg.subtitle;

  const openerHeading = isSolemn
    ? `Witnesses of the Era (${cfg.dates})`
    : `Step Into ${cfg.cleanTitle}`;
  const openerKicker = isSolemn
    ? 'Historical Context & Voices Ahead'
    : 'Welcome to This Issue';

  let voicesGridHtml = '';
  if (n === 7) {
    const cards = items
      .map((it, idx) => {
        const v = resolveVoiceBadge(it);
        const edS = edStories[idx] || {};
        const credit = sanitizeDisplayCredit(it, edS);
        const teaser = edS.teaser || trimSentence(it.author_context, 120);
        return `
        <div class="teaser-row-7">
          <div style="flex:1;min-width:0;">
            <div>
              <div class="teaser-title">${escapeHtml(it.book_title)}</div>
              <div class="teaser-credit">${escapeHtml(credit)}</div>
            </div>
            <div class="teaser-hook">${escapeHtml(teaser)}</div>
          </div>
          <div class="teaser-right-meta">
            <span class="voice-pill">${escapeHtml(v.short)}</span>
            <span class="teaser-pg-badge">Page ${idx + 3}</span>
          </div>
        </div>`;
      })
      .join('');
    voicesGridHtml = `<div class="teaser-list-7">${cards}</div>`;
  } else {
    // 11 stories (`ks2_ww2` -> 16p)
    const cards = items
      .map((it, idx) => {
        const v = resolveVoiceBadge(it);
        const edS = edStories[idx] || {};
        const credit = sanitizeDisplayCredit(it, edS);
        const teaser = edS.teaser || trimSentence(it.author_context, 105);
        return `
        <div class="teaser-card-11">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;">
            <span class="voice-pill">${escapeHtml(v.short)} &middot; ${escapeHtml(credit.split('·')[0].trim())}</span>
            <span style="font-size:7.6pt;font-weight:900;color:var(--acc-dark);white-space:nowrap;">&#9675; Page ${idx + 3}</span>
          </div>
          <div class="teaser-title" style="font-size:8.6pt;">${escapeHtml(cleanTabLabel(it, idx))}</div>
          <div class="teaser-hook" style="font-size:7.9pt;margin-top:0;">${escapeHtml(teaser)}</div>
        </div>`;
      })
      .join('');

    const bonusCard = `
      <div class="teaser-card-11" style="background:var(--acc-tint);border-color:var(--acc);justify-content:center;">
        <div class="teaser-title" style="color:var(--acc-dark);font-size:8.7pt;">Story Detective Challenge &amp; Family Sparks</div>
        <div class="teaser-hook" style="font-style:normal;font-size:7.8pt;margin-top:2px;">Put your memory to the test across all 11 wartime voices on <strong>Pages 14–15</strong>, and share talking ideas on the Back Cover.</div>
      </div>`;

    voicesGridHtml = `<div class="teaser-grid-11">${cards}${bonusCard}</div>`;
  }

  return `
  <section class="page ifc-page" data-page="2" data-page-kind="ifc">
    <div class="ifc-main">
      <div class="subpage-hdr">
        <div class="subpage-num">
          <small>${isSolemn ? 'VOICES' : 'ISSUE'}</small>
          <span>${String(n).padStart(2, '0')}</span>
        </div>
        <div class="subpage-tt">
          <div class="subpage-kicker">${escapeHtml(cfg.cleanTitle)} &middot; ${escapeHtml(openerKicker)}</div>
          <h2>${escapeHtml(openerHeading)}</h2>
        </div>
        <div class="subpage-pill">${escapeHtml(cfg.dates)}</div>
      </div>

      <div class="ifc-scene-band">
        <div>
          <div class="ifc-scene-kicker">${isSolemn ? 'Before You Read' : 'Set the Scene'}</div>
          <p class="ifc-scene-prose">${escapeHtml(sceneSetter)}</p>
        </div>
        <div class="ifc-qr-card">
          <img src="${hubQrUri}" alt="All Audio Tracks QR" />
          <div class="ifc-qr-cap">Listen to All ${n} Tracks<br><span style="font-weight:600;color:var(--muted);">No login needed</span></div>
        </div>
      </div>

      <div class="ifc-sec-bar">
        <span>${isSolemn ? `The ${n} Testimonies &amp; Accounts Ahead (Pages 3–${n + 2})` : `Meet the ${n} Voices Inside (Pages 3–${n + 2})`}</span>
        <span style="font-weight:600;color:#cbd5e1;text-transform:none;">Dip in anywhere &middot; Full audio on every page</span>
      </div>

      ${voicesGridHtml}
    </div>

    <footer class="ftr">
      <span>HistoryStep &middot; ${escapeHtml(cfg.cleanTitle)} &middot; ${isSolemn ? 'Witnesses of the Era' : 'Inside This Issue'}</span>
      <span class="pg-pill">Page 2 / ${totalPages}</span>
    </footer>
  </section>`;
}

function renderStoryPageHtml(unitId, cfg, edUnit, item, idx, totalItems, pageNum, totalPages, artUri, qrUri, guidePageRef) {
  const voice = resolveVoiceBadge(item);
  const tone = edUnit?.tone || (cfg.stage === 'KS2' ? 'ks2' : 'ks3');
  const isSolemn = tone === 'solemn';
  const edStory = (edUnit?.stories && edUnit.stories[idx]) || {};

  const unitWord = cfg.unitWord || 'Enquiry';
  const enqBadge = unitWord === 'Lesson' ? `Story ${idx + 1}` : `Story ${idx + 1}`;
  const kickerTag = resolveVoiceYearTag(item, voice);
  const creditLine = sanitizeDisplayCredit(item, edStory);
  const sceneLead = edStory.sceneLead || trimSentence(item.author_context, 152);
  const cohortAttr = cfg.stage === 'KS2' ? 'ks2' : 'ks3';

  const vocab = Array.isArray(item.vocabVault) ? item.vocabVault.slice(0, 5) : [];
  const discussions = Array.isArray(item.parent_discussion) ? item.parent_discussion.slice(0, 3) : [];

  const whispersHtml = vocab
    .map((v) => {
      const showPron = shouldShowPronunciation(v, cfg.stage);
      const rawDef = String(v.def || '').replace(/\s+/g, ' ').trim();
      const firstSent = rawDef.split(/(?<=[.!?])\s+/)[0] || rawDef;
      const gloss = rawDef.length <= 135 ? rawDef : firstSent;
      return `
      <div class="whisper-item">
        <div>
          <span class="whisper-term">${escapeHtml(v.term)}</span>${showPron ? `<span class="pron-tag">[${escapeHtml(v.pronunciation)}]</span>` : ''}
        </div>
        <div style="margin-top:1px;">${formatInlineHtml(escapeHtml(gloss))}</div>
      </div>`;
    })
    .join('');

  const sparkPromptsHtml = discussions
    .map(
      (d, dIdx) => `
      <div class="spark-prompt">
        <span class="spark-dot">${dIdx + 1}</span>
        <span>${formatInlineHtml(escapeHtml(d.question))}</span>
      </div>`
    )
    .join('');

  const footerKicker = isSolemn ? 'Pause &amp; Reflect' : 'After You Read &middot; Spark a Chat';
  const footerHint = isSolemn ? `Reflections &amp; context: ${guidePageRef}` : `Talking ideas: ${guidePageRef}`;

  return `
  <section class="page story-page" data-page="${pageNum}" data-page-kind="story" data-cohort="${cohortAttr}">
    <div class="story-main">
      <div class="story-run-strip">
        <span>${escapeHtml(cfg.cleanTitle)} (${escapeHtml(cfg.dates)})</span>
        <span>${enqBadge} of ${totalItems} &middot; ${escapeHtml(voice.full)}</span>
      </div>

      <div class="story-spread-grid">
        <div class="story-left-col">
          <div class="story-head-block">
            <div class="story-kicker-row">
              <span class="enq-kicker">${enqBadge}</span>
              <span class="voice-kicker-tag">${escapeHtml(kickerTag)}</span>
            </div>
            <h2 class="story-h2">${escapeHtml(item.book_title)}</h2>
            <div class="story-credit-line">${escapeHtml(creditLine)}</div>
            <div class="story-scene-lead">${formatInlineHtml(escapeHtml(sceneLead))}</div>
          </div>

          <div class="story-extract-canvas">
            <div class="story-prose">
              ${formatExtractHtml(item.extract, vocab)}
            </div>
          </div>
        </div>

        <aside class="story-right-margin">
          <div class="margin-art-card">
            <div class="margin-art-frame">
              <img src="${artUri}" alt="${escapeHtml(item.book_title)}" />
            </div>
            <div class="margin-art-cap">${escapeHtml(item.cover_caption)}</div>
          </div>

          <div class="whispers-block">
            <div class="whispers-kicker">Word Whispers</div>
            ${whispersHtml}
          </div>

          <div class="margin-qr-card">
            <img src="${qrUri}" alt="Listen While You Read QR Code" />
            <div class="margin-qr-txt">
              <strong>Listen Aloud</strong>
              <span>Scan to hear our UK Narrator &mdash; zero login</span>
            </div>
          </div>
        </aside>
      </div>

      <div class="spark-footer">
        <div class="spark-hdr">
          <span class="spark-kicker">${footerKicker}</span>
          <span class="spark-ref">${footerHint}</span>
        </div>
        <div class="spark-3col">
          ${sparkPromptsHtml}
        </div>
      </div>
    </div>

    <footer class="ftr">
      <span>HistoryStep &middot; ${escapeHtml(cfg.cleanTitle)} &middot; ${enqBadge}</span>
      <span class="pg-pill">Page ${pageNum} / ${totalPages}</span>
    </footer>
  </section>`;
}

function renderQuizSlicePageHtml({
  cfg,
  tone,
  itemsSlice,
  startItemIdx,
  startStoryPage,
  pageNum,
  totalPages,
  totalQuizQuestions,
  partLabel,
  twoColumn = false,
  bonusChallengeItems = null,
  showScoreBox = false,
  answerKeyPageRef,
}) {
  const letters = ['A', 'B', 'C', 'D'];
  const unitWord = cfg.unitWord || 'Enquiry';
  const isSolemn = tone === 'solemn';

  const blocksHtml = itemsSlice
    .map((it, localIdx) => {
      const idx = startItemIdx + localIdx;
      const qs = (it.story_check || []).slice(0, 3);
      const qRows = qs
        .map((q, qIdx) => {
          const globalNum = idx * 3 + qIdx + 1;
          const optsList = (q.options || []).slice(0, 4);
          const maxOptLen = Math.max(0, ...optsList.map((o) => String(o || '').length));
          const optGridClass = twoColumn && maxOptLen > 36 ? 'mcq-opts-stack' : 'mcq-opts-2col';
          const opts = optsList
            .map((opt, oIdx) => `<div><span class="tick-circle">${letters[oIdx]}</span>${escapeHtml(opt)}</div>`)
            .join('');
          return `
          <div class="mcq-card">
            <div class="mcq-q-stem">Q${globalNum}. ${escapeHtml(q.question)}</div>
            <div class="${optGridClass}">${opts}</div>
          </div>`;
        })
        .join('');

      return `
      <div class="quiz-story-block">
        <div class="quiz-story-hdr">
          <span><span class="code-pill" style="margin-right:5px;">${unitWord === 'Lesson' ? `S${idx + 1}` : `S${idx + 1}`}</span>${escapeHtml(cleanTabLabel(it, idx))} <span style="font-weight:600;color:#64748b;">(p. ${startStoryPage + idx})</span></span>
          <span style="color:var(--acc-dark);font-size:7.6pt;">___ / 3</span>
        </div>
        ${qRows}
      </div>`;
    })
    .join('');

  let extraCardHtml = '';
  if (Array.isArray(bonusChallengeItems) && bonusChallengeItems.length > 0) {
    const prompts = bonusChallengeItems
      .slice(0, 3)
      .map(
        (it, bIdx) =>
          `<div style="font-size:8.0pt;line-height:1.3;margin-bottom:7px;">
            <div><strong>${bIdx + 1}.</strong> ${escapeHtml(it.monday_cold_call?.question || '')}</div>
            <div style="border-bottom:1px dashed #cbd5e1;height:5.5mm;margin-top:2px;"></div>
            <div style="border-bottom:1px dashed #cbd5e1;height:5.5mm;"></div>
          </div>`
      )
      .join('');
    extraCardHtml = `
      <div class="quiz-story-block" style="background:var(--parchment);border-color:var(--acc);display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div class="quiz-story-hdr" style="border-bottom-color:var(--parchment-border);">
            <span style="color:var(--acc-dark);">${isSolemn ? 'Deeper Reflections' : 'Big Picture Challenge'}</span>
            <span style="font-size:7.2pt;color:var(--muted);">Talk or Jot</span>
          </div>
          ${prompts}
        </div>
        <div style="border-top:1px dashed var(--acc);padding-top:5px;margin-top:4px;display:flex;justify-content:space-between;align-items:center;font-size:8.0pt;font-weight:800;color:var(--navy);">
          <span>${isSolemn ? 'Total Checked:' : 'Memory Check:'} ____ / ${totalQuizQuestions}</span>
          <span style="font-size:7.4pt;color:var(--acc-dark);">Key &rarr; ${answerKeyPageRef}</span>
        </div>
      </div>`;
  } else if (showScoreBox) {
    extraCardHtml = `
      <div class="quiz-story-block" style="background:var(--parchment);border-color:var(--acc);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:12px;">
        <div style="font-size:7.8pt;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:var(--acc-dark);">Story Detective Total</div>
        <div style="font-family:'Playfair Display',Georgia,serif;font-size:19pt;font-weight:900;color:var(--navy);margin:5px 0;">______ / ${totalQuizQuestions}</div>
        <div style="font-size:7.8pt;color:var(--ink);line-height:1.32;">Compare your answers together on <strong>${answerKeyPageRef}</strong>!</div>
      </div>`;
  }

  const badgeText = isSolemn ? 'REFLECT' : 'DETECTIVE';
  const kickerSub = isSolemn ? 'Reflect &amp; Remember' : 'Story Detective &middot; Test Your Memory';
  const instLine = isSolemn
    ? `<strong>Check your understanding:</strong> Mark <strong>&#9398; &#9399; &#9400;</strong> or <strong>&#9401;</strong> after reading, then review answers on <strong>${answerKeyPageRef}</strong>.`
    : `<strong>Story Detective:</strong> Pick <strong>&#9398; &#9399; &#9400;</strong> or <strong>&#9401;</strong> after each read&mdash;zero grades, just test what stuck! Check <strong>${answerKeyPageRef}</strong>.`;

  return `
  <section class="page quiz-page" data-page="${pageNum}" data-page-kind="quiz">
    <div class="quiz-main">
      <div class="subpage-hdr">
        <div class="subpage-num">
          <small>${badgeText}</small>
          <span>${totalQuizQuestions}</span>
        </div>
        <div class="subpage-tt">
          <div class="subpage-kicker">${escapeHtml(cfg.cleanTitle)} &middot; ${kickerSub}</div>
          <h2>${escapeHtml(partLabel)}</h2>
        </div>
        <div class="subpage-pill">3 Per Story</div>
      </div>

      <div class="quiz-inst-bar">
        <span>${instLine}</span>
      </div>

      <div class="${twoColumn ? 'quiz-grid-2col' : 'quiz-stack-1col'}">
        ${blocksHtml}
        ${extraCardHtml}
      </div>
    </div>

    <footer class="ftr">
      <span>HistoryStep &middot; ${escapeHtml(cfg.cleanTitle)} &middot; ${isSolemn ? 'Reflect & Remember' : 'Story Detective'}</span>
      <span class="pg-pill">Page ${pageNum} / ${totalPages}</span>
    </footer>
  </section>`;
}

function formatFullCorrectOption(q, compact = false) {
  const letters = ['A', 'B', 'C', 'D'];
  const idx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
  const letter = letters[idx] || 'A';
  if (compact) return `<strong>${letter}</strong>`;
  const opt = String((q.options && q.options[idx]) || '').trim();
  if (opt.length <= 44) return `<strong>${letter}</strong> (${escapeHtml(opt)})`;
  return `<strong>${letter}</strong>`;
}

function renderBackCoverGuideHtml({
  cfg,
  edUnit,
  items,
  pageNum,
  totalPages,
  startStoryPage,
  hasPrintedQuizPage,
  quizPageRefLabel = '',
}) {
  const n = items.length;
  const tone = edUnit?.tone || (cfg.stage === 'KS2' ? 'ks2' : 'ks3');
  const isSolemn = tone === 'solemn';
  const unitWord = cfg.unitWord || 'Enquiry';
  const edStories = Array.isArray(edUnit?.stories) ? edUnit.stories : [];
  const totalQs = n * 3;
  const isDense11 = n === 11;

  const sparkCardsHtml = items
    .map((it, idx) => {
      const edS = edStories[idx] || {};
      const sparkText = edS.sparkSummary || trimSentence(it.parent_discussion?.[0]?.answer || '', isDense11 ? 92 : 128);
      return `
      <div class="spark-card">
        <div class="spark-card-title">
          <span>Story ${idx + 1}: ${escapeHtml(cleanTabLabel(it, idx))}</span>
          <span style="font-size:7.3pt;color:var(--acc-dark);">p. ${startStoryPage + idx}</span>
        </div>
        <div>${formatInlineHtml(escapeHtml(sparkText))}</div>
      </div>`;
    })
    .join('');

  const oddTipCard =
    n % 2 === 1
      ? `
      <div class="spark-card" style="background:var(--parchment);border-top-color:var(--navy);display:flex;flex-direction:column;justify-content:center;">
        <div class="spark-card-title"><span>${isSolemn ? 'Reading With Care' : 'Read-Aloud Tip'}</span></div>
        <div>${isSolemn ? 'Take turns reading calmly or scan any page QR to hear the UK Narrator aloud together.' : 'Try taking turns a paragraph each, or scan any story’s QR code to hear the UK Narrator aloud together.'}</div>
      </div>`
      : '';

  let bottomBoxHtml = '';
  if (hasPrintedQuizPage) {
    const compactMode = n >= 7;
    const keyCellsHtml = items
      .map((it, idx) => {
        const qs = (it.story_check || []).slice(0, 3);
        const line = qs
          .map((q, qIdx) => `Q${idx * 3 + qIdx + 1}: ${formatFullCorrectOption(q, isDense11)}`)
          .join(' &middot; ');
        return `<div><strong>S${idx + 1}:</strong> ${line}</div>`;
      })
      .join('');

    bottomBoxHtml = `
      <div class="ans-key-box">
        <div class="ans-key-hdr">
          <span>${isSolemn ? 'Check Your Answers' : 'Story Detective Answer Key'} (${quizPageRefLabel})</span>
          <span>${totalQs} Questions${compactMode ? ' · Full options on quiz spread' : ''}</span>
        </div>
        <div class="ans-key-grid-2col">${keyCellsHtml}</div>
      </div>`;
  } else {
    // 6-story 8p units have no separate MCQ page: show crisp, untruncated 6-Story Quick Memory Check
    const quickRecallHtml = items
      .map((it, idx) => {
        const cc = it.monday_cold_call || {};
        const fullAns = String(cc.answer || '').trim();
        const firstAnsSent = fullAns.split(/(?<=[.!?])\s+/)[0] || fullAns;
        return `<div><strong>S${idx + 1}:</strong> ${escapeHtml(cc.question)} &rarr; <strong>${escapeHtml(firstAnsSent)}</strong></div>`;
      })
      .join('');

    bottomBoxHtml = `
      <div class="ans-key-box">
        <div class="ans-key-hdr">
          <span>Quick Memory Check (Ask Aloud After Reading!)</span>
          <span>Interactive Quizzes via Page QR Codes</span>
        </div>
        <div class="ans-key-grid-2col">${quickRecallHtml}</div>
      </div>`;
  }

  const colophonHtml = buildCompactColophon(items, unitWord);

  return `
  <section class="page guide-page" data-page="${pageNum}" data-page-kind="guide">
    <div class="guide-main">
      <div class="subpage-hdr">
        <div class="subpage-num">
          <small>${isSolemn ? 'NOTES' : 'CHAT'}</small>
          <span>KEY</span>
        </div>
        <div class="subpage-tt">
          <div class="subpage-kicker">${escapeHtml(cfg.cleanTitle)} &middot; Back Cover Companion</div>
          <h2>${isSolemn ? 'Family &amp; Tutor Reflections + Answer Key' : 'For Families &amp; Tutors: Spark a Chat'}</h2>
        </div>
        <div class="subpage-pill">Key Ideas</div>
      </div>

      <div class="guide-tip-banner">
        <strong>No Specialist History Needed:</strong> Listen for these core ideas during a relaxed 3-minute chat&mdash;there are no right-or-wrong scripts, just curiosity!
      </div>

      <div class="sparks-grid-2col">
        ${sparkCardsHtml}
        ${oddTipCard}
      </div>

      ${bottomBoxHtml}

      <div class="colophon-box">
        <strong>Archival Credits:</strong> ${colophonHtml}
      </div>

      <div class="back-nameplate">
        <span>Reader: <span class="blank-line" style="min-width:46mm;"></span></span>
        <span>Tutor / Class: <span class="blank-line" style="min-width:28mm;"></span></span>
        <span>Term: <span class="blank-line" style="min-width:20mm;"></span></span>
      </div>
    </div>

    <footer class="ftr">
      <span>HistoryStep &middot; ${escapeHtml(cfg.cleanTitle)} &middot; Family Guide &amp; Archival Credits</span>
      <span class="pg-pill">Page ${pageNum} / ${totalPages}</span>
    </footer>
  </section>`;
}

function buildClientAutoFitAndSchoolScript() {
  return `
  <script>
    (function () {
      try {
        var params = new URLSearchParams(window.location.search);
        var customSchool = (params.get('school') || '').trim();
        if (customSchool) {
          var targets = document.querySelectorAll('.school-brand-target');
          for (var i = 0; i < targets.length; i++) targets[i].textContent = customSchool;
        }
      } catch (e) {}

      window.autoFitPages = function () {
        var pages = document.querySelectorAll('.page');
        for (var p = 0; p < pages.length; p++) {
          var page = pages[p];
          var kind = page.getAttribute('data-page-kind') || '';
          var ftr = page.querySelector('.ftr');
          if (!ftr) continue;

          if (kind === 'cover') {
            var main = page.querySelector('.cover-main');
            var cinemaHero = page.querySelector('.cover-cinema-hero');
            var qcards = page.querySelectorAll('.qcard');
            var qdisplays = page.querySelectorAll('.qcard.qstyle-display .qcard-quote');
            var qmoderns = page.querySelectorAll('.qcard.qstyle-modern .qcard-quote');
            var qdiaries = page.querySelectorAll('.qcard.qstyle-diary .qcard-quote');
            var mosaic = page.querySelector('.cover-quote-mosaic');
            var bestC = null;

            for (var step = 0; step <= 28; step++) {
              var t = step / 28;
              main.style.gap = (6.0 + t * 4.0).toFixed(1) + 'px';
              if (cinemaHero) {
                cinemaHero.style.height = (96 + t * 20).toFixed(1) + 'mm';
              }
              if (mosaic) {
                mosaic.style.gap = (6.0 + t * 4.0).toFixed(1) + 'px';
              }
              for (var q = 0; q < qcards.length; q++) {
                qcards[q].style.padding = (7.5 + t * 3.8).toFixed(1) + 'px 11px';
              }
              for (var qd = 0; qd < qdisplays.length; qd++) {
                qdisplays[qd].style.fontSize = (10.6 + t * 1.4).toFixed(2) + 'pt';
              }
              for (var qm = 0; qm < qmoderns.length; qm++) {
                qmoderns[qm].style.fontSize = (9.2 + t * 1.0).toFixed(2) + 'pt';
              }
              for (var qr = 0; qr < qdiaries.length; qr++) {
                qdiaries[qr].style.fontSize = (9.5 + t * 1.0).toFixed(2) + 'pt';
              }
              var clr = ftr.getBoundingClientRect().top - main.lastElementChild.getBoundingClientRect().bottom;
              if (page.scrollHeight <= page.clientHeight + 1 && clr >= 8) bestC = step;
            }
            if (bestC !== null) {
              var bt = bestC / 28;
              main.style.gap = (6.0 + bt * 4.0).toFixed(1) + 'px';
              if (cinemaHero) {
                cinemaHero.style.height = (96 + bt * 20).toFixed(1) + 'mm';
              }
              if (mosaic) {
                mosaic.style.gap = (6.0 + bt * 4.0).toFixed(1) + 'px';
              }
              for (var q2 = 0; q2 < qcards.length; q2++) {
                qcards[q2].style.padding = (7.5 + bt * 3.8).toFixed(1) + 'px 11px';
              }
              for (var qd2 = 0; qd2 < qdisplays.length; qd2++) {
                qdisplays[qd2].style.fontSize = (10.6 + bt * 1.4).toFixed(2) + 'pt';
              }
              for (var qm2 = 0; qm2 < qmoderns.length; qm2++) {
                qmoderns[qm2].style.fontSize = (9.2 + bt * 1.0).toFixed(2) + 'pt';
              }
              for (var qr2 = 0; qr2 < qdiaries.length; qr2++) {
                qdiaries[qr2].style.fontSize = (9.5 + bt * 1.0).toFixed(2) + 'pt';
              }
            }
          } else if (kind === 'story') {
            var isKs2 = page.getAttribute('data-cohort') === 'ks2';
            var sMain = page.querySelector('.story-main');
            var spread = page.querySelector('.story-spread-grid');
            var prose = page.querySelector('.story-prose');
            var paras = page.querySelectorAll('.story-para');
            var stanzas = page.querySelectorAll('.reading-stanza');
            var artFrame = page.querySelector('.margin-art-frame');
            var whispers = page.querySelectorAll('.whisper-item');
            var canvas = page.querySelector('.story-extract-canvas');
            var sparkPrompts = page.querySelectorAll('.spark-prompt');

            if (sMain) sMain.style.flex = '0 0 auto';
            if (spread) spread.style.flex = '0 0 auto';
            if (canvas) canvas.style.flex = '0 0 auto';

            var minPt = isKs2 ? 12.0 : 11.4;
            var maxPt = isKs2 ? 14.0 : 13.0;
            var chosen = null;

            for (var sStep = 0; sStep <= 34; sStep++) {
              var u = sStep / 34;
              var pt = minPt + u * (maxPt - minPt);
              var lh = 1.44 + u * 0.14;
              var pMb = 5.0 + u * 7.5;
              var artMm = 32.0 + u * 16.0;
              var whPt = 7.9 + u * 1.0;

              sMain.style.gap = (4.0 + u * 3.5).toFixed(1) + 'px';
              if (artFrame) artFrame.style.height = artMm.toFixed(1) + 'mm';
              if (canvas) canvas.style.padding = (8.0 + u * 7.0).toFixed(1) + 'px 12px';
              if (prose) {
                prose.style.fontSize = pt.toFixed(2) + 'pt';
                prose.style.lineHeight = lh.toFixed(2);
              }
              for (var pa = 0; pa < paras.length; pa++) {
                paras[pa].style.marginBottom = pa === paras.length - 1 ? '0px' : pMb.toFixed(1) + 'px';
              }
              for (var st = 0; st < stanzas.length; st++) {
                stanzas[st].style.padding = (4.0 + u * 4.0).toFixed(1) + 'px 9px';
                stanzas[st].style.marginBottom = st === stanzas.length - 1 ? '0px' : (4.0 + u * 4.0).toFixed(1) + 'px';
              }
              for (var wi = 0; wi < whispers.length; wi++) {
                whispers[wi].style.fontSize = whPt.toFixed(2) + 'pt';
                whispers[wi].style.padding = (2.5 + u * 3.0).toFixed(1) + 'px 0';
              }
              for (var sp = 0; sp < sparkPrompts.length; sp++) {
                sparkPrompts[sp].style.fontSize = (7.8 + u * 0.8).toFixed(2) + 'pt';
              }

              var sClr = ftr.getBoundingClientRect().top - sMain.lastElementChild.getBoundingClientRect().bottom;
              var horizOk = !prose || prose.scrollWidth <= prose.clientWidth + 1;
              if (page.scrollHeight <= page.clientHeight + 1 && sClr >= 7 && horizOk) {
                chosen = sStep;
              }
            }

            // Fallback safety down-step if even minPt=11.4 slightly overflowed a very tall 269w+5-whisper story
            if (chosen === null) {
              if (stanzas.length >= 4) {
                for (var vStep = 1; vStep <= 14; vStep++) {
                  var vPt = Math.max(9.4, minPt - vStep * 0.16);
                  var vLh = Math.max(1.18, 1.40 - vStep * 0.018);
                  if (prose) {
                    prose.style.fontSize = vPt.toFixed(2) + 'pt';
                    prose.style.lineHeight = vLh.toFixed(2);
                  }
                  if (canvas) canvas.style.padding = '5px 10px';
                  if (artFrame) artFrame.style.height = '28mm';
                  for (var vs = 0; vs < stanzas.length; vs++) {
                    stanzas[vs].style.padding = '2px 8px';
                    stanzas[vs].style.marginBottom = vs === stanzas.length - 1 ? '0px' : '3px';
                  }
                  for (var vw = 0; vw < whispers.length; vw++) {
                    whispers[vw].style.fontSize = '7.6pt';
                    whispers[vw].style.padding = '1.5px 0';
                  }
                  var vClr = ftr.getBoundingClientRect().top - sMain.lastElementChild.getBoundingClientRect().bottom;
                  var vHoriz = !prose || prose.scrollWidth <= prose.clientWidth + 1;
                  if (page.scrollHeight <= page.clientHeight + 1 && vClr >= 7 && vHoriz) {
                    chosen = -vStep;
                    break;
                  }
                }
              } else {
                for (var fStep = 1; fStep <= 10; fStep++) {
                  var downPt = minPt - fStep * 0.25;
                  if (downPt < 10.6) break;
                  prose.style.fontSize = downPt.toFixed(2) + 'pt';
                  prose.style.lineHeight = '1.42';
                  if (artFrame) artFrame.style.height = '29mm';
                  for (var wi0 = 0; wi0 < whispers.length; wi0++) {
                    whispers[wi0].style.fontSize = '7.75pt';
                    whispers[wi0].style.padding = '2px 0';
                  }
                  var clr0 = ftr.getBoundingClientRect().top - sMain.lastElementChild.getBoundingClientRect().bottom;
                  if (page.scrollHeight <= page.clientHeight + 1 && clr0 >= 5) {
                    chosen = -fStep;
                    break;
                  }
                }
              }
            }

            if (chosen !== null && chosen >= 0) {
              var fu = chosen / 34;
              sMain.style.gap = (4.0 + fu * 3.5).toFixed(1) + 'px';
              if (artFrame) artFrame.style.height = (32.0 + fu * 16.0).toFixed(1) + 'mm';
              if (canvas) canvas.style.padding = (8.0 + fu * 7.0).toFixed(1) + 'px 12px';
              if (prose) {
                prose.style.fontSize = (minPt + fu * (maxPt - minPt)).toFixed(2) + 'pt';
                prose.style.lineHeight = (1.44 + fu * 0.14).toFixed(2);
              }
              for (var pa2 = 0; pa2 < paras.length; pa2++) {
                paras[pa2].style.marginBottom = pa2 === paras.length - 1 ? '0px' : (5.0 + fu * 7.5).toFixed(1) + 'px';
              }
              for (var st2 = 0; st2 < stanzas.length; st2++) {
                stanzas[st2].style.padding = (4.0 + fu * 4.0).toFixed(1) + 'px 9px';
                stanzas[st2].style.marginBottom = st2 === stanzas.length - 1 ? '0px' : (4.0 + fu * 4.0).toFixed(1) + 'px';
              }
              for (var wi2 = 0; wi2 < whispers.length; wi2++) {
                whispers[wi2].style.fontSize = (7.9 + fu * 1.0).toFixed(2) + 'pt';
                whispers[wi2].style.padding = (2.5 + fu * 3.0).toFixed(1) + 'px 0';
              }
              for (var sp2 = 0; sp2 < sparkPrompts.length; sp2++) {
                sparkPrompts[sp2].style.fontSize = (7.8 + fu * 0.8).toFixed(2) + 'pt';
              }
            }

            if (sMain) sMain.style.flex = '1 1 auto';
            if (spread) spread.style.flex = '1 1 auto';
            if (canvas) canvas.style.flex = '1 1 auto';
          } else {
            // IFC, Quiz & Back Cover Guide: bi-directional fill
            var gMain = page.querySelector('.ifc-main, .quiz-main, .guide-main');
            if (!gMain) continue;
            gMain.style.flex = '0 0 auto';

            var cards = page.querySelectorAll('.teaser-row-7, .teaser-card-11, .quiz-story-block, .spark-card');
            var stems = page.querySelectorAll('.mcq-card, .spark-card, .teaser-hook, .ifc-scene-prose');
            var opts = page.querySelectorAll('.mcq-opts-2col, .mcq-opts-stack, .ans-key-grid-2col');
            var grids = page.querySelectorAll('.teaser-list-7, .teaser-grid-11, .quiz-grid-2col, .quiz-stack-1col, .sparks-grid-2col');
            var isWw2Back = document.body.getAttribute('data-unit') === 'ks2_ww2' && kind === 'guide';

            var bestG = null;
            for (var gStep = 0; gStep <= 30; gStep++) {
              var w = gStep / 30;
              var stemPt = isWw2Back ? (7.55 + w * 0.85) : (7.6 + w * 1.6);
              var optPt = isWw2Back ? (7.55 + w * 0.65) : (7.5 + w * 1.2);
              var cPad = isWw2Back ? (3.0 + w * 3.0) : (4.5 + w * 6.5);
              var gGap = isWw2Back ? (3.5 + w * 3.5) : (4.5 + w * 6.5);

              gMain.style.gap = (isWw2Back ? (3.5 + w * 3.0) : (5.0 + w * 5.0)).toFixed(1) + 'px';
              for (var gr = 0; gr < grids.length; gr++) grids[gr].style.gap = gGap.toFixed(1) + 'px 8px';
              for (var c = 0; c < cards.length; c++) cards[c].style.padding = cPad.toFixed(1) + 'px 9px';
              for (var sm = 0; sm < stems.length; sm++) {
                stems[sm].style.fontSize = stemPt.toFixed(2) + 'pt';
                stems[sm].style.lineHeight = (isWw2Back ? (1.18 + w * 0.10) : (1.24 + w * 0.14)).toFixed(2);
              }
              for (var op = 0; op < opts.length; op++) {
                opts[op].style.fontSize = optPt.toFixed(2) + 'pt';
                opts[op].style.lineHeight = (isWw2Back ? (1.16 + w * 0.08) : (1.20 + w * 0.12)).toFixed(2);
              }

              var gClr = ftr.getBoundingClientRect().top - gMain.lastElementChild.getBoundingClientRect().bottom;
              if (page.scrollHeight <= page.clientHeight + 1 && gClr >= (isWw2Back ? 4 : 8)) {
                bestG = gStep;
              }
            }

            var fStep = bestG !== null ? bestG : 0;
            var fw = fStep / 30;
            gMain.style.gap = (isWw2Back ? (3.5 + fw * 3.0) : (5.0 + fw * 5.0)).toFixed(1) + 'px';
            for (var gr2 = 0; gr2 < grids.length; gr2++) grids[gr2].style.gap = (isWw2Back ? (3.5 + fw * 3.5) : (4.5 + fw * 6.5)).toFixed(1) + 'px 8px';
            for (var c2 = 0; c2 < cards.length; c2++) cards[c2].style.padding = (isWw2Back ? (3.0 + fw * 3.0) : (4.5 + fw * 6.5)).toFixed(1) + 'px 9px';
            for (var sm2 = 0; sm2 < stems.length; sm2++) {
              stems[sm2].style.fontSize = (isWw2Back ? (7.55 + fw * 0.85) : (7.6 + fw * 1.6)).toFixed(2) + 'pt';
              stems[sm2].style.lineHeight = (isWw2Back ? (1.18 + fw * 0.10) : (1.24 + fw * 0.14)).toFixed(2);
            }
            for (var op2 = 0; op2 < opts.length; op2++) {
              opts[op2].style.fontSize = (isWw2Back ? (7.55 + fw * 0.65) : (7.5 + fw * 1.2)).toFixed(2) + 'pt';
              opts[op2].style.lineHeight = (isWw2Back ? (1.16 + fw * 0.08) : (1.20 + fw * 0.12)).toFixed(2);
            }
            gMain.style.flex = '1 1 auto';
          }
        }
      };

      if (document.readyState === 'complete') {
        window.autoFitPages();
      } else {
        window.addEventListener('load', window.autoFitPages);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(window.autoFitPages);
      }
    })();
  </script>`;
}

async function buildUnitAnthologyHtml(unitId) {
  const cfg = UNIT_ANTHOLOGY_CONFIG[unitId];
  if (!cfg) throw new Error(`Unknown unitId: ${unitId}`);

  const lcPath = path.join(LC_DIR, `${unitId}.json`);
  if (!fs.existsSync(lcPath)) throw new Error(`Missing literary companion JSON: ${lcPath}`);

  const items = JSON.parse(fs.readFileSync(lcPath, 'utf8'));
  const edUnit = EDITORIAL_BANK[unitId] || null;
  const tone = edUnit?.tone || (cfg.stage === 'KS2' ? 'ks2' : 'ks3');
  const n = items.length;
  const totalPages = cfg.expectedPages;

  const heroAsset = await getOptimizedBase64Asset(cfg.heroImage, 1100);
  const { getCleanPathForReading, getSeoRouteForUnit } = await import('../src/data/seo_routes.js');
  const unitSeoRoute = getSeoRouteForUnit(unitId);
  const hubUrl = unitSeoRoute
    ? `https://historystep.co.uk/${unitSeoRoute.slug}/reading/`
    : `https://historystep.co.uk/?view=reading&unit=${unitId}`;
  const hubQrUri = await generateQrDataUri(hubUrl);

  const pages = [];

  // Page 1: Magazine Anthology Cover
  pages.push(renderCoverPageHtml(unitId, cfg, edUnit, items, heroAsset, totalPages));

  // Page 2: "Step Into [Era]" Editorial Opener (12p & 16p ONLY)
  if (n === 7 || n === 11) {
    pages.push(renderInsideCoverEditorialHtml(cfg, edUnit, items, hubQrUri, totalPages));
  }

  // Story Pages (1 full narrative-first page per story)
  const startStoryPage = n >= 7 ? 3 : 2;
  const guidePageRef = `Page ${totalPages}`;

  for (let i = 0; i < n; i++) {
    const it = items[i];
    const artAsset = await getOptimizedBase64Asset(it.cover_image, 620);
    const cleanReadingPath = getCleanPathForReading(unitId, it, i, items);
    const storyUrl = cleanReadingPath
      ? `https://historystep.co.uk${cleanReadingPath}`
      : `https://historystep.co.uk/?view=reading&unit=${unitId}&lesson=${i + 1}`;
    const qrUri = await generateQrDataUri(storyUrl);
    pages.push(
      renderStoryPageHtml(
        unitId,
        cfg,
        edUnit,
        it,
        i,
        n,
        startStoryPage + i,
        totalPages,
        artAsset.dataUri,
        qrUri,
        guidePageRef
      )
    );
  }

  // Back Matter (Story Detective / Reflect & Remember + Back Cover Family Guide, Answer Key & Colophon)
  if (n === 5) {
    pages.push(
      renderQuizSlicePageHtml({
        cfg,
        tone,
        itemsSlice: items,
        startItemIdx: 0,
        startStoryPage: 2,
        pageNum: 7,
        totalPages: 8,
        totalQuizQuestions: 15,
        partLabel: '15-Question Story Detective Check',
        twoColumn: false,
        showScoreBox: false,
        answerKeyPageRef: 'Page 8',
      })
    );
    pages.push(
      renderBackCoverGuideHtml({
        cfg,
        edUnit,
        items,
        pageNum: 8,
        totalPages: 8,
        startStoryPage: 2,
        hasPrintedQuizPage: true,
        quizPageRefLabel: 'Page 7',
      })
    );
  } else if (n === 6) {
    pages.push(
      renderBackCoverGuideHtml({
        cfg,
        edUnit,
        items,
        pageNum: 8,
        totalPages: 8,
        startStoryPage: 2,
        hasPrintedQuizPage: false,
      })
    );
  } else if (n === 7) {
    // 12p (`n=7`): Pages 10-11 cohesive Story Detective Spread (no mid-page guide clash!), Page 12 clean Back Cover
    const isSolemn = tone === 'solemn';
    pages.push(
      renderQuizSlicePageHtml({
        cfg,
        tone,
        itemsSlice: items.slice(0, 4),
        startItemIdx: 0,
        startStoryPage: 3,
        pageNum: 10,
        totalPages: 12,
        totalQuizQuestions: 21,
        partLabel: isSolemn
          ? 'Reflect & Remember · Part I (Stories 1–4)'
          : 'Story Detective · Part I (Stories 1–4 · Questions 1–12)',
        twoColumn: false,
        showScoreBox: false,
        answerKeyPageRef: 'Page 12',
      })
    );
    pages.push(
      renderQuizSlicePageHtml({
        cfg,
        tone,
        itemsSlice: items.slice(4, 7),
        startItemIdx: 4,
        startStoryPage: 3,
        pageNum: 11,
        totalPages: 12,
        totalQuizQuestions: 21,
        partLabel: isSolemn
          ? 'Reflect & Remember · Part II (Stories 5–7)'
          : 'Story Detective · Part II (Stories 5–7 · Questions 13–21)',
        twoColumn: true,
        bonusChallengeItems: [items[0], items[3], items[6]],
        showScoreBox: false,
        answerKeyPageRef: 'Page 12',
      })
    );
    pages.push(
      renderBackCoverGuideHtml({
        cfg,
        edUnit,
        items,
        pageNum: 12,
        totalPages: 12,
        startStoryPage: 3,
        hasPrintedQuizPage: true,
        quizPageRefLabel: 'Pages 10–11',
      })
    );
  } else if (n === 11) {
    // 16p (`ks2_ww2`): Pages 14-15 Story Detective Spread, Page 16 Back Cover
    pages.push(
      renderQuizSlicePageHtml({
        cfg,
        tone,
        itemsSlice: items.slice(0, 6),
        startItemIdx: 0,
        startStoryPage: 3,
        pageNum: 14,
        totalPages: 16,
        totalQuizQuestions: 33,
        partLabel: 'Story Detective · Part I (Stories 1–6 · Questions 1–18)',
        twoColumn: true,
        showScoreBox: false,
        answerKeyPageRef: 'Page 16',
      })
    );
    pages.push(
      renderQuizSlicePageHtml({
        cfg,
        tone,
        itemsSlice: items.slice(6, 11),
        startItemIdx: 6,
        startStoryPage: 3,
        pageNum: 15,
        totalPages: 16,
        totalQuizQuestions: 33,
        partLabel: 'Story Detective · Part II (Stories 7–11 · Questions 19–33)',
        twoColumn: true,
        showScoreBox: true,
        answerKeyPageRef: 'Page 16',
      })
    );
    pages.push(
      renderBackCoverGuideHtml({
        cfg,
        edUnit,
        items,
        pageNum: 16,
        totalPages: 16,
        startStoryPage: 3,
        hasPrintedQuizPage: true,
        quizPageRefLabel: 'Pages 14–15',
      })
    );
  } else {
    throw new Error(`Unsupported lesson count ${n} for unit ${unitId}`);
  }

  const ww2OverrideCss =
    unitId === 'ks2_ww2'
      ? `
    section[data-page="16"] .subpage-hdr { margin-bottom: 3px !important; }
    section[data-page="16"] .subpage-tt h2 { font-size: 12.8pt !important; }
    section[data-page="16"] .guide-tip-banner { padding: 3px 8px !important; font-size: 7.55pt !important; line-height: 1.18 !important; }
    section[data-page="16"] .spark-card-title { font-size: 7.7pt !important; margin-bottom: 1px !important; }
    section[data-page="16"] .ans-key-box { padding: 4px 8px !important; }
    section[data-page="16"] .ans-key-hdr { font-size: 7.55pt !important; margin-bottom: 2px !important; }
    section[data-page="16"] .colophon-box { font-size: 7.55pt !important; line-height: 1.18 !important; padding: 3px 4px 1px 4px !important; }
    section[data-page="16"] .back-nameplate { font-size: 7.55pt !important; padding: 3px 8px !important; }
  `
      : '';

  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(cfg.cleanTitle)} • Literary Companion Anthology (${totalPages} Pages) | HistoryStep</title>
  <link rel="stylesheet" href="/fonts/editorial-fonts.css">
  <style>${buildSharedCss(cfg, tone)}${ww2OverrideCss}</style>
</head>
<body data-unit="${unitId}">
  <div class="screen-toolbar">
    <div>
      <strong style="font-size:9.2pt;">${escapeHtml(cfg.cleanTitle)} • Literary Companion Anthology</strong>
      <span style="margin-left:8px;font-size:7.6pt;color:#fde68a;font-weight:700;">Home Reading &amp; Tutor-Time Magazine • ${totalPages} Pages (A3 Saddle-Stitch)</span>
    </div>
    <div class="screen-toolbar-actions">
      <a href="/?view=reading&amp;unit=${unitId}">🎧 Digital Audio Companion</a>
      <a href="/?view=lessons&amp;unit=${unitId}">← Back to Unit Hub</a>
      <a href="/pdfs/${unitId}_literary_companion.pdf" download class="primary-dl">⬇ Download PDF (${totalPages}p)</a>
      <button type="button" onclick="window.print()" class="primary-print">🖨 Print A3 Booklet</button>
    </div>
  </div>

  ${pages.join('\n')}

  ${buildClientAutoFitAndSchoolScript()}
</body>
</html>`;

  return { html, lessonsCount: n, expectedPages: totalPages };
}

async function compileUnitBooklet(browser, baseUrl, unitId) {
  const { html, lessonsCount, expectedPages } = await buildUnitAnthologyHtml(unitId);

  const pubUnitDir = path.join(PUBLIC_DIR, 'units', unitId);
  const srcUnitDir = path.join(ROOT_DIR, 'units', unitId);
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });

  const pubHtmlPath = path.join(pubUnitDir, 'literary_companion.html');
  const srcHtmlPath = path.join(srcUnitDir, 'literary_companion.html');
  const pdfPath = path.join(PUB_PDF_DIR, `${unitId}_literary_companion.pdf`);

  fs.writeFileSync(pubHtmlPath, html, 'utf8');
  fs.writeFileSync(srcHtmlPath, html, 'utf8');

  const page = await browser.newPage();
  try {
    await page.goto(`${baseUrl}/units/${unitId}/literary_companion.html`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFitPages === 'function') window.autoFitPages();
    });

    const metrics = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('.page'));
      const proseEls = Array.from(document.querySelectorAll('.story-prose'));
      const proseFonts = proseEls.map((el) => {
        const px = parseFloat(window.getComputedStyle(el).fontSize) || 14;
        return +(px * 0.75).toFixed(2);
      });
      const horizClipCount = proseEls.filter((el) => el.scrollWidth > el.clientWidth + 1).length;
      const quizFonts = Array.from(document.querySelectorAll('.mcq-card')).map((el) => {
        const px = parseFloat(window.getComputedStyle(el).fontSize) || 10;
        return +(px * 0.75).toFixed(2);
      });
      return {
        domPages: els.length,
        minStoryPt: proseFonts.length ? Math.min(...proseFonts) : 11.5,
        maxStoryPt: proseFonts.length ? Math.max(...proseFonts) : 11.5,
        horizClipCount,
        minQuizPt: quizFonts.length ? Math.min(...quizFonts) : null,
        pages: els.map((el, i) => ({
          page: i + 1,
          kind: el.getAttribute('data-page-kind'),
          clientH: el.clientHeight,
          scrollH: el.scrollHeight,
          overflowPx: Math.max(0, el.scrollHeight - el.clientHeight),
        })),
      };
    });

    if (metrics.domPages !== expectedPages) {
      throw new Error(`[${unitId}] DOM page count mismatch: expected ${expectedPages}, found ${metrics.domPages}`);
    }
    const maxOverflowPx = Math.max(0, ...metrics.pages.map((p) => p.overflowPx));
    const badPages = metrics.pages.filter((p) => p.overflowPx > 2);
    if (badPages.length > 0) {
      throw new Error(`[${unitId}] DOM overflow > 2px detected: ${JSON.stringify(badPages)}`);
    }
    if (metrics.horizClipCount > 0) {
      throw new Error(`[${unitId}] Horizontal prose clipping detected on ${metrics.horizClipCount} story page(s)`);
    }
    if (metrics.minStoryPt < 10.6) {
      throw new Error(`[${unitId}] Story prose dropped below 10.6pt floor (found ${metrics.minStoryPt}pt)`);
    }

    const pdfUint8 = await page.pdf({
      format: 'A4',
      landscape: false,
      printBackground: true,
      margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
    });

    const pdfBuf = Buffer.from(pdfUint8);
    const parsedPdf = await pdfParse(pdfBuf);
    const actualPdfPages = parsedPdf.numpages;

    if (actualPdfPages !== expectedPages) {
      throw new Error(
        `[${unitId}] FATAL Skia PDF page-count mismatch! Expected ${expectedPages}, pdf-parse found ${actualPdfPages}`
      );
    }

    fs.writeFileSync(pdfPath, pdfBuf);

    return {
      unit: unitId,
      lessons: lessonsCount,
      expectedPages,
      actualPdfPages,
      maxOverflowPx,
      storyPt: `${metrics.minStoryPt}–${metrics.maxStoryPt}pt`,
      quizPt: metrics.minQuizPt ? `${metrics.minQuizPt}pt` : '—',
      sizeKb: Math.round(pdfBuf.length / 1024),
    };
  } finally {
    await page.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const includeFrozen = args.includes('--include-frozen');
  const cliUnits = args.filter((a) => !a.startsWith('-'));
  const requestedUnits = cliUnits.length > 0 ? cliUnits : ALL_UNIT_IDS;
  const targetUnits = [];

  for (const u of requestedUnits) {
    if (!includeFrozen && FROZEN_UNITS.has(u)) {
      console.log(`⏭️  Skipped frozen unit (desk-copy lock): ${u}`);
      continue;
    }
    targetUnits.push(u);
  }

  const server = await startLocalStaticServer(PUBLIC_DIR);
  const CHROME_EXEC_PATH =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    ...(CHROME_EXEC_PATH ? { executablePath: CHROME_EXEC_PATH } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const results = [];
  try {
    console.log(`📚 Compiling v3 Magazine/Anthology Literary Companions for ${targetUnits.length} unit(s) via ${server.baseUrl}...`);
    for (const unitId of targetUnits) {
      const res = await compileUnitBooklet(browser, server.baseUrl, unitId);
      results.push(res);
      console.log(
        `   ✅ ${res.unit.padEnd(28)} | ${String(res.lessons).padStart(2)} stories | ${String(res.actualPdfPages).padStart(2)}/${String(res.expectedPages).padStart(2)}p | overflow: ${res.maxOverflowPx}px | prose: ${res.storyPt.padEnd(13)} | quiz: ${String(res.quizPt).padEnd(6)} | ${res.sizeKb} KB`
      );
    }

    console.log('\n📊 FULL VERIFICATION SUMMARY:');
    console.table(results);
    console.log(`\n🎉 SUCCESS: All ${results.length} Literary Companion Anthologies compiled with exact signatures and 0 spillover!`);
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((err) => {
  console.error('\n❌ LITERARY COMPANION ANTHOLOGY BUILD FAILED:', err);
  process.exit(1);
});
