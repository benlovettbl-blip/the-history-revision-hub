/**
 * HistoryStep Multi-Audience Role-Switcher Hub (/schools/ & /international/)
 * Evergreen 5-band free-teacher-toolkit showcase:
 *   Band 1: Split above-the-fold hero + interactive "Hear & Try HistoryStep" live R2 audio card
 *   Band 2: URL-synced Role Switcher (?for=secondary|primary|teacher|international|home-ed)
 *   Band 3: 1-Min Hide & Blurt spotlight + full-width 4×2 grid of 8 free live destinations
 *   Band 4: Forwardable SLT, Ofsted & Privacy Approval Pack (auditable free docs only)
 *   Band 5: Collapsed full-course directory (<details>) + free-sharing closing card
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES, getCourseDirectoryCounts, isInternationalPathname } from './data/seo_routes.js';
import { SCHOOLS_TEACHER_GUIDE_SAMPLES } from './data/schools_teacher_guide_samples.js';
import { resolveAudioUrl, resolvePdfUrl } from './engine/assets.js';
import { renderTeacherHubSubnav } from './ks3_pathway_planner.js';

const VERIFIED_STATS = {
  lessons: 841,
  postcards: 296,
  audioTracks: 41516,
  sourceTours: 2451,
  museumCloseLooks: 330,
  libraryStories: 212,
  registeredSources: 9965,
  verifiedAssets: 9721,
  stepIntoTrips: 4,
  galleryArtworks: 74,
  escapeRooms: 10,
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

function resolveActionHref(rawPath) {
  if (!rawPath) return '#';
  if (rawPath.startsWith('/pdfs/')) return resolvePdfUrl(rawPath);
  return rawPath;
}

function buildFlipbookOnclick(unitId, ktId = 'MAIN', spreadIdx = 0) {
  return `if(window.openDigitalTextbookReader){event.preventDefault();window.openDigitalTextbookReader('${escapeHtml(unitId)}','${escapeHtml(ktId)}',${Number(spreadIdx) || 0});}else if(window.switchView){event.preventDefault();window.switchView('reader','${escapeHtml(unitId)}:${escapeHtml(ktId)}:${Number(spreadIdx) || 0}');}`;
}

function renderTeacherGuideBody(stageId) {
  const sample = SCHOOLS_TEACHER_GUIDE_SAMPLES[stageId] || SCHOOLS_TEACHER_GUIDE_SAMPLES.ks2;
  const copyUrl = resolveActionHref(sample.teacherCopyPath);
  const isPdf = !sample.openUnitId && /\.pdf(\?|#|$)/i.test(String(sample.teacherCopyPath || ''));
  const footerOnclick = sample.openUnitId
    ? `this.closest('dialog')?.close();if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(sample.openUnitId)}');}`
    : '';
  const footerIcon = isPdf ? 'fa-file-pdf' : sample.openUnitId ? 'fa-chalkboard' : 'fa-arrow-right';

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
      <a
        href="${escapeHtml(copyUrl)}"
        ${isPdf ? 'target="_blank" rel="noopener"' : ''}
        ${footerOnclick ? `onclick="${footerOnclick}"` : ''}
        class="schools-btn schools-btn-primary"
      >
        <i class="fa-solid ${footerIcon}" aria-hidden="true"></i>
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
        panel.querySelectorAll('video, audio').forEach((m) => {
          try {
            m.pause();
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

function wireShowcaseInteractions(root, { pilotMetaByRole }) {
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

  // 2. Hero Interactive "Hear & Try HistoryStep" Audio Tabs
  wireTabGroup(root, { tablistSelector: '#schools-try-tablist' });

  // 3. Band 2 URL-synced Role Switcher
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

      if (userInitiated && window.history && typeof window.history.replaceState === 'function') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('for', roleId);
          window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
        } catch {
          // ignore
        }
      }
    },
  });

  attachTablistEdgeFadeFallback(root);

  // 4. One-Click Copy Email buttons beside mailto: CTAs (zero server/storage/GDPR footprint)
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

  // 5. Interactive Sub-Preview Switcher (KS1 vs KS2 inside Primary Role Panel)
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

    const applyActionAttrs = (el, cfgObj) => {
      if (!el || !cfgObj) return;
      el.href = cfgObj.url || cfgObj.href || '#';
      if (cfgObj.external) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        el.removeAttribute('target');
        el.removeAttribute('rel');
      }
      if (cfgObj.readerUnitId) {
        el.setAttribute(
          'onclick',
          buildFlipbookOnclick(cfgObj.readerUnitId, cfgObj.readerKt || 'MAIN', cfgObj.readerSpread || 0),
        );
      } else if (cfgObj.unitId) {
        el.setAttribute(
          'onclick',
          `if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(cfgObj.unitId)}');}`,
        );
      } else {
        el.removeAttribute('onclick');
      }
      const iconEl = el.querySelector('i');
      if (iconEl && cfgObj.icon) iconEl.className = `fa-solid ${cfgObj.icon}`;
      const spanEl = el.querySelector('span');
      if (spanEl && cfgObj.label) spanEl.textContent = cfgObj.label;
    };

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
          applyActionAttrs(thumbLink, {
            url: cfg.primaryPdf.url,
            external: cfg.primaryPdf.external,
            unitId: cfg.primaryPdf.unitId,
            readerUnitId: cfg.primaryPdf.readerUnitId,
            readerKt: cfg.primaryPdf.readerKt,
          });
          thumbLink.setAttribute('aria-label', cfg.primaryPdf.label);
        }
        if (thumbImg) {
          thumbImg.src = cfg.thumb;
          thumbImg.alt = cfg.thumbAlt;
          thumbImg.classList.toggle('is-spread-contain', Boolean(cfg.thumbContain));
        }
        if (thumbCap) thumbCap.textContent = cfg.thumbCaption;
        applyActionAttrs(primaryBtn, cfg.primaryPdf);
        applyActionAttrs(secondaryBtn, cfg.secondaryAction);
        if (guideBtn) {
          guideBtn.setAttribute('data-open-teacher-guide', cfg.guideKey);
          const gSpan = guideBtn.querySelector('span');
          if (gSpan) gSpan.textContent = cfg.guideLabel;
        }
      });
    });
  });

  // 6. Native Teacher Guide Modal (<dialog closedby="any">)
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

  // 100% open-access PDFs ONLY (zero Staff-Passkey-locked full-unit PDFs linked on /schools/)
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/historystep_whole_school_course_catalogue.pdf');
  const dpoSummaryPdf = resolvePdfUrl('/pdfs/historystep_school_dpo_safeguarding_summary.pdf');
  const hodBriefPdf = resolvePdfUrl('/pdfs/historystep_teacher_hod_brief.pdf');
  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const weimarSheetPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf');
  const ks1PostcardsPdf = resolvePdfUrl('/pdfs/postcards/ks1_primary_history_praise_postcards.pdf');

  // Evergreen live R2 audio samples ($0.00 new TTS — reused from live published tours & lessons)
  const audioSamples = [
    {
      id: 'gallery',
      tabTitle: 'Two-Voice Gallery',
      tabTag: 'Armada Portrait (1588)',
      badge: 'The Gallery • Two-Voice Historian Dialogue',
      title: 'The Armada Portrait of Queen Elizabeth I',
      desc: 'Painter’s Eye and Historian unpack the fireships, wreckage, and 16th-century political image-making.',
      thumb: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
      thumbAlt: 'George Gower’s Armada Portrait of Queen Elizabeth I, c. 1588',
      src: resolveAudioUrl('/audio/source_tours/masterpiece_armada_portrait_v8.mp3'),
      ctaLabel: 'Open Full Gallery Tour',
      ctaHref: '/?view=gallery&piece=gower_armada_portrait_1588',
      transcript: [
        'Painter’s Eye: Look through the top-left window: calm golden skies, English fireships driving the mighty Spanish Armada straight out of Calais.',
        'Painter’s Eye: Now snap hard across to the right-hand window — pitch-black waves smashing Spanish galleons onto jagged rocks. Two different weeks, two different seas, stitched together inside one staged room.',
        'Historian: Hold on — before you take this image at face value, zoom straight into her face. How old do you think she looks here?',
        'Historian: Twenty-five? Porcelain skin, fiery curls, zero wrinkles. In 1588 Elizabeth was fifty-five, scarred by smallpox, with blackened teeth from Tudor sugar. This is sixteenth-century airbrushing — the official Mask of Youth.',
        'Painter’s Eye: Now drop down to her right hand. She isn’t touching England — her fingers press straight over the Americas, challenging Spain’s grip on the New World while that closed imperial crown gleams right above it.',
        'Painter’s Eye: Even her chair arm is a carved golden mermaid — quietly warning Europe’s kings that Elizabeth commands the seas themselves.',
        'Historian: England had barely scraped past an invasion thanks to Atlantic gales, yet this canvas sold the myth of an unstoppable empire. Modern political image-making is still running Elizabeth’s 1588 playbook.',
      ],
    },
    {
      id: 'lesson',
      tabTitle: 'British Lesson Audio',
      tabTag: 'KS2 Ancient Egypt',
      badge: 'KS2 Primary • British Studio Narration',
      title: 'Four River Cradles & The Gift of Black Silt',
      desc: 'Mixed-ability and EAL learners listen to the exact same lesson prose in a clear British studio voice.',
      thumb: '/images/upgraded/ks2-world/egypt_l6_blk3_philae_temple_of_isis.jpg',
      thumbAlt: 'Sandstone pylons of the Temple of Isis at Philae beside the River Nile',
      src: resolveAudioUrl('/audio/lessons/ks2_ancient_egypt/lesson_1_b1.mp3'),
      ctaLabel: 'Open Live KS2 Lesson',
      ctaHref: '/ks2-ancient-egypt/',
      unitId: 'ks2_ancient_egypt',
      transcript: [
        'Around 3500 BC, four early civilisations grew beside great rivers in Africa and Asia. Farmers built cities in Ancient Sumer between the Tigris and Euphrates rivers, and in the Indus Valley. China’s Shang Dynasty rose by the Yellow River, while Ancient Egypt grew along the River Nile.',
        'Without river water, dry sand would cover Egypt! Each summer, southern rains brought a flood called the inundation [in-un-DAY-shun]. Falling waters left fertile black mud called Kemet [KEM-et], the Black Land, beside Deshret [DESH-ret], the Red Land desert.',
      ],
    },
    {
      id: 'blurt',
      tabTitle: '1-Min Hide & Blurt',
      tabTag: 'GCSE Weimar',
      badge: 'GCSE Edexcel 1HI0 • 1-Min Active Recall',
      title: 'Why Was Weimar Weak From Birth? (1918–19)',
      desc: 'Crisp 60-second British audio recall across all 43 GCSE & IGCSE units — ideal for form time and starters.',
      thumb: '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg',
      thumbAlt: 'Deputies meeting inside the Weimar National Assembly in 1919',
      src: resolveAudioUrl('/audio/rapid_recap/weimar_nazi_germany/rapid_map_lesson_1_1.mp3'),
      ctaLabel: 'Try Hide & Blurt Player',
      ctaHref: '/weimar-nazi-germany/?recap=lesson_1_1',
      transcript: [
        'Why was the Weimar Republic weak from birth?',
        'First, Kaiser Wilhelm II abdicated before the 11 November 1918 Armistice, and nationalists spread the stab-in-the-back myth branding Weimar’s leaders November Criminals.',
        'Second, proportional representation let many small parties enter the Reichstag, forcing rival groups into weak coalitions that made it hard to pass laws.',
        'Third, Article 48 let the Reich President bypass the Reichstag and rule by emergency decree, leaving Weimar’s new constitution open to future abuse.',
        'Verdict: defeat poisoned legitimacy first. Let’s weigh all three.',
        'Most decisively, point one, defeat tainted Weimar’s leaders as traitors from day one.',
        'On point two, proportional representation slowed government, yet moderate parties still held seats.',
        'On point three, Article 48 left a dangerous loophole, yet only proved fatal once abused.',
        'Or argue: Proportional Representation broke coalitions first, leaving Article 48 as the backup.',
      ],
    },
  ];

  const roleConfigs = [
    {
      id: 'secondary',
      tabLabel: 'Secondary HoDs',
      tabSub: 'KS3–GCSE',
      tag: `Secondary Heads of Department • ${secondaryCount} Courses (${ks3Routes.length} KS3 + ${gcseRoutes.length} GCSE)`,
      title: 'Cut department workload without sacrificing subject rigour',
      pain: `Align KS3 and GCSE (${edexcelRoutes.length} Edexcel, ${aqaRoutes.length} AQA, ${ocrRoutes.length} OCR) around verified museum archives, interactive Digital Flipbooks, free single-lesson sheets, and built-in Teacher Guidance — zero student accounts needed.`,
      thumb: '/images/schools_showcase/sample_gcse_edexcel_weimar_trio_spread.webp',
      thumbContain: true,
      thumbAlt: 'Edexcel GCSE Weimar & Nazi Germany Lesson 1 spread paired with a museum-grade Praise Postcard preview',
      thumbCaption: 'Sample: Edexcel GCSE Weimar Lesson 1 free printable worksheet & digital lesson architecture.',
      primaryPdf: { url: weimarSheetPdf, label: 'Open Weimar L1 Sheet (PDF)', external: true },
      secondaryAction: {
        href: '/weimar-nazi-germany/',
        unitId: 'weimar_nazi_germany',
        label: 'Open Live Lesson',
        icon: 'fa-chalkboard',
      },
      guideKey: 'edexcel',
      guideLabel: 'Read Teacher Guide',
      extras: [
        { label: 'Open Digital Flipbook', href: '/weimar-nazi-germany/', readerUnitId: 'weimar_nazi_germany', readerKt: 'KT1' },
        { label: 'Live Hide & Blurt Player', href: '/weimar-nazi-germany/?recap=lesson_1_1' },
        { label: 'KS3 Interwar L1 Sheet (PDF)', href: interwarSheetPdf, external: true },
        { label: 'Praise Postcards Studio', href: '/praise-postcards/' },
        { label: 'Read AQA Site Guide', guideKey: 'aqa-ocr' },
      ],
      points: [
        { icon: 'fa-book-open', title: 'Interactive Flipbooks & Sheets', body: 'Every lesson pairs a 2-page on-screen Digital Textbook Flipbook with free printable single-lesson worksheets and A5 glue-in task slips.' },
        { icon: 'fa-chalkboard-user', title: '1-Click Teacher Mode & Primers', body: 'No password needed for Projector Mode, Whiteboard Spotlight, Do Now starters, subject primers, and 50-minute lesson plans.' },
        { icon: 'fa-headphones', title: '1-Min Hide & Blurt (43/43)', body: `${VERIFIED_STATS.trioCards} British studio audio recall lessons across every Edexcel, AQA, OCR, Cambridge 0470, and Edexcel 4HI1 unit.` },
        { icon: 'fa-landmark', title: 'Verified Museum Archives', body: `Cohort-filtered AQA 2027–2029 site tours and ${VERIFIED_STATS.registeredSources.toLocaleString()} registered museum & archive entries in the Rights Register.` },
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
          thumbCaption: 'Sample: KS1 Great Fire of London — story-first interactive lessons with British audio and free KS1 Praise Postcards.',
          primaryPdf: {
            url: '/ks1-great-fire-of-london/',
            label: 'Open Live KS1 Lesson',
            unitId: 'ks1_great_fire_of_london',
            icon: 'fa-chalkboard',
          },
          secondaryAction: {
            href: ks1PostcardsPdf,
            label: 'KS1 Praise Postcards (PDF)',
            external: true,
            icon: 'fa-award',
          },
          guideKey: 'ks1',
          guideLabel: 'Read KS1 Quick Guide',
        },
        ks2: {
          label: `KS2 · ${ks2Routes.length} Units (Ages 7–11)`,
          thumb: '/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp',
          thumbContain: true,
          thumbAlt: 'Double-page spread from Key Stage 2 Ancient Egypt illustrated book showing Nile Valley photo and reference map',
          thumbCaption: 'Sample: KS2 Ancient Egypt interactive Digital Flipbook and illustrated lesson narrative.',
          primaryPdf: {
            url: '/ks2-ancient-egypt/',
            label: 'Open Live KS2 Lesson',
            unitId: 'ks2_ancient_egypt',
            icon: 'fa-chalkboard',
          },
          secondaryAction: {
            href: '/ks2-ancient-egypt/',
            readerUnitId: 'ks2_ancient_egypt',
            readerKt: 'MAIN',
            label: 'Open KS2 Digital Flipbook',
            icon: 'fa-book-open',
          },
          guideKey: 'ks2',
          guideLabel: 'Read KS2 Primary Guide',
        },
      },
      thumb: '/images/schools_showcase/sample_ks1_great_fire_storybook.webp',
      thumbContain: true,
      thumbAlt: 'Illustrated double-page storybook spread from Key Stage 1 Great Fire of London',
      thumbCaption: 'Sample: KS1 Great Fire of London — story-first interactive lessons with British audio and free KS1 Praise Postcards.',
      primaryPdf: {
        url: '/ks1-great-fire-of-london/',
        label: 'Open Live KS1 Lesson',
        unitId: 'ks1_great_fire_of_london',
        icon: 'fa-chalkboard',
      },
      secondaryAction: {
        href: ks1PostcardsPdf,
        label: 'KS1 Praise Postcards (PDF)',
        external: true,
        icon: 'fa-award',
      },
      guideKey: 'ks1',
      guideLabel: 'Read KS1 Quick Guide',
      extras: [
        { label: 'Step Into: 1666 London', href: '/', viewName: 'step-into' },
        { label: 'Step Into: Wartime London', href: '/', viewName: 'step-into' },
        { label: 'Toys & Living Memory (Y1)', href: '/ks1-toys-homes-seaside/', unitId: 'ks1_toys_homes_seaside' },
        { label: 'Nurses: Nightingale & Seacole (Y2)', href: '/ks1-nurses-nightingale-seacole/', unitId: 'ks1_nurses_who_changed_history' },
        { label: 'Praise Postcards Studio', href: '/praise-postcards/' },
      ],
      points: [
        { icon: 'fa-fire-flame-curved', title: '6 KS1 Units + 12 KS2 Units', body: 'Complete story-first Year 1–2 curriculum (Living Memory, Local Postboxes, Castles, Great Fire, Nurses & Flight) plus 12 KS2 units.' },
        { icon: 'fa-book-open', title: 'Interactive Books & Studio Audio', body: 'On-screen Digital Flipbooks, warm British studio narration, Easy Read, and printable single-lesson KS2 worksheets.' },
        { icon: 'fa-lightbulb', title: 'Non-Specialist Primers & Plans', body: 'Clear subject primers, ready-to-teach lesson steps, quick checks, and common pupil mix-ups inside every lesson.' },
        { icon: 'fa-shield-halved', title: 'Primary Safeguarding Fence', body: 'Strict separation from Secondary topics, with Step Into: 1666 London (KS1) & Wartime London (KS2) plus age-safe Library stories.' },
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
      tag: 'Classroom Teachers & Early Career Teachers • Zero Setup',
      title: 'Ready for Period 3 tomorrow — zero student logins, zero prep panic',
      pain: 'No class codes, no seating spreadsheets, no late-night slide building. Share a single link straight to Google Classroom or Microsoft Teams, print the free single-lesson sheet, and teach mixed-ability classes with confidence.',
      thumb: '/images/schools_showcase/sample_ks3_interwar_spread.webp',
      thumbContain: true,
      thumbAlt: 'Double-page pupil spread for KS3 Interwar Dictatorships Lesson 1 showing structured notes and regime comparison task',
      thumbCaption: 'Sample: KS3 Interwar Dictatorships Lesson 1 — free printable double-page worksheet.',
      primaryPdf: { url: interwarSheetPdf, label: 'Open KS3 L1 Sheet (PDF)', external: true },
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
        { label: 'Weimar L1 Sheet (PDF)', href: weimarSheetPdf, external: true },
        { label: 'Praise Postcards Studio', href: '/praise-postcards/' },
        { label: 'Explore Catch the AI Lab', href: '/research-labs/evidence-audit/' },
      ],
      points: [
        { icon: 'fa-tablet-screen-button', title: '1-Click Projector & Teacher Mode', body: 'Open-access lesson sharing plus Whiteboard Spotlight, projected Digital Flipbooks, and Teacher Guidance from any laptop or iPad.' },
        { icon: 'fa-print', title: 'Single-Lesson Sheets & A5 Slips', body: 'Download today’s black-and-white 2-page lesson worksheet or A5 2-up glue-in task slip directly inside each lesson menu.' },
        { icon: 'fa-universal-access', title: 'SEND & Laptop Coach Lens', body: 'Calm Read, Easy Read, gentle page tints, and local-only writing feedback with instant document export.' },
        { icon: 'fa-wand-magic-sparkles', title: 'Built-In Class Hooks', body: `${VERIFIED_STATS.trioCards} Hide & Blurt audio cards, ${VERIFIED_STATS.galleryArtworks} Two-Voice Gallery tours, ${VERIFIED_STATS.escapeRooms} Escape Rooms, and Catch the AI.` },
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
      pain: 'Stop waiting on freight shipments of static textbooks every autumn. Give multilingual learners and newly arriving teachers word-locked Cambridge 0470/0977 and Pearson Edexcel 4HI1 courses with on-screen Digital Flipbooks, free lesson sheets, and full British narration.',
      thumb: '/images/schools_showcase/sample_igcse_cie_20c_spread.webp',
      thumbContain: true,
      thumbAlt: 'Double-page pupil spread from Cambridge IGCSE 0470 20th Century Core',
      thumbCaption: 'Sample: Cambridge IGCSE 0470/0977 Option B Core digital & printable lesson.',
      primaryPdf: {
        url: '/cambridge-igcse-20th-century-core-1919-1989/',
        label: 'Open Live 0470 Lesson',
        unitId: 'cie_20c_core',
        icon: 'fa-chalkboard',
      },
      secondaryAction: {
        href: '/cambridge-igcse-20th-century-core-1919-1989/',
        readerUnitId: 'cie_20c_core',
        readerKt: 'MAIN',
        label: 'Open 0470 Digital Flipbook',
        icon: 'fa-book-open',
      },
      guideKey: 'international',
      guideLabel: 'Read IGCSE Teacher Guide',
      extras: [
        { label: 'Live Edexcel 4HI1 Germany', href: '/edexcel-igcse-germany-1918-1945/', unitId: 'igcse_edexcel_germany' },
        { label: 'Live 0470 Hide & Blurt', href: '/cambridge-igcse-20th-century-core-1919-1989/?recap=lesson_1' },
        { label: 'Praise Postcards Studio', href: '/praise-postcards/' },
      ],
      points: [
        { icon: 'fa-globe', title: '11 IGCSE Courses Ready', body: '5 Cambridge 0470/0977 units (Core, Germany, Russia, USA, WWI) plus 6 Edexcel 4HI1 units (incl. Medicine & WWI).' },
        { icon: 'fa-headphones', title: 'Built-In EAL Superpower', body: `${VERIFIED_STATS.audioTracks.toLocaleString()} British studio audio tracks, click-to-open glossaries, Calm Read, and Laptop Coach Lens.` },
        { icon: 'fa-book-open', title: 'Interactive Flipbooks & Sheets', body: 'Run completely digitally on Chromebooks/iPads with Digital Flipbooks, or print single-lesson worksheets locally.' },
        { icon: 'fa-user-check', title: 'Fast New-Staff Onboarding', body: 'Lesson primers, exact board calibration (incl. zero-SPaG Cambridge guidance), and 1-Min Hide & Blurt audio.' },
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
      tag: 'UK Home Education & Supporting Families • Years 1–11',
      title: 'A calm, secular, museum-verified History path from ages 5 to 16',
      pain: 'Calm, museum-verified history with zero adverts or account sign-ups. Mix interactive Digital Flipbooks, free single-lesson worksheets, studio read-aloud stories, and private-candidate GCSE or IGCSE courses at a pace that suits your child.',
      thumb: '/images/schools_showcase/sample_ks1_great_fire_storybook.webp',
      thumbContain: true,
      thumbAlt: 'Illustrated double-page storybook spread from the KS1 Great Fire of London unit',
      thumbCaption: 'Sample: KS1 Great Fire of London — one of 6 complete KS1 units (ages 5–7).',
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
        { label: 'Step Into Field Trips', href: '/', viewName: 'step-into' },
        { label: 'The Museum (76 Units)', href: '/', viewName: 'museum' },
        { label: 'Praise Postcards Studio', href: '/praise-postcards/' },
      ],
      points: [
        { icon: 'fa-route', title: 'Years 1–11 Roadmap', body: `Calm progression across ${totalCourses} courses — including exact-spec GCSE and IGCSE for private exam candidates.` },
        { icon: 'fa-feather', title: 'Calm, SEND-First Design', body: 'Calm Read, gentle page tints, British studio narration, and Laptop Mode drafts saved only on your device.' },
        { icon: 'fa-building-columns', title: 'Real Archives & Stories', body: `Curated museum & archive plates, ${VERIFIED_STATS.libraryStories} read-aloud stories in The Library, and ${VERIFIED_STATS.stepIntoTrips} narrated Step Into field trips.` },
        { icon: 'fa-ban', title: 'Zero Student Logins, Zero Ads', body: 'Open directly in one click or print single-lesson sheets for quiet screen-free study at the kitchen table.' },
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
      desc: 'British-voiced KS2 & KS3 read-aloud companions and classic eyewitness stories.',
      href: '/library/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('library');}",
    },
    {
      title: 'Museum V2',
      count: `${VERIFIED_STATS.museumCloseLooks} close-looks`,
      icon: 'fa-building-columns',
      desc: 'Interactive artefact collection with curated historian audio guides across 76 units.',
      href: '/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('museum');}",
    },
    {
      title: 'The Gallery',
      count: `${VERIFIED_STATS.galleryArtworks} artworks`,
      icon: 'fa-palette',
      desc: 'Two-voice Painter’s Eye & Historian audio dialogues on iconic world masterpieces.',
      href: '/?view=gallery',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('masterpiece');}",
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
      title: 'Escape Rooms',
      count: `${VERIFIED_STATS.escapeRooms} missions`,
      icon: 'fa-key',
      desc: 'Evidence-grounded interactive history mysteries for KS2, KS3 & GCSE classrooms.',
      href: '/escape-rooms/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('escape-rooms');}",
    },
    {
      title: 'Catch the AI',
      count: 'Evidence Audit',
      icon: 'fa-scale-balanced',
      desc: 'Source-backed claim-checking lab built for media & historical source literacy.',
      href: '/research-labs/evidence-audit/',
      onclick: "if(window.switchView){event.preventDefault();window.switchView('research-labs',null,false,{lab:'audit'});}",
    },
    {
      title: 'Praise Postcards',
      count: `${VERIFIED_STATS.postcards} plates`,
      icon: 'fa-award',
      desc: 'Free KS1–GCSE Public Domain museum postcards with local dept header & audio-story QRs.',
      href: '/praise-postcards/',
    },
  ];

  const activePilot = pilotMetaByRole[initialRole] || pilotMetaByRole.secondary;
  const isIntlActive =
    initialRole === 'international' &&
    typeof window !== 'undefined' &&
    isInternationalPathname(window.location.pathname);

  const buildActionAttrs = (cfgObj, extraAttrs = '') => {
    const targetAttr = cfgObj.external ? ' target="_blank" rel="noopener"' : '';
    const onclickCode = cfgObj.readerUnitId
      ? buildFlipbookOnclick(cfgObj.readerUnitId, cfgObj.readerKt || 'MAIN', cfgObj.readerSpread || 0)
      : cfgObj.unitId
        ? `if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(cfgObj.unitId)}');}`
        : cfgObj.viewName
          ? `if(window.switchView){event.preventDefault();window.switchView('${escapeHtml(cfgObj.viewName)}');}`
          : '';
    return `href="${escapeHtml(cfgObj.url || cfgObj.href || '#')}"${targetAttr}${onclickCode ? ` onclick="${onclickCode}"` : ''}${extraAttrs ? ` ${extraAttrs}` : ''}`;
  };

  container.innerHTML = `
    <article class="schools-showcase-wrap" aria-labelledby="schools-hero-heading">
      ${renderTeacherHubSubnav(isIntlActive ? 'international' : 'schools')}

      <!-- BAND 1: Split Above-the-Fold Hero + Interactive Evergreen Audio Preview Card -->
      <section class="schools-hero">
        <div class="schools-hero-grid">
          <div class="schools-hero-copy">
            <div class="schools-hero-eyebrow">
              <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
              <span>100% free &bull; Built to share &bull; Zero student logins</span>
            </div>
            <h1 id="schools-hero-heading" class="schools-hero-title">
              Free history lessons, single-lesson sheets, and studio audio &mdash; KS1 to GCSE &amp; IGCSE
            </h1>
            <p class="schools-hero-lead">
              <strong>${totalCourses} free courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) across KS1, KS2, KS3, UK GCSE (Edexcel, AQA &amp; OCR), and <strong>${igcseRoutes.length} International GCSE units</strong> (Cambridge 0470/0977 &amp; Edexcel 4HI1) &mdash; zero subscriptions, zero ads, British studio narration, interactive Digital Flipbooks, and verified museum archives.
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
              <a
                href="/"
                class="schools-btn schools-btn-glass"
                onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}"
              >
                <i class="fa-solid fa-compass" aria-hidden="true"></i>
                <span>Browse All ${totalCourses} Courses</span>
              </a>
              <a href="/praise-postcards/" class="schools-btn schools-btn-glass">
                <i class="fa-solid fa-award" aria-hidden="true"></i>
                <span>Free Praise Postcards</span>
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
                <strong>${VERIFIED_STATS.postcards}</strong>
                <span>Free Praise Postcards</span>
              </div>
              <div class="schools-metric">
                <strong>${VERIFIED_STATS.museumCloseLooks}</strong>
                <span>Museum close-looks</span>
              </div>
            </div>
          </div>

          <div class="schools-try-card" aria-label="Hear and try live HistoryStep features">
            <div class="schools-try-head">
              <span class="schools-try-eyebrow">
                <i class="fa-solid fa-headphones" aria-hidden="true"></i>
                <span>Hear &amp; Try HistoryStep in 10 Seconds</span>
              </span>
              <span class="schools-try-sub">Real studio audio &bull; Zero sign-up</span>
            </div>

            <div id="schools-try-tablist" class="schools-try-tablist" role="tablist" aria-label="Choose a live audio sample to play">
              ${audioSamples
                .map((s, idx) => {
                  const selected = idx === 0;
                  return `
                <button
                  type="button"
                  role="tab"
                  id="try-tab-${escapeHtml(s.id)}"
                  class="schools-try-tab"
                  data-panel-id="try-panel-${escapeHtml(s.id)}"
                  aria-selected="${selected ? 'true' : 'false'}"
                  tabindex="${selected ? '0' : '-1'}"
                >
                  <span class="schools-try-tab-title">${escapeHtml(s.tabTitle)}</span>
                  <span class="schools-try-tab-tag">${escapeHtml(s.tabTag)}</span>
                </button>`;
                })
                .join('')}
            </div>

            <div class="schools-try-panels">
              ${audioSamples
                .map((s, idx) => {
                  const selected = idx === 0;
                  const ctaOnclick = s.unitId
                    ? ` onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(s.unitId)}');}"`
                    : '';
                  return `
                <div
                  role="tabpanel"
                  id="try-panel-${escapeHtml(s.id)}"
                  aria-labelledby="try-tab-${escapeHtml(s.id)}"
                  class="schools-try-panel"
                  ${selected ? 'tabindex="0"' : 'hidden="until-found"'}
                >
                  <div class="schools-try-panel-inner">
                    <div class="schools-try-visual">
                      <img
                        src="${escapeHtml(s.thumb)}"
                        alt="${escapeHtml(s.thumbAlt)}"
                        class="schools-try-thumb"
                        width="108"
                        height="76"
                        loading="${selected ? 'eager' : 'lazy'}"
                      />
                      <div class="schools-try-meta">
                        <span class="schools-try-badge">${escapeHtml(s.badge)}</span>
                        <h2 class="schools-try-title">${escapeHtml(s.title)}</h2>
                        <p class="schools-try-desc">${escapeHtml(s.desc)}</p>
                      </div>
                    </div>
                    <audio
                      controls
                      preload="none"
                      src="${escapeHtml(s.src)}"
                      class="schools-try-audio"
                      aria-label="${escapeHtml(s.tabTitle)}: ${escapeHtml(s.title)}"
                      aria-details="try-transcript-${escapeHtml(s.id)}"
                    ></audio>
                    <div class="schools-try-foot">
                      <details id="try-transcript-${escapeHtml(s.id)}" class="schools-try-transcript">
                        <summary>
                          <i class="fa-solid fa-align-left" aria-hidden="true"></i>
                          <span>Transcript</span>
                        </summary>
                        <div class="schools-try-transcript-body">
                          ${s.transcript.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
                        </div>
                      </details>
                      <a href="${escapeHtml(s.ctaHref)}" class="schools-btn schools-btn-primary schools-try-launch"${ctaOnclick}>
                        <span>${escapeHtml(s.ctaLabel)} &rarr;</span>
                      </a>
                    </div>
                  </div>
                </div>`;
                })
                .join('')}
            </div>

            <div class="schools-try-quickbar" aria-label="Quick free feature launchers">
              <a href="/weimar-nazi-germany/" class="schools-try-quickbtn" onclick="${buildFlipbookOnclick('weimar_nazi_germany', 'KT1', 0)}">
                <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                <span>Open Digital Flipbook</span>
              </a>
              <a href="${escapeHtml(weimarSheetPdf)}" target="_blank" rel="noopener" class="schools-try-quickbtn">
                <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                <span>Weimar L1 Sheet (PDF)</span>
              </a>
              <a href="/praise-postcards/" class="schools-try-quickbtn">
                <i class="fa-solid fa-award" aria-hidden="true"></i>
                <span>Praise Postcards (${VERIFIED_STATS.postcards})</span>
              </a>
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
              Choose your role to explore the four free features, live sample, and Teacher Guide built for your day.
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
                      ${buildActionAttrs(rc.primaryPdf, `class="schools-spread-thumb-link" aria-label="${escapeHtml(rc.primaryPdf.label)}"`)}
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
                        ${buildActionAttrs(rc.primaryPdf, 'class="schools-btn schools-btn-primary" data-role-primary-pdf="true"')}
                      >
                        <i class="fa-solid ${escapeHtml(rc.primaryPdf.icon || 'fa-file-pdf')}" aria-hidden="true"></i>
                        <span>${escapeHtml(rc.primaryPdf.label)}</span>
                      </a>
                      <a
                        ${buildActionAttrs(rc.secondaryAction, 'class="schools-btn schools-btn-light" data-role-secondary-action="true"')}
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
                            return `<a ${buildActionAttrs(ex, 'class="schools-inline-link"')}>${escapeHtml(ex.label)}</a>`;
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

      <!-- BAND 3: Beyond Worksheets — Evergreen Live Tools & Cultural Capital (4×2 Grid) -->
      <section id="schools-demos" class="schools-band-card" aria-labelledby="schools-beyond-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-beyond-heading" class="schools-section-heading">
              Beyond worksheets &mdash; live tools &amp; cultural capital
            </h2>
            <p class="schools-section-lead">
              Every tool below is 100% free with zero student logins: ${VERIFIED_STATS.libraryStories} read-aloud stories, ${VERIFIED_STATS.museumCloseLooks} museum close-looks, ${VERIFIED_STATS.galleryArtworks} two-voice paintings, ${VERIFIED_STATS.escapeRooms} Escape Rooms, and ${VERIFIED_STATS.postcards} Praise Postcards.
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
              1-Min Hide &amp; Blurt Audio Revision &mdash; ${VERIFIED_STATS.trioCards} lessons across every GCSE &amp; IGCSE board
            </h3>
            <p class="schools-trio-desc">
              Built for Year 11 form time, projector starters, and phone revision: zero-cookie British studio audio summaries with timed recall pauses and instant reveal across Edexcel 1HI0, AQA 8145, OCR J198, Cambridge 0470 &amp; Edexcel 4HI1.
            </p>
          </div>
          <div class="schools-trio-actions">
            <a href="/weimar-nazi-germany/?recap=lesson_1_1" class="schools-btn schools-btn-primary">
              <i class="fa-solid fa-headphones" aria-hidden="true"></i>
              <span>Try Edexcel Weimar Recap</span>
            </a>
            <a href="/aqa-elizabethan-england/?recap=lesson_1" class="schools-btn schools-btn-light">
              <i class="fa-solid fa-headphones" aria-hidden="true"></i>
              <span>Try AQA Elizabeth Recap</span>
            </a>
            <a href="/cambridge-igcse-20th-century-core-1919-1989/?recap=lesson_1" class="schools-btn schools-btn-light">
              <i class="fa-solid fa-headphones" aria-hidden="true"></i>
              <span>Try Cambridge 0470 Recap</span>
            </a>
          </div>
        </div>

        <div class="schools-mini-grid" aria-label="Explore live platform features">
          ${liveProofCards
            .map(
              (card) => `
            <a href="${escapeHtml(card.href)}" class="schools-mini-card"${card.onclick ? ` onclick="${card.onclick}"` : ''}>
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
      </section>

      <!-- BAND 4: Forwardable SLT, Ofsted & Privacy Approval Pack -->
      <section id="schools-approval-pack" class="schools-band-card" aria-labelledby="schools-approval-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-approval-heading" class="schools-section-heading">
              Ready to share with colleagues &amp; your DPO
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
              No school licences, no sales calls, no locked demos, and no made-up testimonials. Open any of our ${totalCourses} live courses, free single-lesson worksheets, Praise Postcards, or ${VERIFIED_STATS.registeredSources.toLocaleString()} museum archive credits right now before sharing HistoryStep with colleagues or your DPO.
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
            <p>Printable 3-page summary across all ${dirCounts.total} courses (${dirCounts.ks1} KS1, ${dirCounts.ks2} KS2, ${dirCounts.ks3} KS3, ${dirCounts.gcse} GCSE &amp; ${dirCounts.igcse} IGCSE) &mdash; plus free printable Praise Postcards.</p>
            <div class="schools-proof-links">
              <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Course Catalogue (3p PDF)</a>
              <a href="${escapeHtml(hodBriefPdf)}" target="_blank" rel="noopener" class="schools-inline-link">1-Page Dept Guide (PDF)</a>
              <a href="/praise-postcards/" class="schools-inline-link">Free Praise Postcards</a>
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

      <!-- BAND 5: Collapsed Full-Course Directory + Free-Sharing Card -->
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
            All ${totalCourses} courses (${VERIFIED_STATS.lessons} lessons), British studio audio, quizzes, Teacher Guides, Praise Postcards, and single-lesson printable sheets are completely free to use and share with zero student logins, zero adverts, and zero school paywalls. Email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link">contact@historystep.co.uk</a> with feedback, corrections, or topic requests.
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

  roleConfigs.forEach((rc) => {
    if (!rc.subPreviews) return;
    const grp = container.querySelector(`.schools-subpreview-toggle[data-subpreview-for="${rc.id}"]`);
    if (grp) grp._subPreviewData = rc.subPreviews;
  });

  wireShowcaseInteractions(container, { pilotMetaByRole });
}
