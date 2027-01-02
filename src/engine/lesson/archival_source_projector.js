import { appStore } from '../store.js';
import {
  isExerciseBookMode,
  isFrozenClassroomUnit,
  setLocalExerciseBookOverride,
} from '../school_config.js';
import { escSpineHtml as escProjectorHtml } from './lesson_taxonomy.js';

// =========================================================================
// Exercise Book Mode Staff Toggle + Layer 3 Source Smartboard Projector
// =========================================================================

export function ensureArchivalSourceProjectorStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-src-projector-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-src-projector-styles';
  style.textContent = `
    .hh-src-project-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #ffffff;
      color: #0f284e;
      border: 1.2px solid #cbd5e1;
      border-radius: 999px;
      padding: 4px 11px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      transition: background-color 0.14s ease, border-color 0.14s ease;
    }
    .hh-src-project-btn:hover {
      background: #eff6ff;
      border-color: #1e40af;
    }
    dialog.hh-source-projector-dialog {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #f8fafc;
      color: #0f172a;
    }
    dialog.hh-source-projector-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-source-projector-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-source-projector-dialog::backdrop {
      background: rgba(15, 23, 42, 0.84);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .hh-src-proj-topbar {
      background: #0f172a;
      color: #ffffff;
      padding: 10px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      border-bottom: 2px solid #334155;
      flex-shrink: 0;
    }
    .hh-src-proj-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 280px;
    }
    .hh-src-proj-badge {
      background: #1e40af;
      color: #ffffff;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 3px 9px;
      border-radius: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hh-src-proj-title {
      margin: 0;
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.06rem;
      font-weight: 800;
      color: #f8fafc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .hh-src-proj-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .hh-src-proj-group {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #1e293b;
      border: 1px solid #475569;
      border-radius: 8px;
      padding: 4px 8px;
    }
    .hh-src-proj-timer {
      font-family: 'Courier New', monospace;
      font-size: 1.2rem;
      font-weight: 900;
      color: #38bdf8;
      min-width: 58px;
      text-align: center;
    }
    .hh-src-proj-btn {
      background: #334155;
      color: #f8fafc;
      border: 1px solid #475569;
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-family: 'Inter', sans-serif;
    }
    .hh-src-proj-btn:hover { background: #475569; }
    .hh-src-proj-btn--primary { background: #2563eb; border-color: #3b82f6; }
    .hh-src-proj-btn--primary:hover { background: #1d4ed8; }
    .hh-src-proj-btn--exit { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
    .hh-src-proj-btn--exit:hover { background: #e2e8f0; }
    .hh-src-proj-stage {
      flex: 1;
      overflow-y: auto;
      padding: 22px 28px 40px;
      overscroll-behavior: contain;
    }
    .hh-src-proj-sheet {
      max-width: 1180px;
      margin: 0 auto;
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-top: 4px solid #1e40af;
      border-radius: 12px;
      padding: 22px 28px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
      font-size: calc(1rem * var(--src-proj-zoom, 1.15));
    }
    .hh-src-proj-prov {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #1e40af;
      border-radius: 6px;
      padding: 10px 16px;
      margin-bottom: 18px;
      font-size: 0.96em;
      color: #1e293b;
      line-height: 1.5;
    }
    .hh-src-proj-media {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 14px;
      margin-bottom: 18px;
    }
    .hh-src-proj-media img {
      max-width: 100%;
      max-height: 460px;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
    }
    .hh-src-proj-extract {
      font-family: 'Lora', Georgia, serif;
      font-size: clamp(1.1rem, 1.8vw, 1.45rem);
      line-height: 1.68;
      color: #0f172a;
      background: #fffdfa;
      border: 1px solid #e2e8f0;
      border-left: 5px solid #9a3412;
      border-radius: 8px;
      padding: 18px 24px;
      margin-bottom: 18px;
    }
    .hh-src-proj-extract blockquote {
      margin: 0;
      font-size: inherit;
      line-height: inherit;
      border: none;
      padding: 0;
      background: transparent;
    }
    .hh-src-proj-question {
      background: #eff6ff;
      border: 1.5px solid #bfdbfe;
      border-left: 5px solid #1e40af;
      border-radius: 8px;
      padding: 14px 18px;
    }
    .hh-src-proj-q-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hh-src-proj-q-badge {
      display: inline-block;
      background: #dbeafe;
      color: #1e40af;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .hh-src-proj-q-text {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.12em;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.45;
    }
    .hh-src-proj-answer {
      margin-top: 12px;
      padding: 12px 16px;
      background: #ffffff;
      border: 1.5px solid #86efac;
      border-left: 4px solid #16a34a;
      border-radius: 6px;
      font-size: 0.96em;
      line-height: 1.55;
      color: #14532d;
    }
    @media (max-width: 768px) {
      .hh-src-proj-stage { padding: 12px 12px 24px; }
      .hh-src-proj-sheet { padding: 14px 16px; }
    }
  `;
  document.head.appendChild(style);
}

export function openArchivalSourceProjector(drawerEl) {
  if (!drawerEl || typeof document === 'undefined') return;
  ensureArchivalSourceProjectorStyles();

  const existing = document.getElementById('hh-source-projector-dialog');
  if (existing) existing.close();

  const badgeText = drawerEl.querySelector('.archival-meta-tag')?.textContent?.trim() || 'SOURCE';
  const titleText = drawerEl.querySelector('.archival-drawer-title')?.textContent?.trim() || 'Primary Source';
  const provHtml = drawerEl.querySelector('.source-top-provenance-strip')?.innerHTML || '';
  const imgs = Array.from(drawerEl.querySelectorAll('img.archival-image')).map((im) => ({
    src: im.getAttribute('src') || '',
    alt: im.getAttribute('alt') || titleText,
  })).filter((im) => im.src);

  const pairGrid = drawerEl.querySelector('.perspective-pair-grid, .hh-perspective-pair-grid');
  const extractNode =
    drawerEl.querySelector('.archival-source-body') ||
    drawerEl.querySelector('.archival-verse-body') ||
    drawerEl.querySelector('blockquote');
  const extractHtml = pairGrid
    ? pairGrid.outerHTML
    : extractNode
      ? extractNode.innerHTML
      : '';

  const qBadge = drawerEl.querySelector('.source-enquiry-mode-badge')?.textContent?.trim() || 'Enquiry Question';
  const qPrompt = drawerEl.querySelector('.source-enquiry-prompt')?.textContent?.trim() || '';
  const answerHtml = drawerEl.querySelector('.source-enquiry-answer-body')?.innerHTML || '';

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-source-projector-dialog';
  dialog.className = 'hh-source-projector-dialog hh-projector-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-src-proj-title');

  let zoom = 1.15;
  let remaining = 300;
  let running = false;
  let timerId = null;

  dialog.style.setProperty('--src-proj-zoom', String(zoom));
  dialog.innerHTML = `
    <div class="hh-src-proj-topbar">
      <div class="hh-src-proj-title-wrap">
        <span class="hh-src-proj-badge">${escProjectorHtml(badgeText)}</span>
        <h1 id="hh-src-proj-title" class="hh-src-proj-title">${escProjectorHtml(titleText)}</h1>
      </div>
      <div class="hh-src-proj-controls">
        <div class="hh-src-proj-group" aria-label="Source countdown timer">
          <i class="fa-solid fa-stopwatch" style="color:#38bdf8;" aria-hidden="true"></i>
          <span class="hh-src-proj-timer" data-src-timer-disp="1">05:00</span>
          <button type="button" class="hh-src-proj-btn" data-src-timer-adj="-60">-1m</button>
          <button type="button" class="hh-src-proj-btn" data-src-timer-adj="60">+1m</button>
          <button type="button" class="hh-src-proj-btn" data-src-timer-adj="300">+5m</button>
          <button type="button" class="hh-src-proj-btn hh-src-proj-btn--primary" data-src-timer-toggle="1">Start</button>
          <button type="button" class="hh-src-proj-btn" data-src-timer-reset="1">Reset</button>
        </div>
        <div class="hh-src-proj-group" aria-label="Text zoom controls">
          <button type="button" class="hh-src-proj-btn" data-src-zoom="-0.1">A-</button>
          <span style="font-size:0.78rem;font-weight:800;color:#e2e8f0;min-width:44px;text-align:center;" data-src-zoom-disp="1">115%</span>
          <button type="button" class="hh-src-proj-btn" data-src-zoom="0.1">A+</button>
        </div>
        <button type="button" class="hh-src-proj-btn hh-src-proj-btn--exit" data-src-proj-close="1" autofocus>
          <i class="fa-solid fa-xmark" aria-hidden="true"></i> Exit (Esc)
        </button>
      </div>
    </div>
    <div class="hh-src-proj-stage">
      <div class="hh-src-proj-sheet">
        ${provHtml ? `<div class="hh-src-proj-prov">${provHtml}</div>` : ''}
        ${
          imgs.length
            ? `<div class="hh-src-proj-media">${imgs
                .map((im) => `<img src="${escProjectorHtml(im.src)}" alt="${escProjectorHtml(im.alt)}">`)
                .join('')}</div>`
            : ''
        }
        ${extractHtml ? `<div class="hh-src-proj-extract">${extractHtml}</div>` : ''}
        ${
          qPrompt
            ? `<div class="hh-src-proj-question">
                 <div class="hh-src-proj-q-row">
                   <div style="flex:1 1 320px;">
                     <span class="hh-src-proj-q-badge">${escProjectorHtml(qBadge)}</span>
                     <div class="hh-src-proj-q-text">${escProjectorHtml(qPrompt)}</div>
                   </div>
                   ${
                     answerHtml
                       ? `<button type="button" class="hh-src-proj-btn hh-src-proj-btn--primary" data-src-reveal-ans="1" aria-expanded="false">
                            <i class="fa-solid fa-eye" aria-hidden="true"></i> Reveal Answer
                          </button>`
                       : ''
                   }
                 </div>
                 ${answerHtml ? `<div class="hh-src-proj-answer" data-src-ans-panel="1" hidden>${answerHtml}</div>` : ''}
               </div>`
            : ''
        }
      </div>
    </div>
  `;

  const timerDisp = dialog.querySelector('[data-src-timer-disp]');
  const toggleBtn = dialog.querySelector('[data-src-timer-toggle]');
  const zoomDisp = dialog.querySelector('[data-src-zoom-disp]');

  const syncTimer = () => {
    const m = Math.floor(Math.max(0, remaining) / 60);
    const s = Math.max(0, remaining) % 60;
    if (timerDisp) {
      timerDisp.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      timerDisp.style.color = remaining <= 0 ? '#ef4444' : '#38bdf8';
    }
    if (toggleBtn) {
      toggleBtn.textContent = running ? 'Pause' : remaining <= 0 ? 'Done' : 'Start';
    }
  };

  dialog.addEventListener('click', (e) => {
    if (e.target.closest('[data-src-proj-close]')) {
      dialog.close();
      return;
    }
    const adjBtn = e.target.closest('[data-src-timer-adj]');
    if (adjBtn) {
      remaining = Math.max(30, Math.min(5400, remaining + Number(adjBtn.getAttribute('data-src-timer-adj'))));
      syncTimer();
      return;
    }
    if (e.target.closest('[data-src-timer-toggle]')) {
      if (running) {
        clearInterval(timerId);
        timerId = null;
        running = false;
      } else {
        if (remaining <= 0) remaining = 300;
        running = true;
        timerId = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          if (remaining === 0) {
            clearInterval(timerId);
            timerId = null;
            running = false;
          }
          syncTimer();
        }, 1000);
      }
      syncTimer();
      return;
    }
    if (e.target.closest('[data-src-timer-reset]')) {
      clearInterval(timerId);
      timerId = null;
      running = false;
      remaining = 300;
      syncTimer();
      return;
    }
    const zoomBtn = e.target.closest('[data-src-zoom]');
    if (zoomBtn) {
      zoom = Math.max(0.95, Math.min(1.5, Number((zoom + Number(zoomBtn.getAttribute('data-src-zoom'))).toFixed(2))));
      dialog.style.setProperty('--src-proj-zoom', String(zoom));
      if (zoomDisp) zoomDisp.textContent = `${Math.round(zoom * 100)}%`;
      return;
    }
    const revealBtn = e.target.closest('[data-src-reveal-ans]');
    if (revealBtn) {
      const panel = dialog.querySelector('[data-src-ans-panel]');
      if (panel) {
        const nextShow = panel.hidden;
        panel.hidden = !nextShow;
        revealBtn.setAttribute('aria-expanded', nextShow ? 'true' : 'false');
        revealBtn.innerHTML = nextShow
          ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> Hide Answer'
          : '<i class="fa-solid fa-eye" aria-hidden="true"></i> Reveal Answer';
      }
    }
  });

  dialog.addEventListener('close', () => {
    if (timerId) clearInterval(timerId);
    dialog.remove();
  });

  document.body.appendChild(dialog);
  dialog.showModal();
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  ensureArchivalSourceProjectorStyles();
  window.openArchivalSourceProjector = openArchivalSourceProjector;
  window.toggleStaffExerciseBookMode = function () {
    const uid = window.currentUnitId || appStore?.state?.selectedUnitId || '';
    if (isFrozenClassroomUnit(uid)) return;
    const next = isExerciseBookMode(uid) ? 'workbook' : 'exercise_book';
    setLocalExerciseBookOverride(next);
    if (typeof window.renderLessonByIndex === 'function' && typeof window.currentLessonIndex === 'number') {
      window.renderLessonByIndex(window.currentLessonIndex, true);
    }
  };
  if (!window.__hhSrcProjectorClickBound) {
    window.__hhSrcProjectorClickBound = true;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-action="project-archival-source"]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const drawer = btn.closest('details.archival-drawer');
      if (drawer) openArchivalSourceProjector(drawer);
    });
  }
}
