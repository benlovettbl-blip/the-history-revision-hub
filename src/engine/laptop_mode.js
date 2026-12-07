/**
 * src/engine/laptop_mode.js
 *
 * SEND / Access-Arrangement "Laptop Mode"
 * - 100% client-side, zero-backend, 100% GDPR-safe (localStorage only).
 * - Invisible by default so pen-and-paper pupils see zero extra clutter.
 * - Global top-bar toggle (#btn-laptop-mode in #header-accessibility-bar) reveals
 *   auto-open, auto-growing inline typing boxes beneath every narrative Check Question
 *   and exam task, plus an "Export My Work" drawer (This Lesson / Today / Whole Unit)
 *   and a live top-bar "Export (N)" jump pill.
 * - Exports: Print to Stick in Book, Copy Cleanly, Download Word (.doc),
 *   plus Portable JSON Backup & Restore (with quiet 5-lesson backup nudge).
 */

import './writing_workspace.css';
import { attachCoachControlsToBox, resetLessonCoachSession } from './coach_lens.js';
import { closeSmartPaperLensIfOpen, initSmartPaperLensForLesson } from './smart_paper_lens.js';
import { createWritingWorkspaceController } from './writing_workspace.js';
import { isKs2ActiveContext } from '../utils/ks2_mode.js';

const MODE_STORAGE_KEY = 'hh_laptop_mode_enabled';
const WORK_STORAGE_KEY = 'hh_laptop_work_v1';
const SCHEMAS_STORAGE_KEY = 'hh_laptop_lesson_schemas_v1';
const META_STORAGE_KEY = 'hh_laptop_pupil_meta_v1';
const LAST_BACKUP_KEY = 'hh_laptop_last_backup_at_v1';
const BACKUP_NUDGE_DISMISSED_KEY = 'hh_laptop_backup_nudge_dismissed_v1';
const PRECISION_DICTATE_KEY = 'hh_laptop_precision_dictate_v1';

const BACKUP_NUDGE_LESSON_THRESHOLD = 5;
const BACKUP_NUDGE_DAYS = 14;

let activeContext = null;
let headerWired = false;
let activeDictationSession = null;
let escListenerWired = false;
let workspaceCtrl = null;

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function countWords(text) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function formatTimeHHMM(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (_) {
    return '';
  }
}

function getLocalDateKey(isoOrDate = new Date()) {
  try {
    const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch (_) {
    return '';
  }
}

function slugifyFile(str) {
  return (
    String(str || 'work')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'work'
  );
}

function autoResizeTextarea(ta) {
  if (!ta) return;
  ta.style.height = 'auto';
  const minH = ta.dataset.minHeight ? Number(ta.dataset.minHeight) : 84;
  ta.style.height = `${Math.max(minH, ta.scrollHeight + 2)}px`;
}

export function isLaptopModeEnabled() {
  try {
    return localStorage.getItem(MODE_STORAGE_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

function syncHeaderControls() {
  if (typeof document === 'undefined') return;
  const enabled = isLaptopModeEnabled();
  document.body.classList.toggle('hh-laptop-mode-active', enabled);

  const btn = document.getElementById('btn-laptop-mode');
  if (btn) {
    btn.classList.toggle('active', enabled);
    btn.classList.toggle('is-active', enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    const lbl = document.getElementById('laptop-mode-label');
    if (lbl) lbl.textContent = enabled ? 'Typing Mode: ON' : 'Typing Mode';
  }

  const activePill = document.getElementById('btn-typing-mode-active-pill');
  if (activePill) {
    activePill.style.display = enabled ? 'inline-flex' : 'none';
  }
  if (typeof window !== 'undefined' && typeof window.syncDisplayAccessBadge === 'function') {
    window.syncDisplayAccessBadge();
  }

  let jumpBtn = document.getElementById('btn-laptop-export-jump');
  const drawerExists = Boolean(document.getElementById('hh-laptop-export-drawer'));
  const wave2Active =
    document.body.classList.contains('hh-wave2-workspace-ready') ||
    Boolean(document.getElementById('hh-bar-typing-pill'));
  if (!jumpBtn && enabled && drawerExists && !wave2Active) {
    jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.id = 'btn-laptop-export-jump';
    jumpBtn.className = 'hh-laptop-floating-export no-print';
    jumpBtn.title = 'Jump straight to Export My Work (Print, Copy, Word .doc & Backup)';
    jumpBtn.setAttribute('aria-label', 'Jump to Export My Work');
    jumpBtn.innerHTML = `<i class="fa-solid fa-file-export"></i> <span id="laptop-export-jump-label">Export (0)</span>`;
    jumpBtn.addEventListener('click', () => {
      const drawer = document.getElementById('hh-laptop-export-drawer');
      if (!drawer) return;
      drawer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      drawer.classList.remove('hh-laptop-pulse');
      void drawer.offsetWidth;
      drawer.classList.add('hh-laptop-pulse');
    });
    document.body.appendChild(jumpBtn);
  }
  if (jumpBtn) {
    jumpBtn.style.display = enabled && drawerExists && !wave2Active ? 'inline-flex' : 'none';
    const jumpLbl = document.getElementById('laptop-export-jump-label');
    if (jumpLbl && enabled && drawerExists && !wave2Active) {
      const items = getExportItemsForScope('lesson');
      const reqItems = items.filter((i) => i.required !== false);
      const answeredReq = reqItems.filter((i) => i.answerText && i.answerText.trim()).length;
      const totalReq = reqItems.length;
      jumpLbl.textContent =
        totalReq > 0 ? `Export Work (${answeredReq}/${totalReq})` : `Export Work (${items.length})`;
    }
  }
}

export function setLaptopModeEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(MODE_STORAGE_KEY, next ? 'true' : 'false');
  } catch (_) {}
  syncHeaderControls();
  if (next) {
    document.querySelectorAll('textarea.hh-laptop-textarea').forEach((ta) => autoResizeTextarea(ta));
    workspaceCtrl?.syncTriggerPills?.();
    updateExportDrawerSummary();
  } else {
    workspaceCtrl?.closeDock?.();
  }
  return next;
}

export function initGlobalLaptopModeHeader() {
  if (typeof document === 'undefined') return;
  ensureLaptopModeStyles();

  const btn = document.getElementById('btn-laptop-mode');
  const activePill = document.getElementById('btn-typing-mode-active-pill');
  const jumpBtn = document.getElementById('btn-laptop-export-jump');

  if (!headerWired) {
    if (btn) {
      btn.addEventListener('click', () => {
        setLaptopModeEnabled(!isLaptopModeEnabled());
      });
    }
    if (activePill) {
      activePill.addEventListener('click', () => {
        setLaptopModeEnabled(false);
      });
    }
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        const drawer = document.getElementById('hh-laptop-export-drawer');
        if (!drawer) return;
        drawer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        drawer.classList.remove('hh-laptop-pulse');
        void drawer.offsetWidth;
        drawer.classList.add('hh-laptop-pulse');
      });
    }
    if (btn || jumpBtn) {
      headerWired = true;
    }
  }

  syncHeaderControls();
}

export function getLaptopWorkStore() {
  try {
    const raw = localStorage.getItem(WORK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function writeLaptopWorkStore(store) {
  try {
    localStorage.setItem(WORK_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch (_) {
    return false;
  }
}

function getPupilMeta() {
  try {
    // GDPR belt-and-braces: keep pupil name/class in sessionStorage only so it auto-wipes
    // when the browser closes (safe even on shared school trolley laptops).
    const raw = sessionStorage.getItem(META_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      name: String(parsed?.name || ''),
      className: String(parsed?.className || ''),
    };
  } catch (_) {
    return { name: '', className: '' };
  }
}

function savePupilMeta(meta) {
  try {
    const cleanName = String(meta?.name || '').trim();
    const cleanClass = String(meta?.className || '').trim();
    if (!cleanName && !cleanClass) {
      sessionStorage.removeItem(META_STORAGE_KEY);
    } else {
      sessionStorage.setItem(
        META_STORAGE_KEY,
        JSON.stringify({ name: cleanName, className: cleanClass }),
      );
    }
    // Scrub any legacy persistent localStorage copy from earlier versions
    try {
      localStorage.removeItem(META_STORAGE_KEY);
    } catch (_) {}
  } catch (_) {}
}

export function buildRecordKey(unitId, lessonId, questionId) {
  return `${unitId || 'unit'}::${lessonId || 'lesson'}::${questionId || 'q'}`;
}

export function saveLaptopWorkRecord(record) {
  const store = getLaptopWorkStore();
  const key = buildRecordKey(record.unitId, record.lessonId, record.questionId);
  const trimmed = String(record.answerText || '').trim();
  const trimmedPupil =
    typeof record.pupilText === 'string' ? record.pupilText.trim() : trimmed;
  const trimmedPrefix = String(record.lockedPrefix || '').trim();
  const nowIso = new Date().toISOString();

  if (!trimmed && !trimmedPupil && !trimmedPrefix) {
    if (store[key]) {
      delete store[key];
      writeLaptopWorkStore(store);
    }
    return null;
  }

  const savedObj = {
    unitId: String(record.unitId || ''),
    unitTitle: String(record.unitTitle || ''),
    lessonNum: Number(record.lessonNum) || 1,
    lessonId: String(record.lessonId || ''),
    lessonTitle: String(record.lessonTitle || ''),
    questionId: String(record.questionId || ''),
    questionType: record.questionType === 'exam' ? 'exam' : 'check',
    questionLabel: String(record.questionLabel || ''),
    questionText: String(record.questionText || ''),
    answerText: trimmed ? String(record.answerText || '') : '',
    pupilText:
      typeof record.pupilText === 'string'
        ? record.pupilText
        : String(record.answerText || ''),
    lockedPrefix: trimmedPrefix ? `${trimmedPrefix} ` : '',
    insertedKeywords: Array.isArray(record.insertedKeywords) ? record.insertedKeywords : [],
    tierUsed: Number(record.tierUsed) || 0,
    originalWordCount:
      typeof record.originalWordCount === 'number'
        ? record.originalWordCount
        : countWords(trimmedPupil),
    readinessStatus: String(record.readinessStatus || ''),
    updatedAt: nowIso,
  };
  store[key] = savedObj;
  writeLaptopWorkStore(store);
  return savedObj;
}

function getLessonSchemasStore() {
  try {
    const raw = localStorage.getItem(SCHEMAS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveLessonSchema(ctx, questions) {
  if (!ctx?.unitId || !ctx?.lessonId || !Array.isArray(questions)) return;
  try {
    const schemas = getLessonSchemasStore();
    const sKey = `${ctx.unitId}::${ctx.lessonId}`;
    schemas[sKey] = {
      unitId: ctx.unitId,
      unitTitle: ctx.unitTitle || ctx.unitId,
      lessonNum: Number(ctx.lessonNum) || 1,
      lessonId: String(ctx.lessonId),
      lessonTitle: ctx.lessonTitle || `Lesson ${ctx.lessonNum || 1}`,
      updatedAt: new Date().toISOString(),
      questions: questions.map((q) => ({
        questionId: q.questionId,
        questionType: q.questionType === 'exam' ? 'exam' : 'check',
        questionLabel: q.questionLabel,
        questionText: q.questionText,
        required: q.required !== false,
      })),
    };
    localStorage.setItem(SCHEMAS_STORAGE_KEY, JSON.stringify(schemas));
  } catch (_) {}
}

function buildQuestionDeepLink(item) {
  const origin =
    typeof window !== 'undefined' &&
    window.location?.origin &&
    /^https?:\/\//i.test(window.location.origin)
      ? window.location.origin
      : 'https://historyrevisionhub.co.uk';
  const params = new URLSearchParams();
  if (item.unitId) params.set('unit', item.unitId);
  params.set('view', 'lessons');
  if (item.lessonNum) params.set('lesson', String(item.lessonNum));
  params.set('laptop', '1');
  if (item.questionId) params.set('q', item.questionId);
  return `${origin}/?${params.toString()}`;
}

function buildLessonExportItems(lessonSchema, savedByKey) {
  const items = [];
  const seenKeys = new Set();

  if (lessonSchema && Array.isArray(lessonSchema.questions)) {
    lessonSchema.questions.forEach((q, idx) => {
      const key = buildRecordKey(lessonSchema.unitId, lessonSchema.lessonId, q.questionId);
      const saved = savedByKey.get(key);
      const hasAnswer = Boolean(saved && saved.answerText && saved.answerText.trim());
      const hasStarterOnly = Boolean(!hasAnswer && saved && saved.lockedPrefix && saved.lockedPrefix.trim());
      // Always export required questions (Stages 1-5 + Green Workbook tasks), even if blank!
      // Optional Blue Extra Practice questions are exported ONLY if the pupil actually typed an answer.
      if (q.required === false && !hasAnswer && !hasStarterOnly) return;
      seenKeys.add(key);
      items.push({
        unitId: lessonSchema.unitId,
        unitTitle: lessonSchema.unitTitle,
        lessonNum: lessonSchema.lessonNum,
        lessonId: lessonSchema.lessonId,
        lessonTitle: lessonSchema.lessonTitle,
        questionId: q.questionId,
        questionType: q.questionType === 'exam' ? 'exam' : 'check',
        questionLabel: q.questionLabel,
        questionText: q.questionText,
        required: q.required !== false,
        answerText: hasAnswer ? saved.answerText : '',
        lockedPrefix: saved?.lockedPrefix || '',
        originalWordCount: saved?.originalWordCount,
        readinessStatus: saved?.readinessStatus || '',
        updatedAt: saved?.updatedAt || '',
        orderIdx: idx,
      });
    });
  }

  // Also preserve any previously saved records for this lesson that aren't in the schema
  savedByKey.forEach((rec, key) => {
    if (seenKeys.has(key)) return;
    if (
      lessonSchema &&
      rec.unitId === lessonSchema.unitId &&
      String(rec.lessonId) === String(lessonSchema.lessonId)
    ) {
      items.push({
        ...rec,
        required: true,
        orderIdx: 999,
      });
    }
  });

  return items;
}

function getExportItemsForScope(scope = 'lesson') {
  const store = getLaptopWorkStore();
  const schemas = getLessonSchemasStore();
  const ctx = activeContext || {};
  const todayKey = getLocalDateKey(new Date());

  const savedByKey = new Map();
  Object.entries(store).forEach(([k, r]) => {
    if (
      r &&
      ((typeof r.answerText === 'string' && r.answerText.trim()) ||
        (typeof r.lockedPrefix === 'string' && r.lockedPrefix.trim()))
    ) {
      savedByKey.set(k, r);
    }
  });

  if (scope === 'lesson') {
    if (!ctx.unitId || !ctx.lessonId) return getRecordsForScope('lesson');
    const curSchema = {
      unitId: ctx.unitId,
      unitTitle: ctx.unitTitle || ctx.unitId,
      lessonNum: ctx.lessonNum || 1,
      lessonId: String(ctx.lessonId),
      lessonTitle: ctx.lessonTitle || `Lesson ${ctx.lessonNum || 1}`,
      questions: Array.isArray(ctx.questions) ? ctx.questions : [],
    };
    return buildLessonExportItems(curSchema, savedByKey);
  }

  // For 'today' or 'unit', collect all touched lessons in that scope and expand each to its full required question list
  const lessonMap = new Map();
  const addLesson = (unitId, lessonId, fallbackMeta) => {
    const lKey = `${unitId}::${lessonId}`;
    if (lessonMap.has(lKey)) return;
    const savedSchema = schemas[lKey];
    if (savedSchema) {
      lessonMap.set(lKey, savedSchema);
    } else if (ctx.unitId === unitId && String(ctx.lessonId) === String(lessonId)) {
      lessonMap.set(lKey, {
        unitId: ctx.unitId,
        unitTitle: ctx.unitTitle || ctx.unitId,
        lessonNum: ctx.lessonNum || 1,
        lessonId: String(ctx.lessonId),
        lessonTitle: ctx.lessonTitle || `Lesson ${ctx.lessonNum || 1}`,
        questions: Array.isArray(ctx.questions) ? ctx.questions : [],
      });
    } else if (fallbackMeta) {
      lessonMap.set(lKey, {
        unitId: fallbackMeta.unitId,
        unitTitle: fallbackMeta.unitTitle || fallbackMeta.unitId,
        lessonNum: fallbackMeta.lessonNum || 1,
        lessonId: String(fallbackMeta.lessonId),
        lessonTitle: fallbackMeta.lessonTitle || `Lesson ${fallbackMeta.lessonNum || 1}`,
        questions: [],
      });
    }
  };

  savedByKey.forEach((r) => {
    if (scope === 'today' && getLocalDateKey(r.updatedAt) === todayKey) {
      addLesson(r.unitId, r.lessonId, r);
    } else if (scope === 'unit' && r.unitId === ctx.unitId) {
      addLesson(r.unitId, r.lessonId, r);
    }
  });

  // Always include the currently open lesson in 'unit' (and in 'today' if schemas updated today)
  if (ctx.unitId && ctx.lessonId) {
    if (scope === 'unit') {
      addLesson(ctx.unitId, ctx.lessonId, ctx);
    } else if (scope === 'today' && lessonMap.size === 0) {
      addLesson(ctx.unitId, ctx.lessonId, ctx);
    }
  }

  const orderedLessons = Array.from(lessonMap.values()).sort((a, b) => {
    if (a.unitId !== b.unitId) return String(a.unitId).localeCompare(String(b.unitId));
    return (a.lessonNum || 0) - (b.lessonNum || 0);
  });

  const out = [];
  orderedLessons.forEach((lSchema) => {
    out.push(...buildLessonExportItems(lSchema, savedByKey));
  });
  return out;
}

function getRecordsForScope(scope = 'lesson') {
  const store = getLaptopWorkStore();
  const all = Object.values(store).filter(
    (r) => r && typeof r.answerText === 'string' && r.answerText.trim().length > 0,
  );
  const ctx = activeContext || {};
  const todayKey = getLocalDateKey(new Date());

  let filtered = all;
  if (scope === 'lesson') {
    filtered = all.filter(
      (r) => r.unitId === ctx.unitId && String(r.lessonId) === String(ctx.lessonId),
    );
  } else if (scope === 'today') {
    filtered = all.filter((r) => getLocalDateKey(r.updatedAt) === todayKey);
  } else if (scope === 'unit') {
    filtered = all.filter((r) => r.unitId === ctx.unitId);
  }

  return filtered.sort((a, b) => {
    if (a.unitId !== b.unitId) return String(a.unitId).localeCompare(String(b.unitId));
    if ((a.lessonNum || 0) !== (b.lessonNum || 0)) return (a.lessonNum || 0) - (b.lessonNum || 0);
    if (a.questionType !== b.questionType) return a.questionType === 'check' ? -1 : 1;
    return String(a.questionId).localeCompare(String(b.questionId), undefined, { numeric: true });
  });
}

function getDistinctSavedLessonCount() {
  const store = getLaptopWorkStore();
  const keys = new Set();
  Object.values(store).forEach((r) => {
    if (r && typeof r.answerText === 'string' && r.answerText.trim()) {
      keys.add(`${r.unitId || 'u'}::${r.lessonId || 'l'}`);
    }
  });
  return keys.size;
}

function shouldShowBackupNudge() {
  const lessonCount = getDistinctSavedLessonCount();
  if (lessonCount < BACKUP_NUDGE_LESSON_THRESHOLD) return { show: false, lessonCount };
  try {
    const dismissedAt = Date.parse(localStorage.getItem(BACKUP_NUDGE_DISMISSED_KEY) || '') || 0;
    const lastBackupAt = Date.parse(localStorage.getItem(LAST_BACKUP_KEY) || '') || 0;
    const cutoff = Date.now() - BACKUP_NUDGE_DAYS * 24 * 60 * 60 * 1000;
    if (lastBackupAt > cutoff || dismissedAt > cutoff) {
      return { show: false, lessonCount };
    }
  } catch (_) {}
  return { show: true, lessonCount };
}

function groupRecordsByLesson(records) {
  const groups = new Map();
  records.forEach((r) => {
    const gKey = `${r.unitId}::${r.lessonId}`;
    if (!groups.has(gKey)) {
      groups.set(gKey, {
        unitId: r.unitId,
        unitTitle: r.unitTitle || r.unitId,
        lessonNum: r.lessonNum || 1,
        lessonTitle: r.lessonTitle || `Lesson ${r.lessonNum || 1}`,
        items: [],
      });
    }
    groups.get(gKey).items.push(r);
  });
  return Array.from(groups.values());
}

function getScopeTitle(scope) {
  const ctx = activeContext || {};
  if (scope === 'today') {
    return `Today's Work (${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })})`;
  }
  if (scope === 'unit') {
    return `Digital Exercise Book — ${ctx.unitTitle || 'History Unit'}`;
  }
  return `${ctx.lessonTitle || `Lesson ${ctx.lessonNum || 1}`}`;
}

function getIncludeGapsOption() {
  const cb = typeof document !== 'undefined' ? document.getElementById('hh-laptop-include-gaps') : null;
  return Boolean(cb && cb.checked);
}

function getShortJumpLabel(item, fallbackIdx = 0) {
  const raw = String(item.questionLabel || '').trim();
  if (!raw) return item.questionType === 'exam' ? `Task ${fallbackIdx + 1}` : `Stage ${fallbackIdx + 1}`;
  // Strip verbose parenthetical tariffs like "(Task 1 • Historical Comparison)" for compact jump links
  return raw.replace(/\s*\([^)]*\)\s*/g, '').replace(/^Workbook\s+/i, '').trim() || raw;
}

function buildPlainTextExport(scope, records, { includeGaps = false } = {}) {
  const meta = getPupilMeta();
  const title = getScopeTitle(scope);
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const answeredCount = records.filter((r) => r.answerText && r.answerText.trim()).length;
  const gapCount = records.length - answeredCount;
  const showFullGaps = includeGaps || answeredCount === 0;
  const lines = [];
  lines.push(title.toUpperCase());
  lines.push(
    `Name: ${meta.name || '____________________'}   |   Class: ${meta.className || '__________'}   |   Date: ${dateStr}`,
  );
  lines.push(
    `Progress: ${answeredCount} of ${records.length} answered${gapCount > 0 ? ` (${gapCount} gap${gapCount === 1 ? '' : 's'} remaining)` : ' (All complete!)'}`,
  );
  lines.push('================================================================');
  lines.push('');

  const groups = groupRecordsByLesson(records);
  groups.forEach((g) => {
    if (scope !== 'lesson') {
      lines.push(`${g.lessonTitle}`);
      lines.push('----------------------------------------------------------------');
    }
    const omittedGaps = [];
    g.items.forEach((item, idx) => {
      const tag =
        item.questionLabel || (item.questionType === 'exam' ? 'Exam Task' : `Question ${idx + 1}`);
      const trimmed = String(item.answerText || '').trim();
      const isStarterOnly = Boolean(!trimmed && item.lockedPrefix && item.lockedPrefix.trim());
      if (!trimmed && !isStarterOnly && !showFullGaps) {
        omittedGaps.push({ item, idx });
        return;
      }
      const wc =
        typeof item.originalWordCount === 'number' && item.lockedPrefix
          ? item.originalWordCount
          : countWords(trimmed);
      lines.push(`${tag}${trimmed ? ` (${wc} word${wc === 1 ? '' : 's'})` : ''}: ${item.questionText}`);
      if (trimmed) {
        lines.push(trimmed);
      } else if (isStarterOnly) {
        lines.push(`Starter: "${item.lockedPrefix.trim()}" [Starter chosen — explanation not yet added]`);
        lines.push(`Jump to ${getShortJumpLabel(item, idx)}: ${buildQuestionDeepLink(item)}`);
      } else {
        lines.push('[NOT ANSWERED YET — GAP TO COMPLETE]');
        lines.push(`Jump to ${getShortJumpLabel(item, idx)}: ${buildQuestionDeepLink(item)}`);
      }
      lines.push('');
    });
    if (omittedGaps.length > 0) {
      lines.push(
        `Unanswered (${omittedGaps.length}): ${omittedGaps.map(({ item, idx }) => getShortJumpLabel(item, idx)).join(', ')}`,
      );
      omittedGaps.forEach(({ item, idx }) => {
        lines.push(`  - ${getShortJumpLabel(item, idx)}: ${buildQuestionDeepLink(item)}`);
      });
      lines.push('');
    }
  });

  lines.push('Exported from The History Revision Hub (Laptop Mode)');
  return lines.join('\n');
}

function buildPrintableOrWordHtml(scope, records, { forWord = false, includeGaps = false } = {}) {
  const meta = getPupilMeta();
  const title = getScopeTitle(scope);
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const groups = groupRecordsByLesson(records);
  const answeredCount = records.filter((r) => r.answerText && r.answerText.trim()).length;
  const gapCount = records.length - answeredCount;
  const showFullGaps = includeGaps || answeredCount === 0;

  const sectionsHtml = groups
    .map((g) => {
      const compactGaps = [];
      const itemsHtml = g.items
        .map((item, idx) => {
          const trimmed = String(item.answerText || '').trim();
          const isBlank = !trimmed;
          const label = escHtml(
            item.questionLabel || (item.questionType === 'exam' ? 'Exam Task' : 'Check Question'),
          );
          const shortJump = escHtml(getShortJumpLabel(item, idx));
          const deepLink = buildQuestionDeepLink(item);
          const qTextEsc = escHtml(item.questionText);

          if (isBlank) {
            const isStarterOnly = Boolean(item.lockedPrefix && item.lockedPrefix.trim());
            if (!showFullGaps && !isStarterOnly) {
              compactGaps.push({ shortJump, deepLink });
              return '';
            }
            const statusText = isStarterOnly ? 'Starter chosen — finish your explanation' : 'Not answered yet';
            const innerBlankHtml = isStarterOnly
              ? `<p style="margin:0 0 4pt 0;font-weight:700;color:#92400e;">Starter: &ldquo;${escHtml(item.lockedPrefix.trim())}&rdquo; <span style="font-weight:400;color:#78350f;">[Starter chosen — explanation not yet added]</span></p>${
                  forWord
                    ? `<p style="margin:0;"><a href="${escHtml(deepLink)}" style="color:#1d4ed8;text-decoration:underline;font-weight:700;">Finish ${shortJump} in Hub &#8599;</a></p>`
                    : ''
                }`
              : `<p style="margin:0;font-style:italic;color:#64748b;">${
                  forWord
                    ? `Gap to complete &mdash; <a href="${escHtml(deepLink)}" style="color:#1d4ed8;text-decoration:underline;font-weight:700;font-style:normal;">Jump to ${shortJump} in Hub &#8599;</a>`
                    : 'Not answered yet — complete in space below or on laptop'
                }</p>`;
            return `
              <div class="qa-item qa-item-blank">
                <table class="qa-head-table">
                  <tr>
                    <td class="qa-head-left">${label} &bull; <span style="color:#b45309;">${statusText}</span></td>
                    ${forWord ? `<td class="qa-head-right"><a href="${escHtml(deepLink)}" style="color:#1d4ed8;text-decoration:underline;">Edit in Hub &#8599;</a></td>` : ''}
                  </tr>
                </table>
                <div class="qa-q-stem">${qTextEsc}</div>
                <table class="qa-blank-table">
                  <tr>
                    <td class="qa-blank-cell">${innerBlankHtml}</td>
                  </tr>
                </table>
              </div>
            `;
          }

          const wc =
            typeof item.originalWordCount === 'number' && item.lockedPrefix
              ? item.originalWordCount
              : countWords(trimmed);
          const paras = escHtml(trimmed).replace(/\n+/g, '<br>');
          return `
            <div class="qa-item">
              <table class="qa-head-table">
                <tr>
                  <td class="qa-head-left">${label} &bull; <span style="font-weight:400;color:#475569;">${wc} word${wc === 1 ? '' : 's'}</span></td>
                  ${forWord ? `<td class="qa-head-right"><a href="${escHtml(deepLink)}" style="color:#1d4ed8;text-decoration:underline;">Edit in Hub &#8599;</a></td>` : ''}
                </tr>
              </table>
              <div class="qa-q-stem">${qTextEsc}</div>
              <table class="qa-answer-table">
                <tr>
                  <td class="qa-answer-cell">${paras}</td>
                </tr>
              </table>
            </div>
          `;
        })
        .join('');

      const compactGapBarHtml =
        compactGaps.length > 0
          ? `<table class="gap-summary-table">
              <tr>
                <td class="gap-summary-cell">
                  <strong>Still to finish (${compactGaps.length}):</strong>
                  ${compactGaps
                    .map((cg) =>
                      forWord
                        ? `<a href="${escHtml(cg.deepLink)}" style="color:#1d4ed8;text-decoration:underline;margin-left:10pt;font-weight:700;">${cg.shortJump} &#8599;</a>`
                        : `<span style="margin-left:10pt;">${cg.shortJump}</span>`,
                    )
                    .join(' &middot; ')}
                </td>
              </tr>
            </table>`
          : '';

      return `
        <section class="lesson-section">
          ${scope !== 'lesson' ? `<h2 class="lesson-heading">${escHtml(g.lessonTitle)}</h2>` : ''}
          ${itemsHtml}
          ${compactGapBarHtml}
        </section>
      `;
    })
    .join('');

  const wordAttrs = forWord
    ? `xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"`
    : '';
  const wordXmlHead = forWord
    ? `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->`
    : '';

  return `<!DOCTYPE html>
<html lang="en" ${wordAttrs}>
<head>
  <meta charset="utf-8">
  <title>${escHtml(title)} — The History Revision Hub</title>
  ${wordXmlHead}
  <style>
    @page { size: 210mm 297mm; margin: ${forWord ? '18mm' : '15mm'}; }
    @page WordSection1 { size: 210mm 297mm; margin: 18mm; }
    div.WordSection1 { page: WordSection1; }
    body {
      font-family: ${forWord ? 'Arial, Calibri, sans-serif' : "'Inter', Arial, sans-serif"};
      color: #0f172a;
      background: #ffffff;
      font-size: ${forWord ? '13pt' : '12pt'};
      line-height: 1.6;
      margin: 0;
      padding: ${forWord ? '0' : '14px'};
    }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
      ${forWord ? '' : 'border: 1.5px dashed #64748b; padding: 18px 22px; border-radius: 4px;'}
    }
    .cut-note {
      font-size: 9.5pt;
      color: #475569;
      text-align: right;
      margin-bottom: 6pt;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .header-box {
      border-bottom: 2pt solid #1e293b;
      padding-bottom: 10pt;
      margin-bottom: 16pt;
    }
    .doc-brand {
      font-size: 10pt;
      font-weight: 700;
      color: #475569;
      margin-bottom: 4pt;
    }
    h1 {
      font-size: 17pt;
      line-height: 1.3;
      margin: 0 0 10pt 0;
      color: #1e293b;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12pt;
      color: #111827;
      background: ${forWord ? '#f8fafc' : '#ffffff'};
      border: 1pt solid #cbd5e1;
    }
    .meta-table td {
      padding: 6pt 10pt;
      border-right: 1pt solid #cbd5e1;
      text-align: left;
    }
    .meta-table td:last-child {
      border-right: none;
    }
    .lesson-heading {
      font-size: 14pt;
      color: #1e293b;
      border-bottom: 1pt solid #94a3b8;
      padding-bottom: 4pt;
      margin: 18pt 0 12pt 0;
      page-break-after: avoid;
    }
    .qa-item {
      margin-bottom: 18pt;
      page-break-inside: avoid;
    }
    .qa-head-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 4pt;
    }
    .qa-head-left {
      font-size: 10.5pt;
      font-weight: 700;
      color: #1e3a8a;
      text-align: left;
      padding: 0;
    }
    .qa-head-right {
      font-size: 10pt;
      font-weight: 400;
      text-align: right;
      padding: 0;
    }
    .qa-q-stem {
      font-weight: 700;
      font-size: 13pt;
      line-height: 1.45;
      color: #0f172a;
      margin: 0 0 8pt 0;
      text-align: left;
    }
    .qa-answer-table {
      width: 100%;
      border-collapse: collapse;
    }
    .qa-answer-cell {
      border-left: 3.5pt solid #4f46e5;
      background: ${forWord ? '#f8fafc' : '#ffffff'};
      padding: 10pt 14pt;
      font-size: ${forWord ? '13pt' : '12pt'};
      line-height: 1.6;
      color: #111827;
      text-align: left;
    }
    .qa-blank-table {
      width: 100%;
      border-collapse: collapse;
    }
    .qa-blank-cell {
      border-left: 3.5pt solid #d97706;
      background: ${forWord ? '#fffbeb' : '#ffffff'};
      padding: 10pt 14pt;
      font-size: 12pt;
      line-height: 1.55;
      color: #111827;
      text-align: left;
      ${forWord ? '' : 'min-height: 52pt;'}
    }
    .gap-summary-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10pt;
      margin-bottom: 14pt;
      page-break-inside: avoid;
    }
    .gap-summary-cell {
      border: 1pt solid #cbd5e1;
      background: ${forWord ? '#f8fafc' : '#ffffff'};
      padding: 8pt 12pt;
      font-size: 11.5pt;
      line-height: 1.5;
      color: #334155;
      text-align: left;
    }
    .feedback-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 18pt;
      border: 1pt solid #94a3b8;
      page-break-inside: avoid;
      font-size: 11.5pt;
      line-height: 1.5;
    }
    .feedback-title-cell {
      background: ${forWord ? '#f1f5f9' : '#ffffff'};
      border-bottom: 1pt solid #94a3b8;
      padding: 7pt 12pt;
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      text-align: left;
    }
    .feedback-cell {
      border-bottom: 1pt solid #cbd5e1;
      padding: 9pt 12pt 16pt 12pt;
      color: #111827;
      text-align: left;
      vertical-align: top;
    }
    .feedback-half-cell {
      width: 50%;
      padding: 8pt 12pt 12pt 12pt;
      border-right: 1pt solid #cbd5e1;
      color: #111827;
      text-align: left;
      vertical-align: top;
    }
    .feedback-half-cell:last-child {
      border-right: none;
    }
    .footer-note {
      margin-top: 12pt;
      font-size: 10.5pt;
      color: #475569;
      text-align: left;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="${forWord ? 'WordSection1' : 'sheet'}">
    ${forWord ? '' : '<div class="cut-note">Cut &amp; Stick in Exercise Book</div>'}
    <div class="header-box">
      <div class="doc-brand">The History Revision Hub &bull; Lesson Work</div>
      <h1>${escHtml(title)}</h1>
      <table class="meta-table">
        <tr>
          <td><strong>Name:</strong> ${escHtml(meta.name || '')}</td>
          <td><strong>Class:</strong> ${escHtml(meta.className || '')}</td>
          <td><strong>Date:</strong> ${escHtml(dateStr)}</td>
        </tr>
      </table>
    </div>
    ${sectionsHtml}
    <table class="feedback-table">
      <tr>
        <td colspan="2" class="feedback-title-cell">Teacher Feedback &amp; Marking</td>
      </tr>
      <tr>
        <td colspan="2" class="feedback-cell"><strong>What Went Well (WWW):</strong></td>
      </tr>
      <tr>
        <td colspan="2" class="feedback-cell"><strong>Even Better If (EBI):</strong></td>
      </tr>
      <tr>
        <td class="feedback-half-cell"><strong>Mark / Effort:</strong></td>
        <td class="feedback-half-cell"><strong>Checked By:</strong></td>
      </tr>
    </table>
    <div class="footer-note">
      Completed: ${answeredCount} of ${records.length} question${records.length === 1 ? '' : 's'}${gapCount > 0 ? ` &bull; ${gapCount} still to finish` : ' &bull; All complete'} &bull; Total words: ${records.reduce((s, r) => s + countWords(r.answerText), 0)}
    </div>
  </div>
</body>
</html>`;
}

function showDrawerStatus(msg, tone = 'success') {
  const el = document.getElementById('hh-laptop-export-feedback');
  if (!el) return;
  el.textContent = msg;
  el.dataset.tone = tone;
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => {
    el.style.display = 'none';
  }, 5200);
}

function getMissingNameTip() {
  const meta = getPupilMeta();
  return !meta.name ? ' Tip: Add your first name or initials above before handing in.' : '';
}

function handlePrintExport(scope) {
  const records = getExportItemsForScope(scope);
  if (records.length === 0) {
    showDrawerStatus('No lesson questions found to print for this scope yet.', 'warn');
    return;
  }
  const includeGaps = getIncludeGapsOption();
  const answeredCount = records.filter((r) => r.answerText && r.answerText.trim()).length;
  const gapCount = records.length - answeredCount;
  const html = buildPrintableOrWordHtml(scope, records, { forWord: false, includeGaps });
  const win = window.open('', '_blank', 'width=860,height=900');
  if (!win) {
    showDrawerStatus('Please allow pop-ups briefly so the print sheet can open.', 'warn');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch (_) {}
  }, 260);
  showDrawerStatus(
    `Opened ink-light print sheet (${answeredCount}/${records.length} answered${gapCount > 0 ? (includeGaps ? `, ${gapCount} blank box${gapCount === 1 ? '' : 'es'} included` : `, ${gapCount} gap${gapCount === 1 ? '' : 's'} summarised`) : ''}).${getMissingNameTip()}`,
    'success',
  );
}

async function handleCopyExport(scope) {
  const records = getExportItemsForScope(scope);
  if (records.length === 0) {
    showDrawerStatus('No lesson questions found to copy for this scope yet.', 'warn');
    return;
  }
  const includeGaps = getIncludeGapsOption();
  const answeredCount = records.filter((r) => r.answerText && r.answerText.trim()).length;
  const gapCount = records.length - answeredCount;
  const plain = buildPlainTextExport(scope, records, { includeGaps });
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(plain);
    } else {
      const ta = document.createElement('textarea');
      ta.value = plain;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showDrawerStatus(
      `Copied ${answeredCount}/${records.length} answers${gapCount > 0 ? ` (+ ${gapCount} gap link${gapCount === 1 ? '' : 's'})` : ''} — ready to paste into Teams, Google Classroom, or OneNote.${getMissingNameTip()}`,
      'success',
    );
  } catch (_) {
    showDrawerStatus('Could not access clipboard automatically. Try Download Word (.doc) instead.', 'warn');
  }
}

function handleWordExport(scope) {
  const records = getExportItemsForScope(scope);
  if (records.length === 0) {
    showDrawerStatus('No lesson questions found to export for this scope yet.', 'warn');
    return;
  }
  const includeGaps = getIncludeGapsOption();
  const answeredCount = records.filter((r) => r.answerText && r.answerText.trim()).length;
  const gapCount = records.length - answeredCount;
  const docHtml = buildPrintableOrWordHtml(scope, records, { forWord: true, includeGaps });
  const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
  const ctx = activeContext || {};
  const fileBase =
    scope === 'unit'
      ? `Digital_Exercise_Book_${slugifyFile(ctx.unitTitle || ctx.unitId)}`
      : scope === 'today'
        ? `History_Work_${getLocalDateKey(new Date())}`
        : `History_Lesson_${ctx.lessonNum || 1}_${slugifyFile(ctx.unitId)}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBase}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  showDrawerStatus(
    `Downloaded ${fileBase}.doc (${answeredCount}/${records.length} answered${gapCount > 0 ? (includeGaps ? `, ${gapCount} blank box${gapCount === 1 ? '' : 'es'} included` : `, ${gapCount} gap${gapCount === 1 ? '' : 's'} summarised with jump links`) : ''}).${getMissingNameTip()}`,
    'success',
  );
}

export function exportBackupJson() {
  const store = getLaptopWorkStore();
  const count = Object.keys(store).length;
  if (count === 0) {
    showDrawerStatus('No saved Laptop Mode work on this device yet.', 'warn');
    return;
  }
  const payload = {
    schema: 'history-revision-hub-laptop-backup-v1',
    exportedAt: new Date().toISOString(),
    pupilMeta: getPupilMeta(),
    records: store,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const filename = `history-hub-backup-${getLocalDateKey(new Date())}.json`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  try {
    localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
  } catch (_) {}
  updateBackupNudgeUI();
  showDrawerStatus(`Saved portable backup (${count} answers) to ${filename}.`, 'success');
}

export function importBackupJsonText(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed?.records && typeof parsed.records === 'object' ? parsed.records : null;
    if (!incoming) {
      showDrawerStatus('That file does not look like a History Revision Hub backup (.json).', 'warn');
      return { merged: 0, skipped: 0 };
    }
    const current = getLaptopWorkStore();
    let merged = 0;
    let skipped = 0;

    Object.entries(incoming).forEach(([key, rec]) => {
      if (!rec || typeof rec.answerText !== 'string' || !rec.answerText.trim()) return;
      const existing = current[key];
      const incomingTime = Date.parse(rec.updatedAt || '') || 0;
      const existingTime = Date.parse(existing?.updatedAt || '') || 0;
      if (!existing || incomingTime >= existingTime) {
        current[key] = rec;
        merged += 1;
      } else {
        skipped += 1;
      }
    });

    writeLaptopWorkStore(current);
    if (parsed.pupilMeta && (parsed.pupilMeta.name || parsed.pupilMeta.className)) {
      const existingMeta = getPupilMeta();
      if (!existingMeta.name && !existingMeta.className) {
        savePupilMeta(parsed.pupilMeta);
      }
    }

    refreshVisibleInputsFromStore();
    workspaceCtrl?.syncTriggerPills?.();
    updateExportDrawerSummary();
    showDrawerStatus(
      `Restored ${merged} saved answer${merged === 1 ? '' : 's'}${skipped ? ` (${skipped} newer local answers kept)` : ''}.`,
      'success',
    );
    return { merged, skipped };
  } catch (_) {
    showDrawerStatus('Could not read that backup file. Please choose a valid .json backup.', 'warn');
    return { merged: 0, skipped: 0 };
  }
}

function refreshVisibleInputsFromStore() {
  const store = getLaptopWorkStore();
  document.querySelectorAll('[data-hh-laptop-key]').forEach((ta) => {
    const key = ta.getAttribute('data-hh-laptop-key');
    const rec = store[key];
    if (rec && typeof rec.answerText === 'string') {
      ta.value = rec.answerText;
      const box = ta.closest('details.hh-laptop-box');
      if (box && rec.answerText.trim()) box.open = true;
      if (ta.classList.contains('hh-laptop-textarea')) autoResizeTextarea(ta);
      updateBoxMetaUI(ta, rec.answerText, rec.updatedAt);
    }
  });
}

function updateBoxMetaUI(textarea, text, updatedAt) {
  const wrap = textarea.closest('.hh-laptop-box, .hh-laptop-exam-sync-wrap');
  if (!wrap) return;
  const words = countWords(text);
  const wordEl = wrap.querySelector('.hh-laptop-word-count');
  const statusEl = wrap.querySelector('.hh-laptop-save-status');
  const badgeEl = wrap.querySelector('.hh-laptop-summary-badge');

  if (wordEl) wordEl.textContent = `${words} word${words === 1 ? '' : 's'}`;
  if (statusEl) {
    statusEl.innerHTML =
      words > 0
        ? `<i class="fa-solid fa-check"></i> Saved${updatedAt ? ` ${formatTimeHHMM(updatedAt)}` : ''}`
        : 'Auto-saves on this device';
  }
  if (badgeEl) {
    badgeEl.textContent = words > 0 ? `${words}w saved` : 'Type answer';
    badgeEl.classList.toggle('has-work', words > 0);
  }
}

function getActiveScope() {
  const activeBtn = document.querySelector('.hh-laptop-scope-btn.is-active');
  return activeBtn?.getAttribute('data-scope') || 'lesson';
}

function updateBackupNudgeUI() {
  const nudgeEl = document.getElementById('hh-laptop-backup-nudge');
  if (!nudgeEl) return;
  const { show, lessonCount } = shouldShowBackupNudge();
  if (!show) {
    nudgeEl.style.display = 'none';
    return;
  }
  const countSpan = nudgeEl.querySelector('.hh-laptop-nudge-count');
  if (countSpan) countSpan.textContent = String(lessonCount);
  nudgeEl.style.display = 'flex';
}

function updateExportDrawerSummary() {
  const summaryEl = document.getElementById('hh-laptop-scope-summary');
  if (summaryEl) {
    const scope = getActiveScope();
    const items = getExportItemsForScope(scope);
    const totalWords = items.reduce((sum, r) => sum + countWords(r.answerText), 0);
    const answeredCount = items.filter((r) => r.answerText && r.answerText.trim()).length;
    const gapCount = items.length - answeredCount;

    if (items.length === 0) {
      const emptyMsg =
        scope === 'today'
          ? 'No answers saved today yet.'
          : scope === 'unit'
            ? 'No answers saved in this unit yet.'
            : 'No required questions found on this page.';
      summaryEl.innerHTML = `<span style="color:#64748b;">${emptyMsg}</span>`;
    } else {
      const lessonCount = groupRecordsByLesson(items).length;
      const lessonText =
        scope === 'lesson' ? '' : ` across ${lessonCount} lesson${lessonCount === 1 ? '' : 's'}`;
      const gapBadge =
        gapCount > 0
          ? ` &bull; <strong style="color:#b45309;">${gapCount} gap${gapCount === 1 ? '' : 's'} remaining</strong> <span style="color:#64748b;">(included in export with Word jump links)</span>`
          : ` &bull; <strong style="color:#15803d;">All complete!</strong>`;
      summaryEl.innerHTML = `<strong style="color:#0f172a;">${answeredCount} of ${items.length} answered</strong>${lessonText}${gapBadge} &bull; <strong style="color:#1d4ed8;">${totalWords} words</strong>`;
    }
  }
  syncHeaderControls();
  workspaceCtrl?.syncTriggerPills?.();
  updateBackupNudgeUI();
}

function ensureLaptopModeStyles() {
  if (typeof document === 'undefined' || document.getElementById('hh-laptop-mode-styles')) return;
  const st = document.createElement('style');
  st.id = 'hh-laptop-mode-styles';
  st.textContent = `
    /* Invisible by default: pen-and-paper pupils see zero clutter */
    .hh-laptop-only {
      display: none !important;
    }
    body.hh-laptop-mode-active .hh-laptop-only {
      display: block !important;
    }
    body.hh-laptop-mode-active .hh-laptop-only-flex {
      display: flex !important;
    }

    /* Hide legacy floating Export jump pill on small phones (< 933px);
       keep #btn-laptop-mode visible inside the Display & Access ("Aa") popover on all viewports */
    @media (max-width: 932px) {
      #btn-laptop-export-jump {
        display: none !important;
      }
    }

    /* Global top-bar active state (compact width so left header never clips) */
    #btn-laptop-mode.is-active {
      background: #312e81 !important;
      border-color: #4338ca !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(49, 46, 129, 0.28);
    }
    #btn-laptop-mode.is-active::after {
      content: '';
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #4ade80;
      margin-left: 2px;
      flex-shrink: 0;
    }

    /* Floating bottom-right Export jump pill (zero header bloat; always reachable on scroll) */
    .hh-laptop-floating-export {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 950;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 10px 15px;
      border-radius: 999px;
      border: 1.5px solid #4338ca;
      background: #312e81;
      color: #ffffff;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.84rem;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 8px 22px rgba(49, 46, 129, 0.34);
      transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .hh-laptop-floating-export:hover {
      background: #4338ca;
      transform: translateY(-2px);
      box-shadow: 0 10px 26px rgba(49, 46, 129, 0.42);
    }

    /* Inline collapsible typing box (auto-open when Laptop Mode is ON) */
    details.hh-laptop-box {
      margin: 10px 0 12px 0;
      border: 1.5px solid #c7d2fe;
      border-left: 4px solid #4f46e5;
      border-radius: 10px;
      background: #f8fafc;
      overflow: hidden;
      font-family: 'Inter', system-ui, sans-serif;
    }
    details.hh-laptop-box > summary {
      padding: 8px 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      list-style: none;
      font-size: 0.85rem;
      font-weight: 700;
      color: #1e1b4b;
      background: #eef2ff;
      user-select: none;
    }
    details.hh-laptop-box > summary::-webkit-details-marker {
      display: none;
    }
    .hh-laptop-summary-badge {
      font-size: 0.72rem;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #ffffff;
      color: #4338ca;
      border: 1px solid #c7d2fe;
      white-space: nowrap;
    }
    .hh-laptop-summary-badge.has-work {
      background: #dcfce7;
      color: #166534;
      border-color: #86efac;
    }
    .hh-laptop-box-body {
      padding: 10px 13px 11px 13px;
      background: #ffffff;
      border-top: 1px solid #e0e7ff;
    }
    .hh-laptop-textarea {
      width: 100%;
      box-sizing: border-box;
      min-height: 84px;
      overflow-y: hidden;
      resize: vertical;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      padding: 9px 11px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 16px;
      line-height: 1.55;
      color: #0f172a;
      background: #ffffff;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .hh-laptop-textarea:focus {
      outline: none;
      border-color: #4f46e5;
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
    }
    /* SEN / Dyslexia Mode synergy */
    body.dyslexia-mode .hh-laptop-textarea,
    body.sen-mode .hh-laptop-textarea {
      font-family: 'Lexend', 'Inter', sans-serif;
      background: #fdfaf3;
      letter-spacing: 0.02em;
      line-height: 1.68;
    }
    .hh-laptop-box-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 6px;
      font-size: 0.75rem;
      color: #64748b;
    }
    .hh-laptop-box-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hh-laptop-coach-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-left: auto;
    }
    .hh-laptop-save-status {
      color: #15803d;
      font-weight: 700;
    }
    .hh-laptop-exam-sync-bar {
      display: none;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 6px;
      padding: 6px 10px;
      border-radius: 7px;
      background: #eef2ff;
      border: 1px solid #c7d2fe;
      font-size: 0.75rem;
      color: #312e81;
      font-family: 'Inter', system-ui, sans-serif;
    }

    /* Bottom Export My Work Drawer */
    .hh-laptop-export-drawer {
      margin: 22px 0 26px 0;
      background: #ffffff;
      border: 2px solid #4f46e5;
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(49, 46, 129, 0.1);
      overflow: hidden;
      font-family: 'Inter', system-ui, sans-serif;
    }
    @keyframes hhLaptopPulse {
      0% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.45); }
      70% { box-shadow: 0 0 0 12px rgba(79, 70, 229, 0); }
      100% { box-shadow: 0 8px 24px rgba(49, 46, 129, 0.1); }
    }
    .hh-laptop-export-drawer.hh-laptop-pulse,
    .hh-laptop-pulse {
      animation: hhLaptopPulse 1.1s ease-out;
    }
    .hh-laptop-deep-target {
      scroll-margin-top: 84px;
    }
    .hh-laptop-gap-toggle {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      margin: 0 0 12px 0;
      font-size: 0.82rem;
      color: #334155;
      cursor: pointer;
      user-select: none;
    }
    .hh-laptop-gap-toggle input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #4f46e5;
      cursor: pointer;
    }
    .hh-laptop-export-header {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #4338ca 100%);
      color: #ffffff;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hh-laptop-export-body {
      padding: 16px 18px;
    }
    .hh-laptop-backup-nudge {
      display: none;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 12px;
      padding: 9px 12px;
      background: #fffbeb;
      border: 1px solid #fcd34d;
      border-left: 4px solid #d97706;
      border-radius: 8px;
      font-size: 0.8rem;
      color: #78350f;
    }
    .hh-laptop-scope-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }
    .hh-laptop-scope-btn {
      flex: 1 1 150px;
      padding: 9px 12px;
      border-radius: 9px;
      border: 1.5px solid #cbd5e1;
      background: #f8fafc;
      color: #334155;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s ease;
    }
    .hh-laptop-scope-btn small {
      display: block;
      font-size: 0.72rem;
      font-weight: 500;
      color: #64748b;
      margin-top: 2px;
    }
    .hh-laptop-scope-btn.is-active {
      background: #eef2ff;
      border-color: #4f46e5;
      color: #1e1b4b;
      box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.12);
    }
    .hh-laptop-meta-inputs {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 12px;
    }
    .hh-laptop-meta-inputs input {
      flex: 1 1 180px;
      padding: 7px 11px;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      font-size: 16px;
      font-family: inherit;
      color: #0f172a;
    }
    .hh-laptop-action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 12px;
    }
    .hh-laptop-action-btn {
      flex: 1 1 180px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: 9px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 0.88rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .hh-laptop-action-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
    }
    .hh-laptop-action-btn.primary {
      background: #1e3a8a;
      border-color: #1e3a8a;
      color: #ffffff;
    }
    .hh-laptop-action-btn.teal {
      background: #0f766e;
      border-color: #0f766e;
      color: #ffffff;
    }
    .hh-laptop-action-btn.slate {
      background: #0f172a;
      border-color: #0f172a;
      color: #ffffff;
    }
    .hh-laptop-feedback {
      display: none;
      margin-top: 10px;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 0.84rem;
      font-weight: 700;
    }
    .hh-laptop-feedback[data-tone="success"] {
      background: #dcfce7;
      color: #166534;
      border: 1px solid #86efac;
    }
    .hh-laptop-feedback[data-tone="warn"] {
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fcd34d;
    }
    .hh-laptop-transfer-details {
      margin-top: 14px;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
    }
    .hh-laptop-transfer-details > summary {
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 700;
      color: #475569;
      list-style: none;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .hh-laptop-transfer-details > summary::-webkit-details-marker {
      display: none;
    }
    .hh-laptop-transfer-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 9px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 10px 12px;
      font-size: 0.8rem;
      color: #334155;
    }
    .hh-laptop-mini-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 7px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-laptop-mini-btn:hover {
      border-color: #4f46e5;
      color: #3730a3;
    }

    /* Voice Dictation Controls (inside every Laptop Mode text box) */
    .hh-laptop-dictate-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1.5px solid #c7d2fe;
      background: #eef2ff;
      color: #312e81;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .hh-laptop-dictate-btn:hover {
      background: #e0e7ff;
      border-color: #6366f1;
    }
    .hh-laptop-dictate-btn.is-listening {
      background: #dc2626;
      border-color: #b91c1c;
      color: #ffffff;
      box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.22);
      animation: hhDictatePulse 1.3s ease-in-out infinite;
    }
    @keyframes hhDictatePulse {
      0%, 100% { box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.28); }
      50% { box-shadow: 0 0 0 6px rgba(220, 38, 38, 0.08); }
    }
    .hh-laptop-dictate-live {
      display: none;
      margin-top: 6px;
      padding: 6px 10px;
      border-radius: 7px;
      background: #f8fafc;
      border: 1px dashed #94a3b8;
      font-size: 0.8rem;
      line-height: 1.45;
      color: #334155;
      font-style: italic;
    }
    .hh-laptop-dictate-live.is-visible {
      display: block;
    }
    .hh-laptop-dictate-live.is-error {
      border-color: #fca5a5;
      background: #fef2f2;
      color: #991b1b;
      font-style: normal;
      font-weight: 600;
    }
    .hh-laptop-vocab-chips {
      display: none;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      margin-top: 6px;
    }
    .hh-laptop-vocab-chips.is-visible {
      display: flex;
    }
    .hh-laptop-vocab-chip {
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #1e293b;
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-laptop-vocab-chip:hover {
      border-color: #4f46e5;
      background: #eef2ff;
      color: #312e81;
    }

    @media print {
      #btn-laptop-mode,
      #btn-laptop-export-jump,
      .hh-laptop-export-drawer,
      .hh-coach-panel,
      .hh-laptop-dictate-btn,
      .hh-laptop-dictate-live,
      .hh-laptop-vocab-chips {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(st);
}

function buildLessonVocabTerms(unitData, lesson) {
  const out = [];
  const seen = new Set();
  const pushTerm = (raw) => {
    const clean = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length < 2 || clean.length > 60) return;
    const low = clean.toLowerCase();
    if (seen.has(low)) return;
    seen.add(low);
    out.push(clean);
  };
  if (Array.isArray(lesson?.vocab)) {
    lesson.vocab.forEach((v) => pushTerm(typeof v === 'object' ? v?.term : v));
  }
  if (Array.isArray(unitData?.key_individuals)) {
    unitData.key_individuals.forEach((ki) => {
      pushTerm(ki?.name);
      if (Array.isArray(ki?.aliases)) ki.aliases.forEach(pushTerm);
    });
  }
  return out.slice(0, 80);
}

function applyVocabCasing(text, vocabTerms = []) {
  let result = String(text || '');
  if (!result || !Array.isArray(vocabTerms) || vocabTerms.length === 0) return result;
  for (const term of vocabTerms) {
    if (!term || term.length < 3) continue;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`\\b${escaped}\\b`, 'gi');
    result = result.replace(rx, term);
  }
  return result;
}

function isPrecisionDictateEnabled() {
  if (isKs2ActiveContext(activeContext?.unitId, activeContext?.unitData)) return false;
  try {
    return localStorage.getItem(PRECISION_DICTATE_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

function setPrecisionDictateEnabled(enabled) {
  try {
    localStorage.setItem(PRECISION_DICTATE_KEY, enabled ? 'true' : 'false');
  } catch (_) {}
}

function stopActiveDictation() {
  if (!activeDictationSession) return false;
  const session = activeDictationSession;
  activeDictationSession = null;
  try {
    session.stop();
  } catch (_) {}
  return true;
}

function ensureWritingWorkspace() {
  if (!workspaceCtrl) {
    workspaceCtrl = createWritingWorkspaceController({
      getContext: () => activeContext,
      getQuestions: () => (Array.isArray(activeContext?.questions) ? activeContext.questions : []),
      getStore: getLaptopWorkStore,
      buildKey: buildRecordKey,
      saveRecord: saveLaptopWorkRecord,
      wireDictation: wireDictationControls,
      stopDictation: stopActiveDictation,
      getPupilMeta,
      savePupilMeta,
      onPrintExport: handlePrintExport,
      onCopyExport: handleCopyExport,
      onWordExport: handleWordExport,
      onBackupJson: exportBackupJson,
      onSyncSummary: updateExportDrawerSummary,
      onDisableTypingMode: () => setLaptopModeEnabled(false),
    });
  }
  return workspaceCtrl;
}

function resolveSafeDictationRange(textarea) {
  const val = String(textarea?.value || '');
  if (!textarea || (typeof document !== 'undefined' && document.activeElement !== textarea)) {
    return { start: val.length, end: val.length };
  }
  let start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : val.length;
  let end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;

  // Guard against stale selection at index 0 when text already exists
  if (start === 0 && end === 0 && val.length > 0) {
    return { start: val.length, end: val.length };
  }

  // Never split inside the middle of an existing word (e.g. "Ga|len's" -> snap to end of word)
  if (start === end && start > 0 && start < val.length) {
    const wordChar = /[A-Za-z0-9'\u2019]/;
    if (wordChar.test(val[start - 1]) && wordChar.test(val[start])) {
      while (start < val.length && wordChar.test(val[start])) {
        start += 1;
      }
      end = start;
    }
  }
  return { start, end: Math.max(start, end) };
}

function joinDictatedSegment(basePrefix, spokenText, baseSuffix) {
  const cleanSpoken = String(spokenText || '').trim();
  const left = String(basePrefix || '');
  const right = String(baseSuffix || '');
  if (!cleanSpoken) return `${left}${right}`;
  const needsLeftSpace = left.length > 0 && !/\s$/.test(left);
  const needsRightSpace = right.length > 0 && !/^\s/.test(right);
  return `${left}${needsLeftSpace ? ' ' : ''}${cleanSpoken}${needsRightSpace ? ' ' : ''}${right}`;
}

function insertChipAtCursor(textarea, term) {
  if (!textarea || !term) return;
  const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
  const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;
  const before = textarea.value.slice(0, start);
  const after = textarea.value.slice(end);
  textarea.value = joinDictatedSegment(before, term, after);
  const newPos = before.length + (before.length && !/\s$/.test(before) ? 1 : 0) + term.length;
  try {
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(newPos, newPos);
  } catch (_) {}
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
}

function setDictateStatus(liveEl, msg, { isError = false } = {}) {
  if (!liveEl) return;
  if (!msg) {
    liveEl.textContent = '';
    liveEl.classList.remove('is-visible', 'is-error');
    return;
  }
  liveEl.textContent = msg;
  liveEl.classList.add('is-visible');
  liveEl.classList.toggle('is-error', Boolean(isError));
}

function renderDictateVocabChips(chipsEl, textarea) {
  if (!chipsEl) return;
  const terms = Array.isArray(activeContext?.vocabTerms) ? activeContext.vocabTerms.slice(0, 8) : [];
  if (terms.length === 0) {
    chipsEl.innerHTML = '';
    chipsEl.classList.remove('is-visible');
    return;
  }
  chipsEl.innerHTML =
    `<span style="font-size:0.7rem;font-weight:700;color:#64748b;">Tap term to insert:</span>` +
    terms
      .map(
        (t) =>
          `<button type="button" class="hh-laptop-vocab-chip" data-term="${escHtml(t)}">+ ${escHtml(t)}</button>`,
      )
      .join('');
  chipsEl.querySelectorAll('.hh-laptop-vocab-chip').forEach((chip) => {
    chip.addEventListener('click', () => insertChipAtCursor(textarea, chip.getAttribute('data-term') || ''));
  });
  chipsEl.classList.add('is-visible');
}

function float32ToPcm16Base64(float32, inputRate) {
  const targetRate = 16000;
  let samples = float32;
  if (inputRate && inputRate !== targetRate) {
    const ratio = inputRate / targetRate;
    const outLen = Math.max(1, Math.floor(float32.length / ratio));
    samples = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const idx = Math.min(float32.length - 1, Math.floor(i * ratio));
      samples[i] = float32[idx];
    }
  }
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function startPrecisionDictationSession({ textarea, btn, liveEl, chipsEl, key }) {
  const vocabTerms = activeContext?.vocabTerms || [];
  const initRange = resolveSafeDictationRange(textarea);
  const basePrefix = textarea.value.slice(0, initRange.start);
  const baseSuffix = textarea.value.slice(initRange.end);

  btn.classList.add('is-listening');
  btn.innerHTML = `<i class="fa-solid fa-stop"></i> <span>Stop</span>`;
  btn.setAttribute('aria-pressed', 'true');
  setDictateStatus(liveEl, 'Connecting precision history microphone...');
  renderDictateVocabChips(chipsEl, textarea);

  let ws = null;
  let stream = null;
  let audioCtx = null;
  let processor = null;
  let stopped = false;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    try {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ realtimeInput: { activityEnd: {} } }));
        ws.close();
      }
    } catch (_) {}
    try {
      if (processor) processor.disconnect();
    } catch (_) {}
    try {
      if (audioCtx) audioCtx.close();
    } catch (_) {}
    try {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    } catch (_) {}
    btn.classList.remove('is-listening');
    btn.innerHTML = `<i class="fa-solid fa-microphone"></i> <span>Dictate</span>`;
    btn.setAttribute('aria-pressed', 'false');
    if (chipsEl) chipsEl.classList.remove('is-visible');
    if (activeDictationSession?.key === key) activeDictationSession = null;
  };

  activeDictationSession = { key, stop: cleanup };

  try {
    const res = await fetch('/api/viva_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'mint_transcribe',
        unitId: activeContext?.unitId || '',
        lessonId: activeContext?.lessonId || '',
        customVocabulary: vocabTerms.slice(0, 80),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok || !data?.token) {
      cleanup();
      setDictateStatus(
        liveEl,
        data?.error || 'Precision History Dictate is unavailable right now — switch off Precision mode to use free browser dictation.',
        { isError: true },
      );
      return;
    }

    if (stopped) return;
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (stopped) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(data.token)}`;
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      if (stopped) return;
      ws.send(JSON.stringify({ setup: { model: data.model || 'models/gemini-3.5-transcribe-live' } }));
    };

    ws.onmessage = (evt) => {
      if (stopped) return;
      let msg = null;
      try {
        msg = JSON.parse(evt.data);
      } catch (_) {
        return;
      }
      if (msg.setupComplete) {
        setDictateStatus(liveEl, 'Listening (Precision History Spelling)... click Stop when finished.');
        ws.send(JSON.stringify({ realtimeInput: { activityStart: {} } }));
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioCtx();
        const src = audioCtx.createMediaStreamSource(stream);
        processor = audioCtx.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (e) => {
          if (stopped || !ws || ws.readyState !== WebSocket.OPEN) return;
          const b64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0), audioCtx.sampleRate);
          ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64, mimeType: 'audio/pcm;rate=16000' } } }));
        };
        src.connect(processor);
        processor.connect(audioCtx.destination);
      }
      const sc = msg.serverContent;
      if (sc?.interimInputTranscription?.text) {
        setDictateStatus(liveEl, `Hearing: "${sc.interimInputTranscription.text}"`);
      }
      // SMART mode emits cumulative session transcript: replace the current segment buffer cleanly
      if (sc?.inputTranscription && typeof sc.inputTranscription.text === 'string') {
        const cleaned = applyVocabCasing(sc.inputTranscription.text, vocabTerms);
        textarea.value = joinDictatedSegment(basePrefix, cleaned, baseSuffix);
        if (textarea.classList.contains('hh-laptop-textarea')) autoResizeTextarea(textarea);
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        setDictateStatus(liveEl, 'Listening (Precision History Spelling)... click Stop when finished.');
      }
    };

    ws.onerror = () => {
      setDictateStatus(liveEl, 'Microphone stream interrupted — your saved words are safe.', { isError: true });
      cleanup();
    };
    ws.onclose = () => {
      if (!stopped) {
        setDictateStatus(liveEl, '');
        cleanup();
      }
    };
  } catch (err) {
    cleanup();
    setDictateStatus(
      liveEl,
      err?.name === 'NotAllowedError'
        ? 'Microphone access was blocked. Allow microphone permission in your browser bar and try again.'
        : 'Could not start Precision microphone. Try free browser dictation instead.',
      { isError: true },
    );
  }
}

function startBrowserSpeechDictation({ textarea, btn, liveEl, chipsEl, key }) {
  const SpeechRec =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SpeechRec) {
    const canPrecision = !isKs2ActiveContext(activeContext?.unitId, activeContext?.unitData);
    setDictateStatus(
      liveEl,
      canPrecision
        ? 'Live browser dictation works best in Chrome or Edge. You can also tick "Precision History Spelling" inside Export My Work below.'
        : 'Voice dictation works in Chrome or Edge on this device.',
      { isError: true },
    );
    return;
  }

  const vocabTerms = activeContext?.vocabTerms || [];
  let stopped = false;

  const rec = new SpeechRec();
  rec.lang = 'en-GB';
  rec.continuous = true;
  rec.interimResults = true;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    try {
      rec.stop();
    } catch (_) {}
    btn.classList.remove('is-listening');
    btn.innerHTML = `<i class="fa-solid fa-microphone"></i> <span>Dictate</span>`;
    btn.setAttribute('aria-pressed', 'false');
    if (chipsEl) chipsEl.classList.remove('is-visible');
    if (activeDictationSession?.key === key) activeDictationSession = null;
  };

  activeDictationSession = { key, stop: cleanup };
  btn.classList.add('is-listening');
  btn.innerHTML = `<i class="fa-solid fa-stop"></i> <span>Stop</span>`;
  btn.setAttribute('aria-pressed', 'true');
  setDictateStatus(liveEl, 'Listening (UK English)... speak clearly, then click Stop.');
  renderDictateVocabChips(chipsEl, textarea);

  rec.onresult = (event) => {
    let interim = '';
    let chunkFinal = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        chunkFinal += `${transcript.trim()} `;
      } else {
        interim += transcript;
      }
    }
    if (chunkFinal.trim()) {
      const { start, end } = resolveSafeDictationRange(textarea);
      const before = textarea.value.slice(0, start);
      const after = textarea.value.slice(end);
      const normalized = applyVocabCasing(chunkFinal.trim(), vocabTerms);
      const needsLeftSpace = before.length > 0 && !/\s$/.test(before);
      const nextCaretPos = before.length + (needsLeftSpace ? 1 : 0) + normalized.length;
      textarea.value = joinDictatedSegment(before, normalized, after);
      try {
        textarea.selectionStart = nextCaretPos;
        textarea.selectionEnd = nextCaretPos;
      } catch (_) {}
      if (textarea.classList.contains('hh-laptop-textarea')) autoResizeTextarea(textarea);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (interim.trim()) {
      setDictateStatus(liveEl, `Hearing: "${interim.trim()}"`);
    } else if (!stopped) {
      setDictateStatus(liveEl, 'Listening (UK English)... speak clearly, then click Stop.');
    }
  };

  rec.onerror = (e) => {
    const code = e?.error || '';
    const msg =
      code === 'not-allowed' || code === 'service-not-allowed'
        ? 'Microphone permission was blocked. Allow the microphone icon in your browser address bar.'
        : code === 'no-speech'
          ? 'No speech heard — click Dictate again when ready.'
          : code === 'network'
            ? 'Browser speech service could not connect on this network.'
            : 'Microphone stopped unexpectedly — your typed work is saved.';
    setDictateStatus(liveEl, msg, { isError: code !== 'no-speech' });
    cleanup();
  };

  rec.onend = () => {
    if (!stopped) {
      setDictateStatus(liveEl, '');
      cleanup();
    }
  };

  try {
    rec.start();
  } catch (_) {
    cleanup();
    setDictateStatus(liveEl, 'Could not open microphone — check no other tab is using it.', { isError: true });
  }
}

function wireDictationControls({ textarea, btn, liveEl, chipsEl, meta, getMeta }) {
  if (!textarea || !btn) return;
  if (!escListenerWired && typeof document !== 'undefined') {
    escListenerWired = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeDictationSession) {
        e.preventDefault();
        stopActiveDictation();
      }
    });
  }
  btn.addEventListener('click', () => {
    const resolvedMeta = typeof getMeta === 'function' ? getMeta() : meta;
    const key = buildRecordKey(resolvedMeta?.unitId, resolvedMeta?.lessonId, resolvedMeta?.questionId);
    if (activeDictationSession?.key === key) {
      stopActiveDictation();
      setDictateStatus(liveEl, '');
      return;
    }
    stopActiveDictation();
    if (isPrecisionDictateEnabled()) {
      startPrecisionDictationSession({ textarea, btn, liveEl, chipsEl, key });
    } else {
      startBrowserSpeechDictation({ textarea, btn, liveEl, chipsEl, key });
    }
  });
}

function wireTextareaAutoSave(textarea, meta) {
  const key = buildRecordKey(meta.unitId, meta.lessonId, meta.questionId);
  textarea.setAttribute('data-hh-laptop-key', key);
  textarea.setAttribute('data-hh-question-id', String(meta.questionId || ''));
  textarea.setAttribute('data-hh-required', meta.required === false ? '0' : '1');

  const store = getLaptopWorkStore();
  const existing = store[key];
  if (existing && typeof existing.answerText === 'string' && existing.answerText.trim()) {
    textarea.value = existing.answerText;
    const box = textarea.closest('details.hh-laptop-box');
    if (box) box.open = true;
    updateBoxMetaUI(textarea, existing.answerText, existing.updatedAt);
  } else {
    updateBoxMetaUI(textarea, textarea.value, null);
  }

  if (textarea.classList.contains('hh-laptop-textarea')) {
    requestAnimationFrame(() => autoResizeTextarea(textarea));
  }

  let debounceTimer = null;
  const persistNow = () => {
    const saved = saveLaptopWorkRecord({
      ...meta,
      answerText: textarea.value,
    });
    updateBoxMetaUI(textarea, textarea.value, saved?.updatedAt || null);
    updateExportDrawerSummary();
  };

  textarea.addEventListener('input', () => {
    if (textarea.classList.contains('hh-laptop-textarea')) {
      autoResizeTextarea(textarea);
    }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(persistNow, 150);
  });
  textarea.addEventListener('focus', () => {
    if (textarea.classList.contains('hh-laptop-textarea')) {
      autoResizeTextarea(textarea);
    }
  });
  textarea.addEventListener('blur', () => {
    clearTimeout(debounceTimer);
    persistNow();
  });
}

function createCollapsibleTypingBox(meta, placeholder) {
  const details = document.createElement('details');
  details.className = 'hh-laptop-box hh-laptop-only';
  details.open = true;
  const minH = meta.questionType === 'exam' ? 128 : 84;
  details.innerHTML = `
    <summary>
      <span><i class="fa-solid fa-laptop" style="color:#4f46e5;margin-right:6px;"></i> Type Your Answer (${escHtml(meta.questionLabel)})</span>
      <span class="hh-laptop-summary-badge">Type answer</span>
    </summary>
    <div class="hh-laptop-box-body">
      <textarea class="hh-laptop-textarea" data-min-height="${minH}" rows="${meta.questionType === 'exam' ? 5 : 3}" placeholder="${escHtml(placeholder)}"></textarea>
      <div class="hh-laptop-dictate-live" aria-live="polite"></div>
      <div class="hh-laptop-vocab-chips"></div>
      <div class="hh-laptop-box-footer">
        <div class="hh-laptop-box-meta">
          <span class="hh-laptop-save-status">Auto-saves on this device</span>
          <span class="hh-laptop-word-count">0 words</span>
        </div>
        <div class="hh-laptop-footer-right" style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="hh-laptop-dictate-btn hh-quick-tip" aria-pressed="false" data-hh-tip="Speak your answer straight into this box (UK English, auto-saves to Word).">
            <i class="fa-solid fa-microphone"></i> <span>Dictate</span>
          </button>
          <div class="hh-laptop-coach-actions"></div>
        </div>
      </div>
      <div class="hh-laptop-coach-panel" hidden></div>
    </div>
  `;
  const ta = details.querySelector('textarea');
  const actionsEl = details.querySelector('.hh-laptop-coach-actions');
  const panelEl = details.querySelector('.hh-laptop-coach-panel');
  const dictateBtn = details.querySelector('.hh-laptop-dictate-btn');
  const liveEl = details.querySelector('.hh-laptop-dictate-live');
  const chipsEl = details.querySelector('.hh-laptop-vocab-chips');
  details.addEventListener('toggle', () => {
    if (details.open) autoResizeTextarea(ta);
  });
  wireTextareaAutoSave(ta, meta);
  wireDictationControls({ textarea: ta, btn: dictateBtn, liveEl, chipsEl, meta });
  attachCoachControlsToBox({ actionsEl, panelEl, textarea: ta, meta });
  return details;
}

function attachSyncBarToExistingTextarea(ta, meta) {
  const wrap = ta.parentElement;
  let dictateBtn = null;
  let liveEl = null;
  let chipsEl = null;
  if (wrap) {
    wrap.classList.add('hh-laptop-exam-sync-wrap');
    liveEl = document.createElement('div');
    liveEl.className = 'hh-laptop-dictate-live hh-laptop-only';
    liveEl.setAttribute('aria-live', 'polite');

    chipsEl = document.createElement('div');
    chipsEl.className = 'hh-laptop-vocab-chips hh-laptop-only-flex';

    const syncBar = document.createElement('div');
    syncBar.className = 'hh-laptop-exam-sync-bar hh-laptop-only-flex';
    syncBar.innerHTML = `
      <div class="hh-laptop-box-meta">
        <span class="hh-laptop-save-status"><i class="fa-solid fa-laptop"></i> Linked to Export My Work${meta.required === false ? ' (Optional Extra Practice)' : ''}</span>
        <span class="hh-laptop-word-count">0 words</span>
      </div>
      <div class="hh-laptop-footer-right" style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <button type="button" class="hh-laptop-dictate-btn hh-quick-tip" aria-pressed="false" data-hh-tip="Speak your answer straight into this box (UK English, auto-saves to Word).">
          <i class="fa-solid fa-microphone"></i> <span>Dictate</span>
        </button>
        <div class="hh-laptop-coach-actions"></div>
      </div>
    `;
    const panelEl = document.createElement('div');
    panelEl.className = 'hh-laptop-coach-panel hh-laptop-only';
    panelEl.hidden = true;
    dictateBtn = syncBar.querySelector('.hh-laptop-dictate-btn');
    ta.insertAdjacentElement('afterend', panelEl);
    ta.insertAdjacentElement('afterend', syncBar);
    ta.insertAdjacentElement('afterend', chipsEl);
    ta.insertAdjacentElement('afterend', liveEl);
    attachCoachControlsToBox({
      actionsEl: syncBar.querySelector('.hh-laptop-coach-actions'),
      panelEl,
      textarea: ta,
      meta,
    });
  }
  wireTextareaAutoSave(ta, meta);
  wireDictationControls({ textarea: ta, btn: dictateBtn, liveEl, chipsEl, meta });
}

function createWriteTriggerPill(qMeta, extraClass = '') {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `hh-write-trigger-pill hh-laptop-only-flex${extraClass ? ` ${extraClass}` : ''}`;
  btn.setAttribute('data-hh-write-q', String(qMeta.questionId || ''));
  btn.setAttribute('data-status', 'not_started');
  btn.title = `Open Writing Workspace for ${qMeta.questionLabel || qMeta.questionId}`;
  btn.innerHTML = `<span class="hh-write-status-dot" aria-hidden="true"></span><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i><span class="hh-write-pill-lbl">Write</span><span class="hh-write-pill-wc" hidden></span>`;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    ensureWritingWorkspace().openQuestion(qMeta.questionId, { triggerEl: btn });
  });
  ensureWritingWorkspace().registerTriggerPill(qMeta.questionId, btn);
  return btn;
}

function injectStickyBarTypingPill(container) {
  document.querySelectorAll('#hh-bar-typing-pill').forEach((el) => el.remove());
  const utilsHost =
    container.querySelector('.sticky-lesson-header.hh-lesson-bar-v2 .hh-bar-utils') ||
    container.querySelector('.ocr-sticky-dock > div');
  if (!utilsHost) return;

  const pill = document.createElement('div');
  pill.id = 'hh-bar-typing-pill';
  pill.className = 'hh-laptop-only-flex no-print';
  pill.setAttribute('role', 'group');
  pill.setAttribute('aria-label', 'Typing Mode controls');
  pill.innerHTML = `
    <button type="button" id="hh-bar-typing-open-btn" class="hh-bar-typing-open-btn" title="Open Writing Workspace &amp; Export Checklist">
      <span class="hh-bar-typing-dot" aria-hidden="true"></span>
      <span id="hh-bar-typing-pill-text"><span class="hh-typing-on-prefix">Typing: ON</span><span class="hh-typing-short-prefix">Typing</span> (0/0)</span>
    </button>
    <button type="button" id="hh-bar-typing-off-btn" class="hh-bar-typing-off-btn" title="Turn off Typing Mode" aria-label="Turn off Typing Mode">
      <i class="fa-solid fa-xmark" aria-hidden="true"></i>
    </button>
  `;
  pill.querySelector('#hh-bar-typing-open-btn')?.addEventListener('click', () => {
    ensureWritingWorkspace().toggleOrOpen();
  });
  pill.querySelector('#hh-bar-typing-off-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLaptopModeEnabled(false);
  });
  utilsHost.prepend(pill);
}

function injectTypingBoxes(container, ctx) {
  container
    .querySelectorAll(
      '.hh-laptop-box, .hh-laptop-exam-sync-bar, .hh-laptop-coach-panel, .hh-laptop-dictate-live, .hh-laptop-vocab-chips, .hh-write-trigger-pill',
    )
    .forEach((el) => el.remove());

  const ws = ensureWritingWorkspace();
  ws.clearTriggers();
  document.body?.classList.add('hh-wave2-workspace-ready');

  const stages = Array.isArray(ctx.lesson?.workbook_stages) ? ctx.lesson.workbook_stages : [];
  const registeredQuestions = [];
  const registerQ = (meta) => {
    registeredQuestions.push({
      questionId: meta.questionId,
      questionType: meta.questionType === 'exam' ? 'exam' : 'check',
      questionLabel: meta.questionLabel,
      questionText: meta.questionText,
      stageNum: meta.stageNum,
      stripIndex: meta.stripIndex,
      required: meta.required !== false,
      anchorEl: meta.anchorEl || null,
    });
  };

  // A. OCR Ancient History Check Questions (inside .ocr-beat-station)
  const ocrStations = container.querySelectorAll('article.ocr-beat-station');
  if (ocrStations.length > 0) {
    ocrStations.forEach((station, idx) => {
      const stageNum = Number(station.getAttribute('data-stage-num')) || idx + 1;
      const stg = stages[stageNum - 1] || {};
      const qText = String(stg.question || '').trim();
      if (!qText) return;

      const qMeta = {
        ...ctx,
        questionId: `check_${stageNum}`,
        questionType: 'check',
        questionLabel: `Check Beat ${stageNum}`,
        questionText: qText,
        stageNum,
        unitData: ctx.unitData,
        required: true,
        anchorEl: station,
      };
      registerQ(qMeta);
      const pill = createWriteTriggerPill(qMeta);
      const headerActions =
        station.querySelector('.stage-spotlight-btn, [data-action="open-stage-spotlight"], .btn-stage-spotlight')?.parentElement ||
        station.firstElementChild;
      if (headerActions) headerActions.appendChild(pill);
    });

    // Bind OCR Exam Practice strips cleanly with docked Write triggers
    const ocrExamStation = container.querySelector('#ocr-exam-practice-station');
    if (ocrExamStation) {
      const examTextareas = ocrExamStation.querySelectorAll('textarea[id$="_input"]');
      examTextareas.forEach((ta, idx) => {
        const detailsEl = ta.closest('details');
        const summaryEl = detailsEl?.querySelector('summary');
        const summaryText = summaryEl?.innerText || `Exam Task ${idx + 1}`;
        const cleanQ = summaryText
          .replace(/Practise\s*&\s*WAGOLL\s*▾?/i, '')
          .replace(/\s+/g, ' ')
          .trim();

        const qMeta = {
          ...ctx,
          questionId: `exam_${idx + 1}`,
          questionType: 'exam',
          questionLabel: `Exam Task ${idx + 1}`,
          questionText: cleanQ,
          stripIndex: idx,
          unitData: ctx.unitData,
          required: true,
          anchorEl: detailsEl || ta.parentElement,
        };
        registerQ(qMeta);
        const pill = createWriteTriggerPill(qMeta);
        if (summaryEl) {
          summaryEl.appendChild(pill);
        } else if (detailsEl) {
          detailsEl.prepend(pill);
        }
      });
    }
    ctx.questions = registeredQuestions;
    saveLessonSchema(ctx, registeredQuestions);
    injectStickyBarTypingPill(container);
    ws.syncTriggerPills();
    return;
  }

  // B. Standard GCSE / KS3 / KS2 Narrative Check Questions (.workbook-stage-question-banner)
  const stageBanners = container.querySelectorAll('.workbook-stage-question-banner');
  stageBanners.forEach((banner, idx) => {
    const idMatch = String(banner.id || '').match(/(\d+)/);
    const stageNum = idMatch ? Number(idMatch[1]) : idx + 1;
    const qText =
      banner.querySelector('.stage-banner-question')?.textContent?.trim() ||
      stages[stageNum - 1]?.question ||
      `Stage ${stageNum} Question`;

    const qMeta = {
      ...ctx,
      questionId: `check_${stageNum}`,
      questionType: 'check',
      questionLabel: `Stage ${stageNum}`,
      questionText: qText,
      stageNum,
      unitData: ctx.unitData,
      required: true,
      anchorEl: banner,
    };
    registerQ(qMeta);
    const pill = createWriteTriggerPill(qMeta);
    const actionsSlot = banner.querySelector('.narrative-chunk-audio') || banner.querySelector('.stage-header-single-row') || banner;
    actionsSlot.appendChild(pill);
  });

  // C. Standard Exam / Workbook Tasks (details.wb-question-strip)
  const wbStrips = container.querySelectorAll('details.wb-question-strip');
  wbStrips.forEach((strip, idx) => {
    const workspace = strip.querySelector('.wb-writing-workspace') || strip.querySelector('.wb-strip-body');
    if (!workspace) return;
    const isBlueExtra = strip.classList.contains('wb-strip-blue');
    const tariff = strip.querySelector('.wb-tariff-pill')?.textContent?.trim() || '';
    const stem =
      strip.querySelector('.wb-stem-preview')?.textContent?.trim() || `Exam Task ${idx + 1}`;
    const label = tariff
      ? `${isBlueExtra ? 'Extra Practice' : 'Workbook Task'} ${idx + 1} (${tariff})`
      : `${isBlueExtra ? 'Extra Practice' : 'Workbook Task'} ${idx + 1}`;

    const qMeta = {
      ...ctx,
      questionId: `exam_${idx + 1}`,
      questionType: 'exam',
      questionLabel: label,
      questionText: stem,
      stripIndex: idx,
      isBlueExtra,
      unitData: ctx.unitData,
      required: !isBlueExtra,
      anchorEl: strip,
    };
    registerQ(qMeta);
    const summaryEl = strip.querySelector(':scope > summary');
    const pill = createWriteTriggerPill(qMeta);
    if (summaryEl) {
      summaryEl.appendChild(pill);
    } else {
      workspace.prepend(pill);
    }
  });

  // D. Standalone Extended Writing / Written Assessments outside wb-question-strip
  const standaloneBoxes = container.querySelectorAll(
    '.extended-writing-box, .extended-writing-task-card',
  );
  let extIdx = 0;
  standaloneBoxes.forEach((card) => {
    if (card.closest('details.wb-question-strip')) return;
    if (card.closest('.cme-source-drawer, .source-card, .primary-source-card')) return;
    extIdx += 1;
    const promptEl = card.querySelector('.extended-writing-prompt, h4, h3, p');
    const stem = (promptEl?.textContent || `Extended Writing Task ${extIdx}`).replace(/\s+/g, ' ').trim();
    const qMeta = {
      ...ctx,
      questionId: `ext_${extIdx}`,
      questionType: 'exam',
      questionLabel: `Written Assessment ${extIdx}`,
      questionText: stem,
      unitData: ctx.unitData,
      required: true,
      anchorEl: card,
    };
    registerQ(qMeta);
    card.appendChild(createWriteTriggerPill(qMeta, 'hh-write-trigger-pill--inline'));
  });

  // E. Essay Planning Matrix Scratchpads (.essay-planning-card)
  const planCards = container.querySelectorAll('.essay-planning-card');
  let planIdx = 0;
  planCards.forEach((card) => {
    const existingTa = card.querySelector('textarea.student-answer-input');
    if (!existingTa) return;
    planIdx += 1;
    const stem =
      card.querySelector('div[style*="font-weight: 700"]')?.textContent?.replace(/\s+/g, ' ').trim() ||
      'Essay Planning Scratchpad';
    const qMeta = {
      ...ctx,
      questionId: `plan_${planIdx}`,
      questionType: 'exam',
      questionLabel: 'Essay Planning Scratchpad',
      questionText: stem,
      unitData: ctx.unitData,
      required: false,
      anchorEl: card,
    };
    registerQ(qMeta);
    card.appendChild(createWriteTriggerPill(qMeta, 'hh-write-trigger-pill--inline'));
  });

  ctx.questions = registeredQuestions;
  saveLessonSchema(ctx, registeredQuestions);
  injectStickyBarTypingPill(container);
  ws.syncTriggerPills();
}

function injectExportDrawer(container) {
  container.querySelectorAll('#hh-laptop-export-drawer').forEach((el) => el.remove());

  const meta = getPupilMeta();
  const drawer = document.createElement('section');
  drawer.id = 'hh-laptop-export-drawer';
  drawer.className = 'hh-laptop-export-drawer hh-laptop-only no-print';
  drawer.innerHTML = `
    <div class="hh-laptop-export-header">
      <div>
        <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#c7d2fe;">
          <i class="fa-solid fa-shield-halved"></i> Zero-Backend &bull; Saved Privately on This Device
        </div>
        <h3 style="margin:3px 0 0 0;font-size:1.15rem;font-weight:800;color:#ffffff;">
          Export My Work
        </h3>
      </div>
      <span style="font-size:0.76rem;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.28);padding:4px 10px;border-radius:999px;font-weight:700;">
        Laptop Mode Active
      </span>
    </div>

    <div class="hh-laptop-export-body">
      <div id="hh-laptop-backup-nudge" class="hh-laptop-backup-nudge">
        <span>
          <i class="fa-solid fa-cloud-arrow-down" style="color:#d97706;margin-right:5px;"></i>
          You have <strong class="hh-laptop-nudge-count">5</strong> lessons saved on this laptop — save a quick <strong>.json</strong> backup to OneDrive or Google Drive in case your device is swapped.
        </span>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="hh-laptop-mini-btn" id="hh-laptop-nudge-save" style="border-color:#d97706;color:#92400e;">
            <i class="fa-solid fa-download"></i> Save Backup Now
          </button>
          <button type="button" class="hh-laptop-mini-btn" id="hh-laptop-nudge-dismiss" title="Remind me later">Later</button>
        </div>
      </div>

      <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#475569;margin-bottom:6px;">
        1. Choose What to Export
      </div>
      <div class="hh-laptop-scope-bar" role="radiogroup" aria-label="Export Scope">
        <button type="button" class="hh-laptop-scope-btn is-active" data-scope="lesson">
          <i class="fa-solid fa-file-lines" style="color:#4f46e5;"></i> This Lesson
          <small>Answers typed on this page</small>
        </button>
        <button type="button" class="hh-laptop-scope-btn" data-scope="today">
          <i class="fa-solid fa-calendar-day" style="color:#0d9488;"></i> Today
          <small>Double lessons &amp; catch-up</small>
        </button>
        <button type="button" class="hh-laptop-scope-btn" data-scope="unit">
          <i class="fa-solid fa-book" style="color:#b45309;"></i> Whole Unit
          <small>Digital Exercise Book (Lessons 1–12)</small>
        </button>
      </div>

      <div id="hh-laptop-scope-summary" style="font-size:0.86rem;margin-bottom:10px;padding:8px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;"></div>

      <label class="hh-laptop-gap-toggle">
        <input type="checkbox" id="hh-laptop-include-gaps" />
        <span>Include full blank boxes for unanswered questions <span style="color:#64748b;">(unticked = clean assessment sheet with compact gap links)</span></span>
      </label>
      ${
        !isKs2ActiveContext(activeContext?.unitId, activeContext?.unitData)
          ? `
      <label class="hh-laptop-gap-toggle" style="display:flex;margin-bottom:12px;">
        <input type="checkbox" id="hh-laptop-precision-toggle" ${isPrecisionDictateEnabled() ? 'checked' : ''} />
        <span><strong>Precision History Dictation</strong> (Gemini Live Transcribe &mdash; cleaner spelling for specialist names like <em>Stresemann</em> &amp; <em>Walsingham</em>)</span>
      </label>
      `
          : ''
      }

      <div class="hh-laptop-meta-inputs">
        <input type="text" id="hh-laptop-pupil-name" value="${escHtml(meta.name)}" placeholder="First Name or Initials (wipes when browser closes)" aria-label="Pupil Name" />
        <input type="text" id="hh-laptop-pupil-class" value="${escHtml(meta.className)}" placeholder="Class / Group (optional)" aria-label="Class or Group" />
      </div>

      <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#475569;margin-bottom:4px;">
        2. Save, Print or Hand In
      </div>
      <div class="hh-laptop-action-row">
        <button type="button" class="hh-laptop-action-btn slate" id="hh-laptop-btn-print">
          <i class="fa-solid fa-print"></i> Print to Stick in Book
        </button>
        <button type="button" class="hh-laptop-action-btn teal" id="hh-laptop-btn-copy">
          <i class="fa-solid fa-copy"></i> Copy Cleanly
        </button>
        <button type="button" class="hh-laptop-action-btn primary" id="hh-laptop-btn-word">
          <i class="fa-solid fa-file-word"></i> Download Word (.doc)
        </button>
      </div>

      <div id="hh-laptop-export-feedback" class="hh-laptop-feedback" role="status" aria-live="polite"></div>

      <details class="hh-laptop-transfer-details">
        <summary>
          <i class="fa-solid fa-right-left" style="color:#4f46e5;"></i>
          <span>Switching to a new laptop? Transfer all saved work (.json backup) ▾</span>
        </summary>
        <div class="hh-laptop-transfer-row">
          <span style="flex:1 1 240px;">
            Download one portable <strong>.json</strong> backup file to your OneDrive, Google Drive, or USB stick, then restore it on your new laptop to bring every saved lesson across.
          </span>
          <button type="button" class="hh-laptop-mini-btn" id="hh-laptop-btn-backup">
            <i class="fa-solid fa-download"></i> Download Backup (.json)
          </button>
          <button type="button" class="hh-laptop-mini-btn" id="hh-laptop-btn-restore">
            <i class="fa-solid fa-upload"></i> Restore Backup (.json)
          </button>
          <input type="file" id="hh-laptop-restore-input" accept=".json,application/json" style="display:none;" />
        </div>
      </details>
    </div>
  `;

  // Wire scope buttons
  drawer.querySelectorAll('.hh-laptop-scope-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      drawer.querySelectorAll('.hh-laptop-scope-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      updateExportDrawerSummary();
    });
  });

  // Wire pupil name/class persistence
  const nameInput = drawer.querySelector('#hh-laptop-pupil-name');
  const classInput = drawer.querySelector('#hh-laptop-pupil-class');
  const syncMeta = () => savePupilMeta({ name: nameInput.value, className: classInput.value });
  nameInput.addEventListener('input', syncMeta);
  classInput.addEventListener('input', syncMeta);

  // Wire export actions
  drawer.querySelector('#hh-laptop-btn-print').addEventListener('click', () => handlePrintExport(getActiveScope()));
  drawer.querySelector('#hh-laptop-btn-copy').addEventListener('click', () => handleCopyExport(getActiveScope()));
  drawer.querySelector('#hh-laptop-btn-word').addEventListener('click', () => handleWordExport(getActiveScope()));

  const precisionCb = drawer.querySelector('#hh-laptop-precision-toggle');
  if (precisionCb) {
    precisionCb.addEventListener('change', () => {
      stopActiveDictation();
      setPrecisionDictateEnabled(precisionCb.checked);
      showDrawerStatus(
        precisionCb.checked
          ? 'Precision History Dictation enabled for Dictate buttons on this device.'
          : 'Switched back to free UK browser dictation ($0.00).',
        'success',
      );
    });
  }

  // Wire backup nudge actions
  drawer.querySelector('#hh-laptop-nudge-save').addEventListener('click', () => exportBackupJson());
  drawer.querySelector('#hh-laptop-nudge-dismiss').addEventListener('click', () => {
    try {
      localStorage.setItem(BACKUP_NUDGE_DISMISSED_KEY, new Date().toISOString());
    } catch (_) {}
    updateBackupNudgeUI();
  });

  // Wire portable JSON backup & restore
  drawer.querySelector('#hh-laptop-btn-backup').addEventListener('click', () => exportBackupJson());
  const fileInput = drawer.querySelector('#hh-laptop-restore-input');
  drawer.querySelector('#hh-laptop-btn-restore').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importBackupJsonText(String(reader.result || ''));
      fileInput.value = '';
    };
    reader.readAsText(file);
  });

  const ocrShell = container.querySelector('#ocr-lesson-root');
  if (ocrShell) {
    ocrShell.appendChild(drawer);
  } else {
    container.appendChild(drawer);
  }

  updateExportDrawerSummary();
}

function handleDeepLinkFromUrl(container) {
  if (typeof window === 'undefined' || !container) return;
  try {
    const params = new URLSearchParams(window.location.search);
    const wantsLaptop = params.get('laptop') === '1';
    const targetQ = params.get('q');
    if (!wantsLaptop && !targetQ) return;

    // Wait until the requested lesson is actually rendered before consuming ?q= / ?laptop=
    // (on boot, switchView('lessons') may render Lesson 1 briefly before main.js jumps to Lesson N).
    const reqLessonRaw = String(params.get('lesson') || '').trim();
    if (reqLessonRaw && activeContext) {
      const reqNum = /^\d+$/.test(reqLessonRaw) ? Number(reqLessonRaw) : null;
      const curNum = Number(activeContext.lessonNum);
      const curSlug = String(activeContext.lesson?.slug || '').trim();
      const curId = String(activeContext.lessonId || '').trim();
      const matchesNum = reqNum !== null && curNum === reqNum;
      const matchesSlug = reqLessonRaw === curSlug || reqLessonRaw === curId;
      if (!matchesNum && !matchesSlug) return;
    }

    if ((wantsLaptop || targetQ) && !isLaptopModeEnabled()) {
      setLaptopModeEnabled(true);
    }

    if (targetQ) {
      // Prevent renderLessonByIndex's post-render scrollToTop(true) from cancelling our jump
      window._hhPendingLaptopDeepLink = true;
      setTimeout(() => {
        window._hhPendingLaptopDeepLink = false;
      }, 1500);

      const safeQ = targetQ.replace(/[^a-zA-Z0-9_-]/g, '');
      const pillBtn = container.querySelector(`[data-hh-write-q="${safeQ}"]`);
      if (pillBtn) {
        setTimeout(() => {
          ensureWritingWorkspace().openQuestion(safeQ, { triggerEl: pillBtn });
        }, 260);
      }
      const ta = container.querySelector(`[data-hh-question-id="${safeQ}"]`);
      if (ta) {
        let cur = ta.parentElement;
        while (cur && cur !== container) {
          if (cur.tagName === 'DETAILS') cur.open = true;
          cur = cur.parentElement;
        }

        // Scroll to the full narrative block (for Stage check questions) or the Workbook Task card
        const isCheckQ = safeQ.startsWith('check_');
        const narrativeAnchor = isCheckQ
          ? ta.closest('.narrative-block-card, .narrative-block, article.ocr-beat-station') ||
            ta.closest('.hh-laptop-box')?.previousElementSibling
          : null;
        const highlightHost =
          ta.closest('.hh-laptop-box, details.wb-question-strip, .extended-writing-box, .extended-writing-task-card') ||
          ta;
        const scrollTarget = narrativeAnchor || highlightHost;

        scrollTarget.classList.add('hh-laptop-deep-target');
        setTimeout(() => {
          requestAnimationFrame(() => {
            scrollTarget.scrollIntoView({ behavior: 'smooth', block: isCheckQ ? 'start' : 'center' });
            highlightHost.classList.remove('hh-laptop-pulse');
            void highlightHost.offsetWidth;
            highlightHost.classList.add('hh-laptop-pulse');
            if (ta.classList.contains('hh-laptop-textarea')) autoResizeTextarea(ta);
            setTimeout(() => {
              try {
                ta.focus({ preventScroll: true });
              } catch (_) {
                ta.focus();
              }
            }, 380);
          });
        }, 180);
      }
    }

    // Clean deep-link params so refresh doesn't repeatedly hijack scroll
    if (window.history?.replaceState) {
      const cleaned = new URL(window.location.href);
      cleaned.searchParams.delete('q');
      cleaned.searchParams.delete('laptop');
      window.history.replaceState(window.history.state, '', cleaned.toString());
    }
  } catch (_) {}
}

export function initLaptopModeForLesson({ container, unitData, unitId, lesson, lessonIndex }) {
  if (typeof document === 'undefined' || !container || !lesson) return;
  stopActiveDictation();
  resetLessonCoachSession();
  closeSmartPaperLensIfOpen();
  workspaceCtrl?.closeDock?.();
  initGlobalLaptopModeHeader();

  const cleanUnitTitle = String(unitData?.title || unitId || 'History Unit')
    .replace(/^(?:Paper \d+:?|KS3:?|KS2:?|GCSE[^:]*:?)\s*/i, '')
    .trim();

  activeContext = {
    unitId: String(unitId || unitData?.id || 'unit'),
    unitTitle: cleanUnitTitle,
    lessonNum: Number(lessonIndex) + 1,
    lessonId: String(lesson.id || `lesson_${Number(lessonIndex) + 1}`),
    lessonTitle: String(lesson.title || `Lesson ${Number(lessonIndex) + 1}`),
    lesson,
    unitData,
    vocabTerms: buildLessonVocabTerms(unitData, lesson),
    questions: [],
  };

  injectTypingBoxes(container, activeContext);
  initSmartPaperLensForLesson({ container, activeContext });
  injectExportDrawer(container);
  syncHeaderControls();
  handleDeepLinkFromUrl(container);
}

if (typeof window !== 'undefined') {
  window.hhLaptopMode = {
    isEnabled: isLaptopModeEnabled,
    setEnabled: setLaptopModeEnabled,
    getStore: getLaptopWorkStore,
    saveRecord: saveLaptopWorkRecord,
    refreshInputs: refreshVisibleInputsFromStore,
    openQuestion: (qId, opts) => ensureWritingWorkspace().openQuestion(qId, opts),
    closeWorkspace: () => workspaceCtrl?.closeDock?.(),
    openExportTab: () => ensureWritingWorkspace().openExportTab(),
    exportBackupJson,
    importBackupJsonText,
    initForLesson: initLaptopModeForLesson,
    initHeader: initGlobalLaptopModeHeader,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalLaptopModeHeader);
  } else {
    initGlobalLaptopModeHeader();
  }
}
