/**
 * Lesson Finish & Arcade Launchbar + Teacher Plenary Projector
 *
 * Streamlined replacement for the legacy 6-tab Check & Consolidate Hub:
 * 1. ⚡ Quick 5 Check — Fast 5-question sampled retrieval wired directly to Spaced Repetition Weak Spots.
 * 2. 🕹️ Lesson Arcade Launchers — 1-click jump into Timeline Blitz, 60s Boss Sprint, or the Games Hub for this lesson.
 * 3. 🔥 Teacher Plenary Projector — Full-screen smartboard theatre mode (Hot Seat Taboo, 60s Standoff, Four Corners) surfaced cleanly in Teacher Mode.
 */

import { appStore } from './store.js';
import { getArenaStandoffPair } from './arena_standoff_registry.js';
import { getArenaCornersData } from './arena_corners_registry.js';
import { generateQuestionId, recordQuestionResult } from '../storage.js';
import { isStaffModeActive } from '../data/unit_resources_catalog.js';
import { renderConsolidateLabPillHTML } from '../interactive_labs/lab_registry.js';
import { isKs2ActiveContext } from '../utils/ks2_mode.js';
import { isVivaEnabledForSchool } from './school_config.js';
import { openHistoriansVivaModal } from './viva_studio.js';
import './confidence_calibration.css';
import {
  isCalibrationEnabled,
  setCalibrationEnabled,
  createCalibrationSession,
  renderCalibrationToggleHTML,
  renderConfidenceBarHTML,
  renderCalibrationFeedbackHTML,
  renderCalibrationMirrorHTML,
} from './confidence_calibration.js';

window.consolidateStations = window.consolidateStations || {};

const ARENA_STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'was', 'for', 'by', 'with',
  'that', 'this', 'as', 'at', 'from', 'it', 'on', 'which', 'be', 'are', 'were', 'been',
  'into', 'through', 'over', 'after', 'under', 'between', 'during', 'their', 'them',
  'his', 'her', 'its', 'they', 'he', 'she', 'who', 'whom', 'whose', 'where', 'when',
  'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will',
  'just', 'should', 'now', 'used', 'became', 'made', 'also', 'what', 'would', 'could',
  'have', 'having', 'had', 'does', 'did', 'doing', 'shall', 'might',
]);

function truncateAtWord(text, maxChars = 140) {
  if (!text) return '';
  const clean = String(text)
    .replace(/<[^>]+>/g, '')
    .replace(/\[\d+\.\d+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + '...';
}

function extractTabooWords(term, definition) {
  const termWords = new Set(
    (term || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean),
  );
  const forbidden = new Set();
  const words = (definition || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !ARENA_STOPWORDS.has(w) && !termWords.has(w));

  for (const w of words) {
    forbidden.add(w);
    if (forbidden.size >= 3) break;
  }

  const result = [...forbidden].slice(0, 3).map((w) => w.toUpperCase());
  const fallbacks = ['HISTORICAL', 'CONCEPT', 'EVIDENCE'];
  while (result.length < 3) {
    result.push(fallbacks[result.length]);
  }
  return result;
}

let arenaAudioCtx = null;
function playArenaSound(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!arenaAudioCtx && AudioCtx) arenaAudioCtx = new AudioCtx();
    if (!arenaAudioCtx) return;
    if (arenaAudioCtx.state === 'suspended') arenaAudioCtx.resume();
    const ctx = arenaAudioCtx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === 'buzzer') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.setValueAtTime(120, now + 0.15);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'ding') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'pass') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (e) {}
}

function normalizeQuestions(rawList, unitId, lessonTitle) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((q) => {
      let options = q.options ? [...q.options] : [];
      let correctIdx = -1;
      const rawAns = q.answer !== undefined ? q.answer : q.a;
      if (typeof rawAns === 'number') {
        correctIdx = rawAns;
      } else if (typeof rawAns === 'string') {
        correctIdx = options.findIndex(
          (opt) => opt.trim().toLowerCase() === rawAns.trim().toLowerCase(),
        );
        if (correctIdx === -1 && options.length === 0 && q.distractors) {
          options = [rawAns, ...q.distractors].sort(() => Math.random() - 0.5);
          correctIdx = options.indexOf(rawAns);
        }
      }
      const qText = q.question || q.q || '';
      const safeIdx = correctIdx >= 0 ? correctIdx : 0;
      const ansText = options[safeIdx] || (typeof rawAns === 'string' ? rawAns : '');
      return {
        id: generateQuestionId(unitId, lessonTitle, qText),
        q: qText,
        a: ansText,
        options,
        answer: safeIdx,
        source: lessonTitle,
        explanation: q.explanation || q.historian_explanation || '',
      };
    })
    .filter((q) => q.q && q.options.length >= 2);
}

function sampleQuickFive(allQuestions) {
  const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(5, shuffled.length));
}

function extractClassroomArenaData(lesson, currentIdx, lessonsList, unitId) {
  const cumulativeDeck = [];
  const todayDeck = [];

  lessonsList.slice(0, currentIdx + 1).forEach((l, lIdx) => {
    const isToday = lIdx === currentIdx;
    (l.vocab || []).forEach((v) => {
      const def = v.definition || v.def || '';
      const card = {
        term: v.term,
        tabooWords: extractTabooWords(v.term, def),
        definition: def,
        origin: isToday ? "Today's Lesson" : `Lesson ${lIdx + 1}: ${truncateAtWord(l.title || '', 28)}`,
        isToday,
      };
      cumulativeDeck.push(card);
      if (isToday) todayDeck.push(card);
    });
  });

  if (cumulativeDeck.length === 0) {
    [
      { term: 'Sovereignty', def: 'Supreme independent power and authority over a territory and its people.' },
      { term: 'Causation', def: 'The relationship between cause and consequence in historical events.' },
    ].forEach((t) => {
      const card = {
        term: t.term,
        tabooWords: extractTabooWords(t.term, t.def),
        definition: t.def,
        origin: "Today's Lesson",
        isToday: true,
      };
      cumulativeDeck.push(card);
      todayDeck.push(card);
    });
  }

  const cornersData = getArenaCornersData(unitId, lesson.id, lesson);
  const standoffPair = getArenaStandoffPair(unitId, lesson.id, lesson);

  return {
    cumulativeDeck,
    todayDeck,
    enquiry: cornersData.enquiry,
    cornerItems: cornersData.cornerItems,
    standoffPair,
  };
}

function clearAllArenaTimers(state) {
  if (!state || !state.arena) return;
  const a = state.arena;
  ['taboo', 'corners', 'standoff'].forEach((key) => {
    if (a[`${key}TimerInterval`]) {
      clearInterval(a[`${key}TimerInterval`]);
      a[`${key}TimerInterval`] = null;
    }
    a[`${key}TimerRunning`] = false;
  });
}

function closeProjectorPortal(state) {
  clearAllArenaTimers(state);
  if (state && state.arena) state.arena.isProjectorOpen = false;
  if (typeof document !== 'undefined') {
    document.getElementById('arena-projector-portal')?.remove();
  }
  if (typeof window !== 'undefined' && window._arenaEscKeyHandler) {
    window.removeEventListener('keydown', window._arenaEscKeyHandler);
    window._arenaEscKeyHandler = null;
  }
}

export function renderConsolidateStationHTML(lesson) {
  if (!lesson) return '';
  const rawQuiz = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [];
  const rawVocab = lesson.vocab || [];
  if (rawQuiz.length === 0 && rawVocab.length === 0) return '';

  const activeUnit = appStore?.state?.activeUnitData;
  const lessonsList = (activeUnit && (activeUnit.lessons || activeUnit.subtopics)) || [];
  const lessonIndex = lessonsList.findIndex((l) => l.id === lesson.id);
  const currentIdx = lessonIndex >= 0 ? lessonIndex : 0;
  const unitId =
    (activeUnit && activeUnit.id) ||
    appStore?.state?.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';

  const quickCount = Math.min(5, rawQuiz.length);
  const isTeacherOn = isStaffModeActive();
  const showVivaBtn =
    !isKs2ActiveContext(unitId, activeUnit) &&
    isVivaEnabledForSchool() &&
    activeUnit?.type !== 'trip';
  const isGcseLesson = Boolean(
    !isKs2ActiveContext(unitId, activeUnit) &&
      activeUnit?.type !== 'trip' &&
      (String(unitId).startsWith('aqa_') ||
        String(unitId).startsWith('ocr_') ||
        (Array.isArray(activeUnit?.mock_exams) && activeUnit.mock_exams.length > 0)),
  );

  let savedScoreBadge = '';
  try {
    const saved = localStorage.getItem('history_quiz_' + lesson.id);
    if (saved) {
      const s = JSON.parse(saved);
      savedScoreBadge = `<span class="station-score-pill" style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 9px;border-radius:999px;font-size:0.75rem;font-weight:800;"><i class="fa-solid fa-circle-check"></i> Last: ${s.score}/${s.total}</span>`;
    }
  } catch (e) {}

  const hasCloze = Boolean(
    lesson.vocab_cloze_text &&
      typeof lesson.vocab_cloze_text === 'string' &&
      lesson.vocab_cloze_text.includes('['),
  );
  let clozeDone = false;
  try {
    clozeDone = localStorage.getItem('history_cloze_' + lesson.id) === '1';
  } catch (e) {}

  return `
    <div class="phase-card no-print consolidate-station" id="consolidate-station-${lesson.id}" style="margin: 22px 0 26px 0; background: #ffffff; border: 2px solid #cbd5e1; border-radius: 14px; box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06); overflow: hidden;">
      <!-- High-Conversion Lesson Finish & Arcade Launchbar -->
      <div id="station-masthead-${lesson.id}" style="background-color: #0f172a; background-image: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 38px; height: 38px; border-radius: 10px; background: rgba(56, 189, 248, 0.16); border: 1.5px solid rgba(56, 189, 248, 0.45); display: flex; align-items: center; justify-content: center; font-size: 1.15rem; color: #38bdf8; flex-shrink: 0;">
            <i class="fa-solid fa-gamepad"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <h3 style="margin: 0; color: #ffffff; font-size: 1.08rem; font-family: 'Outfit', 'Playfair Display', sans-serif; font-weight: 800;">
                <span class="lp-lbl-desktop">Consolidate &amp; Lesson Arcade</span><span class="lp-lbl-mobile">Test Yourself</span>
              </h3>
              ${savedScoreBadge}
            </div>
            <p style="margin: 2px 0 0 0; color: #cbd5e1; font-size: 0.78rem;">
              Lock in this topic with a Quick ${quickCount} check, Gap Fill, or Revision Arcade.
            </p>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
          ${
            quickCount > 0
              ? `
            <button type="button" id="tab-btn-quiz-${lesson.id}" onclick="window.switchConsolidateTab('${lesson.id}', 'quiz', event)" style="padding: 7px 13px; border-radius: 8px; border: 1.5px solid #60a5fa; background: #2563eb; color: #ffffff; font-size: 0.82rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(37,99,235,0.35);">
              <i class="fa-solid fa-bolt" style="color:#fde047;"></i> <span id="quick5-btn-lbl-${lesson.id}">Quick ${quickCount} Check</span>
            </button>
          `
              : ''
          }

          ${
            hasCloze
              ? `
            <button type="button" id="tab-btn-cloze-${lesson.id}" onclick="window.switchConsolidateTab('${lesson.id}', 'cloze', event)" style="padding: 7px 13px; border-radius: 8px; border: 1.5px solid #38bdf8; background: rgba(14, 165, 233, 0.22); color: #e0f2fe; font-size: 0.82rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-puzzle-piece" style="color:#7dd3fc;"></i> <span id="cloze-btn-lbl-${lesson.id}">Gap Fill${clozeDone ? ' ✓' : ''}</span>
            </button>
          `
              : ''
          }

          ${renderConsolidateLabPillHTML(unitId, lesson.id)}

          <button type="button" onclick="window.launchUnitArcade && window.launchUnitArcade('${unitId}', ${currentIdx}, 'timeline')" style="padding: 7px 12px; border-radius: 8px; border: 1.5px solid #0284c7; background: rgba(2, 132, 199, 0.16); color: #7dd3fc; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
            <span>⏳</span> Timeline Blitz
          </button>

          <button type="button" onclick="window.launchUnitArcade && window.launchUnitArcade('${unitId}', ${currentIdx}, 'sprint')" style="padding: 7px 12px; border-radius: 8px; border: 1.5px solid #3b82f6; background: rgba(59, 130, 246, 0.16); color: #93c5fd; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
            <span>⚡</span> 60s Boss Sprint
          </button>

          <button type="button" onclick="window.launchUnitArcade && window.launchUnitArcade('${unitId}', ${currentIdx}, 'lobby')" style="padding: 7px 12px; border-radius: 8px; border: 1.5px solid #475569; background: #1e293b; color: #f8fafc; font-size: 0.8rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-gamepad" style="color:#38bdf8;"></i> Games Hub
          </button>

          ${
            isGcseLesson
              ? `
            <button type="button" onclick="window.hhOpenGcseGuidedRevision && window.hhOpenGcseGuidedRevision('${unitId}', { lessonIndex: ${currentIdx} })" style="padding: 7px 12px; border-radius: 8px; border: 1.5px solid #60a5fa; background: #1d4ed8; color: #ffffff; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-bolt" style="color:#fde047;"></i> 10m Revise Topic
            </button>
          `
              : ''
          }

          ${
            showVivaBtn
              ? `
            <button type="button" class="hh-quick-tip hh-consolidate-viva-btn" onclick="window.launchLessonViva && window.launchLessonViva('${lesson.id}')" style="padding: 7px 12px; border-radius: 8px; border: 1.5px solid #818cf8; background: rgba(79, 70, 229, 0.25); color: #e0e7ff; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" data-hh-tip="Talk through your essay in 90s → get a 1-page plan for next lesson (or type quietly).">
              <i class="fa-solid fa-microphone" style="color:#a5b4fc;"></i> 90s Viva Essay Prep
            </button>
          `
              : ''
          }

          <button type="button" class="teacher-only-plenary-btn" data-lesson-id="${lesson.id}" onclick="window.openTeacherPlenaryProjector('${lesson.id}')" style="display: ${isTeacherOn ? 'inline-flex' : 'none'}; padding: 7px 12px; border-radius: 8px; border: 1.5px solid #f97316; background: #ea580c; color: #ffffff; font-size: 0.8rem; font-weight: 800; cursor: pointer; align-items: center; gap: 6px;">
            <i class="fa-solid fa-tv"></i> Plenary Projector
          </button>
        </div>
      </div>

      <!-- Expandable Quick 5 Quiz Drawer -->
      <div id="station-body-${lesson.id}" style="display: none; padding: clamp(14px, 3vw, 24px); background: #ffffff;"></div>
    </div>
  `;
}

function escapeClozeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildLessonClozeState(lesson, currentIdx, lessonsList) {
  const raw = String(lesson?.vocab_cloze_text || '').trim();
  if (!raw || !raw.includes('[')) return null;

  const segments = [];
  const answers = [];
  let lastIdx = 0;
  let slotCounter = 0;
  const regex = /\[([^\]]+)\]/g;
  let m;
  while ((m = regex.exec(raw)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ type: 'text', value: raw.slice(lastIdx, m.index) });
    }
    const term = m[1].trim();
    segments.push({ type: 'slot', index: slotCounter, answer: term });
    answers.push(term);
    slotCounter++;
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < raw.length) {
    segments.push({ type: 'text', value: raw.slice(lastIdx) });
  }
  if (answers.length === 0) return null;

  // Dynamic +2 decoy tiles pulled at runtime from adjacent lesson(s) so editing vocab updates decoys automatically
  const excludedLower = new Set([
    ...answers.map((a) => a.toLowerCase()),
    ...(lesson?.vocab || []).map((v) => String(v?.term || v || '').trim().toLowerCase()),
  ]);
  const donorPool = [];
  const candidateLessonIndices =
    currentIdx > 0 ? [currentIdx - 1, currentIdx + 1, 0] : [currentIdx + 1, currentIdx + 2];
  candidateLessonIndices.forEach((idx) => {
    const donor = lessonsList?.[idx];
    if (donor && donor !== lesson && Array.isArray(donor.vocab)) {
      donor.vocab.forEach((v) => {
        const term = String(v?.term || v || '').trim();
        if (term && !excludedLower.has(term.toLowerCase())) {
          excludedLower.add(term.toLowerCase());
          donorPool.push(term);
        }
      });
    }
  });
  const decoys = donorPool.sort(() => Math.random() - 0.5).slice(0, 2);
  const chips = [...answers, ...decoys]
    .map((word, idx) => ({ id: idx, word, isDecoy: idx >= answers.length }))
    .sort(() => Math.random() - 0.5);

  let previouslyMastered = false;
  try {
    previouslyMastered = localStorage.getItem('history_cloze_' + lesson.id) === '1';
  } catch (e) {}

  return {
    segments,
    answers,
    decoysCount: decoys.length,
    chips,
    slots: new Array(answers.length).fill(null), // stores chip index in `chips`
    locked: new Array(answers.length).fill(false),
    activeSlot: 0,
    completed: false,
    previouslyMastered,
    feedbackMsg: '',
    feedbackTone: '',
  };
}

export function initConsolidateStation(lesson) {
  if (!lesson) return;
  if (typeof document !== 'undefined') {
    const hasWbViva = Boolean(
      document.querySelector('.wb-unified-station [onclick*="launchLessonViva"]'),
    );
    if (hasWbViva) {
      document
        .querySelectorAll(`#consolidate-station-${lesson.id} .hh-consolidate-viva-btn`)
        .forEach((btn) => btn.remove());
    }
  }
  const rawQuiz = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [];
  const activeUnit = appStore?.state?.activeUnitData;
  const lessonsList = (activeUnit && (activeUnit.lessons || activeUnit.subtopics)) || [];
  const lessonIndex = lessonsList.findIndex((l) => l.id === lesson.id);
  const currentIdx = lessonIndex >= 0 ? lessonIndex : 0;
  const unitId =
    (activeUnit && activeUnit.id) ||
    appStore?.state?.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    '';
  const isKs2 =
    unitId === 'ks2_ww2' ||
    String(unitId).toLowerCase().startsWith('ks2_') ||
    Boolean(activeUnit && (activeUnit.is_ks2 || activeUnit.stage === 'ks2' || activeUnit.keyStage === 'KS2')) ||
    Boolean(lesson && lesson.is_ks2);

  const allQuestions = normalizeQuestions(rawQuiz, unitId, lesson.title || `Lesson ${currentIdx + 1}`);
  const sampled = sampleQuickFive(allQuestions);

  window.consolidateStations[lesson.id] = {
    lessonId: lesson.id,
    unitId,
    lessonIndex: currentIdx,
    isKs2,
    isOpen: false,
    mode: 'quiz',
    allQuestions,
    questions: sampled,
    currentIndex: 0,
    score: 0,
    answered: false,
    pendingOption: null,
    selectedOption: null,
    lastOutcome: null,
    calSession: createCalibrationSession(isKs2),
    cloze: buildLessonClozeState(lesson, currentIdx, lessonsList),
    arena: {
      gameMode: 'taboo', // 'taboo' | 'standoff' | 'corners'
      isProjectorOpen: false,
      soundEnabled: true,
      tabooDeckType: isKs2 ? 'today' : 'cumulative',
      tabooIndex: 0,
      tabooRevealedDef: false,
      tabooScore: 0,
      tabooPasses: 0,
      tabooTeamMode: false,
      tabooActiveTeam: 'red',
      tabooTeamRedScore: 0,
      tabooTeamBlueScore: 0,
      tabooTimerSeconds: 60,
      tabooTimerRunning: false,
      tabooTimerInterval: null,
      cornersSelectedCorner: null,
      cornersTimerSeconds: 60,
      cornersTimerRunning: false,
      cornersTimerInterval: null,
      standoffTimerSeconds: 60,
      standoffTimerRunning: false,
      standoffTimerInterval: null,
      standoffPhase: 'roleA',
    },
    arenaData: extractClassroomArenaData(lesson, currentIdx, lessonsList, unitId),
  };
}

function renderStationClozeDrawer(state, bodyEl) {
  const c = state.cloze;
  if (!c) {
    bodyEl.innerHTML = '';
    return;
  }
  const isTeacherOn = isStaffModeActive();
  const total = c.answers.length;
  const filledCount = c.slots.filter((s) => s !== null).length;
  const allFilled = filledCount === total;
  const usedChipIndices = new Set(c.slots.filter((s) => s !== null));

  const paragraphHtml = c.segments
    .map((seg) => {
      if (seg.type === 'text') {
        return escapeClozeHtml(seg.value);
      }
      const idx = seg.index;
      const chipIdx = c.slots[idx];
      const word = chipIdx !== null && c.chips[chipIdx] ? c.chips[chipIdx].word : '';
      const isLocked = c.locked[idx];
      const isActive = !c.completed && !isLocked && c.activeSlot === idx;

      if (isLocked) {
        return `<span class="station-cloze-slot is-locked" style="display:inline-flex;align-items:center;gap:5px;padding:2px 11px;margin:2px 3px;border-radius:7px;border:1.5px solid #10b981;background:#ecfdf5;color:#065f46;font-weight:800;font-size:0.93rem;vertical-align:baseline;"><i class="fa-solid fa-check" style="font-size:0.75rem;color:#059669;"></i> ${escapeClozeHtml(word)}</span>`;
      }
      if (word) {
        return `<button type="button" onclick="window.selectStationClozeSlot('${state.lessonId}', ${idx})" title="Tap to remove '${escapeClozeHtml(word)}' and swap" style="display:inline-flex;align-items:center;gap:6px;padding:2px 11px;margin:2px 3px;border-radius:7px;border:1.5px solid #4f46e5;background:#eef2ff;color:#312e81;font-weight:800;font-size:0.93rem;cursor:pointer;vertical-align:baseline;font-family:inherit;">${escapeClozeHtml(word)} <span style="font-size:0.78rem;opacity:0.65;">&times;</span></button>`;
      }
      return `<button type="button" onclick="window.selectStationClozeSlot('${state.lessonId}', ${idx})" title="Slot ${idx + 1}: Tap a word tile below" style="display:inline-flex;align-items:center;justify-content:center;min-width:68px;padding:2px 12px;margin:2px 3px;border-radius:7px;border:${isActive ? '2px dashed #0284c7' : '1.5px dashed #94a3b8'};background:${isActive ? '#e0f2fe' : '#ffffff'};color:${isActive ? '#0369a1' : '#64748b'};font-weight:800;font-size:0.84rem;cursor:pointer;vertical-align:baseline;font-family:inherit;box-shadow:${isActive ? '0 0 0 3px rgba(2,132,199,0.14)' : 'none'};">[ ${idx + 1}${isActive ? ' ▾' : ''} ]</button>`;
    })
    .join('');

  const chipsHtml = c.chips
    .map((chip, chipIdx) => {
      const used = usedChipIndices.has(chipIdx);
      return `<button type="button" class="station-cloze-chip ${used ? 'is-used-ghost' : ''}" onclick="window.placeStationClozeChip('${state.lessonId}', ${chipIdx})" ${used || c.completed ? 'disabled' : ''} style="min-height:36px;padding:7px 14px;border-radius:999px;border:1.5px solid ${used ? '#cbd5e1' : '#93c5fd'};background:${used ? '#f1f5f9' : '#eff6ff'};color:${used ? '#94a3b8' : '#1e3a8a'};font-weight:700;font-size:0.88rem;cursor:${used || c.completed ? 'default' : 'pointer'};text-decoration:${used ? 'line-through' : 'none'};opacity:${used ? '0.28' : '1'};pointer-events:${used || c.completed ? 'none' : 'auto'};transition:opacity 0.14s ease,border-color 0.14s ease;font-family:inherit;">${escapeClozeHtml(chip.word)}</button>`;
    })
    .join('');

  bodyEl.innerHTML = `
    <div style="max-width: 880px; margin: 0 auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:0.8rem;font-weight:800;color:#0369a1;text-transform:uppercase;letter-spacing:0.04em;">
            <i class="fa-solid fa-puzzle-piece"></i> Gap Fill Summary
          </span>
          <span style="font-size:0.76rem;font-weight:700;padding:2px 9px;border-radius:999px;background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;">
            ${c.completed ? `✓ ${total}/${total} Mastered` : `Slots Filled: ${filledCount} / ${total}`}
          </span>
          ${
            c.decoysCount > 0 && !c.completed
              ? `<span style="font-size:0.74rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;">Includes ${c.decoysCount} Decoy Tile${c.decoysCount > 1 ? 's' : ''}</span>`
              : ''
          }
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${
            isTeacherOn && !c.completed
              ? `<button type="button" onclick="window.revealStationCloze('${state.lessonId}')" style="padding:4px 10px;border-radius:6px;border:1px solid #fed7aa;background:#fff7ed;color:#c2410c;font-size:0.78rem;font-weight:700;cursor:pointer;"><i class="fa-solid fa-eye"></i> Reveal Key</button>`
              : ''
          }
          <button type="button" onclick="window.resetStationCloze('${state.lessonId}')" style="padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;background:#ffffff;color:#475569;font-size:0.78rem;font-weight:700;cursor:pointer;">
            <i class="fa-solid fa-rotate-right"></i> Reset
          </button>
        </div>
      </div>

      <p style="margin:0 0 10px 0;font-size:0.86rem;color:#475569;">
        ${
          c.completed
            ? 'Every historical key term is locked accurately in context.'
            : 'Tap a word tile below to snap it into the highlighted slot (or tap any slot to jump/swap).'
        }
      </p>

      <div style="background:#f8fafc;border:1.5px solid ${c.completed ? '#86efac' : '#cbd5e1'};border-radius:10px;padding:15px 18px;font-size:0.98rem;line-height:2.05;color:#0f172a;margin-bottom:12px;">
        ${paragraphHtml}
      </div>

      ${
        c.feedbackMsg
          ? `<div style="margin-bottom:12px;padding:10px 14px;border-radius:8px;font-size:0.88rem;font-weight:700;border:1.5px solid ${
              c.feedbackTone === 'success' ? '#86efac' : '#fcd34d'
            };background:${c.feedbackTone === 'success' ? '#ecfdf5' : '#fffbeb'};color:${
              c.feedbackTone === 'success' ? '#065f46' : '#92400e'
            };">${c.feedbackMsg}</div>`
          : ''
      }

      ${
        !c.completed
          ? `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:10px;margin-bottom:12px;">
          ${chipsHtml}
        </div>
        <div style="display:flex;justify-content:flex-end;align-items:center;gap:10px;">
          <button type="button" onclick="window.checkStationCloze('${state.lessonId}')" ${!allFilled ? 'disabled' : ''} style="min-height:44px;padding:9px 20px;border-radius:8px;border:none;background:${allFilled ? '#059669' : '#cbd5e1'};color:${allFilled ? '#ffffff' : '#64748b'};font-size:0.9rem;font-weight:800;cursor:${allFilled ? 'pointer' : 'not-allowed'};display:inline-flex;align-items:center;gap:7px;">
            <i class="fa-solid fa-circle-check"></i> ${allFilled ? 'Check Gap Fill' : `Fill ${total - filledCount} More Slot${total - filledCount === 1 ? '' : 's'}`}
          </button>
        </div>
      `
          : `
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding-top:4px;">
          ${
            state.questions.length > 0
              ? `<button type="button" onclick="window.switchConsolidateTab('${state.lessonId}', 'quiz', event)" style="background:#2563eb;color:#ffffff;border:none;padding:9px 18px;border-radius:8px;font-weight:800;font-size:0.86rem;cursor:pointer;"><i class="fa-solid fa-bolt" style="color:#fde047;"></i> Try Quick ${state.questions.length} Check</button>`
              : ''
          }
          <button type="button" onclick="window.launchUnitArcade && window.launchUnitArcade('${state.unitId}', ${state.lessonIndex}, 'timeline')" style="background:#0f172a;color:#7dd3fc;border:1.5px solid #0284c7;padding:9px 18px;border-radius:8px;font-weight:800;font-size:0.86rem;cursor:pointer;">
            ⏳ Play Timeline Blitz
          </button>
        </div>
      `
      }
    </div>
  `;
}

function renderQuickQuizDrawer(lessonId) {
  const state = window.consolidateStations[lessonId];
  const bodyEl = document.getElementById(`station-body-${lessonId}`);
  const lblEl = document.getElementById(`quick5-btn-lbl-${lessonId}`);
  const clozeLblEl = document.getElementById(`cloze-btn-lbl-${lessonId}`);
  if (!state || !bodyEl) return;

  const quizOpen = state.isOpen && state.mode === 'quiz';
  const clozeOpen = state.isOpen && state.mode === 'cloze';
  bodyEl.style.display = state.isOpen ? 'block' : 'none';
  if (lblEl) {
    lblEl.textContent = quizOpen
      ? 'Close Quick Check'
      : `Quick ${state.questions.length} Check`;
  }
  if (clozeLblEl) {
    const doneMark = state.cloze && (state.cloze.completed || state.cloze.previouslyMastered) ? ' ✓' : '';
    clozeLblEl.textContent = clozeOpen ? 'Close Gap Fill' : `Gap Fill${doneMark}`;
  }
  if (!state.isOpen) return;

  if (state.mode === 'cloze') {
    renderStationClozeDrawer(state, bodyEl);
    return;
  }

  if (state.currentIndex >= state.questions.length) {
    const total = state.questions.length;
    const pct = total > 0 ? Math.round((state.score / total) * 100) : 0;
    try {
      localStorage.setItem(
        'history_quiz_' + state.lessonId,
        JSON.stringify({ score: state.score, total, pct, date: Date.now() }),
      );
    } catch (e) {}
    if (!state._xpAwarded && total >= 1 && typeof window !== 'undefined') {
      state._xpAwarded = true;
      window.hhRecordRetrievalXp?.({
        mode: 'quiz',
        accuracy: pct,
        score: state.score,
        total,
        requestedPts: pct >= 80 ? 20 : 15,
        unitId: state.unitId,
        lessonIndex: state.lessonIndex,
        alsoAwardLocalXp: true,
      });
    }

    const calSummary = state.calSession ? state.calSession.getSummary() : null;
    const trapPracticeItems = state.calSession ? state.calSession.getTrapPracticeItems() : [];
    const mirrorHtml = calSummary
      ? renderCalibrationMirrorHTML({
          summary: calSummary,
          isKs2: state.isKs2,
          compact: true,
          trapReplayOnclick:
            trapPracticeItems.length > 0
              ? `window.restartStationTrapDrill('${state.lessonId}')`
              : '',
        })
      : '';

    bodyEl.innerHTML = `
      <div style="max-width: 620px; margin: 0 auto; text-align: center; padding: 8px 0;">
        <div style="font-size: 2.5rem; margin-bottom: 6px;">${pct >= 80 ? '🏆' : '⚡'}</div>
        <h4 style="margin: 0 0 6px 0; font-size: 1.35rem; color: #0f172a; font-family: 'Playfair Display', Georgia, serif;">
          Quick Check Complete: ${state.score}/${total} (${pct}%)
        </h4>
        <p style="margin: 0 0 14px 0; color: #475569; font-size: 0.9rem;">
          ${
            pct === 100
              ? 'Flawless recall! Ready to test your speed in the Arcade?'
              : state.isKs2
                ? 'Any missed clues are saved in your Tricky Questions boost to try again later.'
                : 'Missed items have been logged to your Spaced Repetition Weak Spots.'
          }
        </p>
        ${mirrorHtml}
        <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 14px;">
          <button type="button" onclick="window.restartStationQuiz('${state.lessonId}')" style="background: #2563eb; color: #ffffff; border: none; padding: 9px 18px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; cursor: pointer;">
            <i class="fa-solid fa-shuffle"></i> Deal Fresh 5 Questions
          </button>
          <button type="button" onclick="window.launchUnitArcade && window.launchUnitArcade('${state.unitId}', ${state.lessonIndex}, 'sprint')" style="background: #0f172a; color: #93c5fd; border: 1.5px solid #3b82f6; padding: 9px 18px; border-radius: 8px; font-weight: 800; font-size: 0.88rem; cursor: pointer;">
            ⚡ Play 60s Boss Sprint
          </button>
        </div>
      </div>
    `;
    return;
  }

  const q = state.questions[state.currentIndex];
  const total = state.questions.length;
  const currentNum = state.currentIndex + 1;
  const letters = ['A', 'B', 'C', 'D'];
  const calEnabled = isCalibrationEnabled();

  bodyEl.innerHTML = `
    <div style="max-width: 800px; margin: 0 auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; font-size: 0.82rem; font-weight: 700; color: #64748b;">
        <span>⚡ QUICK CHECK &bull; Question ${currentNum} of ${total}</span>
        <div style="display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          ${renderCalibrationToggleHTML({
            enabled: calEnabled,
            isKs2: state.isKs2,
            compact: true,
            onclickAttr: `window.toggleStationCalibration('${state.lessonId}')`,
          })}
          <span style="color: #2563eb;">Score: ${state.score}/${total}</span>
        </div>
      </div>

      <h4 style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.18rem; color: #0f172a; margin: 0 0 16px 0; line-height: 1.45;">
        ${q.q}
      </h4>

      <div style="display: flex; flex-direction: column; gap: 9px; margin-bottom: 12px;">
        ${q.options
          .map((opt, idx) => {
            let btnStyle = 'background:#ffffff;border:1.5px solid #cbd5e1;color:#1e293b;';
            let extraCls = '';
            const isPending = !state.answered && calEnabled && state.pendingOption === idx;
            if (state.answered) {
              if (idx === q.answer) {
                btnStyle = 'background:#f0fdf4;border:2px solid #22c55e;color:#15803d;font-weight:700;';
              } else if (idx === state.selectedOption) {
                btnStyle = 'background:#fef2f2;border:2px solid #ef4444;color:#b91c1c;font-weight:700;';
              } else {
                btnStyle = 'background:#f8fafc;border:1px solid #e2e8f0;color:#94a3b8;opacity:0.65;';
              }
            } else if (isPending) {
              extraCls = 'hh-cal-option-pending';
              btnStyle = 'border:2px solid #4f46e5;';
            }
            return `
              <button type="button" class="${extraCls}" onclick="window.answerStationQuestion('${state.lessonId}', ${idx})" aria-pressed="${isPending ? 'true' : 'false'}" ${state.answered ? 'disabled' : ''} style="${btnStyle} text-align:left; padding:11px 14px; border-radius:9px; cursor:${state.answered ? 'default' : 'pointer'}; display:flex; align-items:center; gap:12px; font-size:0.93rem;">
                <span style="width:24px;height:24px;border-radius:6px;background:#f1f5f9;color:#334155;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:0.78rem;flex-shrink:0;">${letters[idx] || idx + 1}</span>
                <span>${opt}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        !state.answered && calEnabled
          ? `<div class="hh-cal-slot" style="margin-bottom: 12px;">
              ${renderConfidenceBarHTML({
                isKs2: state.isKs2,
                hasSelection: state.pendingOption !== null,
                compact: true,
                getButtonAttrs: (lvlId) =>
                  `onclick="window.confirmStationConfidence('${state.lessonId}', '${lvlId}')"`,
              })}
            </div>`
          : ''
      }

      ${
        state.answered
          ? state.lastOutcome && !state.lastOutcome.uncalibrated
            ? `
              <div style="margin-bottom: 12px;">
                ${renderCalibrationFeedbackHTML({
                  outcome: state.lastOutcome,
                  chosen: q.options[state.selectedOption] || '',
                  correctAnswer: q.a,
                  explanation: q.explanation || `Correct answer: ${q.a}`,
                  isKs2: state.isKs2,
                  compact: true,
                })}
                <div style="display:flex;justify-content:flex-end;margin-top:10px;">
                  <button type="button" onclick="window.nextStationQuestion('${state.lessonId}')" style="background:#2563eb;color:#ffffff;border:none;padding:9px 18px;border-radius:8px;font-weight:700;font-size:0.88rem;cursor:pointer;">
                    ${currentNum === total ? 'See Result' : 'Next'} <i class="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            `
            : `
              <div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid ${state.selectedOption === q.answer ? '#22c55e' : '#f59e0b'};border-radius:8px;padding:12px 15px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                <div style="flex:1;min-width:220px;font-size:0.88rem;color:#334155;line-height:1.45;">
                  <strong style="color:${state.selectedOption === q.answer ? '#15803d' : '#b45309'};">${state.selectedOption === q.answer ? '✅ Correct!' : '💡 Key Takeaway:'}</strong>
                  ${q.explanation || `Correct answer: ${q.a}`}
                </div>
                <button type="button" onclick="window.nextStationQuestion('${state.lessonId}')" style="background:#2563eb;color:#ffffff;border:none;padding:9px 18px;border-radius:8px;font-weight:700;font-size:0.88rem;cursor:pointer;">
                  ${currentNum === total ? 'See Result' : 'Next'} <i class="fa-solid fa-arrow-right"></i>
                </button>
              </div>
            `
          : ''
      }
    </div>
  `;
}

// =============================================================
// TEACHER PLENARY PROJECTOR PORTAL (TABOO / STANDOFF / CORNERS)
// =============================================================
function renderProjectorPortal(lessonId) {
  const state = window.consolidateStations[lessonId];
  if (!state || !state.arena.isProjectorOpen) return;

  const a = state.arena;
  const arenaData = state.arenaData;
  let portal = document.getElementById('arena-projector-portal');
  if (!portal) {
    portal = document.createElement('div');
    portal.id = 'arena-projector-portal';
    document.body.appendChild(portal);
  }

  if (window._arenaEscKeyHandler) {
    window.removeEventListener('keydown', window._arenaEscKeyHandler);
  }
  window._arenaEscKeyHandler = (e) => {
    if (e.key === 'Escape') window.closeTeacherPlenaryProjector(lessonId);
  };
  window.addEventListener('keydown', window._arenaEscKeyHandler);

  let stageHtml = '';
  if (a.gameMode === 'standoff') {
    stageHtml = renderProjectorStandoff(state, arenaData);
  } else if (a.gameMode === 'corners') {
    stageHtml = renderProjectorCorners(state, arenaData);
  } else {
    stageHtml = renderProjectorTaboo(state, arenaData);
  }

  portal.innerHTML = `
    <div style="position:fixed;inset:0;z-index:9999999;background:#0b1120;color:#f8fafc;overflow-y:auto;padding:24px 36px;font-family:'Inter',system-ui,sans-serif;">
      <div style="max-width:1100px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1.5px solid #1e293b;padding-bottom:14px;margin-bottom:20px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.switchArenaGame('${lessonId}', 'taboo')" style="padding:8px 14px;border-radius:8px;border:none;font-weight:800;font-size:0.85rem;cursor:pointer;background:${a.gameMode === 'taboo' ? '#2563eb' : '#1e293b'};color:#ffffff;">
              🔥 Hot Seat Taboo
            </button>
            <button type="button" onclick="window.switchArenaGame('${lessonId}', 'standoff')" style="padding:8px 14px;border-radius:8px;border:none;font-weight:800;font-size:0.85rem;cursor:pointer;background:${a.gameMode === 'standoff' ? '#2563eb' : '#1e293b'};color:#ffffff;">
              ⚔️ 60s Partner Standoff
            </button>
            <button type="button" onclick="window.switchArenaGame('${lessonId}', 'corners')" style="padding:8px 14px;border-radius:8px;border:none;font-weight:800;font-size:0.85rem;cursor:pointer;background:${a.gameMode === 'corners' ? '#2563eb' : '#1e293b'};color:#ffffff;">
              🏃 Four Corners Debate
            </button>
          </div>

          <div style="display:flex;align-items:center;gap:10px;">
            <button type="button" onclick="window.toggleArenaSound('${lessonId}')" style="padding:7px 12px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;font-weight:700;font-size:0.82rem;cursor:pointer;">
              <i class="fa-solid ${a.soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}"></i> ${a.soundEnabled ? 'Sound ON' : 'Muted'}
            </button>
            <button type="button" onclick="window.closeTeacherPlenaryProjector('${lessonId}')" style="padding:7px 14px;border-radius:8px;border:1px solid #ef4444;background:#dc2626;color:#ffffff;font-weight:800;font-size:0.82rem;cursor:pointer;">
              <i class="fa-solid fa-xmark"></i> Close Projector (ESC)
            </button>
          </div>
        </div>
        ${stageHtml}
      </div>
    </div>
  `;
}

function formatSec(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderProjectorTaboo(state, arenaData) {
  const a = state.arena;
  const isToday = a.tabooDeckType === 'today';
  const deck = isToday && arenaData.todayDeck.length > 0 ? arenaData.todayDeck : arenaData.cumulativeDeck;
  const card = deck[a.tabooIndex % deck.length];

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" onclick="window.switchArenaTabooDeck('${state.lessonId}', 'cumulative')" style="padding:6px 12px;border-radius:7px;border:1.5px solid ${!isToday ? '#38bdf8' : '#334155'};background:${!isToday ? '#1e3a8a' : 'transparent'};color:#f8fafc;font-weight:700;font-size:0.8rem;cursor:pointer;">
          ⭐ Cumulative Unit Terms (${arenaData.cumulativeDeck.length})
        </button>
        <button type="button" onclick="window.switchArenaTabooDeck('${state.lessonId}', 'today')" style="padding:6px 12px;border-radius:7px;border:1.5px solid ${isToday ? '#38bdf8' : '#334155'};background:${isToday ? '#1e3a8a' : 'transparent'};color:#f8fafc;font-weight:700;font-size:0.8rem;cursor:pointer;">
          📌 Today's Lesson (${arenaData.todayDeck.length})
        </button>
      </div>

      <div style="display:flex;align-items:center;gap:12px;">
        <span style="background:#1e293b;border:1px solid #f59e0b;color:#fde047;padding:5px 14px;border-radius:999px;font-weight:800;font-size:0.9rem;">
          🔥 Score: ${a.tabooScore}
        </span>
        <div style="display:flex;align-items:center;gap:8px;background:#1e293b;border:1.5px solid #334155;padding:5px 12px;border-radius:10px;">
          <span id="arena-timer-val-taboo-${state.lessonId}" style="font-family:monospace;font-size:1.35rem;font-weight:900;color:#f8fafc;">${formatSec(a.tabooTimerSeconds)}</span>
          <button type="button" id="arena-timer-start-taboo-${state.lessonId}" onclick="window.${a.tabooTimerRunning ? 'pauseArenaTimer' : 'startArenaTimer'}('${state.lessonId}', 'taboo', 60)" style="background:${a.tabooTimerRunning ? '#f59e0b' : '#10b981'};color:#fff;border:none;padding:5px 12px;border-radius:6px;font-weight:800;cursor:pointer;">
            ${a.tabooTimerRunning ? 'Pause' : 'Start 60s'}
          </button>
          <button type="button" onclick="window.resetArenaTimer('${state.lessonId}', 'taboo', 60)" style="background:transparent;color:#94a3b8;border:none;cursor:pointer;"><i class="fa-solid fa-rotate-right"></i></button>
        </div>
      </div>
    </div>

    <div style="background:#1e293b;border:2.5px solid #334155;border-radius:18px;padding:34px 24px;text-align:center;">
      <span style="background:#065f46;color:#a7f3d0;padding:4px 14px;border-radius:999px;font-size:0.8rem;font-weight:800;text-transform:uppercase;">${card.origin}</span>
      <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:clamp(2.2rem,5vw,3.6rem);color:#38bdf8;margin:14px 0 22px 0;">${card.term}</h2>

      <div style="background:#450a0a;border:2px dashed #ef4444;border-radius:14px;padding:18px;max-width:680px;margin:0 auto 24px auto;">
        <div style="font-size:0.8rem;font-weight:800;color:#fca5a5;margin-bottom:10px;"><i class="fa-solid fa-ban"></i> FORBIDDEN TABOO WORDS:</div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          ${card.tabooWords.map((w) => `<span style="background:#18181b;border:2px solid #ef4444;color:#f87171;font-weight:900;font-size:1.3rem;padding:6px 18px;border-radius:8px;">${w}</span>`).join('')}
        </div>
      </div>

      <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
        <button type="button" onclick="window.nextArenaTabooCard('${state.lessonId}', false, true)" style="background:#78350f;border:1.5px solid #f59e0b;color:#fef3c7;font-weight:800;font-size:1rem;padding:12px 22px;border-radius:10px;cursor:pointer;">
          <i class="fa-solid fa-forward-step"></i> Pass Card
        </button>
        <button type="button" onclick="window.nextArenaTabooCard('${state.lessonId}', true, false)" style="background:#10b981;border:none;color:#ffffff;font-weight:900;font-size:1.05rem;padding:12px 28px;border-radius:10px;cursor:pointer;">
          <i class="fa-solid fa-check"></i> Got It! (+1 Point)
        </button>
      </div>
    </div>
  `;
}

function renderProjectorStandoff(state, arenaData) {
  const a = state.arena;
  const pair = arenaData.standoffPair;
  if (!pair) return `<div style="text-align:center;padding:40px;color:#94a3b8;">No standoff pair available.</div>`;
  const isRoleA = a.standoffPhase === 'roleA';

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#1e293b;border:1.5px solid #334155;border-radius:14px;padding:16px 20px;margin-bottom:18px;">
      <div>
        <div id="standoff-phase-badge-${state.lessonId}">
          <span style="background:${isRoleA ? '#2563eb' : '#dc2626'};color:#fff;padding:4px 14px;border-radius:999px;font-weight:800;font-size:0.85rem;">
            ${isRoleA ? '🛡️ PHASE 1: Partner A (First 30s)' : '⚔️ PHASE 2: Partner B (Second 30s)'}
          </span>
        </div>
        <h3 style="margin:8px 0 0 0;font-size:1.25rem;color:#ffffff;">${pair.prompt || arenaData.enquiry}</h3>
      </div>
      <div style="display:flex;align-items:center;gap:8px;background:#0f172a;border:1.5px solid #334155;padding:6px 14px;border-radius:10px;">
        <span id="arena-timer-val-standoff-${state.lessonId}" style="font-family:monospace;font-size:1.5rem;font-weight:900;color:#f8fafc;">${formatSec(a.standoffTimerSeconds)}</span>
        <button type="button" id="arena-timer-start-standoff-${state.lessonId}" onclick="window.${a.standoffTimerRunning ? 'pauseArenaTimer' : 'startArenaTimer'}('${state.lessonId}', 'standoff', 60)" style="background:${a.standoffTimerRunning ? '#f59e0b' : '#10b981'};color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:800;cursor:pointer;">
          ${a.standoffTimerRunning ? 'Pause' : 'Start 60s Duel'}
        </button>
        <button type="button" onclick="window.resetArenaTimer('${state.lessonId}', 'standoff', 60)" style="background:transparent;color:#94a3b8;border:none;cursor:pointer;"><i class="fa-solid fa-rotate-right"></i></button>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;">
      <div id="standoff-card-a-${state.lessonId}" style="background:#1e293b;border:2.5px solid ${isRoleA ? '#2563eb' : '#334155'};border-radius:16px;padding:22px;opacity:${isRoleA ? '1' : '0.72'};">
        <span style="background:#2563eb;color:#fff;padding:4px 10px;border-radius:6px;font-weight:800;font-size:0.8rem;">🛡️ PARTNER A: ${pair.roleA.name}</span>
        <p style="margin:12px 0;font-size:1rem;color:#e2e8f0;line-height:1.5;"><strong>Objective:</strong> ${pair.roleA.objective}</p>
        <div style="background:#0f172a;border-left:4px solid #2563eb;padding:12px;border-radius:6px;color:#93c5fd;font-style:italic;">${pair.roleA.starter}</div>
      </div>

      <div id="standoff-card-b-${state.lessonId}" style="background:#1e293b;border:2.5px solid ${!isRoleA ? '#dc2626' : '#334155'};border-radius:16px;padding:22px;opacity:${!isRoleA ? '1' : '0.72'};">
        <span style="background:#dc2626;color:#fff;padding:4px 10px;border-radius:6px;font-weight:800;font-size:0.8rem;">⚔️ PARTNER B: ${pair.roleB.name}</span>
        <p style="margin:12px 0;font-size:1rem;color:#e2e8f0;line-height:1.5;"><strong>Objective:</strong> ${pair.roleB.objective}</p>
        <div style="background:#0f172a;border-left:4px solid #dc2626;padding:12px;border-radius:6px;color:#fca5a5;font-style:italic;">${pair.roleB.starter}</div>
      </div>
    </div>
  `;
}

function renderProjectorCorners(state, arenaData) {
  const a = state.arena;
  const corners = arenaData.cornerItems || [];
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#1e293b;border:1.5px solid #334155;border-radius:14px;padding:16px 20px;margin-bottom:18px;">
      <div>
        <div style="font-size:0.76rem;font-weight:800;color:#38bdf8;text-transform:uppercase;">FOUR CORNERS ENQUIRY DEBATE</div>
        <h3 style="margin:4px 0 0 0;font-size:1.3rem;color:#ffffff;">&ldquo;${arenaData.enquiry}&rdquo;</h3>
      </div>
      <div style="display:flex;align-items:center;gap:8px;background:#0f172a;border:1.5px solid #334155;padding:6px 14px;border-radius:10px;">
        <span id="arena-timer-val-corners-${state.lessonId}" style="font-family:monospace;font-size:1.5rem;font-weight:900;color:#f8fafc;">${formatSec(a.cornersTimerSeconds)}</span>
        <button type="button" id="arena-timer-start-corners-${state.lessonId}" onclick="window.${a.cornersTimerRunning ? 'pauseArenaTimer' : 'startArenaTimer'}('${state.lessonId}', 'corners', 60)" style="background:${a.cornersTimerRunning ? '#f59e0b' : '#10b981'};color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:800;cursor:pointer;">
          ${a.cornersTimerRunning ? 'Pause' : 'Start 60s'}
        </button>
        <button type="button" onclick="window.resetArenaTimer('${state.lessonId}', 'corners', 60)" style="background:transparent;color:#94a3b8;border:none;cursor:pointer;"><i class="fa-solid fa-rotate-right"></i></button>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 440px),1fr));gap:16px;">
      ${corners
        .map((c, idx) => {
          const sel = a.cornersSelectedCorner === idx;
          return `
            <div onclick="window.selectArenaCorner('${state.lessonId}', ${idx})" style="background:#1e293b;border:2px solid ${sel ? '#f59e0b' : '#334155'};border-left:6px solid ${c.color};border-radius:14px;padding:18px;cursor:pointer;">
              <div style="font-size:0.76rem;font-weight:800;color:${c.color};text-transform:uppercase;margin-bottom:4px;">📍 ${c.corner} &bull; ${c.location}</div>
              <h4 style="margin:0 0 8px 0;font-size:1.2rem;color:#ffffff;">${c.title}</h4>
              <p style="margin:0;font-size:0.9rem;color:#cbd5e1;line-height:1.45;">${c.detail}</p>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

// =============================================================
// GLOBAL WINDOW HANDLERS (BACKWARDS-COMPATIBLE + NEW)
// =============================================================
window.toggleConsolidateStation = function (lessonId, evt) {
  if (evt?.stopPropagation) evt.stopPropagation();
  const state = window.consolidateStations[lessonId];
  if (!state) return;
  state.isOpen = !state.isOpen;
  renderQuickQuizDrawer(lessonId);
};

window.switchConsolidateTab = function (lessonId, newMode, evt) {
  if (evt?.stopPropagation) evt.stopPropagation();
  const state = window.consolidateStations[lessonId];
  if (!state) return;
  if (newMode === 'arena') {
    window.openTeacherPlenaryProjector(lessonId);
    return;
  }
  const targetMode = newMode === 'cloze' ? 'cloze' : 'quiz';
  if (state.isOpen && state.mode === targetMode) {
    state.isOpen = false;
  } else {
    state.mode = targetMode;
    state.isOpen = true;
  }
  renderQuickQuizDrawer(lessonId);
};

window.selectStationClozeSlot = function (lessonId, slotIdx) {
  const state = window.consolidateStations?.[lessonId];
  const c = state?.cloze;
  if (!c || c.completed || c.locked[slotIdx]) return;
  if (c.slots[slotIdx] !== null) {
    c.slots[slotIdx] = null;
    c.feedbackMsg = '';
  }
  c.activeSlot = slotIdx;
  renderQuickQuizDrawer(lessonId);
};

window.placeStationClozeChip = function (lessonId, chipIdx) {
  const state = window.consolidateStations?.[lessonId];
  const c = state?.cloze;
  if (!c || c.completed || !c.chips[chipIdx]) return;
  if (c.slots.includes(chipIdx)) return;

  let target = c.activeSlot;
  if (target === null || target === undefined || c.locked[target] || c.slots[target] !== null) {
    target = c.slots.findIndex((s, i) => s === null && !c.locked[i]);
  }
  if (target === -1) return;

  c.slots[target] = chipIdx;
  c.feedbackMsg = '';
  if (state.arena?.soundEnabled) playArenaSound('tick');

  // Advance activeSlot to next empty unlocked slot
  let nextSlot = -1;
  for (let offset = 1; offset <= c.slots.length; offset++) {
    const cand = (target + offset) % c.slots.length;
    if (c.slots[cand] === null && !c.locked[cand]) {
      nextSlot = cand;
      break;
    }
  }
  c.activeSlot = nextSlot >= 0 ? nextSlot : target;
  renderQuickQuizDrawer(lessonId);
};

window.checkStationCloze = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  const c = state?.cloze;
  if (!c || c.completed) return;
  if (c.slots.some((s) => s === null)) return;

  let correctCount = 0;
  c.answers.forEach((expected, idx) => {
    const chipIdx = c.slots[idx];
    const placedWord = chipIdx !== null && c.chips[chipIdx] ? c.chips[chipIdx].word : '';
    if (placedWord.toLowerCase() === expected.toLowerCase()) {
      c.locked[idx] = true;
      correctCount++;
    } else {
      c.locked[idx] = false;
      c.slots[idx] = null;
    }
  });

  if (correctCount === c.answers.length) {
    c.completed = true;
    c.previouslyMastered = true;
    c.feedbackTone = 'success';
    c.feedbackMsg = `🏆 Summary Cloze Mastered! All ${c.answers.length} historical terms locked accurately in context.`;
    if (state.arena?.soundEnabled) playArenaSound('ding');
    try {
      localStorage.setItem('history_cloze_' + lessonId, '1');
    } catch (e) {}
    if (!c._xpAwarded && typeof window !== 'undefined') {
      c._xpAwarded = true;
      window.hhRecordRetrievalXp?.({
        mode: 'cloze',
        accuracy: 100,
        score: c.answers.length,
        total: c.answers.length,
        requestedPts: 20,
        unitId: state.unitId,
        lessonIndex: state.lessonIndex,
        alsoAwardLocalXp: true,
      });
    }
  } else {
    const remaining = c.answers.length - correctCount;
    c.activeSlot = c.slots.findIndex((s, i) => s === null && !c.locked[i]);
    c.feedbackTone = 'retry';
    c.feedbackMsg =
      correctCount > 0
        ? `✓ ${correctCount} of ${c.answers.length} correct and locked in green! Tap the right tiles below to fill the remaining ${remaining} slot${remaining === 1 ? '' : 's'}.`
        : `Not quite yet—read the sentence clues carefully and tap tiles into the ${remaining} slots.`;
    if (state.arena?.soundEnabled) playArenaSound('pass');
  }
  renderQuickQuizDrawer(lessonId);
};

window.resetStationCloze = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  const c = state?.cloze;
  if (!c) return;
  c.slots = new Array(c.answers.length).fill(null);
  c.locked = new Array(c.answers.length).fill(false);
  c.activeSlot = 0;
  c.completed = false;
  c._xpAwarded = false;
  c.feedbackMsg = '';
  c.chips = [...c.chips].sort(() => Math.random() - 0.5);
  renderQuickQuizDrawer(lessonId);
};

window.revealStationCloze = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  const c = state?.cloze;
  if (!c) return;
  const usedIds = new Set();
  c.answers.forEach((ans, idx) => {
    const matchIdx = c.chips.findIndex(
      (ch, cIdx) => !usedIds.has(cIdx) && ch.word.toLowerCase() === ans.toLowerCase(),
    );
    if (matchIdx >= 0) {
      usedIds.add(matchIdx);
      c.slots[idx] = matchIdx;
      c.locked[idx] = true;
    }
  });
  c.completed = true;
  c.feedbackTone = 'success';
  c.feedbackMsg = '👁️ Teacher Key Revealed: All historical terms placed in sequence.';
  renderQuickQuizDrawer(lessonId);
};

function finalizeStationAnswer(lessonId, optionIdx, confidence = null) {
  const state = window.consolidateStations[lessonId];
  if (!state || state.answered) return;
  const q = state.questions[state.currentIndex];
  state.answered = true;
  state.pendingOption = null;
  state.selectedOption = optionIdx;
  const isCorrect = optionIdx === q.answer;
  if (isCorrect) {
    state.score++;
  }
  state.lastOutcome = state.calSession
    ? state.calSession.record({
        id: q.id,
        unitId: state.unitId,
        q: q.q,
        a: q.a,
        options: q.options,
        source: q.source,
        explanation: q.explanation,
        chosen: q.options[optionIdx] || '',
        confidence,
        isCorrect,
      })
    : null;
  recordQuestionResult(q.id, isCorrect, q, state.unitId, { confidence });
  renderQuickQuizDrawer(lessonId);
}

window.toggleStationCalibration = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  if (!state || state.answered) return;
  const nextVal = !isCalibrationEnabled();
  setCalibrationEnabled(nextVal);
  if (!nextVal && state.pendingOption !== null) {
    finalizeStationAnswer(lessonId, state.pendingOption, null);
  } else {
    renderQuickQuizDrawer(lessonId);
  }
};

window.answerStationQuestion = function (lessonId, optionIdx) {
  const state = window.consolidateStations[lessonId];
  if (!state || state.answered) return;
  if (isCalibrationEnabled()) {
    state.pendingOption = optionIdx;
    renderQuickQuizDrawer(lessonId);
    return;
  }
  finalizeStationAnswer(lessonId, optionIdx, null);
};

window.confirmStationConfidence = function (lessonId, confidence) {
  const state = window.consolidateStations[lessonId];
  if (!state || state.answered || state.pendingOption === null) return;
  finalizeStationAnswer(lessonId, state.pendingOption, confidence);
};

window.nextStationQuestion = function (lessonId) {
  const state = window.consolidateStations[lessonId];
  if (!state) return;
  state.currentIndex++;
  state.answered = false;
  state.pendingOption = null;
  state.selectedOption = null;
  state.lastOutcome = null;
  renderQuickQuizDrawer(lessonId);
};

window.restartStationQuiz = function (lessonId) {
  const state = window.consolidateStations[lessonId];
  if (!state) return;
  state.isOpen = true;
  state.questions = sampleQuickFive(state.allQuestions);
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  state.pendingOption = null;
  state.selectedOption = null;
  state.lastOutcome = null;
  state.calSession = createCalibrationSession(state.isKs2);
  state._xpAwarded = false;
  renderQuickQuizDrawer(lessonId);
};

window.restartStationTrapDrill = function (lessonId) {
  const state = window.consolidateStations[lessonId];
  if (!state || !state.calSession) return;
  const items = state.calSession.getTrapPracticeItems();
  if (!items || items.length === 0) return;
  const normalized = items.map((item) => {
    const opts = Array.isArray(item.options) && item.options.length >= 2 ? [...item.options] : [item.a];
    const ansIdx = opts.findIndex((o) => String(o).trim() === String(item.a).trim());
    return {
      ...item,
      options: opts,
      answer: ansIdx >= 0 ? ansIdx : 0,
    };
  });
  state.isOpen = true;
  state.questions = normalized;
  state.currentIndex = 0;
  state.score = 0;
  state.answered = false;
  state.pendingOption = null;
  state.selectedOption = null;
  state.lastOutcome = null;
  state.calSession = createCalibrationSession(state.isKs2);
  state._xpAwarded = false;
  renderQuickQuizDrawer(lessonId);
};

window.openTeacherPlenaryProjector = function (lessonId) {
  const targetId =
    lessonId ||
    Object.keys(window.consolidateStations || {})[0];
  const state = window.consolidateStations?.[targetId];
  if (!state) return;
  state.arena.isProjectorOpen = true;
  renderProjectorPortal(targetId);
};

window.closeTeacherPlenaryProjector = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  closeProjectorPortal(state);
};

window.switchArenaGame = function (lessonId, gameMode) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  clearAllArenaTimers(state);
  state.arena.gameMode = gameMode;
  renderProjectorPortal(lessonId);
};

window.toggleArenaSound = function (lessonId) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  state.arena.soundEnabled = !state.arena.soundEnabled;
  renderProjectorPortal(lessonId);
};

window.switchArenaTabooDeck = function (lessonId, deckType) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  state.arena.tabooDeckType = deckType;
  state.arena.tabooIndex = 0;
  renderProjectorPortal(lessonId);
};

window.nextArenaTabooCard = function (lessonId, isCorrect, isPass = false) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  if (isCorrect) {
    state.arena.tabooScore++;
    if (state.arena.soundEnabled) playArenaSound('ding');
  } else if (isPass) {
    state.arena.tabooPasses++;
    if (state.arena.soundEnabled) playArenaSound('pass');
  }
  state.arena.tabooIndex++;
  renderProjectorPortal(lessonId);
};

window.selectArenaCorner = function (lessonId, idx) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  state.arena.cornersSelectedCorner =
    state.arena.cornersSelectedCorner === idx ? null : idx;
  renderProjectorPortal(lessonId);
};

window.startArenaTimer = function (lessonId, gameKey, defaultSeconds = 60) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  const a = state.arena;
  if (a[`${gameKey}TimerRunning`]) return;
  if (a[`${gameKey}TimerSeconds`] <= 0) {
    a[`${gameKey}TimerSeconds`] = defaultSeconds;
    if (gameKey === 'standoff') a.standoffPhase = 'roleA';
  }
  a[`${gameKey}TimerRunning`] = true;
  renderProjectorPortal(lessonId);

  a[`${gameKey}TimerInterval`] = setInterval(() => {
    if (a[`${gameKey}TimerSeconds`] > 0) {
      a[`${gameKey}TimerSeconds`]--;
      if (a.soundEnabled && a[`${gameKey}TimerSeconds`] <= 5 && a[`${gameKey}TimerSeconds`] > 0) {
        playArenaSound('tick');
      }
      if (gameKey === 'standoff' && a[`${gameKey}TimerSeconds`] <= 30 && a.standoffPhase === 'roleA') {
        a.standoffPhase = 'roleB';
        if (a.soundEnabled) playArenaSound('ding');
      }
      if (a[`${gameKey}TimerSeconds`] === 0) {
        clearInterval(a[`${gameKey}TimerInterval`]);
        a[`${gameKey}TimerInterval`] = null;
        a[`${gameKey}TimerRunning`] = false;
        if (a.soundEnabled) playArenaSound('buzzer');
      }
      renderProjectorPortal(lessonId);
    }
  }, 1000);
};

window.pauseArenaTimer = function (lessonId, gameKey) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  const a = state.arena;
  if (a[`${gameKey}TimerInterval`]) {
    clearInterval(a[`${gameKey}TimerInterval`]);
    a[`${gameKey}TimerInterval`] = null;
  }
  a[`${gameKey}TimerRunning`] = false;
  renderProjectorPortal(lessonId);
};

window.resetArenaTimer = function (lessonId, gameKey, defaultSeconds = 60) {
  const state = window.consolidateStations?.[lessonId];
  if (!state) return;
  const a = state.arena;
  if (a[`${gameKey}TimerInterval`]) {
    clearInterval(a[`${gameKey}TimerInterval`]);
    a[`${gameKey}TimerInterval`] = null;
  }
  a[`${gameKey}TimerRunning`] = false;
  a[`${gameKey}TimerSeconds`] = defaultSeconds;
  if (gameKey === 'standoff') a.standoffPhase = 'roleA';
  renderProjectorPortal(lessonId);
};

window.launchLessonViva = function (lessonId) {
  const activeUnit = appStore?.state?.activeUnitData;
  if (!activeUnit) return;
  const lessonsList = activeUnit.lessons || activeUnit.subtopics || [];
  const idx = lessonsList.findIndex((l) => l && l.id === lessonId);
  const lesson = idx >= 0 ? lessonsList[idx] : lessonsList[0];
  const unitId = activeUnit.id || appStore?.state?.selectedUnitId || window.currentUnitId || '';
  if (!lesson || !unitId) return;
  openHistoriansVivaModal({
    unitId,
    unitData: activeUnit,
    lesson,
    lessonIndex: idx >= 0 ? idx : 0,
  });
};

window.refreshConsolidateTeacherMode = function (isActive) {
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.teacher-only-plenary-btn').forEach((btn) => {
      btn.style.display = isActive ? 'inline-flex' : 'none';
    });
  }
  if (!window.consolidateStations) return;
  Object.keys(window.consolidateStations).forEach((lessonId) => {
    const state = window.consolidateStations[lessonId];
    if (state && state.isOpen) {
      renderQuickQuizDrawer(lessonId);
    }
  });
};
