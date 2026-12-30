/**
 * HistoryStep Multi-Audience Role-Switcher Hub (/schools/)
 * Calm 5-band anti-bloat showcase:
 *   Band 1: Split above-the-fold hero + playable 1:39 flagship walkthrough (existing media untouched)
 *   Band 2: URL-synced Role Switcher (?for=secondary|primary|teacher|international|home-ed)
 *   Band 3: 3-tab micro-demo videos (preload="none") + 6 live feature proofs + white-label cover preview
 *   Band 4: Forwardable SLT, Ofsted & Privacy Approval Pack (real live links only)
 *   Band 5: Collapsed full-course directory (<details>) + free-sharing closing card
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES, getCourseDirectoryCounts, isInternationalPathname } from './data/seo_routes.js';
import { SCHOOLS_TEACHER_GUIDE_SAMPLES } from './data/schools_teacher_guide_samples.js';
import { resolvePdfUrl, resolveVideoUrl } from './engine/assets.js';
import { renderTeacherHubSubnav } from './ks3_pathway_planner.js';

const VERIFIED_STATS = {
  lessons: 841,
  pdfs: 2763,
  audioTracks: 41516,
  sourceTours: 2451,
  museumCloseLooks: 330,
  libraryStories: 212,
  plateTabs: 156,
  registeredSources: 9965,
  verifiedAssets: 9721,
  keyPeopleUnits: 67,
  stepIntoTrips: 4,
  galleryArtworks: 64,
  trioUnits: 43,
  trioCards: 621,
  trioBacks: 5589,
};

const ROLE_ALIASES = {
  secondary: 'secondary',
  hod: 'secondary',
  hods: 'secondary',
  mat: 'secondary',
  mats: 'secondary',
  ks3: 'secondary',
  gcse: 'secondary',
  revision: 'secondary',
  recap: 'secondary',
  trio: 'secondary',
  shorts: 'secondary',
  primary: 'primary',
  ks1: 'primary',
  ks2: 'primary',
  teacher: 'teacher',
  teachers: 'teacher',
  ect: 'teacher',
  classroom: 'teacher',
  international: 'international',
  igcse: 'international',
  cambridge: 'international',
  cie: 'international',
  '4hi1': 'international',
  'home-ed': 'home-ed',
  homeed: 'home-ed',
  parent: 'home-ed',
  parents: 'home-ed',
  ehe: 'home-ed',
};

const GRADING_SCALES = {
  '5-band': ['Emerging', 'Developing', 'Secure', 'Mastering', 'Exceptional'],
  '9-1': ['Grade 1–3', 'Grade 4–5', 'Grade 6–7', 'Grade 8–9'],
  mastery: ['Foundation', 'Expected', 'Greater Depth'],
  blank: ['_____', '_____', '_____'],
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveInitialRole(override) {
  if (override && ROLE_ALIASES[String(override).trim().toLowerCase()]) {
    return ROLE_ALIASES[String(override).trim().toLowerCase()];
  }
  if (typeof window === 'undefined') return 'secondary';
  try {
    const raw = (new URLSearchParams(window.location.search).get('for') || '').trim().toLowerCase();
    if (ROLE_ALIASES[raw]) return ROLE_ALIASES[raw];
    if (isInternationalPathname(window.location.pathname)) return 'international';
    return 'secondary';
  } catch {
    return 'secondary';
  }
}

function renderCoursePills(routes) {
  return routes
    .map(
      (r) => `
      <a
        href="/${escapeHtml(r.slug)}/"
        class="schools-course-pill"
        onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(r.unitId)}');}"
      >
        <span class="schools-course-board">${escapeHtml(r.examBoard)}</span>
        <span class="schools-course-name">${escapeHtml(r.heading)}</span>
      </a>`,
    )
    .join('');
}

function formatSeekTime(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function resolveTeacherCopyHref(rawPath) {
  if (!rawPath) return '#';
  if (rawPath.startsWith('/pdfs/')) return resolvePdfUrl(rawPath);
  return rawPath;
}

function renderTeacherGuideBody(stageId) {
  const sample = SCHOOLS_TEACHER_GUIDE_SAMPLES[stageId] || SCHOOLS_TEACHER_GUIDE_SAMPLES.ks2;
  const copyUrl = resolveTeacherCopyHref(sample.teacherCopyPath);
  return `
    <div class="schools-tg-header">
      <div>
        <span class="schools-tg-badge">${escapeHtml(sample.stageBadge)}</span>
        <h1 id="schools-tg-title" class="schools-tg-title">${escapeHtml(sample.lessonTitle)}</h1>
        <p class="schools-tg-unit">${escapeHtml(sample.unitTitle)} &bull; Read-Only Guide Excerpt</p>
      </div>
      <form method="dialog">
        <button type="submit" value="close" class="schools-tg-close" autofocus aria-label="Close Teacher Guide">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          <span>Close</span>
        </button>
      </form>
    </div>

    <div class="schools-tg-scroll">
      <section class="schools-tg-block" aria-labelledby="tg-primer-heading">
        <h2 id="tg-primer-heading" class="schools-tg-block-title">
          <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
          <span>Subject-Knowledge Primer (Non-Specialist Ready)</span>
        </h2>
        <p class="schools-tg-text">${escapeHtml(sample.subjectPrimer)}</p>
      </section>

      <section class="schools-tg-block" aria-labelledby="tg-plan-heading">
        <h2 id="tg-plan-heading" class="schools-tg-block-title">
          <i class="fa-solid fa-clock" aria-hidden="true"></i>
          <span>Suggested Sequence</span>
        </h2>
        <ol class="schools-tg-plan-list">
          ${sample.lessonPlan
            .map(
              (step) => `
            <li class="schools-tg-plan-item">
              <span class="schools-tg-time">${escapeHtml(step.time)}</span>
              <div>
                <strong>${escapeHtml(step.title)}:</strong>
                <span>${escapeHtml(step.detail)}</span>
              </div>
            </li>`,
            )
            .join('')}
        </ol>
      </section>

      <section class="schools-tg-block" aria-labelledby="tg-myths-heading">
        <h2 id="tg-myths-heading" class="schools-tg-block-title">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <span>Misconceptions to Catch Early</span>
        </h2>
        <div class="schools-tg-myths">
          ${sample.misconceptions
            .map(
              (m) => `
            <div class="schools-tg-myth-card">
              <p class="schools-tg-myth-line"><strong>Common mix-up:</strong> ${escapeHtml(m.myth)}</p>
              <p class="schools-tg-reality-line"><strong>Key point:</strong> ${escapeHtml(m.reality)}</p>
            </div>`,
            )
            .join('')}
        </div>
      </section>

      <section class="schools-tg-block schools-tg-discussion" aria-labelledby="tg-discuss-heading">
        <h2 id="tg-discuss-heading" class="schools-tg-block-title">
          <i class="fa-solid fa-comments" aria-hidden="true"></i>
          <span>Class Discussion Check &amp; Model Answer</span>
        </h2>
        <p class="schools-tg-text"><strong>Ask the class:</strong> ${escapeHtml(sample.discussionPrompt.question)}</p>
        <p class="schools-tg-text schools-tg-model"><strong>Strong answer:</strong> ${escapeHtml(sample.discussionPrompt.modelAnswer)}</p>
      </section>
    </div>

    <div class="schools-tg-footer">
      <a href="${escapeHtml(copyUrl)}" target="_blank" rel="noopener" class="schools-btn schools-btn-primary">
        <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
        <span>${escapeHtml(sample.teacherCopyLabel)}</span>
      </a>
      <form method="dialog">
        <button type="submit" value="close" class="schools-btn schools-btn-light">Close Preview</button>
      </form>
    </div>
  `;
}

function attachTablistEdgeFadeFallback(root) {
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) {
    return;
  }
  if (typeof IntersectionObserver === 'undefined') return;
  root.querySelectorAll('.schools-tablist').forEach((scroller) => {
    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'more-start' : 'more-end',
            intersectionRatio < 1,
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' },
    );
    observer.observe(first);
    observer.observe(last);
  });
}

function wireTabGroup(root, { tablistSelector, onActivate }) {
  const tablist = root.querySelector(tablistSelector);
  if (!tablist) return null;
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return null;
  const panelIds = new Set(tabs.map((t) => t.dataset.panelId).filter(Boolean));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]')).filter((p) =>
    panelIds.has(p.id),
  );

  const activateTab = (nextTab, { focusTab = false, userInitiated = false } = {}) => {
    if (!nextTab) return;
    const targetPanelId = nextTab.dataset.panelId;
    tabs.forEach((t) => {
      const isSelected = t === nextTab;
      t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      t.tabIndex = isSelected ? 0 : -1;
    });
    panels.forEach((panel) => {
      if (panel.id === targetPanelId) {
        panel.removeAttribute('hidden');
        panel.tabIndex = 0;
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
        panel.querySelectorAll('video').forEach((v) => {
          try {
            v.pause();
          } catch {
            // ignore
          }
        });
      }
    });
    try {
      nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } catch {
      // ignore
    }
    if (focusTab) nextTab.focus();
    if (typeof onActivate === 'function') onActivate(nextTab, { userInitiated });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab, { userInitiated: true }));
    tab.addEventListener('keydown', (e) => {
      let targetIdx = null;
      if (e.key === 'ArrowRight') targetIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') targetIdx = 0;
      else if (e.key === 'End') targetIdx = tabs.length - 1;
      if (targetIdx !== null) {
        e.preventDefault();
        activateTab(tabs[targetIdx], { focusTab: true, userInitiated: true });
      }
    });
  });

  panels.forEach((panel) => {
    panel.addEventListener('beforematch', () => {
      const matchTab = tabs.find((t) => t.dataset.panelId === panel.id);
      if (matchTab) activateTab(matchTab, { userInitiated: true });
    });
  });

  return { tabs, activateTab };
}

function wireShowcaseInteractions(root, { roleDemoDefaults, pilotMetaByRole }) {
  if (!root) return;

  // 1. Smooth in-page anchor links
  root.querySelectorAll('a[href^="#schools-"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href') || '';
      const targetId = hash.slice(1);
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (targetId === 'schools-tour') {
        const video = root.querySelector('#schools-tour-video');
        if (video && typeof video.play === 'function') {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        }
      }
    });
  });

  // 1b. Deep-link scroll for #schools-revision-trio or ?for=revision|recap|trio|shorts
  try {
    const forParam = (new URLSearchParams(window.location.search).get('for') || '').trim().toLowerCase();
    const wantsTrio =
      window.location.hash === '#schools-revision-trio' ||
      ['revision', 'recap', 'trio', 'shorts'].includes(forParam);
    if (wantsTrio) {
      const trioEl = root.querySelector('#schools-revision-trio');
      if (trioEl) {
        setTimeout(() => {
          trioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  } catch {
    // ignore
  }

  // 2. Flagship 1:39 tour play overlay & chapter seek controls
  const tourVideo = root.querySelector('#schools-tour-video');
  const playOverlay = root.querySelector('#schools-tour-play-overlay');
  const chapterBtns = Array.from(root.querySelectorAll('.schools-chapter-btn'));
  if (tourVideo && playOverlay) {
    const hideOverlay = () => playOverlay.classList.add('is-hidden');
    const showOverlay = () => playOverlay.classList.remove('is-hidden');
    playOverlay.addEventListener('click', () => {
      hideOverlay();
      if (typeof tourVideo.play === 'function') {
        const playPromise = tourVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
      }
    });
    tourVideo.addEventListener('play', hideOverlay);
    tourVideo.addEventListener('playing', hideOverlay);
    tourVideo.addEventListener('ended', showOverlay);
  }
  if (tourVideo && chapterBtns.length) {
    const syncActiveChapter = () => {
      const t = tourVideo.currentTime || 0;
      let activeIdx = 0;
      chapterBtns.forEach((btn, idx) => {
        const startSec = Number(btn.dataset.seek || 0);
        if (t >= startSec - 0.15) activeIdx = idx;
      });
      chapterBtns.forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === activeIdx);
        btn.setAttribute('aria-pressed', idx === activeIdx ? 'true' : 'false');
      });
    };

    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const seekTo = Number(btn.dataset.seek || 0);
        try {
          tourVideo.currentTime = seekTo;
        } catch {
          // ignore
        }
        const playPromise = tourVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        syncActiveChapter();
      });
    });

    tourVideo.addEventListener('timeupdate', syncActiveChapter);
    tourVideo.addEventListener('seeked', syncActiveChapter);
  }

  // 3. Band 3 Micro-Demo tabs
  let userPickedDemo = false;
  const demoController = wireTabGroup(root, {
    tablistSelector: '#schools-demo-tablist',
    onActivate: (_tab, { userInitiated }) => {
      if (userInitiated) userPickedDemo = true;
    },
  });

  // 4. Band 2 URL-synced Role Switcher
  const pilotCtaLink = root.querySelector('#schools-pilot-mailto');
  const pilotCtaLabel = root.querySelector('#schools-pilot-mailto-label');
  const syncPilotCta = (roleId) => {
    const meta = pilotMetaByRole[roleId] || pilotMetaByRole.secondary;
    if (pilotCtaLink && meta) pilotCtaLink.href = meta.mailto;
    if (pilotCtaLabel && meta) pilotCtaLabel.textContent = meta.footerCtaLabel || meta.ctaLabel;
  };

  wireTabGroup(root, {
    tablistSelector: '#schools-role-tablist',
    onActivate: (tab, { userInitiated }) => {
      const roleId = tab.dataset.role;
      if (!roleId) return;
      syncPilotCta(roleId);

      // Update ?for= query param without adding browser history noise
      if (userInitiated && window.history && typeof window.history.replaceState === 'function') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('for', roleId);
          window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
        } catch {
          // ignore
        }
      }

      // Gently auto-feature the best-matching micro-demo unless the visitor clicked one manually
      if (!userPickedDemo && demoController) {
        const targetDemoId = roleDemoDefaults[roleId] || 'print';
        const matchDemoTab = demoController.tabs.find((t) => t.dataset.demo === targetDemoId);
        if (matchDemoTab) demoController.activateTab(matchDemoTab, { userInitiated: false });
      }
    },
  });

  attachTablistEdgeFadeFallback(root);

  // 5. Client-side White-Label Booklet Cover Preview (preset buttons only — zero input/storage)
  const deptTarget = root.querySelector('#schools-wl-dept-name');
  const scaleContainer = root.querySelector('#schools-wl-scale-pills');
  const copyWlBtn = root.querySelector('#schools-wl-copy-btn');
  const copyWlLabel = root.querySelector('#schools-wl-copy-label');
  let selectedDept = 'The History Department';
  let selectedScale = '5-band';

  const renderWlPreview = () => {
    if (deptTarget) {
      deptTarget.textContent = selectedDept;
      deptTarget.setAttribute('data-department-name', selectedDept);
    }
    if (scaleContainer) {
      const labels = GRADING_SCALES[selectedScale] || GRADING_SCALES['5-band'];
      scaleContainer.setAttribute('data-ks3-scale', selectedScale);
      scaleContainer.innerHTML = labels
        .map((l) => `<span class="schools-wl-scale-pill">${escapeHtml(l)}</span>`)
        .join('');
    }
  };

  root.querySelectorAll('[data-wl-dept]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDept = btn.getAttribute('data-wl-dept') || 'The History Department';
      root.querySelectorAll('[data-wl-dept]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderWlPreview();
    });
  });

  root.querySelectorAll('[data-wl-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedScale = btn.getAttribute('data-wl-scale') || '5-band';
      root.querySelectorAll('[data-wl-scale]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderWlPreview();
    });
  });

  if (copyWlBtn) {
    copyWlBtn.addEventListener('click', async () => {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://historystep.co.uk';
      const params = new URLSearchParams();
      if (selectedDept !== 'The History Department') params.set('school', selectedDept);
      if (selectedScale !== '5-band') params.set('grading', selectedScale);
      const query = params.toString();
      const previewUrl = `${origin}/${query ? `?${query}` : ''}`;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(previewUrl);
        }
        if (copyWlLabel) copyWlLabel.textContent = 'Link copied';
        setTimeout(() => {
          if (copyWlLabel) copyWlLabel.textContent = 'Copy link';
        }, 2000);
      } catch {
        if (copyWlLabel) copyWlLabel.textContent = 'Ready to share';
        setTimeout(() => {
          if (copyWlLabel) copyWlLabel.textContent = 'Copy link';
        }, 2000);
      }
    });
  }

  // 6. One-Click Copy Email buttons beside mailto: CTAs (zero server/storage/GDPR footprint)
  root.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const addr = btn.getAttribute('data-copy-email') || 'contact@historystep.co.uk';
      const labelEl = btn.querySelector('span');
      const iconEl = btn.querySelector('i');
      const origLabel = btn.dataset.origLabel || labelEl?.textContent || 'Copy email';
      btn.dataset.origLabel = origLabel;
      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(addr);
          copied = true;
        }
      } catch {
        copied = false;
      }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = addr;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          copied = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch {
          copied = false;
        }
      }
      btn.classList.toggle('is-copied', copied);
      if (labelEl) labelEl.textContent = copied ? `Copied: ${addr}` : addr;
      if (iconEl) iconEl.className = copied ? 'fa-solid fa-check' : 'fa-regular fa-copy';
      clearTimeout(btn._hhCopyTimer);
      btn._hhCopyTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (labelEl) labelEl.textContent = origLabel;
        if (iconEl) iconEl.className = 'fa-regular fa-copy';
      }, 2200);
    });
  });

  // 7. Interactive Sub-Preview Switcher (KS1 vs KS2 inside Primary Role Panel)
  root.querySelectorAll('.schools-subpreview-toggle').forEach((group) => {
    const panel = group.closest('.schools-role-panel');
    if (!panel) return;
    const btns = Array.from(group.querySelectorAll('[data-subpreview-btn]'));
    const thumbLink = panel.querySelector('.schools-spread-thumb-link');
    const thumbImg = panel.querySelector('.schools-spread-thumb');
    const thumbCap = panel.querySelector('.schools-thumb-caption');
    const primaryBtn = panel.querySelector('[data-role-primary-pdf]');
    const secondaryBtn = panel.querySelector('[data-role-secondary-action]');
    const guideBtn = panel.querySelector('[data-open-teacher-guide]');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-subpreview-btn');
        const cfg = group._subPreviewData?.[key];
        if (!cfg) return;
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (thumbLink) {
          thumbLink.href = cfg.primaryPdf.url;
          thumbLink.setAttribute('aria-label', cfg.primaryPdf.label);
        }
        if (thumbImg) {
          thumbImg.src = cfg.thumb;
          thumbImg.alt = cfg.thumbAlt;
          thumbImg.classList.toggle('is-spread-contain', Boolean(cfg.thumbContain));
        }
        if (thumbCap) thumbCap.textContent = cfg.thumbCaption;
        if (primaryBtn) {
          primaryBtn.href = cfg.primaryPdf.url;
          const pSpan = primaryBtn.querySelector('span');
          if (pSpan) pSpan.textContent = cfg.primaryPdf.label;
        }
        if (secondaryBtn) {
          secondaryBtn.href = cfg.secondaryAction.href;
          secondaryBtn.setAttribute('data-unit-id', cfg.secondaryAction.unitId || '');
          if (cfg.secondaryAction.unitId) {
            secondaryBtn.setAttribute(
              'onclick',
              `if(window.switchView){event.preventDefault();window.switchView('lessons','${cfg.secondaryAction.unitId}');}`,
            );
          } else {
            secondaryBtn.removeAttribute('onclick');
          }
          const sSpan = secondaryBtn.querySelector('span');
          if (sSpan) sSpan.textContent = cfg.secondaryAction.label;
        }
        if (guideBtn) {
          guideBtn.setAttribute('data-open-teacher-guide', cfg.guideKey);
          const gSpan = guideBtn.querySelector('span');
          if (gSpan) gSpan.textContent = cfg.guideLabel;
        }
      });
    });
  });

  // 8. Native Teacher Guide Modal (<dialog closedby="any">)
  const tgDialog = root.querySelector('#schools-teacher-guide-dialog');
  const tgContent = root.querySelector('#schools-tg-content');
  if (tgDialog && tgContent) {
    root.querySelectorAll('[data-open-teacher-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stageId = btn.getAttribute('data-open-teacher-guide') || 'ks2';
        tgContent.innerHTML = renderTeacherGuideBody(stageId);
        if (typeof tgDialog.showModal === 'function') {
          tgDialog.showModal();
        } else {
          tgDialog.setAttribute('open', '');
        }
      });
    });

    tgDialog.addEventListener('close', () => {
      tgDialog.returnValue = '';
    });

    // Fallback light dismiss for browsers without <dialog closedby="any">
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = tgDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      tgDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e);
      });
      tgDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) tgDialog.close();
        pressedOutside = false;
      });
    }
  }
}

export function renderSchoolsShowcase(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const ks1Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 1'));
  const ks2Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 2'));
  const primaryRoutes = [...ks1Routes, ...ks2Routes];
  const ks3Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
  const gcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('GCSE'));
  const igcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('IGCSE'));
  const edexcelRoutes = gcseRoutes.filter((r) => r.examBoard.includes('Edexcel'));
  const aqaRoutes = gcseRoutes.filter((r) => r.examBoard.includes('AQA'));
  const ocrRoutes = gcseRoutes.filter((r) => r.examBoard.includes('OCR'));
  const igcseCieCount = igcseRoutes.filter((r) => !r.examBoard.includes('Edexcel')).length;
  const igcseEdexcelCount = igcseRoutes.filter((r) => r.examBoard.includes('Edexcel')).length;
  const dirCounts = getCourseDirectoryCounts();
  const totalCourses = dirCounts.total;
  const secondaryCount = ks3Routes.length + gcseRoutes.length;

  const initialRole = resolveInitialRole(options?.initialRoleOverride);
  const roleDemoDefaults = {
    secondary: 'print',
    teacher: 'print',
    primary: 'audio',
    international: 'audio',
    'home-ed': 'audio',
  };
  const initialDemo = roleDemoDefaults[initialRole] || 'print';

  // Verified v2 real-motion British-voiced media & same-origin WebVTT captions
  const tourVideoUrl = resolveVideoUrl('/video/schools_showcase/historystep_schools_tour_v2.mp4?v=75b');
  const demoPrintUrl = resolveVideoUrl('/video/schools_showcase/demo_lesson_to_print_v2.mp4?v=75b');
  const demoAudioUrl = resolveVideoUrl('/video/schools_showcase/demo_send_eal_audio_v2.mp4?v=75b');
  const demoMuseumUrl = resolveVideoUrl('/video/schools_showcase/demo_museum_gallery_stepinto_v2.mp4');

  // Verified live PDFs on disk (including 3 new institutional forwardable PDFs)
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/historystep_whole_school_course_catalogue.pdf');
  const dpoSummaryPdf = resolvePdfUrl('/pdfs/historystep_school_dpo_safeguarding_summary.pdf');
  const hodBriefPdf = resolvePdfUrl('/pdfs/historystep_teacher_hod_brief.pdf');
  const ks1StorybookPdf = resolvePdfUrl('/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_storybook.pdf');
  const ks1CarpetSlidesPdf = resolvePdfUrl('/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_carpet_slides.pdf');
  const ks1FloorbookPdf = resolvePdfUrl('/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_floorbook_topic_pack.pdf');
  const ks1QuickCardPdf = resolvePdfUrl('/pdfs/ks1_great_fire_of_london/ks1_great_fire_of_london_teacher_quick_card.pdf');
  const ks2EgyptTextbookPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_textbook.pdf');
  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const weimarSheetPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf');
  const weimarTrioPackPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany_1min_revision_pack.pdf');
  const weimarTrioCardsPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany_1min_revision_cards.pdf');
  const aqaArmada2027PackPdf = resolvePdfUrl('/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2027_spanish_armada_pack.pdf');
  const cie20cTextbookPdf = resolvePdfUrl('/pdfs/cie_20c_core_textbook.pdf');
  const igcseEdexcelGermanyPdf = resolvePdfUrl('/pdfs/igcse_edexcel_germany_textbook.pdf');

  const tourChapters = [
    { seek: 0, title: 'Zero-Login Library', detail: 'KS1 to GCSE & IGCSE' },
    { seek: 18, title: 'Print & Covers', detail: `${VERIFIED_STATS.pdfs.toLocaleString()} matched PDFs` },
    { seek: 31, title: 'British Studio Audio', detail: 'Live SEND & EAL sample' },
    { seek: 51, title: 'Guides & Grade 9', detail: 'ECT primer & Weimar WAGOLL' },
    { seek: 64, title: 'Two-Voice Museum Proof', detail: 'Armada, Museum & Step Into' },
  ];

  const roleConfigs = [
    {
      id: 'secondary',
      tabLabel: 'Secondary HoDs',
      tabSub: 'KS3–GCSE',
      tag: `Secondary Heads of Department & MATs • ${secondaryCount} Courses (${ks3Routes.length} KS3 + ${gcseRoutes.length} GCSE)`,
      title: 'Cut department workload without sacrificing subject rigour',
      pain: `Stop stitching together mismatched worksheets before every term. Align KS3 and GCSE (${edexcelRoutes.length} Edexcel, ${aqaRoutes.length} AQA, ${ocrRoutes.length} OCR) around verified museum archives, printable booklets, and page-matched Teacher Copies.`,
      thumb: '/images/schools_showcase/sample_gcse_edexcel_weimar_trio_spread.webp',
      thumbContain: true,
      thumbAlt: 'Edexcel GCSE Weimar & Nazi Germany Lesson 1 workbook spread paired with a full-colour duplex A5 1-Min Revision Card',
      thumbCaption: 'Sample: Edexcel GCSE Weimar Lesson 1 workbook spread paired with a duplex A5 1-Min Revision Card (monochrome test front + colour explained back).',
      primaryPdf: { url: weimarSheetPdf, label: 'Open Weimar L1 PDF' },
      secondaryAction: {
        href: '/weimar-nazi-germany/',
        unitId: 'weimar_nazi_germany',
        label: 'Open Live Lesson',
        icon: 'fa-chalkboard',
      },
      guideKey: 'edexcel',
      guideLabel: 'Read Teacher Guide',
      extras: [
        { label: 'Weimar 1-Min Pack PDF', href: weimarTrioPackPdf, external: true },
        { label: 'Weimar A5 Cards PDF', href: weimarTrioCardsPdf, external: true },
        { label: 'Live Hide & Blurt Player', href: '/weimar-nazi-germany/?recap=lesson_1_1' },
        { label: 'KS3 Interwar PDF', href: interwarSheetPdf, external: true },
        { label: 'AQA 2027 Armada Pack', href: aqaArmada2027PackPdf, external: true },
        { label: 'Read AQA Site Guide', guideKey: 'aqa-ocr' },
      ],
      points: [
        { icon: 'fa-layer-group', title: '4-Tier Print & Digital', body: `${VERIFIED_STATS.pdfs.toLocaleString()} compiled PDFs: Textbooks, Workbooks, QR Retrieval Packs, ${VERIFIED_STATS.trioUnits}/${VERIFIED_STATS.trioUnits} GCSE & IGCSE 1-Min Revision Trios, and unseen mocks with Grade 9 models.` },
        { icon: 'fa-chalkboard-user', title: 'ECT & Cover Safety', body: 'Every lesson pairs a subject primer, 50-minute plan, misconceptions, and page-matched Teacher Copy.' },
        { icon: 'fa-palette', title: 'White-Label Covers', body: 'Put your school or trust name on booklet covers and match your exact KS3 grading scale.' },
        { icon: 'fa-landmark', title: 'Verified Museum Archives', body: `Rotating AQA 2027–2029 site packs and ${VERIFIED_STATS.registeredSources.toLocaleString()} registered museum & archive entries in the Rights Register.` },
      ],
      ctaLabel: 'Plan Your KS3 → GCSE Pathway',
      ctaHref: '/planner/',
      ctaOnclick: "if(window.switchView){event.preventDefault();window.switchView('planner');}",
      ctaIcon: 'fa-route',
      footerCtaLabel: 'Email Feedback or Request',
      mailto: 'mailto:contact@historystep.co.uk?subject=HistoryStep%20Secondary%20Teacher%20Feedback',
    },
    {
      id: 'primary',
      tabLabel: 'Primary',
      tabSub: 'KS1–KS2',
      tag: `Primary Leads & Non-Specialists • ${primaryRoutes.length} Courses (${ks1Routes.length} KS1 + ${ks2Routes.length} KS2)`,
      title: 'Confident, age-safe Primary History — no specialist degree required',
      pain: 'Teach National Curriculum History once a week without Sunday-night researching or worrying whether a topic spills into older secondary content. Every primary unit stays strictly isolated for Years 1–6.',
      defaultSubPreview: 'ks1',
      subPreviews: {
        ks1: {
          label: `KS1 · ${ks1Routes.length} Units (Ages 5–7)`,
          thumb: '/images/schools_showcase/sample_ks1_great_fire_storybook.webp',
          thumbContain: true,
          thumbAlt: 'Illustrated double-page storybook spread from Key Stage 1 Great Fire of London',
          thumbCaption: 'Sample: KS1 Great Fire of London illustrated storybook — paired with Carpet Slides, Floorbook Pack, Table Cards & Teacher Quick Card.',
          primaryPdf: { url: ks1StorybookPdf, label: 'Open KS1 Storybook PDF' },
          secondaryAction: {
            href: '/ks1-great-fire-of-london/',
            unitId: 'ks1_great_fire_of_london',
            label: 'Open Live KS1 Lesson',
            icon: 'fa-chalkboard',
          },
          guideKey: 'ks1',
          guideLabel: 'Read KS1 Quick Guide',
        },
        ks2: {
          label: `KS2 · ${ks2Routes.length} Units (Ages 7–11)`,
          thumb: '/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp',
          thumbContain: true,
          thumbAlt: 'Double-page spread from Key Stage 2 Ancient Egypt 16-page illustrated textbook showing Nile Valley photo and reference map',
          thumbCaption: 'Sample: KS2 Ancient Egypt 16-page illustrated reading book (Nile Valley photo + custom map).',
          primaryPdf: { url: ks2EgyptTextbookPdf, label: 'Open KS2 Textbook PDF' },
          secondaryAction: {
            href: '/ks2-ancient-egypt/',
            unitId: 'ks2_ancient_egypt',
            label: 'Open Live KS2 Lesson',
            icon: 'fa-chalkboard',
          },
          guideKey: 'ks2',
          guideLabel: 'Read KS2 Primary Guide',
        },
      },
      thumb: '/images/schools_showcase/sample_ks1_great_fire_storybook.webp',
      thumbContain: true,
      thumbAlt: 'Illustrated double-page storybook spread from Key Stage 1 Great Fire of London',
      thumbCaption: 'Sample: KS1 Great Fire of London illustrated storybook — paired with Carpet Slides, Floorbook Pack, Table Cards & Teacher Quick Card.',
      primaryPdf: { url: ks1StorybookPdf, label: 'Open KS1 Storybook PDF' },
      secondaryAction: {
        href: '/ks1-great-fire-of-london/',
        unitId: 'ks1_great_fire_of_london',
        label: 'Open Live KS1 Lesson',
        icon: 'fa-chalkboard',
      },
      guideKey: 'ks1',
      guideLabel: 'Read KS1 Quick Guide',
      extras: [
        { label: 'KS1 Carpet Slides (PDF)', href: ks1CarpetSlidesPdf, external: true },
        { label: 'KS1 Floorbook Pack (PDF)', href: ks1FloorbookPdf, external: true },
        { label: 'Toys & Living Memory (Y1)', href: '/ks1-toys-homes-seaside/', unitId: 'ks1_toys_homes_seaside' },
        { label: 'Nurses: Nightingale & Seacole (Y2)', href: '/ks1-nurses-nightingale-seacole/', unitId: 'ks1_nurses_who_changed_history' },
      ],
      points: [
        { icon: 'fa-fire-flame-curved', title: '6 KS1 Units + 12 KS2 Units', body: 'Complete story-first Year 1–2 curriculum (Living Memory, Local Postboxes, Castles, Great Fire, Nurses & Flight) plus 12 KS2 units.' },
        { icon: 'fa-book-open', title: 'Illustrated Books + Audio', body: 'KS1 storybooks, carpet slides & floorbooks plus 16-page KS2 books paired with warm British studio narration.' },
        { icon: 'fa-lightbulb', title: 'Non-Specialist Support', body: 'Clear subject primers, ready-to-teach lesson steps, quick checks, and common mix-ups.' },
        { icon: 'fa-shield-halved', title: 'Primary Safeguarding Fence', body: `Strict separation from Secondary topics, with Step Into: 1666 London (KS1) & Wartime London (KS2) plus age-safe stories in The Library.` },
      ],
      ctaLabel: 'Explore Primary Courses',
      ctaHref: '/ks1-great-fire-of-london/',
      ctaOnclick: "if(window.switchView){event.preventDefault();window.switchView('lessons','ks1_great_fire_of_london');}",
      ctaIcon: 'fa-compass',
      footerCtaLabel: 'Email a Primary Question',
      mailto: 'mailto:contact@historystep.co.uk?subject=HistoryStep%20Primary%20KS1-KS2%20Question',
    },
    {
      id: 'teacher',
      tabLabel: 'Teachers & ECTs',
      tabSub: 'Tomorrow',
      tag: `Classroom Teachers & Early Career Teachers • Zero Setup`,
      title: 'Ready for Period 3 tomorrow — zero logins, zero prep panic',
      pain: 'No class codes, no seating spreadsheets, no late-night slide building. Share a single link straight to Google Classroom or Microsoft Teams, print the double-page sheet, and teach mixed-ability classes with confidence.',
      thumb: '/images/schools_showcase/sample_ks3_interwar_spread.webp',
      thumbContain: true,
      thumbAlt: 'Double-page pupil spread for KS3 Interwar Dictatorships Lesson 1 showing structured notes and regime comparison task',
      thumbCaption: 'Sample: KS3 Interwar Dictatorships Lesson 1 — left-hand guided notes + right-hand comparison task.',
      primaryPdf: { url: interwarSheetPdf, label: 'Open KS3 Spread PDF' },
      secondaryAction: {
        href: '/interwar-dictatorships-second-world-war-1919-1945/',
        unitId: 'interwar_ww2',
        label: 'Open Live Lesson',
        icon: 'fa-chalkboard',
      },
      guideKey: 'ks3',
      guideLabel: 'Read ECT Teacher Guide',
      extras: [
        { label: 'Try 1-Min Hide & Blurt', href: '/weimar-nazi-germany/?recap=lesson_1_1' },
        { label: 'Weimar A5 Cards PDF', href: weimarTrioCardsPdf, external: true },
        { label: 'Try Weimar L1 PDF', href: weimarSheetPdf, external: true },
        { label: 'Explore Catch the AI Lab', href: '/research-labs/evidence-audit/' },
      ],
      points: [
        { icon: 'fa-tablet-screen-button', title: '1-Tap iPad Teacher Mode', body: 'Zero-login lesson sharing plus Whiteboard Spotlight and teacher controls right from a portrait iPad.' },
        { icon: 'fa-print', title: 'Sheet + Worked Teacher Copy', body: 'Print a crisp black-and-white double-page spread and follow the page-matched answer copy live.' },
        { icon: 'fa-universal-access', title: 'SEND & Laptop Coach Lens', body: 'Calm Read, Easy Read, gentle page tints, and local-only writing feedback with instant document export.' },
        { icon: 'fa-wand-magic-sparkles', title: 'Built-In Class Hooks', body: `1-Min Revision Trios (${VERIFIED_STATS.trioCards} Hide & Blurt audio cards + A5 duplex decks), Two-Voice Gallery tours (${VERIFIED_STATS.galleryArtworks}), Catch the AI, and map-to-photo plates.` },
      ],
      ctaLabel: 'Share 1-Page Dept Guide (PDF)',
      ctaHref: hodBriefPdf,
      ctaExternal: true,
      ctaIcon: 'fa-file-pdf',
      footerCtaLabel: 'Email Teacher Feedback',
      mailto: 'mailto:contact@historystep.co.uk?subject=HistoryStep%201-Page%20Department%20Guide%20Feedback',
    },
    {
      id: 'international',
      tabLabel: 'International',
      tabSub: 'IGCSE',
      tag: `International Schools • ${igcseRoutes.length} Complete IGCSE Courses (${igcseCieCount} Cambridge + ${igcseEdexcelCount} Edexcel)`,
      title: 'UK-calibre IGCSE History built for EAL cohorts — zero overseas shipping',
      pain: 'Stop paying heavy freight fees for static textbooks every autumn. Give multilingual learners and newly arriving teachers word-locked Cambridge 0470/0977 and Pearson Edexcel 4HI1 courses with instant local printing and full British narration.',
      thumb: '/images/schools_showcase/sample_igcse_cie_20c_spread.webp',
      thumbContain: true,
      thumbAlt: 'Double-page pupil workbook spread from Cambridge IGCSE 0470 20th Century Core',
      thumbCaption: 'Sample: Cambridge IGCSE 0470/0977 Option B Core pupil workbook spread (ready to print locally).',
      primaryPdf: { url: cie20cTextbookPdf, label: 'Open Cambridge 0470 PDF' },
      secondaryAction: {
        href: '/cambridge-igcse-20th-century-core-1919-1989/',
        unitId: 'cie_20c_core',
        label: 'Open Live 0470 Lesson',
        icon: 'fa-chalkboard',
      },
      guideKey: 'international',
      guideLabel: 'Read IGCSE Teacher Guide',
      extras: [
        { label: 'Edexcel 4HI1 Germany PDF', href: igcseEdexcelGermanyPdf, external: true },
        { label: 'Live 4HI1 Germany', href: '/edexcel-igcse-germany-1918-1945/', unitId: 'igcse_edexcel_germany' },
      ],
      points: [
        { icon: 'fa-globe', title: '11 IGCSE Courses Ready', body: `5 Cambridge 0470/0977 units (Core, Germany, Russia, USA, WWI) plus 6 Edexcel 4HI1 units (incl. Medicine & WWI).` },
        { icon: 'fa-headphones', title: 'Built-In EAL Superpower', body: `${VERIFIED_STATS.audioTracks.toLocaleString()} British studio audio tracks, click-to-open glossaries, Calm Read, and Laptop Coach Lens.` },
        { icon: 'fa-laptop', title: 'Print Locally or 1-to-1', body: 'Zero overseas shipping delays — run completely digitally on Chromebooks/iPads or print PDFs on site.' },
        { icon: 'fa-user-check', title: 'Fast New-Staff Onboarding', body: 'Lesson primers, exact board mark schemes (incl. zero-SPaG Cambridge guidance), and unseen mocks.' },
      ],
      ctaLabel: 'Open Cambridge 0470 Core',
      ctaHref: '/cambridge-igcse-20th-century-core-1919-1989/',
      ctaOnclick: "if(window.switchView){event.preventDefault();window.switchView('lessons','cie_20c_core');}",
      ctaIcon: 'fa-globe',
      footerCtaLabel: 'Email an IGCSE Question',
      mailto: 'mailto:contact@historystep.co.uk?subject=HistoryStep%20International%20IGCSE%20Question',
    },
    {
      id: 'home-ed',
      tabLabel: 'Parents & Home Ed',
      tabSub: '5–16',
      tag: `UK Home Education & Supporting Families • Years 1–11`,
      title: 'A calm, secular, museum-verified History path from ages 5 to 16',
      pain: 'Calm, museum-verified history with zero adverts or account sign-ups. Mix printable illustrated booklets, studio read-aloud stories, and private-candidate GCSE or IGCSE courses at a pace that suits your child.',
      thumb: '/images/schools_showcase/sample_ks1_great_fire_storybook.webp',
      thumbContain: true,
      thumbAlt: 'Illustrated double-page storybook spread from the KS1 Great Fire of London unit',
      thumbCaption: 'Sample: KS1 Great Fire of London illustrated storybook — one of 6 complete KS1 units (ages 5–7).',
      primaryPdf: { url: '/home-ed/', label: 'Open Full Home-Ed Guide', sameTab: true, icon: 'fa-house-user' },
      secondaryAction: {
        href: '/library/',
        viewName: 'library',
        label: `The Library (${VERIFIED_STATS.libraryStories})`,
        icon: 'fa-book-open',
      },
      guideKey: 'home-ed',
      guideLabel: 'Family Quick Guide',
      extras: [
        { label: 'KS2 Ancient Egypt Book PDF', href: ks2EgyptTextbookPdf, external: true },
        { label: 'Step Into Field Trips', href: '/#step-into', viewName: 'step-into' },
      ],
      points: [
        { icon: 'fa-route', title: 'Years 1–11 Roadmap', body: `Calm progression across ${totalCourses} courses — including exact-spec GCSE and IGCSE for private exam candidates.` },
        { icon: 'fa-feather', title: 'Calm, SEND-First Design', body: 'Calm Read, gentle page tints, British studio narration, and Laptop Mode drafts saved only on your device.' },
        { icon: 'fa-building-columns', title: 'Real Archives & Stories', body: `Curated museum & archive plates, ${VERIFIED_STATS.libraryStories} read-aloud stories in The Library, and ${VERIFIED_STATS.stepIntoTrips} narrated Step Into field trips.` },
        { icon: 'fa-ban', title: 'Zero Logins, Zero Ads', body: 'Open directly in one click or print booklets for quiet screen-free study at the kitchen table.' },
      ],
      ctaLabel: 'Open Home-Ed Guide',
      ctaHref: '/home-ed/',
      ctaIcon: 'fa-house-user',
      footerCtaLabel: 'Ask a Home-Ed Question',
      mailto: 'mailto:contact@historystep.co.uk?subject=HistoryStep%20Home%20Education%20Question',
    },
  ];

  const pilotMetaByRole = Object.fromEntries(
    roleConfigs.map((rc) => [rc.id, { ctaLabel: rc.ctaLabel, footerCtaLabel: rc.footerCtaLabel || rc.ctaLabel, mailto: rc.mailto }]),
  );

  const demoTabs = [
    {
      id: 'print',
      label: 'Print & Copy',
      poster: '/images/schools_showcase/poster_lesson_to_print_v2.webp?v=75b',
      src: demoPrintUrl,
      captions: '/captions/schools_showcase/demo_lesson_to_print_v2.vtt',
      ariaLabel: '22-second preview showing how a digital lesson pairs with a printable spread and Teacher Copy',
      caption: '22s preview: live lesson paired with a photocopy-ready double-page spread and Weimar KT1 Teacher Copy.',
    },
    {
      id: 'audio',
      label: 'Audio & Coach',
      poster: '/images/schools_showcase/poster_send_eal_audio_v2.webp?v=75b',
      src: demoAudioUrl,
      captions: '/captions/schools_showcase/demo_send_eal_audio_v2.vtt',
      ariaLabel: '24-second preview showing British studio audio, Calm Read, and accessible reading controls',
      caption: '24s preview: real British studio narration, Calm Read, page tints, and accessible scaffolds for SEND & EAL.',
    },
    {
      id: 'museum',
      label: 'Museum & Gallery',
      poster: '/images/schools_showcase/poster_museum_gallery_stepinto_v2.webp',
      src: demoMuseumUrl,
      captions: '/captions/schools_showcase/demo_museum_gallery_stepinto_v2.vtt',
      ariaLabel: '36-second preview of Step Into field trips, Museum V2, and the Two-Voice Armada Portrait dialogue',
      caption: '36s preview: Step Into field trips, Museum V2 artefacts, and two-voice Armada Portrait dialogue.',
    },
  ];

  const liveProofCards = [
    {
      title: 'KS3 → GCSE Planner',
      count: 'Free Tool',
      icon: 'fa-route',
      desc: 'Pick your GCSE papers to map all 23 KS3 units into a coherent Year 7–9 Spiral Mastery plan.',
      href: '/planner/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('planner');}",
    },
    {
      title: 'The Library',
      count: `${VERIFIED_STATS.libraryStories} stories`,
      icon: 'fa-book-open-reader',
      desc: 'British-voiced KS2 & KS3 read-aloud companions and printable anthologies.',
      href: '/library/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('library');}",
    },
    {
      title: 'Museum V2',
      count: `${VERIFIED_STATS.museumCloseLooks} close-looks`,
      icon: 'fa-building-columns',
      desc: 'Interactive artefact collection with curated historian audio guides.',
      href: '/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('museum');}",
    },
    {
      title: 'Step Into',
      count: `${VERIFIED_STATS.stepIntoTrips} field trips`,
      icon: 'fa-street-view',
      desc: 'Narrated 1666 London, Wartime London, Ypres & Divided Berlin journeys with then-and-now views.',
      href: '/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('step-into');}",
    },
    {
      title: 'Key People v2',
      count: `${VERIFIED_STATS.keyPeopleUnits} units`,
      icon: 'fa-users',
      desc: 'Verified portraits, group profiles, and side-by-side Compare Two cards.',
      href: '/weimar-nazi-germany/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('lessons','weimar_nazi_germany');}",
    },
    {
      title: 'Visual Relay',
      count: `${VERIFIED_STATS.plateTabs} plates`,
      icon: 'fa-map-location-dot',
      desc: 'Multi-tab archival plates with interactive map-to-photo toggles.',
      href: '/ks2-ancient-egypt/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('lessons','ks2_ancient_egypt');}",
    },
    {
      title: 'Catch the AI',
      count: 'Evidence Audit',
      icon: 'fa-scale-balanced',
      desc: 'Source-backed claim-checking lab built for media & source literacy.',
      href: '/research-labs/evidence-audit/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('research-labs',null,false,{lab:'audit'});}",
    },
    {
      title: 'Praise Postcards',
      count: '296 plates',
      icon: 'fa-award',
      desc: 'Free KS1–GCSE Public Domain museum postcards with audio-story QRs and zero student PII.',
      href: '/praise-postcards/',
    },
  ];

  const activePilot = pilotMetaByRole[initialRole] || pilotMetaByRole.secondary;

  const isIntlActive =
    initialRole === 'international' &&
    typeof window !== 'undefined' &&
    isInternationalPathname(window.location.pathname);

  container.innerHTML = `
    <article class="schools-showcase-wrap" aria-labelledby="schools-hero-heading">
      ${renderTeacherHubSubnav(isIntlActive ? 'international' : 'schools')}

      <!-- BAND 1: Split Above-the-Fold Hero + Playable 1:39 Tour -->
      <section class="schools-hero">
        <span id="schools-tour" class="schools-anchor-alias" aria-hidden="true"></span>
        <div class="schools-hero-grid">
          <div class="schools-hero-copy">
            <div class="schools-hero-eyebrow">
              <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
              <span>100% free &bull; Built by a UK teacher to share &bull; Zero logins</span>
            </div>
            <h1 id="schools-hero-heading" class="schools-hero-title">
              Free history lessons, printable sheets, and teacher guides &mdash; KS1 to GCSE &amp; IGCSE
            </h1>
            <p class="schools-hero-lead">
              <strong>${totalCourses} free courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) across KS1, KS2, KS3, UK GCSE (Edexcel, AQA &amp; OCR), and <strong>${igcseRoutes.length} International GCSE units</strong> (Cambridge 0470/0977 &amp; Edexcel 4HI1) &mdash; zero subscriptions, zero ads, British studio audio, and verified museum archives.
            </p>
            <div class="schools-hero-actions">
              <a
                href="/planner/"
                class="schools-btn schools-btn-primary"
                onclick="if(window.switchView){event.preventDefault();window.switchView('planner');}"
              >
                <i class="fa-solid fa-route" aria-hidden="true"></i>
                <span>Plan Your KS3 &rarr; GCSE Pathway</span>
              </a>
              <a href="#schools-tour" class="schools-btn schools-btn-glass">
                <i class="fa-solid fa-circle-play" aria-hidden="true"></i>
                <span>Watch 1:39 Tour</span>
              </a>
              <a
                href="/"
                class="schools-btn schools-btn-glass"
                onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}"
              >
                <i class="fa-solid fa-compass" aria-hidden="true"></i>
                <span>Browse All ${totalCourses} Courses</span>
              </a>
            </div>
            <div class="schools-hero-metrics" aria-label="Verified live platform scale">
              <div class="schools-metric">
                <strong>${totalCourses}</strong>
                <span>Courses (KS1–IGCSE)</span>
              </div>
              <div class="schools-metric">
                <strong>${VERIFIED_STATS.lessons.toLocaleString()}</strong>
                <span>Enquiry lessons</span>
              </div>
              <div class="schools-metric">
                <strong>${VERIFIED_STATS.pdfs.toLocaleString()}</strong>
                <span>Print-ready PDFs</span>
              </div>
              <div class="schools-metric">
                <strong>${VERIFIED_STATS.museumCloseLooks}</strong>
                <span>Museum close-looks</span>
              </div>
            </div>
          </div>

          <div class="schools-hero-media">
            <div class="schools-featured-player-wrap">
              <video
                id="schools-tour-video"
                controls
                preload="metadata"
                playsinline
                width="1280"
                height="720"
                poster="/images/schools_showcase/poster_schools_tour_v2.webp?v=75"
                aria-label="1 minute 39 second HistoryStep walkthrough for educators and school leaders"
              >
                <source src="${escapeHtml(tourVideoUrl)}" type="video/mp4" />
                <track kind="captions" src="/captions/schools_showcase/historystep_schools_tour_v2.vtt?v=75" srclang="en-GB" label="English (UK)" default />
              </video>
              <button
                type="button"
                id="schools-tour-play-overlay"
                class="schools-video-play-overlay"
                aria-label="Play 1 minute 39 second educator walkthrough video"
              >
                <span class="schools-video-play-circle" aria-hidden="true">
                  <i class="fa-solid fa-play"></i>
                </span>
              </button>
            </div>
            <div class="schools-chapters-grid" role="group" aria-label="Jump to section in walkthrough video">
              ${tourChapters
                .map(
                  (ch, idx) => `
                <button
                  type="button"
                  class="schools-chapter-btn${idx === 0 ? ' is-active' : ''}"
                  data-seek="${escapeHtml(ch.seek)}"
                  aria-pressed="${idx === 0 ? 'true' : 'false'}"
                >
                  <span class="schools-chapter-time">${formatSeekTime(ch.seek)}</span>
                  <span class="schools-chapter-copy">
                    <strong>${escapeHtml(ch.title)}</strong>
                    <span>${escapeHtml(ch.detail)}</span>
                  </span>
                </button>`,
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 2: URL-Synced Multi-Audience Role Switcher -->
      <section id="schools-role-lens" class="schools-band-card" aria-labelledby="schools-role-heading">
        <span id="schools-try-tomorrow" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-pedagogy" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-sample-pack" class="schools-anchor-alias" aria-hidden="true"></span>

        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-role-heading" class="schools-section-heading">
              Who are you visiting as?
            </h2>
            <p class="schools-section-lead">
              Choose your role to see the four features, sample booklet, and guide built for your day.
            </p>
          </div>
        </div>

        <div id="schools-role-tablist" class="schools-tablist" role="tablist" aria-label="Choose your role">
          ${roleConfigs
            .map((rc) => {
              const selected = rc.id === initialRole;
              return `
            <button
              type="button"
              role="tab"
              id="role-tab-${escapeHtml(rc.id)}"
              class="schools-role-tab"
              data-role="${escapeHtml(rc.id)}"
              data-panel-id="role-panel-${escapeHtml(rc.id)}"
              aria-selected="${selected ? 'true' : 'false'}"
              tabindex="${selected ? '0' : '-1'}"
            >
              <span>${escapeHtml(rc.tabLabel)}</span>
              <span class="schools-tab-sub">${escapeHtml(rc.tabSub)}</span>
            </button>`;
            })
            .join('')}
        </div>

        <div class="schools-panels-stack">
          ${roleConfigs
            .map((rc) => {
              const selected = rc.id === initialRole;
              const secOnclick = rc.secondaryAction.unitId
                ? `if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(rc.secondaryAction.unitId)}');}`
                : rc.secondaryAction.viewName
                  ? `if(window.switchView){event.preventDefault();window.switchView('${escapeHtml(rc.secondaryAction.viewName)}');}`
                  : '';
              return `
            <div
              role="tabpanel"
              id="role-panel-${escapeHtml(rc.id)}"
              aria-labelledby="role-tab-${escapeHtml(rc.id)}"
              class="schools-role-panel is-${escapeHtml(rc.id)}"
              ${selected ? 'tabindex="0"' : 'hidden="until-found"'}
            >
              <div class="schools-role-panel-inner">
                <div class="schools-role-grid">
                  <div class="schools-role-preview">
                    ${
                      rc.subPreviews
                        ? `<div class="schools-subpreview-toggle" data-subpreview-for="${escapeHtml(rc.id)}" role="group" aria-label="Switch Primary sample stage">
                        ${Object.entries(rc.subPreviews)
                          .map(([spKey, spCfg]) => {
                            const spActive = spKey === (rc.defaultSubPreview || 'ks1');
                            return `<button type="button" class="schools-subpreview-btn${spActive ? ' is-active' : ''}" data-subpreview-btn="${escapeHtml(spKey)}" aria-pressed="${spActive ? 'true' : 'false'}">${escapeHtml(spCfg.label)}</button>`;
                          })
                          .join('')}
                      </div>`
                        : ''
                    }
                    <a
                      href="${escapeHtml(rc.primaryPdf.url)}"
                      ${rc.primaryPdf.sameTab ? '' : 'target="_blank" rel="noopener"'}
                      class="schools-spread-thumb-link"
                      aria-label="${escapeHtml(rc.primaryPdf.label)}"
                    >
                      <img
                        src="${escapeHtml(rc.thumb)}"
                        alt="${escapeHtml(rc.thumbAlt)}"
                        width="1200"
                        height="750"
                        loading="${selected ? 'eager' : 'lazy'}"
                        class="schools-spread-thumb${rc.thumbContain ? ' is-spread-contain' : ''}"
                      />
                    </a>
                    <p class="schools-thumb-caption">${escapeHtml(rc.thumbCaption)}</p>
                    <div class="schools-role-ctas">
                      <a
                        href="${escapeHtml(rc.primaryPdf.url)}"
                        ${rc.primaryPdf.sameTab ? '' : 'target="_blank" rel="noopener"'}
                        class="schools-btn schools-btn-primary"
                        data-role-primary-pdf="true"
                      >
                        <i class="fa-solid ${escapeHtml(rc.primaryPdf.icon || 'fa-file-pdf')}" aria-hidden="true"></i>
                        <span>${escapeHtml(rc.primaryPdf.label)}</span>
                      </a>
                      <a
                        href="${escapeHtml(rc.secondaryAction.href)}"
                        class="schools-btn schools-btn-light"
                        data-role-secondary-action="true"
                        ${rc.secondaryAction.unitId ? `data-unit-id="${escapeHtml(rc.secondaryAction.unitId)}"` : ''}
                        ${secOnclick ? `onclick="${secOnclick}"` : ''}
                      >
                        <i class="fa-solid ${escapeHtml(rc.secondaryAction.icon || 'fa-chalkboard')}" aria-hidden="true"></i>
                        <span>${escapeHtml(rc.secondaryAction.label)}</span>
                      </a>
                      <button
                        type="button"
                        class="schools-btn schools-btn-outline"
                        data-open-teacher-guide="${escapeHtml(rc.guideKey)}"
                      >
                        <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
                        <span>${escapeHtml(rc.guideLabel)}</span>
                      </button>
                    </div>
                    ${
                      rc.extras && rc.extras.length
                        ? `<div class="schools-role-extras">
                        <span>More:</span>
                        ${rc.extras
                          .map((ex) => {
                            if (ex.guideKey) {
                              return `<button type="button" class="schools-inline-link" style="background:none;border:none;padding:0;font:inherit;cursor:pointer;" data-open-teacher-guide="${escapeHtml(ex.guideKey)}">${escapeHtml(ex.label)}</button>`;
                            }
                            const exOnclick = ex.unitId
                              ? `onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(ex.unitId)}');}"`
                              : ex.viewName
                                ? `onclick="if(window.switchView){event.preventDefault();window.switchView('${escapeHtml(ex.viewName)}');}"`
                                : '';
                            return `<a href="${escapeHtml(ex.href)}"${ex.external ? ' target="_blank" rel="noopener"' : ''} class="schools-inline-link" ${exOnclick}>${escapeHtml(ex.label)}</a>`;
                          })
                          .join(' &middot; ')}
                      </div>`
                        : ''
                    }
                  </div>

                  <div class="schools-role-copy">
                    <span class="schools-sample-tag">${escapeHtml(rc.tag)}</span>
                    <h3 class="schools-role-title">${escapeHtml(rc.title)}</h3>
                    <p class="schools-role-pain">${escapeHtml(rc.pain)}</p>
                    <div class="schools-proof-grid-4">
                      ${rc.points
                        .map(
                          (pt) => `
                        <div class="schools-point-card">
                          <div class="schools-point-head">
                            <i class="fa-solid ${escapeHtml(pt.icon)}" aria-hidden="true"></i>
                            <span>${escapeHtml(pt.title)}</span>
                          </div>
                          <p>${escapeHtml(pt.body)}</p>
                        </div>`,
                        )
                        .join('')}
                    </div>
                    <div class="schools-role-cta-bar">
                      <a href="${escapeHtml(rc.ctaHref || rc.mailto)}"${rc.ctaExternal ? ' target="_blank" rel="noopener"' : ''}${rc.ctaOnclick ? ` onclick="${rc.ctaOnclick}"` : ''} class="schools-btn schools-btn-primary">
                        <i class="fa-solid ${escapeHtml(rc.ctaIcon || 'fa-paper-plane')}" aria-hidden="true"></i>
                        <span>${escapeHtml(rc.ctaLabel)}</span>
                      </a>
                      <button type="button" class="schools-btn schools-btn-light schools-copy-email-btn" data-copy-email="contact@historystep.co.uk" aria-label="Copy email address contact@historystep.co.uk">
                        <i class="fa-regular fa-copy" aria-hidden="true"></i>
                        <span>Copy email</span>
                      </button>
                      <a href="#schools-approval-pack" class="schools-inline-link">Leadership &amp; privacy docs &darr;</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </section>

      <!-- BAND 3: Beyond Worksheets — Micro-Demos, Live Proofs & White-Label Cover Preview -->
      <section id="schools-demos" class="schools-band-card" aria-labelledby="schools-beyond-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-beyond-heading" class="schools-section-heading">
              Beyond worksheets &mdash; live tools &amp; cultural capital
            </h2>
            <p class="schools-section-lead">
              Short previews alongside direct links to ${VERIFIED_STATS.libraryStories} read-aloud stories, ${VERIFIED_STATS.museumCloseLooks} museum close-looks, ${VERIFIED_STATS.stepIntoTrips} Step Into field trips, and Catch the AI.
            </p>
          </div>
        </div>

        <div id="schools-revision-trio" class="schools-trio-spotlight" aria-labelledby="schools-trio-heading">
          <div class="schools-trio-copy">
            <span class="schools-trio-badge">
              <i class="fa-solid fa-bolt" aria-hidden="true"></i>
              <span>ALL 5 BOARDS &middot; ${VERIFIED_STATS.trioUnits}/${VERIFIED_STATS.trioUnits} GCSE &amp; IGCSE UNITS</span>
            </span>
            <h3 id="schools-trio-heading" class="schools-trio-title">
              1-Min Revision Trios &mdash; ${VERIFIED_STATS.trioCards} lessons, ${VERIFIED_STATS.trioBacks.toLocaleString()} 1-to-1 card backs
            </h3>
            <p class="schools-trio-desc">
              Built for Year 11 form time, projector starters, and phone revision: zero-cookie Hide &amp; Blurt British studio audio player, saddle-stitch Revision Packs, and 1-cut duplex A5 Revision Cards.
            </p>
          </div>
          <div class="schools-trio-actions">
            <a href="/weimar-nazi-germany/?recap=lesson_1_1" class="schools-btn schools-btn-primary">
              <i class="fa-solid fa-headphones" aria-hidden="true"></i>
              <span>Try Hide &amp; Blurt Player</span>
            </a>
            <a href="${escapeHtml(weimarTrioPackPdf)}" target="_blank" rel="noopener" class="schools-btn schools-btn-light">
              <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
              <span>Sample Pack PDF</span>
            </a>
            <a href="${escapeHtml(weimarTrioCardsPdf)}" target="_blank" rel="noopener" class="schools-btn schools-btn-light">
              <i class="fa-solid fa-clone" aria-hidden="true"></i>
              <span>Sample A5 Cards PDF</span>
            </a>
          </div>
        </div>

        <div class="schools-band3-grid">
          <div>
            <div id="schools-demo-tablist" class="schools-tablist" role="tablist" aria-label="Choose a feature preview video">
              ${demoTabs
                .map((dt) => {
                  const selected = dt.id === initialDemo;
                  return `
                <button
                  type="button"
                  role="tab"
                  id="demo-tab-${escapeHtml(dt.id)}"
                  class="schools-demo-tab"
                  data-demo="${escapeHtml(dt.id)}"
                  data-panel-id="demo-panel-${escapeHtml(dt.id)}"
                  aria-selected="${selected ? 'true' : 'false'}"
                  tabindex="${selected ? '0' : '-1'}"
                >
                  ${escapeHtml(dt.label)}
                </button>`;
                })
                .join('')}
            </div>

            <div class="schools-panels-stack">
              ${demoTabs
                .map((dt) => {
                  const selected = dt.id === initialDemo;
                  return `
                <div
                  role="tabpanel"
                  id="demo-panel-${escapeHtml(dt.id)}"
                  aria-labelledby="demo-tab-${escapeHtml(dt.id)}"
                  ${selected ? 'tabindex="0"' : 'hidden="until-found"'}
                >
                  <div class="schools-demo-player-wrap">
                    <video
                      controls
                      preload="none"
                      playsinline
                      width="1280"
                      height="720"
                      poster="${escapeHtml(dt.poster)}"
                      aria-label="${escapeHtml(dt.ariaLabel)}"
                    >
                      <source src="${escapeHtml(dt.src)}" type="video/mp4" />
                      <track kind="captions" src="${escapeHtml(dt.captions)}" srclang="en-GB" label="English (UK)" default />
                    </video>
                  </div>
                  <p class="schools-demo-caption">${escapeHtml(dt.caption)}</p>
                </div>`;
                })
                .join('')}
            </div>
          </div>

          <div class="schools-mini-grid" aria-label="Explore live platform features">
            ${liveProofCards
              .map(
                (card) => `
              <a href="${escapeHtml(card.href)}" class="schools-mini-card" onclick="${card.onclick}">
                <div class="schools-mini-card-head">
                  <span class="schools-mini-card-title">
                    <i class="fa-solid ${escapeHtml(card.icon)}" aria-hidden="true"></i>
                    <span>${escapeHtml(card.title)}</span>
                  </span>
                  <span class="schools-mini-count">${escapeHtml(card.count)}</span>
                </div>
                <p>${escapeHtml(card.desc)}</p>
              </a>`,
              )
              .join('')}
          </div>
        </div>

        <!-- Compact Client-Side White-Label Booklet Cover Preview (presets only — zero storage) -->
        <div class="schools-whitelabel-bar" aria-label="Preview white-label booklet branding">
          <div class="schools-wl-controls">
            <div class="schools-wl-label-row">
              <strong>White-label booklet covers</strong>
              <span>Try preset branding &amp; KS3 grading scales (runs locally in your browser &mdash; nothing saved or sent).</span>
            </div>
            <div class="schools-wl-chip-groups">
              <div class="schools-wl-chip-row" role="group" aria-label="Choose department branding preset">
                <span class="schools-wl-row-label">Dept:</span>
                <button type="button" class="schools-wl-chip is-active" data-wl-dept="The History Department" aria-pressed="true">Default Dept</button>
                <button type="button" class="schools-wl-chip" data-wl-dept="Oakridge Academy" aria-pressed="false">Oakridge Academy</button>
                <button type="button" class="schools-wl-chip" data-wl-dept="Parkside Humanities" aria-pressed="false">Parkside Humanities</button>
              </div>
              <div class="schools-wl-chip-row" role="group" aria-label="Choose KS3 grading scale preset">
                <span class="schools-wl-row-label">Scale:</span>
                <button type="button" class="schools-wl-chip is-active" data-wl-scale="5-band" aria-pressed="true">5-Band</button>
                <button type="button" class="schools-wl-chip" data-wl-scale="9-1" aria-pressed="false">9–1</button>
                <button type="button" class="schools-wl-chip" data-wl-scale="mastery" aria-pressed="false">Mastery</button>
                <button type="button" class="schools-wl-chip" data-wl-scale="blank" aria-pressed="false">Blank</button>
                <button type="button" id="schools-wl-copy-btn" class="schools-wl-chip">
                  <i class="fa-solid fa-link" aria-hidden="true"></i>
                  <span id="schools-wl-copy-label">Copy link</span>
                </button>
              </div>
            </div>
          </div>

          <div class="schools-wl-cover" aria-live="polite">
            <div class="schools-wl-cover-top">
              <span>HistoryStep Booklet Cover</span>
              <span>KS3 Print Edition</span>
            </div>
            <div id="schools-wl-dept-name" class="schools-wl-cover-dept" data-department-name="The History Department">The History Department</div>
            <div id="schools-wl-scale-pills" class="schools-wl-cover-scale" data-ks3-scale="5-band">
              <span class="schools-wl-scale-pill">Emerging</span>
              <span class="schools-wl-scale-pill">Developing</span>
              <span class="schools-wl-scale-pill">Secure</span>
              <span class="schools-wl-scale-pill">Mastering</span>
              <span class="schools-wl-scale-pill">Exceptional</span>
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 4: Forwardable SLT, Ofsted & Privacy Approval Pack -->
      <section id="schools-approval-pack" class="schools-band-card" aria-labelledby="schools-approval-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-approval-heading" class="schools-section-heading">
              Ready to share with leadership &amp; your DPO
            </h2>
            <p class="schools-section-lead">
              Direct, auditable documents covering course breadth, privacy, safeguarding, and source rights.
            </p>
          </div>
        </div>

        <div class="schools-practitioner-bar">
          <div class="schools-practitioner-copy">
            <strong>Built by a practising UK History teacher to share freely &mdash; zero subscriptions, zero paywalls</strong>
            <p>
              No school licences, no sales calls, no locked demos, and no made-up testimonials. Built for real UK classrooms across Years 1&ndash;11 &mdash; open any of our ${totalCourses} live courses, printable Lesson 1 sheets, or ${VERIFIED_STATS.registeredSources.toLocaleString()} museum archive credits right now before sharing HistoryStep with colleagues or your DPO.
            </p>
          </div>
          <div class="schools-practitioner-links">
            <a href="/planner/" class="schools-inline-link" onclick="if(window.switchView){event.preventDefault();window.switchView('planner');}">KS3 &rarr; GCSE Planner</a>
            <a href="/" class="schools-inline-link" onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}">Inspect All ${totalCourses} Courses</a>
            <a href="/master_rights_register.html" class="schools-inline-link">Audit Rights Register</a>
            <a href="${escapeHtml(hodBriefPdf)}" target="_blank" rel="noopener" class="schools-inline-link">1-Page Dept Guide (PDF)</a>
          </div>
        </div>

        <div class="schools-proof-row">
          <div class="schools-proof-card">
            <div class="schools-proof-card-head">
              <span class="schools-proof-icon"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i></span>
              <h3>Whole-School Course Catalogue</h3>
            </div>
            <p>Printable 3-page summary across all ${dirCounts.total} courses (${dirCounts.ks1} KS1, ${dirCounts.ks2} KS2, ${dirCounts.ks3} KS3, ${dirCounts.gcse} GCSE &amp; ${dirCounts.igcse} IGCSE) — plus the KS1 Teacher Quick Card.</p>
            <div class="schools-proof-links">
              <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Course Catalogue (3p PDF)</a>
              <a href="${escapeHtml(hodBriefPdf)}" target="_blank" rel="noopener" class="schools-inline-link">1-Page Dept Guide (PDF)</a>
              <a href="${escapeHtml(ks1QuickCardPdf)}" target="_blank" rel="noopener" class="schools-inline-link">KS1 Quick Card (PDF)</a>
            </div>
          </div>

          <div class="schools-proof-card">
            <div class="schools-proof-card-head">
              <span class="schools-proof-icon is-green"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i></span>
              <h3>Privacy, Safeguarding &amp; Terms</h3>
            </div>
            <p>No student logins, no ads, strict KS1–KS2 separation from secondary content, and local-only Laptop Coach Lens drafts. Forward the 1-page DPO summary or review full policy pages.</p>
            <div class="schools-proof-links">
              <a href="${escapeHtml(dpoSummaryPdf)}" target="_blank" rel="noopener" class="schools-inline-link">1-Page DPO Summary (PDF)</a>
              <a href="/privacy" class="schools-inline-link">Privacy &amp; Cookies</a>
              <a href="/terms" class="schools-inline-link">Terms of Use</a>
              <a href="/about" class="schools-inline-link">About &amp; Standards</a>
            </div>
          </div>

          <div class="schools-proof-card">
            <div class="schools-proof-card-head">
              <span class="schools-proof-icon is-amber"><i class="fa-solid fa-scale-balanced" aria-hidden="true"></i></span>
              <h3>Source Provenance &amp; Rights Register</h3>
            </div>
            <p>${VERIFIED_STATS.registeredSources.toLocaleString()} registered source entries (${VERIFIED_STATS.verifiedAssets.toLocaleString()} verified assets) drawn from curated national museum &amp; archive collections with full public provenance.</p>
            <div class="schools-proof-links">
              <a href="/master_rights_register.html" class="schools-inline-link">Master Rights Register</a>
              <a href="/copyright" class="schools-inline-link">Copyright Policy</a>
            </div>
          </div>
        </div>
      </section>

      <!-- BAND 5: Collapsed 77-Course Directory + Free-Sharing Card -->
      <details id="schools-directory" class="schools-directory-details">
        <summary class="schools-directory-summary">
          <span class="schools-directory-summary-title">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i>
            <span>Browse all ${totalCourses} courses</span>
          </span>
          <span class="schools-directory-summary-meta">
            <span>${primaryRoutes.length} Primary (${ks1Routes.length} KS1 + ${ks2Routes.length} KS2) &bull; ${ks3Routes.length} KS3 &bull; ${gcseRoutes.length} GCSE &bull; ${igcseRoutes.length} IGCSE</span>
            <i class="fa-solid fa-chevron-down schools-directory-chevron" aria-hidden="true"></i>
          </span>
        </summary>

        <div class="schools-directory-body">
          <div class="schools-docs-bar">
            <span>Full printable overview:</span>
            <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Whole-School Course Catalogue (3p PDF)</a>
            <span>&middot;</span>
            <span>${VERIFIED_STATS.lessons.toLocaleString()} enquiry lessons &bull; ${VERIFIED_STATS.sourceTours.toLocaleString()} Guided Source Tours</span>
          </div>

          <div class="schools-directory-section" aria-label="Complete course directory">
            <div>
              <h2 class="schools-directory-heading">
                Primary History: KS1 (${ks1Routes.length} Units) &amp; KS2 (${ks2Routes.length} Units)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(primaryRoutes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                Key Stage 3: UK National Curriculum (${ks3Routes.length} Courses)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(ks3Routes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                Key Stage 4: GCSE (9&ndash;1) &mdash; Edexcel (${edexcelRoutes.length}), AQA (${aqaRoutes.length}) &amp; OCR Ancient History (${ocrRoutes.length})
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(gcseRoutes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                International GCSE (IGCSE) &mdash; Cambridge 0470/0977 (${igcseCieCount}) &amp; Edexcel 4HI1 (${igcseEdexcelCount})
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(igcseRoutes)}
              </div>
            </div>
          </div>
        </div>
      </details>

      <section class="schools-footer-card">
        <div class="schools-footer-copy">
          <h2 class="schools-card-title">
            Free to use and share &mdash; zero subscriptions, zero school licences
          </h2>
          <p class="schools-card-body">
            All ${totalCourses} courses (${VERIFIED_STATS.lessons} lessons), British studio audio, quizzes, Teacher Guides, and single-lesson printable sheets are completely free to use and share with zero student logins, zero adverts, and zero school paywalls. Email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link">contact@historystep.co.uk</a> with feedback, corrections, or topic requests.
          </p>
        </div>
        <div class="schools-footer-actions">
          <a
            href="/planner/"
            class="schools-btn schools-btn-primary"
            onclick="if(window.switchView){event.preventDefault();window.switchView('planner');}"
          >
            <i class="fa-solid fa-route" aria-hidden="true"></i>
            <span>Open KS3 &rarr; GCSE Planner</span>
          </a>
          <a
            href="https://www.youtube.com/@historystep"
            target="_blank"
            rel="noopener noreferrer"
            class="schools-btn schools-btn-light"
          >
            <i class="fa-brands fa-youtube" style="color: #dc2626;" aria-hidden="true"></i>
            <span>YouTube Channel</span>
          </a>
          <a
            id="schools-pilot-mailto"
            href="${escapeHtml(activePilot.mailto)}"
            class="schools-btn schools-btn-light"
          >
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            <span id="schools-pilot-mailto-label">${escapeHtml(activePilot.footerCtaLabel || 'Email Feedback')}</span>
          </a>
          <button
            type="button"
            class="schools-btn schools-btn-light schools-copy-email-btn"
            data-copy-email="contact@historystep.co.uk"
            aria-label="Copy email address contact@historystep.co.uk"
          >
            <i class="fa-regular fa-copy" aria-hidden="true"></i>
            <span>Copy email</span>
          </button>
        </div>
      </section>

      <p class="schools-quiet-signpost">
        <span>Revising as a pupil? <a href="/" class="schools-inline-link" onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}">Jump straight into all ${totalCourses} courses &rarr;</a></span>
        <span>&middot;</span>
        <span>Teaching IGCSE abroad? <a href="/international/" class="schools-inline-link">International Schools (IGCSE) &rarr;</a></span>
        <span>&middot;</span>
        <span>Home educating in the UK? <a href="/home-ed/" class="schools-inline-link">Home Education guide &rarr;</a></span>
      </p>

      <!-- Read-Only Teacher & Family Guide Modal (<dialog closedby="any">) -->
      <dialog id="schools-teacher-guide-dialog" class="schools-tg-dialog" closedby="any" aria-labelledby="schools-tg-title">
        <div id="schools-tg-content" class="schools-tg-content"></div>
      </dialog>
    </article>
  `;

  // Attach sub-preview configuration data cleanly onto toggle groups before wiring events
  roleConfigs.forEach((rc) => {
    if (!rc.subPreviews) return;
    const grp = container.querySelector(`.schools-subpreview-toggle[data-subpreview-for="${rc.id}"]`);
    if (grp) grp._subPreviewData = rc.subPreviews;
  });

  wireShowcaseInteractions(container, { roleDemoDefaults, pilotMetaByRole });
}
