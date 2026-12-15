/**
 * For UK Primary, KS3 & GCSE History Teachers (/schools/)
 * Visual showroom featuring real print spread previews, 20-second self-hosted
 * studio-audio product demos, and plain teacher-to-teacher copy.
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import { MASTERPIECES_DATA } from './data/masterpieces_data.js';
import { resolvePdfUrl, resolveVideoUrl } from './engine/assets.js';

// Verified counts from database.json, public/audio/, public/data/source_tours/ & masterpieces_data.js
const VERIFIED_STATS = {
  lessons: 604,
  studioBlocks: 2866,
  guidedSourceTours: 1770,
  literaryCompanions: 161,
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

export function renderSchoolsShowcase() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const gcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('GCSE'));
  const edexcelCount = gcseRoutes.filter((r) => r.examBoard.includes('Edexcel')).length;
  const aqaCount = gcseRoutes.filter((r) => r.examBoard.includes('AQA')).length;
  const ocrCount = gcseRoutes.filter((r) => r.examBoard.includes('OCR')).length;
  const ks3Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
  const ks2Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 2'));
  const totalCourses = SEO_UNIT_ROUTES.length;
  const masterpiecesCount = Array.isArray(MASTERPIECES_DATA) ? MASTERPIECES_DATA.length : 53;

  // 3 short self-hosted product demo videos (R2 in production, /video/ locally)
  const demoAudioSendUrl = resolveVideoUrl('/video/schools_showcase/demo_studio_audio_send.mp4');
  const demoMasterpieceUrl = resolveVideoUrl('/video/schools_showcase/demo_masterpiece_two_voice.mp4');
  const demoLessonPrintUrl = resolveVideoUrl('/video/schools_showcase/demo_lesson_to_print.mp4');

  // Instant-open "Try Tomorrow" sample PDFs covering KS2, KS3, GCSE Edexcel & GCSE AQA
  const ks2EgyptTextbookPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_textbook.pdf');
  const ks2EgyptLitPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_literary_companion.pdf');
  const ks2RomansTextbookPdf = resolvePdfUrl('/pdfs/ks2_romans_textbook.pdf');
  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const weimarSheetPdf = resolvePdfUrl('/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf');
  const aqaElizabethSheetPdf = resolvePdfUrl(
    '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_lesson_01_workbook.pdf',
  );

  // Whole-unit sample booklets
  const sbeTextbookPdf = resolvePdfUrl('/pdfs/second_british_empire_textbook.pdf');
  const aorTextbookPdf = resolvePdfUrl('/pdfs/age_of_revolutions_textbook.pdf');
  const interwarWorkbookPdf = resolvePdfUrl('/pdfs/interwar_ww2_pupil_workbook.pdf');
  const interwarMarkschemePdf = resolvePdfUrl('/pdfs/interwar_ww2_pupil_workbook_markscheme.pdf');
  const sbeWorkbookPdf = resolvePdfUrl('/pdfs/second_british_empire_pupil_workbook.pdf');
  const sbeRetrievalPdf = resolvePdfUrl('/pdfs/second_british_empire_retrieval_companion.pdf');
  const sbeAnswerKeyPdf = resolvePdfUrl('/pdfs/second_british_empire_retrieval_answer_key.pdf');
  const wholeSchoolOverviewPdf = resolvePdfUrl('/pdfs/whole_school_curriculum_overview.pdf');

  container.innerHTML = `
    <article class="schools-showcase-wrap" aria-labelledby="schools-hero-heading">
      <!-- Lean Teacher-to-Teacher Hero -->
      <section class="schools-hero">
        <div class="schools-hero-eyebrow">
          <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
          <span>For UK Primary (KS2), KS3 &amp; GCSE History Teachers</span>
        </div>
        <h1 id="schools-hero-heading" class="schools-hero-title">
          History lessons, studio audio, and printable booklets you can actually teach tomorrow
        </h1>
        <p class="schools-hero-lead">
          Built by a practising UK History teacher to replace cluttered PowerPoints and &pound;18 textbooks—without pupil logins or setup headaches. Explore <strong>${totalCourses} complete courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} lessons) across <strong>KS2 (${ks2Routes.length})</strong>, <strong>KS3 (${ks3Routes.length})</strong>, and <strong>GCSE (${edexcelCount} Edexcel, ${aqaCount} AQA &amp; ${ocrCount} OCR)</strong>.
        </p>

        <div class="schools-proof-strip" aria-label="Verified curriculum metrics">
          <span class="schools-proof-item">
            <i class="fa-solid fa-layer-group" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${totalCourses} Courses &bull; ${VERIFIED_STATS.lessons.toLocaleString()} Lessons</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-headphones" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.studioBlocks.toLocaleString()} Studio Blocks</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-microphone-lines" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.guidedSourceTours.toLocaleString()} Guided Source Tours</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-book-open-reader" style="color: #fbbf24;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.literaryCompanions} Read-Aloud Companions</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-shield-halved" style="color: #34d399;" aria-hidden="true"></i>
            <span>No Student Logins &bull; Zero Pupil Data</span>
          </span>
        </div>

        <div class="schools-hero-actions">
          <a href="#schools-demos" class="schools-btn schools-btn-primary">
            <i class="fa-solid fa-circle-play" aria-hidden="true"></i>
            <span>Watch 20-Second Demos</span>
          </a>
          <a href="#schools-sample-pack" class="schools-btn schools-btn-glass">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>Inspect Real Spreads</span>
          </a>
          <a
            href="/"
            class="schools-btn schools-btn-subtle"
            onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}"
          >
            <i class="fa-solid fa-compass" aria-hidden="true"></i>
            <span>Browse All ${totalCourses} Courses</span>
          </a>
        </div>
      </section>

      <!-- Section 1: 3 Short Feature Demo Videos -->
      <section id="schools-demos" class="schools-demos-section" aria-labelledby="schools-demos-heading">
        <div class="schools-section-header-row">
          <div>
            <div class="schools-section-eyebrow" style="color: #0284c7;">
              <i class="fa-solid fa-film" aria-hidden="true"></i>
              <span>Real Product Previews &bull; Studio Audio Included</span>
            </div>
            <h2 id="schools-demos-heading" class="schools-section-heading">
              See It Working in 20 Seconds
            </h2>
          </div>
          <span class="schools-demos-note">Click play with sound on to hear the real British studio voices.</span>
        </div>

        <div class="schools-demos-grid">
          <article class="schools-demo-card">
            <div class="schools-video-wrap">
              <video
                controls
                preload="none"
                playsinline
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
                preload="none"
                playsinline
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
                preload="none"
                playsinline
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
      </section>

      <!-- Section 2: Real Print Spread Previews (KS2, KS3, Edexcel, AQA) -->
      <section id="schools-sample-pack" class="schools-sample-band" aria-labelledby="schools-samples-heading">
        <div class="schools-sample-top">
          <span class="schools-badge-pill">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i> Try One Tomorrow &bull; No Sign-Up Needed
          </span>
          <span class="schools-sample-spec">
            Real Pages From Live PDFs &bull; 8.5mm Lines &bull; Built-In Audio QR Codes
          </span>
        </div>
        <h2 id="schools-samples-heading" class="schools-section-heading">
          Judge the Print Quality in 5 Seconds
        </h2>
        <p class="schools-section-lead">
          Click any spread below to open the real PDF and run off a test copy on your school photocopier.
        </p>

        <div class="schools-sample-grid">
          <article class="schools-sample-card is-ks2">
            <a href="${escapeHtml(ks2EgyptTextbookPdf)}" target="_blank" rel="noopener" class="schools-spread-thumb-link" aria-label="Open KS2 Ancient Egypt 16-Page Illustrated Textbook PDF">
              <img
                src="/images/schools_showcase/sample_ks2_ancient_egypt_spread.webp"
                alt="Spread from Key Stage 2 Ancient Egypt 16-page illustrated textbook showing Nile Valley photo and custom map"
                width="1200"
                height="760"
                loading="lazy"
                class="schools-spread-thumb"
              />
            </a>
            <div class="schools-sample-body">
              <span class="schools-sample-tag">Key Stage 2 (Years 3&ndash;6) &bull; Primary</span>
              <strong class="schools-sample-title">Ancient Egypt: 16-Page Illustrated Textbook</strong>
              <span class="schools-sample-desc">Custom Nile map, calm primary typography, and picture glossary.</span>
              <div class="schools-sample-links">
                <a href="${escapeHtml(ks2EgyptTextbookPdf)}" target="_blank" rel="noopener" class="schools-sample-cta">
                  <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 16p Textbook &rarr;
                </a>
                <a href="${escapeHtml(ks2EgyptLitPdf)}" target="_blank" rel="noopener" class="schools-sample-sublink">
                  + 8p Read-Aloud Companion
                </a>
              </div>
            </div>
          </article>

          <article class="schools-sample-card is-ks3">
            <a href="${escapeHtml(interwarSheetPdf)}" target="_blank" rel="noopener" class="schools-spread-thumb-link" aria-label="Open KS3 Interwar Dictatorships Lesson 1 PDF">
              <img
                src="/images/schools_showcase/sample_ks3_interwar_spread.webp"
                alt="Double-page monochrome pupil spread for KS3 Interwar Dictatorships Lesson 1 showing 5-stage Cornell notes and 3-regime matrix"
                width="1200"
                height="760"
                loading="lazy"
                class="schools-spread-thumb"
              />
            </a>
            <div class="schools-sample-body">
              <span class="schools-sample-tag">Key Stage 3 &bull; 2-Page A4 Lesson Sheet</span>
              <strong class="schools-sample-title">Interwar Dictatorships &amp; WWII: Lesson 1</strong>
              <span class="schools-sample-desc">Crisp #000000 Cornell roadmap, 3-regime matrix, and 8.5mm lines.</span>
              <div class="schools-sample-links">
                <a href="${escapeHtml(interwarSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-cta">
                  <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 2-Page Sheet &rarr;
                </a>
              </div>
            </div>
          </article>

          <article class="schools-sample-card is-gcse">
            <a href="${escapeHtml(weimarSheetPdf)}" target="_blank" rel="noopener" class="schools-spread-thumb-link" aria-label="Open GCSE Edexcel Weimar Germany Lesson 1 PDF">
              <img
                src="/images/schools_showcase/sample_gcse_edexcel_weimar_spread.webp"
                alt="Double-page monochrome GCSE Edexcel Weimar Republic Lesson 1 spread with Cornell notes and Paper 3 12-mark Explain Why task"
                width="1200"
                height="760"
                loading="lazy"
                class="schools-spread-thumb"
              />
            </a>
            <div class="schools-sample-body">
              <span class="schools-sample-tag">GCSE Edexcel 1HI0 &bull; Lesson 1 Sheet</span>
              <strong class="schools-sample-title">Weimar &amp; Nazi Germany: Origins (1918&ndash;19)</strong>
              <span class="schools-sample-desc">Spec-locked 5-stage roadmap, key terms checklist, and Paper 3 practice.</span>
              <div class="schools-sample-links">
                <a href="${escapeHtml(weimarSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-cta">
                  <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open Edexcel Sheet &rarr;
                </a>
              </div>
            </div>
          </article>

          <article class="schools-sample-card is-gcse">
            <a href="${escapeHtml(aqaElizabethSheetPdf)}" target="_blank" rel="noopener" class="schools-spread-thumb-link" aria-label="Open GCSE AQA Elizabethan England Lesson 1 PDF">
              <img
                src="/images/schools_showcase/sample_gcse_aqa_elizabeth_spread.webp"
                alt="Double-page monochrome GCSE AQA Elizabethan England Lesson 1 spread with narrative questions and 8-mark How Convincing task"
                width="1200"
                height="760"
                loading="lazy"
                class="schools-spread-thumb"
              />
            </a>
            <div class="schools-sample-body">
              <span class="schools-sample-tag">GCSE AQA 8145 &bull; Lesson 1 Sheet</span>
              <strong class="schools-sample-title">Elizabethan England: Court &amp; Parliament</strong>
              <span class="schools-sample-desc">AQA Paper 2 lesson spread with Interpretation practice and 2027 Armada prep.</span>
              <div class="schools-sample-links">
                <a href="${escapeHtml(aqaElizabethSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-cta">
                  <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open AQA Sheet &rarr;
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- Section 3: Sleek 3-Item Classroom Strip + Lean KS2/KS3/GCSE Breakdown -->
      <section class="schools-classroom-strip" aria-label="Classroom essentials">
        <div class="schools-strip-item">
          <i class="fa-solid fa-shield-halved" style="color: #059669;" aria-hidden="true"></i>
          <span><strong>No student logins or pupil data</strong> &mdash; share one link straight to Google Classroom or Teams.</span>
        </div>
        <div class="schools-strip-item">
          <i class="fa-solid fa-print" style="color: #d97706;" aria-hidden="true"></i>
          <span><strong>Crisp #000000 copier-friendly pupil sheets</strong> &mdash; print one double-sided sheet or a full A3 booklet.</span>
        </div>
        <div class="schools-strip-item">
          <i class="fa-solid fa-headphones" style="color: #0284c7;" aria-hidden="true"></i>
          <span><strong>British studio audio &amp; Easy Read built in</strong> &mdash; live sentence tracking and coloured reading overlays.</span>
        </div>
      </section>

      <section id="schools-pedagogy" class="schools-pedagogy-section">
        <div class="schools-section-eyebrow" style="color: #0284c7;">
          <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
          <span>Every Key Stage</span>
        </div>
        <h2 class="schools-section-heading">Why HistoryStep Stands Apart</h2>

        <div class="schools-pedagogy-grid">
          <div class="schools-pedagogy-card is-ks2">
            <div class="schools-section-eyebrow" style="color: #4f46e5;">
              Key Stage 2 &bull; Years 3&ndash;6 (${ks2Routes.length} Courses)
            </div>
            <h3 class="schools-card-title">Primary Reading &amp; Safeguarding</h3>
            <ul class="schools-pedagogy-list">
              <li>16-page illustrated classroom textbooks with bespoke maps.</li>
              <li>Primary reading ages (FK &le; 12.0), isolated from KS3/GCSE content.</li>
              <li>&ldquo;Who Was This?&rdquo; cards and 3-Voice Literary Companions.</li>
            </ul>
          </div>

          <div class="schools-pedagogy-card is-ks3">
            <div class="schools-section-eyebrow" style="color: #0284c7;">
              Core KS3 Edition v2 &bull; Years 7&ndash;9 (${ks3Routes.length} Courses)
            </div>
            <h3 class="schools-card-title">Deep Thinking Before GCSE</h3>
            <ul class="schools-pedagogy-list">
              <li>Open causal webs and source friction instead of box-filling.</li>
              <li>Full-colour art centrefolds with Two-Voice Source Audio Tours.</li>
              <li>Unexpected Museum object enquiries with Teacher Copies.</li>
            </ul>
          </div>

          <div class="schools-pedagogy-card is-gcse">
            <div class="schools-section-eyebrow" style="color: #b45309;">
              GCSE (9&ndash;1) &bull; Edexcel, AQA &amp; OCR (${gcseRoutes.length} Courses)
            </div>
            <h3 class="schools-card-title">Spec Word-Lock &amp; Exam Rigour</h3>
            <ul class="schools-pedagogy-list">
              <li>Exact specification wording across lessons, Spec Trees, and Mind Maps.</li>
              <li>28-page narrative textbooks matched 1-to-1 with Cornell workbooks.</li>
              <li>Timed A4 mocks, loose Source Booklets, and Grade 9 WAGOLLs.</li>
            </ul>
          </div>
        </div>

        <div class="schools-pedagogy-docs">
          <span>Full curriculum docs:</span>
          <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Whole-School Overview (3p PDF)</a>
          <span aria-hidden="true">&bull;</span>
          <a href="/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Pedagogy &amp; Research (4p PDF)</a>
          <span aria-hidden="true">&bull;</span>
          <a href="/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.pdf" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Photocopier Handbook (PDF)</a>
        </div>
      </section>

      <!-- Section 4: 4 Separate Print Booklets Per Course -->
      <section class="schools-section-card">
        <h2 class="schools-section-heading">
          Four Separate Print Booklets Available for Every Unit
        </h2>
        <p class="schools-section-lead">
          Each booklet does one clear job—keeping reading calm, pupil writing spacious, and revision organised.
        </p>

        <div class="schools-tier-grid">
          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #0284c7;">1. Classroom Textbook</div>
              <h3 class="schools-card-title">Uninterrupted Narrative Reading</h3>
              <p class="schools-card-body">
                Illustrated 16p reading books for KS2, and clean narrative anthologies for KS3 &amp; GCSE.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(ks2RomansTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #4f46e5;">KS2 Romans (16p)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(sbeTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Second Empire (16p)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(aorTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Revolutions (20p)</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #059669;">2. Pupil Workbook &amp; Teacher Copy</div>
              <h3 class="schools-card-title">Double-Page Lesson Spreads</h3>
              <p class="schools-card-body">
                Monochrome copier-friendly pupil pages pairing a 5-stage note spine with deep thinking or exam tasks.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(interwarWorkbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Interwar &amp; WWII (16p)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(interwarMarkschemePdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Teacher Copy (12p)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(sbeWorkbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Second Empire (20p)</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #7c3aed;">3. Retrieval Pack &amp; Web Key</div>
              <h3 class="schools-card-title">Spaced Recall Made Simple</h3>
              <p class="schools-card-body">
                Slim recall booklets with 3-tier pips, spaced throwbacks, QR Web Answer Keys, and printable Answer PDFs.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(sbeRetrievalPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">8p Booklet (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(sbeAnswerKeyPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">3p Answer Key</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/units/second_british_empire/retrieval_answers.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">Interactive Key</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #b45309;">4. Mock Papers &amp; Mark Schemes</div>
              <h3 class="schools-card-title">Timed GCSE Exam Practice</h3>
              <p class="schools-card-body">
                Unseen A4 exam papers, loose Source Booklets, separate Mark Schemes, and Grade 9 WAGOLLs.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="/units/edexcel_medicine/mock_a_2026_predict.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #b45309;">Medicine Mock</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/units/edexcel_medicine/mock_a_2026_predict_mark_scheme.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #b45309;">Mark Scheme</a>
              <span style="opacity: 0.45;">&bull;</span>
              <button type="button" class="schools-inline-btn" onclick="window.switchView && window.switchView('mock-exams', 'edexcel_medicine')">
                Live GCSE Exam Hub &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Complete Course Directory -->
      <section class="schools-directory-section" aria-label="Complete course directory">
        <div>
          <h2 class="schools-directory-heading">
            Key Stage 2: Primary History (${ks2Routes.length} ${ks2Routes.length === 1 ? 'Course' : 'Courses'})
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
      </section>

      <!-- Plain Teacher-to-Teacher Contact & Provenance Card -->
      <section class="schools-footer-card">
        <div class="schools-footer-copy">
          <h2 class="schools-card-title">
            Tried a sheet with your class? I&rsquo;d genuinely love to hear how it went.
          </h2>
          <p class="schools-card-body">
            Whether you teach Year 4, lead a secondary History department, or coordinate curriculum across a MAT, email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link" style="color: #0284c7; font-weight: 700;">contact@historystep.co.uk</a> with feedback or topic requests. Every historical image is commercially cleared in our <a href="/master_rights_register.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7; font-weight: 700;">Master Provenance &amp; Copyright Register</a>.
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
}
