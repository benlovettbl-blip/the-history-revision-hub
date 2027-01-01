/**
 * HistoryStep — Homework & Active Revision Studio
 *
 * Calm, bright, 3-click teacher workflow designed for zero-login adoption and full UK VLE compatibility:
 *   1. Quick `HW` Slide-Over Drawer inside any lesson or Unit Overview (Lesson HW | Revision HW)
 *   2. Dedicated 2-Panel Homework Studio & Teacher Diary (?view=homework-studio) with cross-unit Spaced Revision
 *   3. Dual-format VLE Clipboard Engine:
 *        - Rich Links (School VLE, Microsoft Teams)
 *        - Plain Text + 1-Click Checklist Link (ClassCharts, Google Classroom, Arbor, Bromcom)
 *   4. Stateless Pupil "Tonight's Homework" Checklist Banner (?hw=...) — zero login, zero PII
 */

import { state } from './state.js';
import { ensureUnitLoaded } from './storage.js';
import { getNormalizedExamQuestions } from './engine/exam_practice_adapter.js';
import {
  UNIT_RESOURCES_CATALOG,
  getUnitCatalogEntry,
  isStaffModeActive,
} from './data/unit_resources_catalog.js';
import {
  UNIT_TITLE_REGISTRY,
  getCanonicalUnitTitle,
  getBoardQualifiedUnitTitle,
  resolveCanonicalUnitId,
} from './data/unit_titles.js';
import {
  SITE_ORIGIN,
  getCleanPathForLesson,
  getCleanPathForUnit,
} from './data/seo_routes.js';
import { getLessonTextbookLocator } from './digital_textbook_reader.js';
import { getWorkbookPageAnchor } from './engine/workbook_page_map.js';
import { isExerciseBookMode } from './engine/school_config.js';
import { buildPublicShareUrl, showShareToast } from './engine/share_utils.js';
import { getAssetUrl } from './engine/assets.js';
import {
  preloadExtensionIndex,
  getExtensionsForLessonSync,
} from './extension_registry.js';
import {
  hasVerifiedStaffSession,
  verifyStaffPasskeyAsync,
  getStaffSyncAuthHeader,
} from './engine/staff_auth.js';
import {
  getUnifiedTeacherClasses,
  syncHwRosterIntoBookmarks,
} from './engine/teacher_roster_sync.js';

const DIARY_STORAGE_KEY = 'hh_teacher_homework_diary_v1';
const CLASSES_STORAGE_KEY = 'hh_hw_saved_classes_v1';
const CLASS_ROSTER_STORAGE_KEY = 'hh_hw_class_roster_v1';
const VLE_MODE_STORAGE_KEY = 'hh_hw_vle_mode_v1';
const ACTIVE_MISSION_SESSION_KEY = 'hh_active_hw_mission_v1';
const PUPIL_PROGRESS_PREFIX = 'hh_hw_done_';

let studioState = null;
let diaryCloudStatus = { state: 'idle', message: '', updatedAt: 0 };
let diaryShowClassManager = false;
let diaryShowBackfillForm = false;
let diaryBackfillDraft = null;

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtmlTags(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCompactTaskBadge(rawBadge, title) {
  const b = stripHtmlTags(rawBadge || '');
  if (!b) return '';
  const tLow = stripHtmlTags(title || '').toLowerCase();
  const bLow = b.toLowerCase();
  // If the tariff/badge is already identical to or inside the title, extract just a compact time/mark chip
  if (bLow === tLow || tLow.includes(bLow) || b.length > 26) {
    const mMatch = b.match(/(\d+\s*(?:marks?|m|mins?|minutes?))/i);
    if (mMatch) return mMatch[1];
    return b.length > 26 ? '' : b;
  }
  return b;
}

function truncateText(str, maxLen = 84) {
  const s = stripHtmlTags(str);
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1).trim()}…`;
}

function getCompactUnitTitle(unitId, fallback = '') {
  const full = getCanonicalUnitTitle(unitId, fallback);
  if (!full) return '';
  let compact = full.replace(/\s*\([^)]*\d{3,4}[^)]*\)\s*$/g, '').trim();
  compact = compact
    .replace(/^Medicine in Britain\s*(?:&|and)\s*the Western Front$/i, 'Medicine & Western Front')
    .replace(/^The USA:\s*Conflict at Home\s*(?:&|and)\s*Abroad$/i, 'USA: Conflict at Home & Abroad')
    .replace(/^Water\s*(?:&|and)\s*Sanitation Through Time$/i, 'Water & Sanitation');
  return compact || full;
}

function getAppOrigin() {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return window.location.origin;
    }
    if (
      host === 'historystep.co.uk' ||
      host.endsWith('.historystep.co.uk') ||
      host === 'historyrevisionhub.co.uk' ||
      host.endsWith('.historyrevisionhub.co.uk')
    ) {
      return window.location.origin;
    }
  }
  return SITE_ORIGIN;
}

function toRelativeAppUrl(fullUrl) {
  const origin = getAppOrigin();
  const s = String(fullUrl || '');
  if (s.startsWith(origin)) {
    return s.slice(origin.length) || '/';
  }
  return s;
}

function toAbsoluteAppUrl(maybeRel) {
  const s = String(maybeRel || '').trim();
  if (!s) return getAppOrigin();
  if (/^https?:\/\//i.test(s)) return s;
  return new URL(s.startsWith('/') ? s : `/${s}`, getAppOrigin()).toString();
}

function isKs2Unit(unitId, unitData = null) {
  const id = String(unitId || unitData?.id || '').toLowerCase();
  return Boolean(
    unitData?.is_ks2 ||
      unitData?.keyStage === 'KS2' ||
      unitData?.key_stage === 'KS2' ||
      id.startsWith('ks2_'),
  );
}

function isKs3Unit(unitId, unitData = null) {
  const id = resolveCanonicalUnitId(unitId);
  if (isKs2Unit(id, unitData)) return false;
  const reg = UNIT_TITLE_REGISTRY[id];
  if (reg && reg.stage === 'ks3') return true;
  if (reg && (reg.stage === 'gcse' || reg.stage === 'aqa-gcse' || reg.stage === 'ocr-ancient' || reg.stage === 'cie-igcse' || reg.stage === 'edexcel-igcse')) {
    return false;
  }
  return Boolean(
    unitData?.is_ks3 ||
      unitData?.keyStage === 'KS3' ||
      unitData?.key_stage === 'KS3' ||
      (!unitData?.isGCSE && !unitData?.is_gcse && !unitData?.is_aqa && !unitData?.is_ocr_ancient),
  );
}

function getSavedVleMode() {
  try {
    const v = localStorage.getItem(VLE_MODE_STORAGE_KEY);
    return v === 'plain' ? 'plain' : 'rich';
  } catch (_) {
    return 'rich';
  }
}

function setSavedVleMode(mode) {
  try {
    localStorage.setItem(VLE_MODE_STORAGE_KEY, mode === 'plain' ? 'plain' : 'rich');
  } catch (_) {}
}

const rotationUnitLessonsCache = new Map();
const rotationUnitLoading = new Set();

function normalizeRevisionPool(rawPool) {
  if (!Array.isArray(rawPool)) return [];
  const seen = new Set();
  const out = [];
  for (const rawId of rawPool) {
    const clean = String(rawId || '').trim();
    if (!clean) continue;
    const canon = resolveCanonicalUnitId(clean);
    if (!canon || seen.has(canon)) continue;
    seen.add(canon);
    out.push(canon);
    if (out.length >= 8) break;
  }
  return out;
}

export function loadClassRoster() {
  try {
    let base = [];
    const raw = localStorage.getItem(CLASS_ROSTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        base = parsed
          .map((item) =>
            typeof item === 'string'
              ? { name: item.trim().slice(0, 24), unitId: '', revisionPool: [] }
              : {
                  name: String(item?.name || '').trim().slice(0, 24),
                  unitId: String(item?.unitId || '').trim(),
                  revisionPool: normalizeRevisionPool(item?.revisionPool),
                },
          )
          .filter((x) => x.name);
      }
    } else {
      // Migrate legacy string list if present
      const legacyRaw = localStorage.getItem(CLASSES_STORAGE_KEY);
      const legacy = legacyRaw ? JSON.parse(legacyRaw) : [];
      if (Array.isArray(legacy) && legacy.length > 0) {
        base = legacy
          .filter((x) => typeof x === 'string' && x.trim())
          .map((name) => ({ name: name.trim().slice(0, 24), unitId: '', revisionPool: [] }));
      }
    }

    // Merge unified Dashboard `My Classes` entries non-destructively
    const unified = getUnifiedTeacherClasses();
    const map = new Map();
    base.forEach((c) => {
      map.set(c.name.toLowerCase(), { ...c, lessonIndex: 0 });
    });
    unified.forEach((u) => {
      const key = u.name.toLowerCase();
      const prev = map.get(key);
      if (prev) {
        if (!prev.unitId && u.unitId) prev.unitId = u.unitId;
        prev.revisionPool = normalizeRevisionPool([...prev.revisionPool, ...(u.revisionPool || [])]);
        prev.lessonIndex = Number.isFinite(u.lessonIndex) ? u.lessonIndex : 0;
      } else {
        map.set(key, {
          name: u.name,
          unitId: u.unitId || '',
          revisionPool: normalizeRevisionPool(u.revisionPool),
          lessonIndex: Number.isFinite(u.lessonIndex) ? u.lessonIndex : 0,
        });
      }
    });
    return Array.from(map.values()).slice(0, 24);
  } catch (_) {}
  return [];
}

function saveClassRoster(roster, { skipCloud = false } = {}) {
  const seen = new Set();
  const clean = [];
  for (const item of roster || []) {
    const name = String(typeof item === 'string' ? item : item?.name || '').trim().slice(0, 24);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push({
      name,
      unitId: typeof item === 'object' && item?.unitId ? resolveCanonicalUnitId(item.unitId) : '',
      revisionPool: typeof item === 'object' ? normalizeRevisionPool(item?.revisionPool) : [],
    });
    if (clean.length >= 24) break;
  }
  try {
    localStorage.setItem(CLASS_ROSTER_STORAGE_KEY, JSON.stringify(clean));
    localStorage.setItem(CLASSES_STORAGE_KEY, JSON.stringify(clean.map((c) => c.name)));
  } catch (_) {}
  syncHwRosterIntoBookmarks(clean, (uid) => getCompactUnitTitle(uid, uid));
  if (!skipCloud) {
    pushDiaryToCloud();
  }
  return clean;
}

function getSavedClasses() {
  return loadClassRoster().map((c) => c.name);
}

function getClassRosterItem(clsName) {
  const target = String(clsName || '').trim().toLowerCase();
  if (!target) return null;
  return loadClassRoster().find((c) => c.name.toLowerCase() === target) || null;
}

function addUnitToClassRevisionPool(clsName, unitId) {
  const cleanName = String(clsName || '').trim().slice(0, 24);
  const canonUnit = unitId ? resolveCanonicalUnitId(unitId) : '';
  if (!cleanName || !canonUnit) return false;
  const roster = loadClassRoster();
  let item = roster.find((c) => c.name.toLowerCase() === cleanName.toLowerCase());
  if (!item) {
    item = { name: cleanName, unitId: '', revisionPool: [] };
    roster.push(item);
  }
  const pool = normalizeRevisionPool(item.revisionPool);
  if (!pool.includes(canonUnit)) {
    if (pool.length >= 8) {
      showShareToast('Maximum 8 prior units per class rotation.');
      return false;
    }
    pool.push(canonUnit);
  }
  item.revisionPool = pool;
  saveClassRoster(roster);
  ensureRotationPoolUnitsLoaded(pool);
  return true;
}

function removeUnitFromClassRevisionPool(clsName, unitId) {
  const cleanName = String(clsName || '').trim().toLowerCase();
  const canonUnit = unitId ? resolveCanonicalUnitId(unitId) : '';
  if (!cleanName || !canonUnit) return;
  const roster = loadClassRoster();
  const item = roster.find((c) => c.name.toLowerCase() === cleanName);
  if (!item) return;
  item.revisionPool = normalizeRevisionPool(item.revisionPool).filter((u) => u !== canonUnit);
  saveClassRoster(roster);
}

function saveClassLabel(className, unitId = '') {
  const parts = parseClassListString(className);
  if (parts.length === 0) return;
  const roster = loadClassRoster();
  parts.forEach((clean) => {
    const idx = roster.findIndex((c) => c.name.toLowerCase() === clean.toLowerCase());
    if (idx >= 0) {
      if (unitId) roster[idx].unitId = resolveCanonicalUnitId(unitId);
      roster[idx].revisionPool = normalizeRevisionPool(roster[idx].revisionPool);
    } else {
      roster.push({
        name: clean,
        unitId: unitId ? resolveCanonicalUnitId(unitId) : '',
        revisionPool: [],
      });
    }
  });
  saveClassRoster(roster);
}

function parseClassListString(raw) {
  return String(raw || '')
    .split(/[,/\n;]+/)
    .map((s) => s.trim().slice(0, 24))
    .filter(Boolean);
}

function getSelectedClassesFromState(hwState) {
  if (!hwState) return [];
  if (Array.isArray(hwState.selectedClasses) && hwState.selectedClasses.length > 0) {
    return hwState.selectedClasses;
  }
  return parseClassListString(hwState.className);
}

function toggleClassOnState(hwState, cls) {
  if (!hwState || !cls) return;
  const current = getSelectedClassesFromState(hwState);
  const exists = current.some((c) => c.toLowerCase() === cls.toLowerCase());
  const next = exists
    ? current.filter((c) => c.toLowerCase() !== cls.toLowerCase())
    : [...current, cls];
  hwState.selectedClasses = next;
  hwState.className = next.join(' / ');
}

export function loadTeacherHomeworkDiary() {
  try {
    const raw = localStorage.getItem(DIARY_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (_) {
    return [];
  }
}

function saveTeacherHomeworkDiary(entries, { skipCloud = false } = {}) {
  try {
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify((entries || []).slice(0, 150)));
  } catch (_) {}
  if (!skipCloud) {
    pushDiaryToCloud();
  }
}

function addDiaryEntry(entry) {
  const list = loadTeacherHomeworkDiary();
  const next = [entry, ...list].slice(0, 150);
  saveTeacherHomeworkDiary(next);
  return next;
}

async function syncDiaryFromCloud({ silent = true } = {}) {
  if (typeof window === 'undefined' || typeof fetch !== 'function' || !hasVerifiedStaffSession()) {
    return false;
  }
  const authHeader = getStaffSyncAuthHeader();
  if (!authHeader) return false;
  diaryCloudStatus = { ...diaryCloudStatus, state: 'syncing' };
  try {
    const res = await fetch('/api/homework_diary', {
      method: 'GET',
      headers: { 'X-Staff-Auth': authHeader },
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      diaryCloudStatus = { state: 'local', message: 'Local browser only', updatedAt: Date.now() };
      return false;
    }
    const data = await res.json();
    if (!data?.ok) {
      diaryCloudStatus = { state: 'local', message: 'Local browser only', updatedAt: Date.now() };
      return false;
    }
    // Merge remote classes with local classes
    const localClasses = loadClassRoster();
    const remoteClasses = Array.isArray(data.classes) ? data.classes : [];
    const mergedClassMap = new Map();
    [...remoteClasses, ...localClasses].forEach((c) => {
      const name = String(c?.name || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      const prev = mergedClassMap.get(key);
      const localPool = normalizeRevisionPool(prev?.revisionPool);
      const remotePool = normalizeRevisionPool(c?.revisionPool);
      const mergedPool = normalizeRevisionPool([...remotePool, ...localPool]);
      mergedClassMap.set(key, {
        name: prev?.name || name,
        unitId: c?.unitId || prev?.unitId || '',
        revisionPool: mergedPool,
      });
    });
    const mergedClasses = Array.from(mergedClassMap.values());
    if (mergedClasses.length > 0) {
      saveClassRoster(mergedClasses, { skipCloud: true });
    }

    // Merge remote entries with local entries (union by id, newest first)
    const localEntries = loadTeacherHomeworkDiary();
    const remoteEntries = Array.isArray(data.entries) ? data.entries : [];
    const entryMap = new Map();
    [...remoteEntries, ...localEntries].forEach((e) => {
      if (e && e.id) entryMap.set(e.id, e);
    });
    const mergedEntries = Array.from(entryMap.values())
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 150);
    saveTeacherHomeworkDiary(mergedEntries, { skipCloud: true });

    diaryCloudStatus = {
      state: data.synced ? 'synced' : 'local',
      message: data.synced ? 'Synced across devices' : 'Local browser only',
      updatedAt: data.updatedAt || Date.now(),
    };
    if (!silent) {
      showShareToast(
        data.synced
          ? `Homework Diary synced (${mergedClasses.length} classes, ${mergedEntries.length} entries).`
          : 'Loaded local Homework Diary.',
      );
    }
    updateStudioDom();
    return true;
  } catch (_) {
    diaryCloudStatus = { state: 'local', message: 'Local browser only', updatedAt: Date.now() };
    return false;
  }
}

export async function syncTeacherHomeworkCloudOnLogin() {
  return syncDiaryFromCloud({ silent: true });
}

if (typeof window !== 'undefined') {
  window.__hhPushHomeworkRosterToCloud = () => pushDiaryToCloud();
}

async function pushDiaryToCloud() {
  if (typeof window === 'undefined' || typeof fetch !== 'function' || !hasVerifiedStaffSession()) {
    return false;
  }
  const authHeader = getStaffSyncAuthHeader();
  if (!authHeader) return false;
  try {
    const res = await fetch('/api/homework_diary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': authHeader,
      },
      body: JSON.stringify({
        classes: loadClassRoster().map((c) => ({
          name: c.name,
          unitId: c.unitId || '',
          revisionPool: normalizeRevisionPool(c.revisionPool),
        })),
        entries: loadTeacherHomeworkDiary(),
      }),
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) return false;
    const data = await res.json();
    if (data?.ok) {
      diaryCloudStatus = {
        state: data.synced ? 'synced' : 'local',
        message: data.synced ? 'Synced across devices' : 'Local browser only',
        updatedAt: data.updatedAt || Date.now(),
      };
      return true;
    }
  } catch (_) {}
  return false;
}

function getUnitFromStateOrWindow(unitId) {
  const canon = resolveCanonicalUnitId(unitId);
  if (!canon) return null;
  if (state.activeUnitData && resolveCanonicalUnitId(state.selectedUnitId) === canon) {
    return state.activeUnitData;
  }
  const dbEntry = state.db && (state.db[canon] || state.db[unitId]);
  if (dbEntry && !dbEntry._isIndexStub) {
    return dbEntry.data || (dbEntry.lessons ? dbEntry : null);
  }
  if (typeof window !== 'undefined' && window.db) {
    const wEntry = window.db[canon] || window.db[unitId];
    if (wEntry && !wEntry._isIndexStub) {
      return wEntry.data || (wEntry.lessons ? wEntry : null);
    }
  }
  return null;
}

async function fetchUnitDataSafely(unitId) {
  const canon = resolveCanonicalUnitId(unitId);
  const existing = getUnitFromStateOrWindow(canon);
  if (existing) return existing;
  try {
    return await ensureUnitLoaded(canon);
  } catch (_) {
    return null;
  }
}

function extractLessonsMetaFromUnitData(unitId, unitData) {
  const canon = resolveCanonicalUnitId(unitId);
  const rawLessons = Array.isArray(unitData?.lessons)
    ? unitData.lessons
    : Array.isArray(unitData?.subtopics)
      ? unitData.subtopics
      : [];
  const meta = rawLessons.map((lesson, idx) => {
    const rawTitle = stripHtmlTags(lesson?.title || `Lesson ${idx + 1}`);
    const cleanTitle = rawTitle.replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '').trim() || rawTitle;
    const rawQuiz = lesson?.quiz || lesson?.quick_quiz || lesson?.quiz_questions || [];
    const hasQuiz = Array.isArray(rawQuiz) && rawQuiz.length > 0;
    const hasCloze = Boolean(lesson?.vocab_cloze_text && String(lesson.vocab_cloze_text).includes('['));
    return {
      index: idx,
      id: lesson?.id || `lesson_${idx + 1}`,
      title: cleanTitle,
      fullTitle: rawTitle,
      hasStory: true,
      hasQuiz,
      hasCloze,
    };
  });
  rotationUnitLessonsCache.set(canon, meta);
  return meta;
}

function getCachedRotationUnitLessons(unitId) {
  const canon = resolveCanonicalUnitId(unitId);
  if (rotationUnitLessonsCache.has(canon)) {
    return rotationUnitLessonsCache.get(canon);
  }
  const existing = getUnitFromStateOrWindow(canon);
  if (existing) {
    return extractLessonsMetaFromUnitData(canon, existing);
  }
  return null;
}

async function ensureRotationPoolUnitsLoaded(unitIds) {
  const pending = [];
  for (const rawId of unitIds || []) {
    const canon = resolveCanonicalUnitId(rawId);
    if (!canon) continue;
    if (getCachedRotationUnitLessons(canon)) continue;
    if (rotationUnitLoading.has(canon)) continue;
    rotationUnitLoading.add(canon);
    pending.push(
      fetchUnitDataSafely(canon)
        .then((uData) => {
          if (uData) extractLessonsMetaFromUnitData(canon, uData);
        })
        .catch(() => {})
        .finally(() => {
          rotationUnitLoading.delete(canon);
        }),
    );
  }
  if (pending.length > 0) {
    await Promise.all(pending);
    updateStudioDom();
    updateDrawerDom();
  }
}

function computeClassRotationPlan(className, { excludeBursts = [], skipOffset = 0 } = {}) {
  const rosterItem = getClassRosterItem(className);
  const pool = normalizeRevisionPool(rosterItem?.revisionPool);
  if (!className || pool.length === 0) {
    return { className: className || '', pool: [], loading: false, unitStats: [], queue: [] };
  }

  const entries = loadTeacherHomeworkDiary().filter((e) => entryMatchesClass(e, className));
  const lessonHistory = new Map();
  const unitLastAt = new Map();
  const unitTotalBursts = new Map();

  entries.forEach((entry) => {
    const ts = new Date(entry.createdAt || 0).getTime() || 0;
    const bursts = Array.isArray(entry.rotationBursts)
      ? entry.rotationBursts
      : Array.isArray(entry.stateSnapshot?.rotationBursts)
        ? entry.stateSnapshot.rotationBursts
        : [];
    bursts.forEach((b) => {
      if (!b || !b.unitId) return;
      const canonU = resolveCanonicalUnitId(b.unitId);
      const li = typeof b.lessonIndex === 'number' && b.lessonIndex >= 0 ? Math.floor(b.lessonIndex) : 0;
      const key = `${canonU}:${li}`;
      const prev = lessonHistory.get(key) || { count: 0, lastAt: 0 };
      lessonHistory.set(key, {
        count: prev.count + 1,
        lastAt: Math.max(prev.lastAt, ts),
      });
      unitLastAt.set(canonU, Math.max(unitLastAt.get(canonU) || 0, ts));
      unitTotalBursts.set(canonU, (unitTotalBursts.get(canonU) || 0) + 1);
    });
  });

  let loading = false;
  const missingUnits = [];
  const unitStats = [];
  const perUnitCandidates = [];

  pool.forEach((canonU, poolIdx) => {
    const lessons = getCachedRotationUnitLessons(canonU);
    const unitTitle = getCanonicalUnitTitle(canonU, canonU);
    if (!lessons) {
      loading = true;
      missingUnits.push(canonU);
      unitStats.push({
        unitId: canonU,
        unitTitle,
        total: 0,
        revised: 0,
        passNum: 1,
        pct: 0,
      });
      return;
    }
    let revised = 0;
    let minCount = lessons.length > 0 ? Infinity : 0;
    const candidates = lessons.map((ls) => {
      const rec = lessonHistory.get(`${canonU}:${ls.index}`) || { count: 0, lastAt: 0 };
      if (rec.count > 0) revised++;
      if (rec.count < minCount) minCount = rec.count;
      return {
        unitId: canonU,
        unitTitle,
        lessonIndex: ls.index,
        title: ls.title,
        fullTitle: ls.fullTitle,
        hasStory: true,
        hasQuiz: ls.hasQuiz,
        hasCloze: ls.hasCloze,
        count: rec.count,
        lastAt: rec.lastAt,
      };
    });
    const total = lessons.length;
    const pct = total > 0 ? Math.round((revised / total) * 100) : 0;
    unitStats.push({
      unitId: canonU,
      unitTitle,
      total,
      revised,
      passNum: (Number.isFinite(minCount) ? minCount : 0) + 1,
      pct,
    });
    candidates.sort((a, b) => a.count - b.count || a.lastAt - b.lastAt || a.lessonIndex - b.lessonIndex);
    perUnitCandidates.push({
      unitId: canonU,
      poolIdx,
      lastAt: unitLastAt.get(canonU) || 0,
      totalBursts: unitTotalBursts.get(canonU) || 0,
      candidates,
    });
  });

  if (missingUnits.length > 0) {
    ensureRotationPoolUnitsLoaded(missingUnits);
  }

  perUnitCandidates.sort(
    (a, b) => a.lastAt - b.lastAt || a.totalBursts - b.totalBursts || a.poolIdx - b.poolIdx,
  );

  const interleaved = [];
  const maxLen = perUnitCandidates.reduce((m, u) => Math.max(m, u.candidates.length), 0);
  for (let round = 0; round < maxLen; round++) {
    for (const u of perUnitCandidates) {
      if (u.candidates[round]) {
        interleaved.push(u.candidates[round]);
      }
    }
  }

  const excludedSet = new Set(
    (excludeBursts || []).map((b) => `${resolveCanonicalUnitId(b.unitId)}:${b.lessonIndex}`),
  );
  const availableQueue = interleaved.filter(
    (c) => !excludedSet.has(`${c.unitId}:${c.lessonIndex}`),
  );

  let rotatedQueue = availableQueue;
  if (availableQueue.length > 1 && skipOffset > 0) {
    const shift = skipOffset % availableQueue.length;
    rotatedQueue = [...availableQueue.slice(shift), ...availableQueue.slice(0, shift)];
  }

  return {
    className,
    pool,
    loading,
    unitStats,
    queue: rotatedQueue,
  };
}

function createRotationBurstObject(candidate) {
  return {
    unitId: resolveCanonicalUnitId(candidate.unitId),
    lessonIndex: typeof candidate.lessonIndex === 'number' ? candidate.lessonIndex : 0,
    title: candidate.title || `Lesson ${(candidate.lessonIndex || 0) + 1}`,
    story: true,
    quiz: true,
    cloze: candidate.hasCloze !== false,
  };
}

function getPrimarySelectedClassForState(hwState) {
  const selected = getSelectedClassesFromState(hwState);
  if (selected.length === 0) return '';
  for (const cls of selected) {
    const item = getClassRosterItem(cls);
    if (item && Array.isArray(item.revisionPool) && item.revisionPool.length > 0) {
      return item.name;
    }
  }
  const firstRoster = getClassRosterItem(selected[0]);
  return firstRoster ? firstRoster.name : selected[0];
}

function getTwinClassSuggestions(hwState) {
  if (!hwState) return [];
  const selected = getSelectedClassesFromState(hwState);
  if (selected.length === 0) return [];
  const roster = loadClassRoster();
  if (roster.length === 0) return [];

  const primaryRoster = getClassRosterItem(selected[0]);
  const targetUnit = resolveCanonicalUnitId(hwState.unitId || primaryRoster?.unitId || '');
  if (!targetUnit) return [];

  const selectedLower = new Set(selected.map((s) => s.toLowerCase()));
  const selectedYears = new Set(
    selected
      .map((s) => {
        const m = String(s).trim().match(/^(\d+)/);
        return m ? m[1] : '';
      })
      .filter(Boolean),
  );

  return roster
    .filter((c) => {
      if (!c.name || selectedLower.has(c.name.toLowerCase())) return false;
      if (resolveCanonicalUnitId(c.unitId) !== targetUnit) return false;
      if (selectedYears.size > 0) {
        const m = String(c.name).trim().match(/^(\d+)/);
        if (!m || !selectedYears.has(m[1])) return false;
      }
      return true;
    })
    .map((c) => c.name);
}

/**
 * Extracts clickable stages, bottom written/exam tasks, consolidation checks,
 * and desk page references for any lesson.
 */
export function extractLessonHomeworkModel(unitId, lessonIndex = 0, unitData = null) {
  const canonUnitId = resolveCanonicalUnitId(unitId);
  const resolvedUnit = unitData || getUnitFromStateOrWindow(canonUnitId) || {};
  const lessons = Array.isArray(resolvedUnit.lessons)
    ? resolvedUnit.lessons
    : Array.isArray(resolvedUnit.subtopics)
      ? resolvedUnit.subtopics
      : [];
  const safeIdx = Math.max(0, Math.min(Math.max(0, lessons.length - 1), Number(lessonIndex) || 0));
  const lesson = lessons[safeIdx] || null;
  const unitTitle = getCanonicalUnitTitle(canonUnitId, resolvedUnit.title || '');
  const unitBoardTitle = getBoardQualifiedUnitTitle(canonUnitId, resolvedUnit.title || '');

  if (!lesson) {
    return {
      unitId: canonUnitId,
      unitTitle,
      unitBoardTitle,
      lessonIndex: safeIdx,
      lessonId: '',
      lessonTitle: unitTitle,
      lessonUrl: buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx }),
      textbookRef: '',
      workbookRef: '',
      pageRefSummary: '',
      stages: [],
      tasks: [],
      extensions: [],
      hasQuiz: false,
      hasCloze: false,
      quizUrl: `${getAppOrigin()}/?view=interactive&unit=${encodeURIComponent(canonUnitId)}`,
      clozeUrl: '',
      isKs2: isKs2Unit(canonUnitId, resolvedUnit),
      isKs3: isKs3Unit(canonUnitId, resolvedUnit),
      isOcr: String(canonUnitId).startsWith('ocr_'),
    };
  }

  const lessonTitle = stripHtmlTags(lesson.title || `Lesson ${safeIdx + 1}`);
  const lessonUrl = buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx });

  const exerciseBookOn = isExerciseBookMode(canonUnitId);
  const tbLoc = getLessonTextbookLocator(canonUnitId, safeIdx, lesson);
  const wbAnchor = getWorkbookPageAnchor(canonUnitId, lesson, safeIdx);
  const textbookRef = tbLoc
    ? (tbLoc.fullLabel ? tbLoc.fullLabel.replace(/:\s*/, ' ') : `Textbook ${tbLoc.pageLabel}`)
    : '';
  let workbookRef = '';
  if (!exerciseBookOn && wbAnchor) {
    const ktMatch = String(wbAnchor.booklet || '').match(/Key\s*Topic\s*(\d+)|KT\s*(\d+)/i);
    const ktNum = ktMatch ? ktMatch[1] || ktMatch[2] : '';
    const wbPrefix = ktNum ? `KT${ktNum} Workbook` : 'Workbook';
    workbookRef = `${wbPrefix} ${wbAnchor.shortLabel || wbAnchor.spread || ''}`.trim();
  }
  const pageRefSummary = [workbookRef, textbookRef].filter(Boolean).join(' • ');

  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const spineStages = Array.isArray(lesson.causal_domino_spine?.stages)
    ? lesson.causal_domino_spine.stages
    : [];
  const stageCount = Math.max(blocks.length, wbStages.length);

  const stages = [];
  for (let i = 0; i < stageCount; i++) {
    const num = i + 1;
    const b = blocks[i] || {};
    const ws = wbStages[i] || {};
    const sp = spineStages[i] || {};
    const title = stripHtmlTags(b.title || ws.title || sp.title || `Stage ${num}`);
    const question = stripHtmlTags(ws.question || ws.questionHeading || sp.question || '');
    stages.push({
      num,
      title,
      question,
      url: buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx, stageNum: num }),
    });
  }

  const isKs3 = isKs3Unit(canonUnitId, resolvedUnit);
  const isKs2 = isKs2Unit(canonUnitId, resolvedUnit);
  const isOcr = Boolean(resolvedUnit.is_ocr_ancient || String(canonUnitId).startsWith('ocr_'));

  const rawTasks = Array.isArray(lesson.tasks)
    ? lesson.tasks
    : Array.isArray(lesson.written_tasks)
      ? lesson.written_tasks
      : [];
  const rawExamPractice =
    Array.isArray(lesson.exam_questions) && !lesson.exam_practice
      ? lesson.exam_questions
      : getNormalizedExamQuestions(lesson, canonUnitId, {
          unitData: resolvedUnit,
          lessonIndex: safeIdx,
        });

  const tasks = [];
  if (isKs3 && rawTasks.length > 0) {
    rawTasks.forEach((t, idx) => {
      const num = idx + 1;
      const title = stripHtmlTags(t.title || t.topic || t.tariff || `Written Task ${num}`);
      const prompt = truncateText(t.question || t.prompt || t.instruction || title, 110);
      const badge = extractCompactTaskBadge(t.tariff || t.marks || '', title);
      tasks.push({
        id: `task_${num}`,
        kind: 'task',
        index: num,
        label: title && !prompt.toLowerCase().includes(title.toLowerCase()) ? `${title} — ${prompt}` : prompt,
        prompt: prompt.toLowerCase() === title.toLowerCase() ? '' : prompt,
        shortLabel: title || `Written Task ${num}`,
        marks: badge,
        url: buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx, taskNum: num }),
      });
    });
  } else {
    rawExamPractice.forEach((q, idx) => {
      const num = idx + 1;
      const marksStr =
        q.marksDisplay ||
        (q.marks ? `${q.marks}m` : extractCompactTaskBadge(q.type || q.q_type_badge || '', ''));
      const qCodePrefix = q.qCode ? `Q${q.qCode}: ` : isOcr && q.q_number ? `${q.q_number}: ` : '';
      const prompt = truncateText(q.question || q.title || `Exam Question ${num}`, 110);
      tasks.push({
        id: `eq_${num}`,
        kind: 'exam',
        index: num,
        label: qCodePrefix && !prompt.startsWith('Q') ? `${qCodePrefix}${prompt}` : prompt,
        prompt,
        shortLabel: `${q.qCode ? `Q${q.qCode}` : `Exam Q${num}`}${marksStr ? ` (${marksStr})` : ''}`,
        marks: marksStr,
        url: buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx, examQuestionNum: num }),
      });
    });

    if (isKs2 || rawExamPractice.length === 0) {
      const filteredWritten = rawTasks.filter(
        (t) => t && (t.question || t.prompt || t.title || t.instruction),
      );
      filteredWritten.forEach((t, idx) => {
        const num = idx + 1;
        const title = stripHtmlTags(
          t.title || t.topic || (isKs2 ? `Historian Challenge ${num}` : `Written Task ${num}`),
        );
        const prompt = truncateText(t.question || t.prompt || t.instruction || title, 110);
        const badge = extractCompactTaskBadge(t.tariff || t.marks || '', title);
        tasks.push({
          id: `task_${num}`,
          kind: 'task',
          index: num,
          label:
            title && !prompt.toLowerCase().includes(title.toLowerCase())
              ? `${title} — ${prompt}`
              : prompt,
          prompt: prompt.toLowerCase() === title.toLowerCase() ? '' : prompt,
          shortLabel: title || `Written Task ${num}`,
          marks: badge,
          url: buildPublicShareUrl({ unitId: canonUnitId, lessonIndex: safeIdx, taskNum: num }),
        });
      });
    }
  }

  const rawQuiz = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [];
  const hasQuiz = Array.isArray(rawQuiz) && rawQuiz.length > 0;
  const hasCloze = Boolean(lesson.vocab_cloze_text && String(lesson.vocab_cloze_text).includes('['));

  const rawExtensions = getExtensionsForLessonSync(canonUnitId, safeIdx);
  const extensions = rawExtensions.map((ext) => {
    let extUrl = lessonUrl;
    try {
      const u = new URL(lessonUrl);
      u.searchParams.set('extension', ext.slug);
      extUrl = u.toString();
    } catch (_) {
      extUrl = `${lessonUrl}${lessonUrl.includes('?') ? '&' : '?'}extension=${encodeURIComponent(ext.slug)}`;
    }
    const rawPdf = String(ext.pdfUrl || '').trim();
    const resolvedPdfUrl =
      rawPdf && (/^\/pdfs\//i.test(rawPdf) || /^https?:\/\//i.test(rawPdf))
        ? toAbsoluteAppUrl(getAssetUrl(rawPdf))
        : '';
    return {
      slug: ext.slug,
      title: stripHtmlTags(ext.title || ext.pillTitle || ext.slug),
      pillTitle: stripHtmlTags(ext.pillTitle || ext.title || ext.slug),
      badge: stripHtmlTags(ext.badge || ''),
      localPack: String(ext.localPack || '').trim(),
      readingMinutes: Number(ext.readingMinutes) || 5,
      url: extUrl,
      pdfUrl: resolvedPdfUrl,
      pdfLabel: stripHtmlTags(ext.pdfLabel || (resolvedPdfUrl ? 'Open Printable PDF Pack' : '')),
    };
  });

  return {
    unitId: canonUnitId,
    unitTitle,
    unitBoardTitle,
    lessonIndex: safeIdx,
    lessonId: lesson.id || `lesson_${safeIdx + 1}`,
    lessonTitle,
    lessonUrl,
    textbookRef,
    workbookRef,
    pageRefSummary,
    stages,
    tasks,
    extensions,
    hasQuiz,
    hasCloze,
    quizUrl: buildPublicShareUrl({
      unitId: canonUnitId,
      lessonIndex: safeIdx,
      section: 'consolidate',
      tab: 'quiz',
    }),
    clozeUrl: buildPublicShareUrl({
      unitId: canonUnitId,
      lessonIndex: safeIdx,
      section: 'consolidate',
      tab: 'cloze',
    }),
    isKs2,
    isKs3,
    isOcr,
  };
}

/**
 * Returns the 4-Step Active Revision Routine steps available for a unit (and optionally a specific lesson).
 */
export function getUnitRevisionResources(unitId, { lessonIndex = null, unitData = null } = {}) {
  const canon = resolveCanonicalUnitId(unitId);
  const cfg = getUnitCatalogEntry(canon) || {};
  const resolvedUnit = unitData || getUnitFromStateOrWindow(canon) || {};
  const unitTitle = getCanonicalUnitTitle(canon, resolvedUnit.title || '');
  const isKs2 = isKs2Unit(canon, resolvedUnit);
  const isKs3 = isKs3Unit(canon, resolvedUnit);
  const origin = getAppOrigin();
  const unitCleanPath = getCleanPathForUnit(canon) || `/?view=lessons&unit=${encodeURIComponent(canon)}`;
  const unitHomeUrl = new URL(unitCleanPath, origin).toString();

  const hasLessonTarget = typeof lessonIndex === 'number' && lessonIndex >= 0;
  const lessonModel = hasLessonTarget ? extractLessonHomeworkModel(canon, lessonIndex, resolvedUnit) : null;

  const hasExamHub = Boolean(
    !isKs2 &&
      !isKs3 &&
      (cfg.stage === 'gcse' ||
        cfg.stage === 'aqa-gcse' ||
        cfg.stage === 'ocr-ancient' ||
        cfg.stage === 'cie-igcse' ||
        cfg.stage === 'edexcel-igcse' ||
        String(canon).startsWith('aqa_') ||
        String(canon).startsWith('ocr_') ||
        String(canon).startsWith('cie_') ||
        String(canon).startsWith('igcse_edexcel_')),
  );

  const timelineUrl = `${origin}/?view=timeline&unit=${encodeURIComponent(canon)}`;
  const mindmapUrl = `${origin}/?view=mindmap&unit=${encodeURIComponent(canon)}`;
  const quizUrl = `${origin}/?view=interactive&unit=${encodeURIComponent(canon)}`;
  const arcadeUrl = `${origin}/?view=arcade&unit=${encodeURIComponent(canon)}`;
  const examUrl = `${origin}/?view=mock-exams&unit=${encodeURIComponent(canon)}`;
  const individualsUrl = `${origin}/?view=individuals&unit=${encodeURIComponent(canon)}`;
  const bookletUrl = `${origin}/?view=booklet&unit=${encodeURIComponent(canon)}`;

  const steps = [];

  if (hasLessonTarget && lessonModel) {
    steps.push({
      id: 'big_picture',
      stepNum: 1,
      heading: 'Refresh the Big Picture (5–10 mins)',
      actionLabel: `Re-read or listen to "${lessonModel.lessonTitle}"`,
      detail: lessonModel.pageRefSummary
        ? `Use Audio Read-Aloud online or review ${lessonModel.pageRefSummary}, then scan the timeline.`
        : 'Use the Audio Read-Aloud button on each stage and check the key dates on the Timeline.',
      links: [
        { label: `Open Lesson: ${lessonModel.lessonTitle}`, url: lessonModel.lessonUrl },
        { label: isKs2 ? 'Story Timeline' : 'Living Timeline', url: timelineUrl },
        { label: '5-Ring Mind Map', url: mindmapUrl },
      ],
      defaultOn: true,
    });
  } else {
    steps.push({
      id: 'big_picture',
      stepNum: 1,
      heading: 'Refresh the Big Picture (10 mins)',
      actionLabel: `Review key turning points for ${unitTitle}`,
      detail: 'Scan the timeline first, then test what you can recall on the 5-Ring Mind Map.',
      links: [
        { label: isKs2 ? 'Story Timeline' : 'Living Timeline', url: timelineUrl },
        { label: 'Mind Map Studio', url: mindmapUrl },
        { label: 'Unit Lessons Overview', url: unitHomeUrl },
      ],
      defaultOn: true,
    });
  }

  steps.push({
    id: 'active_recall',
    stepNum: 2,
    heading: 'Test Your Memory — Don’t Just Re-Read (10–15 mins)',
    actionLabel:
      hasLessonTarget && lessonModel?.hasQuiz
        ? 'Complete the Lesson Quiz, Gap Fill & Flashcards (aim for 80%+)'
        : `Complete Interactive Quizzing & Flashcards for ${unitTitle} (aim for 80%+)`,
    detail: 'Re-try any missed questions until your accuracy reaches 80% or higher.',
    links: [
      ...(hasLessonTarget && lessonModel?.hasQuiz
        ? [{ label: 'Lesson Quick Check & Gap Fill', url: lessonModel.quizUrl }]
        : []),
      { label: isKs2 ? 'Class Quiz & Flashcards' : 'Unit Quizzing & Flashcards', url: quizUrl },
    ],
    defaultOn: true,
  });

  steps.push({
    id: 'arcade_sprint',
    stepNum: 3,
    heading: 'Beat the Clock (5 mins)',
    actionLabel: 'Play Timeline Blitz or 60s Boss Sprint in the Games Hub',
    detail: 'Fast chronological & recall speed rounds to lock dates and key terms into long-term memory.',
    links: [{ label: `Games Hub (${unitTitle})`, url: arcadeUrl }],
    defaultOn: true,
  });

  if (hasExamHub) {
    steps.push({
      id: 'prove_writing',
      stepNum: 4,
      heading: 'Prove It in Writing (10–15 mins)',
      actionLabel:
        hasLessonTarget && lessonModel?.tasks?.length
          ? 'Plan or write 1 exam question and self-check against the Grade 9 Model Answer'
          : 'Complete 1 timed question in Questions & Mocks and check the Model Answer',
      detail: 'Self-mark with a green pen: tick accurate facts and add 1 missing link or detail.',
      links: [
        ...(hasLessonTarget && lessonModel?.tasks?.length
          ? [{ label: lessonModel.tasks[0].shortLabel, url: lessonModel.tasks[0].url }]
          : []),
        { label: 'Questions & Mocks', url: examUrl },
      ],
      defaultOn: true,
    });
  } else {
    steps.push({
      id: 'prove_writing',
      stepNum: 4,
      heading: isKs2 ? 'Check the People & Clues (5–10 mins)' : 'Self-Check Key People & Recall Pack (10 mins)',
      actionLabel: isKs2
        ? `Explore "People Who Shaped the Story" and printable booklets for ${unitTitle}`
        : `Review Key Individuals & check your Retrieval Companion answers for ${unitTitle}`,
      detail: 'Cover the explanation and practise explaining 3 key people or turning points aloud.',
      links: [
        { label: isKs2 ? 'People Who Shaped the Story' : 'Key Individuals', url: individualsUrl },
        { label: 'Printable Booklets & Retrieval Pack', url: bookletUrl },
      ],
      defaultOn: true,
    });
  }

  return {
    unitId: canon,
    unitTitle,
    isKs2,
    hasExamHub,
    steps,
    quickLinks: {
      unitHomeUrl,
      timelineUrl,
      mindmapUrl,
      quizUrl,
      arcadeUrl,
      examUrl: hasExamHub ? examUrl : '',
      individualsUrl,
      bookletUrl,
    },
  };
}

function getAvailableUnitsList(restrictToKs2 = false) {
  const entries = Object.entries(UNIT_TITLE_REGISTRY).map(([id, meta]) => ({
    id,
    title: getBoardQualifiedUnitTitle(id, meta.title),
    shortTitle: meta.shortTitle || meta.title,
    stage: meta.stage || 'ks3',
    board: meta.board || '',
  }));
  if (restrictToKs2) {
    return entries.filter((u) => u.stage === 'ks2');
  }
  return entries;
}

function groupUnitsForSelect(units) {
  const groups = [
    { key: 'ks2', label: 'Key Stage 2 (Primary)', items: [] },
    { key: 'ks3', label: 'Key Stage 3', items: [] },
    { key: 'gcse', label: 'Edexcel GCSE (1HI0)', items: [] },
    { key: 'aqa-gcse', label: 'AQA GCSE (8145)', items: [] },
    { key: 'ocr-ancient', label: 'OCR Ancient History (J198)', items: [] },
    { key: 'cie-igcse', label: 'Cambridge IGCSE (0470/0977)', items: [] },
    { key: 'edexcel-igcse', label: 'Edexcel IGCSE (4HI1)', items: [] },
  ];
  const byKey = new Map(groups.map((g) => [g.key, g]));
  units.forEach((u) => {
    const g = byKey.get(u.stage) || byKey.get('ks3');
    g.items.push(u);
  });
  return groups.filter((g) => g.items.length > 0);
}

/**
 * Compact UTF-8 safe base64url encoder/decoder for stateless ?hw= mission checklists.
 */
export function encodeHomeworkMissionPayload(payloadObj) {
  try {
    const json = JSON.stringify(payloadObj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  } catch (_) {
    return '';
  }
}

export function decodeHomeworkMissionPayload(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.s)) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function hashMissionKey(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Generates clean Rich HTML, Plain Text (for ClassCharts/Google Classroom/Arbor),
 * and a stateless ?hw= pupil checklist URL from the current builder state.
 */
export function buildHomeworkPackage(hwState) {
  const origin = getAppOrigin();
  const unitData = getUnitFromStateOrWindow(hwState.unitId);
  const lessonModel = extractLessonHomeworkModel(
    hwState.unitId,
    hwState.lessonIndex ?? 0,
    unitData,
  );
  const revResources = getUnitRevisionResources(hwState.unitId, {
    lessonIndex: hwState.mode === 'revision' && hwState.revScope === 'unit' ? null : hwState.lessonIndex,
    unitData,
  });

  const classPrefix = hwState.className ? `[${hwState.className}] ` : '';
  const isLessonMode = hwState.mode !== 'revision';
  const headingTitle = isLessonMode
    ? `${classPrefix}History Homework — ${lessonModel.lessonTitle}`
    : hwState.revScope === 'lesson'
      ? `${classPrefix}Active Revision Homework — ${lessonModel.lessonTitle}`
      : `${classPrefix}Active Revision Guide — ${revResources.unitTitle}`;

  const stepsPlain = [];
  const stepsHtml = [];
  const missionSteps = [];

  let stepCounter = 1;

  if (isLessonMode) {
    // 1. Selected Narrative Stages
    const selectedStages = (lessonModel.stages || []).filter((st) =>
      hwState.selectedStages.includes(st.num),
    );
    if (selectedStages.length > 0) {
      const stageNums = selectedStages.map((s) => s.num);
      const isContiguous =
        stageNums.length > 1 && stageNums[stageNums.length - 1] - stageNums[0] === stageNums.length - 1;
      const stageRangeText =
        stageNums.length === 1
          ? `Stage ${stageNums[0]}`
          : isContiguous
            ? `Stages ${stageNums[0]}–${stageNums[stageNums.length - 1]}`
            : `Stages ${stageNums.join(', ')}`;

      const pageTag = lessonModel.pageRefSummary ? ` (${lessonModel.pageRefSummary})` : '';
      const exBookNoteSuffix = !lessonModel.workbookRef && isExerciseBookMode(lessonModel.unitId)
        ? ' in your exercise book'
        : '';
      const plainLines = [
        `${stepCounter}. Complete notes on ${stageRangeText}${exBookNoteSuffix}${pageTag}:`,
        ...selectedStages.map((st) => `   - Stage ${st.num}: ${st.title} -> ${st.url}`),
        `   Tip: Use the Audio Read-Aloud button on each stage if you want to listen as you work.`,
      ];
      stepsPlain.push(plainLines.join('\n'));

      const htmlList = selectedStages
        .map(
          (st) =>
            `<li><a href="${escHtml(st.url)}">Stage ${st.num}: ${escHtml(st.title)}</a></li>`,
        )
        .join('');
      stepsHtml.push(
        `<li><strong>Complete notes on ${escHtml(stageRangeText)}${escHtml(exBookNoteSuffix)}</strong>${pageTag ? ` <em>(${escHtml(lessonModel.pageRefSummary)})</em>` : ''}:<ul>${htmlList}</ul><br><small>Tip: Use the Audio Read-Aloud button on each stage if you want to listen as you work.</small></li>`,
      );

      selectedStages.forEach((st) => {
        missionSteps.push({
          l: `Stage ${st.num}: ${st.title}`,
          d: lessonModel.workbookRef
            ? `Make notes (${lessonModel.workbookRef})`
            : isExerciseBookMode(lessonModel.unitId)
              ? 'Make notes in exercise book'
              : 'Read & make notes',
          u: toRelativeAppUrl(st.url),
        });
      });
      stepCounter++;
    }

    // 2. Selected Written / Exam Tasks
    const selectedTasks = (lessonModel.tasks || []).filter((t) =>
      hwState.selectedTasks.includes(t.id),
    );
    if (selectedTasks.length > 0) {
      const taskPageNote = lessonModel.workbookRef
        ? ` (${lessonModel.workbookRef})`
        : isExerciseBookMode(lessonModel.unitId)
          ? ' (in your exercise book)'
          : '';
      if (selectedTasks.length === 1) {
        const t = selectedTasks[0];
        stepsPlain.push(
          `${stepCounter}. Written Task${taskPageNote}: Complete "${t.label}"\n   Open task & support: ${t.url}`,
        );
        stepsHtml.push(
          `<li><strong>Written Task</strong>${taskPageNote ? ` <em>${escHtml(taskPageNote)}</em>` : ''}: Complete <a href="${escHtml(t.url)}">${escHtml(t.label)}</a></li>`,
        );
      } else {
        const plainItems = selectedTasks.map((t) => `   - ${t.label} -> ${t.url}`);
        stepsPlain.push(
          `${stepCounter}. Written Tasks${taskPageNote}:\n${plainItems.join('\n')}`,
        );
        const htmlItems = selectedTasks
          .map((t) => `<li><a href="${escHtml(t.url)}">${escHtml(t.label)}</a></li>`)
          .join('');
        stepsHtml.push(
          `<li><strong>Written Tasks</strong>${taskPageNote ? ` <em>${escHtml(taskPageNote)}</em>` : ''}:<ul>${htmlItems}</ul></li>`,
        );
      }
      selectedTasks.forEach((t) => {
        missionSteps.push({
          l: t.shortLabel || 'Written Task',
          d: truncateText(t.label, 70),
          u: toRelativeAppUrl(t.url),
        });
      });
      stepCounter++;
    }

    // 2b. Optional Go Deeper / Stretch Reading (Default OFF, respects School Controls local packs)
    const chosenExtSlugs = Array.isArray(hwState.selectedExtensions) ? hwState.selectedExtensions : [];
    const selectedExtensions = (lessonModel.extensions || []).filter((ext) =>
      chosenExtSlugs.includes(ext.slug),
    );
    if (selectedExtensions.length > 0) {
      const extKindLabel = lessonModel.isKs2 ? 'History Detective' : 'Go Deeper';
      const paperAction = lessonModel.isKs2
        ? 'write your answer on paper'
        : "note your Historian's Verdict on paper";
      selectedExtensions.forEach((ext) => {
        const minsLabel = `${ext.readingMinutes} min read`;
        if (ext.pdfUrl) {
          stepsPlain.push(
            `${stepCounter}. ${extKindLabel} (${minsLabel}): Read "${ext.title}" and ${paperAction} (or on the printable PDF).\n   Open PDF pack: ${ext.pdfUrl}\n   Interactive sheet: ${ext.url}`,
          );
          stepsHtml.push(
            `<li><strong>${escHtml(extKindLabel)} (${escHtml(minsLabel)}):</strong> Read <em>${escHtml(ext.title)}</em> and ${escHtml(paperAction)} (or on the printable PDF).<ul><li><a href="${escHtml(ext.pdfUrl)}">${escHtml(ext.pdfLabel || 'Open Printable PDF Pack')}</a></li><li><a href="${escHtml(ext.url)}">Open Interactive ${escHtml(extKindLabel)} Sheet</a></li></ul></li>`,
          );
          missionSteps.push({
            l: `${extKindLabel}: ${ext.pillTitle || ext.title}`,
            d: `Read & ${paperAction} (printable PDF)`,
            u: ext.pdfUrl,
          });
        } else {
          stepsPlain.push(
            `${stepCounter}. ${extKindLabel} (${minsLabel}): Read "${ext.title}" and ${paperAction}.\n   Open sheet: ${ext.url}`,
          );
          stepsHtml.push(
            `<li><strong>${escHtml(extKindLabel)} (${escHtml(minsLabel)}):</strong> Read <a href="${escHtml(ext.url)}">${escHtml(ext.title)}</a> and ${escHtml(paperAction)}.</li>`,
          );
          missionSteps.push({
            l: `${extKindLabel}: ${ext.pillTitle || ext.title}`,
            d: `Read & ${paperAction}`,
            u: toRelativeAppUrl(ext.url),
          });
        }
        stepCounter++;
      });
    }

    // 3. Retrieval Lock-In (Default ON)
    if (hwState.includeLockIn) {
      if (lessonModel.hasQuiz || lessonModel.hasCloze) {
        const lockLabel = lessonModel.hasCloze
          ? 'Complete the Quick 5 Check (aim for 4/5+) and Gap Fill'
          : 'Complete the Quick 5 Check (aim for 4/5+)';
        const targetUrl = lessonModel.quizUrl;
        stepsPlain.push(
          `${stepCounter}. Lock It In (5 mins): ${lockLabel}\n   Open retrieval check: ${targetUrl}`,
        );
        stepsHtml.push(
          `<li><strong>Lock It In (5 mins):</strong> <a href="${escHtml(targetUrl)}">${escHtml(lockLabel)}</a></li>`,
        );
        missionSteps.push({
          l: lessonModel.hasCloze ? 'Quick 5 Check & Gap Fill' : 'Quick 5 Check',
          d: '5-minute memory retrieval check (aim for 4/5+)',
          u: toRelativeAppUrl(targetUrl),
        });
      } else {
        stepsPlain.push(
          `${stepCounter}. Lock It In (5 mins): Test yourself on the Unit Quiz & Flashcards (aim for 80%+):\n   ${revResources.quickLinks.quizUrl}`,
        );
        stepsHtml.push(
          `<li><strong>Lock It In (5 mins):</strong> <a href="${escHtml(revResources.quickLinks.quizUrl)}">Test yourself on the Unit Quiz &amp; Flashcards (aim for 80%+)</a></li>`,
        );
        missionSteps.push({
          l: `Quiz & Flashcards (${revResources.unitTitle})`,
          d: 'Aim for 80%+ accuracy',
          u: toRelativeAppUrl(revResources.quickLinks.quizUrl),
        });
      }
      stepCounter++;
    }
  } else {
    // Active Revision Mode (4-Step Scaffolded Routine)
    const selectedRevSteps = revResources.steps.filter((s) =>
      hwState.selectedRevisionSteps.includes(s.id),
    );
    selectedRevSteps.forEach((st) => {
      const plainLinks = st.links.map((lk) => `   - ${lk.label}: ${lk.url}`).join('\n');
      stepsPlain.push(
        `${stepCounter}. ${st.heading}: ${st.actionLabel}\n   ${st.detail}\n${plainLinks}`,
      );
      const htmlLinks = st.links
        .map((lk) => `<li><a href="${escHtml(lk.url)}">${escHtml(lk.label)}</a></li>`)
        .join('');
      stepsHtml.push(
        `<li><strong>${escHtml(st.heading)}:</strong> ${escHtml(st.actionLabel)}<br><small>${escHtml(st.detail)}</small><ul>${htmlLinks}</ul></li>`,
      );
      missionSteps.push({
        l: st.links[0]?.label || st.heading,
        d: st.actionLabel,
        u: toRelativeAppUrl(st.links[0]?.url || lessonModel.lessonUrl),
      });
      stepCounter++;
    });
  }

  // Optional Per-Class Lesson-by-Lesson Spaced Revision Rotation Bursts
  const rotationBursts = Array.isArray(hwState.rotationBursts) ? hwState.rotationBursts : [];
  rotationBursts.forEach((burst) => {
    if (!burst || !burst.unitId) return;
    const canonBurstUnit = resolveCanonicalUnitId(burst.unitId);
    const burstUnitData = getUnitFromStateOrWindow(canonBurstUnit);
    const burstModel = extractLessonHomeworkModel(canonBurstUnit, burst.lessonIndex, burstUnitData);
    const burstLinks = [];
    const lessonDisplayTitle = burst.title || burstModel.lessonTitle;

    if (burst.story !== false) {
      burstLinks.push({
        baseLabel: 'Watch/Listen: 2-Min Story',
        shortLabel: '2-Min Story',
        url: buildPublicShareUrl({
          unitId: canonBurstUnit,
          lessonIndex: burst.lessonIndex,
          unitData: burstUnitData,
          section: 'story',
        }),
      });
    }
    if (burst.quiz !== false) {
      burstLinks.push({
        baseLabel: 'Test Yourself: Lesson Quiz (aim for 80%+)',
        shortLabel: 'Lesson Quiz',
        url: buildPublicShareUrl({
          unitId: canonBurstUnit,
          lessonIndex: burst.lessonIndex,
          unitData: burstUnitData,
          section: 'consolidate',
          tab: 'quiz',
        }),
      });
    }
    if (burst.cloze) {
      burstLinks.push({
        baseLabel: 'Lock In Key Terms: Gap Fill',
        shortLabel: 'Gap Fill',
        url: buildPublicShareUrl({
          unitId: canonBurstUnit,
          lessonIndex: burst.lessonIndex,
          unitData: burstUnitData,
          section: 'consolidate',
          tab: 'cloze',
        }),
      });
    }

    if (burstLinks.length === 0) return;

    const numberedLinks = burstLinks.map((lk, idx) => ({
      ...lk,
      label: `${idx + 1}. ${lk.baseLabel}`,
    }));

    const burstHeading = `${burstModel.unitTitle} (Lesson ${burst.lessonIndex + 1}: ${lessonDisplayTitle})`;
    const plainLinks = numberedLinks.map((lk) => `   - ${lk.label}: ${lk.url}`).join('\n');
    stepsPlain.push(
      `${stepCounter}. Spaced Revision — ${burstHeading} (~5 mins):\n${plainLinks}`,
    );

    const htmlLinks = numberedLinks
      .map((lk) => `<li><a href="${escHtml(lk.url)}">${escHtml(lk.label)}</a></li>`)
      .join('');
    stepsHtml.push(
      `<li><strong>Spaced Revision — ${escHtml(burstHeading)}</strong> <em>(~5 mins)</em>:<ul>${htmlLinks}</ul></li>`,
    );

    numberedLinks.forEach((lk) => {
      missionSteps.push({
        l: `Revision (${burstModel.unitTitle} L${burst.lessonIndex + 1}): ${lk.shortLabel}`,
        d: lessonDisplayTitle,
        u: toRelativeAppUrl(lk.url),
      });
    });
    stepCounter++;
  });

  // Optional Whole-Unit or Cross-Unit Spaced Revision Blocks
  const spacedUnits = Array.isArray(hwState.spacedUnits) ? hwState.spacedUnits : [];
  const canonPrimaryUnit = resolveCanonicalUnitId(hwState.unitId);
  spacedUnits.forEach((sp) => {
    if (!sp || !sp.unitId) return;
    const canonSpUnit = resolveCanonicalUnitId(sp.unitId);
    const isSameUnit = canonSpUnit === canonPrimaryUnit;
    const spRes = getUnitRevisionResources(canonSpUnit);
    const chosenActs = [];
    if (sp.quiz) {
      chosenActs.push({
        label: 'Interactive Quiz & Flashcards',
        url: spRes.quickLinks.quizUrl,
      });
    }
    if (sp.timeline) {
      chosenActs.push({
        label: 'Living Timeline',
        url: spRes.quickLinks.timelineUrl,
      });
    }
    if (sp.mindmap) {
      chosenActs.push({
        label: '5-Ring Mind Map',
        url: spRes.quickLinks.mindmapUrl,
      });
    }
    if (sp.arcade) {
      chosenActs.push({
        label: 'Games Hub Sprint',
        url: spRes.quickLinks.arcadeUrl,
      });
    }
    if (sp.exam && spRes.quickLinks.examUrl) {
      chosenActs.push({
        label: 'Exam Practice',
        url: spRes.quickLinks.examUrl,
      });
    }
    if (chosenActs.length === 0) return;

    const revPrefix = isSameUnit ? 'Whole-Unit Revision' : 'Spaced Revision';
    const plainLinks = chosenActs.map((a) => `   - ${a.label}: ${a.url}`).join('\n');
    const plainHeading = isSameUnit
      ? `${stepCounter}. ${revPrefix} — ${spRes.unitTitle}:`
      : `${stepCounter}. ${revPrefix} — ${spRes.unitTitle} (keep earlier knowledge fresh):`;
    stepsPlain.push(`${plainHeading}\n${plainLinks}`);

    const htmlLinks = chosenActs
      .map((a) => `<li><a href="${escHtml(a.url)}">${escHtml(a.label)}</a></li>`)
      .join('');
    const htmlHeading = isSameUnit
      ? `<strong>${revPrefix} — ${escHtml(spRes.unitTitle)}</strong>:`
      : `<strong>${revPrefix} — ${escHtml(spRes.unitTitle)}</strong> <em>(keep earlier knowledge fresh)</em>:`;
    stepsHtml.push(`<li>${htmlHeading}<ul>${htmlLinks}</ul></li>`);

    chosenActs.forEach((a) => {
      missionSteps.push({
        l: `${revPrefix}: ${a.label} (${spRes.unitTitle})`,
        d: isSameUnit ? 'Revise the full unit' : 'Recall earlier topic knowledge',
        u: toRelativeAppUrl(a.url),
      });
    });
    stepCounter++;
  });

  // Fallback if teacher unticked everything
  if (stepsPlain.length === 0) {
    stepsPlain.push(
      `1. Review "${lessonModel.lessonTitle}": ${lessonModel.lessonUrl}`,
    );
    stepsHtml.push(
      `<li>Review <a href="${escHtml(lessonModel.lessonUrl)}">${escHtml(lessonModel.lessonTitle)}</a></li>`,
    );
    missionSteps.push({
      l: lessonModel.lessonTitle,
      d: 'Read and review lesson stages',
      u: toRelativeAppUrl(lessonModel.lessonUrl),
    });
  }

  const proofLine = hwState.includeProof
    ? 'Bring a screenshot of your 80%+ quiz score (or 1 self-marked answer in green pen) to next lesson.'
    : '';
  const customNote = String(hwState.customNote || '').trim();
  const timeBudget = String(hwState.timeBudget || '').trim();

  const missionPayload = {
    v: 1,
    t: isLessonMode
      ? lessonModel.lessonTitle
      : hwState.revScope === 'lesson'
        ? `Revision: ${lessonModel.lessonTitle}`
        : `Revision: ${revResources.unitTitle}`,
    c: hwState.className || '',
    u: hwState.unitId,
    li: isLessonMode || hwState.revScope === 'lesson' ? lessonModel.lessonIndex : -1,
    p: isLessonMode || hwState.revScope === 'lesson' ? lessonModel.pageRefSummary || '' : '',
    d: timeBudget,
    pr: proofLine,
    n: customNote,
    s: missionSteps.slice(0, 12),
  };

  const encodedMission = encodeHomeworkMissionPayload(missionPayload);
  const missionUrl = encodedMission ? `${origin}/?hw=${encodedMission}` : lessonModel.lessonUrl;

  const hasPageRefInBody =
    isLessonMode &&
    ((hwState.selectedStages || []).length > 0 || (hwState.selectedTasks || []).length > 0);
  const metaParts = [];
  if (timeBudget) metaParts.push(`Suggested time: ${timeBudget}`);
  if (lessonModel.pageRefSummary && isLessonMode && !hasPageRefInBody) {
    metaParts.push(lessonModel.pageRefSummary);
  }

  const plainHeaderLines = [headingTitle, metaParts.join(' • ')].filter(Boolean);
  if (customNote) plainHeaderLines.push(`Teacher note: ${customNote}`);
  const plainHeader = plainHeaderLines.join('\n');

  const plainFooterParts = [];
  if (proofLine) plainFooterParts.push(`Evidence check: ${proofLine}`);
  plainFooterParts.push(`Interactive Homework Checklist (all steps in one place): ${missionUrl}`);

  const plainText = `${plainHeader}\n\n${stepsPlain.join('\n\n')}\n\n${plainFooterParts.join('\n')}`;

  const htmlHeader = `<p><strong>${escHtml(headingTitle)}</strong>${
    metaParts.length ? `<br><em>${escHtml(metaParts.join(' • '))}</em>` : ''
  }</p>${customNote ? `<p><strong>Teacher note:</strong> ${escHtml(customNote)}</p>` : ''}`;
  const htmlFooterParts = [];
  if (proofLine) {
    htmlFooterParts.push(`<p><strong>Evidence check:</strong> ${escHtml(proofLine)}</p>`);
  }
  htmlFooterParts.push(
    `<p><strong><a href="${escHtml(missionUrl)}">Open Interactive Homework Checklist &rarr;</a></strong></p>`,
  );

  const htmlText = `${htmlHeader}<ol>${stepsHtml.join('')}</ol>${htmlFooterParts.join('')}`;

  return {
    headingTitle,
    plainText,
    htmlText,
    missionUrl,
    missionPayload,
    lessonModel,
    revResources,
  };
}

async function copyDualToClipboard(htmlText, plainText, vleMode = 'rich') {
  if (typeof navigator === 'undefined') return false;
  if (vleMode === 'rich' && navigator.clipboard && typeof navigator.clipboard.write === 'function' && typeof ClipboardItem !== 'undefined') {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([htmlText], { type: 'text/html' }),
        'text/plain': new Blob([plainText], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    } catch (_) {
      // Fallback below
    }
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(plainText);
      return true;
    } catch (_) {}
  }

  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = plainText;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (_) {}
  }
  return false;
}

function createInitialHomeworkState({
  unitId,
  lessonIndex = null,
  initialTab = 'lesson',
  unitData = null,
} = {}) {
  const canonUnit = resolveCanonicalUnitId(
    unitId || state.selectedUnitId || (typeof window !== 'undefined' && window.currentUnitId) || 'weimar_nazi_germany',
  );
  const resolvedUnit = unitData || getUnitFromStateOrWindow(canonUnit);
  const hasLesson = typeof lessonIndex === 'number' && lessonIndex >= 0;
  const safeLessonIdx = hasLesson ? lessonIndex : 0;
  const model = extractLessonHomeworkModel(canonUnit, safeLessonIdx, resolvedUnit);
  const rev = getUnitRevisionResources(canonUnit, {
    lessonIndex: initialTab === 'revision' && !hasLesson ? null : safeLessonIdx,
    unitData: resolvedUnit,
  });

  return {
    unitId: canonUnit,
    lessonIndex: safeLessonIdx,
    mode: initialTab === 'revision' ? 'revision' : 'lesson',
    revScope: hasLesson ? 'lesson' : 'unit',
    className: '',
    selectedClasses: [],
    dueDate: '',
    selectedStages: model.stages.map((s) => s.num),
    selectedTasks: model.tasks.length > 0 ? [model.tasks[0].id] : [],
    selectedExtensions: [],
    includeLockIn: true,
    selectedRevisionSteps: rev.steps.filter((s) => s.defaultOn).map((s) => s.id),
    includeProof: initialTab === 'revision',
    timeBudget: initialTab === 'revision' ? '30 mins' : '25 mins',
    customNote: '',
    rotationBursts: [],
    rotationSkipOffset: 0,
    spacedUnits: [],
    vleMode: getSavedVleMode(),
    customPlainOverride: null,
    editPreviewOpen: false,
  };
}

function injectHomeworkStudioStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-hw-studio-styles')) return;

  const style = document.createElement('style');
  style.id = 'hh-hw-studio-styles';
  style.textContent = `
    body:not(.hh-staff-verified) .hh-hw-trigger-btn {
      display: none !important;
    }

    /* Calm Slide-Over Drawer */
    #hh-hw-drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 10080;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(2px);
      display: flex;
      justify-content: flex-end;
      animation: hhHwFadeIn 0.16s ease-out;
    }
    @keyframes hhHwFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes hhHwSlideLeft {
      from { transform: translateX(28px); opacity: 0.7; }
      to { transform: translateX(0); opacity: 1; }
    }
    .hh-hw-drawer {
      width: min(475px, 96vw);
      height: 100%;
      background: #ffffff;
      color: #0f172a;
      display: flex;
      flex-direction: column;
      box-shadow: -12px 0 36px rgba(15, 23, 42, 0.2);
      border-left: 1px solid #cbd5e1;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      animation: hhHwSlideLeft 0.18s ease-out;
    }
    .hh-hw-drawer-header {
      padding: 16px 20px 14px 20px;
      border-bottom: 1px solid #e2e8f0;
      background: #ffffff;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
    }
    .hh-hw-close-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      color: #475569;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.95rem;
      flex-shrink: 0;
    }
    .hh-hw-close-btn:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
    .hh-hw-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 10px 20px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      flex-shrink: 0;
    }
    .hh-hw-tab-btn {
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: #475569;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      transition: all 0.14s ease;
    }
    .hh-hw-tab-btn.is-active {
      background: #ffffff;
      color: #1d4ed8;
      border-color: #bfdbfe;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
    }
    .hh-hw-drawer-body {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 16px 20px 24px 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: #ffffff;
    }
    .hh-hw-section-title {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hh-hw-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hh-hw-chip {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #334155;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.12s ease;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .hh-hw-chip:hover {
      border-color: #93c5fd;
      background: #eff6ff;
      color: #1d4ed8;
    }
    .hh-hw-chip.is-active {
      background: #2563eb;
      border-color: #2563eb;
      color: #ffffff;
    }
    .hh-hw-check-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .hh-hw-check-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 9px 12px;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      background: #ffffff;
      cursor: pointer;
      transition: border-color 0.12s ease, background 0.12s ease;
    }
    .hh-hw-check-row:hover {
      border-color: #93c5fd;
      background: #f8fafc;
    }
    .hh-hw-check-row.is-checked {
      border-color: #3b82f6;
      background: #eff6ff;
    }
    .hh-hw-check-row input[type="checkbox"] {
      margin-top: 2px;
      width: 16px;
      height: 16px;
      accent-color: #2563eb;
      flex-shrink: 0;
      cursor: pointer;
    }
    .hh-hw-drawer-footer {
      padding: 14px 20px 16px 20px;
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .hh-hw-primary-btn {
      background: #2563eb;
      color: #ffffff;
      border: 1px solid #1d4ed8;
      border-radius: 9px;
      padding: 10px 16px;
      font-size: 0.88rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
      transition: background 0.15s ease;
    }
    .hh-hw-primary-btn:hover {
      background: #1d4ed8;
    }
    .hh-hw-secondary-btn {
      background: #ffffff;
      color: #0f172a;
      border: 1.5px solid #cbd5e1;
      border-radius: 9px;
      padding: 9px 13px;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .hh-hw-secondary-btn:hover {
      border-color: #93c5fd;
      background: #eff6ff;
      color: #1d4ed8;
    }

    /* Full 2-Panel Homework Studio Page */
    .hh-studio-shell {
      max-width: 1180px;
      margin: 0 auto;
      padding: 18px 20px 64px 20px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #0f172a;
    }
    .hh-studio-topbar {
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 22px;
      margin-bottom: 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    }
    .hh-studio-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 960px) {
      .hh-studio-grid {
        grid-template-columns: 1fr;
      }
    }
    .hh-tracker-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    @media (max-width: 980px) {
      .hh-tracker-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 640px) {
      .hh-tracker-grid {
        grid-template-columns: 1fr;
      }
    }
    .hh-hw-upnext-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      text-align: left;
      padding: 5px 8px;
      border-radius: 7px;
      border: 1px solid #bfdbfe;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 0.7rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.14s, border-color 0.14s;
    }
    .hh-hw-upnext-btn:hover {
      background: #dbeafe;
      border-color: #93c5fd;
    }
    .hh-tracker-inline-select {
      width: 100%;
      font-size: 0.71rem;
      font-family: inherit;
      padding: 4px 7px;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      background: #f8fafc;
      color: #475569;
      cursor: pointer;
    }
    @media (max-width: 768px) {
      .hh-tracker-inline-select {
        font-size: 16px;
      }
    }
    .hh-studio-card {
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
    }
    .hh-studio-select,
    .hh-studio-input {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 12px;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      font-size: 16px;
      font-family: inherit;
      color: #0f172a;
      background: #ffffff;
      outline: none;
    }
    .hh-studio-select:focus,
    .hh-studio-input:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    .hh-preview-paper {
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 14px 16px;
      font-size: 0.86rem;
      line-height: 1.55;
      color: #1e293b;
      max-height: 440px;
      overflow-y: auto;
    }
    .hh-preview-paper ol,
    .hh-preview-paper ul {
      padding-left: 20px;
      margin: 8px 0;
    }
    .hh-preview-paper li {
      margin-bottom: 6px;
    }
    .hh-preview-paper a {
      color: #1d4ed8;
      font-weight: 600;
      text-decoration: underline;
    }

    /* Pupil "Tonight's Homework" Checklist Banner */
    #hh-pupil-hw-banner {
      width: calc(100% - 32px);
      max-width: 1140px;
      margin: 12px auto 4px auto;
      background: #ffffff;
      border: 2px solid #2563eb;
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.12);
      overflow: hidden;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #0f172a;
      box-sizing: border-box;
    }
    .hh-pupil-hw-head {
      background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%);
      border-bottom: 1px solid #dbeafe;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hh-pupil-hw-steps {
      padding: 12px 16px 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hh-pupil-hw-step {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 12px;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      background: #ffffff;
    }
    .hh-pupil-hw-step.is-done {
      background: #f0fdf4;
      border-color: #86efac;
    }
  `;
  document.head.appendChild(style);
}

function renderVleToggleHtml(vleMode, onChangeFnName) {
  const isRich = vleMode !== 'plain';
  return `
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
      <span style="font-size: 0.74rem; font-weight: 700; color: #475569;">VLE Format:</span>
      <div style="display: inline-flex; background: #e2e8f0; padding: 2px; border-radius: 8px; gap: 2px;">
        <button type="button" onclick="${onChangeFnName}('rich')" style="padding: 4px 9px; border: none; border-radius: 6px; font-size: 0.73rem; font-weight: 700; cursor: pointer; background: ${isRich ? '#ffffff' : 'transparent'}; color: ${isRich ? '#1d4ed8' : '#475569'}; box-shadow: ${isRich ? '0 1px 3px rgba(15,23,42,0.1)' : 'none'};">
          Firefly / Teams / Satchel
        </button>
        <button type="button" onclick="${onChangeFnName}('plain')" style="padding: 4px 9px; border: none; border-radius: 6px; font-size: 0.73rem; font-weight: 700; cursor: pointer; background: ${!isRich ? '#ffffff' : 'transparent'}; color: ${!isRich ? '#1d4ed8' : '#475569'}; box-shadow: ${!isRich ? '0 1px 3px rgba(15,23,42,0.1)' : 'none'};">
          ClassCharts / Classroom
        </button>
      </div>
    </div>
  `;
}

function recordDiaryAndCopy(hwState, pkg, copyModeOverride = null) {
  const effectiveVle = copyModeOverride || hwState.vleMode || 'rich';
  const plainToCopy = hwState.customPlainOverride !== null ? hwState.customPlainOverride : pkg.plainText;
  const htmlToCopy =
    hwState.customPlainOverride !== null
      ? `<p>${escHtml(hwState.customPlainOverride).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>`
      : pkg.htmlText;

  const selectedClasses = getSelectedClassesFromState(hwState);
  if (selectedClasses.length > 0) {
    saveClassLabel(selectedClasses.join(', '), hwState.unitId);
  } else if (hwState.className) {
    saveClassLabel(hwState.className, hwState.unitId);
  }

  const summaryParts = [];
  if (hwState.mode === 'revision') {
    summaryParts.push(hwState.revScope === 'lesson' ? 'Lesson Revision' : 'Unit Revision');
  } else {
    if (hwState.selectedStages.length) {
      summaryParts.push(`Stages ${hwState.selectedStages.join(',')}`);
    }
    if (hwState.selectedTasks.length) {
      summaryParts.push(`${hwState.selectedTasks.length} Task${hwState.selectedTasks.length > 1 ? 's' : ''}`);
    }
    if (Array.isArray(hwState.selectedExtensions) && hwState.selectedExtensions.length > 0) {
      summaryParts.push(`+${hwState.selectedExtensions.length} Go Deeper`);
    }
    if (hwState.includeLockIn) {
      summaryParts.push('5m Lock-In');
    }
  }
  if (Array.isArray(hwState.rotationBursts) && hwState.rotationBursts.length > 0) {
    summaryParts.push(
      `+${hwState.rotationBursts.length} Rotation Lesson${hwState.rotationBursts.length > 1 ? 's' : ''}`,
    );
  }
  if (Array.isArray(hwState.spacedUnits) && hwState.spacedUnits.length > 0) {
    summaryParts.push(`+${hwState.spacedUnits.length} Spaced Unit${hwState.spacedUnits.length > 1 ? 's' : ''}`);
  }

  addDiaryEntry({
    id: `hw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    dueDate: hwState.dueDate || '',
    className: selectedClasses.length > 0 ? selectedClasses.join(' / ') : hwState.className || 'Unassigned',
    classes: selectedClasses,
    mode: hwState.mode,
    title: pkg.headingTitle,
    unitId: hwState.unitId,
    lessonIndex: hwState.lessonIndex,
    vleMode: effectiveVle,
    summary: summaryParts.join(' • ') || 'Lesson Homework',
    plainText: plainToCopy,
    htmlText: htmlToCopy,
    missionUrl: pkg.missionUrl,
    rotationBursts: Array.isArray(hwState.rotationBursts)
      ? hwState.rotationBursts.map((b) => ({
          unitId: resolveCanonicalUnitId(b.unitId),
          lessonIndex: typeof b.lessonIndex === 'number' ? b.lessonIndex : 0,
          title: String(b.title || '').slice(0, 140),
          story: b.story !== false,
          quiz: b.quiz !== false,
          cloze: Boolean(b.cloze),
        }))
      : [],
    stateSnapshot: JSON.parse(JSON.stringify(hwState)),
  });

  updateStudioDom();
  updateDrawerDom();

  copyDualToClipboard(htmlToCopy, plainToCopy, effectiveVle).then(() => {
    const label =
      effectiveVle === 'rich'
        ? 'Homework copied with clickable links — ready to paste into Microsoft Teams or your school VLE!'
        : 'Clean homework copied — paste into ClassCharts or Google Classroom (and use "Copy 1 Checklist Link" for Web Links)!';
    showShareToast(label);
  });
}

// =============================================================================
// SURFACE 1: FAST SLIDE-OVER HW DRAWER
// =============================================================================

let drawerState = null;

function closeLessonHomeworkDrawer() {
  const backdrop = document.getElementById('hh-hw-drawer-backdrop');
  if (backdrop) backdrop.remove();
  if (typeof document !== 'undefined' && window.__hhHwDrawerEsc) {
    document.removeEventListener('keydown', window.__hhHwDrawerEsc);
    window.__hhHwDrawerEsc = null;
  }
}

function renderRotationPanelHtml({ hwState, surface = 'studio', availableUnits = [] } = {}) {
  const isDrawer = surface === 'drawer';
  const activeCls = getPrimarySelectedClassForState(hwState);
  const attachList = Array.isArray(hwState?.rotationBursts) ? hwState.rotationBursts : [];
  const selectId = isDrawer ? 'hh-rot-pool-select-drawer' : 'hh-rot-pool-select-studio';

  if (!activeCls) {
    return `
      <div style="border:1.5px dashed #cbd5e1;border-radius:10px;padding:${isDrawer ? '10px 12px' : '12px 14px'};background:#f8fafc;">
        <div style="font-size:0.8rem;font-weight:700;color:#334155;">
          <i class="fa-solid fa-rotate" style="color:#059669;margin-right:6px;"></i>Spaced Revision Rotation
        </div>
        <div style="font-size:0.75rem;color:#64748b;margin-top:3px;">
          Select a class above to see its methodical lesson-by-lesson revision queue.
        </div>
      </div>
    `;
  }

  const plan = computeClassRotationPlan(activeCls, {
    excludeBursts: attachList,
    skipOffset: hwState?.rotationSkipOffset || 0,
  });

  const poolChoices = availableUnits.filter(
    (u) => u.id !== resolveCanonicalUnitId(hwState?.unitId) && !plan.pool.includes(u.id),
  );
  const fallbackPoolChoices = availableUnits.filter((u) => !plan.pool.includes(u.id));
  const selectChoices = poolChoices.length > 0 ? poolChoices : fallbackPoolChoices;

  const attachedHtml =
    attachList.length > 0
      ? `
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:${isDrawer ? '8px' : '10px'};">
          ${attachList
            .map((burst, bIdx) => {
              const canonU = resolveCanonicalUnitId(burst.unitId);
              const uTitle = getCanonicalUnitTitle(canonU, canonU);
              const cachedLessons = getCachedRotationUnitLessons(canonU) || [];
              const lessonMeta = cachedLessons[burst.lessonIndex] || null;
              const displayTitle = burst.title || lessonMeta?.title || `Lesson ${burst.lessonIndex + 1}`;
              return `
                <div style="border:1.5px solid #a7f3d0;background:#ecfdf5;border-radius:10px;padding:${isDrawer ? '9px 10px' : '10px 12px'};">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:0.71rem;font-weight:800;color:#047857;text-transform:uppercase;letter-spacing:0.03em;">
                        <i class="fa-solid fa-rotate" style="margin-right:4px;"></i>${escHtml(uTitle)} • Lesson ${burst.lessonIndex + 1}
                      </div>
                      ${
                        !isDrawer && cachedLessons.length > 0
                          ? `<select class="hh-studio-select" style="margin-top:4px;padding:4px 8px;font-size:0.78rem;background:#ffffff;" onchange="window.__hhRotationChangeLesson('${surface}', ${bIdx}, this.value)">
                              ${cachedLessons
                                .map(
                                  (ls) =>
                                    `<option value="${ls.index}" ${ls.index === burst.lessonIndex ? 'selected' : ''}>L${ls.index + 1}: ${escHtml(ls.title)}</option>`,
                                )
                                .join('')}
                            </select>`
                          : `<div style="font-size:0.82rem;font-weight:700;color:#0f172a;margin-top:2px;line-height:1.3;">${escHtml(displayTitle)}</div>`
                      }
                    </div>
                    <button type="button" class="hh-hw-close-btn" style="padding:3px 7px;" title="Remove rotation lesson" onclick="window.__hhRotationRemoveBurst('${surface}', ${bIdx})">
                      <i class="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;">
                    ${[
                      { key: 'story', label: '2-Min Story', active: burst.story !== false },
                      { key: 'quiz', label: 'Lesson Quiz', active: burst.quiz !== false },
                      { key: 'cloze', label: 'Gap Fill', active: Boolean(burst.cloze) },
                    ]
                      .map(
                        (act) => `
                          <button type="button" class="hh-hw-chip ${act.active ? 'is-active' : ''}" style="padding:3px 9px;font-size:0.72rem;" onclick="window.__hhRotationToggleActivity('${surface}', ${bIdx}, '${act.key}')">
                            ${act.active ? '✓ ' : ''}${act.label}
                          </button>
                        `,
                      )
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : '';

  if (plan.pool.length === 0) {
    return `
      <div style="border:1.5px solid #cbd5e1;border-radius:10px;padding:${isDrawer ? '10px 12px' : '12px 14px'};background:#f8fafc;">
        <div style="font-size:0.82rem;font-weight:800;color:#0f172a;">
          <i class="fa-solid fa-rotate" style="color:#059669;margin-right:6px;"></i>Set ${escHtml(activeCls)}’s Prior Units to Rotate
        </div>
        <div style="font-size:0.74rem;color:#475569;margin-top:2px;margin-bottom:8px;">
          Pick units ${escHtml(activeCls)} already studied so every homework can attach a 5-min 2-Min Story + Quiz + Gap Fill burst.
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <select id="${selectId}" class="hh-studio-select" style="flex:1;min-width:170px;padding:6px 9px;font-size:0.78rem;background:#ffffff;">
            ${renderUnitOptionsHtml(selectChoices, selectChoices[0]?.id || '')}
          </select>
          <button type="button" class="hh-hw-primary-btn" style="padding:7px 12px;font-size:0.76rem;" onclick="window.__hhRotationAddPoolUnit('${surface}', '${escHtml(activeCls)}', '${selectId}')">
            <i class="fa-solid fa-plus"></i> <span>Add Unit</span>
          </button>
        </div>
        ${attachedHtml}
      </div>
    `;
  }

  const next1 = plan.queue[0] || null;
  const next2 = plan.queue[1] || null;
  const statsHtml = plan.unitStats
    .map((st) => {
      const label = st.total > 0 ? `${st.revised}/${st.total}` : '…';
      return `
        <span style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:#ffffff;border:1px solid #cbd5e1;font-size:0.71rem;font-weight:700;color:#0f172a;">
          <span style="color:#047857;">${escHtml(st.unitTitle)}</span>
          <span style="color:#64748b;">${label}${st.passNum > 1 ? ` • Pass ${st.passNum}` : ''}</span>
          ${
            !isDrawer
              ? `<button type="button" title="Remove from ${escHtml(activeCls)} rotation" onclick="window.__hhRotationRemovePoolUnit('${surface}', '${escHtml(activeCls)}', '${escHtml(st.unitId)}')" style="border:none;background:transparent;color:#94a3b8;cursor:pointer;padding:0 2px;font-size:0.72rem;line-height:1;">&times;</button>`
              : ''
          }
        </span>
      `;
    })
    .join('');

  return `
    <div style="border:1.5px solid #bfdbfe;border-radius:10px;padding:${isDrawer ? '10px 12px' : '12px 14px'};background:#f8fafc;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
        <div style="font-size:0.82rem;font-weight:800;color:#0f172a;">
          <i class="fa-solid fa-rotate" style="color:#059669;margin-right:6px;"></i>${escHtml(activeCls)} Rotation Queue
        </div>
        <span style="font-size:0.7rem;color:#475569;font-weight:600;">2-Min Story + Quiz + Gap Fill</span>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">
        ${statsHtml}
      </div>

      ${
        plan.loading && !next1
          ? `<div style="font-size:0.75rem;color:#64748b;padding:4px 0;"><i class="fa-solid fa-spinner fa-spin" style="margin-right:5px;"></i>Loading unit lessons for ${escHtml(activeCls)}…</div>`
          : next1
            ? `
              <div style="background:#ffffff;border:1px solid #dbeafe;border-radius:8px;padding:8px 10px;">
                <div style="font-size:0.72rem;font-weight:700;color:#1d4ed8;margin-bottom:4px;">
                  Up Next:
                  <span style="color:#0f172a;">${escHtml(next1.unitTitle)} L${next1.lessonIndex + 1} (${escHtml(truncateText(next1.title, 44))})</span>
                  ${next2 ? `<span style="color:#64748b;"> • Then ${escHtml(next2.unitTitle)} L${next2.lessonIndex + 1}</span>` : ''}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <button type="button" class="hh-hw-primary-btn" style="padding:5px 10px;font-size:0.74rem;" onclick="window.__hhRotationAttachNext('${surface}', 1)">
                    <i class="fa-solid fa-plus"></i> <span>Attach Next 1</span>
                  </button>
                  ${
                    next2
                      ? `<button type="button" class="hh-hw-secondary-btn" style="padding:5px 10px;font-size:0.74rem;" onclick="window.__hhRotationAttachNext('${surface}', 2)">
                          <i class="fa-solid fa-layer-group" style="color:#2563eb;"></i> <span>Attach Next 2</span>
                        </button>`
                      : ''
                  }
                  <button type="button" class="hh-hw-secondary-btn" style="padding:5px 9px;font-size:0.74rem;" onclick="window.__hhRotationSkipNext('${surface}')" title="Skip to the next lesson in queue">
                    <span>Skip &rarr;</span>
                  </button>
                </div>
              </div>
            `
            : `<div style="font-size:0.75rem;color:#475569;">All lessons in the current queue are already attached below.</div>`
      }

      ${attachedHtml}

      ${
        selectChoices.length > 0 && plan.pool.length < 8
          ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px;padding-top:8px;border-top:1px dashed #cbd5e1;">
              <select id="${selectId}" class="hh-studio-select" style="flex:1;min-width:150px;padding:4px 8px;font-size:0.74rem;background:#ffffff;">
                ${renderUnitOptionsHtml(selectChoices, selectChoices[0]?.id || '')}
              </select>
              <button type="button" class="hh-hw-secondary-btn" style="padding:4px 9px;font-size:0.73rem;" onclick="window.__hhRotationAddPoolUnit('${surface}', '${escHtml(activeCls)}', '${selectId}')">
                <i class="fa-solid fa-plus" style="color:#059669;"></i> <span>Add Unit</span>
              </button>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderDrawerBodyHtml() {
  if (!drawerState) return '';
  const restrictKs2 = isKs2SafeguardRestricted(drawerState.unitId);
  const availableUnits = getAvailableUnitsList(restrictKs2);
  const unitData = getUnitFromStateOrWindow(drawerState.unitId);
  const model = extractLessonHomeworkModel(drawerState.unitId, drawerState.lessonIndex, unitData);
  const rev = getUnitRevisionResources(drawerState.unitId, {
    lessonIndex: drawerState.revScope === 'lesson' ? drawerState.lessonIndex : null,
    unitData,
  });
  const savedClasses = getSavedClasses();
  const rotationPanelHtml = renderRotationPanelHtml({
    hwState: drawerState,
    surface: 'drawer',
    availableUnits,
  });

  const selectedDrawerClasses = getSelectedClassesFromState(drawerState);
  const classSectionHtml = `
    <div>
      <div class="hh-hw-section-title">
        <span>Class(es) <span style="font-weight:500;text-transform:none;color:#94a3b8;">(Tap one or more — logs to Diary)</span></span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        ${savedClasses
          .slice(0, 12)
          .map((cls) => {
            const active = selectedDrawerClasses.some((c) => c.toLowerCase() === cls.toLowerCase());
            return `<button type="button" class="hh-hw-chip ${active ? 'is-active' : ''}" onclick="window.__hhHwDrawerToggleClass('${escHtml(cls)}')">${active ? '✓ ' : ''}${escHtml(cls)}</button>`;
          })
          .join('')}
        <input type="text" value="${escHtml(drawerState.className)}" placeholder="e.g. 10H1" maxlength="60" oninput="window.__hhHwDrawerSetClass(this.value)" style="width:118px;padding:5px 9px;border:1px solid #cbd5e1;border-radius:999px;font-size:16px;font-family:inherit;outline:none;" />
      </div>
    </div>
  `;

  if (drawerState.mode === 'lesson') {
    const allStageNums = model.stages.map((s) => s.num);
    const isAllStages =
      allStageNums.length > 0 &&
      allStageNums.every((n) => drawerState.selectedStages.includes(n));
    const isTaskOnly = drawerState.selectedStages.length === 0 && drawerState.selectedTasks.length > 0;
    const selectedDrawerExts = Array.isArray(drawerState.selectedExtensions) ? drawerState.selectedExtensions : [];
    const isCleared =
      drawerState.selectedStages.length === 0 &&
      drawerState.selectedTasks.length === 0 &&
      selectedDrawerExts.length === 0;

    return `
      ${classSectionHtml}

      <div>
        <div class="hh-hw-section-title"><span>Quick Presets</span></div>
        <div class="hh-hw-presets">
          <button type="button" class="hh-hw-chip ${isAllStages ? 'is-active' : ''}" onclick="window.__hhHwDrawerPreset('all')">All Stages (1–${allStageNums.length || 5})</button>
          <button type="button" class="hh-hw-chip ${isTaskOnly ? 'is-active' : ''}" onclick="window.__hhHwDrawerPreset('task')">Written Task Only</button>
          <button type="button" class="hh-hw-chip ${isCleared ? 'is-active' : ''}" onclick="window.__hhHwDrawerPreset('clear')">Clear</button>
        </div>
      </div>

      ${
        model.stages.length > 0
          ? `<div>
              <div class="hh-hw-section-title">
                <span>Narrative Stages</span>
                <span style="font-weight:600;text-transform:none;color:#64748b;">${drawerState.selectedStages.length}/${model.stages.length} selected</span>
              </div>
              <div class="hh-hw-check-list">
                ${model.stages
                  .map((st) => {
                    const checked = drawerState.selectedStages.includes(st.num);
                    return `
                      <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}">
                        <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhHwDrawerToggleStage(${st.num})" />
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:0.83rem;font-weight:700;color:#0f172a;">Stage ${st.num}: ${escHtml(st.title)}</div>
                          ${st.question ? `<div style="font-size:0.74rem;color:#475569;margin-top:2px;line-height:1.35;">${escHtml(truncateText(st.question, 78))}</div>` : ''}
                        </div>
                      </label>
                    `;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        model.tasks.length > 0
          ? `<div>
              <div class="hh-hw-section-title">
                <span>Written &amp; Exam Tasks</span>
                ${model.workbookRef ? `<span style="font-weight:600;text-transform:none;color:#b45309;">${escHtml(model.workbookRef)}</span>` : ''}
              </div>
              <div class="hh-hw-check-list">
                ${model.tasks
                  .map((t) => {
                    const checked = drawerState.selectedTasks.includes(t.id);
                    return `
                      <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}">
                        <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhHwDrawerToggleTask('${escHtml(t.id)}')" />
                        <div style="min-width:0;flex:1;">
                          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                            <span style="font-size:0.83rem;font-weight:700;color:#0f172a;line-height:1.3;flex:1;min-width:140px;word-break:break-word;">${escHtml(t.shortLabel)}</span>
                            ${t.marks ? `<span style="font-size:0.68rem;font-weight:800;background:#fffbeb;color:#b45309;border:1px solid #fde68a;padding:1px 7px;border-radius:999px;white-space:nowrap;flex-shrink:0;">${escHtml(t.marks)}</span>` : ''}
                          </div>
                          ${(t.prompt || t.label) ? `<div style="font-size:0.74rem;color:#475569;margin-top:3px;line-height:1.35;word-break:break-word;">${escHtml(t.prompt || t.label)}</div>` : ''}
                        </div>
                      </label>
                    `;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        model.extensions && model.extensions.length > 0
          ? `<div>
              <div class="hh-hw-section-title">
                <span>${model.isKs2 ? 'History Detective Challenge (Optional)' : 'Go Deeper / Stretch Reading (Optional)'}</span>
                <span style="font-weight:600;text-transform:none;color:#64748b;">Off by default</span>
              </div>
              <div class="hh-hw-check-list">
                ${model.extensions
                  .map((ext) => {
                    const checked = selectedDrawerExts.includes(ext.slug);
                    const subNote = ext.pdfUrl
                      ? `Links the printable PDF pack &amp; interactive sheet — pupils ${model.isKs2 ? 'write their answer' : "note their Historian's Verdict"} on paper.`
                      : `Links the interactive sheet — pupils ${model.isKs2 ? 'write their answer' : "note their Historian's Verdict"} on paper.`;
                    return `
                      <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}" data-hw-ext-slug="${escHtml(ext.slug)}">
                        <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhHwDrawerToggleExtension('${escHtml(ext.slug)}')" />
                        <div style="min-width:0;flex:1;">
                          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                            <span style="font-size:0.83rem;font-weight:700;color:#0f172a;line-height:1.3;flex:1;min-width:140px;word-break:break-word;">${escHtml(ext.title)}</span>
                            <span style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;flex-shrink:0;">
                              ${ext.localPack ? `<span style="font-size:0.66rem;font-weight:800;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:1px 6px;border-radius:999px;white-space:nowrap;">Local Study</span>` : ''}
                              ${ext.pdfUrl ? `<span style="font-size:0.66rem;font-weight:800;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 6px;border-radius:999px;white-space:nowrap;">PDF</span>` : ''}
                              <span style="font-size:0.66rem;font-weight:700;background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;padding:1px 6px;border-radius:999px;white-space:nowrap;">${ext.readingMinutes}m read</span>
                            </span>
                          </div>
                          <div style="font-size:0.74rem;color:#475569;margin-top:3px;line-height:1.35;">${subNote}</div>
                        </div>
                      </label>
                    `;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div>
        <div class="hh-hw-section-title"><span>Spaced Revision Rotation (5–10 mins)</span></div>
        ${rotationPanelHtml}
      </div>

      <div>
        <div class="hh-hw-section-title"><span>Active Retrieval Lock-In (Recommended)</span></div>
        <label class="hh-hw-check-row ${drawerState.includeLockIn ? 'is-checked' : ''}">
          <input type="checkbox" ${drawerState.includeLockIn ? 'checked' : ''} onchange="window.__hhHwDrawerToggleLockIn()" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.83rem;font-weight:700;color:#0f172a;">
              ${model.hasCloze ? 'Quick 5 Check &amp; Gap Fill (5 mins)' : model.hasQuiz ? 'Quick 5 Check (5 mins)' : 'Unit Quiz &amp; Flashcards (5 mins)'}
            </div>
            <div style="font-size:0.74rem;color:#475569;margin-top:2px;">Turns passive note-making into active memory testing.</div>
          </div>
        </label>
      </div>
    `;
  }

  // Revision HW Tab
  return `
    ${classSectionHtml}

    <div>
      <div class="hh-hw-section-title"><span>Revision Scope</span></div>
      <div class="hh-hw-presets">
        <button type="button" class="hh-hw-chip ${drawerState.revScope === 'lesson' ? 'is-active' : ''}" onclick="window.__hhHwDrawerSetRevScope('lesson')">This Lesson</button>
        <button type="button" class="hh-hw-chip ${drawerState.revScope === 'unit' ? 'is-active' : ''}" onclick="window.__hhHwDrawerSetRevScope('unit')">Whole Unit</button>
      </div>
    </div>

    <div>
      <div class="hh-hw-section-title"><span>4-Step Active Revision Routine</span></div>
      <div class="hh-hw-check-list">
        ${rev.steps
          .map((st) => {
            const checked = drawerState.selectedRevisionSteps.includes(st.id);
            return `
              <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}">
                <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhHwDrawerToggleRevStep('${escHtml(st.id)}')" />
                <div style="min-width:0;flex:1;">
                  <div style="font-size:0.82rem;font-weight:800;color:#0f172a;">${st.stepNum}. ${escHtml(st.heading)}</div>
                  <div style="font-size:0.74rem;color:#475569;margin-top:2px;line-height:1.35;">${escHtml(st.actionLabel)}</div>
                </div>
              </label>
            `;
          })
          .join('')}
      </div>
    </div>

    <div>
      <div class="hh-hw-section-title"><span>Spaced Revision Rotation (5–10 mins)</span></div>
      ${rotationPanelHtml}
    </div>

    <div>
      <div class="hh-hw-section-title"><span>Accountability Check</span></div>
      <label class="hh-hw-check-row ${drawerState.includeProof ? 'is-checked' : ''}">
        <input type="checkbox" ${drawerState.includeProof ? 'checked' : ''} onchange="window.__hhHwDrawerToggleProof()" />
        <div style="min-width:0;flex:1;">
          <div style="font-size:0.82rem;font-weight:700;color:#0f172a;">Include "Proof of Revision" line</div>
          <div style="font-size:0.74rem;color:#475569;margin-top:2px;">Asks pupils to bring an 80%+ quiz screenshot or 1 green-pen self-marked answer.</div>
        </div>
      </label>
    </div>
  `;
}

function updateDrawerDom() {
  const backdrop = document.getElementById('hh-hw-drawer-backdrop');
  if (!backdrop || !drawerState) return;
  const bodyEl = backdrop.querySelector('#hh-hw-drawer-body');
  const vleWrap = backdrop.querySelector('#hh-hw-drawer-vle-wrap');
  const lessonTabBtn = backdrop.querySelector('#hh-hw-tab-lesson');
  const revTabBtn = backdrop.querySelector('#hh-hw-tab-revision');
  if (lessonTabBtn) lessonTabBtn.classList.toggle('is-active', drawerState.mode === 'lesson');
  if (revTabBtn) revTabBtn.classList.toggle('is-active', drawerState.mode === 'revision');
  if (bodyEl) bodyEl.innerHTML = renderDrawerBodyHtml();
  if (vleWrap) vleWrap.innerHTML = renderVleToggleHtml(drawerState.vleMode, 'window.__hhHwDrawerSetVle');
}

export async function openLessonHomeworkDrawer({
  unitId = null,
  lessonIndex = null,
  initialTab = 'lesson',
} = {}) {
  if (!hasVerifiedStaffSession()) {
    if (typeof window !== 'undefined' && typeof window.toggleVerifiedStaffLogin === 'function') {
      window.toggleVerifiedStaffLogin();
    }
    return;
  }
  injectHomeworkStudioStyles();
  closeLessonHomeworkDrawer();
  if (loadClassRoster().length === 0) {
    await syncDiaryFromCloud({ silent: true });
  }

  const targetUnit = resolveCanonicalUnitId(
    unitId || state.selectedUnitId || (typeof window !== 'undefined' && window.currentUnitId) || 'weimar_nazi_germany',
  );
  const [unitData] = await Promise.all([
    fetchUnitDataSafely(targetUnit),
    preloadExtensionIndex(),
  ]);
  const resolvedIdx =
    typeof lessonIndex === 'number' && lessonIndex >= 0
      ? lessonIndex
      : typeof window !== 'undefined' && typeof window.currentLessonIndex === 'number'
        ? window.currentLessonIndex
        : null;

  drawerState = createInitialHomeworkState({
    unitId: targetUnit,
    lessonIndex: resolvedIdx,
    initialTab: initialTab === 'revision' || resolvedIdx === null ? 'revision' : 'lesson',
    unitData,
  });
  if (resolvedIdx === null) {
    drawerState.revScope = 'unit';
  }

  const model = extractLessonHomeworkModel(targetUnit, drawerState.lessonIndex, unitData);
  const subtitle =
    drawerState.revScope === 'unit' && drawerState.mode === 'revision'
      ? model.unitTitle
      : model.pageRefSummary
        ? `${model.lessonTitle} • ${model.pageRefSummary}`
        : model.lessonTitle;

  const backdrop = document.createElement('div');
  backdrop.id = 'hh-hw-drawer-backdrop';
  backdrop.innerHTML = `
    <div class="hh-hw-drawer" role="dialog" aria-modal="true" aria-label="Homework Setter">
      <div class="hh-hw-drawer-header">
        <div style="min-width:0;">
          <div style="font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#2563eb;margin-bottom:3px;">
            <i class="fa-solid fa-clipboard-list"></i> Set Homework for VLE
          </div>
          <h2 style="margin:0;font-size:1.08rem;font-weight:800;color:#0f172a;line-height:1.25;">${escHtml(model.unitTitle)}</h2>
          <div style="font-size:0.78rem;color:#475569;margin-top:3px;line-height:1.35;">${escHtml(subtitle)}</div>
        </div>
        <button type="button" class="hh-hw-close-btn" aria-label="Close Homework Drawer" onclick="window.__hhHwDrawerClose()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="hh-hw-tabs">
        <button type="button" id="hh-hw-tab-lesson" class="hh-hw-tab-btn ${drawerState.mode === 'lesson' ? 'is-active' : ''}" onclick="window.__hhHwDrawerSetMode('lesson')">
          <i class="fa-solid fa-pen-to-square"></i> <span>Lesson HW</span>
        </button>
        <button type="button" id="hh-hw-tab-revision" class="hh-hw-tab-btn ${drawerState.mode === 'revision' ? 'is-active' : ''}" onclick="window.__hhHwDrawerSetMode('revision')">
          <i class="fa-solid fa-rotate"></i> <span>Revision HW</span>
        </button>
      </div>

      <div id="hh-hw-drawer-body" class="hh-hw-drawer-body">
        ${renderDrawerBodyHtml()}
      </div>

      <div class="hh-hw-drawer-footer">
        <div id="hh-hw-drawer-vle-wrap">
          ${renderVleToggleHtml(drawerState.vleMode, 'window.__hhHwDrawerSetVle')}
        </div>
        <div style="display:flex;gap:8px;align-items:stretch;">
          <button type="button" class="hh-hw-primary-btn" style="flex:1.35;" onclick="window.__hhHwDrawerCopy()">
            <i class="fa-solid fa-copy"></i> <span>Copy Homework</span>
          </button>
          <button type="button" class="hh-hw-secondary-btn" style="flex:1;" title="Copy 1 single URL for ClassCharts 'Add web link' or Google Classroom 'Add link'" onclick="window.__hhHwDrawerCopyChecklistLink()">
            <i class="fa-solid fa-link" style="color:#2563eb;"></i> <span>1 Checklist Link</span>
          </button>
        </div>
        <div style="text-align:center;">
          <button type="button" onclick="window.__hhHwDrawerOpenStudio()" style="background:transparent;border:none;color:#1d4ed8;font-size:0.78rem;font-weight:700;cursor:pointer;padding:2px 6px;">
            + Mix another unit / Open Homework Studio &amp; Diary &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeLessonHomeworkDrawer();
  });
  window.__hhHwDrawerEsc = (e) => {
    if (e.key === 'Escape') closeLessonHomeworkDrawer();
  };
  document.addEventListener('keydown', window.__hhHwDrawerEsc);
  document.body.appendChild(backdrop);
}

// Drawer global callbacks
if (typeof window !== 'undefined') {
  window.__hhHwDrawerClose = closeLessonHomeworkDrawer;
  window.__hhHwDrawerSetMode = (mode) => {
    if (!drawerState) return;
    drawerState.mode = mode === 'revision' ? 'revision' : 'lesson';
    if (drawerState.mode === 'revision') {
      drawerState.timeBudget = '30 mins';
    } else {
      drawerState.timeBudget = '25 mins';
    }
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleClass = (cls) => {
    if (!drawerState) return;
    toggleClassOnState(drawerState, cls);
    drawerState.rotationSkipOffset = 0;
    const item = getClassRosterItem(getPrimarySelectedClassForState(drawerState));
    if (item?.revisionPool?.length) ensureRotationPoolUnitsLoaded(item.revisionPool);
    updateDrawerDom();
  };
  window.__hhHwDrawerSetClass = (val) => {
    if (!drawerState) return;
    drawerState.className = String(val || '').slice(0, 60);
    drawerState.selectedClasses = parseClassListString(drawerState.className);
    drawerState.rotationSkipOffset = 0;
    const item = getClassRosterItem(getPrimarySelectedClassForState(drawerState));
    if (item?.revisionPool?.length) ensureRotationPoolUnitsLoaded(item.revisionPool);
  };
  window.__hhHwDrawerPreset = (preset) => {
    if (!drawerState) return;
    const unitData = getUnitFromStateOrWindow(drawerState.unitId);
    const model = extractLessonHomeworkModel(drawerState.unitId, drawerState.lessonIndex, unitData);
    const allNums = model.stages.map((s) => s.num);
    if (preset === 'all') {
      drawerState.selectedStages = allNums;
      drawerState.selectedTasks = model.tasks.length > 0 ? [model.tasks[0].id] : [];
      drawerState.includeLockIn = true;
    } else if (preset === 'task') {
      drawerState.selectedStages = [];
      drawerState.selectedTasks = model.tasks.map((t) => t.id);
      drawerState.includeLockIn = true;
    } else if (preset === 'clear') {
      drawerState.selectedStages = [];
      drawerState.selectedTasks = [];
      drawerState.selectedExtensions = [];
    }
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleStage = (num) => {
    if (!drawerState) return;
    const set = new Set(drawerState.selectedStages);
    if (set.has(num)) set.delete(num);
    else set.add(num);
    drawerState.selectedStages = Array.from(set).sort((a, b) => a - b);
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleTask = (id) => {
    if (!drawerState) return;
    const set = new Set(drawerState.selectedTasks);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    drawerState.selectedTasks = Array.from(set);
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleExtension = (slug) => {
    if (!drawerState) return;
    const set = new Set(Array.isArray(drawerState.selectedExtensions) ? drawerState.selectedExtensions : []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    drawerState.selectedExtensions = Array.from(set);
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleLockIn = () => {
    if (!drawerState) return;
    drawerState.includeLockIn = !drawerState.includeLockIn;
    updateDrawerDom();
  };
  window.__hhHwDrawerSetRevScope = (scope) => {
    if (!drawerState) return;
    drawerState.revScope = scope === 'unit' ? 'unit' : 'lesson';
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleRevStep = (id) => {
    if (!drawerState) return;
    const set = new Set(drawerState.selectedRevisionSteps);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    drawerState.selectedRevisionSteps = Array.from(set);
    updateDrawerDom();
  };
  window.__hhHwDrawerToggleProof = () => {
    if (!drawerState) return;
    drawerState.includeProof = !drawerState.includeProof;
    updateDrawerDom();
  };
  window.__hhHwDrawerSetVle = (mode) => {
    if (!drawerState) return;
    drawerState.vleMode = mode === 'plain' ? 'plain' : 'rich';
    setSavedVleMode(drawerState.vleMode);
    updateDrawerDom();
  };
  window.__hhHwDrawerCopy = () => {
    if (!drawerState) return;
    const pkg = buildHomeworkPackage(drawerState);
    recordDiaryAndCopy(drawerState, pkg);
  };
  window.__hhHwDrawerCopyChecklistLink = () => {
    if (!drawerState) return;
    const pkg = buildHomeworkPackage(drawerState);
    copyDualToClipboard(`<a href="${escHtml(pkg.missionUrl)}">Tonight's History Homework Checklist</a>`, pkg.missionUrl, 'plain').then(() => {
      showShareToast('Single Homework Checklist link copied — paste into ClassCharts "Add web link" or Google Classroom!');
    });
  };
  window.__hhHwDrawerOpenStudio = () => {
    const seed = drawerState ? JSON.parse(JSON.stringify(drawerState)) : null;
    closeLessonHomeworkDrawer();
    if (typeof window.switchView === 'function') {
      window.switchView('homework-studio', null, false, { seedState: seed });
    }
  };
}

// =============================================================================
// SURFACE 2: DEDICATED 2-PANEL HOMEWORK STUDIO & TEACHER DIARY
// =============================================================================

let studioTab = 'build';
let diaryClassFilter = 'all';
let diaryCloneTargetId = null;

function isKs2SafeguardRestricted(unitId) {
  if (isStaffModeActive()) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('portal') === 'ks2') return true;
    if (sessionStorage.getItem('hh_portal') === 'ks2') return true;
  } catch (_) {}
  return isKs2Unit(unitId);
}

function renderUnitOptionsHtml(units, selectedId) {
  const groups = groupUnitsForSelect(units);
  return groups
    .map(
      (g) => `
      <optgroup label="${escHtml(g.label)}">
        ${g.items
          .map(
            (u) =>
              `<option value="${escHtml(u.id)}" ${u.id === selectedId ? 'selected' : ''}>${escHtml(u.title)}</option>`,
          )
          .join('')}
      </optgroup>
    `,
    )
    .join('');
}

function renderStudioBuilderHtml() {
  if (!studioState) return '';
  const restrictKs2 = isKs2SafeguardRestricted(studioState.unitId);
  const availableUnits = getAvailableUnitsList(restrictKs2);
  const unitData = getUnitFromStateOrWindow(studioState.unitId);
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const model = extractLessonHomeworkModel(studioState.unitId, studioState.lessonIndex, unitData);
  const rev = getUnitRevisionResources(studioState.unitId, {
    lessonIndex: studioState.revScope === 'lesson' ? studioState.lessonIndex : null,
    unitData,
  });
  const savedClasses = getSavedClasses();
  const pkg = buildHomeworkPackage(studioState);
  const displayPlain =
    studioState.customPlainOverride !== null ? studioState.customPlainOverride : pkg.plainText;

  return `
    <div class="hh-studio-grid">
      <!-- LEFT PANEL: BUILD -->
      <div style="display:flex;flex-direction:column;gap:16px;">
        <!-- Card 1: Core Lesson / Unit Selection -->
        <section class="hh-studio-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <h2 style="margin:0;font-size:1rem;font-weight:800;color:#0f172a;">1. Core Homework</h2>
            <div style="display:inline-flex;background:#f1f5f9;padding:3px;border-radius:8px;gap:3px;">
              <button type="button" onclick="window.__hhStudioSetMode('lesson')" style="padding:5px 11px;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer;background:${studioState.mode === 'lesson' ? '#ffffff' : 'transparent'};color:${studioState.mode === 'lesson' ? '#1d4ed8' : '#475569'};box-shadow:${studioState.mode === 'lesson' ? '0 1px 3px rgba(15,23,42,0.1)' : 'none'};">Lesson HW</button>
              <button type="button" onclick="window.__hhStudioSetMode('revision')" style="padding:5px 11px;border:none;border-radius:6px;font-size:0.78rem;font-weight:700;cursor:pointer;background:${studioState.mode === 'revision' ? '#ffffff' : 'transparent'};color:${studioState.mode === 'revision' ? '#1d4ed8' : '#475569'};box-shadow:${studioState.mode === 'revision' ? '0 1px 3px rgba(15,23,42,0.1)' : 'none'};">Revision HW</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:4px;">Unit</label>
              <select class="hh-studio-select" onchange="window.__hhStudioChangeUnit(this.value)">
                ${renderUnitOptionsHtml(availableUnits, studioState.unitId)}
              </select>
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:4px;">${studioState.mode === 'revision' ? 'Scope / Lesson' : 'Lesson'}</label>
              <select class="hh-studio-select" onchange="window.__hhStudioChangeLesson(this.value)">
                ${
                  studioState.mode === 'revision'
                    ? `<option value="unit" ${studioState.revScope === 'unit' ? 'selected' : ''}>Whole Unit (${escHtml(model.unitTitle)})</option>`
                    : ''
                }
                ${lessons
                  .map((l, idx) => {
                    const selected =
                      (studioState.mode === 'lesson' || studioState.revScope === 'lesson') &&
                      studioState.lessonIndex === idx;
                    return `<option value="${idx}" ${selected ? 'selected' : ''}>${escHtml(stripHtmlTags(l.title || `Lesson ${idx + 1}`))}</option>`;
                  })
                  .join('')}
              </select>
            </div>
          </div>

          ${
            model.pageRefSummary && (studioState.mode === 'lesson' || studioState.revScope === 'lesson')
              ? `<div style="margin-bottom:12px;padding:7px 11px;background:#f8fafc;border:1px solid #e2e8f0;border-left:3px solid #0284c7;border-radius:7px;font-size:0.78rem;color:#334155;font-weight:600;">
                  <i class="fa-solid fa-book-open-reader" style="color:#0284c7;margin-right:6px;"></i>Auto-linked desk copies: <strong>${escHtml(model.pageRefSummary)}</strong>
                </div>`
              : ''
          }

          ${
            studioState.mode === 'lesson'
              ? `
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
                  <button type="button" class="hh-hw-chip" onclick="window.__hhStudioPreset('all')">All Stages</button>
                  <button type="button" class="hh-hw-chip" onclick="window.__hhStudioPreset('task')">Written Task Only</button>
                  <button type="button" class="hh-hw-chip" onclick="window.__hhStudioPreset('clear')">Clear</button>
                </div>

                ${
                  model.stages.length > 0
                    ? `<div style="margin-bottom:12px;">
                        <div class="hh-hw-section-title"><span>Narrative Stages</span></div>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;">
                          ${model.stages
                            .map((st) => {
                              const checked = studioState.selectedStages.includes(st.num);
                              return `
                                <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}" style="padding:7px 10px;">
                                  <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhStudioToggleStage(${st.num})" />
                                  <span style="font-size:0.8rem;font-weight:700;color:#0f172a;line-height:1.3;">Stage ${st.num}: ${escHtml(st.title)}</span>
                                </label>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }

                ${
                  model.tasks.length > 0
                    ? `<div style="margin-bottom:12px;">
                        <div class="hh-hw-section-title"><span>Written &amp; Exam Tasks</span></div>
                        <div class="hh-hw-check-list">
                          ${model.tasks
                            .map((t) => {
                              const checked = studioState.selectedTasks.includes(t.id);
                              return `
                                <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}" style="padding:8px 10px;">
                                  <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhStudioToggleTask('${escHtml(t.id)}')" />
                                  <div style="min-width:0;flex:1;">
                                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                                      <span style="font-size:0.81rem;font-weight:700;color:#0f172a;line-height:1.3;flex:1;min-width:140px;word-break:break-word;">${escHtml(t.shortLabel)}</span>
                                      ${t.marks ? `<span style="font-size:0.68rem;font-weight:800;background:#fffbeb;color:#b45309;border:1px solid #fde68a;padding:1px 7px;border-radius:999px;white-space:nowrap;flex-shrink:0;">${escHtml(t.marks)}</span>` : ''}
                                    </div>
                                    ${(t.prompt || t.label) ? `<div style="font-size:0.74rem;color:#475569;margin-top:2px;line-height:1.35;word-break:break-word;">${escHtml(t.prompt || t.label)}</div>` : ''}
                                  </div>
                                </label>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }

                ${
                  model.extensions && model.extensions.length > 0
                    ? `<div style="margin-bottom:12px;">
                        <div class="hh-hw-section-title">
                          <span>${model.isKs2 ? 'History Detective Challenge (Optional)' : 'Go Deeper / Stretch Reading (Optional)'}</span>
                          <span style="font-weight:600;text-transform:none;color:#64748b;">Off by default</span>
                        </div>
                        <div class="hh-hw-check-list">
                          ${model.extensions
                            .map((ext) => {
                              const selectedStudioExts = Array.isArray(studioState.selectedExtensions)
                                ? studioState.selectedExtensions
                                : [];
                              const checked = selectedStudioExts.includes(ext.slug);
                              const subNote = ext.pdfUrl
                                ? `Links the printable PDF pack &amp; interactive sheet — pupils ${model.isKs2 ? 'write their answer' : "note their Historian's Verdict"} on paper.`
                                : `Links the interactive sheet — pupils ${model.isKs2 ? 'write their answer' : "note their Historian's Verdict"} on paper.`;
                              return `
                                <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}" style="padding:8px 10px;" data-hw-ext-slug="${escHtml(ext.slug)}">
                                  <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhStudioToggleExtension('${escHtml(ext.slug)}')" />
                                  <div style="min-width:0;flex:1;">
                                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                                      <span style="font-size:0.81rem;font-weight:700;color:#0f172a;line-height:1.3;flex:1;min-width:140px;word-break:break-word;">${escHtml(ext.title)}</span>
                                      <span style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;flex-shrink:0;">
                                        ${ext.localPack ? `<span style="font-size:0.66rem;font-weight:800;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:1px 6px;border-radius:999px;white-space:nowrap;">Local Study</span>` : ''}
                                        ${ext.pdfUrl ? `<span style="font-size:0.66rem;font-weight:800;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 6px;border-radius:999px;white-space:nowrap;">PDF</span>` : ''}
                                        <span style="font-size:0.66rem;font-weight:700;background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;padding:1px 6px;border-radius:999px;white-space:nowrap;">${ext.readingMinutes}m read</span>
                                      </span>
                                    </div>
                                    <div style="font-size:0.74rem;color:#475569;margin-top:2px;line-height:1.35;">${subNote}</div>
                                  </div>
                                </label>
                              `;
                            })
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }

                <label class="hh-hw-check-row ${studioState.includeLockIn ? 'is-checked' : ''}">
                  <input type="checkbox" ${studioState.includeLockIn ? 'checked' : ''} onchange="window.__hhStudioToggleLockIn()" />
                  <div>
                    <div style="font-size:0.82rem;font-weight:700;color:#0f172a;">5-Minute Retrieval Lock-In (Quick Check / Gap Fill)</div>
                    <div style="font-size:0.74rem;color:#475569;">Included by default so every homework embeds active memory recall.</div>
                  </div>
                </label>
              `
              : `
                <div class="hh-hw-check-list">
                  ${rev.steps
                    .map((st) => {
                      const checked = studioState.selectedRevisionSteps.includes(st.id);
                      return `
                        <label class="hh-hw-check-row ${checked ? 'is-checked' : ''}">
                          <input type="checkbox" ${checked ? 'checked' : ''} onchange="window.__hhStudioToggleRevStep('${escHtml(st.id)}')" />
                          <div>
                            <div style="font-size:0.83rem;font-weight:800;color:#0f172a;">${st.stepNum}. ${escHtml(st.heading)}</div>
                            <div style="font-size:0.75rem;color:#475569;margin-top:2px;">${escHtml(st.actionLabel)}</div>
                          </div>
                        </label>
                      `;
                    })
                    .join('')}
                </div>
              `
          }
        </section>

        <!-- Card 2: Per-Class Spaced Revision Rotation + Optional Whole-Unit Revision -->
        <section class="hh-studio-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h2 style="margin:0;font-size:1rem;font-weight:800;color:#0f172a;">2. Spaced Revision Rotation <span style="font-weight:500;font-size:0.82rem;color:#64748b;">(Lesson-by-Lesson)</span></h2>
              <div style="font-size:0.76rem;color:#475569;margin-top:2px;">Methodically rotate prior units lesson by lesson (2-Min Story + Lesson Quiz + Gap Fill) without forgetting what was covered.</div>
            </div>
          </div>

          ${renderRotationPanelHtml({ hwState: studioState, surface: 'studio', availableUnits })}

          <details style="margin-top:12px;" ${studioState.spacedUnits.length > 0 ? 'open' : ''}>
            <summary style="cursor:pointer;font-size:0.78rem;font-weight:700;color:#475569;user-select:none;">
              Optional: Add Whole-Unit Revision Link (${studioState.spacedUnits.length}/2)
            </summary>
            <div style="margin-top:8px;">
              ${
                studioState.spacedUnits.length < 2
                  ? `<button type="button" class="hh-hw-secondary-btn" style="margin-bottom:8px;" onclick="window.__hhStudioAddSpacedUnit()">
                      <i class="fa-solid fa-plus" style="color:#2563eb;"></i> <span>Add Whole Past Unit</span>
                    </button>`
                  : ''
              }
              ${
                studioState.spacedUnits.length === 0
                  ? ''
                  : studioState.spacedUnits
                      .map((sp, spIdx) => {
                        const spRes = getUnitRevisionResources(sp.unitId);
                        return `
                          <div style="border:1.5px solid #cbd5e1;border-radius:10px;padding:12px;background:#f8fafc;margin-top:8px;">
                            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
                              <select class="hh-studio-select" style="flex:1;padding:7px 10px;" onchange="window.__hhStudioChangeSpacedUnit(${spIdx}, this.value)">
                                ${renderUnitOptionsHtml(availableUnits, sp.unitId)}
                              </select>
                              <button type="button" class="hh-hw-close-btn" title="Remove spaced unit" onclick="window.__hhStudioRemoveSpacedUnit(${spIdx})">
                                <i class="fa-solid fa-xmark"></i>
                              </button>
                            </div>
                            <div style="display:flex;flex-wrap:wrap;gap:6px;">
                              ${[
                                { key: 'quiz', label: 'Quiz & Flashcards', show: true },
                                { key: 'timeline', label: 'Living Timeline', show: true },
                                { key: 'mindmap', label: 'Mind Map', show: true },
                                { key: 'arcade', label: 'Games Sprint', show: true },
                                { key: 'exam', label: 'Exam Practice', show: spRes.hasExamHub },
                              ]
                                .filter((a) => a.show)
                                .map((a) => {
                                  const on = Boolean(sp[a.key]);
                                  return `<button type="button" class="hh-hw-chip ${on ? 'is-active' : ''}" onclick="window.__hhStudioToggleSpacedAct(${spIdx}, '${a.key}')">${on ? '✓ ' : ''}${a.label}</button>`;
                                })
                                .join('')}
                            </div>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </details>
        </section>

        <!-- Card 3: Class, Time & Optional Note -->
        <section class="hh-studio-card">
          <h2 style="margin:0 0 12px 0;font-size:1rem;font-weight:800;color:#0f172a;">3. Class, Timing &amp; Evidence <span style="font-weight:500;font-size:0.82rem;color:#64748b;">(Optional)</span></h2>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:5px;">Class(es) — tap one or more (logs to Homework Diary)</label>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${savedClasses
                  .slice(0, 14)
                  .map((cls) => {
                    const active = getSelectedClassesFromState(studioState).some(
                      (c) => c.toLowerCase() === cls.toLowerCase(),
                    );
                    return `<button type="button" class="hh-hw-chip ${active ? 'is-active' : ''}" onclick="window.__hhStudioToggleClass('${escHtml(cls)}')">${active ? '✓ ' : ''}${escHtml(cls)}</button>`;
                  })
                  .join('')}
                ${(() => {
                  const twinCandidates = getTwinClassSuggestions(studioState);
                  if (twinCandidates.length === 0) return '';
                  return `<button type="button" class="hh-hw-chip" style="border-style:dashed;border-color:#93c5fd;background:#eff6ff;color:#1d4ed8;" onclick="window.__hhStudioAddClasses('${escHtml(twinCandidates.join(','))}')"><i class="fa-solid fa-user-group" style="font-size:0.68rem;"></i> + Also select ${escHtml(twinCandidates.join(' & '))}</button>`;
                })()}
                <input type="text" class="hh-studio-input" style="width:150px;padding:6px 10px;" value="${escHtml(studioState.className)}" placeholder="e.g. 11A / 11B" maxlength="60" oninput="window.__hhStudioSetClass(this.value)" />
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <div style="font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:5px;">Time Expectation</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${['15 mins', '25 mins', '35 mins', '45 mins']
                    .map(
                      (t) =>
                        `<button type="button" class="hh-hw-chip ${studioState.timeBudget === t ? 'is-active' : ''}" onclick="window.__hhStudioSetTime('${t}')">${t}</button>`,
                    )
                    .join('')}
                </div>
              </div>
              <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.8rem;font-weight:700;color:#0f172a;cursor:pointer;">
                <input type="checkbox" ${studioState.includeProof ? 'checked' : ''} onchange="window.__hhStudioToggleProof()" style="width:16px;height:16px;accent-color:#2563eb;" />
                <span>Include "Proof of Revision" line</span>
              </label>
            </div>

            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#475569;margin-bottom:4px;">Short Teacher Note (optional)</label>
              <input type="text" class="hh-studio-input" value="${escHtml(studioState.customNote)}" placeholder="e.g. Due Thursday P2 — bring workbook to class" maxlength="180" oninput="window.__hhStudioSetNote(this.value)" />
            </div>
          </div>
        </section>
      </div>

      <!-- RIGHT PANEL: STICKY LIVE PREVIEW & COPY -->
      <div style="position:sticky;top:16px;">
        <section class="hh-studio-card" style="border-color:#bfdbfe;box-shadow:0 8px 24px rgba(37,99,235,0.08);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <h2 style="margin:0;font-size:1rem;font-weight:800;color:#0f172a;">Pupil Instructions Preview</h2>
            <button type="button" onclick="window.__hhStudioToggleEditPreview()" style="background:#f8fafc;border:1px solid #cbd5e1;color:#334155;border-radius:6px;padding:4px 9px;font-size:0.74rem;font-weight:700;cursor:pointer;">
              <i class="fa-solid fa-pen"></i> ${studioState.editPreviewOpen ? 'Reset to Auto' : 'Edit Wording'}
            </button>
          </div>

          <div style="margin-bottom:12px;">
            ${renderVleToggleHtml(studioState.vleMode, 'window.__hhStudioSetVle')}
          </div>

          ${
            studioState.editPreviewOpen
              ? `<textarea rows="14" oninput="window.__hhStudioSetCustomPlain(this.value)" style="width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #93c5fd;border-radius:10px;font-family:inherit;font-size:16px;line-height:1.5;color:#0f172a;background:#ffffff;">${escHtml(displayPlain)}</textarea>`
              : `<div class="hh-preview-paper">
                  ${
                    studioState.vleMode === 'rich'
                      ? pkg.htmlText
                      : `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:0.84rem;line-height:1.52;">${escHtml(displayPlain)}</pre>`
                  }
                </div>`
          }

          <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="hh-hw-primary-btn" style="width:100%;" onclick="window.__hhStudioCopyAndLog()">
              <i class="fa-solid fa-copy"></i> <span>Copy Homework for VLE &amp; Log in Diary</span>
            </button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="hh-hw-secondary-btn" style="flex:1;" onclick="window.__hhStudioCopyChecklistLink()" title="Ideal for ClassCharts 'Files & links -> Add web link' or Google Classroom 'Add link'">
                <i class="fa-solid fa-link" style="color:#2563eb;"></i> <span>Copy 1 Checklist Link</span>
              </button>
              <button type="button" class="hh-hw-secondary-btn" style="flex:1;" onclick="window.__hhStudioPreviewPupilBanner()">
                <i class="fa-solid fa-eye" style="color:#059669;"></i> <span>Test Pupil View</span>
              </button>
            </div>
          </div>

          <div style="margin-top:10px;font-size:0.73rem;color:#64748b;line-height:1.4;">
            ${
              studioState.vleMode === 'rich'
                ? '<strong>School VLE / Teams:</strong> Pastes formatted bullets with every stage and resource directly hyperlinked.'
                : '<strong>ClassCharts / Google Classroom / Arbor:</strong> Pastes clean numbered plain text, plus <strong>Copy 1 Checklist Link</strong> drops straight into the VLE link box.'
            }
          </div>
        </section>
      </div>
    </div>
  `;
}

function entryMatchesClass(entry, className) {
  const target = String(className || '').trim().toLowerCase();
  if (!target) return false;
  if (Array.isArray(entry?.classes) && entry.classes.length > 0) {
    return entry.classes.some((c) => String(c || '').trim().toLowerCase() === target);
  }
  return parseClassListString(entry?.className).some((c) => c.toLowerCase() === target);
}

function getEntryClasses(entry) {
  if (Array.isArray(entry?.classes) && entry.classes.length > 0) {
    return entry.classes.filter(Boolean);
  }
  const parsed = parseClassListString(entry?.className);
  return parsed.length > 0 ? parsed : ['Unassigned'];
}

function ensureBackfillDraft() {
  if (!diaryBackfillDraft) {
    const today = new Date().toISOString().slice(0, 10);
    diaryBackfillDraft = {
      selectedClasses: [],
      unitId: studioState?.unitId || 'edexcel_medicine',
      title: '',
      dateSet: today,
      dueDate: '',
    };
  }
  return diaryBackfillDraft;
}

function renderStudioDiaryHtml() {
  const entries = loadTeacherHomeworkDiary();
  const roster = loadClassRoster();
  const availableUnits = getAvailableUnitsList(false);

  // Combine roster classes + any class seen in historical entries
  const classNameSet = new Map();
  roster.forEach((c) => classNameSet.set(c.name.toLowerCase(), c.name));
  entries.forEach((e) => {
    getEntryClasses(e).forEach((c) => {
      if (c && c !== 'Unassigned' && !classNameSet.has(c.toLowerCase())) {
        classNameSet.set(c.toLowerCase(), c);
      }
    });
  });
  const allClasses = Array.from(classNameSet.values());

  const filtered =
    diaryClassFilter === 'all'
      ? entries
      : entries.filter((e) => entryMatchesClass(e, diaryClassFilter));

  const savedClasses = getSavedClasses();
  const backfill = ensureBackfillDraft();

  const syncBadgeHtml =
    diaryCloudStatus.state === 'synced'
      ? `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;"><i class="fa-solid fa-cloud"></i> Synced across devices</span>`
      : diaryCloudStatus.state === 'syncing'
        ? `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;"><i class="fa-solid fa-rotate fa-spin"></i> Syncing…</span>`
        : `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;background:#f8fafc;color:#475569;border:1px solid #cbd5e1;"><i class="fa-solid fa-lock"></i> Private to your Staff Passkey</span>`;

  const classManagerHtml = diaryShowClassManager
    ? `
      <div style="background:#f8fafc;border:1.5px solid #bfdbfe;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <div style="font-size:0.86rem;font-weight:800;color:#0f172a;">
            <i class="fa-solid fa-users-rectangle" style="color:#2563eb;margin-right:6px;"></i>My Classes Setup
          </div>
          <button type="button" class="hh-hw-secondary-btn" style="padding:4px 10px;font-size:0.74rem;" onclick="window.__hhDiaryToggleClassManager()" aria-label="Close Class Manager">
            <i class="fa-solid fa-check" style="color:#059669;"></i> <span>Done</span>
          </button>
        </div>
        <div style="font-size:0.76rem;color:#475569;margin-bottom:8px;">
          Paste your timetable sets separated by commas or new lines (e.g. <code>11A, 11B, 10H1, 9A</code>). Stored privately to your account only.
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <input type="text" id="hh-roster-bulk-input" class="hh-studio-input" style="flex:1;min-width:220px;" placeholder="e.g. 11A, 11B, 10H1, 9A, 9B, 8A, 7A" />
          <button type="button" class="hh-hw-primary-btn" style="padding:8px 14px;font-size:0.8rem;" onclick="window.__hhDiaryBulkAddClasses()">
            <i class="fa-solid fa-plus"></i> <span>Add Classes</span>
          </button>
        </div>
        ${
          roster.length === 0
            ? `<div style="font-size:0.76rem;color:#64748b;">No classes saved yet — paste your list above to populate your tracker.</div>`
            : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(285px,1fr));gap:10px;">
                ${roster
                  .map((c) => {
                    const pool = normalizeRevisionPool(c.revisionPool);
                    const poolOptions = availableUnits.filter(
                      (u) => u.id !== resolveCanonicalUnitId(c.unitId) && !pool.includes(u.id),
                    );
                    return `
                    <div style="display:flex;flex-direction:column;gap:7px;background:#ffffff;border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;">
                      <div style="display:flex;align-items:center;gap:6px;">
                        <span style="font-size:0.8rem;font-weight:800;color:#1d4ed8;min-width:54px;">${escHtml(c.name)}</span>
                        <select style="flex:1;min-width:0;font-size:0.74rem;padding:4px 6px;border:1px solid #e2e8f0;border-radius:6px;background:#f8fafc;color:#334155;" onchange="window.__hhDiarySetClassUnit('${escHtml(c.name)}', this.value)" title="Current unit being taught">
                          <option value="">No current unit pinned</option>
                          ${renderUnitOptionsHtml(availableUnits, c.unitId || '')}
                        </select>
                        <button type="button" title="Remove class" onclick="window.__hhDiaryRemoveClass('${escHtml(c.name)}')" style="border:none;background:transparent;color:#94a3b8;cursor:pointer;padding:2px 4px;font-size:0.8rem;">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                      <div style="border-top:1px dashed #e2e8f0;padding-top:6px;">
                        <div style="font-size:0.69rem;font-weight:700;color:#475569;margin-bottom:4px;">Rotate prior units:</div>
                        ${
                          pool.length > 0
                            ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:5px;">
                                ${pool
                                  .map(
                                    (uId) => `
                                    <span title="${escHtml(getCanonicalUnitTitle(uId, uId))}" style="display:inline-flex;align-items:center;gap:4px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;border-radius:999px;padding:2px 7px;font-size:0.69rem;font-weight:700;">
                                      ${escHtml(getCompactUnitTitle(uId, uId))}
                                      <button type="button" title="Remove from rotation" onclick="window.__hhDiaryRemoveClassRevUnit('${escHtml(c.name)}', '${escHtml(uId)}')" style="border:none;background:transparent;color:#047857;cursor:pointer;padding:0;font-size:0.74rem;line-height:1;">&times;</button>
                                    </span>
                                  `,
                                  )
                                  .join('')}
                              </div>`
                            : ''
                        }
                        ${
                          pool.length < 8 && poolOptions.length > 0
                            ? `<select style="width:100%;font-size:0.72rem;padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#334155;" onchange="if(this.value){window.__hhDiaryAddClassRevUnit('${escHtml(c.name)}', this.value);this.value='';}">
                                <option value="">+ Add prior unit to rotate…</option>
                                ${renderUnitOptionsHtml(poolOptions, '')}
                              </select>`
                            : ''
                        }
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `
    : '';

  const backfillFormHtml = diaryShowBackfillForm
    ? `
      <div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
          <div style="font-size:0.86rem;font-weight:800;color:#92400e;">
            <i class="fa-solid fa-clock-rotate-left" style="margin-right:6px;"></i>Log Already-Set Homework (Backfill)
          </div>
          <button type="button" class="hh-hw-close-btn" onclick="window.__hhDiaryToggleBackfill()" aria-label="Close Backfill Form"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div style="font-size:0.74rem;font-weight:700;color:#78350f;margin-bottom:5px;">1. Select Class(es)</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              ${allClasses
                .map((c) => {
                  const on = backfill.selectedClasses.some((x) => x.toLowerCase() === c.toLowerCase());
                  return `<button type="button" class="hh-hw-chip ${on ? 'is-active' : ''}" onclick="window.__hhBackfillToggleClass('${escHtml(c)}')">${on ? '✓ ' : ''}${escHtml(c)}</button>`;
                })
                .join('')}
              <input type="text" id="hh-backfill-extra-class" placeholder="+ other class" maxlength="36" style="width:125px;padding:5px 9px;border:1px solid #fcd34d;border-radius:999px;font-size:16px;background:#ffffff;" />
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#78350f;margin-bottom:4px;">2. Unit</label>
              <select class="hh-studio-select" onchange="window.__hhBackfillSetField('unitId', this.value)">
                ${renderUnitOptionsHtml(availableUnits, backfill.unitId)}
              </select>
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#78350f;margin-bottom:4px;">3. What was set? (e.g. Western Front Lessons 1 &amp; 2)</label>
              <input type="text" id="hh-backfill-title" class="hh-studio-input" value="${escHtml(backfill.title)}" placeholder="e.g. Western Front Lessons 1 & 2" maxlength="140" oninput="window.__hhBackfillSetField('title', this.value)" />
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#78350f;margin-bottom:4px;">Date Set</label>
              <input type="date" class="hh-studio-input" style="width:165px;padding:6px 10px;" value="${escHtml(backfill.dateSet)}" onchange="window.__hhBackfillSetField('dateSet', this.value)" />
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:700;color:#78350f;margin-bottom:4px;">Due Date (optional)</label>
              <input type="date" class="hh-studio-input" style="width:165px;padding:6px 10px;" value="${escHtml(backfill.dueDate)}" onchange="window.__hhBackfillSetField('dueDate', this.value)" />
            </div>
            <button type="button" class="hh-hw-primary-btn" style="padding:8px 16px;font-size:0.82rem;" onclick="window.__hhBackfillSave()">
              <i class="fa-solid fa-check"></i> <span>Save to Diary</span>
            </button>
          </div>
        </div>
      </div>
    `
    : '';

  const atAGlanceGridHtml =
    allClasses.length > 0
      ? `
        <div style="margin-bottom:18px;">
          <div class="hh-hw-section-title" style="margin-bottom:8px;">
            <span>At-a-Glance Class Tracker (${allClasses.length} classes)</span>
            <span style="font-weight:500;text-transform:none;color:#64748b;">Latest homework set per group</span>
          </div>
          <div class="hh-tracker-grid">
            ${allClasses
              .map((clsName) => {
                const rosterEntry = roster.find((r) => r.name.toLowerCase() === clsName.toLowerCase());
                const classEntries = entries.filter((e) => entryMatchesClass(e, clsName));
                const latest = classEntries[0] || null;
                const unitId = latest?.unitId || rosterEntry?.unitId || '';
                const unitFullLabel = unitId ? getCanonicalUnitTitle(unitId, '') : '';
                const unitCompactLabel = unitId ? getCompactUnitTitle(unitId, '') : '';
                const latestDate = latest?.createdAt
                  ? new Date(latest.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : '';
                const isSelectedFilter = diaryClassFilter === clsName;
                const rotPlan =
                  rosterEntry && Array.isArray(rosterEntry.revisionPool) && rosterEntry.revisionPool.length > 0
                    ? computeClassRotationPlan(clsName)
                    : null;
                const rotNext = rotPlan?.queue?.[0] || null;
                const inlinePoolOptions = availableUnits.filter(
                  (u) => u.id !== resolveCanonicalUnitId(unitId),
                );
                return `
                  <div style="border:1.5px solid ${isSelectedFilter ? '#2563eb' : '#e2e8f0'};border-radius:11px;padding:11px 13px;background:${isSelectedFilter ? '#eff6ff' : '#ffffff'};display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <span style="background:#1d4ed8;color:#ffffff;padding:2px 9px;border-radius:999px;font-size:0.74rem;font-weight:800;">${escHtml(clsName)}</span>
                      <span style="font-size:0.72rem;color:#64748b;font-weight:700;">${classEntries.length} logged</span>
                    </div>
                    ${
                      unitCompactLabel
                        ? `<div title="${escHtml(unitFullLabel)}" style="font-size:0.72rem;color:#0284c7;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(unitCompactLabel)}</div>`
                        : ''
                    }
                    ${
                      latest
                        ? `<div style="font-size:0.78rem;font-weight:700;color:#0f172a;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escHtml(latest.title)}</div>
                           <div style="font-size:0.71rem;color:#475569;">Last set: <strong>${escHtml(latestDate)}</strong>${latest.dueDate ? ` • Due ${escHtml(latest.dueDate)}` : ''}</div>`
                        : `<div style="font-size:0.76rem;color:#94a3b8;font-style:italic;">No homework logged yet</div>`
                    }
                    ${
                      rotPlan
                        ? `<div style="border-top:1px dashed #cbd5e1;padding-top:6px;margin-top:2px;display:flex;flex-direction:column;gap:5px;">
                            ${rotPlan.unitStats
                              .map(
                                (st) => `
                                <div>
                                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;font-weight:700;color:#334155;">
                                    <span title="${escHtml(st.unitTitle)}" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(getCompactUnitTitle(st.unitId, st.unitTitle))}</span>
                                    <span style="flex-shrink:0;margin-left:8px;color:#047857;">${st.total > 0 ? `${st.revised}/${st.total} (${st.pct}%)` : '…'}</span>
                                  </div>
                                  <div style="height:4px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-top:2px;">
                                    <div style="height:100%;width:${st.pct}%;background:#10b981;border-radius:999px;"></div>
                                  </div>
                                </div>
                              `,
                              )
                              .join('')}
                            ${
                              rotNext
                                ? `<button type="button" class="hh-hw-upnext-btn" title="Open Builder with ${escHtml(rotNext.unitTitle)} Lesson ${rotNext.lessonIndex + 1} pre-attached" onclick="window.__hhDiaryStartUpNext('${escHtml(clsName)}', '${escHtml(unitId)}', '${escHtml(rotNext.unitId)}', ${rotNext.lessonIndex})">
                                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Up next: ${escHtml(getCompactUnitTitle(rotNext.unitId, rotNext.unitTitle))} L${rotNext.lessonIndex + 1}</span>
                                    <i class="fa-solid fa-arrow-right" style="flex-shrink:0;font-size:0.64rem;"></i>
                                  </button>`
                                : ''
                            }
                          </div>`
                        : inlinePoolOptions.length > 0
                          ? `<div style="border-top:1px dashed #e2e8f0;padding-top:6px;margin-top:2px;">
                              <select class="hh-tracker-inline-select" aria-label="Add prior unit to rotate for ${escHtml(clsName)}" onchange="if(this.value){window.__hhDiaryAddClassRevUnit('${escHtml(clsName)}', this.value);this.value='';}">
                                <option value="">+ Add prior unit to rotate…</option>
                                ${renderUnitOptionsHtml(inlinePoolOptions, '')}
                              </select>
                            </div>`
                          : ''
                    }
                    <div style="display:flex;gap:6px;margin-top:auto;padding-top:4px;">
                      <button type="button" class="hh-hw-secondary-btn" style="flex:1;padding:5px 8px;font-size:0.72rem;" onclick="window.__hhDiaryStartForClass('${escHtml(clsName)}', '${escHtml(unitId)}')">
                        <i class="fa-solid fa-plus" style="color:#2563eb;"></i> Set HW
                      </button>
                      <button type="button" class="hh-hw-secondary-btn" style="padding:5px 9px;font-size:0.72rem;" onclick="window.__hhDiarySetFilter('${isSelectedFilter ? 'all' : escHtml(clsName)}')">
                        ${isSelectedFilter ? 'Show All' : 'History'}
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

  return `
    <div class="hh-studio-card">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <h2 style="margin:0;font-size:1.05rem;font-weight:800;color:#0f172a;">Teacher Homework Diary</h2>
            ${syncBadgeHtml}
          </div>
          <div style="font-size:0.78rem;color:#475569;margin-top:3px;">Private to your Staff Passkey (class labels &amp; dates only — zero pupil names or PII).</div>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" class="hh-hw-primary-btn" style="padding:7px 12px;font-size:0.78rem;" onclick="window.__hhDiaryToggleBackfill()">
            <i class="fa-solid fa-clock-rotate-left"></i> <span>Log Past HW</span>
          </button>
          <button type="button" class="hh-hw-secondary-btn" style="padding:7px 11px;font-size:0.78rem;" onclick="window.__hhDiaryToggleClassManager()">
            <i class="fa-solid fa-users-rectangle" style="color:#2563eb;"></i> <span>My Classes (${roster.length})</span>
          </button>
          <button type="button" class="hh-hw-secondary-btn" style="padding:7px 11px;font-size:0.78rem;" onclick="window.__hhDiarySyncNow()" title="Sync classes & diary with Cloudflare">
            <i class="fa-solid fa-cloud-arrow-down" style="color:#059669;"></i> <span>Sync</span>
          </button>
          <button type="button" class="hh-hw-secondary-btn" style="padding:7px 11px;font-size:0.78rem;" onclick="window.__hhDiaryExportJson()">
            <i class="fa-solid fa-download"></i> <span>Export</span>
          </button>
          <label class="hh-hw-secondary-btn" style="margin:0;padding:7px 11px;font-size:0.78rem;">
            <i class="fa-solid fa-upload"></i> <span>Import</span>
            <input type="file" accept="application/json,.json" style="display:none;" onchange="window.__hhDiaryImportJson(event)" />
          </label>
        </div>
      </div>

      ${classManagerHtml}
      ${backfillFormHtml}
      ${atAGlanceGridHtml}

      ${
        entries.length > 0 || diaryClassFilter !== 'all'
          ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
              <button type="button" class="hh-hw-chip ${diaryClassFilter === 'all' ? 'is-active' : ''}" onclick="window.__hhDiarySetFilter('all')">All Classes (${entries.length})</button>
              ${allClasses
                .map((c) => {
                  const cnt = entries.filter((e) => entryMatchesClass(e, c)).length;
                  return `<button type="button" class="hh-hw-chip ${diaryClassFilter === c ? 'is-active' : ''}" onclick="window.__hhDiarySetFilter('${escHtml(c)}')">${escHtml(c)} (${cnt})</button>`;
                })
                .join('')}
            </div>`
          : ''
      }

      ${
        filtered.length === 0
          ? `<div style="text-align:center;padding:34px 16px;background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:12px;color:#64748b;">
              <div style="font-size:0.95rem;font-weight:700;color:#334155;margin-bottom:4px;">No homework entries${diaryClassFilter !== 'all' ? ` for ${escHtml(diaryClassFilter)}` : ' yet'}</div>
              <div style="font-size:0.8rem;">Click <strong>Copy Homework</strong> in the Builder or use <strong>Log Past HW</strong> above to record work you already set on Firefly.</div>
            </div>`
          : `<div style="display:flex;flex-direction:column;gap:10px;">
              ${filtered
                .map((e) => {
                  const dateLabel = e.createdAt
                    ? new Date(e.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '';
                  const isCloning = diaryCloneTargetId === e.id;
                  const entryClasses = getEntryClasses(e);
                  return `
                    <div style="border:1.5px solid #e2e8f0;border-radius:11px;padding:13px 15px;background:#ffffff;display:flex;flex-direction:column;gap:10px;">
                      <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                        <div style="min-width:0;flex:1;">
                          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                            ${entryClasses
                              .map(
                                (c) =>
                                  `<span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:800;">${escHtml(c)}</span>`,
                              )
                              .join('')}
                            <span style="font-size:0.74rem;color:#64748b;font-weight:600;">${escHtml(dateLabel)}</span>
                            ${e.dueDate ? `<span style="font-size:0.72rem;color:#b45309;background:#fffbeb;border:1px solid #fde68a;padding:1px 7px;border-radius:5px;font-weight:700;">Due ${escHtml(e.dueDate)}</span>` : ''}
                            <span style="font-size:0.72rem;color:#475569;background:#f1f5f9;padding:2px 7px;border-radius:5px;font-weight:600;">${escHtml(e.summary || '')}</span>
                            ${
                              Array.isArray(e.rotationBursts) && e.rotationBursts.length > 0
                                ? e.rotationBursts
                                    .map(
                                      (b) =>
                                        `<span style="font-size:0.7rem;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:1px 7px;border-radius:999px;font-weight:700;">↻ ${escHtml(getCanonicalUnitTitle(b.unitId, b.unitId))} L${(b.lessonIndex || 0) + 1}</span>`,
                                    )
                                    .join('')
                                : ''
                            }
                          </div>
                          <div style="font-size:0.92rem;font-weight:800;color:#0f172a;">${escHtml(e.title)}</div>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                          ${
                            e.plainText
                              ? `<button type="button" class="hh-hw-secondary-btn" style="padding:6px 11px;font-size:0.76rem;" onclick="window.__hhDiaryRecopy('${escHtml(e.id)}')">
                                  <i class="fa-solid fa-copy" style="color:#2563eb;"></i> <span>Re-Copy</span>
                                </button>`
                              : ''
                          }
                          ${
                            e.stateSnapshot
                              ? `<button type="button" class="hh-hw-secondary-btn" style="padding:6px 11px;font-size:0.76rem;" onclick="window.__hhDiaryToggleClone('${escHtml(e.id)}')">
                                  <i class="fa-solid fa-clone" style="color:#059669;"></i> <span>Clone to Class</span>
                                </button>`
                              : ''
                          }
                          <button type="button" class="hh-hw-close-btn" title="Delete entry" onclick="window.__hhDiaryDelete('${escHtml(e.id)}')">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </div>
                      ${
                        isCloning
                          ? `<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;padding:10px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                              <span style="font-size:0.76rem;font-weight:700;color:#334155;">Clone for class:</span>
                              ${savedClasses
                                .filter((c) => !entryMatchesClass(e, c))
                                .slice(0, 8)
                                .map(
                                  (c) =>
                                    `<button type="button" class="hh-hw-chip" onclick="window.__hhDiaryConfirmClone('${escHtml(e.id)}', '${escHtml(c)}')">${escHtml(c)}</button>`,
                                )
                                .join('')}
                              <input type="text" id="hh-clone-input-${escHtml(e.id)}" placeholder="e.g. 10H2" maxlength="24" style="width:105px;padding:5px 9px;border:1px solid #cbd5e1;border-radius:7px;font-size:16px;" />
                              <button type="button" class="hh-hw-primary-btn" style="padding:6px 12px;font-size:0.76rem;" onclick="window.__hhDiaryConfirmCloneInput('${escHtml(e.id)}')">Clone &amp; Copy</button>
                            </div>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

function updateStudioDom() {
  const root = document.getElementById('hh-homework-studio-root');
  if (!root) return;
  const diaryCount = loadTeacherHomeworkDiary().length;
  const buildBtn = root.querySelector('#hh-studio-tab-build');
  const diaryBtn = root.querySelector('#hh-studio-tab-diary');
  const panelEl = root.querySelector('#hh-studio-panel');
  if (buildBtn) {
    buildBtn.classList.toggle('is-active', studioTab === 'build');
  }
  if (diaryBtn) {
    diaryBtn.classList.toggle('is-active', studioTab === 'diary');
    const lbl = diaryBtn.querySelector('span');
    if (lbl) lbl.textContent = `Homework Diary (${diaryCount})`;
  }
  if (panelEl) {
    panelEl.innerHTML = studioTab === 'diary' ? renderStudioDiaryHtml() : renderStudioBuilderHtml();
  }
}

let lastStudioRenderTarget = null;
let lastStudioRenderOptions = {};

function renderStaffPasskeyGateHtml() {
  return `
    <div id="hh-homework-studio-root" class="hh-studio-shell" style="max-width:520px;margin:36px auto;">
      <div class="hh-studio-card" style="text-align:center;padding:28px 24px;">
        <div style="width:48px;height:48px;border-radius:12px;background:#eff6ff;color:#1d4ed8;display:inline-flex;align-items:center;justify-content:center;font-size:1.25rem;margin-bottom:12px;">
          <i class="fa-solid fa-lock"></i>
        </div>
        <h1 style="margin:0 0 6px 0;font-family:'Playfair Display',Georgia,serif;font-size:1.35rem;font-weight:800;color:#0f172a;">Teacher Homework Studio &amp; Diary</h1>
        <p style="margin:0 0 18px 0;font-size:0.84rem;color:#475569;line-height:1.5;">
          This page is locked to your Staff Passkey so only you can view or sync your classes and homework tracker. Pupils' checklist links still open publicly with zero login.
        </p>
        <form onsubmit="event.preventDefault();window.__hhStudioUnlockPasskey();" style="display:flex;flex-direction:column;gap:10px;text-align:left;">
          <label for="hh-studio-passkey-input" style="font-size:0.75rem;font-weight:700;color:#334155;">Staff Passkey</label>
          <input type="password" id="hh-studio-passkey-input" class="hh-studio-input" placeholder="Enter your Staff Passkey" autocomplete="current-password" required />
          <div id="hh-studio-passkey-error" style="display:none;font-size:0.78rem;color:#b91c1c;font-weight:600;"></div>
          <button type="submit" id="hh-studio-unlock-btn" class="hh-hw-primary-btn" style="width:100%;margin-top:4px;">
            <i class="fa-solid fa-key"></i> <span>Unlock Homework Studio</span>
          </button>
        </form>
      </div>
    </div>
  `;
}

export async function renderHomeworkStudioView(container, options = {}) {
  injectHomeworkStudioStyles();
  const target =
    container ||
    document.getElementById('content-area') ||
    document.getElementById('main-content');
  if (!target) return;

  lastStudioRenderTarget = target;
  lastStudioRenderOptions = options || {};

  // Strict Staff Passkey Gate: only verified staff sessions can access the Homework Studio & Diary
  if (!hasVerifiedStaffSession()) {
    target.innerHTML = renderStaffPasskeyGateHtml();
    return;
  }

  await preloadExtensionIndex();

  if (options && options.seedState) {
    studioState = JSON.parse(JSON.stringify(options.seedState));
    studioTab = 'build';
  } else if (options && options.fromContext && options.unitId) {
    const prevClasses = Array.isArray(studioState?.selectedClasses)
      ? [...studioState.selectedClasses]
      : [];
    const prevClassName = studioState?.className || '';
    const unitId = resolveCanonicalUnitId(options.unitId);
    await fetchUnitDataSafely(unitId);
    studioState = createInitialHomeworkState({
      unitId,
      lessonIndex: options?.lessonIndex ?? null,
      initialTab: options?.initialTab || 'lesson',
    });
    if (prevClasses.length) studioState.selectedClasses = prevClasses;
    if (prevClassName) studioState.className = prevClassName;
    studioTab = 'build';
  } else if (!studioState) {
    const unitId = resolveCanonicalUnitId(
      options?.unitId || state.selectedUnitId || (typeof window !== 'undefined' && window.currentUnitId) || 'weimar_nazi_germany',
    );
    await fetchUnitDataSafely(unitId);
    studioState = createInitialHomeworkState({
      unitId,
      lessonIndex: options?.lessonIndex ?? null,
      initialTab: options?.initialTab || 'lesson',
    });
  } else {
    await fetchUnitDataSafely(studioState.unitId);
  }

  if (options?.initialTab === 'diary') {
    studioTab = 'diary';
  }

  const diaryCount = loadTeacherHomeworkDiary().length;
  const returnUnitId = studioState.unitId;

  target.innerHTML = `
    <div id="hh-homework-studio-root" class="hh-studio-shell">
      <div class="hh-studio-topbar">
        <div>
          <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#2563eb;margin-bottom:3px;">
            <i class="fa-solid fa-clipboard-list"></i> HistoryStep
          </div>
          <h1 style="margin:0;font-family:'Playfair Display',Georgia,serif;font-size:1.5rem;font-weight:800;color:#0f172a;">Homework Studio &amp; Diary</h1>
          <div style="font-size:0.82rem;color:#475569;margin-top:2px;">Set clear, hyperlinked lesson or active-revision homework for any UK VLE in three clicks.</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:inline-flex;background:#f1f5f9;padding:4px;border-radius:10px;gap:4px;">
            <button type="button" id="hh-studio-tab-build" class="hh-hw-tab-btn ${studioTab === 'build' ? 'is-active' : ''}" onclick="window.__hhStudioSwitchTab('build')">
              <i class="fa-solid fa-wand-magic-sparkles"></i> <span>Build Homework</span>
            </button>
            <button type="button" id="hh-studio-tab-diary" class="hh-hw-tab-btn ${studioTab === 'diary' ? 'is-active' : ''}" onclick="window.__hhStudioSwitchTab('diary')">
              <i class="fa-solid fa-book-bookmark"></i> <span>Homework Diary (${diaryCount})</span>
            </button>
          </div>
          ${
            returnUnitId
              ? `<button type="button" class="hh-hw-secondary-btn" onclick="window.switchView && window.switchView('lessons', '${escHtml(returnUnitId)}')">
                  <i class="fa-solid fa-arrow-left"></i> <span>Back to Unit</span>
                </button>`
              : ''
          }
        </div>
      </div>

      <div id="hh-studio-panel">
        ${studioTab === 'diary' ? renderStudioDiaryHtml() : renderStudioBuilderHtml()}
      </div>
    </div>
  `;

  // Pull latest private cloud diary in the background once unlocked
  syncDiaryFromCloud({ silent: true });
}

if (typeof window !== 'undefined') {
  window.__hhStudioSwitchTab = (tab) => {
    studioTab = tab === 'diary' ? 'diary' : 'build';
    updateStudioDom();
  };
  window.__hhStudioSetMode = (mode) => {
    if (!studioState) return;
    studioState.mode = mode === 'revision' ? 'revision' : 'lesson';
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioChangeUnit = async (nextUnitId) => {
    if (!studioState) return;
    const canon = resolveCanonicalUnitId(nextUnitId);
    const unitData = await fetchUnitDataSafely(canon);
    const keepClass = studioState.className;
    const keepSelectedClasses = studioState.selectedClasses;
    const keepVle = studioState.vleMode;
    const keepMode = studioState.mode;
    const keepSpaced = studioState.spacedUnits;
    const keepRotationBursts = studioState.rotationBursts;
    const keepRotationSkip = studioState.rotationSkipOffset;
    studioState = createInitialHomeworkState({
      unitId: canon,
      lessonIndex: 0,
      initialTab: keepMode,
      unitData,
    });
    studioState.className = keepClass;
    studioState.selectedClasses = keepSelectedClasses;
    studioState.vleMode = keepVle;
    studioState.spacedUnits = keepSpaced;
    studioState.rotationBursts = keepRotationBursts;
    studioState.rotationSkipOffset = keepRotationSkip;
    updateStudioDom();
  };
  window.__hhStudioChangeLesson = (val) => {
    if (!studioState) return;
    if (val === 'unit') {
      studioState.revScope = 'unit';
    } else {
      const idx = Math.max(0, parseInt(val, 10) || 0);
      const unitData = getUnitFromStateOrWindow(studioState.unitId);
      const model = extractLessonHomeworkModel(studioState.unitId, idx, unitData);
      studioState.lessonIndex = idx;
      studioState.revScope = 'lesson';
      studioState.selectedStages = model.stages.map((s) => s.num);
      studioState.selectedTasks = model.tasks.length > 0 ? [model.tasks[0].id] : [];
      studioState.selectedExtensions = [];
    }
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioPreset = (preset) => {
    if (!studioState) return;
    const unitData = getUnitFromStateOrWindow(studioState.unitId);
    const model = extractLessonHomeworkModel(studioState.unitId, studioState.lessonIndex, unitData);
    const allNums = model.stages.map((s) => s.num);
    if (preset === 'all') {
      studioState.selectedStages = allNums;
      studioState.selectedTasks = model.tasks.length > 0 ? [model.tasks[0].id] : [];
    } else if (preset === 'task') {
      studioState.selectedStages = [];
      studioState.selectedTasks = model.tasks.map((t) => t.id);
    } else if (preset === 'clear') {
      studioState.selectedStages = [];
      studioState.selectedTasks = [];
      studioState.selectedExtensions = [];
    }
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleStage = (num) => {
    if (!studioState) return;
    const set = new Set(studioState.selectedStages);
    if (set.has(num)) set.delete(num);
    else set.add(num);
    studioState.selectedStages = Array.from(set).sort((a, b) => a - b);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleTask = (id) => {
    if (!studioState) return;
    const set = new Set(studioState.selectedTasks);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    studioState.selectedTasks = Array.from(set);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleExtension = (slug) => {
    if (!studioState) return;
    const set = new Set(Array.isArray(studioState.selectedExtensions) ? studioState.selectedExtensions : []);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    studioState.selectedExtensions = Array.from(set);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleLockIn = () => {
    if (!studioState) return;
    studioState.includeLockIn = !studioState.includeLockIn;
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleRevStep = (id) => {
    if (!studioState) return;
    const set = new Set(studioState.selectedRevisionSteps);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    studioState.selectedRevisionSteps = Array.from(set);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioAddSpacedUnit = () => {
    if (!studioState || studioState.spacedUnits.length >= 2) return;
    const restrictKs2 = isKs2SafeguardRestricted(studioState.unitId);
    const units = getAvailableUnitsList(restrictKs2);
    const fallback = units.find((u) => u.id !== studioState.unitId) || units[0];
    studioState.spacedUnits.push({
      unitId: fallback ? fallback.id : studioState.unitId,
      quiz: true,
      timeline: true,
      mindmap: false,
      arcade: false,
      exam: false,
    });
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioChangeSpacedUnit = (idx, nextId) => {
    if (!studioState || !studioState.spacedUnits[idx]) return;
    studioState.spacedUnits[idx].unitId = resolveCanonicalUnitId(nextId);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioRemoveSpacedUnit = (idx) => {
    if (!studioState) return;
    studioState.spacedUnits.splice(idx, 1);
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleSpacedAct = (idx, key) => {
    if (!studioState || !studioState.spacedUnits[idx]) return;
    studioState.spacedUnits[idx][key] = !studioState.spacedUnits[idx][key];
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioUnlockPasskey = async () => {
    const inp = document.getElementById('hh-studio-passkey-input');
    const errEl = document.getElementById('hh-studio-passkey-error');
    const btn = document.getElementById('hh-studio-unlock-btn');
    const key = String(inp?.value || '').trim();
    if (!key) {
      if (errEl) {
        errEl.textContent = 'Please enter your Staff Passkey.';
        errEl.style.display = 'block';
      }
      return;
    }
    if (btn) btn.disabled = true;
    if (errEl) errEl.style.display = 'none';
    const result = await verifyStaffPasskeyAsync(key, { persist: true });
    if (result?.ok) {
      if (typeof document !== 'undefined') {
        document.body.classList.add('staff-mode-active');
        document.body.classList.add('hh-staff-verified');
      }
      if (typeof window !== 'undefined' && typeof window.syncVerifiedStaffUi === 'function') {
        window.syncVerifiedStaffUi();
      }
      await renderHomeworkStudioView(lastStudioRenderTarget, lastStudioRenderOptions);
    } else {
      if (btn) btn.disabled = false;
      if (errEl) {
        errEl.textContent = result?.error || 'Incorrect Staff Passkey. Please try again.';
        errEl.style.display = 'block';
      }
    }
  };
  window.__hhStudioToggleClass = (cls) => {
    if (!studioState) return;
    toggleClassOnState(studioState, cls);
    studioState.rotationSkipOffset = 0;
    studioState.customPlainOverride = null;
    const item = getClassRosterItem(getPrimarySelectedClassForState(studioState));
    if (item?.revisionPool?.length) ensureRotationPoolUnitsLoaded(item.revisionPool);
    updateStudioDom();
  };
  window.__hhStudioAddClasses = (csvClasses) => {
    if (!studioState) return;
    const additions = parseClassListString(csvClasses);
    if (additions.length === 0) return;
    const current = getSelectedClassesFromState(studioState);
    const seen = new Set(current.map((c) => c.toLowerCase()));
    const next = [...current];
    additions.forEach((cls) => {
      if (!seen.has(cls.toLowerCase())) {
        seen.add(cls.toLowerCase());
        next.push(cls);
      }
    });
    studioState.selectedClasses = next;
    studioState.className = next.join(' / ');
    studioState.rotationSkipOffset = 0;
    studioState.customPlainOverride = null;
    const item = getClassRosterItem(getPrimarySelectedClassForState(studioState));
    if (item?.revisionPool?.length) ensureRotationPoolUnitsLoaded(item.revisionPool);
    updateStudioDom();
  };
  window.__hhStudioSetClass = (val) => {
    if (!studioState) return;
    studioState.className = String(val || '').slice(0, 60);
    studioState.selectedClasses = parseClassListString(studioState.className);
    studioState.rotationSkipOffset = 0;
    studioState.customPlainOverride = null;
    const item = getClassRosterItem(getPrimarySelectedClassForState(studioState));
    if (item?.revisionPool?.length) ensureRotationPoolUnitsLoaded(item.revisionPool);
    const preview = document.querySelector('#hh-homework-studio-root .hh-preview-paper');
    if (preview && !studioState.editPreviewOpen) {
      const pkg = buildHomeworkPackage(studioState);
      preview.innerHTML =
        studioState.vleMode === 'rich'
          ? pkg.htmlText
          : `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:0.84rem;line-height:1.52;">${escHtml(pkg.plainText)}</pre>`;
    }
  };
  window.__hhStudioSetTime = (t) => {
    if (!studioState) return;
    studioState.timeBudget = studioState.timeBudget === t ? '' : t;
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioToggleProof = () => {
    if (!studioState) return;
    studioState.includeProof = !studioState.includeProof;
    studioState.customPlainOverride = null;
    updateStudioDom();
  };
  window.__hhStudioSetNote = (val) => {
    if (!studioState) return;
    studioState.customNote = String(val || '').slice(0, 180);
    studioState.customPlainOverride = null;
    const preview = document.querySelector('#hh-homework-studio-root .hh-preview-paper');
    if (preview && !studioState.editPreviewOpen) {
      const pkg = buildHomeworkPackage(studioState);
      preview.innerHTML =
        studioState.vleMode === 'rich'
          ? pkg.htmlText
          : `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:0.84rem;line-height:1.52;">${escHtml(pkg.plainText)}</pre>`;
    }
  };
  window.__hhStudioSetVle = (mode) => {
    if (!studioState) return;
    studioState.vleMode = mode === 'plain' ? 'plain' : 'rich';
    setSavedVleMode(studioState.vleMode);
    updateStudioDom();
  };
  window.__hhStudioToggleEditPreview = () => {
    if (!studioState) return;
    if (studioState.editPreviewOpen) {
      studioState.editPreviewOpen = false;
      studioState.customPlainOverride = null;
    } else {
      const pkg = buildHomeworkPackage(studioState);
      studioState.customPlainOverride = pkg.plainText;
      studioState.editPreviewOpen = true;
    }
    updateStudioDom();
  };
  window.__hhStudioSetCustomPlain = (val) => {
    if (!studioState) return;
    studioState.customPlainOverride = val;
  };
  window.__hhStudioCopyAndLog = () => {
    if (!studioState) return;
    const pkg = buildHomeworkPackage(studioState);
    recordDiaryAndCopy(studioState, pkg);
    const diaryBtn = document.querySelector('#hh-studio-tab-diary span');
    if (diaryBtn) diaryBtn.textContent = `Homework Diary (${loadTeacherHomeworkDiary().length})`;
  };
  window.__hhStudioCopyChecklistLink = () => {
    if (!studioState) return;
    const pkg = buildHomeworkPackage(studioState);
    copyDualToClipboard(
      `<a href="${escHtml(pkg.missionUrl)}">Tonight's History Homework Checklist</a>`,
      pkg.missionUrl,
      'plain',
    ).then(() => {
      showShareToast('Single Homework Checklist link copied — paste into ClassCharts "Add web link" or Google Classroom!');
    });
  };
  window.__hhStudioPreviewPupilBanner = () => {
    if (!studioState) return;
    const pkg = buildHomeworkPackage(studioState);
    try {
      sessionStorage.setItem(ACTIVE_MISSION_SESSION_KEY, JSON.stringify(pkg.missionPayload));
    } catch (_) {}
    renderPupilHomeworkBanner(pkg.missionPayload);
    if (pkg.missionPayload.u && typeof window.switchView === 'function') {
      const li = pkg.missionPayload.li;
      window.switchView('lessons', pkg.missionPayload.u, false, li >= 0 ? { lessonIndex: li } : {});
    }
  };

  // Diary, Class Roster, Backfill & Sync actions
  window.__hhDiarySetFilter = (cls) => {
    diaryClassFilter = cls || 'all';
    updateStudioDom();
  };
  window.__hhDiaryToggleClassManager = () => {
    diaryShowClassManager = !diaryShowClassManager;
    if (diaryShowClassManager) diaryShowBackfillForm = false;
    updateStudioDom();
  };
  window.__hhDiaryBulkAddClasses = () => {
    const inp = document.getElementById('hh-roster-bulk-input');
    const raw = String(inp?.value || '').trim();
    const names = parseClassListString(raw);
    if (names.length === 0) {
      showShareToast('Paste one or more class names separated by commas.');
      return;
    }
    const roster = loadClassRoster();
    names.forEach((name) => {
      if (!roster.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
        roster.push({ name, unitId: '', revisionPool: [] });
      }
    });
    saveClassRoster(roster);
    showShareToast(`Saved ${names.length} class${names.length > 1 ? 'es' : ''} to your private roster.`);
    updateStudioDom();
  };
  window.__hhDiaryAddClassRevUnit = (className, unitId) => {
    if (addUnitToClassRevisionPool(className, unitId)) {
      updateStudioDom();
      updateDrawerDom();
    }
  };
  window.__hhDiaryRemoveClassRevUnit = (className, unitId) => {
    removeUnitFromClassRevisionPool(className, unitId);
    updateStudioDom();
    updateDrawerDom();
  };
  const getSurfaceState = (surface) => (surface === 'drawer' ? drawerState : studioState);
  const refreshSurface = (surface) => {
    const st = getSurfaceState(surface);
    if (st) st.customPlainOverride = null;
    if (surface === 'drawer') updateDrawerDom();
    else updateStudioDom();
  };
  window.__hhRotationAddPoolUnit = (surface, className, selectId) => {
    const sel = document.getElementById(selectId);
    const val = sel?.value || '';
    if (!val) return;
    if (addUnitToClassRevisionPool(className, val)) {
      refreshSurface(surface);
    }
  };
  window.__hhRotationRemovePoolUnit = (surface, className, unitId) => {
    removeUnitFromClassRevisionPool(className, unitId);
    refreshSurface(surface);
  };
  window.__hhRotationAttachNext = async (surface, count = 1) => {
    const st = getSurfaceState(surface);
    if (!st) return;
    const activeCls = getPrimarySelectedClassForState(st);
    if (!activeCls) return;
    const plan = computeClassRotationPlan(activeCls, {
      excludeBursts: st.rotationBursts || [],
      skipOffset: st.rotationSkipOffset || 0,
    });
    if (plan.loading && plan.queue.length === 0) {
      await ensureRotationPoolUnitsLoaded(plan.pool);
    }
    const updatedPlan = computeClassRotationPlan(activeCls, {
      excludeBursts: st.rotationBursts || [],
      skipOffset: st.rotationSkipOffset || 0,
    });
    const toAdd = updatedPlan.queue.slice(0, Math.max(1, Number(count) || 1));
    if (toAdd.length === 0) return;
    if (!Array.isArray(st.rotationBursts)) st.rotationBursts = [];
    toAdd.forEach((cand) => {
      if (st.rotationBursts.length < 6) {
        st.rotationBursts.push(createRotationBurstObject(cand));
      }
    });
    st.rotationSkipOffset = 0;
    await ensureRotationPoolUnitsLoaded(st.rotationBursts.map((b) => b.unitId));
    refreshSurface(surface);
  };
  window.__hhRotationSkipNext = (surface) => {
    const st = getSurfaceState(surface);
    if (!st) return;
    st.rotationSkipOffset = (st.rotationSkipOffset || 0) + 1;
    refreshSurface(surface);
  };
  window.__hhRotationToggleActivity = (surface, burstIdx, key) => {
    const st = getSurfaceState(surface);
    const burst = st?.rotationBursts?.[burstIdx];
    if (!burst) return;
    if (key === 'story') burst.story = burst.story === false;
    else if (key === 'quiz') burst.quiz = burst.quiz === false;
    else if (key === 'cloze') burst.cloze = !burst.cloze;
    refreshSurface(surface);
  };
  window.__hhRotationChangeLesson = (surface, burstIdx, lessonIdx) => {
    const st = getSurfaceState(surface);
    const burst = st?.rotationBursts?.[burstIdx];
    if (!burst) return;
    const idx = Math.max(0, parseInt(lessonIdx, 10) || 0);
    const lessons = getCachedRotationUnitLessons(burst.unitId) || [];
    const meta = lessons[idx];
    burst.lessonIndex = idx;
    if (meta) {
      burst.title = meta.title;
      if (!meta.hasCloze) burst.cloze = false;
    }
    refreshSurface(surface);
  };
  window.__hhRotationRemoveBurst = (surface, burstIdx) => {
    const st = getSurfaceState(surface);
    if (!st || !Array.isArray(st.rotationBursts)) return;
    st.rotationBursts.splice(burstIdx, 1);
    refreshSurface(surface);
  };
  window.__hhDiarySetClassUnit = (className, unitId) => {
    const roster = loadClassRoster();
    const item = roster.find((c) => c.name.toLowerCase() === String(className || '').toLowerCase());
    if (item) {
      item.unitId = unitId ? resolveCanonicalUnitId(unitId) : '';
      saveClassRoster(roster);
      updateStudioDom();
    }
  };
  window.__hhDiaryRemoveClass = (className) => {
    const next = loadClassRoster().filter(
      (c) => c.name.toLowerCase() !== String(className || '').toLowerCase(),
    );
    saveClassRoster(next);
    if (diaryClassFilter.toLowerCase() === String(className || '').toLowerCase()) {
      diaryClassFilter = 'all';
    }
    updateStudioDom();
  };
  window.__hhDiaryToggleBackfill = () => {
    diaryShowBackfillForm = !diaryShowBackfillForm;
    if (diaryShowBackfillForm) {
      diaryShowClassManager = false;
      ensureBackfillDraft();
    }
    updateStudioDom();
  };
  window.__hhBackfillToggleClass = (cls) => {
    const draft = ensureBackfillDraft();
    const exists = draft.selectedClasses.some((c) => c.toLowerCase() === cls.toLowerCase());
    draft.selectedClasses = exists
      ? draft.selectedClasses.filter((c) => c.toLowerCase() !== cls.toLowerCase())
      : [...draft.selectedClasses, cls];
    updateStudioDom();
  };
  window.__hhBackfillSetField = (field, val) => {
    const draft = ensureBackfillDraft();
    draft[field] = String(val || '');
  };
  window.__hhBackfillSave = () => {
    const draft = ensureBackfillDraft();
    const extraInput = document.getElementById('hh-backfill-extra-class');
    const titleInput = document.getElementById('hh-backfill-title');
    const extraClasses = parseClassListString(extraInput?.value || '');
    const selected = Array.from(new Set([...draft.selectedClasses, ...extraClasses]));
    const titleText = String(titleInput?.value || draft.title || '').trim();
    if (selected.length === 0) {
      showShareToast('Select or type at least one class first.');
      return;
    }
    if (!titleText) {
      showShareToast('Enter what homework was set (e.g. Western Front Lessons 1 & 2).');
      return;
    }
    const canonUnit = draft.unitId ? resolveCanonicalUnitId(draft.unitId) : '';
    const unitTitle = canonUnit ? getCanonicalUnitTitle(canonUnit, '') : '';
    saveClassLabel(selected.join(', '), canonUnit);
    const createdAtIso = draft.dateSet
      ? new Date(`${draft.dateSet}T12:00:00`).toISOString()
      : new Date().toISOString();
    addDiaryEntry({
      id: `hw_bf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: createdAtIso,
      dueDate: draft.dueDate || '',
      className: selected.join(' / '),
      classes: selected,
      mode: 'backfill',
      title: `[${selected.join(' / ')}] ${titleText}`,
      unitId: canonUnit,
      lessonIndex: -1,
      vleMode: 'rich',
      summary: unitTitle ? `${unitTitle} • Logged Past HW` : 'Logged Past HW',
      plainText: '',
      htmlText: '',
      missionUrl: '',
    });
    diaryBackfillDraft = null;
    diaryShowBackfillForm = false;
    showShareToast(`Logged past homework for ${selected.join(' / ')}!`);
    updateStudioDom();
  };
  window.__hhDiaryStartForClass = async (clsName, unitId) => {
    const targetUnit = unitId
      ? resolveCanonicalUnitId(unitId)
      : studioState?.unitId || 'weimar_nazi_germany';
    const unitData = await fetchUnitDataSafely(targetUnit);
    studioState = createInitialHomeworkState({
      unitId: targetUnit,
      lessonIndex: 0,
      initialTab: 'lesson',
      unitData,
    });
    studioState.selectedClasses = [clsName];
    studioState.className = clsName;
    studioTab = 'build';
    updateStudioDom();
  };
  window.__hhDiaryStartUpNext = async (clsName, currentUnitId, rotUnitId, rotLessonIdx) => {
    const canonRotUnit = resolveCanonicalUnitId(rotUnitId);
    const targetUnit = currentUnitId
      ? resolveCanonicalUnitId(currentUnitId)
      : canonRotUnit || studioState?.unitId || 'weimar_nazi_germany';
    const unitData = await fetchUnitDataSafely(targetUnit);
    if (canonRotUnit) {
      await ensureRotationPoolUnitsLoaded([canonRotUnit]);
    }
    studioState = createInitialHomeworkState({
      unitId: targetUnit,
      lessonIndex: 0,
      initialTab: 'lesson',
      unitData,
    });
    studioState.selectedClasses = [clsName];
    studioState.className = clsName;
    const safeRotIdx = Math.max(0, parseInt(rotLessonIdx, 10) || 0);
    const plan = computeClassRotationPlan(clsName);
    const matched = plan.queue.find(
      (q) => q.unitId === canonRotUnit && q.lessonIndex === safeRotIdx,
    );
    const cachedLessons = getCachedRotationUnitLessons(canonRotUnit) || [];
    const lessonMeta = cachedLessons[safeRotIdx] || null;
    const cand = matched || {
      unitId: canonRotUnit,
      unitTitle: getCanonicalUnitTitle(canonRotUnit, canonRotUnit),
      lessonIndex: safeRotIdx,
      title: lessonMeta?.title || `Lesson ${safeRotIdx + 1}`,
      hasCloze: lessonMeta ? lessonMeta.hasCloze : true,
    };
    studioState.rotationBursts = [createRotationBurstObject(cand)];
    studioTab = 'build';
    updateStudioDom();
    showShareToast(
      `Opened ${clsName} with ${getCompactUnitTitle(canonRotUnit, canonRotUnit)} L${safeRotIdx + 1} attached!`,
    );
  };
  window.__hhDiarySyncNow = () => {
    syncDiaryFromCloud({ silent: false });
  };
  window.__hhDiaryRecopy = (id) => {
    const entry = loadTeacherHomeworkDiary().find((x) => x.id === id);
    if (!entry) return;
    copyDualToClipboard(entry.htmlText, entry.plainText, entry.vleMode || getSavedVleMode()).then(() => {
      showShareToast(`Re-copied homework for ${entry.className || 'class'}!`);
    });
  };
  window.__hhDiaryToggleClone = (id) => {
    diaryCloneTargetId = diaryCloneTargetId === id ? null : id;
    updateStudioDom();
  };
  window.__hhDiaryConfirmClone = (id, targetClass) => {
    const entry = loadTeacherHomeworkDiary().find((x) => x.id === id);
    if (!entry || !targetClass) return;
    const snap = entry.stateSnapshot ? JSON.parse(JSON.stringify(entry.stateSnapshot)) : null;
    if (snap) {
      snap.className = targetClass;
      snap.selectedClasses = parseClassListString(targetClass);
      const pkg = buildHomeworkPackage(snap);
      diaryCloneTargetId = null;
      recordDiaryAndCopy(snap, pkg, entry.vleMode || snap.vleMode);
      updateStudioDom();
    }
  };
  window.__hhDiaryConfirmCloneInput = (id) => {
    const inp = document.getElementById(`hh-clone-input-${id}`);
    const val = (inp?.value || '').trim();
    if (!val) {
      showShareToast('Enter a class name (e.g. 10H2) first.');
      return;
    }
    window.__hhDiaryConfirmClone(id, val);
  };
  window.__hhDiaryDelete = (id) => {
    const next = loadTeacherHomeworkDiary().filter((x) => x.id !== id);
    saveTeacherHomeworkDiary(next);
    updateStudioDom();
  };
  window.__hhDiaryExportJson = () => {
    const data = JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        classes: loadClassRoster(),
        entries: loadTeacherHomeworkDiary(),
      },
      null,
      2,
    );
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `history_homework_diary_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  window.__hhDiaryImportJson = (ev) => {
    const file = ev?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const importedEntries = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.entries)
            ? parsed.entries
            : [];
        const importedClasses = Array.isArray(parsed?.classes) ? parsed.classes : [];
        if (importedClasses.length > 0) {
          const existingRoster = loadClassRoster();
          saveClassRoster([...existingRoster, ...importedClasses]);
        }
        if (importedEntries.length > 0) {
          const existing = loadTeacherHomeworkDiary();
          const existingIds = new Set(existing.map((x) => x.id));
          const merged = [
            ...existing,
            ...importedEntries.filter((x) => x && x.id && !existingIds.has(x.id)),
          ].slice(0, 150);
          saveTeacherHomeworkDiary(merged);
        }
        updateStudioDom();
        showShareToast(
          `Imported ${importedClasses.length} classes and ${importedEntries.length} diary entries.`,
        );
      } catch (_) {
        showShareToast('Could not read backup JSON file.');
      }
    };
    reader.readAsText(file);
  };
}

// =============================================================================
// SURFACE 3: STATELESS PUPIL "TONIGHT'S HOMEWORK" CHECKLIST BANNER (?hw=...)
// =============================================================================

function getPupilDoneMap(missionHash) {
  try {
    const raw = localStorage.getItem(`${PUPIL_PROGRESS_PREFIX}${missionHash}`);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch (_) {
    return {};
  }
}

function setPupilStepDone(missionHash, idx, done) {
  try {
    const map = getPupilDoneMap(missionHash);
    if (done) map[idx] = true;
    else delete map[idx];
    localStorage.setItem(`${PUPIL_PROGRESS_PREFIX}${missionHash}`, JSON.stringify(map));
  } catch (_) {}
}

export function renderPupilHomeworkBanner(payload) {
  if (typeof document === 'undefined' || !payload || !Array.isArray(payload.s)) return;
  injectHomeworkStudioStyles();

  const existing = document.getElementById('hh-pupil-hw-banner');
  if (existing) existing.remove();

  const missionHash = hashMissionKey(JSON.stringify(payload));
  const doneMap = getPupilDoneMap(missionHash);
  const total = payload.s.length;
  const doneCount = payload.s.filter((_, i) => Boolean(doneMap[i])).length;

  const banner = document.createElement('section');
  banner.id = 'hh-pupil-hw-banner';
  banner.className = 'no-print';
  banner.setAttribute('aria-label', "Tonight's History Homework Checklist");

  const metaParts = [payload.c ? `Class ${payload.c}` : '', payload.d || '', payload.p || ''].filter(Boolean);

  banner.innerHTML = `
    <div class="hh-pupil-hw-head">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="background:#2563eb;color:#ffffff;font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;text-transform:uppercase;letter-spacing:0.05em;">Homework Checklist</span>
          <span id="hh-pupil-hw-progress" style="font-size:0.76rem;font-weight:800;color:${doneCount === total ? '#15803d' : '#1d4ed8'};">${doneCount} / ${total} done</span>
          ${metaParts.length ? `<span style="font-size:0.74rem;color:#475569;font-weight:600;">• ${escHtml(metaParts.join(' • '))}</span>` : ''}
        </div>
        <h3 style="margin:4px 0 0 0;font-size:1rem;font-weight:800;color:#0f172a;">${escHtml(payload.t || 'History Homework')}</h3>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" id="hh-pupil-hw-toggle" class="hh-hw-secondary-btn" style="padding:5px 10px;font-size:0.76rem;" onclick="window.__hhPupilToggleChecklist()">Hide</button>
        <button type="button" class="hh-hw-close-btn" title="Dismiss homework checklist" onclick="window.__hhPupilDismissChecklist()"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
    <div id="hh-pupil-hw-body" class="hh-pupil-hw-steps">
      ${payload.n ? `<div style="font-size:0.8rem;color:#1e3a8a;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:7px 11px;"><strong>Teacher note:</strong> ${escHtml(payload.n)}</div>` : ''}
      ${payload.s
        .map((step, idx) => {
          const isDone = Boolean(doneMap[idx]);
          const fullHref = toAbsoluteAppUrl(step.u);
          const isExternalOrPdf = /\.pdf(?:$|\?)/i.test(fullHref);
          return `
            <div class="hh-pupil-hw-step ${isDone ? 'is-done' : ''}" data-step-idx="${idx}">
              <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;flex:1;min-width:0;">
                <input type="checkbox" ${isDone ? 'checked' : ''} onchange="window.__hhPupilToggleStep('${missionHash}', ${idx}, this.checked)" style="margin-top:3px;width:17px;height:17px;accent-color:#16a34a;flex-shrink:0;cursor:pointer;" />
                <div style="min-width:0;">
                  <div style="font-size:0.85rem;font-weight:700;color:#0f172a;text-decoration:${isDone ? 'line-through' : 'none'};">${escHtml(step.l)}</div>
                  ${step.d ? `<div style="font-size:0.75rem;color:#475569;">${escHtml(step.d)}</div>` : ''}
                </div>
              </label>
              <a href="${escHtml(fullHref)}"${isExternalOrPdf ? ' target="_blank" rel="noopener noreferrer"' : ''} style="background:#2563eb;color:#ffffff;text-decoration:none;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;white-space:nowrap;flex-shrink:0;">Go &rarr;</a>
            </div>
          `;
        })
        .join('')}
      ${payload.pr ? `<div style="font-size:0.76rem;color:#475569;padding-top:2px;"><i class="fa-solid fa-circle-check" style="color:#059669;margin-right:5px;"></i><strong>Final check:</strong> ${escHtml(payload.pr)}</div>` : ''}
    </div>
  `;

  const mainContent = document.getElementById('main-content') || document.getElementById('content-area');
  if (mainContent && mainContent.parentElement) {
    mainContent.parentElement.insertBefore(banner, mainContent);
  } else {
    document.body.prepend(banner);
  }

  window.__hhPupilToggleStep = (hash, idx, checked) => {
    setPupilStepDone(hash, idx, checked);
    const row = banner.querySelector(`[data-step-idx="${idx}"]`);
    if (row) {
      row.classList.toggle('is-done', checked);
      const titleEl = row.querySelector('label div div');
      if (titleEl) titleEl.style.textDecoration = checked ? 'line-through' : 'none';
    }
    const updatedMap = getPupilDoneMap(hash);
    const count = payload.s.filter((_, i) => Boolean(updatedMap[i])).length;
    const prog = document.getElementById('hh-pupil-hw-progress');
    if (prog) {
      prog.textContent = `${count} / ${payload.s.length} done`;
      prog.style.color = count === payload.s.length ? '#15803d' : '#1d4ed8';
    }
  };
  window.__hhPupilToggleChecklist = () => {
    const body = document.getElementById('hh-pupil-hw-body');
    const btn = document.getElementById('hh-pupil-hw-toggle');
    if (!body || !btn) return;
    const hidden = body.style.display === 'none';
    body.style.display = hidden ? 'flex' : 'none';
    btn.textContent = hidden ? 'Hide' : 'Show';
  };
  window.__hhPupilDismissChecklist = () => {
    try {
      sessionStorage.removeItem(ACTIVE_MISSION_SESSION_KEY);
    } catch (_) {}
    banner.remove();
  };
}

export async function initPupilHomeworkMissionBanner() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    const hwParam = url.searchParams.get('hw');
    let payload = null;

    if (hwParam) {
      payload = decodeHomeworkMissionPayload(hwParam);
      if (payload) {
        try {
          sessionStorage.setItem(ACTIVE_MISSION_SESSION_KEY, JSON.stringify(payload));
        } catch (_) {}
      }
      url.searchParams.delete('hw');
      try {
        window.history.replaceState(window.history.state || {}, '', url);
      } catch (_) {}
    } else {
      const saved = sessionStorage.getItem(ACTIVE_MISSION_SESSION_KEY);
      if (saved) payload = JSON.parse(saved);
    }

    if (!payload) return;

    // If pupil landed on the root homepage via a ?hw= link, route them directly into the homework's primary unit/lesson
    if (
      hwParam &&
      payload.u &&
      !url.searchParams.get('view') &&
      (url.pathname === '/' || url.pathname === '') &&
      typeof window.switchView === 'function'
    ) {
      const li = typeof payload.li === 'number' && payload.li >= 0 ? payload.li : null;
      await window.switchView(
        'lessons',
        payload.u,
        false,
        li !== null ? { lessonIndex: li } : {},
      );
    }

    setTimeout(() => {
      renderPupilHomeworkBanner(payload);
    }, 180);
  } catch (_) {}
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('hh:school-config-updated', () => {
    if (drawerState) {
      const allowed = new Set(
        getExtensionsForLessonSync(drawerState.unitId, drawerState.lessonIndex).map((e) => e.slug),
      );
      if (Array.isArray(drawerState.selectedExtensions)) {
        drawerState.selectedExtensions = drawerState.selectedExtensions.filter((sl) => allowed.has(sl));
      }
      updateDrawerDom();
    }
    if (studioState) {
      const allowed = new Set(
        getExtensionsForLessonSync(studioState.unitId, studioState.lessonIndex).map((e) => e.slug),
      );
      if (Array.isArray(studioState.selectedExtensions)) {
        studioState.selectedExtensions = studioState.selectedExtensions.filter((sl) => allowed.has(sl));
      }
      studioState.customPlainOverride = null;
      updateStudioDom();
    }
  });
}
