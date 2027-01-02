/**
 * src/unit_era_atlas_modal.js
 *
 * Shared multi-era Historical Atlas <dialog> viewer for all units with `eraAtlases`
 * registered in `UNIT_RESOURCES_CATALOG`.
 * Uses aspect-locked ResizeObserver Fit (1x) sizing, 1.5x / 2x zoom with drag-to-pan,
 * top era tabs + Prev/Next Era stepper, Safari light-dismiss fallback, and 'M' shortcut.
 */

import { getUnitCatalogEntrySync, ensureUnitRuntimeSlice } from './data/unit_runtime_loader.js';
import { getAssetUrl } from './engine/assets.js';

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escAttr(str) {
  return escHtml(str).replace(/"/g, '&quot;');
}

function formatEraTabLabel(era, idx) {
  const raw = String((era && (era.label || era.title)) || `Map ${idx + 1}`).trim();
  const stripped = raw.replace(/^(?:Era\s*Atlas|Map)\s*\d+\s*[:\-–—]\s*/i, '').trim();
  const clean = stripped || raw;
  return {
    numLabel: (era && era.tabBadge) || `Era ${idx + 1}`,
    shortLabel: clean.length > 42 ? `${clean.slice(0, 40).trim()}…` : clean,
    fullLabel: raw,
  };
}

export function resolveInitialEraIndex(unitId, eras, opts = {}) {
  if (!Array.isArray(eras) || eras.length === 0) return 0;

  const lessonIndex = Number(opts.lessonIndex);
  if (Number.isFinite(lessonIndex) && lessonIndex >= 0) {
    const exactIdx = eras.findIndex((e) => e && e.lessonIndex === lessonIndex);
    if (exactIdx >= 0) return exactIdx;

    const rangeIdx = eras.findIndex(
      (e) =>
        e &&
        Array.isArray(e.lessonRange) &&
        e.lessonRange.length >= 2 &&
        lessonIndex >= Number(e.lessonRange[0]) &&
        lessonIndex <= Number(e.lessonRange[1]),
    );
    if (rangeIdx >= 0) return rangeIdx;
  }

  const lessonTitle = String(opts.lessonTitle || '').trim();
  const ktMatch = lessonTitle.match(/\b(?:KT|Part|Era|Section)\s*(\d+)/i);
  if (ktMatch) {
    const ktNum = parseInt(ktMatch[1], 10);
    if (Number.isFinite(ktNum) && ktNum >= 1) {
      const idIdx = eras.findIndex((e) => {
        const nums = String((e && e.id) || '').match(/\d+/g);
        return Array.isArray(nums) && nums.some((n) => parseInt(n, 10) === ktNum);
      });
      if (idIdx >= 0) return idIdx;
      return Math.max(0, Math.min(eras.length - 1, ktNum - 1));
    }
  }

  const totalLessons =
    Number(opts.totalLessons) ||
    (typeof window !== 'undefined' && Array.isArray(window.currentUnitLessons)
      ? window.currentUnitLessons.length
      : 0) ||
    12;

  if (Number.isFinite(lessonIndex) && lessonIndex >= 0 && totalLessons > 0) {
    const bucket = Math.floor((lessonIndex / totalLessons) * eras.length);
    return Math.max(0, Math.min(eras.length - 1, bucket));
  }

  return 0;
}

export function closeUnitEraAtlasModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('unit-era-atlas-modal');
  if (!modal) return;
  try {
    if (typeof modal.close === 'function' && modal.open) {
      modal.close();
    } else {
      modal.remove();
    }
  } catch (_) {
    modal.remove();
  }
}

export async function openUnitEraAtlasModal(unitId, opts = {}) {
  if (typeof document === 'undefined' || !unitId) return;
  let entry = getUnitCatalogEntrySync(unitId);
  if (!entry) {
    await ensureUnitRuntimeSlice(unitId);
    entry = getUnitCatalogEntrySync(unitId);
  }
  const eras = entry && Array.isArray(entry.eraAtlases) ? entry.eraAtlases : [];
  if (eras.length === 0) return;

  const existing = document.getElementById('unit-era-atlas-modal');
  if (existing) {
    try {
      if (typeof existing.close === 'function' && existing.open) existing.close();
    } catch (_) {}
    existing.remove();
  }

  if (window._activeUnitEraAtlasKeyHandler) {
    document.removeEventListener('keydown', window._activeUnitEraAtlasKeyHandler);
    window._activeUnitEraAtlasKeyHandler = null;
  }

  let activeIdx =
    typeof opts.eraIndex === 'number' && opts.eraIndex >= 0 && opts.eraIndex < eras.length
      ? opts.eraIndex
      : resolveInitialEraIndex(unitId, eras, opts);
  let currentZoom = 1;
  let stageResizeObserver = null;
  let recalcRafId = 0;
  let lastCanvasW = 0;
  let lastCanvasH = 0;
  const isTouchViewport =
    typeof window !== 'undefined' &&
    ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 768);

  const modal = document.createElement('dialog');
  modal.id = 'unit-era-atlas-modal';
  modal.className = 'era-atlas-dialog no-print';
  modal.setAttribute('closedby', 'any');
  modal.setAttribute('aria-labelledby', 'era-atlas-dialog-title');

  const unitTitle = entry.unitTitle || 'Historical Era Atlas';
  const specSubtitle = entry.specSubtitle || '';

  modal.innerHTML = `
    <div class="era-atlas-shell">
      <div class="era-atlas-header">
        <div class="era-atlas-title-wrap">
          <div class="era-atlas-title-row">
            <h1 id="era-atlas-dialog-title" class="era-atlas-dialog-title">${escHtml(unitTitle)}</h1>
            ${specSubtitle ? `<span class="era-atlas-spec-pill">${escHtml(specSubtitle)}</span>` : ''}
          </div>
          <div id="era-atlas-era-subtitle" class="era-atlas-subtitle"></div>
        </div>

        <div class="era-atlas-header-controls">
          <div class="era-atlas-zoom-group" role="group" aria-label="Atlas Zoom Controls">
            <button type="button" class="era-atlas-zoom-btn is-active" data-zoom="1" title="Fit Map to Screen (0)">Fit</button>
            <button type="button" class="era-atlas-zoom-btn" data-zoom="1.5" title="Zoom 1.5x">1.5&times;</button>
            <button type="button" class="era-atlas-zoom-btn" data-zoom="2" title="Zoom 2x">2&times;</button>
          </div>
        </div>

        <button type="button" id="era-atlas-close-btn" class="era-atlas-close-btn" aria-label="Close Era Atlas" title="Close Era Atlas (Esc)" autofocus>
          <span class="wb-close-esc-lbl">Esc</span>
          <span class="wb-close-x" aria-hidden="true">&times;</span>
        </button>
      </div>

      <div class="era-atlas-pill-bar" id="era-atlas-pill-bar" role="tablist" aria-label="Course Eras">
        ${eras
          .map((era, idx) => {
            const tab = formatEraTabLabel(era, idx);
            const isAct = idx === activeIdx;
            return `
              <button type="button" role="tab" aria-selected="${isAct ? 'true' : 'false'}" class="era-atlas-pill${isAct ? ' is-active' : ''}" data-era-idx="${idx}" title="${escAttr(tab.fullLabel)}">
                <span class="era-atlas-pill-num">${escHtml(tab.numLabel)}</span>
                <span class="era-atlas-pill-lbl">${escHtml(tab.shortLabel)}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="era-atlas-canvas" id="era-atlas-canvas">
        <div class="era-atlas-stage" id="era-atlas-stage">
          <img id="era-atlas-img" src="" alt="" class="archival-image era-atlas-img" draggable="false" />
        </div>
      </div>

      <div class="era-atlas-footer">
        <div class="era-atlas-footer-meta">
          <div id="era-atlas-footer-label" class="era-atlas-footer-label"></div>
          <div id="era-atlas-footer-desc" class="era-atlas-footer-desc"></div>
        </div>
        <div class="era-atlas-footer-stepper">
          <button type="button" id="era-atlas-prev-btn" class="era-atlas-step-btn" title="Previous Era (Left Arrow)">
            <span aria-hidden="true">&larr;</span> <span>Prev Era</span>
          </button>
          <span id="era-atlas-step-counter" class="era-atlas-step-counter"></span>
          <button type="button" id="era-atlas-next-btn" class="era-atlas-step-btn era-atlas-step-next" title="Next Era (Right Arrow)">
            <span>Next Era</span> <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const canvasEl = modal.querySelector('#era-atlas-canvas');
  const stageEl = modal.querySelector('#era-atlas-stage');
  const imgEl = modal.querySelector('#era-atlas-img');
  const subtitleEl = modal.querySelector('#era-atlas-era-subtitle');
  const footerLabelEl = modal.querySelector('#era-atlas-footer-label');
  const footerDescEl = modal.querySelector('#era-atlas-footer-desc');
  const stepCounterEl = modal.querySelector('#era-atlas-step-counter');
  const pillBtns = modal.querySelectorAll('.era-atlas-pill');
  const zoomBtns = modal.querySelectorAll('.era-atlas-zoom-btn');
  const prevBtn = modal.querySelector('#era-atlas-prev-btn');
  const nextBtn = modal.querySelector('#era-atlas-next-btn');
  const closeBtn = modal.querySelector('#era-atlas-close-btn');

  const isStageOverflowing = () =>
    Boolean(
      canvasEl &&
        stageEl &&
        (stageEl.offsetWidth > canvasEl.clientWidth + 2 ||
          stageEl.offsetHeight > canvasEl.clientHeight + 2),
    );

  const recalcStageSize = (force = false) => {
    if (!canvasEl || !stageEl || !imgEl || !modal.isConnected) return;
    const cw = canvasEl.clientWidth;
    const ch = canvasEl.clientHeight;
    if (
      !force &&
      isTouchViewport &&
      lastCanvasW > 0 &&
      Math.abs(cw - lastCanvasW) < 4 &&
      Math.abs(ch - lastCanvasH) < 90
    ) {
      return;
    }
    lastCanvasW = cw;
    lastCanvasH = ch;
    const cs = window.getComputedStyle(canvasEl);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(180, cw - padX);
    const availH = Math.max(140, ch - padY);
    const natW = imgEl.naturalWidth || 1400;
    const natH = imgEl.naturalHeight || 840;
    const scale = Math.min(availW / natW, availH / natH);
    const fitW = Math.max(120, Math.floor(natW * scale));
    const fitH = Math.max(120, Math.floor(natH * scale));
    stageEl.style.width = `${Math.round(fitW * currentZoom)}px`;
    stageEl.style.height = `${Math.round(fitH * currentZoom)}px`;
    const overflowing = currentZoom > 1 || isStageOverflowing();
    canvasEl.classList.toggle('is-zoomed', overflowing);
    canvasEl.style.cursor = overflowing ? 'grab' : 'default';
  };

  const scheduleRecalcStageSize = (force = false) => {
    if (recalcRafId) cancelAnimationFrame(recalcRafId);
    recalcRafId = requestAnimationFrame(() => {
      recalcRafId = 0;
      recalcStageSize(force);
    });
  };

  const applyZoom = (zoomVal) => {
    currentZoom = zoomVal;
    zoomBtns.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.zoom) === zoomVal);
    });
    recalcStageSize(true);
    if (zoomVal === 1 && canvasEl) {
      canvasEl.scrollTo({ left: 0, top: 0, behavior: isTouchViewport ? 'auto' : 'smooth' });
    }
  };

  const renderEra = (nextIdx) => {
    activeIdx = ((nextIdx % eras.length) + eras.length) % eras.length;
    const era = eras[activeIdx];
    const resolvedSrc = getAssetUrl(era.svgUrl || '');
    const eraLabel = era.label || era.title || '';
    const eraDesc = era.desc || era.subtitle || '';
    if (imgEl) {
      imgEl.src = resolvedSrc;
      imgEl.alt = eraLabel || unitTitle;
    }
    if (subtitleEl) subtitleEl.textContent = eraLabel;
    if (footerLabelEl) footerLabelEl.textContent = eraLabel;
    if (footerDescEl) footerDescEl.textContent = eraDesc;
    if (stepCounterEl) stepCounterEl.textContent = `${activeIdx + 1} / ${eras.length}`;

    pillBtns.forEach((btn, idx) => {
      const isAct = idx === activeIdx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      if (isAct && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    if (canvasEl) {
      canvasEl.scrollTo({ left: 0, top: 0 });
    }
    scheduleRecalcStageSize(true);
  };

  if (imgEl) {
    imgEl.addEventListener('load', () => scheduleRecalcStageSize(true));
  }
  if (typeof ResizeObserver !== 'undefined' && canvasEl) {
    stageResizeObserver = new ResizeObserver(() => scheduleRecalcStageSize(false));
    stageResizeObserver.observe(canvasEl);
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderEra(Number(btn.dataset.eraIdx)));
  });
  zoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyZoom(Number(btn.dataset.zoom)));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => renderEra(activeIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderEra(activeIdx + 1));
  if (closeBtn) closeBtn.addEventListener('click', closeUnitEraAtlasModal);

  if (canvasEl) {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let scrollStartLeft = 0;
    let scrollStartTop = 0;

    canvasEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !isStageOverflowing()) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      scrollStartLeft = canvasEl.scrollLeft;
      scrollStartTop = canvasEl.scrollTop;
      canvasEl.style.cursor = 'grabbing';
      canvasEl.setPointerCapture?.(e.pointerId);
    });
    canvasEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      canvasEl.scrollLeft = scrollStartLeft - (e.clientX - startX);
      canvasEl.scrollTop = scrollStartTop - (e.clientY - startY);
    });
    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      canvasEl.style.cursor = isStageOverflowing() ? 'grab' : 'default';
    };
    canvasEl.addEventListener('pointerup', endDrag);
    canvasEl.addEventListener('pointercancel', endDrag);
  }

  modal.addEventListener('close', () => {
    if (recalcRafId) {
      cancelAnimationFrame(recalcRafId);
      recalcRafId = 0;
    }
    if (window._activeUnitEraAtlasKeyHandler) {
      document.removeEventListener('keydown', window._activeUnitEraAtlasKeyHandler);
      window._activeUnitEraAtlasKeyHandler = null;
    }
    if (stageResizeObserver) {
      stageResizeObserver.disconnect();
      stageResizeObserver = null;
    }
    if (imgEl) {
      imgEl.removeAttribute('src');
    }
    modal.remove();
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = modal.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) closeUnitEraAtlasModal();
      pressedOutside = false;
    });
  }

  window._activeUnitEraAtlasKeyHandler = (e) => {
    if (!modal.isConnected || !modal.open) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderEra(activeIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderEra(activeIdx + 1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      applyZoom(currentZoom === 1 ? 1.5 : 2);
    } else if (e.key === '-') {
      e.preventDefault();
      applyZoom(currentZoom === 2 ? 1.5 : 1);
    } else if (e.key === '0') {
      e.preventDefault();
      applyZoom(1);
    }
  };
  document.addEventListener('keydown', window._activeUnitEraAtlasKeyHandler);

  renderEra(activeIdx);
  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', 'open');
  }
  scheduleRecalcStageSize(true);
}

export function initUnitEraAtlasHotkeys() {
  if (typeof window === 'undefined' || window._unitEraAtlasHotkeysAttached) return;
  window._unitEraAtlasHotkeysAttached = true;

  const BESPOKE_UNITS = new Set([
    'cme_new',
    'gcse_middle_east_1945_1995',
    'first_british_empire',
    'american_west',
    'crime_punishment',
  ]);

  window.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)
    ) {
      return;
    }
    if (e.key !== 'm' && e.key !== 'M') return;

    const existing = document.getElementById('unit-era-atlas-modal');
    if (existing && existing.open) {
      e.preventDefault();
      closeUnitEraAtlasModal();
      return;
    }

    const uid = window.currentUnitId;
    if (!uid) return;
    if (BESPOKE_UNITS.has(uid)) {
      // If bespoke module already registered its own hotkey listener, let it handle 'M'
      if (
        (uid === 'first_british_empire' && window._fbeAtlasHotkeysAttached) ||
        (uid === 'american_west' && window._awAtlasHotkeysAttached) ||
        (uid === 'crime_punishment' && window.__cpBritainAtlasHotkeysBound) ||
        ((uid === 'cme_new' || uid === 'gcse_middle_east_1945_1995') && window._cmeHotkeysAttached)
      ) {
        return;
      }
      e.preventDefault();
      if (uid === 'first_british_empire' && typeof window.openFbeEmpireAtlasModal === 'function') {
        window.openFbeEmpireAtlasModal();
      } else if (uid === 'american_west' && typeof window.openAwFrontierAtlasModal === 'function') {
        window.openAwFrontierAtlasModal();
      } else if (uid === 'crime_punishment' && typeof window.openCpBritainAtlasModal === 'function') {
        window.openCpBritainAtlasModal();
      } else if (
        (uid === 'cme_new' || uid === 'gcse_middle_east_1945_1995') &&
        typeof window.openCmeTheaterMapModal === 'function'
      ) {
        window.openCmeTheaterMapModal();
      }
      return;
    }
    const entry = getUnitCatalogEntrySync(uid);
    if (!entry || !Array.isArray(entry.eraAtlases) || entry.eraAtlases.length === 0) return;

    e.preventDefault();
    const idx =
      typeof window.currentLessonIndex === 'number' && Number.isFinite(window.currentLessonIndex)
        ? window.currentLessonIndex
        : 0;
    const lessons = Array.isArray(window.currentUnitLessons) ? window.currentUnitLessons : [];
    const curLesson = lessons[idx];
    openUnitEraAtlasModal(uid, {
      lessonIndex: idx,
      lessonTitle: (curLesson && curLesson.title) || '',
      totalLessons: lessons.length,
    });
  });
}

if (typeof window !== 'undefined') {
  window.openUnitEraAtlasModal = openUnitEraAtlasModal;
  window.closeUnitEraAtlasModal = closeUnitEraAtlasModal;
}
