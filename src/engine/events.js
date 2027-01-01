/**
 * Global Event Delegation Controller
 * Intercepts clicks and routes them to appropriate handlers using data attributes.
 */
import { appStore } from './store.js';
import { readAloudText, setSpeechRate, cancelSpeech, toggleVoiceGender } from './speech.js';
import { formatInteractiveTimestamps } from './video_utils.js';
import { openSourceTour } from './source_tour_engine.js';
import { openExtensionSheet, printExtensionSheet } from '../extension_registry.js';
import { ensureUnitLoaded } from '../storage.js';

export function initEventDelegation() {
  // Graceful recovery when a Cloudflare Pages deploy rotates lazy Vite chunk hashes
  // while a browser tab is still open (prevents silent dead clicks on Research Lab buttons).
  const handleLazyChunkError = (err, labName, triggerEl) => {
    console.error(`Failed to load ${labName}:`, err);
    const msg = String(err?.message || err || '');
    const isChunkErr =
      /dynamically imported module|importing a module script|unable to preload|chunkloaderror|loading chunk|failed to fetch|mime type/i.test(
        msg,
      );
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isChunkErr && !isOffline) {
      try {
        const lastReload = Number(sessionStorage.getItem('hh_preload_reload_ts') || 0);
        if (Date.now() - lastReload > 15000) {
          sessionStorage.setItem('hh_preload_reload_ts', String(Date.now()));
          window.location.reload();
          return;
        }
      } catch (_) {}
    }
    if (triggerEl && triggerEl.isConnected) {
      const prevHtml = triggerEl.dataset.hhPrevHtml || triggerEl.innerHTML;
      triggerEl.dataset.hhPrevHtml = prevHtml;
      triggerEl.textContent = isOffline ? 'Reconnect to open' : 'Site updated — refresh page';
      setTimeout(() => {
        if (triggerEl.isConnected && triggerEl.dataset.hhPrevHtml) {
          triggerEl.innerHTML = triggerEl.dataset.hhPrevHtml;
          delete triggerEl.dataset.hhPrevHtml;
        }
      }, 3500);
    }
  };

  // Vocabulary Matching Game State
  let selectedTermIdx = null;
  let selectedTermEl = null;
  let selectedDefIdx = null;
  let selectedDefEl = null;

  const resetVocabSelection = () => {
    if (selectedTermEl && !selectedTermEl.disabled) {
      selectedTermEl.style.borderColor = '#cbd5e1';
      selectedTermEl.style.background = '';
      selectedTermEl.style.boxShadow = '';
    }
    if (selectedDefEl && !selectedDefEl.disabled) {
      selectedDefEl.style.borderColor = '#cbd5e1';
      selectedDefEl.style.background = '';
      selectedDefEl.style.boxShadow = '';
    }
    selectedTermIdx = null;
    selectedTermEl = null;
    selectedDefIdx = null;
    selectedDefEl = null;
  };
  window.resetVocabSelection = resetVocabSelection;

  // Intent-based unit JSON prefetching (120ms hover/focus delay, low priority, respects Data Saver)
  const prefetchedUnits = new Set();
  let prefetchTimer = null;
  let prefetchTargetUnit = null;

  const scheduleUnitPrefetch = (el) => {
    if (!el || !el.closest) return;
    if (typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData) {
      return;
    }
    const card = el.closest('[data-action="launch-subapp"][data-unit], .module-card[data-unit]');
    if (!card) return;
    const unitId = (card.getAttribute('data-unit') || '').trim();
    if (!unitId || prefetchedUnits.has(unitId)) return;
    if (prefetchTimer && prefetchTargetUnit === unitId) return;
    if (prefetchTimer) clearTimeout(prefetchTimer);
    prefetchTargetUnit = unitId;
    prefetchTimer = setTimeout(() => {
      prefetchTimer = null;
      prefetchTargetUnit = null;
      if (prefetchedUnits.has(unitId)) return;
      prefetchedUnits.add(unitId);
      ensureUnitLoaded(unitId, { priority: 'low' }).catch(() => {
        prefetchedUnits.delete(unitId);
      });
    }, 120);
  };

  document.body.addEventListener('pointerenter', (e) => scheduleUnitPrefetch(e.target), true);
  document.body.addEventListener(
    'pointerleave',
    (e) => {
      if (
        prefetchTimer &&
        e.target &&
        e.target.closest &&
        e.target.closest('[data-action="launch-subapp"][data-unit], .module-card[data-unit]')
      ) {
        clearTimeout(prefetchTimer);
        prefetchTimer = null;
        prefetchTargetUnit = null;
      }
    },
    true,
  );
  document.body.addEventListener('focusin', (e) => scheduleUnitPrefetch(e.target));

  // Digital Cloze Challenge Handler
  document.body.addEventListener('change', (e) => {
    const select = e.target.closest('.cloze-blank-select');
    if (!select) return;

    const answer = (select.dataset.answer || '').trim();
    const value = (select.value || '').trim();

    if (!value) {
      select.style.borderColor = '#cbd5e1';
      select.style.backgroundColor = '#ffffff';
      select.style.color = '#1e293b';
      return;
    }

    if (value.toLowerCase() === answer.toLowerCase()) {
      select.style.borderColor = '#10b981';
      select.style.backgroundColor = '#ecfdf5';
      select.style.color = '#047857';
      select.style.fontWeight = 'bold';
      select.disabled = true;

      const container = select.closest('#vocab-cloze-challenge');
      if (container) {
        const allSelects = Array.from(container.querySelectorAll('.cloze-blank-select'));
        const allCorrect = allSelects.every(
          (s) =>
            s.disabled &&
            (s.value || '').trim().toLowerCase() === (s.dataset.answer || '').trim().toLowerCase(),
        );
        if (allCorrect) {
          const successEl = container.querySelector('#cloze-success');
          if (successEl) successEl.style.display = 'block';
        }
      }
    } else {
      select.style.borderColor = '#ef4444';
      select.style.backgroundColor = '#fef2f2';
      select.style.color = '#b91c1c';
      setTimeout(() => {
        if (!select.disabled) {
          select.value = '';
          select.style.borderColor = '#cbd5e1';
          select.style.backgroundColor = '#ffffff';
          select.style.color = '#1e293b';
        }
      }, 750);
    }
  });

  document.body.addEventListener('click', (e) => {
    // Two-Sided Argument & Task 4: Click-to-Insert Analytical Connectives
    const connectiveChip = e.target.closest('.connective-chip');
    if (connectiveChip) {
      e.preventDefault();
      const textToInsert = connectiveChip.getAttribute('data-connective');
      const modalTextarea = document.getElementById('t4-modal-textarea');
      const isModalOpen = modalTextarea && modalTextarea.offsetParent !== null;
      let textarea = isModalOpen ? modalTextarea : null;
      if (!textarea) {
        const container =
          connectiveChip.closest('.two-sided-argument-interactive') ||
          connectiveChip.closest('.source-utility-interactive') ||
          connectiveChip.closest('.historical-interpretations-interactive') ||
          connectiveChip.closest('.task-box');
        textarea = container ? container.querySelector('textarea.interactive-textarea') : null;
      }
      if (textarea && textToInsert) {
        const start = textarea.selectionStart ?? textarea.value.length;
        const end = textarea.selectionEnd ?? textarea.value.length;
        const val = textarea.value;
        const before = val.substring(0, start);
        const after = val.substring(end);
        const spacerBefore =
          before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n') ? ' ' : '';
        const spacerAfter = ' ';
        textarea.value = before + spacerBefore + textToInsert + spacerAfter + after;
        const newPos =
          before.length + spacerBefore.length + textToInsert.length + spacerAfter.length;
        textarea.selectionStart = textarea.selectionEnd = newPos;
        textarea.focus();
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        connectiveChip.style.transform = 'scale(0.92)';
        connectiveChip.style.borderColor = '#b45309';
        connectiveChip.style.backgroundColor = '#fef3c7';
        setTimeout(() => {
          connectiveChip.style.transform = '';
          connectiveChip.style.borderColor = '#fde68a';
          connectiveChip.style.backgroundColor = '#ffffff';
        }, 180);
      }
      return;
    }

    // 1. Vocabulary Matching Game Handlers
    const termBtn = e.target.closest('.match-term-btn');
    const defBtn = e.target.closest('.match-def-btn');

    if (termBtn && !termBtn.disabled) {
      // If a definition was already selected, check if they match!
      if (selectedDefIdx !== null && selectedDefEl) {
        if (termBtn.dataset.idx === selectedDefIdx) {
          // Match found!
          termBtn.style.background = '#10b981';
          termBtn.style.color = '#fff';
          termBtn.style.borderColor = '#059669';
          termBtn.disabled = true;
          termBtn.style.cursor = 'default';
          termBtn.style.boxShadow = 'none';

          selectedDefEl.style.background = '#10b981';
          selectedDefEl.style.color = '#fff';
          selectedDefEl.style.borderColor = '#059669';
          selectedDefEl.disabled = true;
          selectedDefEl.style.cursor = 'default';
          selectedDefEl.style.boxShadow = 'none';

          resetVocabSelection();
          window.vocabMatchesFound = (window.vocabMatchesFound || 0) + 1;

          const container = termBtn.closest('#vocab-match-game');
          const totalTerms = container
            ? container.querySelectorAll('.match-term-btn').length
            : document.querySelectorAll('.match-term-btn').length;
          if (window.vocabMatchesFound >= totalTerms) {
            const successMsg =
              (container && container.parentElement.querySelector('#unlock-success')) ||
              document.getElementById('unlock-success');
            if (successMsg) successMsg.style.display = 'block';

            const lockedSec = document.getElementById('locked-content');
            if (lockedSec) {
              lockedSec.style.opacity = '1';
              lockedSec.style.pointerEvents = 'auto';
              lockedSec.style.filter = 'none';
            }
          }
        } else {
          // Wrong match
          termBtn.style.borderColor = '#ef4444';
          termBtn.style.background = '#fef2f2';
          setTimeout(() => {
            if (!termBtn.disabled) {
              termBtn.style.borderColor = '#cbd5e1';
              termBtn.style.background = '';
            }
          }, 500);
        }
        return;
      }

      // No definition was selected: toggle or select this term
      if (selectedTermEl === termBtn) {
        resetVocabSelection();
        return;
      }

      resetVocabSelection();

      termBtn.style.borderColor = '#3b82f6';
      termBtn.style.background = '#eff6ff';
      termBtn.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.2)';
      selectedTermIdx = termBtn.dataset.idx;
      selectedTermEl = termBtn;
      return;
    }

    if (defBtn && !defBtn.disabled) {
      // If a term was already selected, check if they match!
      if (selectedTermIdx !== null && selectedTermEl) {
        if (defBtn.dataset.idx === selectedTermIdx) {
          // Match found!
          defBtn.style.background = '#10b981';
          defBtn.style.color = '#fff';
          defBtn.style.borderColor = '#059669';
          defBtn.disabled = true;
          defBtn.style.cursor = 'default';
          defBtn.style.boxShadow = 'none';

          selectedTermEl.style.background = '#10b981';
          selectedTermEl.style.color = '#fff';
          selectedTermEl.style.borderColor = '#059669';
          selectedTermEl.disabled = true;
          selectedTermEl.style.cursor = 'default';
          selectedTermEl.style.boxShadow = 'none';

          resetVocabSelection();
          window.vocabMatchesFound = (window.vocabMatchesFound || 0) + 1;

          const container = defBtn.closest('#vocab-match-game');
          const totalTerms = container
            ? container.querySelectorAll('.match-term-btn').length
            : document.querySelectorAll('.match-term-btn').length;
          if (window.vocabMatchesFound >= totalTerms) {
            const successMsg =
              (container && container.parentElement.querySelector('#unlock-success')) ||
              document.getElementById('unlock-success');
            if (successMsg) successMsg.style.display = 'block';

            const lockedSec = document.getElementById('locked-content');
            if (lockedSec) {
              lockedSec.style.opacity = '1';
              lockedSec.style.pointerEvents = 'auto';
              lockedSec.style.filter = 'none';
            }
          }
        } else {
          // Wrong match
          defBtn.style.borderColor = '#ef4444';
          defBtn.style.background = '#fef2f2';
          setTimeout(() => {
            if (!defBtn.disabled) {
              defBtn.style.borderColor = '#cbd5e1';
              defBtn.style.background = '';
            }
          }, 500);
        }
        return;
      }

      // No term was selected: toggle or select this definition
      if (selectedDefEl === defBtn) {
        resetVocabSelection();
        return;
      }

      resetVocabSelection();

      defBtn.style.borderColor = '#3b82f6';
      defBtn.style.background = '#eff6ff';
      defBtn.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.2)';
      selectedDefIdx = defBtn.dataset.idx;
      selectedDefEl = defBtn;
      return;
    }

    const target = e.target.closest('[data-action]');

    // Auto-detect zoomable images with cursor: zoom-in across the app
    if (!target) {
      const zoomImg =
        e.target.tagName === 'IMG'
          ? e.target
          : e.target
              .closest('[style*="cursor: zoom-in"], [style*="cursor:zoom-in"]')
              ?.querySelector('img') || e.target.closest('img');

      if (zoomImg) {
        const computedCursor = window.getComputedStyle(zoomImg).cursor;
        const inlineCursor = zoomImg.style.cursor;
        const parentCursor = zoomImg.parentElement
          ? window.getComputedStyle(zoomImg.parentElement).cursor
          : '';

        if (
          computedCursor === 'zoom-in' ||
          inlineCursor === 'zoom-in' ||
          parentCursor === 'zoom-in'
        ) {
          const imgSrc = zoomImg.dataset.src || zoomImg.getAttribute('src') || zoomImg.src;
          const defaultZoom =
            zoomImg.dataset.defaultZoom ||
            zoomImg.getAttribute('data-default-zoom') ||
            zoomImg.closest('[data-default-zoom]')?.getAttribute('data-default-zoom');
          const caption = String(
            zoomImg.dataset.caption ||
              zoomImg.getAttribute('data-caption') ||
              zoomImg.closest('[data-caption]')?.getAttribute('data-caption') ||
              zoomImg.getAttribute('alt') ||
              '',
          ).trim();
          if (imgSrc && window.openModal) {
            e.preventDefault();
            window.openModal(imgSrc, { defaultZoom, caption });
            return;
          }
        }
      }
      return;
    }

    const action = target.dataset.action;

    switch (action) {
      case 'switch-view':
        if (window.switchView) {
          window.switchView(target.dataset.view, target.dataset.unit);
        }
        break;

      case 'open-source-tour': {
        if (
          (target.classList.contains('lesson-hero') ||
            target.classList.contains('unit-home-hero')) &&
          e.target.closest(
            'button:not([data-action="open-source-tour"]), a, select, input, details, summary, .btn-banner-gallery, .hero-curricular-launchpad, .spec-anchor-btn',
          )
        ) {
          break;
        }
        const tourTarget = e.target.closest('[data-tour-id]') || target;
        const tourId = tourTarget?.dataset?.tourId;
        if (tourId) {
          openSourceTour(tourId);
        }
        break;
      }

      case 'open-funtley-lab': {
        const initialTab = target?.dataset?.tab || 'film';
        import('../interactive_labs/funtley_1784_lab.js')
          .then((mod) => mod.openFuntley1784Lab({ initialTab }))
          .catch((err) => handleLazyChunkError(err, 'Funtley 1784 Lab', target));
        break;
      }

      case 'open-catch-ai-case': {
        const caseTarget = e.target.closest('[data-case-id]') || target;
        const caseId = caseTarget?.dataset?.caseId || '';
        const unitId = caseTarget?.dataset?.unitId || window.currentUnitId || '';
        if (caseId || unitId) {
          import('../catch_the_ai_modal.js')
            .then((mod) => mod.openCatchTheAiCase(caseId, { unitId }))
            .catch((err) => handleLazyChunkError(err, 'Evidence Audit Research Lab', caseTarget));
        }
        break;
      }

      case 'open-cross-archive': {
        const srcTarget = e.target.closest('[data-source-uid]') || target;
        const sourceUid = srcTarget?.dataset?.sourceUid || '';
        const uidPrefix = sourceUid.includes('::') ? sourceUid.split('::')[0] : '';
        const unitId = srcTarget?.dataset?.unitId || uidPrefix || window.currentUnitId || '';
        if (sourceUid) {
          import('../cross_archive_modal.js')
            .then((mod) => mod.openCrossArchiveExplorer(sourceUid, { unitId, fromLesson: true }))
            .catch((err) => handleLazyChunkError(err, 'Cross-Archive Explorer', srcTarget));
        }
        break;
      }

      case 'open-extension-sheet': {
        const extTarget = e.target.closest('[data-extension-slug]') || target;
        const slug = extTarget?.dataset?.extensionSlug;
        const unitId = extTarget?.dataset?.unitId || window.currentUnitId || '';
        const lessonIndex = extTarget?.dataset?.lessonIndex;
        if (slug) {
          openExtensionSheet(slug, {
            unitId,
            lessonIndex: lessonIndex !== undefined ? Number(lessonIndex) : undefined,
          }).catch((err) => console.error('Failed to open extension sheet:', err));
        }
        break;
      }

      case 'print-extension-sheet': {
        const extTarget = e.target.closest('[data-extension-slug]') || target;
        const slug = extTarget?.dataset?.extensionSlug;
        const unitId = extTarget?.dataset?.unitId || window.currentUnitId || '';
        if (slug) {
          printExtensionSheet(slug, { unitId }).catch((err) =>
            console.error('Failed to print extension sheet:', err),
          );
        }
        break;
      }

      case 'open-modal': {
        if (
          (target.classList.contains('lesson-hero') ||
            target.classList.contains('unit-home-hero') ||
            target.classList.contains('hero-container')) &&
          e.target.closest(
            'button, a, select, input, details, summary, .hero-curricular-launchpad, .spec-anchor-btn, .lesson-hero-cameo, .btn-banner-gallery',
          )
        ) {
          break;
        }
        if (window.openModal) {
          const imgSrc =
            target.dataset.src ||
            target.getAttribute('src') ||
            target.src ||
            e.target.dataset.src ||
            e.target.getAttribute('src') ||
            e.target.src ||
            target.querySelector('img')?.getAttribute('data-src') ||
            target.querySelector('img')?.getAttribute('src') ||
            target.querySelector('img')?.src;

          const defaultZoom =
            target.dataset.defaultZoom ||
            target.getAttribute('data-default-zoom') ||
            target.closest('[data-default-zoom]')?.getAttribute('data-default-zoom') ||
            e.target.dataset?.defaultZoom ||
            e.target.getAttribute?.('data-default-zoom');

          const caption = String(
            target.dataset.caption ||
              target.getAttribute('data-caption') ||
              target.dataset.cameoClue ||
              target.getAttribute('data-cameo-clue') ||
              target.dataset.bannerClue ||
              target.getAttribute('data-banner-clue') ||
              e.target.dataset?.caption ||
              e.target.getAttribute?.('data-caption') ||
              target.getAttribute('alt') ||
              e.target.getAttribute?.('alt') ||
              target.querySelector('img')?.getAttribute('data-caption') ||
              target.querySelector('img')?.getAttribute('alt') ||
              '',
          ).trim();

          if (imgSrc) {
            window.openModal(imgSrc, { defaultZoom, caption });
          }
        }
        break;
      }

      case 'toggle-wb-chip': {
        const isStruck = target.classList.toggle('is-struck');
        target.setAttribute('aria-pressed', isStruck ? 'true' : 'false');
        break;
      }

      case 'toggle-element': {
        const targetId = target.dataset.targetId || target.getAttribute('data-target-id');
        const el = document.getElementById(targetId);
        if (el) {
          const currentComputed = window.getComputedStyle(el).display;
          const isCurrentlyHidden = currentComputed === 'none' || el.style.display === 'none';

          if (isCurrentlyHidden) {
            const parentStrip = el.closest('details.wb-question-strip');
            if (parentStrip && !parentStrip.open) parentStrip.open = true;
            el.classList.add('revealed');
            el.style.display = 'block';
            if (/^(?:ep-wordbank-|ks3-wb-|hi-wb-|su-wb-|ext-wb-|gt-wb-)/.test(String(targetId))) {
              target.style.background = '#ccfbf1';
              target.style.borderColor = '#14b8a6';
              target.style.color = '#0f766e';
              const chev = target.querySelector('.wb-dd-chevron');
              if (chev) chev.className = 'fa-solid fa-chevron-up wb-dd-chevron';
            } else if (
              /^(?:ep-scaffold-|ks3-scaf-|hi-scaf-|su-scaf-|ext-scaf-|gt-scaf-)/.test(
                String(targetId),
              )
            ) {
              target.style.background = '#eff6ff';
              target.style.borderColor = '#3b82f6';
              target.style.color = '#1d4ed8';
              target.setAttribute('aria-expanded', 'true');
              const chev = target.querySelector('.wb-dd-chevron');
              if (chev) chev.className = 'fa-solid fa-chevron-up wb-dd-chevron';
            }
            const card = target.closest('.do-now-card');
            if (card) card.classList.add('revealed');
            const btn =
              target.closest('.btn-think-discuss-toggle') ||
              (target.classList?.contains('btn-think-discuss-toggle') ? target : null);
            if (btn) {
              const label = btn.querySelector('.toggle-label');
              if (label) label.textContent = label.dataset.hideText || 'Hide Examples';
              const icon = btn.querySelector('i');
              if (icon) icon.className = 'fa-solid fa-eye-slash';
              btn.style.background = 'linear-gradient(135deg, #64748b 0%, #475569 100%)';
            }

            const modelBtn =
              target.closest('.btn-pedagogy-model') ||
              (target.classList?.contains('btn-pedagogy-model') ? target : null);
            if (modelBtn) {
              const icon = modelBtn.querySelector('i');
              if (
                icon &&
                (icon.classList.contains('fa-eye') || icon.classList.contains('fa-eye-slash'))
              ) {
                icon.className = 'fa-solid fa-eye-slash';
              }
              if (modelBtn.title && modelBtn.title.includes('Reveal')) {
                modelBtn.title = modelBtn.title.replace('Reveal', 'Hide');
              }
              Array.from(modelBtn.childNodes).forEach((node) => {
                if (node.nodeType === 3 && node.textContent.includes('Reveal')) {
                  node.textContent = node.textContent.replace('Reveal', 'Hide');
                }
              });
            }
          } else {
            el.classList.remove('revealed');
            el.style.display = 'none';
            if (/^(?:ep-wordbank-|ks3-wb-|hi-wb-|su-wb-|ext-wb-|gt-wb-)/.test(String(targetId))) {
              target.style.background = '#f0fdfa';
              target.style.borderColor = '#99f6e4';
              target.style.color = '#0f766e';
              const chev = target.querySelector('.wb-dd-chevron');
              if (chev) chev.className = 'fa-solid fa-chevron-down wb-dd-chevron';
            } else if (
              /^(?:ep-scaffold-|ks3-scaf-|hi-scaf-|su-scaf-|ext-scaf-|gt-scaf-)/.test(
                String(targetId),
              )
            ) {
              if (target.classList?.contains('hh-s5-pill-btn')) {
                target.style.background = '';
                target.style.borderColor = '';
                target.style.color = '';
              } else {
                target.style.background = '#f1f5f9';
                target.style.borderColor = '#cbd5e1';
                target.style.color = '#1e3a8a';
              }
              target.setAttribute('aria-expanded', 'false');
              const chev = target.querySelector('.wb-dd-chevron');
              if (chev) chev.className = 'fa-solid fa-chevron-down wb-dd-chevron';
            }
            const card = target.closest('.do-now-card');
            if (card) card.classList.remove('revealed');
            const btn =
              target.closest('.btn-think-discuss-toggle') ||
              (target.classList?.contains('btn-think-discuss-toggle') ? target : null);
            if (btn) {
              const label = btn.querySelector('.toggle-label');
              if (label) label.textContent = label.dataset.showText || 'Example Answers';
              const icon = btn.querySelector('i');
              if (icon) icon.className = 'fa-solid fa-lightbulb';
              btn.style.background = '';
            }

            const modelBtn =
              target.closest('.btn-pedagogy-model') ||
              (target.classList?.contains('btn-pedagogy-model') ? target : null);
            if (modelBtn) {
              const icon = modelBtn.querySelector('i');
              if (
                icon &&
                (icon.classList.contains('fa-eye') || icon.classList.contains('fa-eye-slash'))
              ) {
                icon.className = 'fa-solid fa-eye';
              }
              if (modelBtn.title && modelBtn.title.includes('Hide')) {
                modelBtn.title = modelBtn.title.replace('Hide', 'Reveal');
              }
              Array.from(modelBtn.childNodes).forEach((node) => {
                if (node.nodeType === 3 && node.textContent.includes('Hide')) {
                  node.textContent = node.textContent.replace('Hide', 'Reveal');
                }
              });
            }
          }
        } else if (window.toggleElement) {
          window.toggleElement(targetId);
        }
        break;
      }

      case 'toggle-think-discuss': {
        const targetId = target.dataset.targetId || target.getAttribute('data-target-id');
        const btn = target.closest('button') || target;
        if (typeof window.toggleThinkDiscuss === 'function') {
          window.toggleThinkDiscuss(btn, targetId);
        }
        break;
      }

      case 'render-lesson':
        if (window.renderLessonByIndex) {
          window.renderLessonByIndex(parseInt(target.dataset.index, 10));
        }
        break;

      case 'open-aqa-he-site': {
        const heUnit = target.dataset.heUnit || '';
        const heYear = target.dataset.heYear || '';
        const idx = parseInt(target.dataset.index || '12', 10);
        if (heUnit && heYear) {
          try {
            localStorage.setItem(`hh_aqa_he_year_${heUnit}`, String(heYear));
            const u = new URL(window.location.href);
            u.searchParams.set('site', String(heYear));
            window.history.replaceState(window.history.state, '', u.toString());
          } catch (_) {}
        }
        if (window.renderLessonByIndex && !Number.isNaN(idx)) {
          window.renderLessonByIndex(idx);
        }
        break;
      }

      case 'read-aloud': {
        e.preventDefault();
        const parentDetails = target.closest('details.archival-drawer, details.cme-source-drawer');
        if (parentDetails && !parentDetails.open) {
          parentDetails.open = true;
        }
        if (typeof readAloudText === 'function') {
          readAloudText(target);
        } else if (window.readAloudText) {
          window.readAloudText(target);
        }
        break;
      }

      case 'stop-speech':
        e.preventDefault();
        if (typeof cancelSpeech === 'function') {
          cancelSpeech();
        } else if (window.cancelSpeech) {
          window.cancelSpeech();
        }
        break;

      case 'toggle-speech-voice-gender':
        if (typeof toggleVoiceGender === 'function') {
          toggleVoiceGender();
        } else if (window.toggleVoiceGender) {
          window.toggleVoiceGender();
        }
        break;

      case 'change-speech-rate':
        if (target.dataset.rate) {
          setSpeechRate(target.dataset.rate);
        }
        break;

      case 'open-guided-reading-modal': {
        const lIndex = parseInt(target.dataset.lessonIndex, 10);
        if (window.openGuidedReadingModal) {
          window.openGuidedReadingModal(isNaN(lIndex) ? undefined : lIndex);
        }
        break;
      }
      case 'open-debate-modal':
        if (window.openDebateModal) window.openDebateModal();
        break;
      case 'open-task-whiteboard':
        if (window.openTaskWhiteboard) window.openTaskWhiteboard();
        break;
      case 'launch-task4-workspace':
        if (window.openTask4WorkspaceModal) {
          window.openTask4WorkspaceModal(target.dataset.taskId, target);
        }
        break;
      case 'close-task4-workspace':
        if (window.closeTask4WorkspaceModal) {
          window.closeTask4WorkspaceModal();
        }
        break;
      case 'open-vocab-whiteboard':
        if (window.openVocabWhiteboardModal) window.openVocabWhiteboardModal();
        break;
      case 'close-vocab-whiteboard':
        if (window.closeVocabWhiteboardModal) window.closeVocabWhiteboardModal();
        break;
      case 'toggle-vocab-wb-exemplar':
        if (window.toggleVocabWbExemplar) window.toggleVocabWbExemplar();
        break;
      case 'open-tour-guide-modal':
        if (window.openTourGuideModal)
          window.openTourGuideModal(parseInt(target.dataset.index, 10));
        break;
      case 'open-anthology-modal':
        if (window.openAnthologyModal) {
          window.openAnthologyModal();
        }
        break;
      case 'open-parent-briefing-modal':
        if (window.openParentBriefingModal) {
          window.openParentBriefingModal();
        }
        break;
      case 'switch-trip-hub-tab': {
        const selectedTab = target.dataset.tab;
        const container = target.closest('#trip-hub-container') || document;

        // Tactile button click feedback animation
        target.style.transform = 'scale(0.96)';
        setTimeout(() => {
          target.style.transform = '';
        }, 140);

        container.querySelectorAll('.trip-hub-tab-btn').forEach((btn) => {
          const isActive = btn.dataset.tab === selectedTab;
          btn.style.background = isActive ? '#1e3a8a' : '#f8fafc';
          btn.style.color = isActive ? '#ffffff' : '#475569';
          btn.style.borderColor = isActive ? '#1e3a8a' : '#cbd5e1';
          btn.style.boxShadow = isActive ? '0 2px 6px rgba(30, 58, 138, 0.25)' : 'none';
          btn.style.fontWeight = isActive ? '700' : '600';
          if (isActive) btn.classList.add('active');
          else btn.classList.remove('active');

          const badge = btn.querySelector('.tab-badge');
          if (badge) {
            badge.style.background = isActive ? 'rgba(255, 255, 255, 0.25)' : '#e2e8f0';
            badge.style.color = isActive ? '#ffffff' : '#475569';
          }
        });

        const itinPanel = container.querySelector('#trip-panel-itinerary');
        const fallenPanel = container.querySelector('#trip-panel-fallen');
        const crummackPanel = container.querySelector('#trip-panel-crummack');
        if (itinPanel) itinPanel.style.display = selectedTab === 'itinerary' ? 'block' : 'none';
        if (fallenPanel) fallenPanel.style.display = selectedTab === 'fallen' ? 'block' : 'none';
        if (crummackPanel)
          crummackPanel.style.display = selectedTab === 'crummack' ? 'block' : 'none';

        // Provide immediate visual feedback: smooth scroll to the selected content
        if (selectedTab === 'itinerary') {
          const targetSection =
            container.querySelector('#trip-daily-itinerary-section') || itinPanel;
          if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        } else if (selectedTab === 'fallen') {
          if (fallenPanel) {
            fallenPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        } else if (selectedTab === 'crummack') {
          if (crummackPanel) {
            crummackPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        break;
      }
      case 'switch-model-tier': {
        const tierTargetId = target.dataset.targetTier || target.getAttribute('data-target-tier');
        const cardContainer = target.closest('.model-tier-container');
        if (cardContainer && tierTargetId) {
          cardContainer.querySelectorAll('.model-tier-tab-btn').forEach((btn) => {
            const btnTarget = btn.dataset.targetTier || btn.getAttribute('data-target-tier');
            const isActive = btnTarget === tierTargetId;
            btn.style.background = isActive ? '#0f172a' : '#ffffff';
            btn.style.color = isActive ? '#ffffff' : '#334155';
            btn.style.borderColor = isActive ? '#0f172a' : '#cbd5e1';
            btn.style.fontWeight = isActive ? '700' : '600';
            btn.classList.toggle('active', isActive);
          });
          cardContainer.querySelectorAll('.model-tier-pane').forEach((pane) => {
            pane.style.display = pane.id === tierTargetId ? 'block' : 'none';
          });
        }
        break;
      }
      case 'switch-poet-tab': {
        const poetTargetId = target.dataset.targetPoet;
        const cardContainer = target.closest('.poetry-dossier-card');
        if (cardContainer) {
          cardContainer.querySelectorAll('.poet-tab-btn').forEach((btn) => {
            const isActive = btn.dataset.targetPoet === poetTargetId;
            btn.style.background = isActive ? '#7f1d1d' : '#ffffff';
            btn.style.color = isActive ? '#ffffff' : '#475569';
            btn.style.borderColor = isActive ? '#7f1d1d' : '#cbd5e1';
            btn.style.fontWeight = isActive ? '700' : '600';
          });
          cardContainer.querySelectorAll('.poet-view-pane').forEach((pane) => {
            pane.style.display = pane.id === poetTargetId ? 'block' : 'none';
          });
        }
        break;
      }
      case 'switch-launchpad-tab': {
        const tabKey = target.dataset.tab;
        const launchpad = target.closest('.lesson-launchpad-container');
        if (!launchpad) break;

        // When clicking the revision mat tab, go straight to visual revision mat modal!
        if (tabKey === 'infographic') {
          const launchpadId = launchpad?.id || '';
          const lessonIdFromId = launchpadId.replace('lesson-launchpad-', '');
          const activeUnit = (typeof window !== 'undefined' && window.currentUnitId) || '';
          if (typeof window.openLessonInfographicModal === 'function') {
            window.openLessonInfographicModal(lessonIdFromId, activeUnit);
            return;
          }
        }

        const drawer = launchpad.querySelector('.lesson-launchpad-drawer');
        const allTabs = launchpad.querySelectorAll('.launchpad-tab-btn');
        const allPanels = launchpad.querySelectorAll('.launchpad-panel');
        const targetPanel = launchpad.querySelector(`.launchpad-panel[data-panel="${tabKey}"]`);
        const actionBtns = launchpad.querySelectorAll(
          '.launchpad-close-btn, .launchpad-start-reading-btn',
        );

        const isCurrentlyActive =
          target.classList.contains('active') && drawer && drawer.style.display !== 'none';

        if (isCurrentlyActive) {
          // Toggle close
          if (drawer) drawer.style.display = 'none';
          allTabs.forEach((t) => t.classList.remove('active'));
          actionBtns.forEach((btn) => (btn.style.display = 'none'));
        } else {
          // Open target panel
          if (drawer) drawer.style.display = 'block';
          allTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tabKey));
          allPanels.forEach((p) => {
            const isTarget = p.dataset.panel === tabKey;
            p.style.display = isTarget ? 'block' : 'none';
            if (isTarget && tabKey === 'infographic') {
              p.querySelectorAll('.launchpad-mat-item').forEach((item) => {
                if (item.style.display !== 'none') {
                  const iframe = item.querySelector('iframe[data-src]');
                  if (
                    iframe &&
                    (!iframe.getAttribute('src') || iframe.getAttribute('src') === 'about:blank')
                  ) {
                    iframe.src = iframe.getAttribute('data-src');
                  }
                }
              });
            }
          });
          actionBtns.forEach((btn) => (btn.style.display = 'inline-flex'));
          if (tabKey === 'donow' || tabKey === 'vocab' || tabKey === 'video') {
            if (
              typeof window !== 'undefined' &&
              typeof window.hhPauseSpeechForQuiz === 'function'
            ) {
              window.hhPauseSpeechForQuiz();
            }
          }
          if (
            typeof window !== 'undefined' &&
            (window.innerWidth < 933 || window.innerHeight <= 560)
          ) {
            requestAnimationFrame(() => {
              try {
                const rect = launchpad.getBoundingClientRect();
                const targetTop = Math.max(0, (window.scrollY || 0) + rect.top - 58);
                window.scrollTo({ top: targetTop, behavior: 'smooth' });
              } catch (e) {
                try {
                  launchpad.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } catch (err) {}
              }
            });
          }
        }
        break;
      }
      case 'close-launchpad': {
        const launchpad = target.closest('.lesson-launchpad-container');
        if (launchpad) {
          const drawer = launchpad.querySelector('.lesson-launchpad-drawer');
          const allTabs = launchpad.querySelectorAll('.launchpad-tab-btn');
          const actionBtns = launchpad.querySelectorAll(
            '.launchpad-close-btn, .launchpad-start-reading-btn',
          );
          if (drawer) drawer.style.display = 'none';
          allTabs.forEach((t) => t.classList.remove('active'));
          actionBtns.forEach((btn) => (btn.style.display = 'none'));
        }
        break;
      }
      case 'launchpad-start-reading': {
        const launchpad = target.closest('.lesson-launchpad-container');
        if (launchpad) {
          const drawer = launchpad.querySelector('.lesson-launchpad-drawer');
          const allTabs = launchpad.querySelectorAll('.launchpad-tab-btn');
          const actionBtns = launchpad.querySelectorAll(
            '.launchpad-close-btn, .launchpad-start-reading-btn',
          );
          if (drawer) drawer.style.display = 'none';
          allTabs.forEach((t) => t.classList.remove('active'));
          actionBtns.forEach((btn) => (btn.style.display = 'none'));
        }
        const firstNarrative =
          document.querySelector('.historical-editorial-lede') ||
          document.querySelector('.phase-card') ||
          document.querySelector('.narrative-chunk');
        if (firstNarrative) {
          firstNarrative.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        break;
      }
      case 'open-video-modal': {
        const youtubeId = target.dataset.youtube;
        const videoKey = target.dataset.videoKey;
        const videoData =
          (window.__videoStore && videoKey && window.__videoStore[videoKey]) || null;
        if (youtubeId) {
          const overlay = document.createElement('div');
          overlay.className = 'modal-overlay video-theater-overlay no-print';

          const removeModal = () => {
            document.removeEventListener('keydown', onEsc);
            overlay.remove();
          };
          const onEsc = (e) => {
            if (e.key === 'Escape') removeModal();
          };
          document.addEventListener('keydown', onEsc);
          overlay.onclick = function (e) {
            if (e.target === overlay) removeModal();
          };

          const title =
            videoData?.cleanTitle || videoData?.title || 'Historical Documentary Resource';
          const duration = videoData?.prominentDur || videoData?.duration || '';
          const pathway = videoData?.pathwayInfo?.pathway || videoData?.pathway || 'Documentary';
          const icon = videoData?.pathwayInfo?.icon || 'fa-solid fa-film';

          // Clean synopsis: strip out any Recommended Watch Window or Lesson Phase tags
          let rawGuidance = videoData?.teacher_guidance || videoData?.description || '';
          let synopsis = rawGuidance
            .replace(/Recommended\s+(?:Class\s+|Starter\s+)?Watch\s+Window:?[^•\n\r]*[•\-]?/gi, '')
            .replace(/Lesson\s+Phase:?[^•\n\r]*[•\-]?/gi, '')
            .replace(/Tone\s+Alert:?[^•\n\r]*[•\-]?/gi, '')
            .replace(/\[\d{1,2}:\d{2}\]/g, '')
            .replace(/•\s*$/, '')
            .trim();

          overlay.innerHTML = `
            <div class="video-theater-modal video-cinema-modal" role="dialog" aria-modal="true" style="max-width: 1060px; width: 94vw;">
              <!-- Cinema Header -->
              <div class="video-theater-header" style="padding: 12px 18px; background: #1e293b; border-bottom: 1px solid rgba(255, 255, 255, 0.1); display: flex; justify-content: space-between; align-items: center; gap: 12px;">
                <div class="video-theater-title-group" style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                  <span class="video-shelf-pathway-pill" style="flex-shrink: 0; background: #dc2626; color: #ffffff; padding: 3px 9px; border-radius: 4px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">
                    <i class="${icon}"></i> ${pathway}
                  </span>
                  <span class="video-theater-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.05rem; font-weight: 700; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${title}</span>
                  ${duration ? `<span class="video-shelf-duration-badge" style="flex-shrink: 0; font-size: 0.76rem; color: #94a3b8; background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 12px;"><i class="fa-solid fa-clock"></i> ${duration}</span>` : ''}
                </div>
                <div class="video-theater-controls" style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
                  ${
                    document.body && document.body.classList.contains('staff-mode-active')
                      ? `<a href="https://www.youtube.com/watch?v=${youtubeId}" target="_blank" rel="noopener noreferrer" style="color: #cbd5e1; font-size: 0.78rem; font-weight: 600; text-decoration: none; padding: 5px 12px; border-radius: 5px; background: rgba(255,255,255,0.08); display: inline-flex; align-items: center; gap: 6px; border: 1px solid rgba(255,255,255,0.12); transition: background 0.15s ease;" title="Open video directly on YouTube (Staff Only)">
                    <i class="fa-brands fa-youtube" style="color: #ef4444;"></i> Open on YouTube
                  </a>`
                      : ''
                  }
                  <button type="button" class="btn-close-theater" style="background: none; border: 1px solid rgba(255,255,255,0.2); color: #cbd5e1; font-size: 0.82rem; font-weight: 700; cursor: pointer; padding: 5px 12px; border-radius: 5px;" title="Press ESC to close">&times; Close (Esc)</button>
                </div>
              </div>

              <!-- Cinema Body (Clean 16:9 Player) -->
              <div class="video-cinema-body" style="background: #000000; padding: 0; position: relative;">
                <div style="position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 72vh; overflow: hidden; background: #000;">
                  <iframe id="theater-player-frame" src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&enablejsapi=1&rel=0" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
                </div>
              </div>

              <!-- Cinema Footer -->
              ${
                synopsis
                  ? `
                <div class="video-cinema-footer" style="padding: 12px 18px; background: #0f172a; border-top: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: space-between; align-items: center; gap: 16px;">
                  <div style="font-size: 0.86rem; color: #94a3b8; line-height: 1.5; flex: 1;">
                    <strong style="color: #cbd5e1; margin-right: 6px;"><i class="fa-solid fa-circle-info" style="color: #38bdf8;"></i> Overview:</strong> ${synopsis}
                  </div>
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-shield-halved" style="color: #10b981;"></i> HistoryStep
                  </div>
                </div>
              `
                  : `
                <div class="video-cinema-footer" style="padding: 8px 18px; background: #0f172a; border-top: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: flex-end; align-items: center;">
                  <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-shield-halved" style="color: #10b981;"></i> HistoryStep
                  </div>
                </div>
              `
              }
            </div>
          `;

          const closeBtn = overlay.querySelector('.btn-close-theater');
          if (closeBtn) closeBtn.onclick = removeModal;
          document.body.appendChild(overlay);
        }
        break;
      }
      case 'jump-to-key-individual':
        if (window.jumpToKeyIndividual) window.jumpToKeyIndividual(target.dataset.name);
        break;
      case 'toggle-map':
        if (window.toggleMap) window.toggleMap(target);
        break;
      case 'open-gallery':
        if (window.openGallery)
          window.openGallery(target.dataset.gallery, parseInt(target.dataset.index, 10));
        break;
      case 'check-debate':
        if (window.checkDebate) window.checkDebate(target.dataset.id);
        break;
      case 'next-quiz-question':
        if (window.nextQuizQuestion) window.nextQuizQuestion();
        break;
      case 'start-tps-timer':
        if (window.startTPSTimer)
          window.startTPSTimer(target, Number(target.dataset.seconds) || 60);
        break;
      case 'toggle-oral-hinge-reveal': {
        const hingeStrip = target.closest('.oral-hinge-strip');
        if (hingeStrip) {
          const isNowRevealed = hingeStrip.classList.toggle('is-revealed');
          if (isNowRevealed) hingeStrip.classList.remove('is-timer-finished');
          target.setAttribute('aria-expanded', isNowRevealed ? 'true' : 'false');
        }
        break;
      }
      case 'scroll-to-para':
        if (window.scrollToPara) window.scrollToPara(target.dataset.target);
        break;

      case 'toggle-caption-blur':
        target.classList.toggle('blurred');
        const i = target.querySelector('i');
        if (target.classList.contains('blurred')) {
          i.classList.replace('fa-eye', 'fa-eye-slash');
          i.style.color = '#94a3b8';
          target.title = 'Click to reveal caption';
        } else {
          i.classList.replace('fa-eye-slash', 'fa-eye');
          i.style.color = '#10b981';
          target.title = 'Click to hide caption';
        }
        break;

      case 'flip-card':
        const inner = target.querySelector('.flip-card-inner');
        if (inner) {
          inner.style.transform =
            inner.style.transform === 'rotateY(180deg)' ? 'rotateY(0deg)' : 'rotateY(180deg)';
        }
        break;

      case 'flip-card-wrapper':
        target.classList.toggle('flipped');
        break;

      case 'toggle-all-answers': {
        e.preventDefault();
        e.stopPropagation();

        const details = target.closest('details');
        const container =
          details || target.closest('.phase-card') || target.closest('.do-now-box') || document;

        // If inside a details element, ensure it is open so answers can be seen
        if (details && !details.open) {
          details.open = true;
        }

        const answers = container.querySelectorAll('.answer');
        if (answers && answers.length > 0) {
          const anyHidden = Array.from(answers).some((a) => {
            const currentDisp = window.getComputedStyle(a).display;
            return currentDisp === 'none' || a.style.display === 'none';
          });

          answers.forEach((a) => {
            const parentCard = a.closest('.do-now-card');
            if (anyHidden) {
              a.style.display = 'block';
              a.classList.add('revealed');
              if (parentCard) parentCard.classList.add('revealed');
            } else {
              a.style.display = 'none';
              a.classList.remove('revealed');
              if (parentCard) parentCard.classList.remove('revealed');
            }
          });

          target.innerHTML = anyHidden
            ? '<i class="fa-solid fa-eye-slash"></i> Hide All'
            : '<i class="fa-solid fa-eye"></i> Reveal All';
        }
        break;
      }

      case 'reveal-all-models': {
        const cardContainer =
          target.closest('.wb-unified-station') || target.closest('.phase-card');
        if (!cardContainer) break;
        const modelBoxes = Array.from(
          cardContainer.querySelectorAll('.model-box, .answer, .bbs-model-box'),
        ).filter((el) => !el.closest('[hidden]'));
        const modelDetails = Array.from(
          cardContainer.querySelectorAll(
            'details.model-paragraph-reveal, details.two-features-model',
          ),
        ).filter((el) => !el.closest('[hidden]'));
        const anyHidden =
          modelBoxes.some(
            (c) => window.getComputedStyle(c).display === 'none' || c.style.display === 'none',
          ) || modelDetails.some((d) => !d.open);

        if (anyHidden) {
          cardContainer.querySelectorAll('details.wb-question-strip').forEach((d) => {
            if (!d.closest('[hidden]')) d.open = true;
          });
          modelDetails.forEach((d) => {
            d.open = true;
          });
          const expandBtn = cardContainer.querySelector('[onclick*="toggleAllWorkbookStrips"]');
          if (expandBtn) {
            expandBtn.setAttribute('aria-expanded', 'true');
            expandBtn.innerHTML =
              '<i class="fa-solid fa-compress" aria-hidden="true"></i> Collapse All';
          }
        } else {
          modelDetails.forEach((d) => {
            d.open = false;
          });
        }

        modelBoxes.forEach((c) => {
          const parentRevealDetails = c.closest('details.model-paragraph-reveal');
          if (anyHidden) {
            c.classList.add('revealed');
            c.style.display = parentRevealDetails ? '' : 'block';
          } else {
            c.classList.remove('revealed');
            if (parentRevealDetails) {
              c.style.display = '';
              parentRevealDetails.open = false;
            } else {
              c.style.display = 'none';
            }
          }
        });

        cardContainer.querySelectorAll('[id^="exam-model-btn-"]').forEach((mBtn) => {
          const showLabel = mBtn.dataset?.labelShow || 'Model Answer &amp; Mark Scheme';
          const hideLabel = mBtn.dataset?.labelHide || 'Hide Model Answer';
          mBtn.innerHTML = anyHidden
            ? `<i class="fa-regular fa-eye-slash" style="color: #059669;" aria-hidden="true"></i> <span>${hideLabel}</span>`
            : `<i class="fa-regular fa-eye" style="color: #059669;" aria-hidden="true"></i> <span>${showLabel}</span>`;
        });

        cardContainer.querySelectorAll('.btn-pedagogy-model').forEach((mBtn) => {
          const icon = mBtn.querySelector('i');
          if (
            icon &&
            (icon.classList.contains('fa-eye') || icon.classList.contains('fa-eye-slash'))
          ) {
            icon.className = anyHidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
          }
          Array.from(mBtn.childNodes).forEach((node) => {
            if (node.nodeType === 3) {
              if (anyHidden && node.textContent.includes('Reveal')) {
                node.textContent = node.textContent.replace('Reveal', 'Hide');
              } else if (!anyHidden && node.textContent.includes('Hide')) {
                node.textContent = node.textContent.replace('Hide', 'Reveal');
              }
            }
          });
        });

        target.innerHTML = anyHidden
          ? '<i class="fa-solid fa-eye-slash"></i> Hide Models'
          : '<i class="fa-solid fa-eye"></i> Reveal Models';
        break;
      }

      case 'reveal-hinge':
        const hingeContent = document.getElementById(target.dataset.target);
        if (hingeContent) hingeContent.style.display = 'block';
        target.style.display = 'none';
        break;

      case 'hinge-mcq-select':
        const parent = target.parentElement;
        const explanation = parent.nextElementSibling;
        const correctIndex = parseInt(target.dataset.correct, 10);
        for (let child of parent.children) {
          child.style.pointerEvents = 'none';
          if (parseInt(child.dataset.index, 10) === correctIndex) {
            child.style.backgroundColor = '#dcfce7';
            child.style.borderColor = '#22c55e';
            child.style.color = '#166534';
          } else if (child === target && parseInt(child.dataset.index, 10) !== correctIndex) {
            child.style.backgroundColor = '#fee2e2';
            child.style.borderColor = '#ef4444';
            child.style.color = '#991b1b';
          }
        }
        if (explanation) explanation.style.display = 'block';
        break;

      case 'toggle-chevron':
        const content = target.nextElementSibling;
        const icon = target.querySelector('.chevron-icon');
        if (content.style.display === 'none') {
          content.style.display = 'block';
          if (icon) icon.classList.replace('fa-chevron-down', 'fa-chevron-up');
        } else {
          content.style.display = 'none';
          if (icon) icon.classList.replace('fa-chevron-up', 'fa-chevron-down');
        }
        break;

      case 'close-modal':
        const overlay = target.closest('.modal-overlay');
        if (overlay) overlay.remove();
        break;

      case 'close-modal-overlay':
        if (e.target === target) target.remove();
        break;

      case 'toggle-wb-answer':
        const ans = target.querySelector('.wb-answer');
        if (ans) ans.classList.toggle('revealed');
        break;

      case 'close-task-whiteboard':
        const wbModal = document.getElementById('task-whiteboard-modal');
        if (wbModal) wbModal.classList.remove('visible');
        break;

      case 'reveal-all-wb-answers':
        const allWbAnswers = document.querySelectorAll(
          '#whiteboard-questions-container .wb-answer',
        );
        const anyHidden = Array.from(allWbAnswers).some((a) => !a.classList.contains('revealed'));
        allWbAnswers.forEach((a) => a.classList.toggle('revealed', anyHidden));
        if (target) {
          target.innerHTML = anyHidden
            ? '<i class="fa-solid fa-eye-slash"></i> Hide All Answers <span style="background: rgba(255,255,255,0.25); padding: 1px 6px; border-radius: 4px; font-size: 0.75rem; font-family: monospace;">A</span>'
            : '<i class="fa-solid fa-eye"></i> Reveal All Answers <span style="background: rgba(255,255,255,0.25); padding: 1px 6px; border-radius: 4px; font-size: 0.75rem; font-family: monospace;">A</span>';
        }
        break;

      case 'close-milestone-overlay':
        if (e.target === target && window.closeMilestoneModal) window.closeMilestoneModal();
        break;

      case 'close-milestone':
        if (window.closeMilestoneModal) window.closeMilestoneModal();
        break;

      case 'close-quiz-overlay':
        if (e.target === target && window.closeQuizModal) window.closeQuizModal();
        break;

      case 'close-quiz':
        if (window.closeQuizModal) window.closeQuizModal();
        break;

      case 'check-quiz-answer':
        if (window.checkQuizAnswer)
          window.checkQuizAnswer(target, parseInt(target.dataset.idx, 10));
        break;

      case 'reveal-quiz-answer':
        if (target.nextElementSibling) target.nextElementSibling.style.display = 'block';
        target.style.display = 'none';
        const nextBtn = document.getElementById('quiz-next-btn');
        if (nextBtn) nextBtn.style.display = 'block';
        break;

      case 'launch-subapp':
        if (window.launchSubApp) window.launchSubApp(target.dataset.unit);
        break;

      case 'open-masterpiece':
      case 'open-art-spotlight':
      case 'open-source-spotlight':
      case 'launch-masterpiece-projector': {
        const openProjector = (arg) => {
          if (typeof window.openMasterpieceProjector === 'function') {
            window.openMasterpieceProjector(arg);
          } else {
            import('../masterpiece_studio.js').then(({ openProjectorMode }) =>
              openProjectorMode(arg),
            );
          }
        };
        const lessonId = target.dataset.lessonId || target.dataset.bannerLesson;
        const sourceIdx = target.dataset.sourceIndex;
        const isBanner =
          target.classList.contains('btn-banner-gallery') || !!target.dataset.bannerLesson;

        const activeLesson =
          window.currentActiveLesson ||
          (window.db && window.currentUnitId && lessonId
            ? (window.db[window.currentUnitId]?.data?.lessons || []).find((l) => l.id === lessonId)
            : null);

        if (isBanner && activeLesson) {
          openProjector({
            type: 'banner',
            lesson: activeLesson,
            unitId: activeLesson.unitId || window.currentUnitId,
          });
        } else if (
          sourceIdx !== undefined &&
          activeLesson &&
          activeLesson.sources &&
          activeLesson.sources[parseInt(sourceIdx, 10)]
        ) {
          openProjector({
            type: 'source',
            source: activeLesson.sources[parseInt(sourceIdx, 10)],
            sourceIndex: parseInt(sourceIdx, 10),
            lesson: activeLesson,
            unitId: activeLesson.unitId || window.currentUnitId,
          });
        } else if (target.dataset.src) {
          openProjector({
            image: target.dataset.src,
            title: target.dataset.title || 'Historical Source',
            caption: target.dataset.caption || '',
            lesson: activeLesson,
          });
        } else if (target.dataset.sourceId) {
          openProjector(target.dataset.sourceId);
        } else {
          openProjector();
        }
        break;
      }

      case 'open-masterpiece-studio':
        if (typeof window.switchView === 'function') {
          window.switchView('masterpiece');
        }
        break;

      case 'open-link':
        window.open(target.dataset.url, '_blank');
        break;

      case 'open-teacher-preview':
        if (window.openTeacherPrintPreview) {
          window.openTeacherPrintPreview(
            target.dataset.file,
            target.dataset.title,
            target.dataset.pdf,
          );
        }
        break;

      case 'toggle-bookmark':
        if (window.toggleBookmarkQuestion) window.toggleBookmarkQuestion(target.dataset.id);
        break;

      case 'submit-quiz-answer':
        if (window.submitQuizAnswer)
          window.submitQuizAnswer(target.dataset.id, target.dataset.opt, target);
        break;

      case 'view-lesson-detail':
        if (window.viewLessonDetail) window.viewLessonDetail(parseInt(target.dataset.index, 10));
        break;

      case 'reveal-taboo-hint':
        const hintBox = document.getElementById('taboo-hint-box');
        if (hintBox) hintBox.style.display = 'block';
        target.style.display = 'none';
        break;

      case 'quiz-zone-back':
        const modeSelect = document.getElementById('mode-select-container');
        const quizUi = document.getElementById('quiz-ui-container');
        if (modeSelect) modeSelect.style.display = 'block';
        if (quizUi) quizUi.style.display = 'none';
        break;

      case 'set-spec-rag':
        if (window.setSpecRag) window.setSpecRag(target.dataset.id, target.dataset.color);
        break;

      case 'open-timeline-lesson':
        if (window.openTimelineLesson) window.openTimelineLesson(target.dataset.id);
        break;

      // Final default fallback
      default:
        console.warn('Unhandled data-action:', action);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const chip = e.target?.closest?.('[data-action="toggle-wb-chip"]');
    if (!chip) return;
    e.preventDefault();
    const isStruck = chip.classList.toggle('is-struck');
    chip.setAttribute('aria-pressed', isStruck ? 'true' : 'false');
  });
}

export function toggleAllAnswers(btnOrContainer) {
  let container;
  let btn;
  if (btnOrContainer instanceof HTMLElement) {
    if (
      btnOrContainer.tagName === 'BUTTON' ||
      btnOrContainer.dataset?.action === 'toggle-all-answers'
    ) {
      btn = btnOrContainer;
      container =
        btn.closest('details') ||
        btn.closest('.donow-panel-content') ||
        btn.closest('.launchpad-panel') ||
        btn.closest('.phase-card') ||
        btn.closest('.do-now-box') ||
        document;
    } else {
      container = btnOrContainer.closest?.('details') || btnOrContainer;
      btn = container?.querySelector?.('[data-action="toggle-all-answers"]');
    }
  } else {
    container = document.querySelector('details:has(.do-now-card)') || document;
    btn = container?.querySelector?.('[data-action="toggle-all-answers"]');
  }
  if (!container) return;
  if (container.tagName === 'DETAILS' && !container.open) container.open = true;
  const answers = container.querySelectorAll('.answer');
  if (!answers || answers.length === 0) return;
  const anyHidden = Array.from(answers).some((a) => {
    return window.getComputedStyle(a).display === 'none' || a.style.display === 'none';
  });
  answers.forEach((a) => {
    const parentCard = a.closest('.do-now-card');
    if (anyHidden) {
      a.style.display = 'block';
      a.classList.add('revealed');
      if (parentCard) parentCard.classList.add('revealed');
    } else {
      a.style.display = 'none';
      a.classList.remove('revealed');
      if (parentCard) parentCard.classList.remove('revealed');
    }
  });
  if (btn) {
    btn.innerHTML = anyHidden
      ? '<i class="fa-solid fa-eye-slash"></i> Hide All'
      : '<i class="fa-solid fa-eye"></i> Reveal All';
  }
}

export function toggleMap(btn) {
  const container = btn.closest('.interactive-map-container');
  if (!container) return;

  // Update buttons
  container.querySelectorAll('.map-toggle-btn').forEach((b) => {
    b.classList.remove('active-map-btn');
    b.style.backgroundColor = '#f1f5f9';
    b.style.color = '#334155';
    b.style.borderColor = '#cbd5e1';
  });
  btn.classList.add('active-map-btn');
  btn.style.backgroundColor = '#1e40af';
  btn.style.color = '#ffffff';
  btn.style.borderColor = '#1e40af';

  // Update images
  const targetId = btn.getAttribute('data-map-id');
  container.querySelectorAll('img[id^="map-img-"]').forEach((img) => {
    img.style.opacity = '0';
    img.style.pointerEvents = 'none';
  });
  const targetImg = container.querySelector('#map-img-' + targetId);
  if (targetImg) {
    targetImg.style.opacity = '1';
    targetImg.style.pointerEvents = 'auto';
  }

  // Update caption
  const captionDisplay = container.querySelector('#map-caption-display');
  if (captionDisplay) {
    captionDisplay.innerHTML = btn.getAttribute('data-caption') || '';
  }
}

export function seekTheaterVideo(seconds, youtubeId = '') {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0));
  const iframe = document.querySelector('.video-theater-overlay #theater-player-frame');
  if (!iframe) return;
  const currentSrc = String(iframe.getAttribute('src') || '');
  const targetId = String(youtubeId || '').trim();
  if (targetId && !currentSrc.includes(`/embed/${targetId}`)) {
    iframe.src = `https://www.youtube-nocookie.com/embed/${targetId}?autoplay=1&start=${sec}&enablejsapi=1&rel=0`;
    return;
  }
  try {
    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'seekTo', args: [sec, true] }),
      'https://www.youtube-nocookie.com',
    );
    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
      'https://www.youtube-nocookie.com',
    );
  } catch (_) {}
}

if (typeof window !== 'undefined') {
  window.toggleAllAnswers = toggleAllAnswers;
  window.toggleMap = toggleMap;
  window.seekTheaterVideo = seekTheaterVideo;
}
