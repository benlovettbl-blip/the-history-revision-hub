/**
 * For UK Primary, KS3 & GCSE History Teachers (/schools/)
 * B2B teacher & Head of Department conversion showcase:
 *   1. Lean teacher-to-teacher hero (2 CTAs: Watch 55-Second Tour + Browse All 58 Courses)
 *   2. Featured 55-second self-hosted commercial tour with 4 clickable chapters + 3-item classroom strip
 *   3. Interactive 4-tab Key-Stage Sample Switcher (strictly 3 actions/tab + read-only ECT Teacher Guide <dialog>)
 *   4. Collapsible 58-course directory (<details>) + clean peer footer
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import { SCHOOLS_TEACHER_GUIDE_SAMPLES } from './data/schools_teacher_guide_samples.js';
import { resolvePdfUrl, resolveVideoUrl } from './engine/assets.js';

const VERIFIED_STATS = {
  lessons: 742,
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
        <p class="schools-tg-unit">${escapeHtml(sample.unitTitle)} &bull; Read-Only ECT &amp; Non-Specialist Excerpt</p>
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
          <span>50-Minute Lesson Sequence</span>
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
              <p class="schools-tg-myth-line"><strong>Pupil misconception:</strong> ${escapeHtml(m.myth)}</p>
              <p class="schools-tg-reality-line"><strong>Correction:</strong> ${escapeHtml(m.reality)}</p>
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

function wireShowcaseInteractions(root) {
  if (!root) return;

  // 1. In-page smooth anchor links (#schools-tour, #schools-try-tomorrow)
  root.querySelectorAll('a[href^="#schools-"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href') || '';
      const targetId = hash.slice(1);
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.history && typeof window.history.replaceState === 'function') {
        try {
          window.history.replaceState(window.history.state, '', hash);
        } catch (_) {}
      }
    });
  });

  // 2. Featured 55-Second Tour chapter seek controls
  const tourVideo = root.querySelector('#schools-tour-video');
  const chapterBtns = Array.from(root.querySelectorAll('.schools-chapter-btn'));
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
        } catch (_) {}
        const playPromise = tourVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
        syncActiveChapter();
      });
    });

    tourVideo.addEventListener('timeupdate', syncActiveChapter);
    tourVideo.addEventListener('seeked', syncActiveChapter);
  }

  // 3. Accessible Key-Stage Sample Switcher tabs (WAI-ARIA + hidden="until-found")
  const tablist = root.querySelector('[role="tablist"]');
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

  const activateTab = (nextTab, { focusTab = false } = {}) => {
    if (!nextTab) return;
    const stageId = nextTab.dataset.stage;
    tabs.forEach((t) => {
      const isSelected = t === nextTab;
      t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      t.tabIndex = isSelected ? 0 : -1;
    });
    panels.forEach((panel) => {
      const matches = panel.id === `panel-${stageId}`;
      if (matches) {
        panel.removeAttribute('hidden');
        panel.tabIndex = 0;
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
      }
    });
    if (focusTab) {
      nextTab.focus();
      try {
        nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch (_) {}
    }
  };

  if (tablist && tabs.length) {
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        let targetIdx = null;
        if (e.key === 'ArrowRight') targetIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = tabs.length - 1;
        if (targetIdx !== null) {
          e.preventDefault();
          activateTab(tabs[targetIdx], { focusTab: true });
        }
      });
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const matchTab = tabs.find((t) => `panel-${t.dataset.stage}` === panel.id);
        if (matchTab) activateTab(matchTab);
      });
    });
  }

  // 4. Read-only ECT & Non-Specialist Teacher Guide native <dialog>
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

    // Safari / unsupported-browser light-dismiss fallback for <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = tgDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      tgDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e);
      });
      tgDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) {
          tgDialog.close();
        }
        pressedOutside = false;
      });
    }
  }
}

export function renderSchoolsShowcase() {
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
  const aqaOcrRoutes = gcseRoutes.filter((r) => !r.examBoard.includes('Edexcel'));
  const hasEdexcelIgcse = igcseRoutes.some((r) => r.examBoard.includes('Edexcel'));
  const igcseCieCount = igcseRoutes.filter((r) => !r.examBoard.includes('Edexcel')).length;
  const igcseEdexcelCount = igcseRoutes.filter((r) => r.examBoard.includes('Edexcel')).length;
  const totalCourses = SEO_UNIT_ROUTES.length;

  const tourVideoUrl = resolveVideoUrl('/video/schools_showcase/historystep_schools_tour_55s.mp4');

  // Instant-open sample booklet PDFs across KS2, KS3, GCSE Edexcel & GCSE AQA/OCR
  const ks2EgyptTextbookPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_textbook.pdf');
  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const weimarSheetPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf');
  const aqaArmada2027PackPdf = resolvePdfUrl(
    '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2027_spanish_armada_pack.pdf',
  );
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/whole_school_curriculum_overview.pdf');

  const tourChapters = [
    { seek: 0, title: 'Zero-Login Access', detail: `${totalCourses} courses in one click` },
    { seek: 13, title: 'Class & Print + Audio', detail: 'Booklets & live narration' },
    { seek: 32, title: 'ECT Guides & Marking', detail: 'Teacher Copies & Grade 9 models' },
    { seek: 49, title: 'Source Mastery Proof', detail: 'Two-Voice Armada Portrait' },
  ];

  const stageTabs = [
    {
      id: 'ks2',
      label: `KS2 Primary (${ks2Routes.length})`,
      stageClass: 'is-ks2',
      tag: `Key Stage 2 (Years 3–6) &bull; ${ks2Routes.length} Courses`,
      title: 'Ancient Egypt: 16-Page Illustrated Reading Book',
      thumb: '/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp',
      alt: 'Spread from Key Stage 2 Ancient Egypt 16-page illustrated textbook showing Nile Valley photo and custom map',
      pdfUrl: ks2EgyptTextbookPdf,
      pdfLabel: 'Open Sample Booklet PDF',
      unitId: 'ks2_ancient_egypt',
      unitLabel: 'Open Live Lesson',
      bullets: [
        'Complete 16-page illustrated reading books with clear maps and picture word banks.',
        'Written specifically for Primary reading ages and kept completely separate from Secondary content.',
        'Non-specialist Teacher Guides, 50-minute lesson plans, and ready-to-print Pupil Copies.',
      ],
    },
    {
      id: 'ks3',
      label: `KS3 Years 7–9 (${ks3Routes.length})`,
      stageClass: 'is-ks3',
      tag: `Key Stage 3 (Years 7–9) &bull; ${ks3Routes.length} Courses`,
      title: 'Interwar Dictatorships &amp; WWII: Lesson 1 Booklet Spread',
      thumb: '/images/schools_showcase/sample_ks3_interwar_spread.webp',
      alt: 'Double-page pupil spread for KS3 Interwar Dictatorships Lesson 1 showing structured note-taking and regime comparison task',
      pdfUrl: interwarSheetPdf,
      pdfLabel: 'Open Sample Booklet PDF',
      unitId: 'interwar_ww2',
      unitLabel: 'Open Live Lesson',
      bullets: [
        'Double-page pupil booklets combining structured left-hand notes with rich source tasks.',
        'Sharp black-and-white photocopier formatting with generous pupil writing lines.',
        'Page-matched Teacher Copies with full model answers to eliminate Sunday-night prep.',
      ],
    },
    {
      id: 'edexcel',
      label: `GCSE Edexcel (${edexcelRoutes.length})`,
      stageClass: 'is-gcse',
      tag: `GCSE Edexcel 1HI0 &bull; ${edexcelRoutes.length} Courses`,
      title: 'Weimar &amp; Nazi Germany: Origins (1918–19)',
      thumb: '/images/schools_showcase/sample_gcse_edexcel_weimar_spread.webp',
      alt: 'Double-page GCSE Edexcel Weimar Republic Lesson 1 spread with structured notes and Paper 3 12-mark Explain Why task',
      pdfUrl: weimarSheetPdf,
      pdfLabel: 'Open Sample Booklet PDF',
      unitId: 'weimar_nazi_germany',
      unitLabel: 'Open Live Lesson',
      bullets: [
        'Built directly around exact Edexcel Key Topics, source utility drills, and exam tariffs.',
        '28-page narrative classroom textbooks paired cleanly with pupil workbooks.',
        'Unseen A4 mock papers, separate mark schemes, and real Grade 9 exemplar answers.',
      ],
    },
    {
      id: 'aqa-ocr',
      label: `GCSE AQA &amp; OCR (${aqaOcrRoutes.length})`,
      stageClass: 'is-gcse',
      tag: `GCSE AQA 8145 &amp; OCR J198 &bull; ${aqaOcrRoutes.length} Courses`,
      title: 'AQA 2027 Historic Environment: The Spanish Armada (8-Page Pack)',
      thumb: '/images/schools_showcase/sample_aqa_2027_armada_cover.webp',
      thumbPortrait: true,
      alt: 'Front cover of the HistoryStep AQA 2027 Historic Environment 8-page study and exam pack for The Spanish Armada',
      pdfUrl: aqaArmada2027PackPdf,
      pdfLabel: 'Open Sample Booklet PDF',
      unitId: 'aqa_elizabethan_england',
      unitLabel: 'Open Live Lesson',
      bullets: [
        'Rotating AQA Paper 2B Historic Environment packs pre-built for 2027, 2028, and 2029.',
        'Interactive site photo tours with British Historian audio guides covering all seven criteria.',
        'Complete 8-page study booklets with Page 8 answer keys, mark schemes, and Level 4 models.',
      ],
    },
  ];

  container.innerHTML = `
    <article class="schools-showcase-wrap" aria-labelledby="schools-hero-heading">
      <!-- Band 1: Lean B2B Hero -->
      <section class="schools-hero">
        <div class="schools-hero-eyebrow">
          <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
          <span>Built by a practising UK History teacher &bull; Verified museum archives (zero AI art) &bull; Zero student logins</span>
        </div>
        <h1 id="schools-hero-heading" class="schools-hero-title">
          Complete history lessons, booklets, and teacher guides ready for tomorrow
        </h1>
        <p class="schools-hero-lead">
          Explore <strong>${totalCourses} courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) across <strong>Primary KS1–KS2 (${primaryRoutes.length})</strong>, <strong>KS3 (${ks3Routes.length})</strong>, <strong>GCSE (${edexcelRoutes.length} Edexcel, ${aqaRoutes.length} AQA &amp; ${ocrRoutes.length} OCR)</strong>, and <strong>IGCSE (${igcseCieCount} Cambridge 0470/0977${hasEdexcelIgcse ? `, ${igcseEdexcelCount} Edexcel 4HI1` : ''})</strong>—complete with subject primers, model answers, and studio narration.
        </p>
        <div class="schools-hero-actions">
          <a href="#schools-tour" class="schools-btn schools-btn-primary">
            <i class="fa-solid fa-circle-play" aria-hidden="true"></i>
            <span>Watch 1-Minute Tour</span>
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
      </section>

      <!-- Band 2: Featured 55-Second Commercial Walkthrough -->
      <section id="schools-tour" class="schools-tour-section" aria-labelledby="schools-tour-heading">
        <span id="schools-demos" class="schools-anchor-alias" aria-hidden="true"></span>

        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-tour-heading" class="schools-section-heading">
              See How It Saves Departments Hours Every Week
            </h2>
            <p class="schools-section-lead">
              65-second walkthrough with real British studio narration and live classroom pages.
            </p>
          </div>
          <span class="schools-tour-badge">1:05 Walkthrough</span>
        </div>

        <div class="schools-featured-player-wrap">
          <video
            id="schools-tour-video"
            controls
            preload="metadata"
            playsinline
            width="1280"
            height="720"
            poster="/images/schools_showcase/poster_schools_tour_55s.webp"
            aria-label="55-second HistoryStep walkthrough for UK History teachers and Heads of Department"
          >
            <source src="${escapeHtml(tourVideoUrl)}" type="video/mp4" />
          </video>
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

        <div class="schools-classroom-strip" aria-label="Classroom essentials">
          <div class="schools-strip-item">
            <i class="fa-solid fa-shield-halved" style="color: #059669;" aria-hidden="true"></i>
            <span><strong>Zero student logins</strong> &mdash; share one lesson link straight to Google Classroom or Microsoft Teams.</span>
          </div>
          <div class="schools-strip-item">
            <i class="fa-solid fa-print" style="color: #d97706;" aria-hidden="true"></i>
            <span><strong>Printables + Verified Archives</strong> &mdash; zero AI art (<a href="/master_rights_register.html" class="schools-inline-link">Rights Register</a>), paired with Teacher Copies and mark schemes.</span>
          </div>
          <div class="schools-strip-item">
            <i class="fa-solid fa-headphones" style="color: #0284c7;" aria-hidden="true"></i>
            <span><strong>Built-in British narration</strong> &mdash; real studio read-aloud audio so weaker readers access the same text.</span>
          </div>
        </div>
      </section>

      <!-- Band 3: Interactive Key-Stage Sample Switcher (3 Clean Clicks / Tab) -->
      <section id="schools-try-tomorrow" class="schools-switcher-section" aria-labelledby="schools-switcher-heading">
        <span id="schools-pedagogy" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-sample-pack" class="schools-anchor-alias" aria-hidden="true"></span>

        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-switcher-heading" class="schools-section-heading">
              Pick your Key Stage &mdash; inspect a booklet, lesson &amp; Teacher Guide
            </h2>
            <p class="schools-section-lead">
              Three direct previews for your department: open a printable booklet, launch a live lesson, or read an ECT Teacher Guide.
            </p>
          </div>
        </div>

        <div class="schools-stage-tabs" role="tablist" aria-label="Choose your Key Stage">
          ${stageTabs
            .map(
              (tab, idx) => `
            <button
              type="button"
              role="tab"
              id="tab-${escapeHtml(tab.id)}"
              class="schools-stage-tab"
              data-stage="${escapeHtml(tab.id)}"
              aria-selected="${idx === 0 ? 'true' : 'false'}"
              tabindex="${idx === 0 ? '0' : '-1'}"
            >
              ${tab.label}
            </button>`,
            )
            .join('')}
        </div>

        <div class="schools-stage-panels">
          ${stageTabs
            .map(
              (tab, idx) => `
            <div
              role="tabpanel"
              id="panel-${escapeHtml(tab.id)}"
              aria-labelledby="tab-${escapeHtml(tab.id)}"
              class="schools-stage-panel ${escapeHtml(tab.stageClass)}"
              ${idx === 0 ? 'tabindex="0"' : 'hidden="until-found"'}
            >
              <div class="schools-stage-panel-inner">
                <div class="schools-stage-grid">
                  <a
                    href="${escapeHtml(tab.pdfUrl)}"
                    target="_blank"
                    rel="noopener"
                    class="schools-spread-thumb-link${tab.thumbPortrait ? ' is-portrait-cover' : ''}"
                    aria-label="${escapeHtml(tab.pdfLabel)} — ${escapeHtml(tab.title.replace(/&amp;/g, '&'))}"
                  >
                    <img
                      src="${escapeHtml(tab.thumb)}"
                      alt="${escapeHtml(tab.alt)}"
                      width="${tab.thumbPortrait ? '900' : '1200'}"
                      height="${tab.thumbPortrait ? '1273' : '760'}"
                      loading="${idx === 0 ? 'eager' : 'lazy'}"
                      class="schools-spread-thumb${tab.thumbPortrait ? ' is-portrait-cover' : ''}"
                    />
                  </a>

                  <div class="schools-stage-copy">
                    <span class="schools-sample-tag">${tab.tag}</span>
                    <h3 class="schools-stage-title">${tab.title}</h3>
                    <ul class="schools-stage-bullets">
                      ${tab.bullets.map((b) => `<li>${b}</li>`).join('')}
                    </ul>

                    <div class="schools-stage-ctas">
                      <a href="${escapeHtml(tab.pdfUrl)}" target="_blank" rel="noopener" class="schools-btn schools-btn-primary">
                        <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                        <span>${escapeHtml(tab.pdfLabel)}</span>
                      </a>
                      <a
                        href="/"
                        class="schools-btn schools-btn-light"
                        onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(tab.unitId)}');}"
                      >
                        <i class="fa-solid fa-chalkboard" aria-hidden="true"></i>
                        <span>${escapeHtml(tab.unitLabel)}</span>
                      </a>
                      <button
                        type="button"
                        class="schools-btn schools-btn-outline"
                        data-open-teacher-guide="${escapeHtml(tab.id)}"
                      >
                        <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
                        <span>Teacher Copy / Guide</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </section>

      <!-- Band 4: Collapsible 58-Course Directory + Clean Peer Footer -->
      <details id="schools-directory" class="schools-directory-details">
        <summary class="schools-directory-summary">
          <span class="schools-directory-summary-title">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i>
            <span>Browse all ${totalCourses} courses</span>
          </span>
          <span class="schools-directory-summary-meta">
            <span>${primaryRoutes.length} Primary &bull; ${ks3Routes.length} KS3 &bull; ${gcseRoutes.length} GCSE &bull; ${igcseRoutes.length} IGCSE</span>
            <i class="fa-solid fa-chevron-down schools-directory-chevron" aria-hidden="true"></i>
          </span>
        </summary>

        <div class="schools-directory-body">
          <div class="schools-docs-bar">
            <span>Full department overview:</span>
            <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Whole-School Course List (3p PDF)</a>
          </div>

          <div class="schools-directory-section" aria-label="Complete course directory">
            <div>
              <h2 class="schools-directory-heading">
                Primary History: KS1 &amp; KS2 (${primaryRoutes.length} Courses)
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
                Key Stage 4: GCSE (9&ndash;1) History &mdash; Edexcel, AQA &amp; OCR Ancient History (${gcseRoutes.length} Courses)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(gcseRoutes)}
              </div>
            </div>

            <div>
              <h2 class="schools-directory-heading">
                International GCSE (IGCSE) History &mdash; Cambridge (0470/0977)${hasEdexcelIgcse ? ' &amp; Edexcel (4HI1)' : ''} (${igcseRoutes.length} Courses)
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
            Want to pilot a unit with your department this term?
          </h2>
          <p class="schools-card-body">
            All ${totalCourses} courses and printable booklets are open with zero student logins. Email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link" style="font-weight: 700;">contact@historystep.co.uk</a> to run a Spring or Summer pilot unit and share feedback &mdash; or download the <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="font-weight: 700;">Whole-School Course List (3p PDF)</a>. Home educating in the UK? <a href="/home-ed/" class="schools-inline-link" style="font-weight: 700;">View our Home Education guide</a>.
          </p>
        </div>
        <div class="schools-footer-actions">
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
            href="mailto:contact@historystep.co.uk?subject=HistoryStep%20Teacher%20Feedback%20%2F%20Enquiry"
            class="schools-btn schools-btn-primary"
          >
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            <span>Say Hello by Email</span>
          </a>
        </div>
      </section>

      <!-- Read-Only ECT & Non-Specialist Teacher Guide Modal (<dialog closedby="any">) -->
      <dialog id="schools-teacher-guide-dialog" class="schools-tg-dialog" closedby="any" aria-labelledby="schools-tg-title">
        <div id="schools-tg-content" class="schools-tg-content"></div>
      </dialog>
    </article>
  `;

  wireShowcaseInteractions(container);
}
