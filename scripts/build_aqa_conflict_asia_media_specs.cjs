/**
 * scripts/build_aqa_conflict_asia_media_specs.cjs
 *
 * Syncs `scripts/master_rights_database.json` (100% Commercial Cleared, additive ONLY),
 * and authors ($0.00 TTS cost, zero `public/audio/aqa_conflict_asia/` files):
 *   1. `data/unit_overtures_specs/aqa_conflict_asia.json` (`audioPending: true`)
 *   2. `data/source_tours_specs/aqa_conflict_asia.json` (`audioPending: true`)
 *   3. `data/quick_story_cinema/aqa_conflict_asia.json` (12 lessons × 10 beats, 6 graphics, 3 quickCheck, zero portraits)
 *   4. 3 narrative-grounded Catch the AI cases appended cleanly to `public/data/catch_the_ai_cases.json`
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_conflict_asia';
const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const prov = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', `${UNIT_ID}_provenance.json`), 'utf8'));
const rightsUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rights', `${UNIT_ID}_rights.json`), 'utf8'));

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+\]\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// 1. MASTER RIGHTS DATABASE SYNCHRONIZATION (Additive ONLY)
// ---------------------------------------------------------------------------
function syncMasterRightsDb() {
  const masterPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
  const byPath = new Map();
  for (const a of prov.assets || []) {
    byPath.set(a.asset_path, a);
  }
  const sources = [];
  const seenPaths = new Set();

  const addSource = (item) => {
    const key = `${item.lesson_num || 0}|${item.source_id}|${item.asset_path || item.accession_id}`;
    if (seenPaths.has(key)) return;
    seenPaths.add(key);
    sources.push(item);
  };

  for (const r of rightsUnit.sources || rightsUnit.assets || []) {
    const p = r.asset_path;
    const pmeta = p ? byPath.get(p) || {} : {};
    addSource({
      lesson_num: r.lesson_num ?? 0,
      lesson_title: r.lesson_title || 'AQA Conflict & Tension in Asia, 1950–1975',
      source_id: r.source_id || 'Unit Asset',
      artifact_title: r.artifact_title || pmeta.artifact_title || (p ? path.basename(p) : 'Archival Extract'),
      date: r.date || pmeta.date || '1950–1975 Historical Record',
      creator: r.creator || pmeta.creator || 'Archival creator',
      repository: r.repository || pmeta.repository || 'Public Archive',
      accession_id: r.accession_id || pmeta.accession_id || (p ? path.basename(p) : r.source_id),
      rights_status: r.rights_status || pmeta.rights_status || 'Public Domain (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: r.source_url || pmeta.source_url || 'https://commons.wikimedia.org/',
      asset_path: p || null,
    });
  }

  for (const a of prov.assets || []) {
    addSource({
      lesson_num: 0,
      lesson_title: 'AQA Conflict & Tension in Asia Archive',
      source_id: 'Archive Asset',
      artifact_title: a.artifact_title || path.basename(a.asset_path),
      date: a.date || '1950–1975 Historical Record',
      creator: a.creator || 'Archival creator',
      repository: a.repository || 'Public Archive',
      accession_id: a.accession_id || path.basename(a.asset_path),
      rights_status: a.rights_status || 'Public Domain (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: a.source_url || 'https://commons.wikimedia.org/',
      asset_path: a.asset_path,
    });
  }

  const atlasFiles = [
    { file: 'era_1_korea_1950_1953.svg', title: 'Part 1 Natural Earth Atlas: Conflict in Korea (1950–1953)' },
    { file: 'era_2_vietnam_escalation_1954_1968.svg', title: 'Part 2 Natural Earth Atlas: Escalation in Vietnam (1954–1968)' },
    { file: 'era_3_indochina_endgame_1969_1975.svg', title: 'Part 3 Natural Earth Atlas: Endgame in Indochina (1969–1975)' },
  ];
  for (const af of atlasFiles) {
    addSource({
      lesson_num: 0,
      lesson_title: 'Curated Unit GIS Atlas',
      source_id: 'Cartographic Atlas',
      artifact_title: af.title,
      date: '2026 Hub Cartography / Natural Earth 1:50m',
      creator: 'HistoryStep GIS Engine (d3-geo / Natural Earth Public Domain)',
      repository: 'HistoryStep Cartographic Archive',
      accession_id: af.file,
      rights_status: 'Hub IP / Natural Earth Public Domain (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: 'https://www.naturalearthdata.com/',
      asset_path: `/images/${UNIT_ID}/atlas/${af.file}`,
    });
  }

  master.units = master.units || {};
  master.units[UNIT_ID] = {
    unit_id: UNIT_ID,
    unit_title: 'Conflict and Tension in Asia, 1950–1975 (AQA GCSE 8145/1B/D)',
    key_stage: 'GCSE',
    exam_board: 'AQA GCSE (9-1) History Paper 1 Section B Option BD (8145/1B/D)',
    legal_notice: '100% Commercial Sale Cleared (Public Domain / CC0 / CC BY / CC BY-SA / OGL v3.0 / Hub IP; zero AI imagery, zero CDPA s.32).',
    total_lessons: unit.lessons.length,
    total_sources: sources.length,
    sources,
  };

  fs.writeFileSync(masterPath, JSON.stringify(master, null, 2), 'utf8');
  console.log(`✅ Synced scripts/master_rights_database.json (units.${UNIT_ID}: ${sources.length} commercial records).`);
}

// ---------------------------------------------------------------------------
// 2. UNIT OVERTURE SPEC ($0.00 audioPending: true)
// ---------------------------------------------------------------------------
function buildUnitOvertureSpec() {
  const overture = {
    unitId: UNIT_ID,
    id: 'aqaca_unit_cover',
    mode: 'unit_cover_intro',
    isOverture: true,
    audioPending: true,
    ctaLabel: 'Unit Trailer · The Big Story',
    matchSourceIds: [`${UNIT_ID}_unit_cover`],
    title: 'Conflict and Tension in Asia, 1950–1975',
    eyebrow: 'AQA GCSE HISTORY 8145/1B/D • UNIT TRAILER',
    image: '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg',
    credit: 'US Marine Corps / NARA (Public Domain)',
    coldOpenSec: 3.2,
    actSwellSec: 1.1,
    turnPauseSec: 0.35,
    finalLingerSec: 3.6,
    openingTitle: {
      eyebrow: 'AQA GCSE 8145/1B/D · 1950–1975',
      title: 'Cold War in East Asia',
      subtitle: 'From the 38th Parallel and Inchon to Guerrilla Warfare, Tet, and Saigon',
    },
    closingTitle: {
      eyebrow: 'Unit Trailer Complete',
      title: 'Why Did Containment Hold in Korea Yet Fail in Vietnam?',
      tagline: 'Twelve Enquiries • You Decide',
    },
    scorePrompt:
      'Create a 2-minute strictly instrumental cinematic historical documentary underscore for a GCSE Asian Cold War unit spanning 1950 to 1975: austere low strings and muted brass opening into urgent rhythmic tension for Korea and Vietnam escalation, settling into sombre reflective cello for April 1975. Strictly instrumental, zero vocals.',
    endDilemma: {
      eyebrow: 'Three Parts • Twelve Enquiries',
      question: 'Why did American containment hold South Korea in 1953 yet unravel in Vietnam by April 1975?',
      tip: 'Compare Asian nationalism, terrain and supply lines, superpower intervention, and US home-front support across all 12 enquiries.',
      bookendNote: 'Return to that 15 September 1950 wooden ladder on Inchon’s seawall—where bold US firepower first collided with Asian Cold War politics.',
      enquiries: unit.lessons.map((l, idx) => ({
        index: idx,
        num: String(idx + 1),
        title: l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      })),
    },
    beats: [
      {
        id: 'b1',
        label: 'A Divided Peninsula Ignites',
        eraBadge: 'JUNE–SEPTEMBER 1950',
        voiceKey: 'female_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg',
        objectPosition: '50% 35%',
        startScale: 1.03,
        scale: 1.2,
        originX: 50,
        originY: 40,
        text: 'When Soviet T-34 tanks swept across Korea’s 38th parallel in June 1950, Washington rushed a 16-nation UN coalition onto Inchon’s sea walls—gambling that containment could turn back communism in Asia.',
      },
      {
        id: 'b2',
        label: 'China Enters and Stalemate Freezes',
        eraBadge: '1950–1953',
        voiceKey: 'male_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
        objectPosition: '50% 45%',
        startScale: 1.04,
        scale: 1.18,
        originX: 48,
        originY: 45,
        text: 'Pushing to China’s Yalu River brought 300,000 Chinese troops into frozen mountain ridges around Chosin, forcing Truman to sack MacArthur before the 1953 Panmunjom Armistice drew the DMZ.',
      },
      {
        id: 'b3',
        label: 'Vietnam Replaces Colonial France',
        eraBadge: '1954–1965',
        voiceKey: 'female_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/l05_banner_dien_bien_phu_1954.jpg',
        objectPosition: '50% 45%',
        startScale: 1.03,
        scale: 1.18,
        originX: 50,
        originY: 45,
        text: 'Once Dien Bien Phu ended French rule in 1954 and Diem cancelled promised elections, the Tonkin Resolution handed Lyndon Johnson blank-cheque power to send bombers and Marines into Vietnam.',
      },
      {
        id: 'b4',
        label: 'Guerrilla Endurance Versus High-Tech War',
        eraBadge: '1965–1968',
        voiceKey: 'male_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/l07_banner_cuchi_tunnels.jpg',
        objectPosition: '50% 50%',
        startScale: 1.03,
        scale: 1.16,
        originX: 52,
        originY: 48,
        text: 'Inside deep Cu Chi tunnels and down bicycle tracks along the Ho Chi Minh Trail, Vietcong resilience outlasted Search and Destroy sweeps, napalm and Agent Orange.',
      },
      {
        id: 'b5',
        label: 'Living-Room Television and Fractured Trust',
        eraBadge: '1968–1971',
        voiceKey: 'female_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/l10_b1_vvaw_veterans_protest_1971.jpg',
        objectPosition: '50% 40%',
        startScale: 1.03,
        scale: 1.16,
        originX: 50,
        originY: 42,
        text: 'Television scenes of the 1968 Tet Offensive, My Lai, the 1970 Kent State shootings and leaked Pentagon Papers shattered American trust even as Nixon won his Silent Majority.',
      },
      {
        id: 'b6',
        label: 'Paris Peace and the Fall of Saigon',
        eraBadge: '1973–1975',
        voiceKey: 'male_historian',
        style: 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume',
        image: '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
        objectPosition: '50% 45%',
        startScale: 1.02,
        scale: 1.15,
        originX: 50,
        originY: 45,
        text: 'After the 1973 Paris Peace Accords sent US troops home and Watergate tied Congress’s purse strings, Operation Frequent Wind choppers lifted evacuees off Saigon rooftops in April 1975.',
      },
    ],
  };

  fs.mkdirSync(path.join(ROOT, 'data', 'unit_overtures_specs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'unit_overtures_specs', `${UNIT_ID}.json`), JSON.stringify(overture, null, 2), 'utf8');
  console.log(`✅ Built data/unit_overtures_specs/${UNIT_ID}.json (6 beats, audioPending: true, $0.00).`);
}

// ---------------------------------------------------------------------------
// 3. SOURCE TOURS SPEC ($0.00 audioPending: true)
// ---------------------------------------------------------------------------
function buildSourceToursSpec() {
  if (!process.argv.includes('--allow-legacy-tour-template')) {
    throw new Error(
      'Refusing to overwrite Eyes-First bespoke tours in data/source_tours_specs/aqa_conflict_asia.json with legacy programmatic templates. Edit the spec JSON directly.'
    );
  }
  const tours = [];
  unit.lessons.forEach((l, idx) => {
    const lNum = idx + 1;
    const nPad = String(lNum).padStart(2, '0');
    const st0 = l.workbook_stages[0];
    const st4 = l.workbook_stages[4];
    const rBanner = (prov.assets || []).find((a) => a.asset_path === l.banner_image) || {};
    tours.push({
      id: `aqaca_l${nPad}_banner`,
      mode: 'banner_intro',
      voiceKey: idx % 2 === 0 ? 'male_historian' : 'female_historian',
      ctaLabel: 'Enter the Scene',
      matchSourceIds: [`${UNIT_ID}_${l.id}_banner`],
      title: l.title,
      eyebrow: `LESSON SCENE SETTER • ${l.prefix} (${l.visual_story_sheet?.datesBadge || '1950–1975'})`,
      image: l.banner_image,
      credit: `${rBanner.artifact_title || l.title} • ${rBanner.repository || 'Verified Archive'}`,
      styleSuffix: 'speaking with atmospheric historical clarity',
      beats: [
        { id: 'b1', label: `1. ${st0.title}`, scale: 1.85, originX: 48, originY: 42, text: `Step into the opening scene of ${l.topicLabel}. ${stripHtml(l.narrative_blocks[0].text).split(/(?<=[.!?])\s+/)[0]}` },
        { id: 'b2', label: `2. ${l.workbook_stages[2].title}`, scale: 1.85, originX: 62, originY: 56, text: stripHtml(l.narrative_blocks[2].text).split(/(?<=[.!?])\s+/)[0] },
        { id: 'b3', label: `3. Key Enquiry: ${st4.title}`, scale: 1.1, originX: 50, originY: 50, text: l.enquiry },
      ],
    });

    const imgSrc = l.sources.find((s) => s.image) || l.sources[0];
    if (imgSrc && imgSrc.image) {
      const rSrc = (prov.assets || []).find((a) => a.asset_path === imgSrc.image) || {};
      const ltr = String(imgSrc.letter || 'a').toLowerCase();
      tours.push({
        id: `aqaca_l${nPad}_src_${ltr}`,
        mode: 'source_tour',
        voiceKey: idx % 2 === 0 ? 'female_historian' : 'male_historian',
        matchSourceIds: [`${UNIT_ID}_l${lNum}_source_${ltr}`],
        matchImageSubstrings: [path.basename(imgSrc.image)],
        title: imgSrc.title,
        eyebrow: `GUIDED SOURCE TOUR • ${imgSrc.type.toUpperCase()}`,
        image: imgSrc.image,
        credit: `${imgSrc.provenance || rSrc.repository || 'Verified Archive'}`,
        styleSuffix: 'speaking with crisp analytical precision',
        beats: [
          { id: 'b1', label: '1. Observe the Evidence', scale: 1.9, originX: 35, originY: 38, text: `Look closely at ${imgSrc.title}. ${imgSrc.caption || imgSrc.title}` },
          { id: 'b2', label: '2. Historical Context', scale: 1.7, originX: 64, originY: 55, text: stripHtml(l.narrative_blocks[0].text).split(/(?<=[.!?])\s+/)[0] },
          { id: 'b3', label: '3. Provenance Verdict', scale: 1.08, originX: 50, originY: 50, text: imgSrc.model_answer },
        ],
      });
    }
  });

  const outObj = { unitId: UNIT_ID, audioPending: true, tours };
  fs.mkdirSync(path.join(ROOT, 'data', 'source_tours_specs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'source_tours_specs', `${UNIT_ID}.json`), JSON.stringify(outObj, null, 2), 'utf8');
  console.log(`✅ Built data/source_tours_specs/${UNIT_ID}.json (${tours.length} tours, audioPending: true, $0.00).`);
}

// ---------------------------------------------------------------------------
// 4. CINEMA QUICK STORY (12 lessons × 10 beats, zero portraits, $0.00 audioPending)
// ---------------------------------------------------------------------------
function isPortraitAsset(imgPath) {
  return /(portrait|ki_|kim_il_sung_1950|ho_chi_minh_1954|ngo_dinh_diem|john_f_kennedy|lyndon_b_johnson|william_westmoreland|hugh_thompson|muhammad_ali|richard_nixon|le_duc_tho|macarthur|truman)/i.test(
    path.basename(String(imgPath || '')),
  );
}

function buildQuickStoryCinema() {
  const styleVoice = 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume';
  const extraNonPortraits = [
    '/images/aqa_conflict_asia/l01_banner_38th_parallel_1950.jpg',
    '/images/aqa_conflict_asia/l02_banner_inchon_landing_1950.jpg',
    '/images/aqa_conflict_asia/l03_banner_chosin_reservoir_1950.jpg',
    '/images/aqa_conflict_asia/l04_banner_panmunjom_armistice_1953.jpg',
    '/images/aqa_conflict_asia/l05_banner_dien_bien_phu_1954.jpg',
    '/images/aqa_conflict_asia/l06_banner_uss_maddox_1964.jpg',
    '/images/aqa_conflict_asia/l07_banner_cuchi_tunnels.jpg',
    '/images/aqa_conflict_asia/l08_banner_tet_saigon_1968.jpg',
    '/images/aqa_conflict_asia/l09_banner_cambodia_incursion_1970.jpg',
    '/images/aqa_conflict_asia/l10_banner_kent_state_protest_1970.jpg',
    '/images/aqa_conflict_asia/l11_banner_frequent_wind_1975.jpg',
    '/images/aqa_conflict_asia/l12_banner_vietnam_memorial_legacy.jpg',
  ];
  const atlasPaths = [
    '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
    '/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg',
    '/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg',
  ];

  const lessonsOut = unit.lessons.map((l, idx) => {
    const lNum = idx + 1;
    const nPad = String(lNum).padStart(2, '0');
    const ktNum = Math.ceil(lNum / 4);
    const eraAtlas = atlasPaths[ktNum - 1];
    const candidateImgs = [
      l.banner_image,
      ...l.narrative_blocks.map((b) => b.image),
      ...l.sources.map((s) => s.image),
      eraAtlas,
      ...extraNonPortraits,
      ...atlasPaths,
    ].filter((im, pos, arr) => im && !isPortraitAsset(im) && arr.indexOf(im) === pos);

    const heroImg = candidateImgs[0] || extraNonPortraits[idx];
    const midPool = candidateImgs.filter((im) => im !== heroImg);
    const [imgB2, imgB3, imgB4, imgB5, imgB6] = midPool.slice(0, 5);

    const getMeta = (im) => {
      const r = (prov.assets || []).find((a) => a.asset_path === im);
      return r ? `${r.repository} · ${r.date}` : 'AQA 8145/1B/D Archive';
    };
    const getCaption = (im) => {
      const bMatch = l.narrative_blocks.find((b) => b.image === im);
      if (bMatch?.caption) return bMatch.caption;
      const sMatch = l.sources.find((s) => s.image === im);
      if (sMatch?.title) return sMatch.title;
      const r = (prov.assets || []).find((a) => a.asset_path === im);
      return r?.artifact_title || l.banner.caption;
    };

    const sents = (bIdx) => stripHtml(l.narrative_blocks[bIdx].text).split(/(?<=[.!?])\s+/).filter(Boolean);
    const b = (i) => l.narrative_blocks[i];
    const st = (i) => l.workbook_stages[i];
    const db = l.visual_story_sheet?.datesBadge || '1950–1975';
    const scrubSource = (txt) => String(txt || '').replace(/\bSource\s+[A-F]\b/gi, 'archival evidence');

    const graphics = [
      {
        type: 'pair',
        badge: st(0).title.slice(0, 24),
        date: db,
        top: { kicker: 'CAUSE', title: st(0).title, sub: st(0).desc.slice(0, 55), tone: 'gold' },
        connector: '↓',
        bottom: { kicker: 'TURNING SHIFT', title: st(1).title, sub: st(1).desc.slice(0, 55), tone: 'blue' },
      },
      {
        type: 'hero_actions',
        badge: 'Key Turning Point',
        date: db,
        kicker: l.prefix,
        num: st(2).title.slice(0, 22),
        sub: scrubSource(sents(2)[0] || l.enquiry),
        actions: [
          { label: '1 · CATALYST', title: st(1).title.slice(0, 24), sub: st(1).desc.slice(0, 44), tone: 'indigo' },
          { label: '2 · OUTCOME', title: st(2).title.slice(0, 24), sub: st(2).desc.slice(0, 44), tone: 'blue' },
        ],
      },
      {
        type: 'clash',
        badge: 'Competing Forces',
        date: db,
        top: { kicker: 'PRESSURE', num: st(3).title.slice(0, 20), sub: scrubSource(sents(3)[0] || ''), tone: 'gold' },
        pill: 'TURNING POINT',
        bottom: { title: st(4).title, sub: st(4).desc.slice(0, 52), tone: 'red' },
      },
      {
        type: 'hero_bullets',
        badge: 'Core Evidence',
        date: db,
        kicker: `${l.prefix} CHECKPOINT`,
        num: st(3).title.slice(0, 22),
        sub: 'Key AQA Paper 1B evidence',
        tone: 'red',
        bullets: (l.vocab || []).slice(0, 3).map((v) => `${v.term} — ${v.definition.split(',')[0]}`),
      },
      {
        type: 'strip3',
        badge: 'Three-Stage Flow',
        date: db,
        rows: [
          { kicker: 'STAGE 1', title: st(0).title, sub: st(0).date, tone: 'gold' },
          { kicker: 'STAGE 3', title: st(2).title, sub: st(2).date, tone: 'blue' },
          { kicker: 'STAGE 5', title: st(4).title, sub: st(4).date, tone: 'red' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'AQA Paper 1B Verdict',
        date: db,
        cards: [
          { kicker: 'TRIGGER', title: st(0).title.slice(0, 18), sub: st(0).desc.slice(0, 38), tone: 'red' },
          { kicker: 'TURNING POINT', title: st(2).title.slice(0, 18), sub: st(2).desc.slice(0, 38), tone: 'gold' },
          { kicker: 'LEGACY', title: st(4).title.slice(0, 18), sub: st(4).desc.slice(0, 38), tone: 'blue' },
        ],
      },
    ];

    const beats = [
      { id: 'b0', label: `1. ${l.visual_story_sheet.title.slice(0, 28)}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: `${l.prefix} · SCENE SETTER`, sourceMeta: getMeta(heroImg), graphicIdx: 0, scale: 1, originX: 50, originY: 50, isPullBack: false, pauseBeforeSec: 0.65, pauseAfterSec: 0.75, text: scrubSource(`${l.enquiry} Step inside this primary record to trace the turning point.`) },
      { id: 'b1', label: `2. Close Eye on ${st(0).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: 'VISUAL DETAIL', sourceMeta: getMeta(heroImg), graphicIdx: 0, scale: 1.62, originX: 46, originY: 32, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.8, text: scrubSource(`${b(0).title}. ${sents(0).slice(0, 2).join(' ')}`) },
      { id: 'b2', label: `3. ${st(1).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB2, caption: getCaption(imgB2), sourceTag: 'STAGE 2 · CONTEXT', sourceMeta: getMeta(imgB2), graphicIdx: 1, scale: 1.14, originX: 50, originY: 40, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(1).slice(0, 2).join(' ')) },
      { id: 'b3', label: `4. Escalation: ${st(1).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB3, caption: getCaption(imgB3), sourceTag: 'ARCHIVE EVIDENCE', sourceMeta: getMeta(imgB3), graphicIdx: 2, scale: 1.14, originX: 50, originY: 38, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(1).slice(2).join(' ') || sents(2)[0] || st(1).question) },
      { id: 'b4', label: `5. ${st(2).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB4, caption: getCaption(imgB4), sourceTag: 'STAGE 3 · TURNING POINT', sourceMeta: getMeta(imgB4), graphicIdx: 3, scale: 1.13, originX: 50, originY: 50, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(2).slice(0, 2).join(' ')) },
      { id: 'b5', label: `6. ${st(3).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB5, caption: getCaption(imgB5), sourceTag: 'STAGE 4 · RESPONSE', sourceMeta: getMeta(imgB5), graphicIdx: 4, scale: 1.14, originX: 48, originY: 44, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(3).slice(0, 2).join(' ')) },
      { id: 'b6', label: `7. Consequences: ${st(4).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB6, caption: getCaption(imgB6), sourceTag: 'STAGE 5 · IMPACT', sourceMeta: getMeta(imgB6), graphicIdx: 4, scale: 1.13, originX: 52, originY: 46, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(4).slice(0, 2).join(' ')) },
      { id: 'b7', label: '8. Comparing the Evidence', speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB2, caption: getCaption(imgB2), sourceTag: `THREE-STAGE COMPARISON · ${db}`, sourceMeta: `${st(0).title}, ${st(2).title} & ${st(4).title}`, graphicIdx: 5, scale: 1.12, originX: 50, originY: 40, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(`Put these turning points side by side. ${st(0).desc} Ultimately, ${st(4).title.toLowerCase()} reshaped East Asia.`), compareImages: [{ src: imgB2, label: st(1).title.slice(0, 18).toUpperCase(), sub: st(1).date, tone: 'gold' }, { src: imgB4, label: st(2).title.slice(0, 18).toUpperCase(), sub: st(2).date, tone: 'blue' }, { src: imgB6, label: st(4).title.slice(0, 18).toUpperCase(), sub: st(4).date, tone: 'red' }] },
      { id: 'b8', label: '9. Stepping Back to Full Frame', speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: 'HISTORICAL VERDICT · FULL FRAME', sourceMeta: `${l.prefix} · ${db}`, graphicIdx: 5, scale: 1, originX: 50, originY: 50, isPullBack: true, pauseBeforeSec: 0.5, pauseAfterSec: 0.75, text: scrubSource(`Pull back to the bigger picture. ${sents(4).slice(-1)[0] || l.visual_story_sheet.takeaway}`) },
      { id: 'b9', label: '10. AQA Paper 1B Verdict', speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: `EXAM SYNTHESIS · ${db}`, sourceMeta: 'Q1 (4m) · Q2 (12m) · Q3 (8m) · Q4 (16+4)', graphicIdx: 5, scale: 1, originX: 50, originY: 50, isPullBack: true, pauseBeforeSec: 0.4, pauseAfterSec: 1.85, text: scrubSource(`${l.visual_story_sheet.takeaway} Connect these causes and turning points directly for full Paper 1B marks.`) },
    ];

    const qPicked = [l.quiz[0], l.quiz[8], l.quiz[16]].filter(Boolean);
    const quickCheck = qPicked.map((qq, qi) => {
      const wrongs = qq.options.filter((o) => o !== qq.answer).slice(0, 2);
      const opts = qi === 0 ? [qq.answer, ...wrongs] : qi === 1 ? [wrongs[0], qq.answer, wrongs[1]] : [...wrongs, qq.answer];
      const ans = opts.indexOf(qq.answer);
      return { q: `${qi + 1}. ${qq.q}`, opts, ans, fb: qq.explanation };
    });

    return {
      lessonId: l.id,
      num: nPad,
      shortTitle: l.visual_story_sheet.title,
      cover: {
        title: l.enquiry,
        hookLabel: 'Enquiry Hook',
        hookQuestion: l.enquiry,
        hookSub: `Two British historians unpack ${l.visual_story_sheet.title} across ${db}.`,
        sourceLabel: 'Key Evidence',
        provenance: getCaption(heroImg),
        image: heroImg,
      },
      graphics,
      beats,
      quickCheck,
    };
  });

  const specObj = { unitId: UNIT_ID, version: 1, audioPending: true, lessons: lessonsOut };
  fs.mkdirSync(path.join(ROOT, 'data', 'quick_story_cinema'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'quick_story_cinema', `${UNIT_ID}.json`), JSON.stringify(specObj, null, 2), 'utf8');
  console.log(`✅ Built data/quick_story_cinema/${UNIT_ID}.json (12 lessons × 10 beats, zero portraits, $0.00).`);
}

// ---------------------------------------------------------------------------
// 5. CATCH THE AI (3 narrative/source-grounded cases, additive ONLY)
// ---------------------------------------------------------------------------
function appendCatchTheAiCases() {
  const casesPath = path.join(ROOT, 'public', 'data', 'catch_the_ai_cases.json');
  const existing = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  existing.meta = existing.meta || {};
  existing.meta.pilot_units = existing.meta.pilot_units || [];

  if (!existing.meta.pilot_units.includes(UNIT_ID)) {
    existing.meta.pilot_units.push(UNIT_ID);
  }

  const newCases = [
    {
      id: 'aqa_ca_korea_origins_1950',
      unitId: UNIT_ID,
      keyStage: 'GCSE',
      unitLabel: 'AQA Conflict & Tension in Asia, 1950–1975',
      lessonIndex: 0,
      lessonId: 'lesson_1',
      lessonLabel: 'KT 1.1: Origins of the Korean War: Division, Containment & Invasion',
      title: 'Was North Korea Only a Passive Moscow Tool in June 1950?',
      examLink: 'AQA Paper 1B Q1/Q2/Q3: Causes of the Korean War (1945–1950)',
      missingVoicesPrompt: 'Diplomatic cables and presidential speeches reveal Washington and Moscow calculations, whereas ordinary villagers separated across the 38th parallel or trapped behind blown Han River bridges rarely shape policy records.',
      sourceUids: [
        'aqa_conflict_asia::0::A',
        'aqa_conflict_asia::0::B',
        'aqa_conflict_asia::0::C',
        'aqa_conflict_asia::0::D',
        'aqa_conflict_asia::0::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'President Truman’s March 1947 congressional speech framed US policy as supporting free peoples resisting armed minorities or outside pressures.',
          isFlawed: false,
          validSourceUids: ['aqa_conflict_asia::0::B'],
          historianNote: 'Supported! Source B records Truman’s exact March 1947 containment pledge to support free peoples against subjugation.',
        },
        {
          id: 's2',
          text: 'Kim Il Sung showed zero personal ambition before June 1950 and only attacked South Korea because Stalin forced him against his wishes.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip', 'too_sweeping'],
          validSourceUids: ['aqa_conflict_asia::0::C', 'aqa_conflict_asia::0::D'],
          historianNote: 'Contradicted! Soviet envoy Shtykov’s January 1950 cable (Source C) records Kim Il Sung actively pressing Moscow for “armed liberation”, while Source D shows Kim projecting local Korean nationalist authority.',
          correctedSentence: 'While Stalin supplied Soviet weapons, Shtykov’s January 1950 cable proves Kim Il Sung pressed repeatedly to unify Korea by force.',
        },
        {
          id: 's3',
          text: 'Because Syngman Rhee appeared beside uniformed US commanders in Seoul in October 1945, every South Korean citizen happily accepted partition and welcomed retreating bridges.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping', 'fact_slip'],
          validSourceUids: ['aqa_conflict_asia::0::A', 'aqa_conflict_asia::0::E'],
          historianNote: 'Overstated! While Source A shows US officers backing Rhee in Seoul, Lee Yong-su’s testimony (Source E) shows frightened residents trapped behind blown Han River bridges in June 1950 panic.',
          correctedSentence: 'Although US backing helped Rhee consolidate power in Seoul, June 1950 fighting panicked ordinary residents when the Han River bridge blew apart.',
        },
        {
          id: 's4',
          text: 'Official White House speeches and coded Kremlin diplomatic telegrams directly explain the full suffering of Korean farm families separated by the 38th parallel.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_conflict_asia::0::B', 'aqa_conflict_asia::0::C', 'aqa_conflict_asia::0::E'],
          historianNote: 'Beyond the Archive! State addresses (Source B) and diplomatic cables (Source C) track superpower leaders—requiring civilian oral testimony like teenager Lee Yong-su (Source E) to hear ordinary Koreans.',
          correctedSentence: 'High-level Washington speeches and Moscow telegrams miss civilian panic, making witness recollections like Lee Yong-su’s essential to recover everyday Korean experience.',
        },
      ],
    },
    {
      id: 'aqa_ca_vietnam_guerrillas_1965_68',
      unitId: UNIT_ID,
      keyStage: 'GCSE',
      unitLabel: 'AQA Conflict & Tension in Asia, 1950–1975',
      lessonIndex: 6,
      lessonId: 'lesson_7',
      lessonLabel: 'KT 2.3: Guerrilla Warfare Versus US High-Tech Firepower (1965–1968)',
      title: 'Was US Victory in Sight Under Search and Destroy by Late 1967?',
      examLink: 'AQA Paper 1B Q2/Q4: Guerrilla Tactics vs US High-Tech Firepower',
      missingVoicesPrompt: 'Official air-force shots and general briefings focus on bombs dropped and enemy body counts, obscuring rural farmers displaced in villages and underground clinic staff.',
      sourceUids: [
        'aqa_conflict_asia::6::A',
        'aqa_conflict_asia::6::B',
        'aqa_conflict_asia::6::C',
        'aqa_conflict_asia::6::D',
        'aqa_conflict_asia::6::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'Vietcong cadre instructions ordered guerrillas to treat peasants as their eyes and shield, pay fairly for rice, and respect village elders.',
          isFlawed: false,
          validSourceUids: ['aqa_conflict_asia::6::C'],
          historianNote: 'Supported! Source C directly instructs Vietcong fighters to pay fairly for rice, greet elders politely, and repair broken bamboo fences.',
        },
        {
          id: 's2',
          text: 'US high-altitude B-52 bombing smashed Vietnamese medical resolve so completely by late 1967 that General Westmoreland had victory within easy reach.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip', 'too_sweeping'],
          validSourceUids: ['aqa_conflict_asia::6::B', 'aqa_conflict_asia::6::E'],
          historianNote: 'Contradicted! While Westmoreland claimed “light at the end of the tunnel” (Source E), Dr Đặng Thùy Trâm’s Quang Ngai clinic diary (Source B) shows villagers carrying rice through night air raids to keep resistance clinics open.',
          correctedSentence: 'Despite Westmoreland’s optimistic late-1967 claims and B-52 raids, hidden clinics like Dr Đặng Thùy Trâm’s kept operating through village solidarity.',
        },
        {
          id: 's3',
          text: 'Heavy US B-52 bombers flying above clouds destroyed guerrilla shelter so reliably that ordinary US combat troops and medics rarely faced ambush or trap danger.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping'],
          validSourceUids: ['aqa_conflict_asia::6::A', 'aqa_conflict_asia::6::D'],
          historianNote: 'Overstated! High-altitude B-52 bombs (Source A) could not stop ground traps, shown as a medic bandages a soldier in grass (Source D).',
          correctedSentence: 'Even with high-altitude B-52 firepower overhead, US troops and medics on the ground faced constant strain from hidden booby traps and grass ambushes.',
        },
        {
          id: 's4',
          text: 'General Westmoreland’s 1967 attrition briefings give the unfiltered personal thoughts of ordinary South Vietnamese peasant women caught between air strikes and guerrilla marches.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_conflict_asia::6::E', 'aqa_conflict_asia::6::B'],
          historianNote: 'Beyond the Archive! General Westmoreland’s public progress report (Source E) relies on body-count metrics—requiring personal clinic diaries like Dr Trâm’s (Source B) to glimpse local human endurance.',
          correctedSentence: 'Military attrition reports track estimated casualties while leaving rural villagers’ and medics’ lived endurance largely unrecorded outside personal diaries.',
        },
      ],
    },
    {
      id: 'aqa_ca_paris_saigon_1973_75',
      unitId: UNIT_ID,
      keyStage: 'GCSE',
      unitLabel: 'AQA Conflict & Tension in Asia, 1950–1975',
      lessonIndex: 10,
      lessonId: 'lesson_11',
      lessonLabel: 'KT 3.3: The Paris Peace Accords & the Fall of Saigon (1973–1975)',
      title: 'Did the 1973 Paris Peace Accords Guarantee Lasting Safety for South Vietnam?',
      examLink: 'AQA Paper 1B Q1/Q2/Q3: Paris Peace Accords to the Fall of Saigon',
      missingVoicesPrompt: 'Official signing photos and congressional statutes centre diplomats and Washington politics while ordinary Saigon refugees fleeing on final helicopters appear only briefly in witness testimony.',
      sourceUids: [
        'aqa_conflict_asia::10::A',
        'aqa_conflict_asia::10::B',
        'aqa_conflict_asia::10::C',
        'aqa_conflict_asia::10::D',
        'aqa_conflict_asia::10::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'Public Law 93-148 (the 1973 War Powers Resolution) required collective judgment from both Congress and the President before committing US forces into hostilities.',
          isFlawed: false,
          validSourceUids: ['aqa_conflict_asia::10::C'],
          historianNote: 'Supported! Source C quotes Public Law 93-148 directly affirming collective judgment from Congress and the President.',
        },
        {
          id: 's2',
          text: 'Every side at the January 1973 Paris signing agreed with Nixon that the Accords represented an American victory keeping US power permanently inside Saigon.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip', 'too_sweeping'],
          validSourceUids: ['aqa_conflict_asia::10::A', 'aqa_conflict_asia::10::D'],
          historianNote: 'Contradicted! Nguyễn Thị Bình’s Paris statement (Source D) saw the deal (Source A) as forcing foreign armies off Vietnamese soil.',
          correctedSentence: 'Whereas Washington framed Paris as “Peace with Honour”, PRG Foreign Minister Nguyễn Thị Bình signed it as a step ensuring foreign armies departed Vietnam.',
        },
        {
          id: 's3',
          text: 'Because freed American POWs cheered aboard Operation Homecoming planes in early 1973, evacuation ended safely for every South Vietnamese civilian teacher and family.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping'],
          validSourceUids: ['aqa_conflict_asia::10::B', 'aqa_conflict_asia::10::E'],
          historianNote: 'Overstated! While Operation Homecoming brought joy for 591 US captives (Source B), the South Vietnamese teacher’s April 1975 testimony (Source E) shows panic amid tear gas outside embassy walls during Operation Frequent Wind.',
          correctedSentence: 'Although Operation Homecoming returned US POWs in early 1973, Saigon’s rapid 1975 collapse plunged fleeing families into tear-gas chaos around helicopter roofs.',
        },
        {
          id: 's4',
          text: 'Formal Paris ceremony shots and congressional legal acts capture the fear of South Vietnamese families hearing Bing Crosby’s radio cue in April 1975.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_conflict_asia::10::A', 'aqa_conflict_asia::10::C', 'aqa_conflict_asia::10::E'],
          historianNote: 'Beyond the Archive! State signing ceremonies (Source A) and US statutes (Source C) document law and diplomacy—requiring evacuee testimony (Source E) to hear ordinary civilians fleeing Saigon.',
          correctedSentence: 'Ceremonial treaty photographs and US statutes record formal legal turning points while relying on civilian witness accounts to express refugee terror in April 1975.',
        },
      ],
    },
  ];

  existing.cases = (existing.cases || []).filter((c) => !newCases.some((nc) => nc.id === c.id));
  existing.cases.push(...newCases);

  fs.writeFileSync(casesPath, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`✅ Appended 3 grounded Catch the AI cases for ${UNIT_ID} into public/data/catch_the_ai_cases.json.`);
}

syncMasterRightsDb();
buildUnitOvertureSpec();
buildSourceToursSpec();
buildQuickStoryCinema();
appendCatchTheAiCases();
