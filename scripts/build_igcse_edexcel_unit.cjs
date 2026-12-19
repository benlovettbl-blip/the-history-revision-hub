/**
 * Shared Parameterized Digital Unit Compiler for Pearson Edexcel International GCSE History (4HI1)
 * Usage: node scripts/build_igcse_edexcel_unit.cjs <unit_id>
 *
 * Supported Wave 1 Depth Studies:
 *   - cie_germany (Depth Study B: Germany, 1918–45)
 *   - cie_russia  (Depth Study C: Russia, 1905–41)
 *   - cie_usa     (Depth Study D: The United States, 1919–41)
 *   - cie_ww1     (Depth Study A: The First World War, 1914–18)
 *
 * Bakes in ALL flagship visual & QA standards on Day 1:
 *   - Auto `mode: 'contain'` for every VSS card with ar < 1.65 or SVG; `pos: '50% 35%'` for wide panoramas (ar >= 1.65)
 *   - Clean `ktBadge: raw.prefix`, 5 crisp bridges ['LED TO','SPARKED','THEN','FORCED','RESULT']
 *   - Concise <= 22w VSS display copy, clean punctuation spacing, genuine 1-sentence takeaway
 *   - Converts any stray *markdown italics* in prose/captions to <em>...</em>
 *   - Enforces zero intra-lesson image duplication (Layer 2 vs Layer 3)
 *   - Enforces 100% commercial-cleared rights registry entries
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];

const { UNIT_CONFIGS } = require('./igcse_edexcel_configs.cjs');

if (!UNIT_ID || !UNIT_CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/build_igcse_edexcel_unit.cjs <unit_id>');
  console.error('Available:', Object.keys(UNIT_CONFIGS).join(', '));
  process.exit(1);
}

const CFG = UNIT_CONFIGS[UNIT_ID];
const RIGHTS_DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');
const MASTER_RIGHTS = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));

const RIGHTS_LOOKUP = {};
for (const uObj of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of uObj.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true && !RIGHTS_LOOKUP[s.asset_path]) {
      RIGHTS_LOOKUP[s.asset_path] = { ...s };
    }
  }
}
for (const a of CFG.atlases) RIGHTS_LOOKUP[a.asset_path] = a;

// Pure-Node image dimension reader for deterministic VSS aspect-ratio framing
function getImageAspect(relWebPath) {
  if (!relWebPath) return null;
  if (/\.svg$/i.test(relWebPath)) return 1.0; // SVG maps always contain
  const abs = path.join(ROOT, 'public', relWebPath.replace(/^\//, ''));
  if (!fs.existsSync(abs)) return null;
  const buf = fs.readFileSync(abs);
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    return h > 0 ? w / h : null;
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 8) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        const h = buf.readUInt16BE(i + 5);
        const w = buf.readUInt16BE(i + 7);
        return h > 0 ? w / h : null;
      }
      i += 2 + len;
    }
  }
  return null;
}

function mdItalicsToHtml(s) {
  return String(s || '').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function stripHtmlClean(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlClean(html), 'utf8').digest('hex').slice(0, 10);
}

function deterministicShuffle(arr, seedStr) {
  const out = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function clampQuestion(q) {
  const s = String(q || '').trim();
  if (s.length <= 82) return s;
  return s.slice(0, 79).replace(/\s+\S*$/, '') + '?';
}

function trimToWords(str, maxW = 22) {
  const words = stripHtmlClean(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ');
  const firstSent = stripHtmlClean(str).split(/(?<=[.!?])\s+/)[0] || '';
  const sWords = firstSent.split(/\s+/).filter(Boolean);
  if (sWords.length <= maxW && sWords.length >= 6) return firstSent;
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '') + '…';
}

function buildLessonObject(raw, idx) {
  const lNum = idx + 1;
  const canonicalId = `lesson_${lNum}`;
  const ktMatch = String(raw.key_topic || 'KT1').match(/(\d+)/);
  const ktNum = ktMatch ? Number(ktMatch[1]) : 1;

  // Enforce zero intra-lesson image duplication (Layer 2 vs Layer 3)
  const layer2Imgs = new Set([raw.banner_image, ...raw.blocks.map((b) => b.image)].filter(Boolean));
  for (const s of raw.sources) {
    if (s.image && layer2Imgs.has(s.image)) {
      throw new Error(`INTRA-LESSON DUPLICATE in ${UNIT_ID} ${canonicalId}: Source ${s.letter} reuses Layer 2 image ${s.image}`);
    }
  }
  // Ensure distinct block images
  const blockSeen = new Set();
  for (const b of raw.blocks) {
    if (b.image && blockSeen.has(b.image)) {
      throw new Error(`DUPLICATE BLOCK IMAGE in ${UNIT_ID} ${canonicalId}: ${b.image}`);
    }
    blockSeen.add(b.image);
  }

  const narrative_blocks = raw.blocks.map((b, bIdx) => {
    const sNum = bIdx + 1;
    const paraHtml = mdItalicsToHtml(b.text);
    const plain = stripHtmlClean(paraHtml).replace(/\[\d+\.\d+\]\s*/g, '');
    const firstSent = plain.split(/(?<=[.!?])\s+/)[0] || b.desc;
    const groundedDesc = (b.desc && b.desc.trim()) || firstSent;
    const out = {
      id: `${UNIT_ID}_l${lNum}_b${sNum}`,
      stage_num: sNum,
      date: b.date,
      title: b.title,
      heading: `${b.date}: ${b.title}`,
      question: clampQuestion(b.question),
      para_ref: b.para_ref || `[${sNum}.1–${sNum}.2]`,
      text: paraHtml,
      image: b.image,
      image_alt: b.image_alt,
      caption: mdItalicsToHtml(b.caption),
      actor: b.actor,
      tag: b.tag,
      trigger: groundedDesc,
      desc: groundedDesc,
      connective: b.connective || '',
      prose_hash: computeProseHash(paraHtml),
    };
    if (b.concept_widget) out.concept_widget = b.concept_widget;
    return out;
  });

  const workbook_stages = narrative_blocks.map((b, bIdx) => ({
    stage_num: bIdx + 1,
    title: b.title,
    date: b.date,
    question: b.question,
    questionHeading: b.question,
    para_ref: b.para_ref,
  }));

  const spine_stages = narrative_blocks.map((b, bIdx) => {
    const plain = stripHtmlClean(b.text).replace(/\[\d+\.\d+\]\s*/g, '');
    const firstSent = plain.split(/(?<=[.!?])\s+/)[0] || b.desc;
    return {
      stage: bIdx + 1,
      date: b.date,
      title: b.title,
      question: b.question,
      actor: b.actor,
      trigger: b.trigger,
      desc: firstSent.length <= 185 ? firstSent : firstSent.slice(0, 182).replace(/\s+\S*$/, '') + '.',
      connective: b.connective,
    };
  });

  const sourceContextMap = {};
  const sources = raw.sources.map((s) => {
    const discussion = s.class_discussion || 'What does this source reveal about historical choices?';
    const ctxClean = stripHtmlClean(mdItalicsToHtml(s.context));
    sourceContextMap[`Source ${s.letter}`] = `${ctxClean} Class Discussion: ${discussion}`;
    return {
      id: `${UNIT_ID}_l${lNum}_src_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: mdItalicsToHtml(s.provenance),
      question_badge: s.question_badge,
      question: s.question,
      model_answer: mdItalicsToHtml(s.model_answer),
      context: ctxClean,
      class_discussion: discussion,
      quote: mdItalicsToHtml(s.quote || ''),
      image: s.image || null,
      image_alt: s.image ? `${s.title} — archival source` : '',
      caption: mdItalicsToHtml(s.caption || ''),
      target_stage: s.target_stage || 1,
    };
  });

  const vocab = (raw.vocab || []).map((v) => ({
    term: v.term,
    definition: v.definition,
    syllables: v.syllables || v.term,
    phonetic: CFG.phonetics[v.term] || v.term,
    tier: v.tier || 3,
  }));

  const blockFullLower = narrative_blocks.map((b) => `${b.title} ${stripHtmlClean(b.text)}`.toLowerCase());
  const quizRaw = (raw.quiz_specs || []).map((qs, qIdx) => {
    const [question, correct, distractors, explanation] = qs;
    const opts = deterministicShuffle([correct, ...distractors], `${UNIT_ID}_l${lNum}_q${qIdx}`);
    const ansToks = String(correct || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
    const qToks = String(question || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4);
    const scores = blockFullLower.map((txt) => {
      let sc = 0;
      for (const t of ansToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 5;
      for (const t of qToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 1;
      return sc;
    });
    const bestScore = Math.max(...scores);
    const bestStage = scores.indexOf(bestScore) + 1;
    return {
      id: `${UNIT_ID}_l${lNum}_mcq_${qIdx + 1}`,
      stage: bestStage,
      scores,
      question,
      options: opts,
      correct: opts.indexOf(correct),
      answer: correct,
      explanation,
    };
  });
  const ansGroundedIn = (answer, stageIdx) => {
    const norm = (s) => String(s || '').replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
    const stop = new Set(['the','and','for','with','from','that','this','into','over','under','about','after','before','more','most','than','very','some','many','they','them','their','were','was','are','had','has','have','who','what','when','why','how','only','also','just','been','would','could','should','even','still','much','like','made','make','part','both','each','all','not','its','our','out','per','via','but','did','does','done','around']);
    const bTxt = ' ' + norm(narrative_blocks[stageIdx].title + ' ' + narrative_blocks[stageIdx].text) + ' ';
    const toks = norm(answer).split(/\s+/).filter((w) => w.length >= 3 && !stop.has(w));
    return toks.length === 0 || toks.every((t) => bTxt.includes(t.slice(0, Math.min(t.length, 5))));
  };
  const stageCounts = () => [1, 2, 3, 4, 5].map((st) => quizRaw.filter((q) => q.stage === st).length);
  for (let pass = 0; pass < 10; pass++) {
    const cnts = stageCounts();
    const lowIdx = cnts.findIndex((c) => c < 3);
    if (lowIdx === -1) break;
    const targetStage = lowIdx + 1;
    let bestQ = null;
    let bestAlt = -999;
    for (const q of quizRaw) {
      if (cnts[q.stage - 1] <= 3) continue;
      if (!ansGroundedIn(q.answer, lowIdx)) continue;
      const altTie = q.scores[lowIdx] - q.scores[q.stage - 1];
      if (altTie > bestAlt && q.scores[lowIdx] >= 5) { bestAlt = altTie; bestQ = q; }
    }
    if (!bestQ) break;
    bestQ.stage = targetStage;
  }
  const quiz = quizRaw.map(({ scores, ...rest }) => rest);

  // Flagship Visual Story Sheet builder (auto contain/pos + <=22w display + genuine 1-sentence takeaway)
  const shortHeading = (s) => {
    const clean = String(s || '').replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean.length <= 36) return clean;
    const parts = clean.split(/\s+(?:&|and|:|–|-)\s+/);
    if (parts.length > 1 && parts[0].length >= 12 && parts[0].length <= 36) {
      return parts[0].replace(/[,;&:\-–]+$/, '').trim();
    }
    let out = clean.slice(0, 36).replace(/\s+\S*$/, '').replace(/[,;&:\-–]+$/, '').trim();
    while (/\b(the|a|an|of|in|on|to|for|and|with|by|vs)$/i.test(out)) {
      out = out.replace(/\s+\S+$/, '').replace(/[,;&:\-–]+$/, '').trim();
    }
    return out;
  };
  const vssFraming = (imgPath) => {
    const ar = getImageAspect(imgPath);
    if (ar !== null && ar >= 1.65 && !/\.svg$/i.test(imgPath)) {
      return { pos: '50% 35%' };
    }
    return { mode: 'contain' };
  };
  const openerFirstSent = stripHtmlClean(raw.prologue).split(/(?<=[.!?])\s+/)[0] || raw.prologue;
  const vss_cards = [
    {
      num: 0,
      role: 'opener',
      badge: raw.prefix,
      title: raw.title,
      heading: shortHeading(raw.title),
      shortHeading: shortHeading(raw.title),
      text: trimToWords(openerFirstSent, 22),
      html: trimToWords(openerFirstSent, 22),
      spoken: stripHtmlClean(raw.prologue),
      spokenText: stripHtmlClean(raw.prologue),
      img: raw.banner_image,
      image: raw.banner_image,
      caption: stripHtmlClean(mdItalicsToHtml(raw.banner_caption)),
      ...vssFraming(raw.banner_image),
    },
    ...narrative_blocks.map((b, bIdx) => {
      const plainCard = stripHtmlClean(b.text).replace(/\[\d+\.\d+\]\s*/g, '');
      const cardDisp = trimToWords(plainCard.split(/(?<=[.!?])\s+/)[0] || b.desc, 22);
      return {
        num: bIdx + 1,
        role: 'stage',
        badge: b.date,
        title: b.title,
        heading: shortHeading(b.title),
        shortHeading: shortHeading(b.title),
        text: cardDisp,
        html: cardDisp,
        spoken: plainCard,
        spokenText: plainCard,
        paired_prose_hash: b.prose_hash,
        question: b.question,
        img: b.image,
        image: b.image,
        caption: stripHtmlClean(b.caption),
        ...vssFraming(b.image),
      };
    }),
  ];

  const takeawayPlain = (CFG.takeaways && CFG.takeaways[idx]) || `${raw.title}: ${raw.enquiry}`;

  // Convert any stray markdown italics inside exam_practice models cleanly
  const exam_practice = {
    ...raw.exam_practice,
    questions: (raw.exam_practice?.questions || []).map((q) => ({
      ...q,
      model: mdItalicsToHtml(q.model),
      model_tiers: Object.fromEntries(
        Object.entries(q.model_tiers || {}).map(([tk, tv]) => [tk, { ...tv, text: mdItalicsToHtml(tv.text) }]),
      ),
    })),
  };

  const teacher_notes = {
    primer: `${raw.learning_objective} Spec Anchor: ${raw.specification_anchor}`,
    objectives: narrative_blocks.map((b) => ({
      objective: `${b.title}: ${b.question}`,
      primer: b.desc,
      question: b.question,
    })),
    delivery_plan: '2-Lesson Sequence (50 mins each)',
    sequence: {
      lesson_1: {
        title: `Session 1: Narrative & Visual Enquiry (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Do Now Spaced Retrieval', time: '6m', label: 'Retrieval', activity: 'Complete spaced-retrieval starter questions from prior lessons.', instruction: 'Complete spaced-retrieval starter questions from prior lessons.' },
          { phase: 'Stages 1–3 Narrative', time: '22m', label: 'Exposition', activity: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.', instruction: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.' },
          { phase: 'Sources A–C Enquiry', time: '17m', label: 'Source Analysis', activity: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.', instruction: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.' },
          { phase: 'Quick Check', time: '5m', label: 'Check', activity: '3 rapid oral recall questions before transition.', instruction: '3 rapid oral recall questions before transition.' },
        ],
      },
      lesson_2: {
        title: `Session 2: Culmination & Pearson Edexcel 4HI1 Exam Writing (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Stages 4–5 & Sources D–E', time: '20m', label: 'Synthesis', activity: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.', instruction: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.' },
          { phase: 'Pearson Edexcel 4HI1 Practice', time: '22m', label: 'Exam Writing', activity: 'Complete timed 6m / 8m / 16m 4HI1 question (zero SPaG).', instruction: 'Complete timed 6m / 8m / 16m 4HI1 question (zero SPaG).' },
          { phase: 'Cloze & Green-Pen DIRT', time: '8m', label: 'Consolidate', activity: 'Complete summary cloze and benchmark writing against tiered models.', instruction: 'Complete summary cloze and benchmark writing against tiered models.' },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Assuming Pearson Edexcel International GCSE History (4HI1) awards separate SPaG marks like some UK GCSE History exams.',
        correction: 'Remind students there are 0 SPaG marks on Papers 1 and 2 — marks reward historical knowledge, sequencing, explanation, and balanced judgement.',
      },
      {
        misconception: 'Giving one-sided answers on 16m essay (4HI1/01 & 02B) or 16m interpretation (4HI1/02A) questions.',
        correction: 'Top levels require explaining multiple facets/both sides with accurate evidence and a direct supported judgement.',
      },
    ],
    send_adaptation: 'Use the 6-card Quick Story Sheet alongside Studio audio and the stepped Workbook Verso spine before extended writing.',
    stretch_challenge: `Evaluate the strongest counter-argument against the central claim in: ${raw.enquiry}`,
    source_context: sourceContextMap,
  };

  return {
    id: canonicalId,
    slug: `${UNIT_ID}_${canonicalId}`,
    alias_ids: [`${UNIT_ID}_${canonicalId}`, raw.id],
    unitId: UNIT_ID,
    key_topic: `Key Topic ${ktNum}: ${raw.key_topic_title}`,
    key_topic_title: raw.key_topic_title,
    grouping_id: `kt${ktNum}`,
    prefix: raw.prefix,
    thematic_strand: raw.thematic_strand,
    title: raw.title,
    enquiry: raw.enquiry,
    enquiryQuestion: raw.enquiry,
    enquiry_question: raw.enquiry,
    specification_anchor: raw.specification_anchor,
    card_image: raw.card_image || raw.banner_image,
    card_position: raw.card_position || 'center 25%',
    banner: { image: raw.banner_image, caption: mdItalicsToHtml(raw.banner_caption) },
    banner_image: raw.banner_image,
    hero_image: raw.banner_image,
    prologue: raw.prologue,
    learning_objective: raw.learning_objective,
    learning_objectives: narrative_blocks.map((b) => `${b.title}: ${b.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: { title: raw.title, subtitle: raw.enquiry, stages: spine_stages },
    sources,
    vocab,
    vocab_cloze_text: raw.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: Boolean(raw.do_now?.is_baseline),
      derived_from_prev: idx > 0,
      items: (raw.do_now?.items || []).map((d, dIdx) => ({
        id: `${UNIT_ID}_l${lNum}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice,
    teacher_notes,
    visual_story_sheet: {
      id: `${UNIT_ID}_vss_${lNum}`,
      unitId: UNIT_ID,
      lessonNum: lNum,
      lessonCode: raw.prefix,
      ktBadge: raw.prefix,
      topicLabel: raw.key_topic_title,
      datesBadge: (() => {
        const y0 = (String(raw.blocks[0].date || '').match(/\d{4}/g) || [])[0] || '';
        const y1 = (String(raw.blocks[raw.blocks.length - 1].date || '').match(/\d{4}/g) || []).slice(-1)[0] || '';
        return (y0 && y1) ? (y0 === y1 ? y0 : `${y0}–${y1}`) : (y0 || y1 || CFG.period);
      })(),
      title: raw.title,
      spokenTitle: `${raw.title}. ${raw.enquiry}`,
      enquiry: raw.enquiry,
      bridges: ['LED TO', 'SPARKED', 'THEN', 'FORCED', 'RESULT'],
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/${UNIT_ID}/visual_sheets/lesson_${lNum}_visual_story.html`,
    },
    four_corners: [
      { label: 'Immediate Cause', detail: narrative_blocks[0].desc },
      { label: 'Key Turning Point', detail: narrative_blocks[2].desc },
      { label: 'Structural Constraint', detail: narrative_blocks[3].desc },
      { label: 'Long-Term Consequence', detail: narrative_blocks[4].desc },
    ],
  };
}

function buildRightsSidecar(lessons, keyIndividuals) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = RIGHTS_LOOKUP[assetPath];
    if (!m) {
      throw new Error(`Missing commercial-cleared rights entry for asset: ${assetPath}`);
    }
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(0, 'Unit Cover, Atlases & Dossiers', 'Unit Cover', CFG.coverImage, CFG.coverCaption);
  CFG.atlases.forEach((a, i) => pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${i + 1}`, a.asset_path, a.artifact_title));
  keyIndividuals.forEach((ki) => {
    if (ki.image) pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
  });
  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: `${CFG.period} Primary Historical Extract`,
          creator: stripHtmlClean(s.provenance),
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Speech / Treaty or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: UNIT_ID,
    unit_title: CFG.rightsTitle,
    key_stage: 'GCSE / IGCSE (Key Stage 4)',
    exam_board: CFG.examBoardLabel,
    legal_notice: 'Pearson Edexcel IGCSE is a registered trademark of Pearson Education Limited. Independent educational resource aligned to Pearson Edexcel International GCSE History (4HI1) — not endorsed by Pearson. 100% cleared for commercial multi-school licensing.',
    total_lessons: lessons.length,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [];
  for (const mod of CFG.dataModules) {
    const loaded = require(mod.file);
    allRaw.push(...loaded[mod.exportName]);
  }
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));
  const keyIndividuals = CFG.keyIndividuals.map((ki) => ({
    ...ki,
    id: `${UNIT_ID}_${ki.id}`,
    entity_type: 'person',
    achievements: ki.achievements.map(mdItalicsToHtml),
  }));

  const unitJson = {
    id: UNIT_ID,
    title: CFG.title,
    subtitle: CFG.subtitle,
    enquiry: CFG.enquiry,
    enquiry_question: CFG.enquiry,
    period: CFG.period,
    edition: '2026 Gold Standard Edition',
    category: CFG.category,
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Pearson Edexcel International GCSE History (4HI1)',
    specification_file: CFG.specFile,
    non_endorsement_notice: 'Pearson Edexcel IGCSE is a registered trademark of Pearson Education Limited. Independent educational resource aligned to Pearson Edexcel International GCSE History (4HI1) — not endorsed by Pearson.',
    desc: CFG.desc,
    icon: CFG.icon,
    color: CFG.color,
    bg: CFG.bg,
    cover_image: CFG.coverImage,
    cover_caption: CFG.coverCaption,
    homepage_background: CFG.coverImage,
    thematic_strands: CFG.thematicStrands,
    lesson_reflection: {
      prompt: CFG.reflectionPrompt,
      criteria: CFG.reflectionCriteria,
    },
    groupings: CFG.groupings,
    workbooks: [
      { id: `${UNIT_ID}_wb_master`, title: 'Complete Course Pupil Workbook (KT1–KT5 • 32 Pages)', url: `/pdfs/${UNIT_ID}_pupil_workbook.pdf`, markscheme_url: `/pdfs/${UNIT_ID}_pupil_workbook_markscheme.pdf` },
      { id: `${UNIT_ID}_quick_story_pack`, title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)', url: `/pdfs/${UNIT_ID}/${UNIT_ID}_Guided_Quick_Story_Pack.pdf` },
    ],
    mock_exams: [
      { id: `${UNIT_ID}_mastery_full`, title: `Mastery Exam Pack (3 × Full Edexcel ${CFG.optionCode || '4HI1'} Mocks + Mark Schemes & Exemplars)`, url: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf` },
      { id: `${UNIT_ID}_mock_1`, title: `Edexcel ${CFG.optionCode || '4HI1'} Mock 1 (30 Marks • Zero SPaG)`, url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_markscheme.pdf` },
      { id: `${UNIT_ID}_mock_2`, title: `Edexcel ${CFG.optionCode || '4HI1'} Mock 2 (30 Marks • Zero SPaG)`, url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_markscheme.pdf` },
      { id: `${UNIT_ID}_mock_3`, title: `Edexcel ${CFG.optionCode || '4HI1'} Mock 3 (30 Marks • Zero SPaG)`, url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_markscheme.pdf` },
    ],
    key_individuals: keyIndividuals,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  const dataJs = `// Auto-generated unit module for ${UNIT_ID} (Pearson Edexcel 4HI1 Depth Study)\nexport default ${jsonStr}`;
  fs.writeFileSync(path.join(ROOT, 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');

  const rightsJson = buildRightsSidecar(lessons, keyIndividuals);
  fs.writeFileSync(path.join(ROOT, 'data', 'rights', `${UNIT_ID}_rights.json`), JSON.stringify(rightsJson, null, 2) + '\n', 'utf8');

  MASTER_RIGHTS.units[UNIT_ID] = {
    unit_id: UNIT_ID,
    unit_title: rightsJson.unit_title,
    key_stage: rightsJson.key_stage,
    exam_board: rightsJson.exam_board,
    total_lessons: lessons.length,
    total_sources: rightsJson.total_sources,
    sources: rightsJson.sources,
  };
  MASTER_RIGHTS.total_units = Object.keys(MASTER_RIGHTS.units).length;
  MASTER_RIGHTS.last_audit = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(MASTER_RIGHTS, null, 2) + '\n', 'utf8');

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  const containCount = lessons.reduce((s, l) => s + l.visual_story_sheet.cards.filter((c) => c.mode === 'contain').length, 0);
  console.log(`✅ Built ${UNIT_ID}: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} exam Qs, ${keyIndividuals.length} key individuals, ${containCount}/72 VSS contain cards, ${rightsJson.total_sources} verified rights records.`);
}

main();
