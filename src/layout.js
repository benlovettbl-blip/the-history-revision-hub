/**
 * Layout and Event Binding Controller for GCSE History Study & Revision Portal
 */

import { getUnits } from './views.js';
import { state } from './state.js';
import { switchView } from './navigation.js';
import { renderSidebarVideoBadgeHTML } from './engine/video_utils.js';
import { getSidebarUnitTitle } from './data/unit_titles.js';
import { getPinnedUnits } from './mobile_app_shell.js';

export function refreshSidebarUnits() {
  // Render Sidebar Units
  const sidebarUnitsContainer = document.getElementById('sidebar-unit-links');
  const sidebarUnitsHeader = document.getElementById('sidebar-units-header');

  if (sidebarUnitsContainer) {
    sidebarUnitsContainer.innerHTML = '';

    const urlParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isLocked =
      urlParams &&
      (urlParams.get('locked') === 'true' ||
        urlParams.get('mode') === 'pupil' ||
        urlParams.get('safeguard') === 'true');
    const isInitialKs2Unit = Boolean(
      urlParams && urlParams.get('unit') && urlParams.get('unit').startsWith('ks2_'),
    );

    // In Safeguard Lockdown Mode (e.g. KS2 primary pupils or teacher-locked sessions):
    // Completely hide cross-unit links and accordions so pupils cannot escape their designated unit.
    if (isLocked) {
      sidebarUnitsContainer.style.display = 'none';
      if (sidebarUnitsHeader) sidebarUnitsHeader.style.display = 'none';
      return;
    }

    const unitWs = document.getElementById('sidebar-unit-workspace');
    const keepCollapsed =
      Boolean(unitWs && unitWs.style.display !== 'none') &&
      Boolean(sidebarUnitsHeader && sidebarUnitsHeader.getAttribute('aria-expanded') === 'false');

    if (sidebarUnitsHeader) {
      sidebarUnitsHeader.style.display = 'flex';
      sidebarUnitsHeader.setAttribute('aria-expanded', keepCollapsed ? 'false' : 'true');
    }
    sidebarUnitsContainer.style.display = keepCollapsed ? 'none' : 'flex';

    const units = getUnits();
    const getOrderedUnits = (orderArray) => {
      return units
        .filter((u) => u && u.id && orderArray.includes(u.id))
        .sort((a, b) => orderArray.indexOf(a.id) - orderArray.indexOf(b.id));
    };

    const renderAccordionGroup = (title, unitList, defaultOpen = false) => {
      if (unitList.length === 0) return;

      const header = document.createElement('button');
      header.type = 'button';
      header.className = 'sidebar-accordion-toggle';
      header.setAttribute('aria-expanded', defaultOpen ? 'true' : 'false');
      header.innerHTML = `<span class="sidebar-accordion-title">${title}</span><i class="fa-solid fa-chevron-down sidebar-accordion-chevron" aria-hidden="true"></i>`;

      const content = document.createElement('div');
      content.className = 'accordion-content';
      content.style.display = defaultOpen ? 'block' : 'none';

      header.addEventListener('click', () => {
        const isOpen = content.style.display === 'block';
        const nextOpen = !isOpen;
        content.style.display = nextOpen ? 'block' : 'none';
        header.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });

      sidebarUnitsContainer.appendChild(header);
      sidebarUnitsContainer.appendChild(content);

      unitList.forEach((unit) => {
        const link = document.createElement('div');
        link.className = 'nav-item sidebar-unit-link';
        link.setAttribute('data-unit-id', unit.id);

        const sidebarLabel = getSidebarUnitTitle(unit.id, unit.title);
        link.innerHTML = `<i class="fa-solid ${unit.id === 'great_war' || unit.id === 'great_war_part2' ? 'fa-helmet-safety' : 'fa-book'}" style="opacity: 0.72;"></i> <span style="font-size: 0.84rem; line-height: 1.25;">${sidebarLabel}</span>`;
        link.addEventListener('click', () => {
          if (window.launchSubApp) window.launchSubApp(unit.id);
        });
        content.appendChild(link);
      });
    };

    const keepCollapsedTitle =
      Boolean(document.getElementById('sidebar-unit-workspace')?.style.display !== 'none') &&
      Boolean(sidebarUnitsHeader && sidebarUnitsHeader.getAttribute('aria-expanded') === 'false');
    if (sidebarUnitsHeader) {
      const titleSpan = sidebarUnitsHeader.querySelector('span');
      if (titleSpan) titleSpan.textContent = keepCollapsedTitle ? 'Switch Course' : 'Units of Study';
    }

    const ks3Units = getOrderedUnits([
      'water_and_sanitation',
      'medieval_england',
      'medieval_lives_and_wars',
      'pre_1066_britain',
  'ks3_migration_britain',
      'medieval_world_connected',
      'monarchy_religion_power',
      'stuarts_civil_war',
      'early_modern_empires',
      'ks3_local_history_detective',
      'first_british_empire',
      'age_of_revolutions',
      'industrialisation_and_empire',
      'second_british_empire',
      'australia',
      'great_war',
      'great_war_part2',
      'interwar_ww2',
      'the_shoah',
      'cold_war',
      'russia_china_revolutions',
      'post_war_britain',
      'us_civil_rights',
    ]);
    const gcseUnits = getOrderedUnits([
      'crime_punishment',
      'edexcel_medicine',
      'migrants_britain',
      'warfare_british_society',
      'anglo_saxon_norman',
      'richard_and_john',
      'henry_viii_ministers',
      'eee',
      'american_west',
      'spain_new_world',
'british_america',
      'gcse_cold_war',
      'cme_new',
      'russia_soviet_union',
      'maos_china',
      'weimar_nazi_germany',
      'usa',
    ]);
    const aqaGcseUnits = getOrderedUnits([
      'aqa_germany',
      'aqa_america_opportunity',
      'aqa_conflict_ww1',
      'aqa_conflict_interwar',
      'aqa_cold_war',
      'aqa_conflict_asia',
      'aqa_health_people',
      'aqa_power_people',
      'aqa_migration_empires',
      'aqa_elizabethan_england',
      'aqa_norman_england',
    ]);
    const ocrAncientUnits = getOrderedUnits([
      'ocr_persian_empire',
      'ocr_alexander',
      'ocr_foundations_of_rome',
      'ocr_cleopatra',
    ]);
    const cieIgcseUnits = getOrderedUnits([
      'cie_20c_core',
      'cie_germany',
      'cie_russia',
      'cie_usa',
      'cie_ww1',
    ]);
    const igcseEdexcelUnits = getOrderedUnits([
      'igcse_edexcel_germany',
      'igcse_edexcel_cold_war',
      'igcse_edexcel_ussr',
      'igcse_edexcel_usa',
      'igcse_edexcel_medicine',
      'igcse_edexcel_ww1',
    ]);
    const ks1Units = getOrderedUnits([
      'ks1_toys_homes_seaside',
      'ks1_local_history_doorstep',
      'ks1_castles_and_monarchs',
      'ks1_great_fire_of_london',
      'ks1_nurses_who_changed_history',
      'ks1_pioneers_flight_exploration',
    ]);
    const ks2Units = getOrderedUnits([
      'ks2_stone_to_iron_age',
      'ks2_romans',
      'ks2_anglo_saxons_vikings',
      'ks2_victorian_britain',
      'ks2_ww2',
      'ks2_crime_and_punishment',
      'ks2_local_history_detective',
      'ks2_ancient_egypt',
      'ks2_ancient_greece',
      'ks2_early_islamic_baghdad',
      'ks2_kingdom_of_benin',
      'ks2_maya_civilisation',
    ]);

    // Pinned "My Courses" group at the top of the sidebar (expanded by default)
    const pinnedIds = getPinnedUnits();
    const pinnedUnitObjs = pinnedIds
      .map((id) => units.find((u) => u && u.id === id))
      .filter(Boolean);
    if (pinnedUnitObjs.length > 0) {
      const myGroup = document.createElement('div');
      myGroup.id = 'sidebar-my-courses-group';
      myGroup.className = 'sidebar-my-courses-group';

      const myHead = document.createElement('div');
      myHead.className = 'sidebar-my-courses-head';
      myHead.innerHTML = `
        <span class="sidebar-my-courses-title"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> My Courses</span>
        <button type="button" class="sidebar-my-courses-edit" aria-label="Edit My Courses">Edit</button>
      `;
      myHead.querySelector('.sidebar-my-courses-edit')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof window.hhOpenPinUnitsModal === 'function') window.hhOpenPinUnitsModal();
      });
      myGroup.appendChild(myHead);

      pinnedUnitObjs.forEach((unit) => {
        const link = document.createElement('div');
        link.className = 'nav-item sidebar-unit-link sidebar-pinned-link';
        link.setAttribute('data-unit-id', unit.id);
        const sidebarLabel = getSidebarUnitTitle(unit.id, unit.title);
        link.innerHTML = `<i class="fa-solid fa-bookmark" style="color: #60a5fa; opacity: 0.9;"></i> <span style="font-size: 0.84rem; line-height: 1.25;">${sidebarLabel}</span>`;
        link.addEventListener('click', () => {
          if (window.launchSubApp) window.launchSubApp(unit.id);
        });
        myGroup.appendChild(link);
      });

      sidebarUnitsContainer.appendChild(myGroup);
    }

    // Dashboard-matched stage & exam-board order
    if (gcseUnits.length > 0) {
      renderAccordionGroup('Edexcel GCSE (1HI0)', gcseUnits, false);
    }
    if (aqaGcseUnits.length > 0) {
      renderAccordionGroup('AQA GCSE (8145)', aqaGcseUnits, false);
    }
    if (ocrAncientUnits.length > 0) {
      renderAccordionGroup('OCR Ancient History (J198)', ocrAncientUnits, false);
    }
    if (cieIgcseUnits.length > 0) {
      renderAccordionGroup('Cambridge IGCSE (0470/0977)', cieIgcseUnits, false);
    }
    if (igcseEdexcelUnits.length > 0) {
      renderAccordionGroup('Edexcel IGCSE (4HI1)', igcseEdexcelUnits, false);
    }
    if (ks3Units.length > 0) {
      renderAccordionGroup('Key Stage 3 (KS3)', ks3Units, false);
    }
    if (ks2Units.length > 0) {
      renderAccordionGroup('Key Stage 2 (Primary)', ks2Units, isInitialKs2Unit);
    }
    if (ks1Units.length > 0) {
      const isInitialKs1Unit = Boolean(
        urlParams && urlParams.get('unit') && urlParams.get('unit').startsWith('ks1_'),
      );
      renderAccordionGroup('Key Stage 1 (Infant)', ks1Units, isInitialKs1Unit);
    }
  }
}

if (typeof window !== 'undefined') {
  window.refreshSidebarUnits = refreshSidebarUnits;
}

export function bindEvents() {
  // Back button click handler delegates exclusively to navigation.js's unified handleHeaderBackClick
  const backBtn = document.getElementById('header-back-btn');
  if (backBtn && !backBtn.onclick) {
    backBtn.onclick = (e) => {
      e.preventDefault();
      if (typeof window.handleHeaderBackClick === 'function') {
        window.handleHeaderBackClick();
      }
    };
  }

  // Logo click handler (ignores mobile close button inside #sidebar-logo)
  const logoBtn = document.getElementById('sidebar-logo');
  if (logoBtn) {
    logoBtn.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#sidebar-close-btn')) return;
      e.preventDefault();
      if (typeof window.handleBrandClick === 'function') {
        window.handleBrandClick();
      } else {
        switchView('dashboard');
      }
    });
  }

  // Header search bar trigger
  const headerSearchBar = document.getElementById('header-search-bar');
  if (headerSearchBar) {
    headerSearchBar.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof window.openKeywordSearch === 'function') {
        window.openKeywordSearch();
      }
    });
    headerSearchBar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (typeof window.openKeywordSearch === 'function') {
          window.openKeywordSearch();
        }
      }
    });
  }

  // Bind Collapsible Lower Sidebar Units Directory Toggle
  const unitsHeaderToggle = document.getElementById('sidebar-units-header');
  if (unitsHeaderToggle && !unitsHeaderToggle.dataset.unitsToggleBound) {
    unitsHeaderToggle.dataset.unitsToggleBound = '1';
    unitsHeaderToggle.addEventListener('click', () => {
      const linksEl = document.getElementById('sidebar-unit-links');
      if (!linksEl) return;
      const isCurrentlyOpen =
        unitsHeaderToggle.getAttribute('aria-expanded') === 'true' &&
        linksEl.style.display !== 'none';
      const nextOpen = !isCurrentlyOpen;
      linksEl.style.display = nextOpen ? 'flex' : 'none';
      unitsHeaderToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });
  }

  // Bind Sidebar navigation items
  const navDashboard = document.getElementById('nav-dashboard');
  if (navDashboard) {
    navDashboard.addEventListener('click', () => switchView('dashboard'));
  }

  // Make clickable <div class="nav-item"> sidebar controls keyboard-accessible (Tab + Enter/Space)
  const sidebarEl = document.getElementById('app-sidebar');
  if (sidebarEl && !sidebarEl.dataset.a11yNavBound) {
    sidebarEl.dataset.a11yNavBound = '1';
    const syncNavItemTabindex = () => {
      sidebarEl.querySelectorAll('div.nav-item').forEach((item) => {
        if (!item.hasAttribute('role')) item.setAttribute('role', 'button');
        if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
      });
    };
    syncNavItemTabindex();
    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncNavItemTabindex());
      obs.observe(sidebarEl, { childList: true, subtree: true });
    }
    sidebarEl.addEventListener('keydown', (e) => {
      const item = e.target && e.target.closest ? e.target.closest('div.nav-item[role="button"]') : null;
      if (!item) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        item.click();
      } else if (e.key === ' ') {
        e.preventDefault();
      }
    });
    sidebarEl.addEventListener('keyup', (e) => {
      const item = e.target && e.target.closest ? e.target.closest('div.nav-item[role="button"]') : null;
      if (!item) return;
      if (e.key === ' ') {
        item.click();
      }
    });
  }

  // Bind Compact Mobile Bottom Navigation Bar (Home, Units, Quizzing)
  const mobNavHome = document.getElementById('mob-nav-home');
  if (mobNavHome) {
    mobNavHome.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('dashboard');
    });
  }

  const mobNavUnits = document.getElementById('mob-nav-units');
  if (mobNavUnits) {
    mobNavUnits.addEventListener('click', (e) => {
      e.preventDefault();
      const currentView =
        state.currentView ||
        (window.appStore && window.appStore.state && window.appStore.state.currentView);
      if (currentView === 'lessons') {
        // If already in lessons view, toggle sidebar drawer so pupil can easily select another unit/lesson
        const menuToggle = document.getElementById('sidebar-toggle-btn');
        if (menuToggle) menuToggle.click();
      } else if (state.selectedUnitId) {
        switchView('lessons', state.selectedUnitId);
      } else {
        switchView('dashboard');
        setTimeout(() => {
          const modulesGrid = document.querySelector('.modules-grid');
          if (modulesGrid) modulesGrid.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    });
  }

  const mobNavQuizzing = document.getElementById('mob-nav-quizzing');
  if (mobNavQuizzing) {
    mobNavQuizzing.addEventListener('click', (e) => {
      e.preventDefault();
      const unitId = state.selectedUnitId || 'great_war';
      switchView('interactive', unitId);
    });
  }

  const safeGetStorage = (key, fallback = '') => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch (e) {
      return fallback;
    }
  };
  const safeSetStorage = (key, val) => {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  };

  const supportsNativePopover =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  const hideHeaderPopover = (el) => {
    if (!el) return;
    if (supportsNativePopover && typeof el.hidePopover === 'function') {
      try {
        if (el.matches(':popover-open')) el.hidePopover();
      } catch (_) {}
    } else {
      el.style.display = 'none';
    }
  };

  const syncDisplayAccessBadge = () => {
    const triggerBtn = document.getElementById('btn-display-access');
    const dotEl = document.getElementById('hh-da-active-dot');
    const lblEl = document.getElementById('display-access-label');
    const isSen = document.body.classList.contains('sen-mode');
    const isTyping = document.body.classList.contains('hh-laptop-mode-active');
    const isGuest = document.body.classList.contains('hh-guest-mode-active');
    const hasOverlay =
      document.body.classList.contains('overlay-blue') ||
      document.body.classList.contains('overlay-yellow') ||
      document.body.classList.contains('overlay-green') ||
      document.body.classList.contains('overlay-rose');
    const anyActive = isSen || isTyping || isGuest || hasOverlay;
    if (triggerBtn) triggerBtn.classList.toggle('is-has-active', anyActive);
    if (dotEl) dotEl.style.display = anyActive ? 'inline-block' : 'none';
    if (lblEl) {
      const isKs2Mode = document.body.classList.contains('ks2-mode-active');
      lblEl.textContent = isKs2Mode ? 'Reading Help' : 'Display & Access';
      if (triggerBtn) {
        triggerBtn.setAttribute(
          'aria-label',
          isKs2Mode ? 'Reading Help settings' : 'Display & Access settings',
        );
      }
    }
  };
  if (typeof window !== 'undefined') {
    window.syncDisplayAccessBadge = syncDisplayAccessBadge;
  }

  // Lightweight Typing Mode header toggle shim (hydrates full laptop_mode.js lazily on click)
  const laptopModeBtn = document.getElementById('btn-laptop-mode');
  const typingActivePill = document.getElementById('btn-typing-mode-active-pill');
  const applyLiteLaptopModeUi = (enabled) => {
    document.body.classList.toggle('hh-laptop-mode-active', enabled);
    if (laptopModeBtn) {
      laptopModeBtn.classList.toggle('active', enabled);
      laptopModeBtn.classList.toggle('is-active', enabled);
      laptopModeBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const lbl = document.getElementById('laptop-mode-label');
      if (lbl) lbl.textContent = enabled ? 'Typing Mode: ON' : 'Typing Mode';
    }
    if (typingActivePill) {
      typingActivePill.style.display = enabled ? 'inline-flex' : 'none';
    }
    syncDisplayAccessBadge();
  };
  try {
    if (localStorage.getItem('hh_laptop_mode_enabled') === 'true') {
      applyLiteLaptopModeUi(true);
    }
  } catch (_) {}
  const onLiteLaptopToggle = (forceDisable = false) => {
    if (window.hhLaptopMode) return; // Full laptop_mode.js handler already bound
    let cur = false;
    try {
      cur = localStorage.getItem('hh_laptop_mode_enabled') === 'true';
    } catch (_) {}
    const next = forceDisable ? false : !cur;
    try {
      localStorage.setItem('hh_laptop_mode_enabled', next ? 'true' : 'false');
    } catch (_) {}
    applyLiteLaptopModeUi(next);
    import('./engine/laptop_mode.js')
      .then((m) => {
        if (typeof m.initGlobalLaptopModeHeader === 'function') m.initGlobalLaptopModeHeader();
        if (
          next &&
          typeof m.initLaptopModeForLesson === 'function' &&
          window.currentActiveLesson &&
          document.getElementById('content-area')
        ) {
          m.initLaptopModeForLesson({
            container: document.getElementById('content-area'),
            unitData: window.currentUnitData || null,
            unitId: window.currentUnitId || '',
            lesson: window.currentActiveLesson,
            lessonIndex: Number(window.currentLessonIndex || 0),
          });
        }
      })
      .catch(() => {});
  };
  if (laptopModeBtn && laptopModeBtn.dataset.hhLiteLaptopBound !== '1') {
    laptopModeBtn.dataset.hhLiteLaptopBound = '1';
    laptopModeBtn.addEventListener('click', () => onLiteLaptopToggle(false));
  }
  if (typingActivePill && typingActivePill.dataset.hhLiteLaptopBound !== '1') {
    typingActivePill.dataset.hhLiteLaptopBound = '1';
    typingActivePill.addEventListener('click', () => onLiteLaptopToggle(true));
  }

  // Unified Display & Access Popover legacy fallback (native popover="auto" handles modern browsers)
  const displayAccessBtn = document.getElementById('btn-display-access');
  const displayAccessPopover = document.getElementById('display-access-popover');
  if (displayAccessBtn && displayAccessPopover) {
    if (supportsNativePopover) {
      displayAccessPopover.addEventListener('toggle', (e) => {
        displayAccessBtn.setAttribute('aria-expanded', e.newState === 'open' ? 'true' : 'false');
      });
    } else {
      displayAccessPopover.style.display = 'none';
      displayAccessBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = displayAccessPopover.style.display === 'none';
        displayAccessPopover.style.display = opening ? 'block' : 'none';
        displayAccessBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!displayAccessBtn.contains(e.target) && !displayAccessPopover.contains(e.target)) {
          displayAccessPopover.style.display = 'none';
          displayAccessBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  // Compact Teacher Tools Dropdown Popover (aria-expanded sync + auto-close on selection + fallback)
  const teacherToolsBtn = document.getElementById('btn-header-teacher-tools');
  const teacherToolsPopover = document.getElementById('teacher-tools-popover');
  if (teacherToolsBtn && teacherToolsPopover) {
    if (supportsNativePopover) {
      teacherToolsPopover.addEventListener('toggle', (e) => {
        teacherToolsBtn.setAttribute('aria-expanded', e.newState === 'open' ? 'true' : 'false');
      });
    } else {
      teacherToolsPopover.style.display = 'none';
      teacherToolsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = teacherToolsPopover.style.display === 'none';
        teacherToolsPopover.style.display = opening ? 'block' : 'none';
        teacherToolsBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!teacherToolsBtn.contains(e.target) && !teacherToolsPopover.contains(e.target)) {
          teacherToolsPopover.style.display = 'none';
          teacherToolsBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && teacherToolsPopover.style.display !== 'none') {
          teacherToolsPopover.style.display = 'none';
          teacherToolsBtn.setAttribute('aria-expanded', 'false');
          teacherToolsBtn.focus();
        }
      });
    }
    teacherToolsPopover.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) {
        hideHeaderPopover(teacherToolsPopover);
        teacherToolsBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Bind theme selector clicks (both sidebar dots and Display & Access popover)
  const themeNames = { primary: 'Default', desert: 'Sand', space: 'Space', coral: 'Coral' };
  const savedThemeInit = safeGetStorage('history_theme', 'primary') || 'primary';
  const themeLabelInit = document.getElementById('theme-toggle-label');
  if (themeLabelInit) themeLabelInit.textContent = themeNames[savedThemeInit] || 'Default';
  document
    .querySelectorAll(`.theme-btn[data-theme="${savedThemeInit}"]`)
    .forEach((b) => b.classList.add('active'));

  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const themeName = e.currentTarget.getAttribute('data-theme');
      state.theme = themeName;
      document.documentElement.setAttribute('data-theme', themeName);
      safeSetStorage('history_theme', themeName);

      // Update active class
      document.querySelectorAll('.theme-btn').forEach((b) => b.classList.remove('active'));
      document
        .querySelectorAll(`.theme-btn[data-theme="${themeName}"]`)
        .forEach((b) => b.classList.add('active'));

      const label = document.getElementById('theme-toggle-label');
      if (label) label.textContent = themeNames[themeName] || 'Default';
      hideHeaderPopover(document.getElementById('theme-popover'));
    });
  });

  // SEN / Dyslexia Mode Toggle Button in Header
  const btnDyslexia = document.getElementById('btn-dyslexia');
  if (btnDyslexia) {
    // Restore initial state from localStorage
    const savedSen = safeGetStorage('sen_mode', '') === 'true';
    if (savedSen) {
      document.body.classList.add('sen-mode');
      btnDyslexia.classList.add('active');
      btnDyslexia.title = 'SEN / Dyslexia Mode: ACTIVE (Click to return to Standard Mode)';
    }

    btnDyslexia.addEventListener('click', () => {
      document.body.classList.toggle('sen-mode');
      const isSen = document.body.classList.contains('sen-mode');
      safeSetStorage('sen_mode', isSen ? 'true' : 'false');
      btnDyslexia.classList.toggle('active', isSen);
      btnDyslexia.title = isSen
        ? 'Easy Read Mode: ON (Click to return to Standard Font)'
        : 'Toggle Easy Read Mode (Warm cream background & dyslexia-friendly font)';
      syncDisplayAccessBadge();
    });
  }

  // Coloured Page Tint Controller (Visual Stress & Dyslexia)
  const overlayBtn = document.getElementById('btn-overlay-toggle');
  const overlayPopover = document.getElementById('overlay-popover');
  const overlayLabel = document.getElementById('overlay-toggle-label');

  const OVERLAYS = {
    none: { id: 'none', label: 'Off', class: '' },
    blue: { id: 'blue', label: 'Blue', class: 'overlay-blue' },
    yellow: { id: 'yellow', label: 'Yellow', class: 'overlay-yellow' },
    green: { id: 'green', label: 'Mint', class: 'overlay-green' },
    rose: { id: 'rose', label: 'Peach', class: 'overlay-rose' },
  };

  function applyReadingOverlay(overlayId, persist = true) {
    const config = OVERLAYS[overlayId] || OVERLAYS.none;

    // Clear all previous overlay classes on body and documentElement
    Object.values(OVERLAYS).forEach((o) => {
      if (o.class) {
        document.body.classList.remove(o.class);
        document.documentElement.classList.remove(o.class);
      }
    });

    if (config.class) {
      document.body.classList.add(config.class);
      document.documentElement.classList.add(config.class);
    }

    if (overlayBtn) {
      overlayBtn.classList.toggle('active', overlayId !== 'none');
      if (overlayId === 'blue') {
        overlayBtn.style.borderColor = '#0284c7';
        overlayBtn.style.color = '#0369a1';
        overlayBtn.style.background = '#e0f2fe';
      } else if (overlayId === 'yellow') {
        overlayBtn.style.borderColor = '#ca8a04';
        overlayBtn.style.color = '#854d0e';
        overlayBtn.style.background = '#fef9c3';
      } else if (overlayId === 'green') {
        overlayBtn.style.borderColor = '#16a34a';
        overlayBtn.style.color = '#166534';
        overlayBtn.style.background = '#dcfce7';
      } else if (overlayId === 'rose') {
        overlayBtn.style.borderColor = '#e11d48';
        overlayBtn.style.color = '#9f1239';
        overlayBtn.style.background = '#ffe4e6';
      } else {
        overlayBtn.style.borderColor = '';
        overlayBtn.style.color = '';
        overlayBtn.style.background = '';
      }
    }

    if (overlayLabel) {
      overlayLabel.textContent = config.label;
    }

    // Highlight active option in popover
    document.querySelectorAll('.overlay-option-btn').forEach((btn) => {
      const isSelected = btn.getAttribute('data-overlay') === overlayId;
      btn.classList.toggle('selected', isSelected);
    });

    if (persist) {
      safeSetStorage('reading_overlay', overlayId);
    }
    syncDisplayAccessBadge();
  }

  window.setReadingOverlay = applyReadingOverlay;

  // Restore saved overlay on boot
  const savedOverlay = safeGetStorage('reading_overlay', 'none') || 'none';
  applyReadingOverlay(savedOverlay, false);

  // Bind overlay option buttons unconditionally (works inside unified Display & Access popover)
  document.querySelectorAll('.overlay-option-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const overlayId = e.currentTarget.getAttribute('data-overlay');
      applyReadingOverlay(overlayId, true);
      hideHeaderPopover(overlayPopover);
    });
  });

  syncDisplayAccessBadge();
  if (typeof MutationObserver !== 'undefined' && document.body) {
    new MutationObserver(() => syncDisplayAccessBadge()).observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }

  if (overlayBtn && overlayPopover && !supportsNativePopover) {
    overlayPopover.style.display = 'none';
    overlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = overlayPopover.style.display === 'block';
      overlayPopover.style.display = isVisible ? 'none' : 'block';
      hideHeaderPopover(document.getElementById('theme-popover'));
    });
    document.addEventListener('click', (e) => {
      if (!overlayBtn.contains(e.target) && !overlayPopover.contains(e.target)) {
        overlayPopover.style.display = 'none';
      }
    });
  }

  // Mobile navigation drawer toggle
  const menuToggle = document.getElementById('sidebar-toggle-btn');
  const sidebar = document.getElementById('app-sidebar');
  if (menuToggle && sidebar) {
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      document.body.appendChild(overlay);
    }

    const toggleSidebar = () => {
      sidebar.classList.toggle('mobile-open');
      overlay.classList.toggle('active');
    };

    menuToggle.addEventListener('click', toggleSidebar);
    overlay.addEventListener('click', toggleSidebar);

    const closeBtn = document.getElementById('sidebar-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
      });
    }

    // Auto-close on mobile via delegation so dynamic unit links also close the drawer
    sidebar.addEventListener('click', (e) => {
      if (window.innerWidth >= 933) return;
      if (e.target && e.target.closest('#nav-lessons-chevron')) return;
      const lessonsBtn = e.target && e.target.closest('#nav-lessons');
      if (lessonsBtn) {
        const tree = document.getElementById('sidebar-lessons-tree');
        if (tree && tree.children.length > 0) return;
      }
      if (e.target && e.target.closest('.nav-item, .sidebar-back-to-hub-btn, .sidebar-unit-card')) {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
      }
    });

    document.querySelectorAll('#mob-nav-home, #mob-nav-quizzing').forEach((item) => {
      item.addEventListener('click', () => {
        if (window.innerWidth < 933) {
          sidebar.classList.remove('mobile-open');
          overlay.classList.remove('active');
        }
      });
    });
  }

  // Render Sidebar Units
  refreshSidebarUnits();
}

// Active Unit Highlighting in Lower Sidebar (keeps Key Stage accordions collapsed by default)
window.highlightActiveSidebarUnit = function (unitId, activeLessonIndex = null) {
  // Remove any legacy lesson trees in unit catalog to prevent duplication with top workspace
  document
    .querySelectorAll('#sidebar-unit-links .sidebar-lessons-tree')
    .forEach((el) => el.remove());

  if (!unitId) {
    document.querySelectorAll('#sidebar-unit-links .nav-item').forEach((el) => {
      el.classList.remove('active-unit-tree-item');
    });
    return;
  }

  let targetId = unitId;
  if (targetId === 'gcse_middle_east_1945_1995_new') targetId = 'cme_new';
  if (targetId === 'gcse_usa_1954_1975') targetId = 'usa';
  if (targetId === 'gcse_elizabethan_england') targetId = 'eee';
  if (targetId === 'great_war_v2') targetId = 'great_war';

  document.querySelectorAll('#sidebar-unit-links .nav-item').forEach((el) => {
    const elId = el.getAttribute('data-unit-id');
    if (elId === targetId) {
      el.classList.add('active-unit-tree-item');
      const parentAccordion = el.closest('.accordion-content');
      const parentHeader = parentAccordion ? parentAccordion.previousElementSibling : null;
      if (parentAccordion && parentHeader && parentHeader.classList.contains('sidebar-accordion-toggle')) {
        parentHeader.setAttribute(
          'aria-expanded',
          parentAccordion.style.display === 'block' ? 'true' : 'false',
        );
      }
    } else {
      el.classList.remove('active-unit-tree-item');
    }
  });

  if (typeof window.highlightActiveSidebarLesson === 'function' && activeLessonIndex !== null) {
    window.highlightActiveSidebarLesson(activeLessonIndex);
  }
};

window.highlightActiveSidebarLesson = function (lessonIndex) {
  const topTree = document.getElementById('sidebar-lessons-tree');
  const chevron = document.getElementById('nav-lessons-chevron');
  const navLessons = document.getElementById('nav-lessons');
  const hasLesson = typeof lessonIndex === 'number' && !Number.isNaN(lessonIndex) && lessonIndex >= 0;

  if (hasLesson && topTree && topTree.children.length > 0) {
    topTree.style.display = 'flex';
    if (chevron) chevron.style.transform = 'rotate(180deg)';
    if (navLessons) navLessons.setAttribute('aria-expanded', 'true');
  }

  document.querySelectorAll('.sidebar-lesson-item').forEach((el) => {
    const idx = parseInt(el.getAttribute('data-lesson-index'), 10);
    if (hasLesson && idx === lessonIndex) {
      el.classList.add('active');
      try {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (e) {}
    } else {
      el.classList.remove('active');
    }
  });
};
