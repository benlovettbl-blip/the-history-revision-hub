/**
 * For UK Schools, Heads of Department & MAT Curriculum Leads Showcase (/schools/)
 * Pure educational & pedagogical overview of the complete digital and reprographic curriculum:
 * Core KS3 Edition v2, Key-Topic specification word-locked GCSE (Edexcel, AQA, OCR),
 * safeguarded KS2 reading & Literary Companions, 4-Tier Print Suite, and verified sample packs.
 */

import './schools_showcase.css';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import { MASTERPIECES_DATA } from './data/masterpieces_data.js';
import { resolvePdfUrl } from './engine/assets.js';

// Verified counts from database.json, public/audio/, public/data/source_tours/ & masterpieces_data.js
const VERIFIED_STATS = {
  lessons: 604,
  studioBlocks: 2866,
  guidedSourceTours: 1770,
  quickStoryClips: 4379,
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

  const interwarSheetPdf = resolvePdfUrl('/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf');
  const fbeSheetPdf = resolvePdfUrl('/pdfs/first_british_empire/first_british_empire_lesson_01_workbook.pdf');
  const maoSheetPdf = resolvePdfUrl('/pdfs/maos_china/maos_china_lesson_01_workbook.pdf');
  const ks2EgyptLitPdf = resolvePdfUrl('/pdfs/ks2_ancient_egypt_literary_companion.pdf');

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
      <!-- Hero Banner -->
      <section class="schools-hero">
        <div class="schools-hero-eyebrow">
          <i class="fa-solid fa-school" aria-hidden="true"></i>
          <span>For UK History Heads of Department, Teachers &amp; MAT Curriculum Leads</span>
        </div>
        <h1 id="schools-hero-heading" class="schools-hero-title">
          Complete Digital &amp; Reprographic History Curriculum — Ready to Teach Tomorrow
        </h1>
        <p class="schools-hero-lead">
          <strong>${totalCourses} complete courses</strong> (${VERIFIED_STATS.lessons.toLocaleString()} enquiry lessons) across <strong>Key Stage 2 (Primary)</strong>, <strong>Key Stage 3</strong>, and <strong>GCSE (${edexcelCount} Edexcel 1HI0, ${aqaCount} AQA 8145 &amp; ${ocrCount} OCR Ancient History J198)</strong>—combining zero-login classroom access and British studio audio with print-room-ready Lesson Sheets, Pure Narrative Textbooks, Pupil Workbooks, Retrieval Companions, and Timed Mock Exam Papers with Mark Schemes.
        </p>

        <!-- Verified Proof Strip -->
        <div class="schools-proof-strip" aria-label="Verified curriculum metrics">
          <span class="schools-proof-item">
            <i class="fa-solid fa-layer-group" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${totalCourses} Courses (${VERIFIED_STATS.lessons.toLocaleString()} Lessons)</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-headphones" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.studioBlocks.toLocaleString()} Studio-Voiced Blocks</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-microphone-lines" style="color: #38bdf8;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.guidedSourceTours.toLocaleString()} Guided Source Audio Tours</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-book-open-reader" style="color: #fbbf24;" aria-hidden="true"></i>
            <span>${VERIFIED_STATS.literaryCompanions} Literary Companions</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-palette" style="color: #fbbf24;" aria-hidden="true"></i>
            <span>${masterpiecesCount} Masterpiece Gallery Works</span>
          </span>
          <span class="schools-proof-item">
            <i class="fa-solid fa-shield-halved" style="color: #34d399;" aria-hidden="true"></i>
            <span>Zero Student Accounts &bull; Zero Classroom PII</span>
          </span>
        </div>

        <div class="schools-hero-actions">
          <a href="#schools-sample-pack" class="schools-btn schools-btn-primary">
            <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
            <span>Inspect Sample Sheets</span>
          </a>
          <a href="#schools-pedagogy" class="schools-btn schools-btn-glass">
            <i class="fa-solid fa-compass-drafting" aria-hidden="true"></i>
            <span>Why HistoryStep Stands Apart</span>
          </a>
          <a
            href="/"
            class="schools-btn schools-btn-subtle"
            onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}"
          >
            <i class="fa-solid fa-compass" aria-hidden="true"></i>
            <span>Explore Live Courses</span>
          </a>
        </div>
      </section>

      <!-- 3 Zero-Friction School Pillars -->
      <section class="schools-pillars-grid" aria-label="Core departmental architecture">
        <div class="schools-card">
          <div class="schools-section-eyebrow" style="color: #059669;">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>Zero Student Logins &bull; Instant Classroom Access</span>
          </div>
          <h2 class="schools-card-title">Zero Student Accounts &bull; Zero Classroom PII</h2>
          <p class="schools-card-body">
            No student logins, no pupil personal data stored on servers, and no CSV roster uploads. Share direct lesson, audio, or quiz links straight into Google Classroom or Microsoft Teams with zero DPO friction.
          </p>
        </div>

        <div class="schools-card">
          <div class="schools-section-eyebrow" style="color: #d97706;">
            <i class="fa-solid fa-print" aria-hidden="true"></i>
            <span>Print One Sheet Or A Full Booklet</span>
          </div>
          <h2 class="schools-card-title">2-Page Lesson Sheets &amp; A3 Booklets</h2>
          <p class="schools-card-body">
            Test a single double-sided A4 Lesson Sheet (with uniform 8.5mm handwriting lines and a direct audio/quiz QR code), or print full saddle-stitch departmental booklets with zero layout overflow.
          </p>
        </div>

        <div class="schools-card">
          <div class="schools-section-eyebrow" style="color: #0284c7;">
            <i class="fa-solid fa-headphones" aria-hidden="true"></i>
            <span>SEND &amp; Literacy Built In</span>
          </div>
          <h2 class="schools-card-title">${VERIFIED_STATS.studioBlocks.toLocaleString()} Studio-Voiced Narrative Blocks</h2>
          <p class="schools-card-body">
            Sentence-tracked British studio narration across every lesson, ${VERIFIED_STATS.guidedSourceTours.toLocaleString()} Guided Source Audio Tours, ${VERIFIED_STATS.quickStoryClips.toLocaleString()} Quick Story clips, coloured reading overlays, Easy Read typography, and ${VERIFIED_STATS.literaryCompanions} Literary Companions.
          </p>
        </div>
      </section>

      <!-- Why HistoryStep Stands Apart -->
      <section id="schools-pedagogy" class="schools-pedagogy-section">
        <div class="schools-section-eyebrow" style="color: #0284c7;">
          <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
          <span>Pedagogy &amp; Curriculum Craft</span>
        </div>
        <h2 class="schools-section-heading">Why HistoryStep Stands Apart</h2>
        <p class="schools-section-lead">
          Every resource is authored from historical scholarship and exam-board specifications around Christine Counsell’s story-first discipline—separating uninterrupted reading from deep analytical thinking and low-cost reprographics.
        </p>

        <div class="schools-pedagogy-grid">
          <div class="schools-pedagogy-card is-ks3">
            <div class="schools-section-eyebrow" style="color: #0284c7;">
              Core KS3 Edition v2 &bull; ${ks3Routes.length} Courses
            </div>
            <h3 class="schools-card-title">Deep Reasoning Before GCSE Stems</h3>
            <ul class="schools-pedagogy-list">
              <li><strong>Generative Open Causal Webs:</strong> Primary-source friction and open conceptual synthesis replace mechanical box-filling.</li>
              <li><strong>Full-Colour Contrasting Art Centrefolds:</strong> Curated visual spreads paired with Two-Voice Guided Source Audio Tours.</li>
              <li><strong>£0.04-Friendly Monochrome Interiors:</strong> Pure <code>#000000</code> photocopy-optimised pupil pages with generous 8.5mm open ruled lines.</li>
              <li><strong>Unexpected Museum Enquiries:</strong> Material-culture object analysis alongside deep historical reasoning before GCSE stems.</li>
            </ul>
          </div>

          <div class="schools-pedagogy-card is-gcse">
            <div class="schools-section-eyebrow" style="color: #b45309;">
              GCSE &bull; Edexcel 1HI0, AQA 8145 &amp; OCR J198 (${gcseRoutes.length} Courses)
            </div>
            <h3 class="schools-card-title">Specification Word-Lock &amp; Timed Exam Rigour</h3>
            <ul class="schools-pedagogy-list">
              <li><strong>Key-Topic Verbatim Word-Lock:</strong> Exact exam specification terminology matched across narrative blocks, Spec Trees, and 5-Ring Mind Maps.</li>
              <li><strong>Open Cornell 8.5mm Workbooks:</strong> 5-stage chronological spines paired with 28-Page Pure Narrative Master Textbooks.</li>
              <li><strong>Timed Mocks &amp; Grade 9 WAGOLLs:</strong> Unseen A4 exam-hall papers, loose Source Booklets, and separate examiner-calibrated Mark Schemes.</li>
            </ul>
          </div>

          <div class="schools-pedagogy-card is-ks2">
            <div class="schools-section-eyebrow" style="color: #4f46e5;">
              Key Stage 2 &bull; Primary Years 3–6 (${ks2Routes.length} Courses)
            </div>
            <h3 class="schools-card-title">Age-Calibrated Safeguarding &amp; Read-Aloud Stories</h3>
            <ul class="schools-pedagogy-list">
              <li><strong>Strict Reading-Age Safeguards:</strong> Prose calibrated to primary readability ceilings (FK &le; 12.0), isolating KS2 portals from KS3/GCSE atrocity content.</li>
              <li><strong>Trading-Card Biographies:</strong> Concise &ldquo;Who Was This?&rdquo; cards (&le; 35 words) with click-to-pronounce names and calm read-aloud support.</li>
              <li><strong>3-Voice Literary Companions:</strong> Public-domain stories, eyewitness voices, and true micro-narratives backed by QR-linked British studio audio.</li>
            </ul>
          </div>
        </div>

        <div class="schools-pedagogy-docs">
          <span>Inspect Curriculum &amp; Research Documentation:</span>
          <a href="${escapeHtml(wholeSchoolOverviewPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Whole-School Curriculum Overview (3p PDF)</a>
          <span aria-hidden="true">&bull;</span>
          <a href="/history_revision_hub_guidance/Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Disciplinary Pedagogy &amp; Research Evidence (4p PDF)</a>
          <span aria-hidden="true">&bull;</span>
          <a href="/history_revision_hub_guidance/Guide_03_Reprographics_and_Print_Handbook.pdf" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Reprographics &amp; Print Handbook (PDF)</a>
        </div>
      </section>

      <!-- Try Tomorrow: Verified Standalone Lesson Sheets & Primary Anthologies -->
      <section id="schools-sample-pack" class="schools-sample-band">
        <div class="schools-sample-top">
          <span class="schools-badge-pill">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i> Inspect Live Print Samples &bull; No Sign-Up Required
          </span>
          <span class="schools-sample-spec">
            Pure #000000 Monochrome Interior &bull; 8.5mm Ruled Lines &bull; QR Linked
          </span>
        </div>
        <h2 class="schools-section-heading">
          Inspect Standalone Lesson Sheets &amp; Primary Anthologies Right Now
        </h2>
        <p class="schools-section-lead">
          Open and test-print any verified live PDF below on your school copier. Each KS3/GCSE sheet pairs a 5-stage narrative roadmap, borderless Cornell lines, key terms, and QR-linked audio/quiz with primary-source friction or exam practice.
        </p>

        <div class="schools-sample-grid">
          <a href="${escapeHtml(interwarSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-card">
            <span style="font-size: 0.72rem; font-weight: 800; color: #059669; text-transform: uppercase;">KS3 Core Edition v2 &bull; 2 Pages A4</span>
            <strong class="schools-sample-title">Interwar Dictatorships &amp; WWII: Lesson 1</strong>
            <span class="schools-sample-desc">5-Stage Cornell Roadmap, democracy vs dictatorship causal reasoning &amp; open borderless lines.</span>
            <span class="schools-sample-cta"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 2-Page PDF &rarr;</span>
          </a>

          <a href="${escapeHtml(fbeSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-card">
            <span style="font-size: 0.72rem; font-weight: 800; color: #059669; text-transform: uppercase;">Key Stage 3 &bull; 2 Pages A4</span>
            <strong class="schools-sample-title">First British Empire: Lesson 1 Sheet</strong>
            <span class="schools-sample-desc">East India Company &amp; Mughal Bengal 5-Stage Cornell Roadmap with primary source enquiry.</span>
            <span class="schools-sample-cta"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 2-Page PDF &rarr;</span>
          </a>

          <a href="${escapeHtml(maoSheetPdf)}" target="_blank" rel="noopener" class="schools-sample-card">
            <span style="font-size: 0.72rem; font-weight: 800; color: #b45309; text-transform: uppercase;">GCSE Edexcel 1HI0/32 &bull; 3 Pages A4</span>
            <strong class="schools-sample-title">GCSE Mao’s China: KT 1.1 Lesson Sheet</strong>
            <span class="schools-sample-desc">Civil War 1945–49 5-Stage Roadmap, Open Cornell notes &amp; Paper 3 exam practice.</span>
            <span class="schools-sample-cta"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 3-Page PDF &rarr;</span>
          </a>

          <a href="${escapeHtml(ks2EgyptLitPdf)}" target="_blank" rel="noopener" class="schools-sample-card">
            <span style="font-size: 0.72rem; font-weight: 800; color: #4f46e5; text-transform: uppercase;">Key Stage 2 &bull; 8 Pages A5</span>
            <strong class="schools-sample-title">Ancient Egypt: Literary Companion</strong>
            <span class="schools-sample-desc">6 read-aloud voices, QR-linked British studio narration, age-calibrated glossary &amp; Family Sparks.</span>
            <span class="schools-sample-cta"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open 8-Page PDF &rarr;</span>
          </a>
        </div>
      </section>

      <!-- 4-Tier Publication Taxonomy with Live Verified Previews -->
      <section class="schools-section-card">
        <h2 class="schools-section-heading">
          Four Non-Overlapping Whole-Unit Publications Per Course
        </h2>
        <p class="schools-section-lead">
          Open any verified sample publication below to inspect print geometry, typography, answer keys, and historical grounding.
        </p>

        <div class="schools-tier-grid">
          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #0284c7;">1. Master Textbook</div>
              <h3 class="schools-card-title">Pure Narrative Reading Anthology</h3>
              <p class="schools-card-body">
                Uninterrupted, age-calibrated historical narrative designed for whole-class reading without worksheet clutter.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(sbeTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Second Empire (16p PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(aorTextbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7;">Revolutions (20p PDF)</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #059669;">2. Pupil Workbook</div>
              <h3 class="schools-card-title">Double-Page Enquiry Spreads</h3>
              <p class="schools-card-body">
                Monochrome photocopier interior pairing a 5-stage chronological spine (Verso) with generative tasks (Recto) and Teacher Copies.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(interwarWorkbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Interwar &amp; WWII (16p PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(interwarMarkschemePdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Teacher Copy (12p PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(sbeWorkbookPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #059669;">Second Empire (20p PDF)</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #7c3aed;">3. Retrieval Companion</div>
              <h3 class="schools-card-title">Spaced Recall &amp; Web Answer Key</h3>
              <p class="schools-card-body">
                Slim recall booklets with 3-tier difficulty pips, spaced throwbacks, per-lesson QR codes to Interactive Web Answer Keys, and separate printable Answer Key PDFs.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="${escapeHtml(sbeRetrievalPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">8p Booklet (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="${escapeHtml(sbeAnswerKeyPdf)}" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">3p Answer Key (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/units/second_british_empire/retrieval_answers.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #7c3aed;">Interactive Web Key</a>
            </div>
          </div>

          <div class="schools-tier-card">
            <div>
              <div class="schools-section-eyebrow" style="color: #b45309;">4. Mock Papers &amp; Mark Schemes</div>
              <h3 class="schools-card-title">Timed Exam Papers &amp; Mark Ladders</h3>
              <p class="schools-card-body">
                Unseen A4 exam-hall papers, loose Source Booklets, separate Teacher Mark Schemes, and Grade 9 WAGOLLs across Edexcel, AQA &amp; OCR.
              </p>
            </div>
            <div class="schools-tier-links">
              <a href="/units/edexcel_medicine/mock_a_2026_predict.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #b45309;">Medicine Mock Paper</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/units/edexcel_medicine/mock_a_2026_predict_mark_scheme.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #b45309;">Mark Scheme &amp; WAGOLLs</a>
              <span style="opacity: 0.45;">&bull;</span>
              <button type="button" class="schools-inline-btn" onclick="window.switchView && window.switchView('mock-exams', 'edexcel_medicine')">
                Live GCSE Exam Hub &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Complete Course Directory -->
      <section class="schools-directory-section" aria-label="Complete course directory">
        <div>
          <h2 class="schools-directory-heading">
            Key Stage 4: GCSE (9–1) History — Edexcel, AQA &amp; OCR Ancient History (${gcseRoutes.length} Courses)
          </h2>
          <div class="schools-courses-grid">
            ${renderCoursePills(gcseRoutes)}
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
            Key Stage 2: Primary History (${ks2Routes.length} ${ks2Routes.length === 1 ? 'Course' : 'Courses'})
          </h2>
          <div class="schools-courses-grid">
            ${renderCoursePills(ks2Routes)}
          </div>
        </div>
      </section>

      <!-- Department Enquiry & Provenance Footer Card -->
      <section class="schools-footer-card">
        <div class="schools-footer-copy">
          <h2 class="schools-card-title">
            Heads of Department, MAT Curriculum Leads &amp; Provenance
          </h2>
          <p class="schools-card-body">
            For departmental walkthroughs, MAT curriculum mapping, or pedagogy questions, email <a href="mailto:contact@historystep.co.uk" class="schools-inline-link" style="color: #0284c7; font-weight: 700;">contact@historystep.co.uk</a>. Every archival visual asset and primary extract is commercially cleared and documented in our <a href="/master_rights_register.html" target="_blank" rel="noopener" class="schools-inline-link" style="color: #0284c7; font-weight: 700;">Master Provenance &amp; Copyright Register</a>.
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
            href="mailto:contact@historystep.co.uk?subject=Curriculum%20%26%20Department%20Enquiry%20%E2%80%94%20HistoryStep"
            class="schools-btn schools-btn-primary"
          >
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            <span>contact@historystep.co.uk</span>
          </a>
        </div>
      </section>
    </article>
  `;
}
