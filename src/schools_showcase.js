/**
 * For UK Primary, KS3 & GCSE History Teachers (/schools/)
 * Product-led 4-band conversion showcase:
 *   1. Lean teacher-to-teacher hero (zero dead badge pills, 2 clear CTAs)
 *   2. Interactive 4-tab Key-Stage Sample Switcher (KS2, KS3, Edexcel, AQA & OCR)
 *   3. 18-second self-hosted product demos + single 3-item classroom strip
 *   4. Progressive-disclosure 58-course directory (<details>) + contact/provenance footer
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import { MASTERPIECES_DATA } from './data/masterpieces_data.js';
import { resolvePdfUrl, resolveVideoUrl } from './engine/assets.js';

const VERIFIED_STATS = {
  lessons: 604,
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

function wireShowcaseInteractions(root) {
  if (!root) return;

  // 1. In-page smooth anchor links (e.g. #schools-try-tomorrow, #schools-demos)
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

  // 2. Accessible Key-Stage Sample Switcher tabs (WAI-ARIA + Modern Web Guidance tabs pattern)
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

    // Keep tab state synced if Find-in-Page opens an inactive hidden="until-found" panel
    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const matchTab = tabs.find((t) => `panel-${t.dataset.stage}` === panel.id);
        if (matchTab) activateTab(matchTab);
      });
    });
  }

  // 3. Lazy-load video posters & metadata fallback when HTMLMediaElement.loading is unsupported
  const supportsLazyMedia =
    typeof HTMLMediaElement !== 'undefined' &&
    Object.prototype.hasOwnProperty.call(HTMLMediaElement.prototype, 'loading');
  if (!supportsLazyMedia && typeof IntersectionObserver !== 'undefined') {
    const lazyVideos = root.querySelectorAll('video[loading="lazy"]');
    if (lazyVideos.length) {
      const mediaObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const video = entry.target;
            if (video.dataset.poster) {
              video.poster = video.dataset.poster;
              delete video.dataset.poster;
            }
            if (video.dataset.preload) {
              video.preload = video.dataset.preload;
              delete video.dataset.preload;
            }
            observer.unobserve(video);
          });
        },
        { rootMargin: '200px 0px' },
      );

      lazyVideos.forEach((video) => {
        if (video.hasAttribute('poster')) {
          video.dataset.poster = video.getAttribute('poster');
          video.removeAttribute('poster');
        }
        if (video.hasAttribute('preload') && video.getAttribute('preload') !== 'none') {
          video.dataset.preload = video.getAttribute('preload');
        }
        video.preload = 'none';
        mediaObserver.observe(video);
      });
    }
  }
}

export function renderSchoolsShowcase() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const gcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('GCSE'));
  const edexcelRoutes = gcseRoutes.filter((r) => r.examBoard.includes('Edexcel'));
  const aqaOcrRoutes = gcseRoutes.filter((r) => !r.examBoard.includes('Edexcel'));
  const ks3Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
  const ks2Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 2'));
  const totalCourses = SEO_UNIT_ROUTES.length;
  const masterpiecesCount = Array.isArray(MASTERPIECES_DATA) ? MASTERPIECES_DATA.length : 53;

  // 3 short self-hosted product demo videos (R2 in production, /video/ locally)
  const demoAudioSendUrl = resolveVideoUrl('/video/schools_showcase/demo_studio_audio_send.mp4');
  const demoMasterpieceUrl = resolveVideoUrl('/video/schools_showcase/demo_masterpiece_two_voice.mp4');
  const demoLessonPrintUrl = resolveVideoUrl('/video/schools_showcase/demo_lesson_to_print.mp4');

  // Instant-open sample PDFs across KS2, KS3, GCSE Edexcel & GCSE AQA/OCR
  const ks2EgyptTextbookPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_textbook.pdf');
  const ks2EgyptLitPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_literary_companion.pdf');
  const ks2RomansTextbookPdf = resolvePdfUrl('/pdfs/ks2_romans_textbook.pdf');
  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const weimarSheetPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf');
  const aqaElizabethSheetPdf = resolvePdfUrl(
    '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_lesson_01_workbook.pdf',
  );
  const aqaArmada2027PackPdf = resolvePdfUrl(
    '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2027_spanish_armada_pack.pdf',
  );
  const aqaHastings2027PackPdf = resolvePdfUrl(
    '/pdfs/aqa_norman_england/aqa_he_norman_2027_battle_of_hastings_pack.pdf',
  );
  const aqaKenilworth2028PackPdf = resolvePdfUrl(
    '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2028_kenilworth_castle_pack.pdf',
  );
  const aqaWhiteTower2028PackPdf = resolvePdfUrl(
    '/pdfs/aqa_norman_england/aqa_he_norman_2028_white_tower_pack.pdf',
  );

  // Additional whole-unit & exam samples
  const sbeTextbookPdf = resolvePdfUrl('/pdfs/second_british_empire_textbook.pdf');
  const aorTextbookPdf = resolvePdfUrl('/pdfs/age_of_revolutions_textbook.pdf');
  const interwarWorkbookPdf = resolvePdfUrl('/pdfs/interwar_ww2_pupil_workbook.pdf');
  const interwarMarkschemePdf = resolvePdfUrl('/pdfs/interwar_ww2_pupil_workbook_markscheme.pdf');
  const sbeRetrievalPdf = resolvePdfUrl('/pdfs/second_british_empire_retrieval_companion.pdf');
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/whole_school_curriculum_overview.pdf');

  const stageTabs = [
    {
      id: 'ks2',
      label: `KS2 Primary (${ks2Routes.length})`,
      stageClass: 'is-ks2',
      tag: `Key Stage 2 (Years 3–6) &bull; ${ks2Routes.length} Courses`,
      title: 'Ancient Egypt: 16-Page Illustrated Textbook',
      thumb: '/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp',
      alt: 'Spread from Key Stage 2 Ancient Egypt 16-page illustrated textbook showing Nile Valley photo and custom map',
      pdfUrl: ks2EgyptTextbookPdf,
      pdfLabel: 'Open 16p Textbook PDF',
      unitId: 'ks2_ancient_egypt',
      unitLabel: 'Open Live KS2 Course',
      bullets: [
        '16-page illustrated classroom textbooks with bespoke maps and picture glossaries.',
        'Primary reading ages (FK &le; 12.0), strictly isolated from KS3/GCSE content.',
        '&ldquo;Who Was This?&rdquo; trading cards and 3-Voice Literary Read-Aloud Companions.',
      ],
      moreLinks: `<a href="${escapeHtml(ks2EgyptLitPdf)}" target="_blank" rel="noopener" class="schools-inline-link">8p Read-Aloud Companion</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(ks2RomansTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link">KS2 Romans 16p Textbook</a>`,
    },
    {
      id: 'ks3',
      label: `KS3 Years 7–9 (${ks3Routes.length})`,
      stageClass: 'is-ks3',
      tag: `Core KS3 Edition v2 &bull; ${ks3Routes.length} Courses`,
      title: 'Interwar Dictatorships &amp; WWII: Lesson 1 Spread',
      thumb: '/images/schools_showcase/sample_ks3_interwar_spread.webp',
      alt: 'Double-page monochrome pupil spread for KS3 Interwar Dictatorships Lesson 1 showing 5-stage Cornell notes and 3-regime matrix',
      pdfUrl: interwarSheetPdf,
      pdfLabel: 'Open 2-Page Sheet PDF',
      unitId: 'interwar_ww2',
      unitLabel: 'Open Live KS3 Course',
      bullets: [
        'Open causal webs and primary-source friction instead of mechanical box-filling.',
        'Crisp <code>#000000</code> copier-ready sheets with generous 8.5mm handwriting lines.',
        'Full-colour art centrefolds with Two-Voice Audio Tours and Unexpected Museum enquiries.',
      ],
      moreLinks: `<a href="${escapeHtml(interwarWorkbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link">16p Full Workbook</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(interwarMarkschemePdf)}" target="_blank" rel="noopener" class="schools-inline-link">12p Teacher Copy</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(sbeRetrievalPdf)}" target="_blank" rel="noopener" class="schools-inline-link">8p Retrieval Pack</a>
        <span aria-hidden="true">&bull;</span>
        <a href="/units/second_british_empire/retrieval_answers.html" target="_blank" rel="noopener" class="schools-inline-link">Interactive Web Key</a>`,
    },
    {
      id: 'edexcel',
      label: `GCSE Edexcel (${edexcelRoutes.length})`,
      stageClass: 'is-gcse',
      tag: `GCSE Edexcel 1HI0 &bull; ${edexcelRoutes.length} Courses`,
      title: 'Weimar &amp; Nazi Germany: Origins (1918–19)',
      thumb: '/images/schools_showcase/sample_gcse_edexcel_weimar_spread.webp',
      alt: 'Double-page monochrome GCSE Edexcel Weimar Republic Lesson 1 spread with Cornell notes and Paper 3 12-mark Explain Why task',
      pdfUrl: weimarSheetPdf,
      pdfLabel: 'Open Edexcel Sheet PDF',
      unitId: 'weimar_nazi_germany',
      unitLabel: 'Open Live Edexcel Course',
      bullets: [
        'Verbatim Key-Topic specification wording across lessons, Spec Trees, and 5-Ring Mind Maps.',
        '28-page narrative classroom textbooks matched 1-to-1 with Cornell workbooks.',
        'Unseen A4 mock papers, loose Source Booklets, and Grade 9 WAGOLLs.',
      ],
      moreLinks: `<a href="/units/edexcel_medicine/mock_a_2026_predict.html" target="_blank" rel="noopener" class="schools-inline-link">Medicine Mock Paper</a>
        <span aria-hidden="true">&bull;</span>
        <a href="/units/edexcel_medicine/mock_a_2026_predict_mark_scheme.html" target="_blank" rel="noopener" class="schools-inline-link">Mark Scheme &amp; WAGOLLs</a>
        <span aria-hidden="true">&bull;</span>
        <button type="button" class="schools-inline-btn" onclick="window.switchView && window.switchView('mock-exams', 'edexcel_medicine')">Live Exam Hub &rarr;</button>`,
    },
    {
      id: 'aqa-ocr',
      label: `GCSE AQA &amp; OCR (${aqaOcrRoutes.length})`,
      stageClass: 'is-gcse',
      tag: `GCSE AQA 8145 &amp; OCR J198 &bull; ${aqaOcrRoutes.length} Courses`,
      title: 'AQA 2027 Historic Environment: The Spanish Armada (8-Page Pack + Audio)',
      thumb: '/images/schools_showcase/sample_aqa_2027_armada_cover.webp',
      thumbPortrait: true,
      alt: 'Front cover of the HistoryStep AQA 2027 Historic Environment 8-page exam booklet for The Spanish Armada with museum painting and Studio Audio Guide QR code',
      pdfUrl: aqaArmada2027PackPdf,
      pdfLabel: 'Open 2027 Armada 8p Pack (PDF)',
      unitId: 'aqa_elizabethan_england',
      unitLabel: 'Open Live AQA Course',
      bullets: [
        'Rotating AQA 8145 Paper 2B sites pre-built 3 exam years ahead (2027, 2028 &amp; 2029)&mdash;never rewrite a Historic Environment unit again.',
        'Full British Historian Studio Audio Guides covering all 7 AQA criteria, interactive site pins, and 16-mark Q4 Essay Sandboxes.',
        'Zero-prep 8-page booklets with Audio Guide QR codes, Page 8 Mark Schemes, and Level 2 &rarr; Level 4 paragraph upgrades.',
      ],
      moreLinks: `<a href="${escapeHtml(aqaHastings2027PackPdf)}" target="_blank" rel="noopener" class="schools-inline-link">2027 Hastings 8p Pack (PDF)</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(aqaKenilworth2028PackPdf)}" target="_blank" rel="noopener" class="schools-inline-link">2028 Kenilworth 8p Pack (PDF)</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(aqaWhiteTower2028PackPdf)}" target="_blank" rel="noopener" class="schools-inline-link">2028 White Tower 8p Pack (PDF)</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(aqaElizabethSheetPdf)}" target="_blank" rel="noopener" class="schools-inline-link">AQA Lesson 1 Spread (PDF)</a>
        <span aria-hidden="true">&bull;</span>
        <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Whole-School Overview (3p PDF)</a>`,
    },
  ];

  container.innerHTML = `
    <article class="schools-showcase-wrap" aria-labelledby="schools-hero-heading">
      <!-- Band 1: Lean Teacher-to-Teacher Hero -->
      <section class="schools-hero">
        <div class="schools-hero-eyebrow">
          <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
          <span>Built by a practising UK History teacher &bull; No student logins</span>
        </div>
        <h1 id="schools-hero-heading" class="schools-hero-title">
          History lessons, studio audio, and booklets ready for tomorrow
        </h1>
        <p class="schools-hero-lead">
          Explore <strong>${totalCourses} complete courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) across <strong>KS2 (${ks2Routes.length})</strong>, <strong>KS3 (${ks3Routes.length})</strong>, and <strong>GCSE (${edexcelRoutes.length} Edexcel, ${gcseRoutes.filter((r) => r.examBoard.includes('AQA')).length} AQA &amp; ${gcseRoutes.filter((r) => r.examBoard.includes('OCR')).length} OCR)</strong>—built to replace cluttered slides and pricey textbooks.
        </p>
        <div class="schools-hero-actions">
          <a href="#schools-try-tomorrow" class="schools-btn schools-btn-primary">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>Try a Sample Pack</span>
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

      <!-- Band 2: Interactive Key-Stage Sample Switcher -->
      <section id="schools-try-tomorrow" class="schools-switcher-section" aria-labelledby="schools-switcher-heading">
        <span id="schools-pedagogy" class="schools-anchor-alias" aria-hidden="true"></span>
        <span id="schools-sample-pack" class="schools-anchor-alias" aria-hidden="true"></span>

        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-switcher-heading" class="schools-section-heading">
              Pick your Key Stage &mdash; inspect a real sheet &amp; lesson
            </h2>
            <p class="schools-section-lead">
              No sign-up required. Open a print-room PDF or jump straight into the live classroom lesson.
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
                        <span>${escapeHtml(tab.unitLabel)} &rarr;</span>
                      </a>
                    </div>

                    <div class="schools-stage-more">
                      <span>More samples:</span>
                      ${tab.moreLinks}
                    </div>
                  </div>
                </div>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </section>

      <!-- Band 3: 18-Second Self-Hosted Product Demos + Single Trust Strip -->
      <section id="schools-demos" class="schools-demos-section" aria-labelledby="schools-demos-heading">
        <div class="schools-section-header-row">
          <div>
            <h2 id="schools-demos-heading" class="schools-section-heading">
              See &amp; Hear It in 18 Seconds
            </h2>
          </div>
          <span class="schools-demos-note">Click play with sound on to hear the real British studio voices.</span>
        </div>

        <div class="schools-demos-grid">
          <article class="schools-demo-card">
            <div class="schools-video-wrap">
              <video
                controls
                loading="lazy"
                preload="none"
                playsinline
                width="640"
                height="360"
                poster="/images/schools_showcase/poster_studio_audio_send.webp"
                aria-label="Demo: Studio Audio and SEND Reading Support"
              >
                <source src="${escapeHtml(demoAudioSendUrl)}" type="video/mp4" />
              </video>
            </div>
            <div class="schools-demo-meta">
              <div class="schools-demo-title-row">
                <strong class="schools-demo-title">Studio Audio &amp; SEND Reading</strong>
                <span class="schools-demo-duration">0:18</span>
              </div>
              <p class="schools-demo-desc">British studio narration, Easy Read font, and 1-click coloured page tints.</p>
            </div>
          </article>

          <article class="schools-demo-card">
            <div class="schools-video-wrap">
              <video
                controls
                loading="lazy"
                preload="none"
                playsinline
                width="640"
                height="360"
                poster="/images/schools_showcase/poster_masterpiece_two_voice.webp"
                aria-label="Demo: Two-Voice Masterpiece and Source Tours"
              >
                <source src="${escapeHtml(demoMasterpieceUrl)}" type="video/mp4" />
              </video>
            </div>
            <div class="schools-demo-meta">
              <div class="schools-demo-title-row">
                <strong class="schools-demo-title">Two-Voice Source Tours</strong>
                <span class="schools-demo-duration">0:18</span>
              </div>
              <p class="schools-demo-desc">${masterpiecesCount} curated artworks and 1,770 guided source enquiries ready for the board.</p>
            </div>
          </article>

          <article class="schools-demo-card">
            <div class="schools-video-wrap">
              <video
                controls
                loading="lazy"
                preload="none"
                playsinline
                width="640"
                height="360"
                poster="/images/schools_showcase/poster_lesson_to_print.webp"
                aria-label="Demo: Digital Lesson to Print Booklet"
              >
                <source src="${escapeHtml(demoLessonPrintUrl)}" type="video/mp4" />
              </video>
            </div>
            <div class="schools-demo-meta">
              <div class="schools-demo-title-row">
                <strong class="schools-demo-title">Digital Lesson to Print Booklet</strong>
                <span class="schools-demo-duration">0:16</span>
              </div>
              <p class="schools-demo-desc">Screen lessons paired 1-to-1 with monochrome pupil sheets and KS2 textbooks.</p>
            </div>
          </article>
        </div>

        <div class="schools-classroom-strip" aria-label="Classroom essentials">
          <div class="schools-strip-item">
            <i class="fa-solid fa-shield-halved" style="color: #059669;" aria-hidden="true"></i>
            <span><strong>No student logins or pupil data</strong> &mdash; share straight to Google Classroom or Teams.</span>
          </div>
          <div class="schools-strip-item">
            <i class="fa-solid fa-print" style="color: #d97706;" aria-hidden="true"></i>
            <span><strong>Crisp #000000 8.5mm printouts</strong> &mdash; one double-sided sheet or a full A3 booklet.</span>
          </div>
          <div class="schools-strip-item">
            <i class="fa-solid fa-headphones" style="color: #0284c7;" aria-hidden="true"></i>
            <span><strong>British studio audio &amp; Easy Read</strong> &mdash; live sentence tracking and coloured tints.</span>
          </div>
        </div>
      </section>

      <!-- Band 4: Collapsible 58-Course Directory + Contact Footer -->
      <details id="schools-directory" class="schools-directory-details">
        <summary class="schools-directory-summary">
          <span class="schools-directory-summary-title">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i>
            <span>Browse all ${totalCourses} courses &amp; curriculum docs</span>
          </span>
          <span class="schools-directory-summary-meta">
            <span>${ks2Routes.length} KS2 &bull; ${ks3Routes.length} KS3 &bull; ${gcseRoutes.length} GCSE</span>
            <i class="fa-solid fa-chevron-down schools-directory-chevron" aria-hidden="true"></i>
          </span>
        </summary>

        <div class="schools-directory-body">
          <div class="schools-docs-bar">
            <span>Curriculum &amp; print handbooks:</span>
            <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link">Whole-School Overview (3p PDF)</a>
            <span aria-hidden="true">&bull;</span>
            <a href="/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf" target="_blank" rel="noopener" class="schools-inline-link">Pedagogy &amp; Research (4p PDF)</a>
            <span aria-hidden="true">&bull;</span>
            <a href="/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.pdf" target="_blank" rel="noopener" class="schools-inline-link">Photocopier Handbook (PDF)</a>
          </div>

          <div class="schools-directory-section" aria-label="Complete course directory">
            <div>
              <h2 class="schools-directory-heading">
                Key Stage 2: Primary History (${ks2Routes.length} Courses)
              </h2>
              <div class="schools-courses-grid">
                ${renderCoursePills(ks2Routes)}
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
          </div>
        </div>
      </details>

      <section class="schools-footer-card">
        <div class="schools-footer-copy">
          <h2 class="schools-card-title">
            Tried a sheet with your class? I&rsquo;d genuinely love to hear how it went.
          </h2>
          <p class="schools-card-body">
            Email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link" style="font-weight: 700;">contact@historystep.co.uk</a> with feedback or topic requests. Every historical image is cleared in our <a href="/master_rights_register.html" target="_blank" rel="noopener" class="schools-inline-link" style="font-weight: 700;">Master Provenance &amp; Copyright Register</a>.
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
    </article>
  `;

  wireShowcaseInteractions(container);
}
