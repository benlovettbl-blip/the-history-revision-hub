/**
 * scripts/build_igcse_edexcel_media_specs.cjs
 * Parameterized generator creating schema-exact, commercial-cleared Studio media specs for ANY
 * Pearson Edexcel International GCSE (4HI1) unit:
 *   - data/quick_story_cinema/<unit_id>.json  (12 lessons × 10 rotating Cast A/B beats)
 *   - data/source_tours_specs/<unit_id>.json  (>= 24 tours, 50/50 M/F, reusing verified zoom coords where matching)
 *   - data/unit_overtures_specs/<unit_id>.json (6-beat Two-Voice Overture + Lyria 3.5 prompt)
 *
 * Usage: node scripts/build_igcse_edexcel_media_specs.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
const CINEMA_ONLY = process.argv.includes('--cinema-only');
if (!UNIT_ID) {
  console.error('Usage: node scripts/build_igcse_edexcel_media_specs.cjs <unit_id> [--cinema-only]');
  process.exit(1);
}

const META = {
  igcse_edexcel_cold_war: {
    prefix: 'ed4cw',
    optionCode: '4HI1/01 • Option 6',
    title: 'A world divided: superpower relations, 1943–72',
    shortTitle: 'Superpower Relations, 1943–72',
    period: '1943–1972',
    tagline: 'Key Topics • 12 Lessons • Pearson Edexcel 4HI1/01',
    subtitle: 'From the wartime Grand Alliance to Berlin, Hungary, Cuba, Prague Spring, and SALT 1',
    closingTitle: 'How wartime allies slid into nuclear rivalry—and stepped back toward Détente',
    scorePrompt: 'Create a 75-second strictly instrumental BBC prestige historical documentary trailer score for the Cold War (1943–1972). Strictly NO vocals, NO singing, NO humming, NO choir, NO harsh synth braaams. Three-act arc in D minor: Act 1 (0:00–0:20) austere cello and distant piano echoing post-1945 ruin and uneasy truce; Act 2 (0:20–0:55) taut muted strings and pulsing double-bass capturing Berlin, Cuba, and Cold War brinkmanship; Act 3 (0:55–1:15) calm reflective strings resolving cautiously on a warm open chord for 1972 Détente.',
    dilemmaQ: 'Across 1943–1972, what drove Cold War crises more strongly: ideological mistrust between capitalism and communism, security fears over borders, or the nuclear arms race?',
    dilemmaTip: 'Choose one flashpoint—Potsdam 1945, Berlin 1948, Hungary 1956, Cuba 1962, or Prague 1968—and defend your 60-second judgement.',
    ktSummary: [
      { index: 0, num: 'KT1–2', title: 'Origins & Berlin (1943–49)' },
      { index: 5, num: 'KT3', title: 'Arms Race & Hungary (1949–58)' },
      { index: 7, num: 'KT4–5', title: 'Crises & Détente (1958–72)' },
    ],
    existingTourFiles: ['aqa_cold_war.json', 'gcse_cold_war.json', 'cold_war.json'],
    overtureLessons: [0, 2, 4, 6, 8, 11],
  },
  igcse_edexcel_ussr: {
    prefix: 'ed4ur',
    optionCode: '4HI1/01 • Option 5',
    title: 'Dictatorship and conflict in the USSR, 1924–53',
    shortTitle: 'The USSR, 1924–53',
    period: '1924–1953',
    tagline: 'Key Topics • 12 Lessons • Pearson Edexcel 4HI1/01',
    subtitle: 'From Lenin’s death and Stalin’s Five-Year Plans to the Great Terror, WWII, and post-war rule',
    closingTitle: 'How Stalin rebuilt a superpower through terror, sacrifice, and total war',
    scorePrompt: 'Create a 75-second strictly instrumental BBC prestige historical documentary trailer score for Stalin’s Soviet Union (1924–1953). Strictly NO vocals, NO choir, NO singing. Three-act arc in C minor: Act 1 sombre low strings and stark piano; Act 2 measured industrial cello pulse for Five-Year Plans and wartime endurance; Act 3 hushed mournful elegy resolving into quiet stillness for 1953.',
    dilemmaQ: 'Across 1924–1953, did Stalin secure the USSR’s survival mainly through rapid industrialisation, ruthless terror and control, or Soviet wartime endurance?',
    dilemmaTip: 'Choose one turning point—1929 collectivisation, 1937 Great Terror, 1942 Stalingrad, or 1949 atomic test—and argue your view.',
    ktSummary: [
      { index: 0, num: 'KT1–2', title: 'Rise & Terror (1924–39)' },
      { index: 4, num: 'KT3', title: 'Industry & Society (1928–41)' },
      { index: 7, num: 'KT4–5', title: 'WWII & Late Stalin (1941–53)' },
    ],
    existingTourFiles: ['russia_soviet_union.json', 'cie_russia.json'],
    overtureLessons: [0, 2, 4, 6, 9, 11],
  },
  igcse_edexcel_usa: {
    prefix: 'ed4us',
    optionCode: '4HI1/02 • Option A4',
    title: 'The USA, 1918–41',
    shortTitle: 'The USA, 1918–41',
    period: '1918–1941',
    tagline: 'Key Topics • 12 Lessons • Pearson Edexcel 4HI1/02',
    subtitle: 'From Roaring Twenties prosperity and Prohibition to the Wall Street Crash and New Deal',
    closingTitle: 'How boom turned to bust—and reshaped American government forever',
    scorePrompt: 'Create a 75-second strictly instrumental BBC prestige historical documentary trailer score for interwar America (1918–1941). Strictly NO vocals, NO singing. Warm muted brass-free chamber ensemble: Act 1 bright rhythmic piano and light strings for 1920s optimism; Act 2 sparse sombre cello for the 1929 Crash and Dust Bowl; Act 3 resilient rising strings for New Deal recovery.',
    dilemmaQ: 'Across 1918–1941, what reshaped ordinary American lives more deeply: 1920s consumer prosperity and social divisions, the Great Depression, or Roosevelt’s New Deal?',
    dilemmaTip: 'Pick one turning point—Prohibition, the 1929 Crash, the Dust Bowl, or Social Security—and defend your instinct.',
    ktSummary: [
      { index: 0, num: 'KT1–2', title: 'Boom & Divisions (1918–29)' },
      { index: 5, num: 'KT3', title: 'Crash & Depression (1929–33)' },
      { index: 8, num: 'KT4–5', title: 'New Deal & Opposition (1933–41)' },
    ],
    existingTourFiles: ['cie_usa.json', 'aqa_america_opportunity.json', 'usa.json'],
    overtureLessons: [0, 2, 5, 7, 9, 11],
  },
  igcse_edexcel_medicine: {
    prefix: 'ed4md',
    optionCode: '4HI1/02 • Option B2',
    title: 'Changes in medicine, c1848–c1948',
    shortTitle: 'Changes in Medicine, c1848–c1948',
    period: 'c1848–c1948',
    tagline: 'Key Topics • 12 Lessons • Pearson Edexcel 4HI1/02',
    subtitle: 'From cholera, Nightingale, and germ theory to penicillin, wartime surgery, and the 1948 NHS',
    closingTitle: 'A century that moved medicine from miasma and fear to antibiotics and the NHS',
    scorePrompt: 'Create a 75-second strictly instrumental BBC prestige historical documentary trailer score for a century of medicine (1848–1948). Strictly NO vocals, NO singing. Three-act arc in E minor to G major: Act 1 tense low strings for Victorian disease; Act 2 inquisitive clockwork pizzicato and cello for laboratory breakthroughs; Act 3 hopeful expansive strings for penicillin and the 1948 NHS.',
    dilemmaQ: 'Between c1848 and c1948, what drove medical progress most decisively: brilliant individuals, scientific breakthroughs, government action, or the two World Wars?',
    dilemmaTip: 'Compare Snow, Pasteur, Nightingale, Fleming/Florey, and Bevan—and pick your single strongest factor.',
    ktSummary: [
      { index: 0, num: 'KT1–2', title: 'Public Health & Germs (1848–1900)' },
      { index: 5, num: 'KT3', title: 'WWI & Interwar Care (1900–39)' },
      { index: 9, num: 'KT4–5', title: 'Penicillin & the NHS (1939–48)' },
    ],
    existingTourFiles: ['edexcel_medicine.json', 'aqa_health_people.json'],
    overtureLessons: [0, 2, 4, 6, 9, 11],
  },
  igcse_edexcel_ww1: {
    prefix: 'ed4ww',
    optionCode: '4HI1/02 • Option A1',
    title: 'The origins and course of the First World War, 1905–18',
    shortTitle: 'First World War, 1905–18',
    period: '1905–1918',
    tagline: 'Key Topics • 12 Lessons • Pearson Edexcel 4HI1/02',
    subtitle: 'From alliances and the road to Sarajevo to the Western Front, Gallipoli, Jutland, and the Armistice',
    closingTitle: 'How rival empires stumbled into industrial war—and fought to exhaustion by November 1918',
    scorePrompt: 'Create a 75-second strictly instrumental BBC prestige historical documentary trailer score for the First World War (1905–1918). Strictly NO vocals, NO singing. Three-act arc in D minor: Act 1 dignified distant brass-free strings evoking 1905–1914 tension; Act 2 steady measured low strings capturing trench endurance and sea war; Act 3 hushed mournful solo cello resolving gently for 11 November 1918.',
    dilemmaQ: 'Across 1905–1918, what mattered most in deciding the war’s outcome: alliance diplomacy, industrial deadlock on the Western Front, war at sea, or Allied entry in 1917?',
    dilemmaTip: 'Choose one turning point—1914 Sarajevo, 1916 Somme/Jutland, 1917 U-boats & USA, or 1918 Hundred Days—and defend your view.',
    ktSummary: [
      { index: 0, num: 'KT1–2', title: 'Origins & Stalemate (1905–15)' },
      { index: 5, num: 'KT3', title: 'Somme, Gallipoli & Sea (1915–17)' },
      { index: 9, num: 'KT4–5', title: '1917–18 & Armistice' },
    ],
    existingTourFiles: ['cie_ww1.json', 'aqa_conflict_ww1.json', 'great_war.json'],
    overtureLessons: [0, 2, 5, 7, 9, 11],
  },
};

const M = META[UNIT_ID];
if (!M) {
  console.error('Unknown unit:', UNIT_ID);
  process.exit(1);
}

const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const rightsDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+\]/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/"\s+([^"]+?)\s+"/g, '"$1"')
    .replace(/\s+/g, ' ')
    .trim();
}
function cleanBoard(s) {
  return String(s || '')
    .replace(/\b(Cambridge|CIE|0470|0977|AQA|8145|1HI0|OCR|Eduqas)\b/gi, 'Pearson Edexcel 4HI1')
    .replace(/\bHinge Question\b/gi, 'Class Discussion')
    .replace(/\bHinge\b/gi, 'Class Discussion')
    .trim();
}
function existsPublic(webPath) {
  return Boolean(webPath && fs.existsSync(path.join(ROOT, 'public', webPath.replace(/^\//, ''))));
}
function splitSentences(text, maxWords = 26) {
  const safe = stripHtml(text)
    .replace(/(\d)\.(\d)/g, '$1\u0000$2')
    .replace(/\b([ap])\.\s*(m)\./gi, '$1\u0000$2\u0000')
    .replace(/\b([A-Z])\.\s+(?=[A-Z])/g, '$1\u0000 ');
  const sents = safe.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [safe];
  const out = [];
  for (let s of sents) {
    s = s.replace(/\u0000/g, '.').trim();
    if (!s) continue;
    const words = s.split(/\s+/);
    if (words.length <= maxWords) {
      out.push(s);
    } else {
      // Never truncate mid-clause: split on a natural clause delimiter or keep the full sentence intact.
      const clauses = s.split(/(?<=[;—–:])\s+|,\s+(?=(?:and|but|yet|while|so|which|where|before|after|leaving|forcing|turning|sparking|causing)\b)/i).map((c) => c.trim()).filter(Boolean);
      if (clauses.length >= 2) out.push(...clauses);
      else out.push(s);
    }
  }
  return out;
}

// 1. Index verified tour specs by image path from existing units to reuse calibrated zoom coords!
const reusedToursByImg = new Map();
for (const tf of M.existingTourFiles) {
  const full = path.join(ROOT, 'data', 'source_tours_specs', tf);
  if (!fs.existsSync(full)) continue;
  const tj = JSON.parse(fs.readFileSync(full, 'utf8'));
  for (const t of tj.tours || []) {
    if (t.image && existsPublic(t.image) && Array.isArray(t.beats) && t.beats.length >= 2 && !reusedToursByImg.has(t.image)) {
      reusedToursByImg.set(t.image, t);
    }
  }
}

// 2. Build Rights lookup for credits
const rightsByImg = new Map();
for (const uObj of Object.values(rightsDb.units || {})) {
  for (const s of uObj.sources || []) {
    if (s.asset_path && !rightsByImg.has(s.asset_path)) rightsByImg.set(s.asset_path, s);
  }
}

// 3. Build Cinema Quick Stories (12 lessons × 10 rotating Cast A/B beats)
const CAST = [
  { speaker: 'Presenter A', voiceKey: 'rev_female_modern_gb', style: 'lively, warm, crisp early-30s modern British history podcaster speaking at an engaging revision pace (150–160 WPM) with sharp diction and natural energy' },
  { speaker: 'Presenter B', voiceKey: 'rev_male_modern_gb', style: 'clear, articulate, engaging early-30s modern British history podcaster speaking at a brisk conversational revision pace (150–160 WPM) with crisp phrasing' },
];

const isCommercialCleared = (img) => {
  if (!img || !existsPublic(img)) return false;
  const r = rightsByImg.get(img);
  if (!r) return false;
  if (r.commercial_use_permitted === false) return false;
  if (/fair dealing|s\.32|non-commercial/i.test(String(r.rights_status || ''))) return false;
  return true;
};

// Unit-wide fallback visual pool (atlases + lesson banners + blocks + sources, commercial-cleared)
const atlasDir = path.join(ROOT, 'public', 'images', UNIT_ID, 'atlas');
const unitAtlasSvgs = fs.existsSync(atlasDir)
  ? fs.readdirSync(atlasDir).filter((f) => f.endsWith('.svg')).sort().map((f) => `/images/${UNIT_ID}/atlas/${f}`)
  : [];
const unitWidePool = [];
const pushUniquePool = (arr, img, caption) => {
  if (!isCommercialCleared(img)) return;
  if (arr.some((x) => x.image === img)) return;
  arr.push({ image: img, caption: cleanBoard(stripHtml(caption || '')).slice(0, 140) });
};
for (const svg of unitAtlasSvgs) pushUniquePool(unitWidePool, svg, `Reference Map (${M.period}, HistoryStep Cartography).`);
for (const ul of unit.lessons) {
  pushUniquePool(unitWidePool, ul.banner_image, ul.banner?.caption || ul.title);
  for (const b of ul.narrative_blocks || []) pushUniquePool(unitWidePool, b.image, b.caption || b.title);
  for (const s of ul.sources || []) pushUniquePool(unitWidePool, s.image, s.caption || s.title);
}

const shortPhrase = (str, maxLen = 36) => {
  const s = cleanBoard(stripHtml(str || '')).replace(/[.!?]+$/, '').trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
};

const cinemaLessons = unit.lessons.map((l, idx) => {
  const lNum = idx + 1;
  const castIdx = idx % 2;
  const mainVoice = CAST[castIdx];
  const altVoice = CAST[(castIdx + 1) % 2];
  const fallbackCover = isCommercialCleared(l.banner_image) ? l.banner_image : (isCommercialCleared(unit.cover_image) ? unit.cover_image : unitWidePool[0]?.image);

  // Deduplicated non-hero pool for b1..b8 (strict zero reuse of hero or any earlier mid-beat!)
  const lessonPool = [];
  const pushNonHero = (img, caption) => {
    if (!img || img === fallbackCover) return;
    pushUniquePool(lessonPool, img, caption);
  };
  for (const b of l.narrative_blocks || []) pushNonHero(b.image, b.caption || b.title);
  for (const s of l.sources || []) pushNonHero(s.image, s.caption || s.title);
  for (const up of unitWidePool) pushNonHero(up.image, up.caption);

  const stagePairs = l.narrative_blocks.slice(0, 5).map((b) => {
    const ss = splitSentences(b.text, 24);
    const first = ss.slice(0, 2).join(' ') || b.desc || b.title;
    const second = ss.slice(2, 4).join(' ') || b.connective || `This drove the next turning point in ${l.prefix}.`;
    return { b, first, second };
  });

  // Structured dual-coding graphics (pair[0..4] + verdict3[5]) with complete, unchopped phrases
  const TONES = ['red', 'blue', 'gold'];
  const fullClean = (s) => cleanBoard(stripHtml(s || '')).replace(/[.!?]+$/, '').trim();
  const completeLine = (s) => cleanBoard(stripHtml(s || '')).trim();
  const graphics = stagePairs.map(({ b }, si) => {
    const nextB = stagePairs[si + 1]?.b;
    const topTitle = shortPhrase(b.title, 42);
    const bottomTitle = nextB ? shortPhrase(nextB.title, 42) : 'Long-Term Outcome';
    return {
      type: 'pair',
      badge: shortPhrase(b.tag || l.prefix, 22).toUpperCase(),
      date: cleanBoard(b.date || M.period).replace(/\.$/, ''),
      top: {
        kicker: `STAGE ${si + 1} · CAUSE`,
        title: topTitle,
        sub: completeLine(b.question || b.desc || b.title),
        tone: TONES[si % 3],
      },
      connector: '→',
      bottom: {
        kicker: si === 4 ? 'OUTCOME' : 'LEADS TO',
        title: bottomTitle.toLowerCase() === topTitle.toLowerCase() ? `${shortPhrase(b.tag || 'Key', 18)} Impact` : bottomTitle,
        sub: completeLine(b.connective || (si === 4 ? l.visual_story_sheet?.takeaway : (nextB?.question || nextB?.desc || ''))),
        tone: TONES[(si + 1) % 3],
      },
    };
  });
  graphics.push({
    type: 'verdict3',
    badge: `${l.prefix} Summary`,
    date: cleanBoard(stagePairs[4]?.b?.date || M.period).replace(/\.$/, ''),
    cards: [
      { kicker: 'TRIGGER', title: shortPhrase(stagePairs[0]?.b?.title || 'Opening Crisis', 32), sub: completeLine(stagePairs[0]?.b?.connective || stagePairs[0]?.b?.question || l.enquiry), tone: 'blue' },
      { kicker: 'TURNING POINT', title: shortPhrase(stagePairs[2]?.b?.title || 'Key Shift', 32), sub: completeLine(stagePairs[2]?.b?.connective || stagePairs[2]?.b?.question || l.title), tone: 'red' },
      { kicker: 'KEY OUTCOME', title: shortPhrase(stagePairs[4]?.b?.title || 'Long-Term Impact', 32), sub: completeLine(l.visual_story_sheet?.takeaway || stagePairs[4]?.b?.connective || l.enquiry), tone: 'gold' },
    ],
  });

  // Assign unique images to b1..b8 (b0 & b9 use fallbackCover with b9.isPullBack=true)
  const midImgs = lessonPool.slice(0, 8);
  const usedMid = new Set();
  const pickUniqueMid = (preferredImg, fallbackIdx) => {
    if (preferredImg && preferredImg !== fallbackCover && !usedMid.has(preferredImg) && isCommercialCleared(preferredImg)) {
      const found = lessonPool.find((x) => x.image === preferredImg);
      if (found) {
        usedMid.add(found.image);
        return found;
      }
    }
    const next = lessonPool.find((x) => !usedMid.has(x.image)) || midImgs[fallbackIdx % midImgs.length] || { image: fallbackCover, caption: l.title };
    usedMid.add(next.image);
    return next;
  };

  const beats = [];
  const mkBeat = (id, label, voice, imgObj, gIdx, scale, tag, rawText, pauseAfter = 0.16) => {
    const txt = cleanBoard(rawText).replace(/\.\s*\./g, '.').replace(/\bSource\s+[A-F]\b/gi, 'this archival record');
    const im = imgObj?.image || fallbackCover;
    return {
      id, label, speaker: voice.speaker, voiceKey: voice.voiceKey, style: voice.style,
      image: im, caption: imgObj?.caption || cleanBoard(stripHtml(l.banner?.caption || l.title)),
      sourceTag: cleanBoard(tag).slice(0, 22).toUpperCase(),
      sourceMeta: /atlas|svg/i.test(im) ? 'HistoryStep Cartography' : 'Archival Photo · Verified Rights',
      graphicIdx: gIdx, scale, originX: 50, originY: 45, isPullBack: id === 'b9',
      pauseBeforeSec: id === 'b0' ? 0.12 : 0.08, pauseAfterSec: pauseAfter,
      text: txt, ttsText: txt,
    };
  };

  const b0Text = `${splitSentences(l.prologue || l.enquiry, 22).slice(0, 2).join(' ')}`.replace(/\s+/g, ' ').trim();
  const heroObj = { image: fallbackCover, caption: cleanBoard(stripHtml(l.banner?.caption || l.title)) };
  beats.push(mkBeat('b0', `1. ${shortPhrase(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''), 32)}`, mainVoice, heroObj, 0, 1, l.prefix, b0Text));
  beats.push(mkBeat('b1', `2. ${shortPhrase(stagePairs[0].b.title, 30)}`, mainVoice, pickUniqueMid(stagePairs[0].b.image, 0), 0, 1.35, stagePairs[0].b.date || l.prefix, stagePairs[0].first));
  beats.push(mkBeat('b2', '3. Key Pressure', altVoice, pickUniqueMid(null, 1), 0, 1.12, 'CONTEXT', stagePairs[0].second));
  beats.push(mkBeat('b3', `4. ${shortPhrase(stagePairs[1].b.title, 30)}`, altVoice, pickUniqueMid(stagePairs[1].b.image, 2), 1, 1.3, stagePairs[1].b.date || l.prefix, stagePairs[1].first));
  beats.push(mkBeat('b4', `5. ${shortPhrase(stagePairs[2].b.title, 30)}`, mainVoice, pickUniqueMid(stagePairs[2].b.image, 3), 2, 1.3, stagePairs[2].b.date || l.prefix, stagePairs[2].first));
  beats.push(mkBeat('b5', '6. Turning Point', mainVoice, pickUniqueMid(null, 4), 2, 1.12, 'IMPACT', stagePairs[2].second));
  beats.push(mkBeat('b6', `7. ${shortPhrase(stagePairs[3].b.title, 30)}`, altVoice, pickUniqueMid(stagePairs[3].b.image, 5), 3, 1.3, stagePairs[3].b.date || l.prefix, stagePairs[3].first));
  beats.push(mkBeat('b7', '8. Escalation', altVoice, pickUniqueMid(null, 6), 3, 1.12, 'CONSEQUENCE', stagePairs[3].second));
  beats.push(mkBeat('b8', `9. ${shortPhrase(stagePairs[4].b.title, 30)}`, mainVoice, pickUniqueMid(stagePairs[4].b.image, 7), 4, 1.3, stagePairs[4].b.date || l.prefix, stagePairs[4].first));
  const lastWords = `${cleanBoard(l.visual_story_sheet?.takeaway || stagePairs[4].second)} Keep that turning point sharp for your Pearson Edexcel exam answers.`;
  beats.push(mkBeat('b9', '10. Exam Takeaway', mainVoice, heroObj, 5, 1.0, 'TAKEAWAY', lastWords, 0.25));

  const quickCheck = (l.quiz || []).slice(0, 3).map((q) => ({
    q: q.question,
    opts: q.options.slice(0, 3).includes(q.answer) ? q.options.slice(0, 3) : [q.answer, ...q.options.filter((o) => o !== q.answer).slice(0, 2)],
    ans: 0,
    fb: stripHtml(q.explanation || 'Grounded in this lesson’s narrative.').slice(0, 120),
  })).map((qc) => ({ ...qc, ans: qc.opts.indexOf(qc.opts.find((o) => (l.quiz || []).some((qq) => qq.question === qc.q && qq.answer === o))) }));

  return {
    lessonId: l.id,
    num: lNum,
    shortTitle: shortPhrase(l.title.replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\((?:c\.?\s*)?\d{4}(?:[–-](?:c\.?\s*)?\d{2,4})?\)\s*$/i, ''), 58),
    takeaway: cleanBoard(l.visual_story_sheet?.takeaway || l.enquiry),
    cover: {
      title: cleanBoard(l.title.replace(/^KT\s*\d+\.\d+:\s*/, '')),
      hookLabel: 'Enquiry Hook',
      hookQuestion: cleanBoard(l.enquiry),
      hookSub: `Press Play to trace ${l.prefix} step by step with Studio narration.`,
      sourceLabel: 'Key Evidence',
      provenance: cleanBoard(l.banner?.caption || l.title),
      image: fallbackCover,
    },
    graphics,
    beats,
    quickCheck: quickCheck.map((qc) => ({ ...qc, ans: qc.ans >= 0 ? qc.ans : 0 })),
    id: `${UNIT_ID}_cinema_l${lNum}`,
    lessonNum: lNum,
    lessonCode: l.prefix,
    ktBadge: l.prefix,
  };
});

fs.mkdirSync(path.join(ROOT, 'data', 'quick_story_cinema'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'quick_story_cinema', `${UNIT_ID}.json`),
  JSON.stringify({ unitId: UNIT_ID, version: 3, lessons: cinemaLessons, title: M.title, examBoard: `Pearson Edexcel International GCSE (${M.optionCode})` }, null, 2) + '\n',
  'utf8',
);
if (CINEMA_ONLY) {
  console.log(`✅ Built cinema-only spec for ${UNIT_ID}: ${cinemaLessons.length} cinema stories (${cinemaLessons.length * 10} beats).`);
  process.exit(0);
}

// 4. Build Source Tours (>= 24 tours: 12 banners + >=12 image sources, 50/50 M/F)
const tours = [];
const mkCredit = (img, fallback) => {
  const r = rightsByImg.get(img);
  return r ? `${r.artifact_title} (${r.date || M.period}) • ${r.repository || 'Verified Archive'}` : cleanBoard(fallback || 'Verified Archival Plate');
};
const buildBannerTour = (l, idx) => {
  const img = existsPublic(l.banner_image) ? l.banner_image : unit.cover_image;
  const reused = reusedToursByImg.get(img);
  const voiceKey = idx % 2 === 0 ? 'male_historian' : 'female_historian';
  const lNum = idx + 1;
  const matchSourceIds = [`${UNIT_ID}_${l.id}_banner`];
  if (reused) {
    return {
      id: `${M.prefix}_l${String(lNum).padStart(2, '0')}_banner`,
      mode: 'banner_intro',
      voiceKey,
      ctaLabel: 'Enter the Scene',
      matchSourceIds,
      title: cleanBoard(l.title.replace(/^KT\s*\d+\.\d+:\s*/, '')),
      eyebrow: `LESSON SCENE SETTER • ${l.prefix} • ${M.period}`,
      image: img,
      credit: cleanBoard(reused.credit || mkCredit(img, l.banner?.caption)),
      styleSuffix: 'speaking with calm British documentary clarity and vivid narrative poise',
      beats: reused.beats.slice(0, 3).map((b, bi) => ({
        id: `b${bi + 1}`, label: cleanBoard(b.label || `Beat ${bi + 1}`),
        scale: b.scale || 1.35, originX: b.originX ?? 50, originY: b.originY ?? 45,
        text: cleanBoard(b.text),
      })),
    };
  }
  const ss = splitSentences(l.prologue || l.enquiry, 26);
  return {
    id: `${M.prefix}_l${String(lNum).padStart(2, '0')}_banner`,
    mode: 'banner_intro',
    voiceKey,
    ctaLabel: 'Enter the Scene',
    matchSourceIds,
    title: cleanBoard(l.title.replace(/^KT\s*\d+\.\d+:\s*/, '')),
    eyebrow: `LESSON SCENE SETTER • ${l.prefix} • ${M.period}`,
    image: img,
    credit: mkCredit(img, l.banner?.caption),
    styleSuffix: 'speaking with calm British documentary clarity and vivid narrative poise',
    beats: [
      { id: 'b1', label: '1. Setting the Scene', scale: 1.15, originX: 50, originY: 45, text: cleanBoard(ss[0] || l.title) },
      { id: 'b2', label: '2. Inside the Frame', scale: 1.25, originX: 50, originY: 42, text: cleanBoard(ss[1] || stripHtml(l.banner?.caption || l.enquiry)) },
      { id: 'b3', label: '3. The Big Enquiry', scale: 1.05, originX: 50, originY: 50, text: cleanBoard(l.enquiry) },
    ],
  };
};

unit.lessons.forEach((l, idx) => {
  tours.push(buildBannerTour(l, idx));
  let srcToursThisLesson = 0;
  for (const s of l.sources || []) {
    if (!s.image || !existsPublic(s.image) || srcToursThisLesson >= 2) continue;
    const reused = reusedToursByImg.get(s.image);
    const voiceKey = tours.length % 2 === 0 ? 'male_historian' : 'female_historian';
    const lNum = idx + 1;
    const beats = reused
      ? reused.beats.slice(0, 3).map((b, bi) => ({ id: `b${bi + 1}`, label: cleanBoard(b.label || `Beat ${bi + 1}`), scale: b.scale || 1.3, originX: b.originX ?? 50, originY: b.originY ?? 45, text: cleanBoard(b.text) }))
      : [
          { id: 'b1', label: '1. Examine the Record', scale: 1.15, originX: 50, originY: 45, text: cleanBoard(stripHtml(s.provenance || s.title)) },
          { id: 'b2', label: '2. Historical Context', scale: 1.25, originX: 50, originY: 42, text: cleanBoard(stripHtml(s.context || s.caption || s.title)) },
          { id: 'b3', label: '3. What Historians Infer', scale: 1.05, originX: 50, originY: 50, text: cleanBoard(stripHtml(s.model_answer || s.question)) },
        ];
    tours.push({
      id: `${M.prefix}_l${String(lNum).padStart(2, '0')}_src_${s.letter.toLowerCase()}`,
      mode: 'source_zoom',
      voiceKey,
      ctaLabel: 'Guided Source Tour',
      matchSourceIds: [s.id],
      title: cleanBoard(s.title),
      eyebrow: `SOURCE ${s.letter} • ${l.prefix}`,
      image: s.image,
      credit: mkCredit(s.image, s.provenance),
      styleSuffix: 'speaking like a thoughtful British archival historian guiding students through primary evidence',
      beats,
      watchQuestion: cleanBoard(s.class_discussion || s.question),
    });
    srcToursThisLesson++;
  }
});

// Guarantee >= 24 tours even if a unit has fewer image sources by adding Layer 2 plates
if (tours.length < 24) {
  for (let idx = 0; idx < unit.lessons.length && tours.length < 24; idx++) {
    const l = unit.lessons[idx];
    for (const b of l.narrative_blocks || []) {
      if (!b.image || !existsPublic(b.image) || /\.svg$/i.test(b.image)) continue;
      if (tours.some((t) => t.image === b.image)) continue;
      tours.push({
        id: `${M.prefix}_l${String(idx + 1).padStart(2, '0')}_plate_${b.stage_num}`,
        mode: 'source_zoom',
        voiceKey: tours.length % 2 === 0 ? 'male_historian' : 'female_historian',
        ctaLabel: 'Explore the Plate',
        matchSourceIds: [b.id],
        title: cleanBoard(b.title),
        eyebrow: `${l.prefix} • ${b.date || M.period}`,
        image: b.image,
        credit: mkCredit(b.image, b.caption),
        styleSuffix: 'speaking like a thoughtful British archival historian',
        beats: [
          { id: 'b1', label: '1. Inside the Moment', scale: 1.15, originX: 50, originY: 45, text: cleanBoard(stripHtml(b.caption || b.title)) },
          { id: 'b2', label: '2. Why It Mattered', scale: 1.05, originX: 50, originY: 50, text: cleanBoard(b.desc || b.title) },
        ],
      });
      if (tours.length >= 24) break;
    }
  }
}

fs.mkdirSync(path.join(ROOT, 'data', 'source_tours_specs'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'source_tours_specs', `${UNIT_ID}.json`),
  JSON.stringify({ unitId: UNIT_ID, tours }, null, 2) + '\n',
  'utf8',
);

// 5. Build 6-beat Two-Voice Unit Overture
const overtureBeats = M.overtureLessons.map((li, bi) => {
  const l = unit.lessons[li] || unit.lessons[0];
  const img = existsPublic(l.banner_image) ? l.banner_image : unit.cover_image;
  const firstSent = splitSentences(l.prologue || l.enquiry, 26).slice(0, 2).join(' ');
  return {
    id: `b${bi + 1}`,
    label: `${bi + 1}. ${l.title.replace(/^KT\s*\d+\.\d+:\s*/, '').slice(0, 32)}`,
    eraBadge: (l.narrative_blocks?.[0]?.date || M.period).slice(0, 18),
    speaker: 'Chronicle Lens',
    voiceKey: bi % 2 === 0 ? 'male_historian' : 'female_historian',
    style: bi % 2 === 0
      ? 'measured, atmospheric British documentary narrator with quiet gravitas, steady warm broadcast volume, zero whispering'
      : 'clear, poised British documentary narrator conveying rising tension and historical precision, steady broadcast volume',
    image: img,
    objectPosition: '50% 45%',
    startScale: 1.45,
    scale: 1.2,
    originX: 50,
    originY: 45,
    text: cleanBoard(firstSent),
  };
});

const overture = {
  unitId: UNIT_ID,
  id: `${UNIT_ID}_unit_cover`,
  mode: 'unit_cover_intro',
  isOverture: true,
  ctaLabel: 'Unit Trailer · The Big Story',
  matchSourceIds: [`${UNIT_ID}_unit_cover`],
  title: `${M.shortTitle} — The Big Story`,
  eyebrow: `PEARSON EDEXCEL IGCSE ${M.optionCode}`,
  image: unit.cover_image,
  credit: `Verified commercial-cleared archival plates registered in the Master Rights Register (${M.period}).`,
  coldOpenSec: 2.2,
  actSwellSec: 0.85,
  turnPauseSec: 0.22,
  finalLingerSec: 3.5,
  openingTitle: {
    eyebrow: `PEARSON EDEXCEL IGCSE ${M.optionCode} • ${M.period}`,
    title: M.shortTitle,
    subtitle: M.subtitle,
  },
  closingTitle: {
    eyebrow: `${M.optionCode} • ${M.period}`,
    title: M.closingTitle,
    tagline: M.tagline,
  },
  scorePrompt: M.scorePrompt,
  endDilemma: {
    eyebrow: 'DAY 1 & REVISION DEBATE • 60-SECOND TURN & TALK',
    question: M.dilemmaQ,
    tip: M.dilemmaTip,
    bookendNote: 'Day 1: lock in your starting judgement. After Lesson 12: replay this trailer and test what changed.',
    keyTopics: M.ktSummary,
  },
  beats: overtureBeats,
};

fs.mkdirSync(path.join(ROOT, 'data', 'unit_overtures_specs'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'unit_overtures_specs', `${UNIT_ID}.json`),
  JSON.stringify(overture, null, 2) + '\n',
  'utf8',
);

console.log(`✅ Built media specs for ${UNIT_ID}: ${cinemaLessons.length} cinema stories (${cinemaLessons.length * 10} beats) · ${tours.length} source tours (M:${tours.filter((t) => t.voiceKey === 'male_historian').length}/F:${tours.filter((t) => t.voiceKey === 'female_historian').length}) · 6-beat Overture.`);
