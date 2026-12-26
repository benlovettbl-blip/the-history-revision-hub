/**
 * src/engine/teach_lesson_flow.js
 *
 * 1-Click "Teach Lesson" Smartboard Sequencer & Key Words Board
 * - Links the lesson's existing projectors into one seamless front-of-room flow:
 *     1. Do Now  ->  2. Key Words  ->  3. 5 Questions  ->  4. Main Activity / Exam Practice  ->  5. Plenary
 * - Zero extra buttons on the pupil lesson page (launched from Staff menu or auto-docked
 *   at the bottom of any open projector when Teacher Mode is active).
 * - Built with Modern Web Guidance native `<dialog>` (showModal, :modal/::backdrop scroll containment).
 */

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isStaffActive() {
  return (
    typeof document !== 'undefined' &&
    Boolean(document.body?.classList?.contains('staff-mode-active'))
  );
}

function ensureTeachFlowStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-teach-flow-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-teach-flow-styles';
  style.textContent = `
    .hh-tf-bar {
      position: sticky;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 60;
      margin-top: auto;
      background: #0f172a;
      color: #f8fafc;
      border-top: 2px solid #334155;
      padding: 8px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-shrink: 0;
      flex-wrap: nowrap;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.28);
    }
    .hh-tf-bar.hh-tf-bar--inset {
      border-radius: 10px;
      border: 1.5px solid #334155;
      width: 100%;
      max-width: 1180px;
      margin: 16px auto 0;
      box-sizing: border-box;
    }
    @media (max-width: 1080px) {
      .hh-tf-bar {
        flex-wrap: wrap;
        padding: 8px 12px;
      }
    }
    .hh-tf-left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .hh-tf-kicker {
      background: #065f46;
      color: #a7f3d0;
      border: 1px solid #10b981;
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 5px;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .hh-tf-steps {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }
    .hh-tf-sep {
      color: #475569;
      font-size: 0.72rem;
      user-select: none;
    }
    .hh-tf-step-btn {
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: inherit;
      transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .hh-tf-step-btn:hover {
      background: #334155;
      color: #ffffff;
      border-color: #64748b;
    }
    .hh-tf-step-btn.is-active {
      background: #2563eb;
      color: #ffffff;
      border-color: #60a5fa;
      box-shadow: 0 1px 6px rgba(37, 99, 235, 0.45);
    }
    .hh-tf-right {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
    }
    .hh-tf-nav-btn {
      background: #334155;
      color: #f8fafc;
      border: 1px solid #475569;
      border-radius: 6px;
      padding: 5px 11px;
      font-size: 0.77rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: inherit;
    }
    .hh-tf-nav-btn:hover {
      background: #475569;
    }
    .hh-tf-nav-btn--next {
      background: #059669;
      border-color: #34d399;
      color: #ffffff;
      font-weight: 800;
    }
    .hh-tf-nav-btn--next:hover {
      background: #047857;
    }

    /* Key Words Smartboard Dialog (Modern Web Guidance native <dialog>) */
    dialog.hh-vocab-board-dialog {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #f1f5f9;
      color: #0f172a;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    dialog.hh-vocab-board-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-vocab-board-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-vocab-board-dialog::backdrop {
      background: rgba(15, 23, 42, 0.84);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .hh-vb-topbar {
      background: #0f172a;
      color: #ffffff;
      padding: 9px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-bottom: 2px solid #334155;
      flex-shrink: 0;
      flex-wrap: nowrap;
    }
    @media (max-width: 1050px) {
      .hh-vb-topbar {
        flex-wrap: wrap;
      }
    }
    .hh-vb-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 0;
    }
    .hh-vb-badge {
      background: #b45309;
      color: #fef3c7;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 4px 9px;
      border-radius: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hh-vb-title {
      margin: 0;
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.04rem;
      font-weight: 800;
      color: #f8fafc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .hh-vb-controls {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .hh-vb-btn {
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
      white-space: nowrap;
      font-family: inherit;
    }
    .hh-vb-btn:hover {
      background: #475569;
    }
    .hh-vb-btn.is-active {
      background: #0284c7;
      border-color: #38bdf8;
      color: #ffffff;
    }
    .hh-vb-btn--exit {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
      font-weight: 800;
    }
    .hh-vb-btn--exit:hover {
      background: #e2e8f0;
    }
    .hh-vb-stage {
      flex: 1;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 18px 26px 24px;
    }
    .hh-vb-hint-strip {
      max-width: 1240px;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 0.86rem;
      color: #475569;
      font-weight: 600;
    }
    .hh-vb-grid {
      max-width: 1240px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 14px;
    }
    .hh-vb-card {
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-left: 5px solid #d97706;
      border-radius: 10px;
      padding: 16px 20px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
      cursor: pointer;
      transition: border-color 0.14s ease, box-shadow 0.14s ease;
    }
    .hh-vb-card:hover {
      border-color: #f59e0b;
      border-left-color: #b45309;
    }
    .hh-vb-term-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 6px;
    }
    .hh-vb-term {
      font-size: calc(1.38rem * var(--vb-zoom, 1));
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
    }
    .hh-vb-phonetic {
      font-size: calc(0.84rem * var(--vb-zoom, 1));
      color: #64748b;
      font-style: italic;
      font-weight: 600;
    }
    .hh-vb-def {
      font-size: calc(1.06rem * var(--vb-zoom, 1));
      line-height: 1.48;
      color: #1e293b;
      font-weight: 500;
    }
    .hh-vb-card.is-hidden-def .hh-vb-def {
      display: none;
    }
    .hh-vb-card.is-hidden-def .hh-vb-tap-cue {
      display: inline-flex;
    }
    .hh-vb-tap-cue {
      display: none;
      align-items: center;
      gap: 6px;
      margin-top: 6px;
      font-size: 0.82rem;
      font-weight: 700;
      color: #0284c7;
      background: #f0f9ff;
      border: 1px dashed #7dd3fc;
      border-radius: 6px;
      padding: 4px 10px;
    }
  `;
  document.head.appendChild(style);
}

function getActiveLessonMeta() {
  if (typeof window === 'undefined') return {};
  return window.__HH_ACTIVE_STAGE_BOARD_META__ || {};
}

function getLessonVocabList() {
  const meta = getActiveLessonMeta();
  if (Array.isArray(meta.vocab) && meta.vocab.length > 0) return meta.vocab;
  return [];
}

function getPrimaryExamProjectorId() {
  if (typeof window === 'undefined' || !window.unifiedLessonExamRegistry) return '';
  const entries = Object.entries(window.unifiedLessonExamRegistry);
  if (entries.length === 0) return '';
  const coreHit = entries.find(([, q]) => q && q.inWorkbook && !q._isExtraMock);
  return (coreHit ? coreHit[0] : entries[0][0]) || '';
}

function getActiveConsolidateLessonId() {
  if (typeof window === 'undefined' || !window.consolidateStations) return '';
  const meta = getActiveLessonMeta();
  if (meta.lessonId && window.consolidateStations[meta.lessonId]) return meta.lessonId;
  return Object.keys(window.consolidateStations)[0] || '';
}

export function getAvailableTeachFlowSteps() {
  if (typeof document === 'undefined') return [];
  const scope = document.getElementById('lesson-content-area') || document;
  const steps = [];

  if (document.querySelector('.donow-panel-content')) {
    steps.push({ key: 'donow', label: 'Do Now', icon: 'fa-solid fa-stopwatch' });
  }

  const vocab = getLessonVocabList();
  if (vocab.length > 0) {
    steps.push({ key: 'vocab', label: 'Key Words', icon: 'fa-solid fa-book-bookmark' });
  }

  const sqBars = scope.querySelectorAll('.hh-stage-question-bar');
  if (sqBars.length > 0) {
    steps.push({
      key: 'questions',
      label: `${sqBars.length} Questions`,
      icon: 'fa-solid fa-list-ol',
    });
  }

  const hasTlab = Boolean(scope.querySelector('.ks3-tlab-card [data-ks3-project-open]'));
  const firstExamId = getPrimaryExamProjectorId();
  if (hasTlab || firstExamId) {
    steps.push({
      key: 'activity',
      label: hasTlab ? 'Main Activity' : 'Exam Practice',
      icon: hasTlab ? 'fa-solid fa-compass-drafting' : 'fa-solid fa-pen-nib',
    });
  }

  if (getActiveConsolidateLessonId()) {
    steps.push({ key: 'plenary', label: 'Plenary', icon: 'fa-solid fa-tv' });
  }

  return steps;
}

export function closeAllTeachProjectors() {
  if (typeof document === 'undefined') return;

  for (const id of [
    'hh-textbook-overlay-dialog',
    'hh-sq-board-dialog',
    'hh-vocab-board-dialog',
    'hh-ks3-tlab-projector-dialog',
    'hh-source-projector-dialog',
  ]) {
    const dlg = document.getElementById(id);
    if (dlg) {
      if (typeof dlg._restoreCardAndClose === 'function') {
        try {
          dlg._restoreCardAndClose();
        } catch {}
        continue;
      }
      try {
        if (dlg.open && typeof dlg.close === 'function') dlg.close();
      } catch {}
      if (dlg.isConnected) dlg.remove();
    }
  }

  const donowPanel = document.querySelector('.donow-panel-content.donow-presentation-mode');
  if (donowPanel && typeof window.toggleDoNowPresentationMode === 'function') {
    try {
      window.toggleDoNowPresentationMode(false);
    } catch {}
  }

  if (document.getElementById('exam-projector-modal') && typeof window.closeExamCardProjector === 'function') {
    try {
      window.closeExamCardProjector();
    } catch {}
  }

  if (document.getElementById('arena-projector-portal')) {
    const cid = getActiveConsolidateLessonId();
    if (typeof window.closeTeacherPlenaryProjector === 'function' && cid) {
      try {
        window.closeTeacherPlenaryProjector(cid);
      } catch {}
    }
    document.getElementById('arena-projector-portal')?.remove();
  }
}

export function openVocabProjectorBoard() {
  if (typeof document === 'undefined') return;
  const vocab = getLessonVocabList();
  if (vocab.length === 0) return;

  ensureTeachFlowStyles();

  const existing = document.getElementById('hh-vocab-board-dialog');
  if (existing) {
    try {
      if (existing.open) existing.close();
    } catch {}
    existing.remove();
  }

  const meta = getActiveLessonMeta();
  const lessonTitle = stripTags(meta.lessonTitle || 'Key Words');

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-vocab-board-dialog';
  dialog.className = 'hh-vocab-board-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-vocab-board-heading');
  dialog.style.setProperty('--vb-zoom', '1');

  const cardsHtml = vocab
    .map(
      (v, idx) => `
      <article class="hh-vb-card" data-vb-card="${idx}" tabindex="0" title="Click to toggle definition">
        <div class="hh-vb-term-row">
          <span class="hh-vb-term">${escHtml(v.term)}</span>
          ${v.phonetic ? `<span class="hh-vb-phonetic">${escHtml(v.phonetic)}</span>` : ''}
        </div>
        <div class="hh-vb-def">${escHtml(v.definition)}</div>
        <div class="hh-vb-tap-cue"><i class="fa-regular fa-eye" aria-hidden="true"></i><span>Click card to reveal definition</span></div>
      </article>`,
    )
    .join('');

  dialog.innerHTML = `
    <div class="hh-vb-topbar">
      <div class="hh-vb-title-wrap">
        <span class="hh-vb-badge">Key Words (${vocab.length})</span>
        <h1 id="hh-vocab-board-heading" class="hh-vb-title">${escHtml(lessonTitle)}</h1>
      </div>
      <div class="hh-vb-controls">
        <button type="button" class="hh-vb-btn" data-vb-toggle-defs="1">
          <i class="fa-regular fa-eye-slash" aria-hidden="true"></i>
          <span>Hide Definitions</span>
        </button>
        <button type="button" class="hh-vb-btn" data-vb-zoom="-0.1" title="Decrease text size">A&minus;</button>
        <button type="button" class="hh-vb-btn" data-vb-zoom="0.1" title="Increase text size">A+</button>
        <button type="button" class="hh-vb-btn hh-vb-btn--exit" data-vb-close="1" autofocus title="Close board (Esc)">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          <span>Exit</span>
        </button>
      </div>
    </div>
    <div class="hh-vb-stage">
      <div class="hh-vb-hint-strip">
        <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true" style="color:#b45309;margin-right:6px;"></i>Pre-teach key terms before reading &bull; click any card to hide or reveal its definition</span>
      </div>
      <div class="hh-vb-grid">${cardsHtml}</div>
    </div>
  `;

  document.body.appendChild(dialog);
  dialog.showModal();

  let zoom = 1;
  const toggleBtn = dialog.querySelector('[data-vb-toggle-defs]');

  const syncToggleLabel = () => {
    const cards = Array.from(dialog.querySelectorAll('[data-vb-card]'));
    const allHidden = cards.length > 0 && cards.every((c) => c.classList.contains('is-hidden-def'));
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-active', allHidden);
      const lbl = toggleBtn.querySelector('span');
      const ico = toggleBtn.querySelector('i');
      if (lbl) lbl.textContent = allHidden ? 'Reveal All' : 'Hide Definitions';
      if (ico) ico.className = allHidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
    }
  };

  dialog.querySelectorAll('[data-vb-card]').forEach((card) => {
    const flip = () => {
      card.classList.toggle('is-hidden-def');
      syncToggleLabel();
    };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });
  });

  toggleBtn?.addEventListener('click', () => {
    const cards = Array.from(dialog.querySelectorAll('[data-vb-card]'));
    const shouldHide = cards.some((c) => !c.classList.contains('is-hidden-def'));
    cards.forEach((c) => c.classList.toggle('is-hidden-def', shouldHide));
    syncToggleLabel();
  });

  dialog.querySelectorAll('[data-vb-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-vb-zoom')) || 0;
      zoom = Math.max(0.85, Math.min(1.45, Math.round((zoom + delta) * 10) / 10));
      dialog.style.setProperty('--vb-zoom', String(zoom));
    });
  });

  dialog.querySelector('[data-vb-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    dialog.remove();
  });

  mountTeachFlowBar(dialog, 'vocab');
}

export function mountTeachFlowBar(hostEl, activeKey, { inset = false } = {}) {
  if (!hostEl || typeof document === 'undefined') return;
  const active = isStaffActive() || Boolean(window.__HH_TEACH_FLOW_ACTIVE__);
  hostEl.querySelectorAll('.hh-tf-bar').forEach((el) => el.remove());
  if (!active) return;

  const steps = getAvailableTeachFlowSteps();
  if (steps.length < 2) return;

  ensureTeachFlowStyles();

  const activeIdx = steps.findIndex((s) => s.key === activeKey);
  const prevStep = activeIdx > 0 ? steps[activeIdx - 1] : null;
  const nextStep = activeIdx >= 0 && activeIdx < steps.length - 1 ? steps[activeIdx + 1] : null;

  const bar = document.createElement('nav');
  bar.className = `hh-tf-bar${inset ? ' hh-tf-bar--inset' : ''} no-print`;
  bar.setAttribute('aria-label', 'Teach Lesson step navigation');

  const stepsHtml = steps
    .map((step, i) => {
      const isCur = step.key === activeKey;
      return `${i > 0 ? '<span class="hh-tf-sep" aria-hidden="true">&rsaquo;</span>' : ''}
        <button type="button" class="hh-tf-step-btn${isCur ? ' is-active' : ''}" data-tf-jump="${escHtml(step.key)}"${isCur ? ' aria-current="step"' : ''}>
          <i class="${step.icon}" aria-hidden="true"></i>
          <span>${i + 1}. ${escHtml(step.label)}</span>
        </button>`;
    })
    .join('');

  bar.innerHTML = `
    <div class="hh-tf-left">
      <span class="hh-tf-kicker"><i class="fa-solid fa-chalkboard" aria-hidden="true"></i><span>Teach Flow</span></span>
      <div class="hh-tf-steps">${stepsHtml}</div>
    </div>
    <div class="hh-tf-right">
      ${
        prevStep
          ? `<button type="button" class="hh-tf-nav-btn" data-tf-jump="${escHtml(prevStep.key)}">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>${escHtml(prevStep.label)}</span>
            </button>`
          : ''
      }
      ${
        nextStep
          ? `<button type="button" class="hh-tf-nav-btn hh-tf-nav-btn--next" data-tf-jump="${escHtml(nextStep.key)}">
              <span>Next: ${escHtml(nextStep.label)}</span>
              <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>`
          : `<button type="button" class="hh-tf-nav-btn hh-tf-nav-btn--next" data-tf-finish="1">
              <i class="fa-solid fa-check" aria-hidden="true"></i>
              <span>Finish Lesson</span>
            </button>`
      }
    </div>
  `;

  bar.addEventListener('click', (e) => {
    const finishBtn = e.target.closest('[data-tf-finish]');
    if (finishBtn) {
      e.stopPropagation();
      window.__HH_TEACH_FLOW_ACTIVE__ = false;
      closeAllTeachProjectors();
      return;
    }
    const jumpBtn = e.target.closest('[data-tf-jump]');
    if (!jumpBtn) return;
    e.stopPropagation();
    const targetKey = jumpBtn.getAttribute('data-tf-jump');
    if (targetKey && targetKey !== activeKey) {
      openTeachFlowStep(targetKey);
    }
  });

  hostEl.appendChild(bar);
}

export async function openTeachFlowStep(stepKey) {
  if (typeof document === 'undefined') return false;
  window.__HH_TEACH_FLOW_ACTIVE__ = true;
  closeAllTeachProjectors();

  const scope = document.getElementById('lesson-content-area') || document;

  if (stepKey === 'donow') {
    const donowTabBtn = document.querySelector('[data-action="switch-launchpad-tab"][data-tab="donow"]');
    const donowPanelWrap = document.querySelector('.launchpad-panel[data-panel="donow"]');
    if (donowTabBtn && (!donowPanelWrap || getComputedStyle(donowPanelWrap).display === 'none')) {
      donowTabBtn.click();
      await new Promise((r) => setTimeout(r, 40));
    }
    if (typeof window.toggleDoNowPresentationMode === 'function') {
      window.toggleDoNowPresentationMode(true);
      const panel = document.querySelector('.donow-panel-content.donow-presentation-mode');
      if (panel) mountTeachFlowBar(panel, 'donow');
      return true;
    }
    return false;
  }

  if (stepKey === 'vocab') {
    openVocabProjectorBoard();
    return Boolean(document.getElementById('hh-vocab-board-dialog'));
  }

  if (stepKey === 'questions') {
    if (typeof window.openStageQuestionsBoard === 'function') {
      await window.openStageQuestionsBoard();
      const dlg = document.getElementById('hh-sq-board-dialog');
      if (dlg) mountTeachFlowBar(dlg, 'questions');
      return Boolean(dlg);
    }
    return false;
  }

  if (stepKey === 'activity') {
    const tlabCard = scope.querySelector('.ks3-tlab-card');
    if (tlabCard && typeof window.openKs3ThinkingLabProjector === 'function') {
      window.openKs3ThinkingLabProjector(tlabCard);
      const dlg = document.getElementById('hh-ks3-tlab-projector-dialog');
      if (dlg) mountTeachFlowBar(dlg, 'activity');
      return Boolean(dlg);
    }
    const firstExamId = getPrimaryExamProjectorId();
    if (firstExamId && typeof window.openExamCardProjector === 'function') {
      window.openExamCardProjector(firstExamId);
      const modal = document.getElementById('exam-projector-modal');
      if (modal) mountTeachFlowBar(modal, 'activity', { inset: true });
      return Boolean(modal);
    }
    return false;
  }

  if (stepKey === 'plenary') {
    const cid = getActiveConsolidateLessonId();
    if (cid && typeof window.openTeacherPlenaryProjector === 'function') {
      window.openTeacherPlenaryProjector(cid);
      const inner = document.querySelector('#arena-projector-portal > div');
      if (inner) mountTeachFlowBar(inner, 'plenary', { inset: true });
      return Boolean(inner);
    }
    return false;
  }

  return false;
}

export function startTeachLessonFlow() {
  const steps = getAvailableTeachFlowSteps();
  if (steps.length === 0) return false;
  return openTeachFlowStep(steps[0].key);
}

if (typeof window !== 'undefined') {
  window.startTeachLessonFlow = startTeachLessonFlow;
  window.openTeachFlowStep = openTeachFlowStep;
  window.mountTeachFlowBar = mountTeachFlowBar;
  window.openVocabProjectorBoard = openVocabProjectorBoard;
  window.getAvailableTeachFlowSteps = getAvailableTeachFlowSteps;
}
