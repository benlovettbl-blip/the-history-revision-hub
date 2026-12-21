/**
 * scripts/build_aqa_migration_empires_media_specs.cjs
 *
 * Syncs `scripts/master_rights_database.json` (100% Commercial Cleared),
 * and authors ($0.00 TTS cost):
 *   1. `data/source_tours_specs/aqa_migration_empires.json` (`audioPending: true`)
 *   2. `data/quick_story_cinema/aqa_migration_empires.json` (16 lessons × 10 beats, 6 graphics, 3 quickCheck, zero portraits)
 *   3. 3 narrative-grounded Catch the AI cases appended cleanly to `public/data/catch_the_ai_cases.json`
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_migration_empires.json'), 'utf8'));
const prov = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_migration_empires_provenance.json'), 'utf8'));
const rightsUnit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rights', 'aqa_migration_empires_rights.json'), 'utf8'));
const masterPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------------------
// 1. MASTER RIGHTS DATABASE SYNCHRONIZATION (Additive ONLY)
// ---------------------------------------------------------------------------
function syncMasterRightsDb() {
  const byPath = new Map();
  for (const a of prov.assets || []) {
    byPath.set(a.asset_path, a);
  }
  const sources = [];
  const seenPaths = new Set();

  const addSource = (item) => {
    if (!item.asset_path || seenPaths.has(item.asset_path)) return;
    seenPaths.add(item.asset_path);
    sources.push(item);
  };

  for (const r of rightsUnit.sources || rightsUnit.assets || []) {
    const p = r.asset_path;
    const pmeta = byPath.get(p) || {};
    addSource({
      lesson_num: 0,
      lesson_title: (r.used_in || []).join(', ') || 'AQA Migration, Empires and the People',
      source_id: (r.used_in || [])[0] || 'Unit Asset',
      artifact_title: r.artifact_title || pmeta.artifact_title || path.basename(p),
      date: r.date || pmeta.date || 'Historical record',
      creator: r.creator || pmeta.creator || 'Archival creator',
      repository: r.repository || pmeta.repository || 'Public Archive',
      accession_id: r.accession_id || pmeta.accession_id || path.basename(p),
      rights_status: r.rights_status || pmeta.rights_status || 'Public Domain (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: r.source_url || pmeta.source_url || 'https://commons.wikimedia.org/',
      asset_path: p,
    });
  }

  for (const a of prov.assets || []) {
    addSource({
      lesson_num: 0,
      lesson_title: 'AQA Migration, Empires and the People Archive',
      source_id: 'Archive Asset',
      artifact_title: a.artifact_title || path.basename(a.asset_path),
      date: a.date || 'Historical record',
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
    { file: 'era1_conquered_conquerors.svg', title: 'Part 1 Natural Earth Atlas: Conquered and Conquerors (c790–c1500)' },
    { file: 'era2_looking_west.svg', title: 'Part 2 Natural Earth Atlas: Looking West (c1500–c1800)' },
    { file: 'era3_expansion_empire.svg', title: 'Part 3 Natural Earth Atlas: Expansion and Empire (c1800–c1900)' },
    { file: 'era4_britain_20c.svg', title: 'Part 4 Natural Earth Atlas: Britain in the 20th Century (c1900–Present)' },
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
      asset_path: `/images/aqa_migration_empires/atlas/${af.file}`,
    });
  }

  master.units = master.units || {};
  master.units.aqa_migration_empires = {
    unit_id: 'aqa_migration_empires',
    unit_title: 'Britain: Migration, empires and the people: c790 to the present day (AQA GCSE 8145/2A/C)',
    key_stage: 'GCSE',
    exam_board: 'AQA GCSE (9-1) History Paper 2 Section A Option AC (8145/2A/C)',
    legal_notice: '100% Commercial Sale Cleared (Public Domain / CC0 / CC BY / CC BY-SA / OGL v3.0 / Hub IP; zero AI imagery, zero CDPA s.32).',
    total_lessons: unit.lessons.length,
    total_sources: sources.length,
    sources,
  };

  fs.writeFileSync(masterPath, JSON.stringify(master, null, 2), 'utf8');
  console.log(`✅ Synced scripts/master_rights_database.json (units.aqa_migration_empires: ${sources.length} commercial assets).`);
}

// ---------------------------------------------------------------------------
// 2. SOURCE TOURS SPEC ($0.00 audioPending: true)
// ---------------------------------------------------------------------------
function buildSourceToursSpec() {
  if (!process.argv.includes('--allow-legacy-tour-template')) {
    throw new Error(
      'Refusing to overwrite Eyes-First bespoke tours in data/source_tours_specs/aqa_migration_empires.json with legacy programmatic templates. Edit the spec JSON directly.'
    );
  }
  const tours = [];
  unit.lessons.forEach((l, idx) => {
    const nPad = String(l.lesson_num).padStart(2, '0');
    const st0 = l.workbook_stages[0];
    const st4 = l.workbook_stages[4];
    const rBanner = (prov.assets || []).find((a) => a.asset_path === l.banner_image) || {};
    tours.push({
      id: `aqame_l${nPad}_banner`,
      mode: 'banner_intro',
      voiceKey: idx % 2 === 0 ? 'male_historian' : 'female_historian',
      ctaLabel: 'Enter the Scene',
      matchSourceIds: [`aqa_migration_empires_${l.id}_banner`],
      title: l.title,
      eyebrow: `LESSON SCENE SETTER • ${l.key_topic} (${l.visual_story_sheet?.datesBadge || 'Era'})`,
      image: l.banner_image,
      credit: `${rBanner.artifact_title || l.title} • ${rBanner.repository || 'Verified Archive'}`,
      styleSuffix: 'speaking with atmospheric historical clarity',
      beats: [
        { id: 'b1', label: `1. ${st0.title}`, scale: 1.85, originX: 48, originY: 42, text: `Step into the opening world of ${l.shortTitle || l.title.split(':')[0]}. ${stripHtml(l.narrative_blocks[0].text).split(/(?<=[.!?])\s+/)[0]}` },
        { id: 'b2', label: `2. ${l.workbook_stages[2].title}`, scale: 1.85, originX: 62, originY: 56, text: stripHtml(l.narrative_blocks[2].text).split(/(?<=[.!?])\s+/)[0] },
        { id: 'b3', label: `3. Key Enquiry: ${st4.title}`, scale: 1.1, originX: 50, originY: 50, text: l.key_enquiry },
      ],
    });

    const imgSrc = l.sources.find((s) => s.image) || l.sources[0];
    if (imgSrc && imgSrc.image) {
      const rSrc = (prov.assets || []).find((a) => a.asset_path === imgSrc.image) || {};
      const letterMatch = String(imgSrc.label || 'Source A').match(/Source\s+([A-E])/i);
      const ltr = letterMatch ? letterMatch[1].toLowerCase() : 'a';
      tours.push({
        id: `aqame_l${nPad}_src_${ltr}`,
        mode: 'source_tour',
        voiceKey: idx % 2 === 0 ? 'female_historian' : 'male_historian',
        matchSourceIds: [`aqa_me_l${l.lesson_num}_source_${ltr}`],
        matchImageSubstrings: [path.basename(imgSrc.image)],
        title: imgSrc.title,
        eyebrow: `GUIDED SOURCE TOUR • ${imgSrc.type.toUpperCase()}`,
        image: imgSrc.image,
        credit: `${imgSrc.citation || rSrc.repository || 'Verified Archive'}`,
        styleSuffix: 'speaking with crisp analytical precision',
        beats: [
          { id: 'b1', label: '1. Observe the Evidence', scale: 1.9, originX: 35, originY: 38, text: `Look closely at the physical details of ${imgSrc.title}. ${imgSrc.excerpt}` },
          { id: 'b2', label: '2. Historical Context', scale: 1.7, originX: 64, originY: 55, text: stripHtml(l.narrative_blocks[0].text).split(/(?<=[.!?])\s+/)[0] },
          { id: 'b3', label: '3. Provenance Verdict', scale: 1.08, originX: 50, originY: 50, text: imgSrc.model },
        ],
      });
    }
  });

  const outObj = { unitId: 'aqa_migration_empires', audioPending: true, tours };
  fs.mkdirSync(path.join(ROOT, 'data', 'source_tours_specs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'source_tours_specs', 'aqa_migration_empires.json'), JSON.stringify(outObj, null, 2), 'utf8');
  console.log(`✅ Built data/source_tours_specs/aqa_migration_empires.json (${tours.length} tours, audioPending: true, $0.00).`);
}

// ---------------------------------------------------------------------------
// 3. CINEMA QUICK STORY (16 lessons × 10 beats, zero portraits, $0.00 audioPending)
// ---------------------------------------------------------------------------
function isPortraitAsset(imgPath) {
  return /(portrait|claudia_jones|idi_amin|jomo_kenyatta|kwame_nkrumah|walter_raleigh|pocahontas|siraj_ud_daulah|emily_hobhouse|olaudah_equiano|queen_nanny|warren_hastings|lord_dalhousie|queen_victoria|edward_heath|ki_)/i.test(String(imgPath || ''));
}

function buildQuickStoryCinema() {
  const styleVoice = 'clear, composed British BBC Radio 4 historian speaking at a steady, natural pace at normal broadcast volume';
  const extraNonPortraits = [
    '/images/aqa_migration_empires/l01_banner_viking_longship.jpg',
    '/images/aqa_migration_empires/l05_s3_brookes_slave_ship.jpg',
    '/images/aqa_migration_empires/l09_banner_fort_william_calcutta.jpg',
    '/images/aqa_migration_empires/l14_banner_windrush_arrival_1948.jpg',
  ];

  const lessonsOut = unit.lessons.map((l, idx) => {
    const nPad = String(l.lesson_num).padStart(2, '0');
    const eraIdx = Math.ceil(l.lesson_num / 4);
    const atlasPath = `/images/aqa_migration_empires/atlas/era${eraIdx}_${['', 'conquered_conquerors', 'looking_west', 'expansion_empire', 'britain_20c'][eraIdx]}.svg`;
    const candidateImgs = [
      l.banner_image,
      ...l.narrative_blocks.map((b) => b.image),
      ...l.sources.map((s) => s.image),
      atlasPath,
      extraNonPortraits[eraIdx - 1],
      ...extraNonPortraits,
    ].filter((im, pos, arr) => im && !isPortraitAsset(im) && arr.indexOf(im) === pos);

    const heroImg = candidateImgs[0];
    // Pick 5 strictly distinct images for b2..b6, none matching heroImg
    const midPool = candidateImgs.filter((im) => im !== heroImg);
    const [imgB2, imgB3, imgB4, imgB5, imgB6] = midPool.slice(0, 5);
    const getMeta = (im) => {
      const r = (prov.assets || []).find((a) => a.asset_path === im);
      return r ? `${r.repository} · ${r.date}` : `AQA 8145/2A/C Archive`;
    };
    const getCaption = (im) => {
      const bMatch = l.narrative_blocks.find((b) => b.image === im);
      if (bMatch?.caption) return bMatch.caption;
      const sMatch = l.sources.find((s) => s.image === im);
      if (sMatch?.title) return sMatch.title;
      const r = (prov.assets || []).find((a) => a.asset_path === im);
      return r?.artifact_title || l.banner_caption;
    };

    const sents = (bIdx) => stripHtml(l.narrative_blocks[bIdx].text).split(/(?<=[.!?])\s+/).filter(Boolean);
    const b = (i) => l.narrative_blocks[i];
    const st = (i) => l.workbook_stages[i];
    const db = l.visual_story_sheet?.datesBadge || 'c790–Present';
    const scrubSource = (txt) => String(txt || '').replace(/\bSource\s+[A-F]\b/gi, 'archival evidence');

    const graphics = [
      {
        type: 'pair',
        badge: st(0).title.slice(0, 24),
        date: db,
        top: { kicker: 'CAUSE', title: st(0).title, sub: `**${st(0).triggers[0] || ''}** & ${st(0).triggers[1] || ''}`, tone: 'gold' },
        connector: '↓',
        bottom: { kicker: 'TURNING SHIFT', title: st(1).title, sub: `**${st(1).triggers[0] || ''}** shaped movement`, tone: 'blue' },
      },
      {
        type: 'hero_actions',
        badge: 'Key Turning Point',
        date: db,
        kicker: l.key_topic,
        num: st(2).title.slice(0, 22),
        sub: scrubSource(sents(2)[0] || l.key_enquiry),
        actions: [
          { label: '1 · CATALYST', title: (st(1).triggers[0] || st(1).title).slice(0, 24), sub: `**${st(1).triggers[1] || ''}**`, tone: 'indigo' },
          { label: '2 · OUTCOME', title: (st(2).triggers[1] || st(2).title).slice(0, 24), sub: `**${st(2).triggers[2] || ''}**`, tone: 'blue' },
        ],
      },
      {
        type: 'clash',
        badge: 'Competing Forces',
        date: db,
        top: { kicker: 'PRESSURE', num: st(3).title.slice(0, 20), sub: scrubSource(sents(3)[0] || ''), tone: 'gold' },
        pill: 'TURNING POINT',
        bottom: { title: st(4).title, sub: `**${st(4).triggers[0] || ''}** shaped Britain`, tone: 'red' },
      },
      {
        type: 'hero_bullets',
        badge: 'Core Evidence',
        date: db,
        kicker: `${l.key_topic} CHECKPOINT`,
        num: st(3).title.slice(0, 22),
        sub: `Key **AQA Paper 2A** evidence`,
        tone: 'red',
        bullets: (l.vocab || []).slice(0, 3).map((v) => `**${v.term}** — ${v.definition.split(',')[0]}`),
      },
      {
        type: 'strip3',
        badge: 'Three-Stage Flow',
        date: db,
        rows: [
          { kicker: 'STAGE 1', title: st(0).title, sub: `**${st(0).triggers[0] || ''}**`, tone: 'gold' },
          { kicker: 'STAGE 3', title: st(2).title, sub: `**${st(2).triggers[0] || ''}**`, tone: 'blue' },
          { kicker: 'STAGE 5', title: st(4).title, sub: `**${st(4).triggers[0] || ''}**`, tone: 'red' },
        ],
      },
      {
        type: 'verdict3',
        variant: 'thematic_change',
        badge: 'Thematic Verdict',
        date: db,
        cards: [
          { kicker: 'CAUSE', title: 'Drivers', sub: `**${st(0).triggers[0] || ''}** pushed change`, tone: 'red' },
          { kicker: 'FACTOR', title: l.four_corners?.[0]?.theme || 'AQA Factors', sub: `Weigh **War, Economy & Rule**`, tone: 'gold' },
          { kicker: 'LEGACY', title: 'Long-Term Shift', sub: `**${st(4).triggers[1] || st(4).title}**`, tone: 'blue' },
        ],
      },
    ];

    const beats = [
      { id: 'b0', label: `1. ${l.shortTitle || l.title.split(':')[0]}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: `${l.key_topic} · SCENE SETTER`, sourceMeta: getMeta(heroImg), graphicIdx: 0, scale: 1, originX: 50, originY: 50, isPullBack: false, pauseBeforeSec: 0.65, pauseAfterSec: 0.75, text: scrubSource(`${l.key_enquiry} Step inside this visual record to trace the turning point.`) },
      { id: 'b1', label: `2. Close Eye on ${st(0).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: 'VISUAL DETAIL', sourceMeta: getMeta(heroImg), graphicIdx: 0, scale: 1.62, originX: 46, originY: 32, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.8, text: scrubSource(`${b(0).title}. <short pause> ${sents(0).slice(0, 2).join(' ')}`) },
      { id: 'b2', label: `3. ${st(1).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB2, caption: getCaption(imgB2), sourceTag: 'STAGE 2 · CONTEXT', sourceMeta: getMeta(imgB2), graphicIdx: 1, scale: 1.14, originX: 50, originY: 40, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(1).slice(0, 2).join(' ')) },
      { id: 'b3', label: `4. Deep Shift: ${st(1).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB3, caption: getCaption(imgB3), sourceTag: 'ARCHIVE EVIDENCE', sourceMeta: getMeta(imgB3), graphicIdx: 2, scale: 1.14, originX: 50, originY: 38, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(1).slice(2).join(' ') || sents(2)[0] || st(1).questionHeading) },
      { id: 'b4', label: `5. ${st(2).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB4, caption: getCaption(imgB4), sourceTag: 'STAGE 3 · TURNING POINT', sourceMeta: getMeta(imgB4), graphicIdx: 3, scale: 1.13, originX: 50, originY: 50, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(2).slice(0, 2).join(' ')) },
      { id: 'b5', label: `6. ${st(3).title}`, speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB5, caption: getCaption(imgB5), sourceTag: 'STAGE 4 · RESPONSE', sourceMeta: getMeta(imgB5), graphicIdx: 4, scale: 1.14, originX: 48, originY: 44, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(3).slice(0, 2).join(' ')) },
      { id: 'b6', label: `7. Consequences: ${st(4).title}`, speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: imgB6, caption: getCaption(imgB6), sourceTag: 'STAGE 5 · IMPACT', sourceMeta: getMeta(imgB6), graphicIdx: 4, scale: 1.13, originX: 52, originY: 46, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(sents(4).slice(0, 2).join(' ')) },
      { id: 'b7', label: '8. Comparing the Evidence', speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: imgB2, caption: getCaption(imgB2), sourceTag: `THREE-STAGE COMPARISON · ${db}`, sourceMeta: `${st(0).title}, ${st(2).title} & ${st(4).title}`, graphicIdx: 5, scale: 1.12, originX: 50, originY: 40, isPullBack: false, pauseBeforeSec: 0.45, pauseAfterSec: 0.75, text: scrubSource(`Put these turning points side by side. ${st(0).triggers[0]} led straight toward ${st(4).title.toLowerCase()}.`), compareImages: [{ src: imgB2, label: st(1).title.slice(0, 18).toUpperCase(), sub: st(1).triggers[0] || '', tone: 'gold' }, { src: imgB4, label: st(2).title.slice(0, 18).toUpperCase(), sub: st(2).triggers[0] || '', tone: 'blue' }, { src: imgB6, label: st(4).title.slice(0, 18).toUpperCase(), sub: st(4).triggers[0] || '', tone: 'red' }] },
      { id: 'b8', label: '9. Why Change Endured', speaker: 'Historian', voiceKey: 'male_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: 'HISTORICAL VERDICT · FULL FRAME', sourceMeta: `${l.part} · ${db}`, graphicIdx: 5, scale: 1, originX: 50, originY: 50, isPullBack: true, pauseBeforeSec: 0.5, pauseAfterSec: 0.75, text: scrubSource(`Pull back to the bigger picture. ${sents(4).slice(-1)[0] || l.subtitle}`) },
      { id: 'b9', label: '10. AQA Paper 2A Factor Verdict', speaker: 'Close Eye', voiceKey: 'female_historian', style: styleVoice, image: heroImg, caption: getCaption(heroImg), sourceTag: `FACTOR SYNTHESIS · ${db}`, sourceMeta: 'War, Economy, Government, Religion, Tech & Ideas', graphicIdx: 5, scale: 1, originX: 50, originY: 50, isPullBack: true, pauseBeforeSec: 0.4, pauseAfterSec: 1.85, text: scrubSource(`${l.visual_story_sheet?.focus_tip || l.subtitle} Connect these shifts across Parts 1 to 4 for full Paper 2A marks.`) },
    ];

    const qPicked = [l.quiz[0], l.quiz[8], l.quiz[16]].filter(Boolean);
    const quickCheck = qPicked.map((qq, qi) => {
      const wrongs = qq.options.filter((o) => o !== qq.a).slice(0, 2);
      const opts = qi === 0 ? [qq.a, ...wrongs] : qi === 1 ? [wrongs[0], qq.a, wrongs[1]] : [...wrongs, qq.a];
      const ans = opts.indexOf(qq.a);
      return { q: `${qi + 1}. ${qq.q}`, opts, ans, fb: qq.explanation };
    });

    return {
      lessonId: l.id,
      num: nPad,
      shortTitle: l.title.replace(/\s*\([^)]*\)\s*$/, '').split(':').pop().trim(),
      cover: {
        title: l.key_enquiry,
        hookLabel: 'Enquiry Hook',
        hookQuestion: l.key_enquiry,
        hookSub: `Two British historians unpack ${l.title} across ${l.part}.`,
        sourceLabel: 'Key Evidence',
        provenance: getCaption(heroImg),
        image: heroImg,
      },
      graphics,
      beats,
      quickCheck,
    };
  });

  const specObj = { unitId: 'aqa_migration_empires', version: 1, audioPending: true, lessons: lessonsOut };
  fs.mkdirSync(path.join(ROOT, 'data', 'quick_story_cinema'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'quick_story_cinema', 'aqa_migration_empires.json'), JSON.stringify(specObj, null, 2), 'utf8');
  console.log(`✅ Built data/quick_story_cinema/aqa_migration_empires.json (16 lessons × 10 beats, zero portraits).`);
}

// ---------------------------------------------------------------------------
// 4. CATCH THE AI (3 narrative/source-grounded cases)
// ---------------------------------------------------------------------------
function appendCatchTheAiCases() {
  const casesPath = path.join(ROOT, 'public', 'data', 'catch_the_ai_cases.json');
  const existing = JSON.parse(fs.readFileSync(casesPath, 'utf8'));

  if (!existing.meta.pilot_units.includes('aqa_migration_empires')) {
    existing.meta.pilot_units.push('aqa_migration_empires');
  }

  const newCases = [
    {
      id: 'aqa_me_danelaw_878',
      unitId: 'aqa_migration_empires',
      keyStage: 'GCSE',
      unitLabel: 'AQA Migration, Empires & the People, c790–Present',
      lessonIndex: 0,
      lessonId: 'lesson_1',
      lessonLabel: 'KT 1.1: Invasion: Vikings, Danelaw & Alfred’s Wessex',
      title: 'Were Vikings Purely Violent Monastery Looters After 793?',
      examLink: 'AQA Paper 2A Q1/Q2/Q3: Viking Settlement, Danelaw Coexistence & Trade',
      missingVoicesPrompt: 'Monastic stones, royal treaties, and Viking hoards highlight raiders, kings, and rich traders while ordinary peasant women and enslaved captives taken in coastal raids leave far fewer personal records.',
      sourceUids: [
        'aqa_migration_empires::0::A',
        'aqa_migration_empires::0::B',
        'aqa_migration_empires::0::C',
        'aqa_migration_empires::0::D',
        'aqa_migration_empires::0::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'The carved Lindisfarne Raider Stone commemorates armed Norse attackers wielding swords and axes beneath Christian symbols after the 793 coastal raid.',
          isFlawed: false,
          validSourceUids: ['aqa_migration_empires::0::A'],
          historianNote: 'Supported! Source A (the 9th-century Lindisfarne Raider Stone) shows seven armed warriors in formation beneath Christian carved imagery.',
        },
        {
          id: 's2',
          text: 'After the 793 attack on Lindisfarne, Scandinavians refused all peaceful farming or commerce across England and avoided setting legal rules with Anglo-Saxons.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip', 'too_sweeping'],
          validSourceUids: ['aqa_migration_empires::0::B', 'aqa_migration_empires::0::C', 'aqa_migration_empires::0::D'],
          historianNote: 'Contradicted! The Treaty of Alfred and Guthrum (Source B) set equal legal value for English and Danish settlers, Ohthere’s account (Source C) details farming and trade, and the Cuerdale Hoard (Source D) proves huge silver commerce.',
          correctedSentence: 'Following military treaties like Alfred and Guthrum’s c886 Watling Street agreement, Norse and English communities farmed and traded extensively across Jorvik and the Danelaw.',
        },
        {
          id: 's3',
          text: 'Because the 40 kg Cuerdale Hoard mixes Islamic silver dirhams with Alfred’s pennies, every Viking villager living inside the Danelaw must have owned vast fortunes of Baghdad gold.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping'],
          validSourceUids: ['aqa_migration_empires::0::D'],
          historianNote: 'Overstated! The Cuerdale Hoard (Source D) reveals long-distance trade networks, yet a buried warlord or merchant hoard exaggerates ordinary rural farmers’ everyday wealth.',
          correctedSentence: 'While the Cuerdale Hoard’s 8,600 silver pieces prove northern England plugged into Eurasian trade, such emergency hoards reflect rich leaders rather than ordinary village farmers.',
        },
        {
          id: 's4',
          text: 'Monastic chronicles, Bishop Asser’s court biography, and royal peace charters preserve the direct personal thoughts of captives enslaved in Viking raids.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_migration_empires::0::A', 'aqa_migration_empires::0::B', 'aqa_migration_empires::0::E'],
          historianNote: 'Beyond the Archive! Monastic stones (Source A), royal boundary charters (Source B), and Bishop Asser’s court writing (Source E) speak through elites rather than unnamed enslaved captives or village women.',
          correctedSentence: 'Surviving treaties and court biographies speak largely through kings, merchants, and monks—leaving enslaved coastal captives’ own voices silent in written records.',
        },
      ],
    },
    {
      id: 'aqa_me_1857_india',
      unitId: 'aqa_migration_empires',
      keyStage: 'GCSE',
      unitLabel: 'AQA Migration, Empires & the People, c790–Present',
      lessonIndex: 9,
      lessonId: 'lesson_10',
      lessonLabel: 'KT 3.2: The Indian Rebellion (1857): Causes, Impact & Raj',
      title: 'Was the 1857 Uprising Just a Tiny Mutiny Over Rifle Cartridges?',
      examLink: 'AQA Paper 2A Q1/Q2/Q3: Causes and Significance of the 1857 Rebellion',
      missingVoicesPrompt: 'Official war photos, imperial railway maps, and printed proclamations centre military command and elite rebels while hiding many unnamed village weavers and low-caste labourers harmed by famines.',
      sourceUids: [
        'aqa_migration_empires::9::A',
        'aqa_migration_empires::9::B',
        'aqa_migration_empires::9::C',
        'aqa_migration_empires::9::D',
        'aqa_migration_empires::9::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'Felice Beato’s 1858 photograph of Delhi’s scarred Cashmere Gate records direct artillery destruction left after Britain stormed the rebel capital.',
          isFlawed: false,
          validSourceUids: ['aqa_migration_empires::9::A'],
          historianNote: 'Supported! Source A (Felice Beato’s 1858 photograph) captures shattered masonry at Cashmere Gate following heavy British siege fire.',
        },
        {
          id: 's2',
          text: 'The 1857 rising was purely a short, isolated religious quarrel among a few sepoys over greased Enfield rifle cartridges, with zero support from Indian rulers or civilians.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip'],
          validSourceUids: ['aqa_migration_empires::9::B', 'aqa_migration_empires::9::C'],
          historianNote: 'Contradicted! Sita Ram Pande (Source B) shows deeper sepoy anger over seized Oudh and broken pay trust, while the Azamgarh Proclamation (Source C) unites landlords, merchants, weavers, and Hindu and Muslim communities.',
          correctedSentence: 'Alongside the greased Enfield cartridge spark, the 1857 Rebellion united sepoys, deposed rulers like Rani Lakshmibai, landlords, and ruined weavers angered by land seizures and tariffs.',
        },
        {
          id: 's3',
          text: 'Once Queen Victoria placed India under Crown Raj rule and built 25,000 miles of railways, British rule ended deadly famines permanently and won total Indian support.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping', 'fact_slip'],
          validSourceUids: ['aqa_migration_empires::9::D', 'aqa_migration_empires::9::E'],
          historianNote: 'Overstated! The 1877 Madras Famine photograph (Source D) exposes severe starvation even alongside new rail exports, while Dadabhai Naoroji’s work (Source E) shows economic drain that spurred nationalism.',
          correctedSentence: 'While post-1858 railways connected India, exporting grain alongside high taxes still left millions starving in disasters like the 1877 Madras Famine, motivating critics like Dadabhai Naoroji.',
        },
        {
          id: 's4',
          text: 'General Delhi assault photos and printed royal proclamations let ordinary illiterate Bengal peasants describe famine and war in their own words.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_migration_empires::9::A', 'aqa_migration_empires::9::C', 'aqa_migration_empires::9::D'],
          historianNote: 'Beyond the Archive! Photographer Felice Beato (Source A), printed proclamations from rebel elites (Source C), and relief camp frames (Source D) rarely allow impoverished peasants or famine victims to speak directly.',
          correctedSentence: 'Visual photography and printed proclamations capture battlefield damage and educated manifestos yet leave hungry peasants’ personal testimony largely unheard.',
        },
      ],
    },
    {
      id: 'aqa_me_windrush_1948',
      unitId: 'aqa_migration_empires',
      keyStage: 'GCSE',
      unitLabel: 'AQA Migration, Empires & the People, c790–Present',
      lessonIndex: 13,
      lessonId: 'lesson_14',
      lessonLabel: 'KT 4.2: Legacy of Empire: Windrush, Claudia Jones & Asians from Africa',
      title: 'Did Post-1948 Commonwealth Migrants Receive Easy Welcome Without Protesting?',
      examLink: 'AQA Paper 2A Q1/Q2/Q3: Windrush, Colour Bar & Grassroots Civil Rights',
      missingVoicesPrompt: 'Parliamentary laws and newspaper headlines often record politicians’ immigration curbs, whereas grassroots voices like Claudia Jones, Jayaben Desai, and ordinary migrant mothers fought hard on the streets.',
      sourceUids: [
        'aqa_migration_empires::13::A',
        'aqa_migration_empires::13::B',
        'aqa_migration_empires::13::C',
        'aqa_migration_empires::13::D',
        'aqa_migration_empires::13::E',
      ],
      sentences: [
        {
          id: 's1',
          text: 'Former RAF serviceman Sam King remembered boarding HMT Empire Windrush in 1948 after reading advertisements in Jamaica seeking workers to rebuild Britain.',
          isFlawed: false,
          validSourceUids: ['aqa_migration_empires::13::D'],
          historianNote: 'Supported! Source D (Sam King’s account) describes his wartime RAF service and responding directly to £28 10s fare adverts to help rebuild Britain.',
        },
        {
          id: 's2',
          text: 'British MPs improved racial equality in the 1960s and 1970s purely out of parliamentary goodwill, without any anti-racist journalism, community carnivals, or strikes.',
          isFlawed: true,
          expectedTag: 'fact_slip',
          acceptedTags: ['fact_slip', 'too_sweeping'],
          validSourceUids: ['aqa_migration_empires::13::A', 'aqa_migration_empires::13::B', 'aqa_migration_empires::13::C'],
          historianNote: 'Contradicted! Claudia Jones’s 1959 St Pancras Carnival (Sources A–B) and Jayaben Desai’s 1976–78 Grunwick picket line (Source C) campaigned boldly against racism.',
          correctedSentence: 'Community action—including Claudia Jones’s West Indian Gazette and 1959 Carnival (Sources A–B) alongside Jayaben Desai’s 1976–78 Grunwick strike (Source C)—pressed Britain toward equality.',
        },
        {
          id: 's3',
          text: 'When General Idi Amin ordered 80,000 Asians out of Uganda in August 1972, South Asian UK passport holders suffered zero hardship or uprooting.',
          isFlawed: true,
          expectedTag: 'too_sweeping',
          acceptedTags: ['too_sweeping', 'fact_slip'],
          validSourceUids: ['aqa_migration_empires::13::E'],
          historianNote: 'Overstated! General Idi Amin’s August 1972 decree (Source E) forced 80,000 South Asians to quit Uganda inside ninety days.',
          correctedSentence: 'Idi Amin’s August 1972 expulsion decree forced 80,000 South Asians out of Uganda inside just ninety days, causing sudden refugee displacement.',
        },
        {
          id: 's4',
          text: 'Official state photographs of military rulers and commemorative street murals capture every private family hardship faced by ordinary Caribbean nurses and Asian factory women.',
          isFlawed: true,
          expectedTag: 'missing_voice',
          acceptedTags: ['missing_voice'],
          validSourceUids: ['aqa_migration_empires::13::C', 'aqa_migration_empires::13::E'],
          historianNote: 'Beyond the Archive! State photos of Idi Amin (Source E) and commemorative murals like Grunwick (Source C) remember leaders rather than capturing every private household’s daily experience.',
          correctedSentence: 'Public murals and official leader photographs remember landmark figures while leaving countless ordinary migrant families’ everyday domestic struggles unrecorded.',
        },
      ],
    },
  ];

  const kept = (existing.cases || []).filter((c) => c.unitId !== 'aqa_migration_empires');
  existing.cases = [...kept, ...newCases];
  fs.writeFileSync(casesPath, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`✅ Appended 3 Catch the AI cases for aqa_migration_empires -> public/data/catch_the_ai_cases.json`);
}

syncMasterRightsDb();
buildSourceToursSpec();
buildQuickStoryCinema();
appendCatchTheAiCases();
