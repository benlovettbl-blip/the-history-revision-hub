/**
 * Wave 1 Lesson Shell Chrome Controller (v2)
 * - Hydrates the Stage Rail (desktop) & mobile Stage Jump Strip from rendered anchors
 * - Runs scrollspy (CSS scroll-target-group: auto + scrollend / IntersectionObserver fallback)
 * - Updates flush reading progress bar when no inline student inputs exist
 * - Drives mobile hide-on-scroll-down / reveal-on-scroll-up (top + bottom bar in lockstep)
 * - Provides popover auto-close and legacy non-Popover API fallback
 */

let activeCleanup = null;

function isOcrDockStuckAtTop() {
  const hero = document.querySelector('.ocr-hero-card');
  if (!hero) return true;
  return hero.getBoundingClientRect().bottom <= 10;
}

function syncScrollHiddenClass(hide, isOcr, barEl) {
  const bar =
    barEl ||
    document.querySelector(
      isOcr ? '.ocr-sticky-dock' : '.sticky-lesson-header.hh-lesson-bar-v2',
    );
  const shouldHideTopBar = Boolean(hide) && (!isOcr || isOcrDockStuckAtTop());
  if (bar && bar.classList.contains('is-scroll-hidden') !== shouldHideTopBar) {
    bar.classList.toggle('is-scroll-hidden', shouldHideTopBar);
  }
}

function buildStageAnchors(container) {
  const items = [];
  const isKs2Chrome = Boolean(
    typeof document !== 'undefined' && document.body?.classList.contains('ks2-mode-active'),
  );
  const topAnchor =
    container.querySelector('#lesson-top-anchor') || document.getElementById('lesson-top-anchor');
  if (topAnchor) {
    if (!topAnchor.hasAttribute('tabindex')) topAnchor.setAttribute('tabindex', '-1');
    items.push({ id: topAnchor.id, label: 'Start', title: 'Lesson Overview' });
  }

  const stageBanners = Array.from(
    container.querySelectorAll(
      '[id^="stage-banner-"], .ocr-stage-card[id], .ocr-beat-card[id], .ocr-beat-station[id]',
    ),
  );
  if (stageBanners.length > 0) {
    stageBanners.forEach((el, idx) => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      const m = String(el.id || '').match(/(\d+)$/);
      const num = m ? m[1] : String(idx + 1);
      items.push({
        id: el.id,
        label: isKs2Chrome ? `Stage ${num}` : `S${num}`,
        title: `Jump to Stage ${num}`,
      });
    });
  } else {
    const chunks = Array.from(container.querySelectorAll('.narrative-chunk'));
    chunks.slice(0, 6).forEach((el, idx) => {
      if (!el.id) el.id = `stage-banner-${idx + 1}`;
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      items.push({
        id: el.id,
        label: isKs2Chrome ? `Stage ${idx + 1}` : `S${idx + 1}`,
        title: `Jump to Stage ${idx + 1}`,
      });
    });
  }

  const wbStation = container.querySelector('.wb-unified-station');
  if (wbStation) {
    if (!wbStation.id) wbStation.id = 'lesson-wb-station';
    if (!wbStation.hasAttribute('tabindex')) wbStation.setAttribute('tabindex', '-1');
    const railEl = container.querySelector('.hh-stage-rail');
    const spreadHint = railEl?.getAttribute('data-wb-label');
    items.push({
      id: wbStation.id,
      label: 'Tasks',
      title: spreadHint ? `Workbook & Exam Tasks (${spreadHint})` : 'Jump to Workbook & Exam Tasks',
    });
  }

  const consolidate = container.querySelector('[id^="consolidate-station-"]');
  if (consolidate) {
    if (!consolidate.hasAttribute('tabindex')) consolidate.setAttribute('tabindex', '-1');
    items.push({
      id: consolidate.id,
      label: 'Check',
      title: 'Jump to Check Your Understanding',
    });
  }

  return items;
}

function wireStageRailLinks(navEls, items) {
  if (!navEls.length || !items.length) {
    return { cleanup: () => {}, syncSpy: () => {} };
  }
  const markup = items
    .map(
      (it, i) =>
        `<a href="#${it.id}" class="hh-stage-link${i === 0 ? ' target-current' : ''}" data-target-id="${it.id}" title="${it.title}" aria-current="${i === 0 ? 'true' : 'false'}">${it.label}</a>`,
    )
    .join('');

  navEls.forEach((nav) => {
    nav.innerHTML = markup;
  });

  const linkGroups = navEls.map((nav) => Array.from(nav.querySelectorAll('.hh-stage-link')));
  const stageTargets = items
    .slice(1)
    .map((it) => ({ id: it.id, el: document.getElementById(it.id) }))
    .filter((entry) => entry.el);

  let lastActiveId = items[0].id;
  const setActiveTarget = (targetId) => {
    if (!targetId || targetId === lastActiveId) return;
    lastActiveId = targetId;
    linkGroups.forEach((links) => {
      links.forEach((link) => {
        const active = link.getAttribute('data-target-id') === targetId;
        link.classList.toggle('target-current', active);
        link.setAttribute('aria-current', active ? 'true' : 'false');
      });
    });
  };

  const onClick = (e) => {
    const link = e.target.closest('.hh-stage-link');
    if (!link) return;
    const targetId = link.getAttribute('data-target-id');
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;
    e.preventDefault();
    syncScrollHiddenClass(false, false);
    if (targetId === 'lesson-top-anchor') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    try {
      target.focus({ preventScroll: true });
    } catch (_) {}
    setActiveTarget(targetId);
  };

  navEls.forEach((nav) => nav.addEventListener('click', onClick));

  const syncSpy = () => {
    const firstStageEl = stageTargets[0]?.el || null;
    const scrollY = window.scrollY || 0;
    const firstStageTopDoc = firstStageEl
      ? firstStageEl.getBoundingClientRect().top + scrollY
      : Infinity;
    if (scrollY < firstStageTopDoc - 260) {
      setActiveTarget(items[0].id);
      return;
    }
    let activeId = items[0].id;
    for (const entry of stageTargets) {
      if (entry.el.getBoundingClientRect().top <= 240) {
        activeId = entry.id;
      }
    }
    setActiveTarget(activeId);
  };

  syncSpy();

  return {
    cleanup: () => {
      navEls.forEach((nav) => nav.removeEventListener('click', onClick));
    },
    syncSpy,
  };
}

function wireLessonMenuPopovers(container) {
  const popovers = Array.from(container.querySelectorAll('.hh-lesson-menu-popover, .hh-lp-visuals-popover'));
  const cleanups = [];
  const supportsNative =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  popovers.forEach((pop) => {
    const onInnerClick = (e) => {
      if (e.target.closest('button, a')) {
        if (typeof pop.hidePopover === 'function') {
          try {
            pop.hidePopover();
          } catch (_) {}
        } else {
          pop.classList.remove(':popover-open');
        }
      }
    };
    pop.addEventListener('click', onInnerClick);
    cleanups.push(() => pop.removeEventListener('click', onInnerClick));

    if (!supportsNative && pop.id) {
      const triggers = Array.from(container.querySelectorAll(`[popovertarget="${pop.id}"]`));
      const onTrigger = (e) => {
        e.stopPropagation();
        pop.classList.toggle(':popover-open');
      };
      const onDocClick = (e) => {
        if (!pop.contains(e.target) && !triggers.some((t) => t.contains(e.target))) {
          pop.classList.remove(':popover-open');
        }
      };
      const onKeyDown = (e) => {
        if (e.key === 'Escape') pop.classList.remove(':popover-open');
      };
      triggers.forEach((t) => t.addEventListener('click', onTrigger));
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onKeyDown);
      cleanups.push(() => {
        triggers.forEach((t) => t.removeEventListener('click', onTrigger));
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKeyDown);
      });
    }
  });

  return () => cleanups.forEach((fn) => fn());
}

export function cleanupLessonChromeV2({ keepWave2 = false } = {}) {
  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch (_) {}
    activeCleanup = null;
  }
  if (typeof document !== 'undefined') {
    document.body?.classList.remove('hh-lesson-route-active');
    if (!keepWave2) {
      document.body?.classList.remove('hh-writing-dock-open', 'hh-wave2-workspace-ready');
    }
    document.documentElement?.classList.remove('hh-lesson-scroll-pad');
  }
  if (
    !keepWave2 &&
    typeof window !== 'undefined' &&
    typeof window.hhLaptopMode?.closeWorkspace === 'function'
  ) {
    window.hhLaptopMode.closeWorkspace();
  }
}

if (typeof window !== 'undefined') {
  window.__hhCleanupLessonChromeV2 = cleanupLessonChromeV2;
}

export function initLessonChromeV2({ container, isOcr = false } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  cleanupLessonChromeV2({ keepWave2: true });

  const root = container || document.getElementById('content-area') || document;
  document.body.classList.add('hh-lesson-route-active');
  document.documentElement.classList.add('hh-lesson-scroll-pad');

  const railNavs = Array.from(
    root.querySelectorAll('.hh-stage-rail, .hh-mobile-stage-strip'),
  );
  const items = buildStageAnchors(root);
  const { cleanup: teardownRail, syncSpy } = wireStageRailLinks(railNavs, items);
  const teardownPopovers = wireLessonMenuPopovers(root);

  const topBar = document.querySelector(
    isOcr ? '.ocr-sticky-dock' : '.sticky-lesson-header.hh-lesson-bar-v2',
  );
  const progBar = document.getElementById('progress-bar');
  const hasLegacyInputs = root.querySelectorAll('.student-answer-input').length > 0;
  const prefersReducedMotion = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
  );
  const supportsScrollTimeline =
    window.innerWidth >= 933 &&
    !prefersReducedMotion &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline', 'scroll()');

  if (progBar && !hasLegacyInputs) {
    progBar.setAttribute('data-scroll-progress', 'true');
  }

  let lastY = Math.max(0, window.scrollY || 0);
  let lastSpyTs = 0;
  let rafId = 0;
  let scrollEndFallbackTimer = 0;
  const supportsScrollEnd = 'onscrollend' in window;

  const flushScrollFrame = (forceSpy = false) => {
    rafId = 0;
    const rawY = Math.max(0, window.scrollY || 0);

    // Fallback hairline reading progress when CSS Scroll-Driven Animations are unsupported
    if (progBar && !hasLegacyInputs && !supportsScrollTimeline) {
      const maxScroll = Math.max(
        0,
        (document.documentElement?.scrollHeight || 0) - (window.innerHeight || 0),
      );
      const yClamped = Math.min(rawY, maxScroll);
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, yClamped / maxScroll)) : 1;
      progBar.style.setProperty('--hh-read-progress', ratio.toFixed(4));
    }

    // Mobile hide-on-scroll-down / reveal-on-scroll-up
    if (window.innerWidth <= 932.98 && window.innerHeight > 500) {
      if (isOcr && !isOcrDockStuckAtTop() && topBar?.classList.contains('is-scroll-hidden')) {
        topBar.classList.remove('is-scroll-hidden');
      }
      const delta = rawY - lastY;
      if (rawY <= 56) {
        syncScrollHiddenClass(false, isOcr, topBar);
        lastY = rawY;
      } else if (delta > 12 && rawY > 64) {
        syncScrollHiddenClass(true, isOcr, topBar);
        lastY = rawY;
      } else if (delta < -12) {
        syncScrollHiddenClass(false, isOcr, topBar);
        lastY = rawY;
      }
    } else {
      syncScrollHiddenClass(false, isOcr, topBar);
      lastY = rawY;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (forceSpy || now - lastSpyTs >= 120) {
      lastSpyTs = now;
      syncSpy();
    }
  };

  const onScroll = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(() => flushScrollFrame(false));
    }
    if (!supportsScrollEnd) {
      window.clearTimeout(scrollEndFallbackTimer);
      scrollEndFallbackTimer = window.setTimeout(() => flushScrollFrame(true), 120);
    }
  };

  const onScrollEnd = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    flushScrollFrame(true);
  };

  const onFocusIn = (e) => {
    if (
      e.target?.closest?.(
        '.sticky-lesson-header.hh-lesson-bar-v2, .ocr-sticky-dock, #hh-mobile-bottom-nav',
      )
    ) {
      syncScrollHiddenClass(false, isOcr, topBar);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  if (supportsScrollEnd) {
    window.addEventListener('scrollend', onScrollEnd, { passive: true });
  }
  document.addEventListener('focusin', onFocusIn);
  flushScrollFrame(true);

  activeCleanup = () => {
    window.removeEventListener('scroll', onScroll);
    if (supportsScrollEnd) {
      window.removeEventListener('scrollend', onScrollEnd);
    }
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.clearTimeout(scrollEndFallbackTimer);
    document.removeEventListener('focusin', onFocusIn);
    teardownRail();
    teardownPopovers();
    syncScrollHiddenClass(false, isOcr, topBar);
  };
}
