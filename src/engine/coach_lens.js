/**
 * src/engine/coach_lens.js
 *
 * Phase 1: Confidence-First Laptop Mode Feedback Coach
 * - Attaches `💡 Starter` and `✨ Check My Draft` controls to every Laptop Mode box
 *   (Stage 1–5 Check Questions AND bottom-of-page Workbook / Exam Practice textareas).
 * - Strictly asset-first SEND tone: never shows raw marks, grades, or red crosses.
 * - Grounds every check directly in `narrative_blocks`, `stage_answers`, and exam scaffolding.
 * - Zero client persistence of coaching payloads; Read-Aloud powered by `speech.js`.
 */

import { cancelSpeech, getBestVoice, getSpeechRate } from './speech.js';
import { normalizeLessonExamPractice } from './exam_practice_adapter.js';

const stageAnswersCache = new Map();
const feedbackResultCache = new Map();
const boxLastCheckTs = new Map();
const usedStartersByBox = new Map();
const boxHistory = new Map();

const SESSION_SOFT_CAP = 15;
const COOLDOWN_MS = 8_000;
let sessionChecksUsed = 0;
let activeSpeakButton = null;
let activeRecognition = null;
let activeDictateBtn = null;
let activeDictateStatusEl = null;

const GCSE_UNIT_IDS = new Set([
  'cme_new',
  'american_west',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  'gcse_cold_war',
  'cold_war',
  'crime_punishment',
  'edexcel_medicine',
  'migrants_britain',
  'eee',
  'weimar_nazi_germany',
  'usa',
  'warfare_british_society',
  'richard_and_john',
  'spain_new_world',
  'british_america',
  'russia_soviet_union',
  'maos_china',
]);

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(html) {
  return String(html ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(text) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function inferKeyStage(unitId, unitData) {
  const uid = String(unitId || '').toLowerCase();
  if (uid.startsWith('ks2_') || unitData?.is_ks2 || unitData?.stage === 'ks2' || unitData?.keyStage === 'KS2') {
    return 'KS2';
  }
  if (
    GCSE_UNIT_IDS.has(uid) ||
    uid.startsWith('aqa_') ||
    uid.startsWith('ocr_') ||
    String(unitData?.category || '').toUpperCase() === 'GCSE'
  ) {
    return 'GCSE';
  }
  return 'KS3';
}

export function resolveCoachEndpoint() {
  if (typeof window !== 'undefined' && window.HH_COACH_API_URL) {
    return String(window.HH_COACH_API_URL);
  }
  if (typeof window !== 'undefined') {
    const h = window.location.hostname;
    if (h === 'localhost' || h === '127.0.0.1') {
      return 'https://historyrevisionhub.co.uk/api/coach_feedback';
    }
  }
  return '/api/coach_feedback';
}

export async function fetchStageAnswersForUnit(unitId) {
  if (!unitId) return null;
  if (stageAnswersCache.has(unitId)) return stageAnswersCache.get(unitId);
  try {
    const res = await fetch(`/data/stage_answers/${encodeURIComponent(unitId)}.json`);
    if (!res.ok) {
      stageAnswersCache.set(unitId, null);
      return null;
    }
    const json = await res.json();
    stageAnswersCache.set(unitId, json || null);
    return json || null;
  } catch (_) {
    stageAnswersCache.set(unitId, null);
    return null;
  }
}

export function resolveStageAnswersEntry(bank, lessonId, lessonIndex, stageNum) {
  if (!bank || !bank.lessons) return null;
  let list = null;
  if (lessonId && Array.isArray(bank.lessons[lessonId])) {
    list = bank.lessons[lessonId];
  } else if (Array.isArray(bank.lessonsByIndex) && Array.isArray(bank.lessonsByIndex[lessonIndex])) {
    list = bank.lessonsByIndex[lessonIndex];
  } else {
    const keys = Object.keys(bank.lessons);
    if (keys[lessonIndex] && Array.isArray(bank.lessons[keys[lessonIndex]])) {
      list = bank.lessons[keys[lessonIndex]];
    }
  }
  if (!Array.isArray(list)) return null;
  return list.find((s) => Number(s.stage) === Number(stageNum)) || list[stageNum - 1] || null;
}

export function findMatchingExamQuestion(meta) {
  const lesson = meta?.lesson;
  if (!lesson) return null;
  const qTextNorm = stripHtml(meta.questionText || '').toLowerCase();

  const normEp = normalizeLessonExamPractice(lesson, meta?.unitId || '', {
    unitData: meta?.unitData,
    includeExtraMocks: true,
  });
  const candidates = [...normEp.allQuestions];
  if (Array.isArray(lesson.tasks) && !normEp.hasQuestions) {
    lesson.tasks.forEach((t) => {
      if (t && (t.question || t.prompt || t.text || t.stem || t.synthesis_prompt)) {
        candidates.push(t);
      }
    });
  }
  if (lesson.gcse_task) {
    if (Array.isArray(lesson.gcse_task.tasks)) candidates.push(...lesson.gcse_task.tasks);
    else candidates.push(lesson.gcse_task);
  }
  if (lesson.extended) candidates.push(lesson.extended);

  if (typeof window !== 'undefined' && window.unifiedLessonExamRegistry) {
    Object.values(window.unifiedLessonExamRegistry).forEach((reg) => {
      if (reg) candidates.push(reg);
    });
  }

  if (qTextNorm) {
    const exact = candidates.find((c) => {
      const txt = stripHtml(c?.question || c?.questionText || c?.text || c?.prompt || c?.synthesis_prompt || '').toLowerCase();
      return txt && (txt === qTextNorm || txt.includes(qTextNorm.slice(0, 40)) || qTextNorm.includes(txt.slice(0, 40)));
    });
    if (exact) return exact;
  }

  if (typeof meta.stripIndex === 'number' && candidates[meta.stripIndex]) {
    return candidates[meta.stripIndex];
  }
  return candidates[0] || null;
}

function cleanStarterFromStem(rawStem) {
  const s = stripHtml(rawStem || '');
  if (!s) return '';
  const idx = s.indexOf('___');
  if (idx > 6) {
    return s.slice(0, idx).replace(/[,:\s]+$/, '').trim() + ' ...';
  }
  return s.endsWith('...') ? s : s + '...';
}

function starterAlreadyUsed(candidate, draftText, usedList) {
  const norm = stripHtml(candidate || '')
    .replace(/\.{3}\s*$/, '')
    .toLowerCase()
    .trim();
  if (!norm) return true;
  const firstWords = norm.split(/\s+/).slice(0, 4).join(' ');
  const draftNorm = String(draftText || '').toLowerCase();
  if (firstWords.length >= 10 && draftNorm.includes(firstWords)) return true;
  if (Array.isArray(usedList)) {
    for (const prev of usedList) {
      const pNorm = stripHtml(prev || '')
        .replace(/\.{3}\s*$/, '')
        .toLowerCase()
        .trim();
      if (!pNorm) continue;
      if (pNorm === norm) return true;
      const pFirst = pNorm.split(/\s+/).slice(0, 4).join(' ');
      if (firstWords.length >= 10 && pFirst === firstWords) return true;
    }
  }
  return false;
}

export async function getLocalStarter(meta, draftText = '', usedList = []) {
  const lesson = meta?.lesson || {};
  const isCheck = meta?.questionType === 'check';
  const stageNum = Number(meta?.stageNum) || 1;
  const pool = [];

  if (isCheck) {
    const bank = await fetchStageAnswersForUnit(meta.unitId);
    const saEntry = resolveStageAnswersEntry(bank, meta.lessonId, Number(meta.lessonNum || 1) - 1, stageNum);
    if (Array.isArray(saEntry?.stems)) {
      saEntry.stems.forEach((st) => {
        const cleaned = cleanStarterFromStem(st?.stem || st);
        if (cleaned) pool.push(cleaned);
      });
    }
    const wbStage = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages[stageNum - 1] : null;
    if (Array.isArray(wbStage?.words)) {
      wbStage.words.slice(0, 2).forEach((w) => {
        const term = stripHtml(w?.term || w);
        if (term) pool.push(`In particular, ${term} was important because...`);
      });
    }
    pool.push(
      'From the reading, one key reason was...',
      'This mattered because it led to...',
      'Another important detail from the passage is...',
      'As a result, this meant that...',
    );
  } else {
    const matched = findMatchingExamQuestion(meta);
    const starters =
      matched?.scaffolding?.sentence_starters ||
      (typeof matched?.starter === 'string' ? [matched.starter] : null) ||
      matched?.sentence_stems ||
      matched?.stems;

    if (Array.isArray(starters)) {
      starters.forEach((s) => {
        const clean = stripHtml(s);
        if (clean) pool.push(clean);
      });
    }
    if (matched?.feature_1?.starter) pool.push(stripHtml(matched.feature_1.starter));
    if (matched?.feature_2?.starter) pool.push(stripHtml(matched.feature_2.starter));

    const qLower = String(meta?.questionText || '').toLowerCase();
    if (/infer/.test(qLower)) {
      pool.push(
        'One thing I can infer from the source is...',
        'A detail in the source that supports this is "..."',
      );
    } else if (/useful/.test(qLower)) {
      pool.push(
        'This source is useful for the enquiry because it shows "..."',
        'From my own knowledge, I know that this fits the period because...',
      );
    } else if (/difference|differ/.test(qLower)) {
      pool.push(
        'The main difference between the two views is that Interpretation 1 emphasises...',
        'In contrast, Interpretation 2 suggests that...',
      );
    } else if (/agree/.test(qLower)) {
      pool.push(
        'On the one hand, I agree with this view because...',
        'On the other hand, another factor to consider is...',
        'Overall, I think the most important reason was...',
      );
    } else {
      pool.push(
        'One key reason for this was...',
        'For example, in this period...',
        'Therefore, this led to...',
        'Another important point was...',
      );
    }
  }

  const fresh = pool.find((cand) => !starterAlreadyUsed(cand, draftText, usedList));
  if (fresh) return fresh;
  const fallbackPool = [
    'This was important because...',
    'As a result, this led to...',
    'Another detail that proves this is...',
    'Overall, this shows that...',
  ];
  return fallbackPool.find((cand) => !starterAlreadyUsed(cand, draftText, usedList)) || fallbackPool[0];
}

export async function buildCoachRequestPayload(meta, pupilAnswer) {
  const lesson = meta?.lesson || {};
  const unitData = meta?.unitData || (typeof window !== 'undefined' ? window.currentUnitData : null) || {};
  const keyStage = inferKeyStage(meta.unitId, unitData);
  const isCheck = meta?.questionType === 'check';
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];

  const bank = await fetchStageAnswersForUnit(meta.unitId);

  if (isCheck) {
    const stageNum = Number(meta.stageNum) || 1;
    const block = blocks[stageNum - 1] || {};
    const wbStage = wbStages[stageNum - 1] || {};
    const saEntry = resolveStageAnswersEntry(bank, meta.lessonId, Number(meta.lessonNum || 1) - 1, stageNum);

    const narrativeText = stripHtml(block.text || block.content || (Array.isArray(block.paragraphs) ? block.paragraphs.join(' ') : ''));
    const stageBullets = Array.isArray(saEntry?.passage)
      ? saEntry.passage.map((p) => stripHtml(p?.bullet || p)).filter(Boolean)
      : [];
    const keyTerms = Array.isArray(wbStage.words)
      ? wbStage.words.map((w) => stripHtml(w?.term || w)).filter(Boolean)
      : [];

    return {
      keyStage,
      questionType: 'stage_check',
      marks: 0,
      isSourceOrInterp: false,
      questionLabel: meta.questionLabel || `Stage ${stageNum}`,
      questionText: stripHtml(meta.questionText || wbStage.question || `Stage ${stageNum}`),
      pupilAnswer,
      narrativeText,
      stageRef: wbStage.para_ref || wbStage.paraRef || `[${stageNum}.1]`,
      stageBullets,
      keyTerms,
      watchOut: stripHtml(saEntry?.watch_out || ''),
      stimulus: [],
      sourceExtract: '',
      examinerTip: '',
      specPoints: [],
      referenceExample: stripHtml(wbStage.model_sentence || ''),
    };
  }

  // Workbook / Exam Practice task
  const matched = findMatchingExamQuestion(meta) || {};
  const qText = stripHtml(meta.questionText || matched.question || matched.questionText || matched.text || '');
  const marksMatch = `${meta.questionLabel || ''} ${qText} ${matched.tariff || ''}`.match(/(\d+)\s*(?:m|marks?)\b/i);
  const marks = Number(matched.marks) || (marksMatch ? Number(marksMatch[1]) : 0);
  const isSourceOrInterp = /\b(?:source|interpretation|infer|useful|follow\s*up)\b/i.test(
    `${qText} ${matched.type || ''}`,
  );

  const stimulus = Array.isArray(matched.bullet_points)
    ? matched.bullet_points.map((s) => stripHtml(s))
    : Array.isArray(matched.stimulus)
      ? matched.stimulus.map((s) => stripHtml(typeof s === 'string' ? s : s?.content || s?.title || '')).filter(Boolean)
      : [];

  let sourceExtract = stripHtml(matched.sourceExtract || matched.passage_extract || '');
  if (!sourceExtract && Array.isArray(matched.sources) && matched.sources.length > 0) {
    sourceExtract = matched.sources
      .map((s) => {
        const prov = s.provenance || s.caption || s.attribution || s.origin || '';
        const body = s.content || s.text || s.extract || '';
        return `${s.title || ''}${prov ? ` (${prov})` : ''}: ${body}`;
      })
      .map(stripHtml)
      .join(' | ');
  }
  const normLessonEp = normalizeLessonExamPractice(lesson, meta?.unitId || '', {
    unitData,
  });
  if (!sourceExtract && Array.isArray(matched.interpretations) && matched.interpretations.length > 0) {
    sourceExtract = matched.interpretations
      .map((it) => stripHtml(typeof it === 'string' ? it : `${it.title || ''} (${it.provenance || ''}): ${it.content || it.quote || ''}`))
      .join(' | ');
  }
  if (!sourceExtract && normLessonEp.stimulus.length > 0) {
    sourceExtract = normLessonEp.stimulus
      .map((s) => stripHtml(typeof s === 'string' ? s : `${s.title || ''} ${s.provenance || s.caption || ''} ${s.content || ''}`))
      .join(' | ');
  }

  const provenanceClue = [
    matched.provenance_clue,
    lesson.extended?.provenance_clue,
    normLessonEp.provenanceClue,
    ...(Array.isArray(matched.sources) ? matched.sources.map((s) => s?.provenance_clue) : []),
  ]
    .map((x) => stripHtml(x || ''))
    .filter(Boolean)
    .slice(0, 2)
    .join(' | ');

  const lessonSummary = blocks
    .map((b, i) => `Stage ${i + 1}: ${stripHtml(b.text || b.content || '')}`)
    .join(' ')
    .slice(0, 2400);

  const misconceptions = Array.isArray(lesson.teacher_notes?.misconceptions)
    ? lesson.teacher_notes.misconceptions
        .map((m) => stripHtml(m?.correction || m?.misconception || ''))
        .filter(Boolean)
        .slice(0, 2)
        .join(' ')
    : '';

  let refExample = '';
  if (matched.model_tiers && typeof matched.model_tiers === 'object') {
    const keys = Object.keys(matched.model_tiers);
    const midKey = keys[Math.min(1, keys.length - 1)];
    if (midKey && matched.model_tiers[midKey]?.text) {
      refExample = stripHtml(matched.model_tiers[midKey].text);
    }
  } else if (matched.model_answer || matched.model || matched.modelAnswer) {
    refExample = stripHtml(matched.model_answer || matched.model || matched.modelAnswer);
  }

  const keyTerms = Array.isArray(lesson.vocab)
    ? lesson.vocab.map((v) => stripHtml(v?.term || v)).filter(Boolean).slice(0, 10)
    : [];

  return {
    keyStage,
    questionType: keyStage === 'GCSE' ? 'gcse_exam' : 'workbook_task',
    marks,
    isSourceOrInterp,
    questionLabel: meta.questionLabel || 'Workbook Task',
    questionText: qText,
    pupilAnswer,
    narrativeText: lessonSummary,
    stageRef: '',
    stageBullets: [],
    keyTerms,
    watchOut: misconceptions,
    stimulus,
    sourceExtract,
    provenanceClue,
    examinerTip: stripHtml(matched.examiner_tip || matched.exam_tip || ''),
    specPoints: lesson.teacher_notes?.curriculum_link ? [stripHtml(lesson.teacher_notes.curriculum_link)] : [],
    referenceExample: refExample,
  };
}

export function stopCoachSpeech(btnEl) {
  cancelSpeech();
  if (activeSpeakButton && activeSpeakButton !== btnEl) {
    activeSpeakButton.setAttribute('aria-pressed', 'false');
    activeSpeakButton.innerHTML = '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Coaching</span>';
  }
  if (btnEl) {
    btnEl.setAttribute('aria-pressed', 'false');
    btnEl.innerHTML = '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Coaching</span>';
  }
  activeSpeakButton = null;
}

export function speakCoachCard(btnEl, coaching) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const wasActive = activeSpeakButton === btnEl && window.speechSynthesis.speaking;
  stopCoachSpeech(btnEl);
  if (wasActive) return;

  const text = [
    coaching.what_you_nailed ? `What you nailed: ${coaching.what_you_nailed}` : '',
    coaching.one_next_upgrade ? `One next step: ${coaching.one_next_upgrade}` : '',
    coaching.starter_suggestion ? `Try this starter: ${coaching.starter_suggestion.replace(/\.{3}$/, '')}` : '',
    coaching.spag_tip ? `Quick literacy tip: ${coaching.spag_tip}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  if (!text) return;

  const utt = new SpeechSynthesisUtterance(text);
  try {
    const voice = getBestVoice();
    if (voice) utt.voice = voice;
    utt.rate = getSpeechRate() || 0.98;
  } catch (_) {}
  utt.lang = 'en-GB';

  activeSpeakButton = btnEl;
  btnEl.setAttribute('aria-pressed', 'true');
  btnEl.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i> <span>Stop Audio</span>';

  utt.onend = () => stopCoachSpeech(btnEl);
  utt.onerror = () => stopCoachSpeech(btnEl);
  window.speechSynthesis.speak(utt);
}

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function stopActiveDictation() {
  if (activeRecognition) {
    try {
      activeRecognition.onend = null;
      activeRecognition.onerror = null;
      activeRecognition.onresult = null;
      activeRecognition.stop();
    } catch (_) {}
    activeRecognition = null;
  }
  if (activeDictateBtn) {
    activeDictateBtn.setAttribute('aria-pressed', 'false');
    activeDictateBtn.classList.remove('is-listening');
    activeDictateBtn.innerHTML = '<i class="fa-solid fa-microphone" aria-hidden="true"></i> <span>Speak Answer</span>';
    activeDictateBtn = null;
  }
  if (activeDictateStatusEl) {
    activeDictateStatusEl.hidden = true;
    activeDictateStatusEl.textContent = '';
    activeDictateStatusEl = null;
  }
}

function appendSpokenTextToTextarea(textarea, transcript) {
  const clean = String(transcript || '').replace(/\s+/g, ' ').trim();
  if (!textarea || !clean) return;
  const current = String(textarea.value || '');
  const trimmed = current.trim();
  const startsSentence = trimmed.length === 0 || /[.!?\n]$/.test(trimmed);
  const formatted = startsSentence ? clean.charAt(0).toUpperCase() + clean.slice(1) : clean;
  const sep = trimmed.length === 0 ? '' : /\s$/.test(current) ? '' : ' ';
  textarea.value = `${current}${sep}${formatted} `;
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
}

function toggleDictationForBox(btnEl, statusEl, textarea) {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor || !textarea) return;

  const wasThisBtn = activeDictateBtn === btnEl && activeRecognition;
  stopActiveDictation();
  if (wasThisBtn) return;

  stopCoachSpeech(activeSpeakButton);

  const rec = new Ctor();
  rec.lang = 'en-GB';
  rec.continuous = true;
  rec.interimResults = true;

  activeRecognition = rec;
  activeDictateBtn = btnEl;
  activeDictateStatusEl = statusEl;

  btnEl.setAttribute('aria-pressed', 'true');
  btnEl.classList.add('is-listening');
  btnEl.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i> <span>Stop Speaking</span>';
  if (statusEl) {
    statusEl.hidden = false;
    statusEl.textContent = 'Listening... speak clearly, then tap Stop Speaking.';
  }

  rec.onresult = (event) => {
    let finalChunk = '';
    let interimChunk = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const txt = res[0]?.transcript || '';
      if (res.isFinal) finalChunk += txt + ' ';
      else interimChunk += txt;
    }
    if (finalChunk.trim()) {
      appendSpokenTextToTextarea(textarea, finalChunk);
    }
    if (statusEl) {
      statusEl.textContent = interimChunk.trim()
        ? `Hearing: "${interimChunk.trim()}"`
        : 'Listening... speak clearly, then tap Stop Speaking.';
    }
  };

  rec.onerror = (event) => {
    const err = event?.error || '';
    stopActiveDictation();
    if (statusEl && (err === 'not-allowed' || err === 'service-not-allowed')) {
      statusEl.hidden = false;
      statusEl.textContent = 'Microphone permission was blocked — allow mic access in your browser bar to dictate.';
    } else if (statusEl && err === 'no-speech') {
      statusEl.hidden = false;
      statusEl.textContent = 'No voice heard yet — tap Speak Answer again when ready.';
    }
  };

  rec.onend = () => {
    if (activeRecognition === rec) {
      stopActiveDictation();
    }
  };

  try {
    rec.start();
  } catch (_) {
    stopActiveDictation();
  }
}

function appendStarterToTextarea(textarea, starterText) {
  if (!textarea || !starterText) return false;
  const cleanStarter = String(starterText).replace(/\.{3}\s*$/, '').trim();
  const current = String(textarea.value || '');
  const firstWords = cleanStarter.toLowerCase().split(/\s+/).slice(0, 4).join(' ');
  if (firstWords.length >= 10 && current.toLowerCase().includes(firstWords)) {
    textarea.focus();
    try {
      const len = textarea.value.length;
      textarea.setSelectionRange(len, len);
    } catch (_) {}
    return false;
  }
  const needsSpace = current.length > 0 && !/\s$/.test(current);
  const needsPeriod =
    current.trim().length > 0 &&
    !/[.!?\n:]$/.test(current.trim()) &&
    /^[A-Z]/.test(cleanStarter);
  const sep = current.trim().length === 0 ? '' : needsPeriod ? '. ' : needsSpace ? ' ' : '';
  textarea.value = `${current}${sep}${cleanStarter} `;
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  textarea.focus();
  try {
    const len = textarea.value.length;
    textarea.setSelectionRange(len, len);
  } catch (_) {}
  return true;
}

export function ensureCoachLensStyles() {
  if (typeof document === 'undefined' || document.getElementById('hh-coach-lens-styles')) return;
  const st = document.createElement('style');
  st.id = 'hh-coach-lens-styles';
  st.textContent = `
    .hh-coach-actions {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hh-coach-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-block-size: 32px;
      padding: 5px 11px;
      border-radius: 999px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.78rem;
      font-weight: 800;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
      line-height: 1.2;
    }
    .hh-coach-btn:focus-visible,
    .hh-coach-mini-btn:focus-visible {
      outline: 2.5px solid #4338ca;
      outline-offset: 2px;
    }
    .hh-coach-btn-dictate {
      background: #f0fdf4;
      color: #166534;
      border: 1.5px solid #86efac;
    }
    .hh-coach-btn-dictate:hover {
      background: #dcfce7;
      border-color: #22c55e;
    }
    .hh-coach-btn-dictate.is-listening {
      background: #fef2f2;
      color: #b91c1c;
      border-color: #f87171;
      box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.25);
    }
    .hh-coach-dictate-status {
      margin-top: 6px;
      padding: 5px 10px;
      border-radius: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      font-size: 0.78rem;
      font-weight: 700;
      font-family: 'Inter', system-ui, sans-serif;
    }
    .hh-coach-dictate-status[hidden] {
      display: none !important;
    }
    .hh-coach-progress-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      background: #e0e7ff;
      color: #3730a3;
      border: 1px solid #c7d2fe;
    }
    .hh-coach-insert-btn:disabled {
      background: #ecfdf5;
      border-color: #10b981;
      color: #065f46;
      cursor: default;
    }
    .hh-coach-btn-starter {
      background: #fffbeb;
      color: #92400e;
      border: 1.5px solid #fcd34d;
    }
    .hh-coach-btn-starter:hover {
      background: #fef3c7;
      border-color: #f59e0b;
    }
    .hh-coach-btn-check {
      background: #eef2ff;
      color: #312e81;
      border: 1.5px solid #a5b4fc;
    }
    .hh-coach-btn-check:hover:not([aria-disabled="true"]) {
      background: #e0e7ff;
      border-color: #6366f1;
    }
    .hh-coach-btn[aria-disabled="true"] {
      opacity: 0.7;
      cursor: wait;
    }

    .hh-coach-panel {
      margin-top: 10px;
      border-radius: 12px;
      border: 1.5px solid #cbd5e1;
      background: #f8fafc;
      padding: 12px 13px;
      font-family: 'Inter', system-ui, sans-serif;
    }
    .hh-coach-panel[hidden] {
      display: none !important;
    }
    .hh-coach-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }
    .hh-coach-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 800;
      background: #dcfce7;
      color: #166534;
      border: 1px solid #86efac;
    }
    .hh-coach-head-tools {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hh-coach-mini-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-block-size: 28px;
      padding: 3px 9px;
      border-radius: 7px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-coach-mini-btn:hover {
      border-color: #6366f1;
      color: #312e81;
    }

    .hh-coach-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hh-coach-card {
      border-radius: 9px;
      padding: 9px 12px;
      font-size: 0.88rem;
      line-height: 1.52;
      border: 1px solid transparent;
    }
    .hh-coach-card-title {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 3px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .hh-coach-card--nailed {
      background: #ecfdf5;
      border-color: #a7f3d0;
      border-left: 4px solid #10b981;
      color: #064e3b;
    }
    .hh-coach-card--upgrade {
      background: #eff6ff;
      border-color: #bfdbfe;
      border-left: 4px solid #3b82f6;
      color: #1e3a8a;
    }
    .hh-coach-card--starter {
      background: #fffbeb;
      border-color: #fde68a;
      border-left: 4px solid #f59e0b;
      color: #78350f;
    }
    .hh-coach-clue {
      margin-top: 5px;
      font-size: 0.78rem;
      font-weight: 700;
      color: #1d4ed8;
    }
    .hh-coach-starter-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 4px;
    }
    .hh-coach-insert-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-block-size: 30px;
      padding: 4px 10px;
      border-radius: 7px;
      border: 1.5px solid #d97706;
      background: #ffffff;
      color: #92400e;
      font-family: inherit;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
    }
    .hh-coach-insert-btn:hover {
      background: #fef3c7;
    }
    .hh-coach-spag-pill {
      margin-top: 8px;
      padding: 7px 11px;
      border-radius: 9px;
      background: #f5f3ff;
      border: 1px solid #ddd6fe;
      color: #4c1d95;
      font-size: 0.8rem;
      line-height: 1.45;
      display: flex;
      align-items: flex-start;
      gap: 7px;
    }
    .hh-coach-note {
      margin-top: 7px;
      font-size: 0.74rem;
      color: #64748b;
    }

    body.dyslexia-mode .hh-coach-panel,
    body.sen-mode .hh-coach-panel {
      background: #fdfaf3;
      font-family: 'Lexend', 'Inter', sans-serif;
    }
    body.dyslexia-mode .hh-coach-card,
    body.sen-mode .hh-coach-card {
      letter-spacing: 0.015em;
      line-height: 1.66;
    }

    body.hh-laptop-mode-active .laptop-only-response-box,
    body.hh-laptop-mode-active .student-answer-input {
      display: block;
    }

    @media print {
      .hh-coach-actions,
      .hh-coach-panel {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(st);
}

function renderCoachPanelContent(panelEl, textarea, data, meta, boxKey) {
  if (!panelEl) return;
  const badgeLabel = data?.badge?.label || 'Great Start';
  const c = data?.coaching || {};
  const devNote = data?.devNote || '';
  const progressLabel = data?.progressLabel || '';

  const usedArr = usedStartersByBox.get(boxKey) || [];
  const alreadyInBox = starterAlreadyUsed(c.starter_suggestion, textarea?.value || '', []);

  panelEl.innerHTML = `
    <div class="hh-coach-panel-head">
      <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span class="hh-coach-badge">
          <i class="fa-solid fa-seedling" aria-hidden="true"></i>
          <span>${escHtml(badgeLabel)}</span>
        </span>
        ${progressLabel ? `<span class="hh-coach-progress-pill"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i> ${escHtml(progressLabel)}</span>` : ''}
      </div>
      <div class="hh-coach-head-tools">
        <button type="button" class="hh-coach-mini-btn hh-coach-speak-btn" aria-pressed="false">
          <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Hear Coaching</span>
        </button>
        <button type="button" class="hh-coach-mini-btn hh-coach-hide-btn" aria-label="Hide coaching feedback">
          <span>Hide</span>
        </button>
      </div>
    </div>
    <div class="hh-coach-grid" role="status" aria-live="polite">
      <div class="hh-coach-card hh-coach-card--nailed">
        <div class="hh-coach-card-title">
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i> What You Nailed
        </div>
        <div>${escHtml(c.what_you_nailed)}</div>
      </div>
      <div class="hh-coach-card hh-coach-card--upgrade">
        <div class="hh-coach-card-title">
          <i class="fa-solid fa-arrow-trend-up" aria-hidden="true"></i> One Next-Step Upgrade
        </div>
        <div>${escHtml(c.one_next_upgrade)}</div>
        ${c.reading_clue ? `<div class="hh-coach-clue"><i class="fa-solid fa-book-open" aria-hidden="true"></i> ${escHtml(c.reading_clue)}</div>` : ''}
      </div>
      <div class="hh-coach-card hh-coach-card--starter">
        <div class="hh-coach-card-title">
          <i class="fa-solid fa-pen-nib" aria-hidden="true"></i> Try This Starter
        </div>
        <div class="hh-coach-starter-row">
          <span style="font-style:italic;flex:1 1 200px;">&ldquo;${escHtml(c.starter_suggestion)}&rdquo;</span>
          <button type="button" class="hh-coach-insert-btn" ${alreadyInBox ? 'disabled' : ''}>
            <i class="fa-solid ${alreadyInBox ? 'fa-check' : 'fa-plus'}" aria-hidden="true"></i> ${alreadyInBox ? 'Already in Box' : 'Add Starter to My Box'}
          </button>
        </div>
      </div>
    </div>
    ${
      c.spag_tip
        ? `<div class="hh-coach-spag-pill"><i class="fa-solid fa-spell-check" style="margin-top:2px;flex-shrink:0;" aria-hidden="true"></i><span><strong>Quick Literacy Tip:</strong> ${escHtml(c.spag_tip)}</span></div>`
        : ''
    }
    ${devNote ? `<div class="hh-coach-note">${escHtml(devNote)}</div>` : ''}
  `;
  panelEl.hidden = false;

  const speakBtn = panelEl.querySelector('.hh-coach-speak-btn');
  if (speakBtn) {
    speakBtn.addEventListener('click', () => speakCoachCard(speakBtn, c));
  }
  const hideBtn = panelEl.querySelector('.hh-coach-hide-btn');
  if (hideBtn) {
    hideBtn.addEventListener('click', () => {
      stopCoachSpeech(speakBtn);
      panelEl.hidden = true;
    });
  }
  const insertBtn = panelEl.querySelector('.hh-coach-insert-btn');
  if (insertBtn) {
    insertBtn.addEventListener('click', () => {
      if (insertBtn.disabled) return;
      appendStarterToTextarea(textarea, c.starter_suggestion);
      if (boxKey && c.starter_suggestion) {
        const nextUsed = [...usedArr, c.starter_suggestion].slice(-5);
        usedStartersByBox.set(boxKey, nextUsed);
      }
      insertBtn.disabled = true;
      insertBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Added to Box';
    });
  }
}

export function attachCoachControlsToBox({ actionsEl, panelEl, textarea, meta }) {
  if (typeof document === 'undefined' || !actionsEl || !panelEl || !textarea || !meta) return;
  ensureCoachLensStyles();

  const labelShort = meta.questionLabel || 'this question';
  const supportsDictation = Boolean(getSpeechRecognitionCtor());
  const hasExistingDictateBtn = Boolean(actionsEl.parentElement?.querySelector('.hh-laptop-dictate-btn'));
  const showCoachDictate = supportsDictation && !hasExistingDictateBtn;
  actionsEl.classList.add('hh-coach-actions');
  actionsEl.innerHTML = `
    ${
      showCoachDictate
        ? `<button type="button" class="hh-coach-btn hh-coach-btn-dictate" aria-pressed="false" aria-label="Speak your answer for ${escHtml(labelShort)}">
      <i class="fa-solid fa-microphone" aria-hidden="true"></i>
      <span>Speak Answer</span>
    </button>`
        : ''
    }
    <button type="button" class="hh-coach-btn hh-coach-btn-starter" aria-label="Give me a starter for ${escHtml(labelShort)}">
      <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
      <span>Give Me a Starter</span>
    </button>
    <button type="button" class="hh-coach-btn hh-coach-btn-check" aria-label="Check my draft for ${escHtml(labelShort)}">
      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
      <span>Check My Draft</span>
    </button>
  `;

  let dictateStatusEl = null;
  if (showCoachDictate) {
    dictateStatusEl = document.createElement('div');
    dictateStatusEl.className = 'hh-coach-dictate-status';
    dictateStatusEl.setAttribute('role', 'status');
    dictateStatusEl.setAttribute('aria-live', 'polite');
    dictateStatusEl.hidden = true;
    panelEl.insertAdjacentElement('beforebegin', dictateStatusEl);
  }

  const dictateBtn = actionsEl.querySelector('.hh-coach-btn-dictate');
  const starterBtn = actionsEl.querySelector('.hh-coach-btn-starter');
  const checkBtn = actionsEl.querySelector('.hh-coach-btn-check');
  const boxKey = `${meta.unitId}::${meta.lessonId}::${meta.questionId}`;

  if (dictateBtn) {
    dictateBtn.addEventListener('click', () => {
      toggleDictationForBox(dictateBtn, dictateStatusEl, textarea);
    });
  }

  starterBtn.addEventListener('click', async () => {
    const used = usedStartersByBox.get(boxKey) || [];
    const starter = await getLocalStarter(meta, textarea.value || '', used);
    usedStartersByBox.set(boxKey, [...used, starter].slice(-5));
    renderCoachPanelContent(
      panelEl,
      textarea,
      {
        badge: { id: 'great_start', label: 'Writing Starter' },
        coaching: {
          what_you_nailed: 'Opening the writing box is half the battle — use the sentence frame below to get your next idea down smoothly.',
          one_next_upgrade: 'Drop in the starter below, then finish the sentence using one name, date, or detail from this lesson.',
          starter_suggestion: starter,
          reading_clue: meta.stageNum ? `Check Stage ${meta.stageNum} above for your key details.` : '',
        },
      },
      meta,
      boxKey,
    );
  });

  checkBtn.addEventListener('click', async () => {
    if (checkBtn.getAttribute('aria-disabled') === 'true') return;
    stopActiveDictation();
    const draft = String(textarea.value || '').trim();
    const words = countWords(draft);

    if (words < 4) {
      const used = usedStartersByBox.get(boxKey) || [];
      const starter = await getLocalStarter(meta, draft, used);
      renderCoachPanelContent(
        panelEl,
        textarea,
        {
          badge: { id: 'great_start', label: 'Ready to Start' },
          coaching: {
            what_you_nailed: 'Your answer box is open and ready whenever you are.',
            one_next_upgrade: 'Type or speak at least one short sentence first (4+ words), then tap Check My Draft again for personal coaching.',
            starter_suggestion: starter,
            reading_clue: meta.stageNum ? `Look at Stage ${meta.stageNum} for one clue to include.` : '',
          },
        },
        meta,
        boxKey,
      );
      return;
    }

    const cacheKey = `${boxKey}::${draft}`;
    if (feedbackResultCache.has(cacheKey)) {
      renderCoachPanelContent(panelEl, textarea, feedbackResultCache.get(cacheKey), meta, boxKey);
      return;
    }

    if (sessionChecksUsed >= SESSION_SOFT_CAP) {
      const used = usedStartersByBox.get(boxKey) || [];
      const starter = await getLocalStarter(meta, draft, used);
      renderCoachPanelContent(
        panelEl,
        textarea,
        {
          badge: { id: 'strong_evidence', label: 'Great Effort Today' },
          coaching: {
            what_you_nailed: `You have already completed ${SESSION_SOFT_CAP} coach checks in this session — brilliant perseverance.`,
            one_next_upgrade: 'Compare your draft against the Reveal Answer drawer or ask your teacher to read your finished paragraph.',
            starter_suggestion: starter,
            reading_clue: '',
          },
        },
        meta,
        boxKey,
      );
      return;
    }

    const lastTs = boxLastCheckTs.get(boxKey) || 0;
    const remainingMs = COOLDOWN_MS - (Date.now() - lastTs);
    if (remainingMs > 0) {
      const secs = Math.ceil(remainingMs / 1000);
      const cachedLast = Array.from(feedbackResultCache.entries())
        .reverse()
        .find(([k]) => k.startsWith(`${boxKey}::`));
      if (cachedLast) {
        renderCoachPanelContent(
          panelEl,
          textarea,
          { ...cachedLast[1], devNote: `Add a few edits first — ready for another live check in ${secs}s.` },
          meta,
          boxKey,
        );
      }
      return;
    }

    checkBtn.setAttribute('aria-disabled', 'true');
    const origHtml = checkBtn.innerHTML;
    checkBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Checking...</span>';

    try {
      const payload = await buildCoachRequestPayload(meta, draft);
      const prevHist = boxHistory.get(boxKey);
      const prevStarters = usedStartersByBox.get(boxKey) || [];
      payload.previousStarters = prevStarters.slice(-5);
      if (prevHist) {
        payload.previousCheck = {
          checkCount: prevHist.checkCount,
          lastMove: prevHist.lastMove,
          lastUpgrade: prevHist.lastUpgrade,
          lastWordCount: prevHist.lastWordCount,
        };
      }

      const res = await fetch(resolveCoachEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.ok && json?.coaching) {
        sessionChecksUsed += 1;
        boxLastCheckTs.set(boxKey, Date.now());
        const nextCheckCount = (prevHist?.checkCount || 0) + 1;
        if (json.coaching.starter_suggestion) {
          usedStartersByBox.set(boxKey, [...prevStarters, json.coaching.starter_suggestion].slice(-5));
        }
        boxHistory.set(boxKey, {
          checkCount: nextCheckCount,
          lastMove: json.meta?.move || '',
          lastUpgrade: json.coaching.one_next_upgrade || '',
          lastWordCount: words,
        });
        const enriched = {
          ...json,
          progressLabel: nextCheckCount >= 2 ? `Draft ${nextCheckCount} • Growing Stronger` : '',
        };
        feedbackResultCache.set(cacheKey, enriched);
        renderCoachPanelContent(panelEl, textarea, enriched, meta, boxKey);
      } else {
        const starter = await getLocalStarter(meta, draft, prevStarters);
        const isNotConfigured = res.status === 404 || res.status === 503 || json?.code === 'COACH_NOT_CONFIGURED';
        renderCoachPanelContent(
          panelEl,
          textarea,
          {
            badge: { id: 'great_start', label: 'Self-Check Guide' },
            coaching: {
              what_you_nailed: `You have written ${words} words directly tackling this question — keep going!`,
              one_next_upgrade:
                json?.error && !isNotConfigured
                  ? json.error
                  : 'Re-read your draft and check you have included one specific name or date from the lesson plus a "because" explanation.',
              starter_suggestion: starter,
              reading_clue: meta.stageNum ? `Check Stage ${meta.stageNum} to double-check one key fact.` : '',
            },
            devNote: isNotConfigured
              ? 'Offline starter mode active (Live AI Coach connects automatically once GEMINI_API_KEY is configured on Cloudflare).'
              : '',
          },
          meta,
          boxKey,
        );
      }
    } catch (_) {
      const prevStarters = usedStartersByBox.get(boxKey) || [];
      const starter = await getLocalStarter(meta, draft, prevStarters);
      renderCoachPanelContent(
        panelEl,
        textarea,
        {
          badge: { id: 'great_start', label: 'Offline Self-Check' },
          coaching: {
            what_you_nailed: `You have drafted ${words} words — your work is safely saved on this device.`,
            one_next_upgrade: 'Check that your answer names one historical fact and explains why it mattered.',
            starter_suggestion: starter,
            reading_clue: '',
          },
          devNote: 'Could not reach the coaching endpoint right now — local starter shown instead.',
        },
        meta,
        boxKey,
      );
    } finally {
      checkBtn.removeAttribute('aria-disabled');
      checkBtn.innerHTML = origHtml;
    }
  });
}

export function resetLessonCoachSession() {
  stopCoachSpeech(activeSpeakButton);
  stopActiveDictation();
}

export async function runOptionalAiCoachCheck({ meta, draft, panelEl, aiBtnEl } = {}) {
  if (!panelEl || !meta) return { ok: false, silentOffline: true };
  const cleanDraft = String(draft || '').trim();
  if (countWords(cleanDraft) < 4) return { ok: false, reason: 'too_short' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, silentOffline: true };
  }

  const boxKey = `${meta.unitId}::${meta.lessonId}::${meta.questionId}`;
  const cacheKey = `${boxKey}::${cleanDraft}`;
  if (feedbackResultCache.has(cacheKey)) {
    renderCoachPanelContent(panelEl, null, feedbackResultCache.get(cacheKey), meta, boxKey);
    return { ok: true, cached: true };
  }
  if (sessionChecksUsed >= SESSION_SOFT_CAP) {
    return { ok: false, reason: 'cap_reached', silentOffline: true };
  }
  const lastTs = boxLastCheckTs.get(boxKey) || 0;
  if (COOLDOWN_MS - (Date.now() - lastTs) > 0) {
    return { ok: false, reason: 'cooldown' };
  }

  if (aiBtnEl) aiBtnEl.disabled = true;
  try {
    const payload = await buildCoachRequestPayload(meta, cleanDraft);
    const res = await fetch(resolveCoachEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.ok && json?.coaching) {
      sessionChecksUsed += 1;
      boxLastCheckTs.set(boxKey, Date.now());
      feedbackResultCache.set(cacheKey, json);
      renderCoachPanelContent(panelEl, null, json, meta, boxKey);
      return { ok: true };
    }
    return { ok: false, silentOffline: true };
  } catch (_) {
    return { ok: false, silentOffline: true };
  } finally {
    if (aiBtnEl) aiBtnEl.disabled = false;
  }
}
