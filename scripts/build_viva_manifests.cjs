/**
 * Build-time Lesson Viva Manifest Generator
 *
 * Emits compact, model-answer-free JSON digests under `public/data/viva_manifests/<unit_id>.json`
 * for all KS3 & GCSE units so the Cloudflare Worker (`functions/api/viva_token.js`) can ground
 * 90-Second Historian's Viva sessions strictly in each lesson's verified Sources A-E,
 * narrative stages, and target essay prompts without trusting client-submitted prompts.
 *
 * Hard Safeguarding Rules:
 * - Strictly excludes all `ks2_*` / KS2 units (never emitted).
 * - Flags `the_shoah` and atrocity/slavery lessons as `solemn_analytical`.
 * - Strictly strips `model`, `model_answer`, `model_tiers`, and answer keys.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data');
const OUT_DIR = path.join(DATA_DIR, 'viva_manifests');

const SKIP_FILES = new Set([
  'database_index.json',
  'callsign_dossiers.json',
  'infographics_manifest.json',
  'full_curriculum_audit_report.json',
  'three_layer_curriculum_audit.json',
  'visual_verification_audit.json',
  'temp_water_backup.json',
]);

const SOLEMN_RX =
  /\b(shoah|holocaust|genocide|auschwitz|treblinka|einsatzgruppen|ghetto|kristallnacht|lynch|middle passage|transatlantic slave|chattel slavery|massacre|atrocity|amritsar)\b/i;

function stripText(raw, maxLen = 240) {
  if (!raw) return '';
  let s = String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+(?:\.\d+)?\]/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (maxLen > 0 && s.length > maxLen) {
    const cut = s.slice(0, maxLen);
    const sp = cut.lastIndexOf(' ');
    s = (sp > 40 ? cut.slice(0, sp) : cut) + '…';
  }
  return s;
}

function getPromptPriority(tariff = '', type = '', prompt = '') {
  const hay = `${tariff} ${type} ${prompt}`.toLowerCase();
  if (/16\s*(?:\+\s*4)?\s*marks?|how far do you agree|evaluative|capstone|judgement|judgment/.test(hay)) {
    return 100;
  }
  if (/12\s*marks?|explain why|extended_writing|essay/.test(hay)) return 85;
  if (/8\s*marks?|how useful|narrative account|consequence|importance|significance/.test(hay)) {
    return 70;
  }
  if (/4\s*marks?|two features|infer|difference|similarity/.test(hay)) return 45;
  return 55;
}

function extractTargetPrompts(lesson) {
  const candidates = [];
  const seen = new Set();

  const pushPrompt = (id, tariff, promptRaw, stimulusRaw = []) => {
    const prompt = stripText(promptRaw, 260);
    if (!prompt || prompt.length < 12) return;
    const norm = prompt.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(norm)) return;
    seen.add(norm);
    const stim = Array.isArray(stimulusRaw)
      ? stimulusRaw.map((s) => stripText(s, 80)).filter(Boolean).slice(0, 4)
      : [];
    candidates.push({
      id: String(id),
      tariff: stripText(tariff, 60) || 'Extended Enquiry',
      prompt,
      stimulus: stim,
      _score: getPromptPriority(tariff, id, prompt),
    });
  };

  if (lesson.essay_planning?.statement) {
    pushPrompt(
      'essay_plan',
      lesson.essay_planning.marks || 'Essay Planning',
      lesson.essay_planning.statement,
      lesson.essay_planning.stimulus,
    );
  }

  if (Array.isArray(lesson.exam_practice?.questions)) {
    lesson.exam_practice.questions.forEach((q, idx) => {
      pushPrompt(
        `ep_${idx + 1}`,
        q.tariff || (q.marks ? `${q.marks} marks` : q.type || 'Exam Practice'),
        q.question || q.prompt || q.text,
        q.stimulus || q.bullet_points,
      );
    });
  }

  if (Array.isArray(lesson.tasks)) {
    lesson.tasks.forEach((t, idx) => {
      pushPrompt(
        t.id || `task_${idx + 1}`,
        t.tariff || t.title || t.type || 'Workbook Task',
        t.question || t.stem || t.text || t.prompt || t.synthesis_prompt,
        t.stimulus,
      );
    });
  }

  if (lesson.gcse_task) {
    if (Array.isArray(lesson.gcse_task.tasks)) {
      lesson.gcse_task.tasks.forEach((t, idx) => {
        pushPrompt(
          `gcse_${idx + 1}`,
          t.tariff || 'GCSE Task',
          t.stem || t.text || t.question,
          t.stimulus,
        );
      });
    } else if (lesson.gcse_task.question || lesson.gcse_task.prompt) {
      pushPrompt(
        'gcse_main',
        lesson.gcse_task.tariff || 'GCSE Practice',
        lesson.gcse_task.question || lesson.gcse_task.prompt,
        lesson.gcse_task.stimulus,
      );
    }
  }

  const enquiryFallback = stripText(lesson.enquiryQuestion || lesson.enquiry || lesson.title, 220);
  if (candidates.length === 0 && enquiryFallback) {
    pushPrompt('enquiry', 'Lesson Enquiry', enquiryFallback, []);
  }

  candidates.sort((a, b) => b._score - a._score);
  return candidates.slice(0, 3).map(({ _score, ...rest }) => rest);
}

function extractMergedSources(lesson) {
  const rawList = [];
  const lessonSources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];

  const mergeWithLessonSource = (src) => {
    if (!src || typeof src !== 'object') return null;
    const matched = lessonSources.find(
      (ls) => (src.id && ls.id === src.id) || (src.letter && ls.letter === src.letter),
    );
    return matched ? { ...src, ...matched } : src;
  };

  blocks.forEach((block) => {
    if (Array.isArray(block.sources)) {
      block.sources.forEach((s) => rawList.push(mergeWithLessonSource(s)));
    } else if (Array.isArray(block.source)) {
      block.source.forEach((s) => rawList.push(mergeWithLessonSource(s)));
    } else if (block.source) {
      rawList.push(mergeWithLessonSource(block.source));
    }
  });

  lessonSources.forEach((ls) => rawList.push(ls));

  const deduped = [];
  const seen = new Set();
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  for (const s of rawList) {
    if (!s || typeof s !== 'object') continue;
    const title = stripText(s.title || s.caption || 'Archival Source', 140);
    const letterRaw = String(s.letter || '').trim().toUpperCase();
    const letterMatch = title.match(/^Source\s+([A-F])\b/i);
    const letter = /^[A-F]$/.test(letterRaw)
      ? letterRaw
      : letterMatch
        ? letterMatch[1].toUpperCase()
        : letters[deduped.length] || '';
    const key = letter ? `L:${letter}` : `T:${title.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    let summary = stripText(s.text || s.content || s.caption || s.desc || '', 260);
    if (!summary && s.perspective_pair) {
      const a = stripText(s.perspective_pair.side_a?.text || s.perspective_pair.side_a?.title || '', 120);
      const b = stripText(s.perspective_pair.side_b?.text || s.perspective_pair.side_b?.title || '', 120);
      summary = [a, b].filter(Boolean).join(' vs. ');
    }
    const provenance = stripText(s.provenance || s.citation || s.attribution || '', 120);
    deduped.push({
      letter,
      title,
      provenance,
      summary: summary || stripText(s.source_context || s.context || '', 220),
    });
    if (deduped.length >= 5) break;
  }

  return deduped;
}

function extractStages(lesson) {
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const count = Math.max(blocks.length, wbStages.length);
  const out = [];
  for (let i = 0; i < Math.min(count, 6); i++) {
    const b = blocks[i] || {};
    const st = wbStages[i] || {};
    const title = stripText(b.title || st.heading || `Stage ${i + 1}`, 120);
    const question = stripText(st.question || st.focus_clue || b.act_title || '', 140);
    const digest = stripText(b.text || b.content || (Array.isArray(b.paragraphs) ? b.paragraphs.join(' ') : ''), 220);
    if (!title && !digest) continue;
    out.push({ step: i + 1, title, question, digest });
  }
  return out;
}

function extractVocab(unitData, lesson) {
  const out = [];
  const seen = new Set();
  const add = (raw) => {
    const clean = stripText(raw, 60);
    if (!clean || clean.length < 2) return;
    const low = clean.toLowerCase();
    if (seen.has(low)) return;
    seen.add(low);
    out.push(clean);
  };
  if (Array.isArray(lesson.vocab)) {
    lesson.vocab.forEach((v) => add(typeof v === 'object' ? v.term : v));
  }
  if (Array.isArray(unitData.key_individuals)) {
    unitData.key_individuals.forEach((ki) => add(ki?.name));
  }
  return out.slice(0, 25);
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  // Remove stale manifests cleanly
  for (const existing of fs.readdirSync(OUT_DIR)) {
    if (existing.endsWith('.json')) {
      fs.unlinkSync(path.join(OUT_DIR, existing));
    }
  }

  const files = fs.readdirSync(DATA_DIR).sort();
  let unitCount = 0;
  let lessonCount = 0;
  let ks2Skipped = 0;
  let solemnCount = 0;

  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    if (SKIP_FILES.has(file) || /_(spec|past_papers|trend_analysis)\.json$/.test(file)) continue;

    const unitId = file.replace(/\.json$/, '');
    if (unitId.startsWith('ks2_')) {
      ks2Skipped++;
      continue;
    }

    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    if (raw.is_ks2 || String(raw.keyStage || raw.key_stage || '').toUpperCase() === 'KS2') {
      ks2Skipped++;
      continue;
    }
    if (raw.type === 'trip') continue;

    const rawLessons = Array.isArray(raw.lessons)
      ? raw.lessons
      : Array.isArray(raw.subtopics)
        ? raw.subtopics
        : [];
    if (rawLessons.length === 0) continue;

    const unitIsSolemn = unitId === 'the_shoah';
    const lessons = rawLessons.map((lesson, idx) => {
      const hay = `${lesson.title || ''} ${lesson.enquiry || ''} ${lesson.teacher_notes?.safeguarding_impartiality || ''}`;
      const isSolemn = unitIsSolemn || SOLEMN_RX.test(hay);
      if (isSolemn) solemnCount++;
      lessonCount++;
      return {
        id: String(lesson.id || `lesson_${idx + 1}`),
        index: idx,
        title: stripText(lesson.title || `Lesson ${idx + 1}`, 160),
        enquiry: stripText(lesson.enquiryQuestion || lesson.enquiry || lesson.title || '', 220),
        vivaPolicy: isSolemn ? 'solemn_analytical' : 'standard',
        targetPrompts: extractTargetPrompts(lesson),
        stages: extractStages(lesson),
        sources: extractMergedSources(lesson),
        vocab: extractVocab(raw, lesson),
      };
    });

    const manifest = {
      unitId,
      unitTitle: stripText(raw.title || unitId, 160),
      keyStage: String(raw.keyStage || raw.key_stage || raw.category || 'KS3/KS4'),
      unitPolicy: unitIsSolemn ? 'solemn_analytical' : 'standard',
      lessons,
    };

    const serialized = JSON.stringify(manifest, null, 2);
    if (/"model_answer"|"model_tiers"/.test(serialized)) {
      throw new Error(`Security gate failed: model answer leaked into viva manifest for ${unitId}`);
    }

    fs.writeFileSync(path.join(OUT_DIR, `${unitId}.json`), serialized, 'utf8');
    unitCount++;
  }

  console.log(
    `Built ${unitCount} Viva manifests (${lessonCount} lessons; ${solemnCount} solemn_analytical; ${ks2Skipped} KS2 units strictly excluded).`,
  );
}

main();
