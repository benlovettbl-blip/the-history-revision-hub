/**
 * src/engine/teacher_classes_strip.js
 *
 * Teacher-Only "My Classes" & Optional 1-Week / 2-Week (Week A / B) Timetable Strip
 * - 100% On-Device (`localStorage`), Zero PII / Zero Server Storage.
 * - Cleared automatically by "Clear This Device".
 * - Supports both 1-Week and 2-Week (Week A / Week B) schedules with customisable
 *   daily period counts (4–8 periods/day; leave any period blank for shorter days).
 * - Classes stay separate from timetable slots: updating a class code's lesson once
 *   updates every matching period across Week A and Week B automatically.
 * - Strictly hidden unless Teacher Mode (`body.staff-mode-active`) is ON.
 * - Uses Modern Web Guidance native `<dialog>` (showModal, :modal/::backdrop scroll containment).
 */

import {
  UNIT_TITLE_REGISTRY,
  getCanonicalUnitTitle,
  resolveCanonicalUnitId,
} from '../data/unit_titles.js';
import { isUnitAllowedForSchool } from './school_config.js';
import { syncBookmarkIntoHwRoster } from './teacher_roster_sync.js';

const UNIT_STAGE_GROUPS = Object.freeze([
  { key: 'ks1', groupLabel: 'Key Stage 1 (Ages 5–7)', badge: 'KS1' },
  { key: 'ks2', groupLabel: 'Key Stage 2 (Ages 7–11)', badge: 'KS2' },
  { key: 'ks3', groupLabel: 'Key Stage 3 (Ages 11–14)', badge: 'KS3' },
  { key: 'gcse', groupLabel: 'Key Stage 4 · Edexcel GCSE (1HI0)', badge: 'KS4 (Edexcel GCSE)' },
  { key: 'aqa-gcse', groupLabel: 'Key Stage 4 · AQA GCSE (8145)', badge: 'KS4 (AQA GCSE)' },
  { key: 'ocr-ancient', groupLabel: 'Key Stage 4 · OCR Ancient History (J198)', badge: 'KS4 (OCR GCSE)' },
  { key: 'cie-igcse', groupLabel: 'Key Stage 4 · Cambridge IGCSE (0470/0977)', badge: 'KS4 (Cambridge IGCSE)' },
  { key: 'edexcel-igcse', groupLabel: 'Key Stage 4 · Edexcel IGCSE (4HI1)', badge: 'KS4 (Edexcel IGCSE)' },
]);

const UNIT_STAGE_META_BY_KEY = new Map(UNIT_STAGE_GROUPS.map((g) => [g.key, g]));

function resolveUnitStageKey(unitId, unitData = null) {
  const canon = resolveCanonicalUnitId(unitId);
  const reg = UNIT_TITLE_REGISTRY[canon];
  if (reg?.stage && UNIT_STAGE_META_BY_KEY.has(reg.stage)) {
    return reg.stage;
  }
  const lowId = String(canon || '').toLowerCase();
  const rawStage = String(unitData?.stage || '').toLowerCase();
  const rawLevel = String(unitData?.level || '').toUpperCase();
  if (UNIT_STAGE_META_BY_KEY.has(rawStage)) return rawStage;
  if (lowId.startsWith('ks1_') || rawLevel === 'KS1') return 'ks1';
  if (lowId.startsWith('ks2_') || rawLevel === 'KS2') return 'ks2';
  if (lowId.startsWith('aqa_')) return 'aqa-gcse';
  if (lowId.startsWith('ocr_')) return 'ocr-ancient';
  if (lowId.startsWith('cie_')) return 'cie-igcse';
  if (lowId.startsWith('igcse_edexcel_')) return 'edexcel-igcse';
  if (rawLevel === 'GCSE') return 'gcse';
  return 'ks3';
}

function getUnitStageMeta(unitId, unitData = null) {
  const key = resolveUnitStageKey(unitId, unitData);
  return UNIT_STAGE_META_BY_KEY.get(key) || UNIT_STAGE_META_BY_KEY.get('ks3');
}

export const TEACHER_CLASSES_STORAGE_KEY = 'hh_teacher_class_bookmarks_v1';
export const TEACHER_TIMETABLE_STORAGE_KEY = 'hh_teacher_timetable_v1';
const MAX_CLASS_BOOKMARKS = 16;
const DAYS = Object.freeze(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
const DAY_FULL = Object.freeze({
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
});

let stripViewMode = 'today'; // 'today' | 'all'

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanClassCode(raw) {
  return String(raw || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
}

function shortUnitLabel(unitId, fallbackTitle = '') {
  const full = getCanonicalUnitTitle(unitId, fallbackTitle || unitId);
  return String(full || unitId)
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getMondayIsoForDate(dateObj = new Date()) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const dow = d.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + diffToMon);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalIsoDate(isoStr) {
  const m = String(isoStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function createEmptyWeekSlots(periodsPerDay = 5) {
  const out = {};
  DAYS.forEach((day) => {
    out[day] = Array.from({ length: periodsPerDay }, () => '');
  });
  return out;
}

function normalizeTimetableConfig(raw) {
  const periods = Math.max(4, Math.min(8, Number(raw?.periodsPerDay) || 5));
  const mode = raw?.mode === '2week' ? '2week' : '1week';
  const anchorWeek = raw?.anchorWeek === 'B' ? 'B' : 'A';
  const anchorMondayIso =
    typeof raw?.anchorMondayIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.anchorMondayIso)
      ? raw.anchorMondayIso
      : getMondayIsoForDate(new Date());

  const normalizeWeek = (wkRaw) => {
    const out = {};
    DAYS.forEach((day) => {
      const src = Array.isArray(wkRaw?.[day]) ? wkRaw[day] : [];
      out[day] = Array.from({ length: periods }, (_, idx) => cleanClassCode(src[idx] || ''));
    });
    return out;
  };

  return {
    mode,
    periodsPerDay: periods,
    anchorMondayIso,
    anchorWeek,
    slots: {
      A: normalizeWeek(raw?.slots?.A),
      B: normalizeWeek(raw?.slots?.B),
    },
  };
}

export function getTeacherTimetable() {
  if (typeof window === 'undefined') return normalizeTimetableConfig(null);
  try {
    const raw = localStorage.getItem(TEACHER_TIMETABLE_STORAGE_KEY);
    if (!raw) return normalizeTimetableConfig(null);
    return normalizeTimetableConfig(JSON.parse(raw));
  } catch {
    return normalizeTimetableConfig(null);
  }
}

export function saveTeacherTimetable(cfg) {
  const clean = normalizeTimetableConfig(cfg);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(TEACHER_TIMETABLE_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
  }
  refreshTeacherClassesStrip();
  return clean;
}

export function hasAnyTimetableSlots(tt = null) {
  const cfg = tt || getTeacherTimetable();
  const weeksToCheck = cfg.mode === '2week' ? ['A', 'B'] : ['A'];
  return weeksToCheck.some((wk) =>
    DAYS.some((day) => (cfg.slots[wk]?.[day] || []).some((code) => Boolean(code))),
  );
}

export function resolveTeachingDayAndWeek(tt = null, nowDate = new Date()) {
  const cfg = tt || getTeacherTimetable();
  const localDay = nowDate.getDay(); // 0=Sun..6=Sat
  const isWeekend = localDay === 0 || localDay === 6;

  // On weekends, preview upcoming Monday cleanly for Sunday-night prep
  const targetDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  if (localDay === 6) targetDate.setDate(targetDate.getDate() + 2);
  if (localDay === 0) targetDate.setDate(targetDate.getDate() + 1);

  const dayKey = DAYS[Math.max(0, Math.min(4, targetDate.getDay() - 1))];
  let weekKey = 'A';
  if (cfg.mode === '2week') {
    const anchorDate = parseLocalIsoDate(cfg.anchorMondayIso);
    const targetMon = parseLocalIsoDate(getMondayIsoForDate(targetDate));
    if (anchorDate && targetMon) {
      const diffWeeks = Math.round((targetMon.getTime() - anchorDate.getTime()) / (7 * 86400000));
      const isFlipped = Math.abs(diffWeeks) % 2 === 1;
      weekKey = isFlipped ? (cfg.anchorWeek === 'A' ? 'B' : 'A') : cfg.anchorWeek;
    } else {
      weekKey = cfg.anchorWeek;
    }
  }

  return {
    dayKey,
    dayFull: DAY_FULL[dayKey] || dayKey,
    weekKey,
    isWeekendPreview: isWeekend,
  };
}

export function getTeacherClassBookmarks() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(TEACHER_CLASSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.classCode === 'string' && typeof item.unitId === 'string')
      .slice(0, MAX_CLASS_BOOKMARKS);
  } catch {
    return [];
  }
}

function saveTeacherClassBookmarks(list) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      TEACHER_CLASSES_STORAGE_KEY,
      JSON.stringify(Array.isArray(list) ? list.slice(0, MAX_CLASS_BOOKMARKS) : []),
    );
  } catch {}
}

export function upsertTeacherClassBookmark({ classCode, unitId, unitTitle = '', lessonIndex = 0, lessonLabel = '' }) {
  const code = cleanClassCode(classCode);
  const uid = String(unitId || '').trim();
  if (!code || !uid) return null;

  const idx = Math.max(0, Number(lessonIndex) || 0);
  const label = String(lessonLabel || `L${idx + 1}`).trim().slice(0, 24);
  const title = shortUnitLabel(uid, unitTitle);

  const list = getTeacherClassBookmarks();
  const existingIdx = list.findIndex((b) => b.classCode.toLowerCase() === code.toLowerCase());
  const entry = {
    id: existingIdx >= 0 ? list[existingIdx].id : `cls_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    classCode: code,
    unitId: uid,
    unitTitle: title,
    lessonIndex: idx,
    lessonLabel: label,
    updatedAt: Date.now(),
  };

  if (existingIdx >= 0) {
    list[existingIdx] = entry;
  } else {
    list.unshift(entry);
  }

  saveTeacherClassBookmarks(list);
  syncBookmarkIntoHwRoster({ classCode: code, unitId: uid });
  if (typeof window !== 'undefined' && typeof window.__hhPushHomeworkRosterToCloud === 'function') {
    try {
      window.__hhPushHomeworkRosterToCloud();
    } catch (_) {}
  }
  refreshTeacherClassesStrip();
  return entry;
}

export function removeTeacherClassBookmark(idOrCode) {
  const target = String(idOrCode || '').trim();
  if (!target) return;
  const current = getTeacherClassBookmarks();
  const removed = current.find(
    (b) => b.id === target || b.classCode.toLowerCase() === target.toLowerCase(),
  );
  const next = current.filter(
    (b) => b.id !== target && b.classCode.toLowerCase() !== target.toLowerCase(),
  );
  saveTeacherClassBookmarks(next);

  // Also clear removed class code from any timetable slots so no orphan slots remain
  if (removed?.classCode) {
    const tt = getTeacherTimetable();
    const low = removed.classCode.toLowerCase();
    let changed = false;
    ['A', 'B'].forEach((wk) => {
      DAYS.forEach((day) => {
        tt.slots[wk][day] = tt.slots[wk][day].map((code) => {
          if (code && code.toLowerCase() === low) {
            changed = true;
            return '';
          }
          return code;
        });
      });
    });
    if (changed) {
      saveTeacherTimetable(tt);
      return;
    }
  }
  refreshTeacherClassesStrip();
}

export function jumpToTeacherClassBookmark(unitId, lessonIndex = 0) {
  if (typeof window === 'undefined' || !unitId) return;
  const idx = Math.max(0, Number(lessonIndex) || 0);
  if (typeof window.switchView === 'function') {
    Promise.resolve(window.switchView('lessons', unitId)).then(() => {
      if (typeof window.renderLessonByIndex === 'function') {
        window.renderLessonByIndex(idx);
      } else if (typeof window.viewLessonDetail === 'function') {
        window.viewLessonDetail(idx);
      }
    });
  }
}

export function ensureTeacherClassesStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-teacher-classes-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-teacher-classes-styles';
  style.textContent = `
    body:not(.staff-mode-active) .hh-teacher-classes-wrap {
      display: none !important;
    }
    .hh-teacher-classes-wrap {
      margin-bottom: 12px;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .hh-tc-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-left: 4px solid #1e40af;
      border-radius: 10px;
      padding: 8px 14px;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
    }
    .hh-tc-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      flex: 1 1 280px;
      min-width: 0;
    }
    .hh-tc-kicker {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #1e3a8a;
      white-space: nowrap;
    }
    .hh-tc-week-pill {
      background: #e0f2fe;
      color: #075985;
      border: 1px solid #7dd3fc;
      border-radius: 999px;
      padding: 1px 7px;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.03em;
    }
    .hh-tc-empty-hint {
      font-size: 0.8rem;
      color: #64748b;
      font-weight: 500;
    }
    .hh-tc-chips {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .hh-tc-chip-group {
      display: inline-flex;
      align-items: stretch;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #bfdbfe;
      background: #ffffff;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    }
    .hh-tc-chip-jump {
      background: #ffffff;
      color: #0f172a;
      border: none;
      padding: 5px 10px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
      white-space: nowrap;
    }
    .hh-tc-chip-jump:hover {
      background: #eff6ff;
      color: #1e3a8a;
    }
    .hh-tc-period {
      background: #f1f5f9;
      color: #475569;
      border: 1px solid #cbd5e1;
      font-size: 0.69rem;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: 4px;
    }
    .hh-tc-code {
      background: #1e40af;
      color: #ffffff;
      font-size: 0.72rem;
      font-weight: 900;
      padding: 1px 6px;
      border-radius: 4px;
      letter-spacing: 0.02em;
    }
    .hh-tc-lesson {
      color: #0369a1;
      font-weight: 800;
      font-size: 0.74rem;
    }
    .hh-tc-chip-del {
      background: #f8fafc;
      color: #64748b;
      border: none;
      border-left: 1px solid #e2e8f0;
      padding: 0 7px;
      font-size: 0.72rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .hh-tc-chip-del:hover {
      background: #fee2e2;
      color: #dc2626;
    }
    .hh-tc-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .hh-tc-seg {
      display: inline-flex;
      background: #e2e8f0;
      border-radius: 7px;
      padding: 2px;
      gap: 2px;
    }
    .hh-tc-seg-btn {
      background: transparent;
      color: #475569;
      border: none;
      border-radius: 5px;
      padding: 3px 8px;
      font-size: 0.73rem;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
    }
    .hh-tc-seg-btn.is-active {
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
    }
    .hh-tc-tt-btn {
      background: #ffffff;
      color: #1e3a8a;
      border: 1.2px solid #93c5fd;
      border-radius: 7px;
      padding: 5px 10px;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: inherit;
    }
    .hh-tc-tt-btn:hover {
      background: #eff6ff;
      border-color: #2563eb;
    }
    .hh-tc-pc-btn {
      background: #fffbeb;
      color: #92400e;
      border: 1.2px solid #f59e0b;
      border-radius: 7px;
      padding: 5px 10px;
      font-size: 0.76rem;
      font-weight: 800;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: inherit;
    }
    .hh-tc-pc-btn:hover {
      background: #fef3c7;
      border-color: #d97706;
      color: #78350f;
    }
    [data-theme='space'] .hh-tc-pc-btn {
      background: rgba(180, 83, 9, 0.25);
      color: #fde68a;
      border-color: rgba(251, 191, 36, 0.55);
    }
    [data-theme='space'] .hh-tc-pc-btn:hover {
      background: rgba(180, 83, 9, 0.4);
      color: #fef3c7;
    }
    .hh-tc-add-btn {
      background: #1e40af;
      color: #ffffff;
      border: 1px solid #1e40af;
      border-radius: 7px;
      padding: 5px 11px;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: inherit;
    }
    .hh-tc-add-btn:hover {
      background: #1d4ed8;
    }

    /* Native <dialog> for pinning/adding a class & Timetable Setup (Modern Web Guidance) */
    dialog.hh-pin-class-dialog,
    dialog.hh-timetable-dialog {
      margin: auto;
      border: 1.5px solid #cbd5e1;
      border-radius: 14px;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 22px 50px rgba(15, 23, 42, 0.28);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    dialog.hh-pin-class-dialog {
      width: min(520px, calc(100vw - 24px));
    }
    dialog.hh-timetable-dialog {
      width: min(880px, calc(100vw - 24px));
      max-height: min(90dvh, 780px);
    }
    dialog.hh-pin-class-dialog[open],
    dialog.hh-timetable-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-pin-class-dialog:modal,
    dialog.hh-timetable-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-pin-class-dialog::backdrop,
    dialog.hh-timetable-dialog::backdrop {
      background: rgba(15, 23, 42, 0.68);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .hh-pcd-head {
      background: #0f172a;
      color: #ffffff;
      padding: 13px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-radius: 12px 12px 0 0;
      flex-shrink: 0;
    }
    .hh-pcd-title {
      margin: 0;
      font-size: 0.98rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .hh-pcd-close {
      background: rgba(255, 255, 255, 0.12);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      padding: 4px 9px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-pcd-body {
      padding: 16px 18px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .hh-pcd-context {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 0.82rem;
      color: #1e3a8a;
      font-weight: 700;
    }
    .hh-pcd-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .hh-pcd-field label {
      font-size: 0.76rem;
      font-weight: 800;
      color: #334155;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .hh-pcd-input,
    .hh-pcd-select {
      font-family: inherit;
      font-size: 0.9rem;
      padding: 9px 11px;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      background: #ffffff;
      color: #0f172a;
      width: 100%;
      box-sizing: border-box;
      text-overflow: ellipsis;
    }
    @media (pointer: coarse), (max-width: 768px) {
      .hh-pcd-input,
      .hh-pcd-select {
        font-size: 1rem;
        min-height: 44px;
      }
    }
    .hh-pcd-input:focus-visible,
    .hh-pcd-select:focus-visible {
      outline: 2px solid #2563eb;
      outline-offset: 1px;
      border-color: #2563eb;
    }
    .hh-pcd-note {
      font-size: 0.74rem;
      color: #64748b;
      line-height: 1.4;
    }
    .hh-pcd-quick-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .hh-pcd-quick-btn {
      background: #f1f5f9;
      color: #1e3a8a;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 5px 9px;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
    }
    .hh-pcd-quick-btn:hover {
      background: #dbeafe;
    }
    .hh-pcd-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
      margin-top: 4px;
      flex-wrap: wrap;
    }
    .hh-pcd-btn-cancel {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 7px 14px;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-pcd-btn-danger {
      background: #fff1f2;
      color: #be123c;
      border: 1px solid #fecdd3;
      border-radius: 8px;
      padding: 7px 12px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      margin-right: auto;
    }
    .hh-pcd-btn-danger:hover {
      background: #ffe4e6;
    }
    .hh-pcd-btn-save {
      background: #1e40af;
      color: #ffffff;
      border: 1px solid #1e40af;
      border-radius: 8px;
      padding: 7px 16px;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
    }
    .hh-pcd-btn-save:hover {
      background: #1d4ed8;
    }

    /* Timetable Grid Controls */
    .hh-tt-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 12px;
    }
    .hh-tt-ctrl-group {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
      font-size: 0.78rem;
      font-weight: 700;
      color: #334155;
    }
    .hh-tt-pill-seg {
      display: inline-flex;
      background: #e2e8f0;
      border-radius: 7px;
      padding: 2px;
      gap: 2px;
    }
    .hh-tt-pill-btn {
      background: transparent;
      color: #475569;
      border: none;
      border-radius: 5px;
      padding: 4px 10px;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      font-family: inherit;
    }
    .hh-tt-pill-btn.is-active {
      background: #1e40af;
      color: #ffffff;
    }
    .hh-tt-periods-sel {
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 4px 8px;
      border: 1.5px solid #cbd5e1;
      border-radius: 7px;
      background: #ffffff;
      color: #0f172a;
    }
    .hh-tt-week-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .hh-tt-copy-btn {
      background: #f1f5f9;
      color: #334155;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .hh-tt-copy-btn:hover {
      background: #e2e8f0;
    }
    .hh-tt-grid-wrap {
      overflow-x: auto;
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
    }
    .hh-tt-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 580px;
      font-size: 0.8rem;
    }
    .hh-tt-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 800;
      padding: 8px 6px;
      border-bottom: 1.5px solid #cbd5e1;
      text-align: center;
    }
    .hh-tt-table th:first-child {
      width: 54px;
    }
    .hh-tt-table td {
      padding: 5px;
      border-bottom: 1px solid #e2e8f0;
      border-right: 1px solid #e2e8f0;
      vertical-align: middle;
    }
    .hh-tt-table td:last-child {
      border-right: none;
    }
    .hh-tt-table tr:last-child td {
      border-bottom: none;
    }
    .hh-tt-p-lbl {
      font-weight: 900;
      color: #1e3a8a;
      text-align: center;
      background: #f8fafc;
    }
    .hh-tt-slot-sel {
      width: 100%;
      font-family: inherit;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 6px 6px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #ffffff;
      color: #334155;
    }
    .hh-tt-slot-sel.has-val {
      background: #eff6ff;
      border-color: #60a5fa;
      color: #1e3a8a;
      font-weight: 800;
    }
    .hh-tt-no-classes {
      background: #fffbeb;
      border: 1px solid #fcd34d;
      border-radius: 9px;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 0.82rem;
      color: #92400e;
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);
}

function buildStripInnerHTML() {
  const bookmarks = getTeacherClassBookmarks();
  const tt = getTeacherTimetable();
  const ttActive = hasAnyTimetableSlots(tt);
  const byCode = new Map(bookmarks.map((b) => [b.classCode.toLowerCase(), b]));

  const showTodaySchedule = ttActive && stripViewMode === 'today';
  let kickerHtml = `<span class="hh-tc-kicker"><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i><span>My Classes</span></span>`;
  let contentHtml = '';

  if (showTodaySchedule) {
    const { dayKey, weekKey, isWeekendPreview } = resolveTeachingDayAndWeek(tt);
    const daySlots = tt.slots[weekKey]?.[dayKey] || [];
    const scheduled = [];
    daySlots.forEach((code, pIdx) => {
      if (!code) return;
      const match = byCode.get(code.toLowerCase());
      if (match) {
        scheduled.push({ periodNum: pIdx + 1, bookmark: match });
      }
    });

    const dayLabel = isWeekendPreview ? `Next &middot; ${dayKey}` : `Today &middot; ${dayKey}`;
    const weekPill =
      tt.mode === '2week'
        ? `<span class="hh-tc-week-pill" title="2-week timetable active">Week ${weekKey}</span>`
        : '';
    kickerHtml = `<span class="hh-tc-kicker"><i class="fa-solid fa-calendar-day" aria-hidden="true"></i><span>${dayLabel}</span>${weekPill}</span>`;

    if (scheduled.length > 0) {
      contentHtml = `<div class="hh-tc-chips">${scheduled
        .map(
          ({ periodNum, bookmark: b }) => {
            const stageBadge = getUnitStageMeta(b.unitId).badge;
            return `
        <span class="hh-tc-chip-group">
          <button type="button" class="hh-tc-chip-jump" data-tc-jump-unit="${escHtml(b.unitId)}" data-tc-jump-idx="${Number(b.lessonIndex) || 0}" title="Period ${periodNum}: Jump straight to ${escHtml(stageBadge)} &middot; ${escHtml(b.unitTitle)} (${escHtml(b.lessonLabel)})">
            <span class="hh-tc-period">P${periodNum}</span>
            <span class="hh-tc-code">${escHtml(b.classCode)}</span>
            <span>${escHtml(b.unitTitle)}</span>
            <span class="hh-tc-lesson">${escHtml(b.lessonLabel)}</span>
          </button>
        </span>`;
          },
        )
        .join('')}</div>`;
    } else {
      contentHtml = `<span class="hh-tc-empty-hint">No classes scheduled for ${escHtml(dayKey)}${tt.mode === '2week' ? ` (Week ${weekKey})` : ''}</span>`;
    }
  } else {
    const chipsHtml = bookmarks
      .map(
        (b) => {
          const stageBadge = getUnitStageMeta(b.unitId).badge;
          return `
        <span class="hh-tc-chip-group" data-tc-id="${escHtml(b.id)}">
          <button type="button" class="hh-tc-chip-jump" data-tc-jump-unit="${escHtml(b.unitId)}" data-tc-jump-idx="${Number(b.lessonIndex) || 0}" title="Jump straight to ${escHtml(stageBadge)} &middot; ${escHtml(b.unitTitle)} (${escHtml(b.lessonLabel)})">
            <span class="hh-tc-code">${escHtml(b.classCode)}</span>
            <span>${escHtml(b.unitTitle)}</span>
            <span class="hh-tc-lesson">${escHtml(b.lessonLabel)}</span>
          </button>
          <button type="button" class="hh-tc-chip-del" data-tc-del="${escHtml(b.id)}" title="Remove ${escHtml(b.classCode)}" aria-label="Remove ${escHtml(b.classCode)}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </span>`;
        },
      )
      .join('');

    contentHtml =
      bookmarks.length > 0
        ? `<div class="hh-tc-chips">${chipsHtml}</div>`
        : `<span class="hh-tc-empty-hint">Pin classes &amp; optional 1- or 2-week timetable for 1-click period changeovers (saved on this device only)</span>`;
  }

  const modeSegHtml = ttActive
    ? `<div class="hh-tc-seg" role="group" aria-label="Class list view">
         <button type="button" class="hh-tc-seg-btn${stripViewMode === 'today' ? ' is-active' : ''}" data-tc-view="today">Today</button>
         <button type="button" class="hh-tc-seg-btn${stripViewMode === 'all' ? ' is-active' : ''}" data-tc-view="all">All (${bookmarks.length})</button>
       </div>`
    : '';

  return `
    <div class="hh-tc-strip" role="region" aria-label="My Classes quick jump">
      <div class="hh-tc-left">
        ${kickerHtml}
        ${contentHtml}
      </div>
      <div class="hh-tc-right">
        ${modeSegHtml}
        ${
          bookmarks.length > 0
            ? `<a href="/praise-postcards/#my-units" target="_blank" rel="noopener" class="hh-tc-pc-btn" title="Open Praise Postcards pre-filtered to your pinned classes">
                 <i class="fa-solid fa-award" aria-hidden="true"></i>
                 <span>Postcards</span>
               </a>`
            : ''
        }
        <button type="button" class="hh-tc-tt-btn" data-tc-timetable="1" title="Set up optional 1-week or 2-week (Week A / B) timetable with custom daily periods">
          <i class="fa-regular fa-calendar" aria-hidden="true"></i>
          <span>My Timetable</span>
        </button>
        <button type="button" class="hh-tc-add-btn" data-tc-add="1">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
          <span>${bookmarks.length > 0 ? 'Add Class' : 'Add First Class'}</span>
        </button>
      </div>
    </div>
  `;
}

export function renderTeacherClassesStripHTML() {
  ensureTeacherClassesStyles();
  return `<div id="hh-teacher-classes-root" class="hh-teacher-classes-wrap no-print">${buildStripInnerHTML()}</div>`;
}

export function hydrateTeacherClassesStrip(container = document) {
  if (!container || typeof document === 'undefined') return;
  ensureTeacherClassesStyles();
  const root =
    container.id === 'hh-teacher-classes-root'
      ? container
      : container.querySelector('#hh-teacher-classes-root');
  if (!root || root.dataset.tcWired === '1') return;
  root.dataset.tcWired = '1';

  root.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-tc-view]');
    if (viewBtn) {
      stripViewMode = viewBtn.getAttribute('data-tc-view') === 'all' ? 'all' : 'today';
      refreshTeacherClassesStrip();
      return;
    }
    const ttBtn = e.target.closest('[data-tc-timetable]');
    if (ttBtn) {
      openTeacherTimetableDialog();
      return;
    }
    const addBtn = e.target.closest('[data-tc-add]');
    if (addBtn) {
      openAddTeacherClassDialog();
      return;
    }
    const delBtn = e.target.closest('[data-tc-del]');
    if (delBtn) {
      e.stopPropagation();
      removeTeacherClassBookmark(delBtn.getAttribute('data-tc-del'));
      return;
    }
    const jumpBtn = e.target.closest('[data-tc-jump-unit]');
    if (jumpBtn) {
      const uid = jumpBtn.getAttribute('data-tc-jump-unit');
      const idx = Number(jumpBtn.getAttribute('data-tc-jump-idx')) || 0;
      jumpToTeacherClassBookmark(uid, idx);
    }
  });
}

export function refreshTeacherClassesStrip() {
  if (typeof document === 'undefined') return;
  const root = document.getElementById('hh-teacher-classes-root');
  if (!root) return;
  ensureTeacherClassesStyles();
  root.innerHTML = buildStripInnerHTML();
  hydrateTeacherClassesStrip(root);
  if (typeof window !== 'undefined' && typeof window.refreshDashboardPersonalShelves === 'function') {
    window.refreshDashboardPersonalShelves();
  }
}

function getAvailableUnitsList() {
  if (typeof window === 'undefined' || !window.db) return [];
  const stageOrder = new Map(UNIT_STAGE_GROUPS.map((g, i) => [g.key, i]));
  return Object.keys(window.db)
    .filter((k) => {
      if (!isUnitAllowedForSchool(k)) return false;
      const raw = window.db[k];
      if (!raw || typeof raw !== 'object') return false;
      const u = raw.data || raw;
      const canon = resolveCanonicalUnitId(k);
      if (UNIT_TITLE_REGISTRY[canon]) return true;
      return (
        (Array.isArray(u.lessons) && u.lessons.length > 0) ||
        (Array.isArray(u.subtopics) && u.subtopics.length > 0)
      );
    })
    .map((k) => {
      const raw = window.db[k] || {};
      const u = raw.data || raw;
      const lessons = Array.isArray(u.lessons) ? u.lessons : Array.isArray(u.subtopics) ? u.subtopics : [];
      const title = shortUnitLabel(k, u.title || k);
      const stageMeta = getUnitStageMeta(k, u);
      return {
        id: k,
        title,
        stageKey: stageMeta.key,
        stageGroupLabel: stageMeta.groupLabel,
        stageBadge: stageMeta.badge,
        optionLabel: `${stageMeta.badge} · ${title}`,
        lessonCount: lessons.length || 6,
        lessons,
      };
    })
    .sort((a, b) => {
      const sa = stageOrder.get(a.stageKey) ?? 99;
      const sb = stageOrder.get(b.stageKey) ?? 99;
      if (sa !== sb) return sa - sb;
      return a.title.localeCompare(b.title);
    });
}

function resolveDefaultUnitId(unitsList) {
  if (!Array.isArray(unitsList) || unitsList.length === 0) return '';
  if (typeof window !== 'undefined' && window.currentUnitId) {
    const activeMatch = unitsList.find((u) => u.id === window.currentUnitId);
    if (activeMatch) return activeMatch.id;
  }
  try {
    const dashFilter = String(localStorage.getItem('hh_dash_filter_v1') || '').trim().toLowerCase();
    const filterToStage = {
      ks1: 'ks1',
      ks2: 'ks2',
      primary: 'ks2',
      ks3: 'ks3',
      'ks3-early': 'ks3',
      'ks3-empire': 'ks3',
      'ks3-modern': 'ks3',
      gcse: 'gcse',
      'gcse-all': 'gcse',
      'aqa-gcse': 'aqa-gcse',
      'ocr-ancient': 'ocr-ancient',
      'cie-igcse': 'cie-igcse',
      'igcse-edexcel': 'edexcel-igcse',
    };
    const targetStage = filterToStage[dashFilter];
    if (targetStage) {
      const stageMatch = unitsList.find((u) => u.stageKey === targetStage);
      if (stageMatch) return stageMatch.id;
    }
  } catch {}
  return unitsList[0].id;
}

function buildGroupedUnitOptionsHtml(unitsList, selectedId = '') {
  const buckets = new Map(UNIT_STAGE_GROUPS.map((g) => [g.key, []]));
  unitsList.forEach((u) => {
    const list = buckets.get(u.stageKey) || buckets.get('ks3');
    list.push(u);
  });
  return UNIT_STAGE_GROUPS.map((g) => {
    const items = buckets.get(g.key) || [];
    if (items.length === 0) return '';
    return `<optgroup label="${escHtml(g.groupLabel)}">
      ${items
        .map(
          (u) =>
            `<option value="${escHtml(u.id)}"${u.id === selectedId ? ' selected' : ''}>${escHtml(u.optionLabel)}</option>`,
        )
        .join('')}
    </optgroup>`;
  }).join('');
}

export function openTeacherTimetableDialog() {
  if (typeof document === 'undefined') return;
  ensureTeacherClassesStyles();

  const existing = document.getElementById('hh-timetable-dialog');
  if (existing) {
    try {
      if (existing.open) existing.close();
    } catch {}
    existing.remove();
  }

  const bookmarks = getTeacherClassBookmarks();
  const draft = getTeacherTimetable();
  const currentResolved = resolveTeachingDayAndWeek(draft);
  const nowDate = new Date();
  const anchorTargetDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  if (currentResolved.isWeekendPreview) {
    anchorTargetDate.setDate(anchorTargetDate.getDate() + (nowDate.getDay() === 6 ? 2 : 1));
  }
  const activeAnchorMonIso = getMondayIsoForDate(anchorTargetDate);
  let editingWeek = 'A';
  let currentThisWeek = currentResolved.weekKey;

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-timetable-dialog';
  dialog.className = 'hh-timetable-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-timetable-heading');

  const renderInner = () => {
    const pCount = draft.periodsPerDay;
    const is2Week = draft.mode === '2week';
    if (!is2Week) editingWeek = 'A';

    const classOptionsHtml = (selectedVal) => {
      const selLow = String(selectedVal || '').toLowerCase();
      const opts = [`<option value="">&mdash;</option>`];
      bookmarks.forEach((b) => {
        const isSel = b.classCode.toLowerCase() === selLow;
        opts.push(
          `<option value="${escHtml(b.classCode)}"${isSel ? ' selected' : ''}>${escHtml(b.classCode)} &middot; ${escHtml(b.lessonLabel)}</option>`,
        );
      });
      return opts.join('');
    };

    const rowsHtml = Array.from({ length: pCount }, (_, pIdx) => {
      const cells = DAYS.map((day) => {
        const val = (draft.slots[editingWeek]?.[day] || [])[pIdx] || '';
        return `<td>
          <select class="hh-tt-slot-sel${val ? ' has-val' : ''}" data-tt-day="${day}" data-tt-period="${pIdx}" aria-label="${DAY_FULL[day]} Period ${pIdx + 1}">
            ${classOptionsHtml(val)}
          </select>
        </td>`;
      }).join('');
      return `<tr><td class="hh-tt-p-lbl">P${pIdx + 1}</td>${cells}</tr>`;
    }).join('');

    const noClassesBanner =
      bookmarks.length === 0
        ? `<div class="hh-tt-no-classes">
             <span><i class="fa-solid fa-circle-info" style="margin-right:6px;" aria-hidden="true"></i>Add at least one class code first (e.g. 9A or 11C) so you can drop it into your timetable slots.</span>
             <button type="button" class="hh-tc-add-btn" data-tt-add-class="1"><i class="fa-solid fa-plus" aria-hidden="true"></i><span>Add Class</span></button>
           </div>`
        : '';

    dialog.innerHTML = `
      <div class="hh-pcd-head">
        <h1 id="hh-timetable-heading" class="hh-pcd-title">
          <i class="fa-regular fa-calendar" style="color:#38bdf8;" aria-hidden="true"></i>
          <span>My Timetable (Optional)</span>
        </h1>
        <button type="button" class="hh-pcd-close" data-tt-close="1" aria-label="Close">Esc</button>
      </div>
      <div class="hh-pcd-body">
        ${noClassesBanner}
        <div class="hh-tt-toolbar">
          <div class="hh-tt-ctrl-group">
            <span>Schedule:</span>
            <div class="hh-tt-pill-seg" role="group" aria-label="Timetable cycle length">
              <button type="button" class="hh-tt-pill-btn${!is2Week ? ' is-active' : ''}" data-tt-mode="1week">1-Week</button>
              <button type="button" class="hh-tt-pill-btn${is2Week ? ' is-active' : ''}" data-tt-mode="2week">2-Week (A / B)</button>
            </div>
          </div>
          <div class="hh-tt-ctrl-group">
            <label for="hh-tt-periods">Max periods/day:</label>
            <select id="hh-tt-periods" class="hh-tt-periods-sel">
              ${[4, 5, 6, 7, 8]
                .map((n) => `<option value="${n}"${n === pCount ? ' selected' : ''}>${n} periods</option>`)
                .join('')}
            </select>
          </div>
          ${
            is2Week
              ? `<div class="hh-tt-ctrl-group">
                   <span>${currentResolved.isWeekendPreview ? 'Upcoming week is:' : 'This week is:'}</span>
                   <div class="hh-tt-pill-seg" role="group" aria-label="Active calendar week">
                     <button type="button" class="hh-tt-pill-btn${currentThisWeek === 'A' ? ' is-active' : ''}" data-tt-this-week="A">Week A</button>
                     <button type="button" class="hh-tt-pill-btn${currentThisWeek === 'B' ? ' is-active' : ''}" data-tt-this-week="B">Week B</button>
                   </div>
                 </div>`
              : ''
          }
        </div>
        ${
          is2Week
            ? `<div class="hh-tt-week-tabs">
                 <div class="hh-tt-pill-seg" role="group" aria-label="Week being edited">
                   <button type="button" class="hh-tt-pill-btn${editingWeek === 'A' ? ' is-active' : ''}" data-tt-edit-week="A">Editing Week A</button>
                   <button type="button" class="hh-tt-pill-btn${editingWeek === 'B' ? ' is-active' : ''}" data-tt-edit-week="B">Editing Week B</button>
                 </div>
                 <button type="button" class="hh-tt-copy-btn" data-tt-copy-a-to-b="1" title="Copy all Week A slots into Week B as a starting point">
                   <i class="fa-regular fa-copy" aria-hidden="true"></i> Copy Week A &rarr; Week B
                 </button>
               </div>`
            : ''
        }
        <div class="hh-tt-grid-wrap">
          <table class="hh-tt-table">
            <thead>
              <tr>
                <th>Period</th>
                ${DAYS.map((d) => `<th>${d}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <span class="hh-pcd-note">Leave free periods (or shorter days like Friday) blank. Updating any class's lesson updates all of its slots automatically. Saved on this device only (zero server storage).</span>
        <div class="hh-pcd-actions">
          <button type="button" class="hh-pcd-btn-danger" data-tt-clear="1">Clear Timetable</button>
          <button type="button" class="hh-pcd-btn-cancel" data-tt-close="1">Cancel</button>
          <button type="button" class="hh-pcd-btn-save" data-tt-save="1" autofocus>Save Timetable</button>
        </div>
      </div>
    `;

    bindDialogEvents();
  };

  const bindDialogEvents = () => {
    dialog.querySelectorAll('[data-tt-close]').forEach((b) => {
      b.addEventListener('click', () => dialog.close('cancel'));
    });

    dialog.querySelector('[data-tt-add-class]')?.addEventListener('click', () => {
      dialog.close('add_class');
      openAddTeacherClassDialog({ reopenTimetable: true });
    });

    dialog.querySelectorAll('[data-tt-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        draft.mode = b.getAttribute('data-tt-mode') === '2week' ? '2week' : '1week';
        if (draft.mode === '1week') editingWeek = 'A';
        renderInner();
      });
    });

    dialog.querySelector('#hh-tt-periods')?.addEventListener('change', (e) => {
      const nextP = Math.max(4, Math.min(8, Number(e.target.value) || 5));
      draft.periodsPerDay = nextP;
      ['A', 'B'].forEach((wk) => {
        DAYS.forEach((day) => {
          const cur = draft.slots[wk][day] || [];
          draft.slots[wk][day] = Array.from({ length: nextP }, (_, i) => cur[i] || '');
        });
      });
      renderInner();
    });

    dialog.querySelectorAll('[data-tt-this-week]').forEach((b) => {
      b.addEventListener('click', () => {
        currentThisWeek = b.getAttribute('data-tt-this-week') === 'B' ? 'B' : 'A';
        draft.anchorMondayIso = activeAnchorMonIso;
        draft.anchorWeek = currentThisWeek;
        renderInner();
      });
    });

    dialog.querySelectorAll('[data-tt-edit-week]').forEach((b) => {
      b.addEventListener('click', () => {
        editingWeek = b.getAttribute('data-tt-edit-week') === 'B' ? 'B' : 'A';
        renderInner();
      });
    });

    dialog.querySelector('[data-tt-copy-a-to-b]')?.addEventListener('click', () => {
      DAYS.forEach((day) => {
        draft.slots.B[day] = [...(draft.slots.A[day] || [])];
      });
      editingWeek = 'B';
      renderInner();
    });

    dialog.querySelectorAll('.hh-tt-slot-sel').forEach((sel) => {
      sel.addEventListener('change', () => {
        const day = sel.getAttribute('data-tt-day');
        const pIdx = Number(sel.getAttribute('data-tt-period')) || 0;
        if (day && draft.slots[editingWeek]?.[day]) {
          draft.slots[editingWeek][day][pIdx] = cleanClassCode(sel.value);
          sel.classList.toggle('has-val', Boolean(sel.value));
        }
      });
    });

    dialog.querySelector('[data-tt-clear]')?.addEventListener('click', () => {
      draft.slots.A = createEmptyWeekSlots(draft.periodsPerDay);
      draft.slots.B = createEmptyWeekSlots(draft.periodsPerDay);
      saveTeacherTimetable(draft);
      dialog.close('cleared');
    });

    dialog.querySelector('[data-tt-save]')?.addEventListener('click', () => {
      draft.anchorMondayIso = activeAnchorMonIso;
      draft.anchorWeek = currentThisWeek;
      stripViewMode = 'today';
      saveTeacherTimetable(draft);
      dialog.close('saved');
    });
  };

  renderInner();
  document.body.appendChild(dialog);
  dialog.showModal();

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.remove();
  });
}

function openClassDialog({
  mode = 'add',
  fixedUnitId = '',
  fixedUnitTitle = '',
  fixedLessonIndex = 0,
  fixedLessonTitle = '',
  reopenTimetable = false,
} = {}) {
  if (typeof document === 'undefined') return;
  ensureTeacherClassesStyles();

  const existing = document.getElementById('hh-pin-class-dialog');
  if (existing) {
    try {
      if (existing.open) existing.close();
    } catch {}
    existing.remove();
  }

  const isPinLesson = mode === 'pin_lesson' && Boolean(fixedUnitId);
  const existingBookmarks = getTeacherClassBookmarks();
  const unitsList = isPinLesson ? [] : getAvailableUnitsList();
  const defaultUnitId = isPinLesson ? fixedUnitId : resolveDefaultUnitId(unitsList);
  const fixedStageBadge = isPinLesson ? getUnitStageMeta(fixedUnitId).badge : '';

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-pin-class-dialog';
  dialog.className = 'hh-pin-class-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-pin-class-heading');

  const unitSelectHtml = !isPinLesson
    ? `<div class="hh-pcd-field">
         <label for="hh-pcd-unit">Course / Unit</label>
         <select id="hh-pcd-unit" name="unitId" class="hh-pcd-select">
           ${buildGroupedUnitOptionsHtml(unitsList, defaultUnitId)}
         </select>
       </div>
       <div class="hh-pcd-field">
         <label for="hh-pcd-lesson">Lesson Number</label>
         <select id="hh-pcd-lesson" name="lessonIndex" class="hh-pcd-select"></select>
       </div>`
    : `<div class="hh-pcd-context">
         <i class="fa-solid fa-bookmark" style="margin-right:6px;" aria-hidden="true"></i>
         ${escHtml(fixedStageBadge)} &middot; ${escHtml(shortUnitLabel(fixedUnitId, fixedUnitTitle))} &middot; Lesson ${fixedLessonIndex + 1}${fixedLessonTitle ? `: ${escHtml(fixedLessonTitle)}` : ''}
       </div>`;

  const quickUpdateHtml =
    isPinLesson && existingBookmarks.length > 0
      ? `<div class="hh-pcd-field">
           <label>Quick-Update an Existing Class to Lesson ${fixedLessonIndex + 1}</label>
           <div class="hh-pcd-quick-row">
             ${existingBookmarks
               .map(
                 (b) =>
                   `<button type="button" class="hh-pcd-quick-btn" data-pcd-quick-code="${escHtml(b.classCode)}">Update ${escHtml(b.classCode)}</button>`,
               )
               .join('')}
           </div>
         </div>`
      : '';

  dialog.innerHTML = `
    <div class="hh-pcd-head">
      <h1 id="hh-pin-class-heading" class="hh-pcd-title">
        <i class="fa-solid fa-chalkboard-user" style="color:#38bdf8;" aria-hidden="true"></i>
        <span>${isPinLesson ? 'Pin Lesson to My Classes' : 'Add Class to My Classes'}</span>
      </h1>
      <button type="button" class="hh-pcd-close" data-pcd-close="1" aria-label="Close">Esc</button>
    </div>
    <form class="hh-pcd-body" id="hh-pcd-form" aria-labelledby="hh-pin-class-heading">
      ${unitSelectHtml}
      ${quickUpdateHtml}
      <div class="hh-pcd-field">
        <label for="hh-pcd-code">${isPinLesson && existingBookmarks.length > 0 ? 'Or Pin a New Class Code' : 'Class Code'}</label>
        <input id="hh-pcd-code" name="classCode" class="hh-pcd-input" type="text" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="hh-pcd-code-note" placeholder="e.g. 9A, 11C, Y4 Oak" autofocus required />
        <span id="hh-pcd-code-note" class="hh-pcd-note">Saved on this device only (zero server storage). Use class codes only &mdash; never pupil names.</span>
      </div>
      <div class="hh-pcd-actions">
        <button type="button" class="hh-pcd-btn-cancel" data-pcd-close="1">Cancel</button>
        <button type="submit" class="hh-pcd-btn-save">Save Class</button>
      </div>
    </form>
  `;

  document.body.appendChild(dialog);
  dialog.showModal();

  const unitSel = dialog.querySelector('#hh-pcd-unit');
  const lessonSel = dialog.querySelector('#hh-pcd-lesson');
  const populateLessons = () => {
    if (!unitSel || !lessonSel) return;
    const chosen = unitsList.find((u) => u.id === unitSel.value) || unitsList[0];
    if (!chosen) return;
    const opts = [];
    if (chosen.lessons && chosen.lessons.length > 0) {
      chosen.lessons.forEach((l, i) => {
        const cleanT = String(l?.title || `Lesson ${i + 1}`)
          .replace(/^(?:Lesson|Enquiry)\s*\d+:\s*/i, '')
          .trim()
          .slice(0, 56);
        opts.push(`<option value="${i}">Lesson ${i + 1}: ${escHtml(cleanT)}</option>`);
      });
    } else {
      for (let i = 0; i < chosen.lessonCount; i += 1) {
        opts.push(`<option value="${i}">Lesson ${i + 1}</option>`);
      }
    }
    lessonSel.innerHTML = opts.join('');
  };
  if (!isPinLesson) {
    populateLessons();
    unitSel?.addEventListener('change', populateLessons);
  }

  dialog.querySelectorAll('[data-pcd-quick-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-pcd-quick-code');
      upsertTeacherClassBookmark({
        classCode: code,
        unitId: fixedUnitId,
        unitTitle: fixedUnitTitle,
        lessonIndex: fixedLessonIndex,
        lessonLabel: `L${fixedLessonIndex + 1}`,
      });
      dialog.close('saved');
    });
  });

  dialog.querySelector('#hh-pcd-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = cleanClassCode(dialog.querySelector('#hh-pcd-code')?.value);
    if (!code) return;
    if (isPinLesson) {
      upsertTeacherClassBookmark({
        classCode: code,
        unitId: fixedUnitId,
        unitTitle: fixedUnitTitle,
        lessonIndex: fixedLessonIndex,
        lessonLabel: `L${fixedLessonIndex + 1}`,
      });
    } else {
      const uid = unitSel?.value || '';
      const chosen = unitsList.find((u) => u.id === uid);
      const lIdx = Math.max(0, Number(lessonSel?.value) || 0);
      upsertTeacherClassBookmark({
        classCode: code,
        unitId: uid,
        unitTitle: chosen?.title || uid,
        lessonIndex: lIdx,
        lessonLabel: `L${lIdx + 1}`,
      });
    }
    dialog.close('saved');
  });

  dialog.querySelectorAll('[data-pcd-close]').forEach((btn) => {
    btn.addEventListener('click', () => dialog.close('cancel'));
  });

  dialog.addEventListener('close', () => {
    const rv = dialog.returnValue;
    dialog.returnValue = '';
    dialog.remove();
    if (reopenTimetable && rv === 'saved') {
      openTeacherTimetableDialog();
    }
  });
}

export function openAddTeacherClassDialog(opts = {}) {
  openClassDialog({ mode: 'add', reopenTimetable: Boolean(opts?.reopenTimetable) });
}

export function openPinCurrentLessonToClassDialog() {
  const meta = (typeof window !== 'undefined' && window.__HH_ACTIVE_STAGE_BOARD_META__) || {};
  const unitId = meta.unitId || (typeof window !== 'undefined' ? window.currentUnitId : '') || '';
  if (!unitId) {
    openAddTeacherClassDialog();
    return;
  }
  const lessonIndex = Math.max(
    0,
    Number(meta.lessonIndex ?? (typeof window !== 'undefined' ? window.currentLessonIndex : 0)) || 0,
  );
  const unitData =
    (typeof window !== 'undefined' && window.currentUnitData) ||
    (typeof window !== 'undefined' && window.db?.[unitId]?.data) ||
    {};
  openClassDialog({
    mode: 'pin_lesson',
    fixedUnitId: unitId,
    fixedUnitTitle: unitData.title || unitId,
    fixedLessonIndex: lessonIndex,
    fixedLessonTitle: meta.lessonTitle || '',
  });
}

if (typeof window !== 'undefined') {
  window.openAddTeacherClassDialog = openAddTeacherClassDialog;
  window.openPinCurrentLessonToClassDialog = openPinCurrentLessonToClassDialog;
  window.openTeacherTimetableDialog = openTeacherTimetableDialog;
  window.refreshTeacherClassesStrip = refreshTeacherClassesStrip;
  window.getTeacherClassBookmarks = getTeacherClassBookmarks;
  window.getTeacherTimetable = getTeacherTimetable;
}
