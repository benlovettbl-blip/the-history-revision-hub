/**
 * For Schools & History Departments Showcase View (/schools/)
 * Zero-PII commercial overview of the complete digital & reprographic curriculum,
 * 2-Page Grab-and-Go Lesson Sheets, 4-Tier Print Suite, and transparent school licensing.
 */

import { SEO_UNIT_ROUTES } from './data/seo_routes.js';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderSchoolsShowcase() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const gcseRoutes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('GCSE'));
  const ks3Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 3'));
  const ks2Routes = SEO_UNIT_ROUTES.filter((r) => r.keyStage.startsWith('Key Stage 2'));
  const totalCourses = gcseRoutes.length + ks3Routes.length + ks2Routes.length;

  const renderCoursePills = (routes) =>
    routes
      .map(
        (r) => `
        <a
          href="/${escapeHtml(r.slug)}/"
          onclick="if(window.switchView){event.preventDefault();window.switchView('lessons','${escapeHtml(r.unitId)}');}"
          style="
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 13px 15px;
            border-radius: 12px;
            background: var(--bg-card, #ffffff);
            border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12));
            box-shadow: var(--shadow-sm, 0 2px 6px rgba(0, 0, 0, 0.04));
            color: var(--text-main, #0c2340);
            text-decoration: none;
            transition: transform 0.15s ease, border-color 0.15s ease;
          "
          onmouseover="this.style.borderColor='#0284c7';this.style.transform='translateY(-1px)';"
          onmouseout="this.style.borderColor='var(--border-glass, rgba(12, 35, 64, 0.12))';this.style.transform='none';"
        >
          <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #0284c7;">
            ${escapeHtml(r.examBoard)}
          </span>
          <span style="font-size: 0.95rem; font-weight: 700; line-height: 1.35; color: var(--text-main, #0c2340);">
            ${escapeHtml(r.heading)}
          </span>
        </a>`,
      )
      .join('');

  container.innerHTML = `
    <div class="schools-showcase-wrap" style="max-width: 1080px; margin: 0 auto; padding: 20px 16px 44px; display: flex; flex-direction: column; gap: 28px;">
      <!-- Hero Banner -->
      <section style="
        border-radius: 16px;
        padding: 32px 28px;
        background: linear-gradient(135deg, #0c2340, #1e293b);
        border: 1px solid rgba(56, 189, 248, 0.28);
        color: #f8fafc;
        box-shadow: 0 12px 32px rgba(2, 6, 23, 0.22);
      ">
        <div style="display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 999px; background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.35); color: #7dd3fc; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 14px;">
          <i class="fa-solid fa-school"></i> For UK Schools, History Departments &amp; MATs
        </div>
        <h1 style="font-family: 'Outfit', sans-serif; font-size: clamp(1.65rem, 3vw, 2.3rem); font-weight: 800; line-height: 1.2; margin: 0 0 12px; color: #ffffff;">
          Complete Digital &amp; Reprographic History Curriculum — Ready to Teach Tomorrow
        </h1>
        <p style="font-size: 1.02rem; line-height: 1.65; color: #cbd5e1; max-width: 840px; margin: 0 0 18px;">
          <strong>${totalCourses} complete courses</strong> across <strong>Key Stage 2 (Primary)</strong>, <strong>Key Stage 3</strong>, and <strong>GCSE (Edexcel 1HI0, AQA 8145 &amp; OCR Ancient History J198)</strong>—combining free zero-login pupil revision and studio-voiced lessons with print-room-ready 2-page Lesson Sheets, Classroom Textbooks, Pupil Workbooks, Retrieval Companions, and Timed Mock Exam Papers with Mark Schemes.
        </p>

        <!-- Compact Verified Proof Strip -->
        <div style="display: flex; flex-wrap: wrap; gap: 10px 18px; margin: 0 0 22px; font-size: 0.82rem; font-weight: 700; color: #e2e8f0;">
          <span><i class="fa-solid fa-layer-group" style="color: #38bdf8; margin-right: 5px;"></i>${totalCourses} Full Courses</span>
          <span><i class="fa-solid fa-headphones" style="color: #38bdf8; margin-right: 5px;"></i>1,781 Studio-Voiced Narrative Blocks</span>
          <span><i class="fa-solid fa-microphone-lines" style="color: #38bdf8; margin-right: 5px;"></i>966 Guided Source Audio Tours</span>
          <span><i class="fa-solid fa-shield-halved" style="color: #34d399; margin-right: 5px;"></i>Zero Student Logins / Zero GDPR Friction</span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
          <a
            href="#schools-sample-pack"
            style="
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 11px 20px;
              border-radius: 10px;
              background: #0284c7;
              color: #ffffff;
              font-weight: 700;
              font-size: 0.92rem;
              text-decoration: none;
            "
          >
            <i class="fa-solid fa-file-arrow-down"></i> Download Free Sample Sheets
          </a>
          <a
            href="#schools-licensing"
            style="
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 11px 18px;
              border-radius: 10px;
              background: rgba(255, 255, 255, 0.1);
              border: 1px solid rgba(255, 255, 255, 0.25);
              color: #f8fafc;
              font-weight: 700;
              font-size: 0.92rem;
              text-decoration: none;
            "
          >
            <i class="fa-solid fa-tags"></i> School Licensing &amp; POs
          </a>
          <a
            href="/"
            onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}"
            style="
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 11px 18px;
              border-radius: 10px;
              background: rgba(255, 255, 255, 0.06);
              border: 1px solid rgba(255, 255, 255, 0.18);
              color: #e2e8f0;
              font-weight: 600;
              font-size: 0.92rem;
              text-decoration: none;
            "
          >
            <i class="fa-solid fa-compass"></i> Explore Live Courses
          </a>
        </div>
      </section>

      <!-- 3 Zero-Friction School Pillars -->
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
        <div style="padding: 22px; border-radius: 14px; background: var(--bg-card, #ffffff); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.1)); box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));">
          <div style="font-size: 0.78rem; font-weight: 800; color: #059669; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
            <i class="fa-solid fa-shield-halved"></i> Free For Pupils &bull; Zero Logins
          </div>
          <h2 style="font-size: 1.1rem; font-weight: 800; margin: 0 0 8px; color: var(--text-main, #0c2340);">Instant Classroom &amp; Homework Access</h2>
          <p style="font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--text-muted, #475569);">
            No student accounts, no personal data stored, and no CSV roster uploads. Share direct lesson, audio, or quiz links straight into Google Classroom or Microsoft Teams with zero DPO paperwork.
          </p>
        </div>

        <div style="padding: 22px; border-radius: 14px; background: var(--bg-card, #ffffff); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.1)); box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));">
          <div style="font-size: 0.78rem; font-weight: 800; color: #d97706; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
            <i class="fa-solid fa-print"></i> Print One Sheet Or A Full Booklet
          </div>
          <h2 style="font-size: 1.1rem; font-weight: 800; margin: 0 0 8px; color: var(--text-main, #0c2340);">2-Page Lesson Sheets &amp; A3 Booklets</h2>
          <p style="font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--text-muted, #475569);">
            Start tomorrow with a single front-and-back A4 Lesson Sheet (with uniform 8.5mm handwriting lines and a direct audio/quiz QR code), or print full saddle-stitch departmental booklets with zero layout overflow.
          </p>
        </div>

        <div style="padding: 22px; border-radius: 14px; background: var(--bg-card, #ffffff); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.1)); box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));">
          <div style="font-size: 0.78rem; font-weight: 800; color: #0284c7; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
            <i class="fa-solid fa-headphones"></i> SEND &amp; Literacy Built In
          </div>
          <h2 style="font-size: 1.1rem; font-weight: 800; margin: 0 0 8px; color: var(--text-main, #0c2340);">1,781 Studio-Voiced Narrative Blocks</h2>
          <p style="font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--text-muted, #475569);">
            Sentence-tracked British studio narration across every lesson, 966 Guided Source Audio Tours, 2,459 Quick Story clips, coloured reading overlays, and 145 KS2/KS3 Literary Companions.
          </p>
        </div>
      </section>

      <!-- Try Tomorrow: Instant 2-Page Double-Sided Lesson Sheets (Zero Email Gate) -->
      <section id="schools-sample-pack" style="padding: 24px; border-radius: 16px; background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%); border: 1.5px solid #bae6fd; box-shadow: var(--shadow-sm, 0 4px 10px rgba(2, 132, 199, 0.08));">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px;">
          <span style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px; background: #0284c7; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">
            <i class="fa-solid fa-bolt"></i> Try Tomorrow &bull; No Sign-Up Required
          </span>
          <span style="font-size: 0.78rem; font-weight: 700; color: #0369a1;">
            Monochrome A4 Double-Sided (Flip Long Edge) &bull; 8.5mm Ruled Lines &bull; QR Linked
          </span>
        </div>
        <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.35rem; font-weight: 800; margin: 0 0 6px; color: #0c2340;">
          Inspect a 2-Page Standalone Lesson Sheet Right Now
        </h2>
        <p style="font-size: 0.92rem; line-height: 1.6; margin: 0 0 16px; color: #334155;">
          Test-print a single double-sided A4 sheet on your school photocopier before committing to whole-unit booklets. Page 1 pairs a 5-stage narrative roadmap, borderless Cornell lines, key terms checklist, and audio/quiz QR code; Page 2 delivers primary source enquiry or GCSE exam practice.
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px;">
          <a href="/pdfs/samples/ks3_first_british_empire_lesson_01_sheet.pdf" target="_blank" rel="noopener" style="padding: 15px 16px; border-radius: 12px; background: #ffffff; border: 1.5px solid #cbd5e1; text-decoration: none; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.15s ease;" onmouseover="this.style.borderColor='#0284c7';" onmouseout="this.style.borderColor='#cbd5e1';">
            <span style="font-size: 0.72rem; font-weight: 800; color: #059669; text-transform: uppercase;">Key Stage 3 &bull; 2 Pages A4</span>
            <strong style="font-size: 0.95rem; color: #0c2340;">First British Empire: Lesson 1 Sheet</strong>
            <span style="font-size: 0.82rem; color: #475569; line-height: 1.45;">5-Stage Cornell Notes, Bengali Eyewitness Source Enquiry &amp; 2-Paragraph Verdict.</span>
            <span style="font-size: 0.8rem; font-weight: 800; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-file-pdf"></i> Open 2-Page PDF &rarr;</span>
          </a>

          <a href="/pdfs/samples/gcse_cold_war_lesson_01_sheet.pdf" target="_blank" rel="noopener" style="padding: 15px 16px; border-radius: 12px; background: #ffffff; border: 1.5px solid #cbd5e1; text-decoration: none; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.15s ease;" onmouseover="this.style.borderColor='#0284c7';" onmouseout="this.style.borderColor='#cbd5e1';">
            <span style="font-size: 0.72rem; font-weight: 800; color: #b45309; text-transform: uppercase;">GCSE Paper 2 &bull; 2 Pages A4</span>
            <strong style="font-size: 0.95rem; color: #0c2340;">GCSE Cold War: KT 1.1 Lesson Sheet</strong>
            <span style="font-size: 0.82rem; color: #475569; line-height: 1.45;">Grand Alliance 5-Stage Roadmap + 4-Mark Consequence &amp; 8-Mark Analytical Narrative.</span>
            <span style="font-size: 0.8rem; font-weight: 800; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-file-pdf"></i> Open 2-Page PDF &rarr;</span>
          </a>

          <a href="/pdfs/ks2_ancient_egypt/lesson_01_nile_cradles_worksheet.pdf" target="_blank" rel="noopener" style="padding: 15px 16px; border-radius: 12px; background: #ffffff; border: 1.5px solid #cbd5e1; text-decoration: none; display: flex; flex-direction: column; gap: 6px; transition: border-color 0.15s ease;" onmouseover="this.style.borderColor='#0284c7';" onmouseout="this.style.borderColor='#cbd5e1';">
            <span style="font-size: 0.72rem; font-weight: 800; color: #4f46e5; text-transform: uppercase;">Key Stage 2 &bull; 2 Pages A4</span>
            <strong style="font-size: 0.95rem; color: #0c2340;">Ancient Egypt: Lesson 1 Worksheet</strong>
            <span style="font-size: 0.82rem; color: #475569; line-height: 1.45;">Phonetic Key Words, Visual Source Detective, Chronology &amp; Primary Writing Scaffold.</span>
            <span style="font-size: 0.8rem; font-weight: 800; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-file-pdf"></i> Open 2-Page PDF &rarr;</span>
          </a>
        </div>
      </section>

      <!-- 4-Tier Publication Taxonomy with Live Sample Previews -->
      <section style="padding: 24px; border-radius: 16px; background: var(--bg-card, #ffffff); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.1)); box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));">
        <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.35rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">
          Four Non-Overlapping Whole-Unit Publications Per Course
        </h2>
        <p style="font-size: 0.92rem; line-height: 1.6; margin: 0 0 18px; color: var(--text-muted, #475569);">
          Open any sample saddle-stitch booklet below to inspect exact print geometry, typography, and historical grounding.
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(235px, 1fr)); gap: 14px;">
          <div style="padding: 16px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #0284c7; text-transform: uppercase; margin-bottom: 4px;">1. Master Textbook</div>
              <h3 style="font-size: 1rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">Pure Narrative Reading Anthology</h3>
              <p style="font-size: 0.85rem; line-height: 1.55; margin: 0; color: var(--text-muted, #475569);">
                Uninterrupted, age-calibrated historical narrative designed for whole-class reading without worksheet clutter.
              </p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 0.8rem; font-weight: 700;">
              <a href="/pdfs/eee_textbook_KT1.pdf" target="_blank" rel="noopener" style="color: #0284c7; text-decoration: underline;">GCSE Elizabeth (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/pdfs/ks2_ww2_textbook.pdf" target="_blank" rel="noopener" style="color: #0284c7; text-decoration: underline;">KS2 WWII (PDF)</a>
            </div>
          </div>

          <div style="padding: 16px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #059669; text-transform: uppercase; margin-bottom: 4px;">2. Pupil Workbook</div>
              <h3 style="font-size: 1rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">Double-Page Enquiry Spreads</h3>
              <p style="font-size: 0.85rem; line-height: 1.55; margin: 0; color: var(--text-muted, #475569);">
                Monochrome photocopier interior pairing a 5-stage chronological spine (Verso) with structured writing tasks (Recto) and Teacher WAGOLLs.
              </p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 0.8rem; font-weight: 700;">
              <a href="/pdfs/gcse_cold_war_pupil_workbook_KT1.pdf" target="_blank" rel="noopener" style="color: #059669; text-decoration: underline;">GCSE Cold War (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/pdfs/first_british_empire_pupil_workbook.pdf" target="_blank" rel="noopener" style="color: #059669; text-decoration: underline;">KS3 Empire (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/pdfs/ks2_ww2_pupil_workbook.pdf" target="_blank" rel="noopener" style="color: #059669; text-decoration: underline;">KS2 WWII (PDF)</a>
            </div>
          </div>

          <div style="padding: 16px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #7c3aed; text-transform: uppercase; margin-bottom: 4px;">3. Retrieval Companion</div>
              <h3 style="font-size: 1rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">Spaced Recall Quiz Booklets</h3>
              <p style="font-size: 0.85rem; line-height: 1.55; margin: 0; color: var(--text-muted, #475569);">
                4-to-8-page (KS2), 8-to-12-page (KS3), and 16-to-24-page (GCSE) slim recall booklets with 3-tier difficulty pips, spaced throwbacks, per-lesson QR Web Answer Keys, and separate printable Answer Key PDFs.
              </p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 0.8rem; font-weight: 700;">
              <a href="/pdfs/eee_retrieval_companion.pdf" target="_blank" rel="noopener" style="color: #7c3aed; text-decoration: underline;">GCSE 16p (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/pdfs/ks2_ww2_retrieval_companion.pdf" target="_blank" rel="noopener" style="color: #7c3aed; text-decoration: underline;">KS2 8p (PDF)</a>
            </div>
          </div>

          <div style="padding: 16px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #d97706; text-transform: uppercase; margin-bottom: 4px;">4. Mock Papers &amp; Mark Schemes</div>
              <h3 style="font-size: 1rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">Timed Exam Papers &amp; Mark Ladders</h3>
              <p style="font-size: 0.85rem; line-height: 1.55; margin: 0; color: var(--text-muted, #475569);">
                Unseen A4 exam-hall papers, loose Source Booklets, separate Teacher Mark Schemes, and Grade 9 WAGOLLs across Edexcel, AQA &amp; OCR.
              </p>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 0.8rem; font-weight: 700;">
              <a href="/pdfs/mocks/cme_new/cme_mock_a.pdf" target="_blank" rel="noopener" style="color: #d97706; text-decoration: underline;">Middle East Mock (PDF)</a>
              <span style="opacity: 0.45;">&bull;</span>
              <a href="/pdfs/mocks/eee/eee_mock_b.pdf" target="_blank" rel="noopener" style="color: #d97706; text-decoration: underline;">Elizabeth Mock (PDF)</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Transparent Freemium & Departmental Licensing Model -->
      <section id="schools-licensing" style="padding: 24px; border-radius: 16px; background: var(--bg-card, #ffffff); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));">
        <div style="margin-bottom: 18px;">
          <div style="font-size: 0.75rem; font-weight: 800; color: #0284c7; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">
            Simple Annual School &amp; Teacher Licensing
          </div>
          <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.35rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">
            Free Online Revision For Pupils &bull; History Hub Plus For Teachers &amp; Departments
          </h2>
          <p style="font-size: 0.92rem; line-height: 1.6; margin: 0; color: var(--text-muted, #475569);">
            Every pupil keeps free, zero-login access to online lessons, studio audio, and retrieval quizzes. <strong>History Hub Plus</strong> unlocks whole-department print licences, 2-page Lesson Sheets, Mark Schemes, Schemes of Work, school-branded booklet covers, and Smartboard teaching tools — payable by card or UK School Purchase Order / Invoice.
          </p>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(225px, 1fr)); gap: 14px;">
          <div style="padding: 18px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #059669; text-transform: uppercase;">Student &amp; Public</div>
              <div style="font-family: 'Outfit', sans-serif; font-size: 1.65rem; font-weight: 900; color: var(--text-main, #0c2340); margin: 4px 0 8px;">£0 <span style="font-size: 0.8rem; font-weight: 600; color: #64748b;">forever</span></div>
              <ul style="margin: 0; padding-left: 17px; font-size: 0.84rem; line-height: 1.6; color: var(--text-muted, #475569);">
                <li>All ${totalCourses} interactive courses online</li>
                <li>1,781 studio-voiced audio blocks &amp; tours</li>
                <li>Quizzes, flashcards, mind maps &amp; arcade</li>
                <li>Zero pupil logins or GDPR forms</li>
              </ul>
            </div>
            <a href="/" onclick="if(window.switchView){event.preventDefault();window.switchView('dashboard');}" style="text-align: center; padding: 9px 12px; border-radius: 8px; background: #e2e8f0; color: #0f172a; font-weight: 700; font-size: 0.84rem; text-decoration: none;">Browse Free Courses</a>
          </div>

          <div style="padding: 18px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #0284c7; text-transform: uppercase;">Individual Teacher</div>
              <div style="font-family: 'Outfit', sans-serif; font-size: 1.65rem; font-weight: 900; color: var(--text-main, #0c2340); margin: 4px 0 8px;">£49 <span style="font-size: 0.8rem; font-weight: 600; color: #64748b;">/ year</span></div>
              <ul style="margin: 0; padding-left: 17px; font-size: 0.84rem; line-height: 1.6; color: var(--text-muted, #475569);">
                <li>Single-teacher classroom print licence</li>
                <li>2-Page Lesson Sheets &amp; Pupil Workbooks</li>
                <li>Mark Schemes, Grade 9 WAGOLLs &amp; SOWs</li>
                <li>Smartboard Plenary Projector &amp; Guides</li>
              </ul>
            </div>
            <a href="mailto:contact@historyrevisionhub.co.uk?subject=Individual%20Teacher%20Licence%20Enquiry%20%E2%80%94%20The%20History%20Revision%20Hub" style="text-align: center; padding: 9px 12px; border-radius: 8px; background: #0f172a; color: #ffffff; font-weight: 700; font-size: 0.84rem; text-decoration: none;">Enquire (Teacher)</a>
          </div>

          <div style="padding: 18px; border-radius: 12px; background: #f0f9ff; border: 2px solid #0284c7; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
                <span style="font-size: 0.74rem; font-weight: 800; color: #0284c7; text-transform: uppercase;">Secondary Department</span>
                <span style="font-size: 0.68rem; font-weight: 800; background: #0284c7; color: #ffffff; padding: 2px 7px; border-radius: 999px; text-transform: uppercase;">Most Popular</span>
              </div>
              <div style="font-family: 'Outfit', sans-serif; font-size: 1.65rem; font-weight: 900; color: #0c2340; margin: 4px 0 8px;">£199 <span style="font-size: 0.8rem; font-weight: 600; color: #475569;">/ year</span></div>
              <ul style="margin: 0; padding-left: 17px; font-size: 0.84rem; line-height: 1.6; color: #334155;">
                <li>Whole History department staff access</li>
                <li>All KS3 &amp; GCSE (Edexcel, AQA, OCR) packs</li>
                <li>2-Page Sheets, Booklets, Mocks &amp; WAGOLLs</li>
                <li>School Cover Customiser &amp; PO Invoicing</li>
              </ul>
            </div>
            <a href="mailto:contact@historyrevisionhub.co.uk?subject=Secondary%20Department%20Licence%20%2F%20Purchase%20Order%20%E2%80%94%20The%20History%20Revision%20Hub" style="text-align: center; padding: 9px 12px; border-radius: 8px; background: #0284c7; color: #ffffff; font-weight: 700; font-size: 0.84rem; text-decoration: none;">Request Department Invoice / PO</a>
          </div>

          <div style="padding: 18px; border-radius: 12px; background: var(--bg-app, #f8fafc); border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12)); display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
            <div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #4f46e5; text-transform: uppercase;">Primary School (KS2)</div>
              <div style="font-family: 'Outfit', sans-serif; font-size: 1.65rem; font-weight: 900; color: var(--text-main, #0c2340); margin: 4px 0 8px;">£99 <span style="font-size: 0.8rem; font-weight: 600; color: #64748b;">/ year</span></div>
              <ul style="margin: 0; padding-left: 17px; font-size: 0.84rem; line-height: 1.6; color: var(--text-muted, #475569);">
                <li>Whole primary school staff licence</li>
                <li>All 12 KS2 units &amp; 2-page worksheets</li>
                <li>Textbooks, Workbooks &amp; Literary Anthologies</li>
                <li>Strict KS2 safeguarded pupil portal</li>
              </ul>
            </div>
            <a href="mailto:contact@historyrevisionhub.co.uk?subject=Primary%20KS2%20School%20Licence%20Enquiry%20%E2%80%94%20The%20History%20Revision%20Hub" style="text-align: center; padding: 9px 12px; border-radius: 8px; background: #4f46e5; color: #ffffff; font-weight: 700; font-size: 0.84rem; text-decoration: none;">Request Primary Invoice / PO</a>
          </div>
        </div>
      </section>

      <!-- Complete Course Directory -->
      <section style="display: flex; flex-direction: column; gap: 20px;">
        <div>
          <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.25rem; font-weight: 800; margin: 0 0 10px; color: var(--text-main, #0c2340);">
            Key Stage 4: GCSE (9–1) History — Edexcel, AQA &amp; OCR Ancient History (${gcseRoutes.length} Courses)
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px;">
            ${renderCoursePills(gcseRoutes)}
          </div>
        </div>

        <div>
          <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.25rem; font-weight: 800; margin: 0 0 10px; color: var(--text-main, #0c2340);">
            Key Stage 3: UK National Curriculum (${ks3Routes.length} Courses)
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px;">
            ${renderCoursePills(ks3Routes)}
          </div>
        </div>

        <div>
          <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.25rem; font-weight: 800; margin: 0 0 10px; color: var(--text-main, #0c2340);">
            Key Stage 2: Primary History (${ks2Routes.length} ${ks2Routes.length === 1 ? 'Course' : 'Courses'})
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px;">
            ${renderCoursePills(ks2Routes)}
          </div>
        </div>
      </section>

      <!-- Department Enquiry & Provenance Footer Card -->
      <section style="
        padding: 24px;
        border-radius: 16px;
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-glass, rgba(12, 35, 64, 0.12));
        box-shadow: var(--shadow-sm, 0 4px 6px -1px rgba(0, 0, 0, 0.05));
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      ">
        <div style="max-width: 680px;">
          <h2 style="font-size: 1.15rem; font-weight: 800; margin: 0 0 6px; color: var(--text-main, #0c2340);">
            Multi-Academy Trusts, Invoices &amp; Curriculum Questions
          </h2>
          <p style="font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--text-muted, #475569);">
            For department invoices, multi-school MAT quotes, or sample packs, email <a href="mailto:contact@historyrevisionhub.co.uk" style="color: #0284c7; font-weight: 700; text-decoration: underline;">contact@historyrevisionhub.co.uk</a>. Every archival visual asset and primary extract is commercially cleared and documented in our <a href="/master_rights_register.html" target="_blank" rel="noopener" style="color: #0284c7; font-weight: 700; text-decoration: underline;">Master Provenance &amp; Copyright Register</a>.
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
          <a
            href="https://www.youtube.com/@TheHistoryRevisionHub"
            target="_blank"
            rel="noopener noreferrer"
            style="
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 11px 16px;
              border-radius: 10px;
              background: #ffffff;
              color: #0f172a;
              border: 1px solid rgba(15, 23, 42, 0.16);
              font-weight: 700;
              font-size: 0.9rem;
              text-decoration: none;
              white-space: nowrap;
            "
          >
            <i class="fa-brands fa-youtube" style="color: #dc2626;"></i> YouTube Channel
          </a>
          <a
            href="mailto:contact@historyrevisionhub.co.uk?subject=History%20Department%20Pack%20Enquiry%20%E2%80%94%20The%20History%20Revision%20Hub"
            style="
              display: inline-flex;
              align-items: center;
              gap: 8px;
              padding: 11px 18px;
              border-radius: 10px;
              background: #0284c7;
              color: #ffffff;
              font-weight: 700;
              font-size: 0.9rem;
              text-decoration: none;
              white-space: nowrap;
            "
          >
            <i class="fa-solid fa-paper-plane"></i> contact@historyrevisionhub.co.uk
          </a>
        </div>
      </section>
    </div>
  `;
}
