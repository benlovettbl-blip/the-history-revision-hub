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

const stageAnswersCache = new Map();
const feedbackResultCache = new Map();
const boxLastCheckTs = new Map();

const SESSION_SOFT_CAP = 15;
const COOLDOWN_MS = 15_000;
let sessionChecksUsed = 0;
let activeSpeakButton = null;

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

function escHtml(str) {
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

function resolveCoachEndpoint() {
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

async function fetchStageAnswersForUnit(unitId) {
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

function resolveStageAnswersEntry(bank, lessonId, lessonIndex, stageNum) {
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

function findMatchingExamQuestion(meta) {
  const lesson = meta?.lesson;
  if (!lesson) return null;
  const qTextNorm = stripHtml(meta.questionText || '').toLowerCase();

  const candidates = [];
  if (Array.isArray(lesson.exam_practice)) {
    candidates.push(...lesson.exam_practice);
  } else if (Array.isArray(lesson.exam_practice?.questions)) {
    candidates.push(...lesson.exam_practice.questions);
  } else if (lesson.exam_practice && typeof lesson.exam_practice === 'object') {
    candidates.push(lesson.exam_practice);
  }
  if (Array.isArray(lesson.tasks)) candidates.push(...lesson.tasks);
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

export async function getLocalStarter(meta) {
  const lesson = meta?.lesson || {};
  const isCheck = meta?.questionType === 'check';
  const stageNum = Number(meta?.stageNum) || 1;

  if (isCheck) {
    const bank = await fetchStageAnswersForUnit(meta.unitId);
    const saEntry = resolveStageAnswersEntry(bank, meta.lessonId, Number(meta.lessonNum || 1) - 1, stageNum);
    if (saEntry?.stems?.[0]?.stem) {
      const cleaned = cleanStarterFromStem(saEntry.stems[0].stem);
      if (cleaned) return cleaned;
    }
    const wbStage = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages[stageNum - 1] : null;
    if (wbStage?.words?.length) {
      const firstTerm = wbStage.words[0]?.term || wbStage.words[0];
      if (firstTerm) return `This happened because ${stripHtml(firstTerm)}...`;
    }
    return 'From the reading, one key reason was...';
  }

  const matched = findMatchingExamQuestion(meta);
  const starters =
    matched?.scaffolding?.sentence_starters ||
    (typeof matched?.starter === 'string' ? [matched.starter] : null) ||
    matched?.sentence_stems ||
    matched?.stems;

  if (Array.isArray(starters) && starters.length > 0) {
    return stripHtml(starters[0]);
  }
  if (matched?.feature_1?.starter) {
    return stripHtml(matched.feature_1.starter);
  }

  const qLower = String(meta?.questionText || '').toLowerCase();
  if (/infer/.test(qLower)) return 'One thing I can infer from the source is... Details that tell me this are "..."';
  if (/useful/.test(qLower)) return 'Source B is useful for this enquiry because it shows "..."';
  if (/difference|differ/.test(qLower)) return 'The main difference between the two views is that Interpretation 1 emphasises...';
  if (/agree/.test(qLower)) return 'On the one hand, I agree with this view because...';
  return 'One key reason for this was... For example, ... Therefore, this meant that...';
}

async function buildCoachRequestPayload(meta, pupilAnswer) {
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
      .map((s) => `${s.title || ''}: ${s.content || s.text || s.extract || ''}`)
      .map(stripHtml)
      .join(' | ');
  }
  if (!sourceExtract && lesson.exam_practice?.stimulus && Array.isArray(lesson.exam_practice.stimulus)) {
    sourceExtract = lesson.exam_practice.stimulus
      .map((s) => stripHtml(typeof s === 'string' ? s : `${s.title || ''} ${s.content || ''}`))
      .join(' | ');
  }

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
    examinerTip: stripHtml(matched.examiner_tip || matched.exam_tip || ''),
    specPoints: lesson.teacher_notes?.curriculum_link ? [stripHtml(lesson.teacher_notes.curriculum_link)] : [],
    referenceExample: refExample,
  };
}

function stopCoachSpeech(btnEl) {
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

function speakCoachCard(btnEl, coaching) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const wasActive = activeSpeakButton === btnEl && window.speechSynthesis.speaking;
  stopCoachSpeech(btnEl);
  if (wasActive) return;

  const text = [
    coaching.what_you_nailed ? `What you nailed: ${coaching.what_you_nailed}` : '',
    coaching.one_next_upgrade ? `One next step: ${coaching.one_next_upgrade}` : '',
    coaching.starter_suggestion ? `Try this starter: ${coaching.starter_suggestion.replace(/\.{3}$/, '')}` : '',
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

function appendStarterToTextarea(textarea, starterText) {
  if (!textarea || !starterText) return;
  const cleanStarter = String(starterText).replace(/\.{3}\s*$/, '').trim();
  const current = String(textarea.value || '');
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
}

function ensureCoachLensStyles() {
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

    @media print {
      .hh-coach-actions,
      .hh-coach-panel {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(st);
}

function renderCoachPanelContent(panelEl, textarea, data, meta) {
  if (!panelEl) return;
  const badgeLabel = data?.badge?.label || 'Great Start';
  const c = data?.coaching || {};
  const devNote = data?.devNote || '';

  panelEl.innerHTML = `
    <div class="hh-coach-panel-head">
      <span class="hh-coach-badge">
        <i class="fa-solid fa-seedling" aria-hidden="true"></i>
        <span>${escHtml(badgeLabel)}</span>
      </span>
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
          <button type="button" class="hh-coach-insert-btn">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Add Starter to My Box
          </button>
        </div>
      </div>
    </div>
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
      appendStarterToTextarea(textarea, c.starter_suggestion);
    });
  }
}

export function attachCoachControlsToBox({ actionsEl, panelEl, textarea, meta }) {
  if (typeof document === 'undefined' || !actionsEl || !panelEl || !textarea || !meta) return;
  ensureCoachLensStyles();

  const labelShort = meta.questionLabel || 'this question';
  actionsEl.classList.add('hh-coach-actions');
  actionsEl.innerHTML = `
    <button type="button" class="hh-coach-btn hh-coach-btn-starter" aria-label="Give me a starter for ${escHtml(labelShort)}">
      <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
      <span>Give Me a Starter</span>
    </button>
    <button type="button" class="hh-coach-btn hh-coach-btn-check" aria-label="Check my draft for ${escHtml(labelShort)}">
      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
      <span>Check My Draft</span>
    </button>
  `;

  const starterBtn = actionsEl.querySelector('.hh-coach-btn-starter');
  const checkBtn = actionsEl.querySelector('.hh-coach-btn-check');
  const boxKey = `${meta.unitId}::${meta.lessonId}::${meta.questionId}`;

  starterBtn.addEventListener('click', async () => {
    const starter = await getLocalStarter(meta);
    renderCoachPanelContent(
      panelEl,
      textarea,
      {
        badge: { id: 'great_start', label: 'Writing Starter' },
        coaching: {
          what_you_nailed: 'Opening the writing box is half the battle — use the sentence frame below to get your first idea down smoothly.',
          one_next_upgrade: 'Drop in the starter below, then finish the sentence using one name, date, or event from this lesson.',
          starter_suggestion: starter,
          reading_clue: meta.stageNum ? `Check Stage ${meta.stageNum} above for your key details.` : '',
        },
      },
      meta,
    );
  });

  checkBtn.addEventListener('click', async () => {
    if (checkBtn.getAttribute('aria-disabled') === 'true') return;
    const draft = String(textarea.value || '').trim();
    const words = countWords(draft);

    if (words < 4) {
      const starter = await getLocalStarter(meta);
      renderCoachPanelContent(
        panelEl,
        textarea,
        {
          badge: { id: 'great_start', label: 'Ready to Start' },
          coaching: {
            what_you_nailed: 'Your answer box is open and ready whenever you are.',
            one_next_upgrade: 'Type at least one short sentence first (4+ words), then tap Check My Draft again for personal coaching.',
            starter_suggestion: starter,
            reading_clue: meta.stageNum ? `Look at Stage ${meta.stageNum} for one clue to include.` : '',
          },
        },
        meta,
      );
      return;
    }

    const cacheKey = `${boxKey}::${draft}`;
    if (feedbackResultCache.has(cacheKey)) {
      renderCoachPanelContent(panelEl, textarea, feedbackResultCache.get(cacheKey), meta);
      return;
    }

    if (sessionChecksUsed >= SESSION_SOFT_CAP) {
      const starter = await getLocalStarter(meta);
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
        );
      }
      return;
    }

    checkBtn.setAttribute('aria-disabled', 'true');
    const origHtml = checkBtn.innerHTML;
    checkBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> <span>Checking...</span>';

    try {
      const payload = await buildCoachRequestPayload(meta, draft);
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
        renderCoachPanelContent(panelEl, textarea, json, meta);
      } else {
        const starter = await getLocalStarter(meta);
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
        );
      }
    } catch (_) {
      const starter = await getLocalStarter(meta);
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
      );
    } finally {
      checkBtn.removeAttribute('aria-disabled');
      checkBtn.innerHTML = origHtml;
    }
  });
}

export function resetLessonCoachSession() {
  stopCoachSpeech(activeSpeakButton);
}
