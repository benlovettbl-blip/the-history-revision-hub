/**
 * src/engine/teacher_classes_strip.js
 *
 * Teacher-Only "My Classes Today" Quick-Jump Strip (100% On-Device, Zero PII / Zero Server)
 * - Lets teachers pin 1–12 class codes (e.g. "7B", "9A", "11C") directly to a unit + lesson
 *   for 1-click period changeovers on the Home Dashboard.
 * - Strictly hidden unless Teacher Mode (`body.staff-mode-active`) is ON.
 * - Stored solely in `localStorage` (`hh_teacher_class_bookmarks_v1`); cleared automatically
 *   by "Clear This Device".
 * - Uses Modern Web Guidance native `<dialog>` for pinning/adding classes.
 */

import { getCanonicalUnitTitle } from '../data/unit_titles.js';
import { isUnitAllowedForSchool } from './school_config.js';

export const TEACHER_CLASSES_STORAGE_KEY = 'hh_teacher_class_bookmarks_v1';
const MAX_CLASS_BOOKMARKS = 12;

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
  refreshTeacherClassesStrip();
  return entry;
}

export function removeTeacherClassBookmark(idOrCode) {
  const target = String(idOrCode || '').trim();
  if (!target) return;
  const next = getTeacherClassBookmarks().filter(
    (b) => b.id !== target && b.classCode.toLowerCase() !== target.toLowerCase(),
  );
  saveTeacherClassBookmarks(next);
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

    /* Native <dialog> for pinning/adding a class (Modern Web Guidance) */
    dialog.hh-pin-class-dialog {
      width: min(460px, calc(100vw - 24px));
      border: 1.5px solid #cbd5e1;
      border-radius: 14px;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 22px 50px rgba(15, 23, 42, 0.28);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    dialog.hh-pin-class-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-pin-class-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-pin-class-dialog::backdrop {
      background: rgba(15, 23, 42, 0.65);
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
      font-size: 0.92rem;
      padding: 8px 10px;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      background: #ffffff;
      color: #0f172a;
      width: 100%;
      box-sizing: border-box;
    }
    .hh-pcd-input:focus,
    .hh-pcd-select:focus {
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
      gap: 8px;
      margin-top: 4px;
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
  `;
  document.head.appendChild(style);
}

function buildStripInnerHTML() {
  const bookmarks = getTeacherClassBookmarks();
  const chipsHtml = bookmarks
    .map(
      (b) => `
      <span class="hh-tc-chip-group" data-tc-id="${escHtml(b.id)}">
        <button type="button" class="hh-tc-chip-jump" data-tc-jump-unit="${escHtml(b.unitId)}" data-tc-jump-idx="${Number(b.lessonIndex) || 0}" title="Jump straight to ${escHtml(b.unitTitle)} (${escHtml(b.lessonLabel)})">
          <span class="hh-tc-code">${escHtml(b.classCode)}</span>
          <span>${escHtml(b.unitTitle)}</span>
          <span class="hh-tc-lesson">${escHtml(b.lessonLabel)}</span>
        </button>
        <button type="button" class="hh-tc-chip-del" data-tc-del="${escHtml(b.id)}" title="Remove ${escHtml(b.classCode)}" aria-label="Remove ${escHtml(b.classCode)}">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </span>`,
    )
    .join('');

  return `
    <div class="hh-tc-strip" role="region" aria-label="My Classes Today quick jump">
      <div class="hh-tc-left">
        <span class="hh-tc-kicker"><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i><span>My Classes Today</span></span>
        ${
          bookmarks.length > 0
            ? `<div class="hh-tc-chips">${chipsHtml}</div>`
            : `<span class="hh-tc-empty-hint">Pin your classes for 1-click period changeovers (saved on this device only)</span>`
        }
      </div>
      <button type="button" class="hh-tc-add-btn" data-tc-add="1">
        <i class="fa-solid fa-plus" aria-hidden="true"></i>
        <span>${bookmarks.length > 0 ? 'Add Class' : 'Add First Class'}</span>
      </button>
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
}

function getAvailableUnitsList() {
  if (typeof window === 'undefined' || !window.db) return [];
  return Object.keys(window.db)
    .filter((k) => isUnitAllowedForSchool(k))
    .map((k) => {
      const raw = window.db[k] || {};
      const u = raw.data || raw;
      const lessons = Array.isArray(u.lessons) ? u.lessons : Array.isArray(u.subtopics) ? u.subtopics : [];
      return {
        id: k,
        title: shortUnitLabel(k, u.title || k),
        lessonCount: lessons.length || 6,
        lessons,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

function openClassDialog({ mode = 'add', fixedUnitId = '', fixedUnitTitle = '', fixedLessonIndex = 0, fixedLessonTitle = '' } = {}) {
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

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-pin-class-dialog';
  dialog.className = 'hh-pin-class-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-pin-class-heading');

  const unitSelectHtml = !isPinLesson
    ? `<div class="hh-pcd-field">
         <label for="hh-pcd-unit">Course / Unit</label>
         <select id="hh-pcd-unit" class="hh-pcd-select">
           ${unitsList.map((u) => `<option value="${escHtml(u.id)}">${escHtml(u.title)}</option>`).join('')}
         </select>
       </div>
       <div class="hh-pcd-field">
         <label for="hh-pcd-lesson">Lesson Number</label>
         <select id="hh-pcd-lesson" class="hh-pcd-select"></select>
       </div>`
    : `<div class="hh-pcd-context">
         <i class="fa-solid fa-bookmark" style="margin-right:6px;" aria-hidden="true"></i>
         ${escHtml(shortUnitLabel(fixedUnitId, fixedUnitTitle))} &middot; Lesson ${fixedLessonIndex + 1}${fixedLessonTitle ? `: ${escHtml(fixedLessonTitle)}` : ''}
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
        <span>${isPinLesson ? 'Pin Lesson to My Classes' : 'Add Class to My Classes Today'}</span>
      </h1>
      <button type="button" class="hh-pcd-close" data-pcd-close="1" aria-label="Close">Esc</button>
    </div>
    <form class="hh-pcd-body" id="hh-pcd-form">
      ${unitSelectHtml}
      ${quickUpdateHtml}
      <div class="hh-pcd-field">
        <label for="hh-pcd-code">${isPinLesson && existingBookmarks.length > 0 ? 'Or Pin a New Class Code' : 'Class Code'}</label>
        <input id="hh-pcd-code" class="hh-pcd-input" type="text" maxlength="16" autocomplete="off" placeholder="e.g. 9A, 11C, Y4 Oak" autofocus required />
        <span class="hh-pcd-note">Saved on this device only (zero server storage). Use class codes only &mdash; never pupil names.</span>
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
    dialog.returnValue = '';
    dialog.remove();
  });
}

export function openAddTeacherClassDialog() {
  openClassDialog({ mode: 'add' });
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
  window.refreshTeacherClassesStrip = refreshTeacherClassesStrip;
  window.getTeacherClassBookmarks = getTeacherClassBookmarks;
}
